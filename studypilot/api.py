"""HTTP server and RESTful JSON API handler for StudySpace."""

from __future__ import annotations

import base64
import io
import json
import mimetypes
import posixpath
import re
import time
import traceback
import zipfile
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import quote, unquote, urlparse

from .ai_extractor import (
    analyze_exam_scope,
    generate_chapter_analysis,
    generate_chapter_quiz,
    generate_thread_reply,
    get_masked_llm_config,
    parse_assignment_structured,
    parse_syllabus_structured,
    save_runtime_llm_config,
    test_llm_connection,
)
from .gdrive_importer import (
    download_google_drive_items,
    download_google_drive_raw,
    list_public_folder_items,
    list_public_folder_urls,
    parse_google_drive_url,
)
from .knowledge import retrieve_related_materials, split_into_chunks, summarize_material
from .models import AssignmentItem, CourseStudio, ExamScopeItem, KnowledgeMaterial
from .parsers import (
    extract_material_slides,
    extract_pdf_chapters,
    extract_text_from_file,
    extract_text_from_image,
    render_pdf_cover,
    validate_uploaded_file,
)
from .storage import StudyPilotStorage

# Muted low-saturation academic palette matching the minimalist UI design
THEME_PALETTE = [
    "#3d5a80",  # Slate Navy
    "#55736a",  # Sage Slate
    "#73648a",  # Dusty Purple
    "#957a55",  # Warm Taupe
    "#4d6d82",  # Steel Blue
    "#7e5e60",  # Muted Mauve
]


def _safe_filename(name: str) -> str:
    cleaned = re.sub(r"[^\w.\-\u4e00-\u9fff ()]+", "_", Path(name).name).strip()
    return cleaned or f"file_{int(time.time())}"


class StudyPilotAppContext:
    """Holds shared application directories and storage instance."""

    def __init__(self, project_root: Path) -> None:
        self.project_root = project_root.resolve()
        self.static_dir = self.project_root / "static"
        self.data_dir = self.project_root / "data"
        self.uploads_dir = self.data_dir / "uploads"
        self.uploads_dir.mkdir(parents=True, exist_ok=True)
        self.storage = StudyPilotStorage(self.data_dir / "studypilot.db")

    def pick_theme_color(self) -> str:
        existing = len(self.storage.list_courses())
        return THEME_PALETTE[existing % len(THEME_PALETTE)]

    def save_uploaded_payload(
        self, payload: dict[str, Any], target_subdir: str
    ) -> tuple[str, Path, int]:
        """Save a base64 browser upload into data/uploads."""
        dest_folder = self.uploads_dir / target_subdir
        dest_folder.mkdir(parents=True, exist_ok=True)

        orig_name = str(payload.get("filename") or "upload.bin")
        b64_str = str(payload.get("data_base64") or "")
        if "," in b64_str and b64_str.startswith("data:"):
            b64_str = b64_str.split(",", 1)[1]
        raw_bytes = base64.b64decode(b64_str)
        safe_name = f"{int(time.time() * 1000)}_{_safe_filename(orig_name)}"
        dest = dest_folder / safe_name
        dest.write_bytes(raw_bytes)
        return orig_name, dest, len(raw_bytes)

    def rel_upload_url(self, file_path: Path) -> str:
        rel = file_path.resolve().relative_to(self.uploads_dir.resolve())
        return "/uploads/" + "/".join(rel.parts)

    def enrich_material_dict(self, mat: KnowledgeMaterial) -> dict[str, Any]:
        """Attach cover_url for PDF textbooks (generating on demand if needed)."""
        d = mat.to_dict(include_text=False)
        d["cover_url"] = ""
        if mat.category == "textbook" and mat.stored_path.startswith("/uploads/"):
            rel = mat.stored_path[len("/uploads/") :]
            file_path = (self.uploads_dir / rel).resolve()
            if file_path.is_file() and file_path.suffix.lower() == ".pdf":
                cover_path = file_path.with_suffix(".cover.png")
                if not cover_path.is_file():
                    render_pdf_cover(file_path, cover_path)
                if cover_path.is_file():
                    d["cover_url"] = self.rel_upload_url(cover_path)
        return d

    def refresh_course_assignments_links(self, course_id: int) -> None:
        """Re-link existing assignments with updated Knowledge Base materials."""
        materials = self.storage.list_materials(course_id)
        if not materials:
            return
        for asgn in self.storage.list_assignments(course_id):
            if asgn.id is None:
                continue
            query = f"{asgn.title}\n{asgn.summary}\n{asgn.requirement_raw_text}\n{asgn.screenshot_ocr_text}"
            related = retrieve_related_materials(query, materials, top_k=4)
            self.storage.update_assignment(asgn.id, {"related_materials": related})

    def refresh_exam_ppt_links(self, course_id: int, exam: ExamScopeItem) -> ExamScopeItem:
        """Match uploaded lecture PDFs to an exam's known textbook chapters.

        Chapter numbers are matched directly, or through the syllabus mapping
        from Unit N to Chapter N. This avoids linking an unrelated PPT merely
        because it shares generic words such as "algorithm" or "tree".
        """
        if exam.mode == "select_ppt":
            return exam
        course = self.storage.get_course(course_id)
        if not course or not exam.textbook_chapters:
            return exam

        chapter_text = "\n".join(
            f"{item.get('chapter', '')} {item.get('topics', '')}"
            for item in exam.textbook_chapters
            if isinstance(item, dict)
        )
        chapter_numbers = {
            int(value)
            for value in re.findall(r"(?i)\bchapter\s*(\d+)\b|第\s*(\d+)\s*章", chapter_text)
            for value in (value if isinstance(value, tuple) else (value,))
            if value
        }
        if not chapter_numbers:
            return exam

        mapped_units: set[int] = set()
        for row in course.course_calendar:
            row_text = " ".join(str(row.get(key) or "") for key in ("week", "topic", "note"))
            if any(re.search(rf"(?<!\d){number}(?!\d)", row_text) for number in chapter_numbers):
                unit_match = re.search(r"(?i)\bunit\s*(\d+)\b", row_text)
                if unit_match:
                    mapped_units.add(int(unit_match.group(1)))

        matches: list[dict[str, Any]] = []
        for material in self.storage.list_materials(course_id):
            if material.category in ("textbook", "syllabus"):
                continue
            title_text = f"{material.title} {material.filename}"
            preview_text = (material.extracted_text or "")[:12000]
            direct_chapter = any(
                re.search(rf"(?i)\b(?:chapter|chap)\s*{number}\b", title_text + " " + preview_text)
                or re.search(rf"第\s*{number}\s*章", title_text + " " + preview_text)
                for number in chapter_numbers
            )
            unit_match = re.search(r"(?i)\bunit\s*(\d+)\b", title_text)
            unit_match = int(unit_match.group(1)) if unit_match else None
            if not direct_chapter and (unit_match is None or unit_match not in mapped_units):
                continue

            matched_label = ", ".join(f"Chapter {number}" for number in sorted(chapter_numbers))
            matches.append(
                {
                    "material_id": int(material.id or 0),
                    "title": material.title,
                    "stored_path": material.stored_path,
                    "matched_topics": f"按考试章节自动匹配：{matched_label}",
                }
            )

        if matches != exam.matched_ppts:
            exam.matched_ppts = matches
            return self.storage.save_exam_scope(exam)
        return exam

    def refresh_course_exam_links(self, course_id: int) -> None:
        """Refresh chapter-to-PPT links after course materials change."""
        for exam in self.storage.list_exam_scopes(course_id):
            self.refresh_exam_ppt_links(course_id, exam)


def _decode_zip_member_name(info: zipfile.ZipInfo) -> str:
    """Decode ZIP entry names properly on Windows (UTF-8 or GBK fallback)."""
    name = info.filename
    if info.flag_bits & 0x800:
        return name
    try:
        raw = name.encode("cp437")
    except UnicodeEncodeError:
        return name
    for enc in ("utf-8", "gb18030", "gbk"):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    return name


def _extract_markdown_zip_bundle(
    zip_bytes: bytes,
    uploads_dir: Path,
    course_id: int,
    exam_id: int,
    chapter_idx: int,
) -> tuple[str, str, int]:
    """Extract a ZIP containing a Markdown file + local figure assets.

    Returns (rewritten_markdown, md_filename, extracted_asset_count).
    """
    try:
        zf = zipfile.ZipFile(io.BytesIO(zip_bytes))
    except zipfile.BadZipFile as exc:
        raise ValueError("无法解析压缩包，请确认上传的是有效的 .zip 文件") from exc

    with zf:
        entries: list[tuple[str, zipfile.ZipInfo]] = []
        for info in zf.infolist():
            if info.is_dir():
                continue
            decoded = _decode_zip_member_name(info).replace("\\", "/").lstrip("/")
            parts = [p for p in decoded.split("/") if p and p != "."]
            if not parts:
                continue
            if any(p == ".." for p in parts):
                continue
            if parts[0] == "__MACOSX" or parts[-1].startswith("._") or parts[-1] == ".DS_Store":
                continue
            entries.append(("/".join(parts), info))

        md_candidates = [
            (norm_path, info)
            for norm_path, info in entries
            if norm_path.lower().endswith((".md", ".markdown"))
        ]
        if not md_candidates:
            raise ValueError("压缩包中未找到 Markdown（.md）文件")

        # Prefer shallowest directory depth, then largest file size (avoids tiny README.md)
        md_candidates.sort(key=lambda item: (item[0].count("/"), -item[1].file_size))
        md_zip_path, md_info = md_candidates[0]
        md_dir = posixpath.dirname(md_zip_path)
        md_filename = posixpath.basename(md_zip_path)

        raw_md_bytes = zf.read(md_info)
        raw_md = ""
        for enc in ("utf-8-sig", "utf-8", "gb18030"):
            try:
                raw_md = raw_md_bytes.decode(enc)
                break
            except UnicodeDecodeError:
                continue
        if not raw_md:
            raw_md = raw_md_bytes.decode("utf-8", errors="replace")

        clean_md = raw_md.lstrip("\ufeff").replace("\r\n", "\n").replace("\r", "\n").strip()
        if not clean_md:
            raise ValueError("压缩包中的 Markdown 文件内容为空")

        bundle_dir = (
            uploads_dir
            / f"course_{course_id}"
            / "md_bundles"
            / f"exam_{exam_id}_ch_{chapter_idx}_{int(time.time() * 1000)}"
        )
        bundle_dir.mkdir(parents=True, exist_ok=True)
        uploads_resolved = uploads_dir.resolve()
        bundle_resolved = bundle_dir.resolve()

        # Maps for resolving relative image references in the Markdown
        rel_map: dict[str, str] = {}
        rel_lower_map: dict[str, str] = {}
        basename_map: dict[str, str] = {}
        basename_counts: dict[str, int] = {}
        asset_count = 0

        for norm_path, info in entries:
            if norm_path == md_zip_path:
                continue
            if md_dir and norm_path.startswith(md_dir + "/"):
                rel_from_md = norm_path[len(md_dir) + 1 :]
            else:
                rel_from_md = norm_path

            dest_path = (bundle_resolved / Path(*rel_from_md.split("/"))).resolve()
            if bundle_resolved not in dest_path.parents:
                continue
            dest_path.parent.mkdir(parents=True, exist_ok=True)
            dest_path.write_bytes(zf.read(info))
            asset_count += 1

            rel_to_uploads = dest_path.relative_to(uploads_resolved)
            public_url = "/uploads/" + "/".join(quote(part, safe="") for part in rel_to_uploads.parts)

            for key in (rel_from_md, norm_path):
                key_norm = posixpath.normpath(key).lstrip("./")
                rel_map[key_norm] = public_url
                rel_lower_map[key_norm.lower()] = public_url

            bname = posixpath.basename(rel_from_md).lower()
            basename_counts[bname] = basename_counts.get(bname, 0) + 1
            basename_map[bname] = public_url

        def _resolve_asset_url(raw_target: str) -> str | None:
            t = raw_target.strip()
            if not t:
                return None
            if t.startswith("<") and t.endswith(">"):
                t = t[1:-1].strip()
            lower_t = t.lower()
            if lower_t.startswith(("http://", "https://", "data:", "/uploads/", "#")):
                return None
            t_clean = re.split(r"[?#]", t, maxsplit=1)[0]
            candidates = [t_clean, unquote(t_clean)]
            for cand in candidates:
                norm = posixpath.normpath(cand.replace("\\", "/")).lstrip("./")
                if norm in rel_map:
                    return rel_map[norm]
                if norm.lower() in rel_lower_map:
                    return rel_lower_map[norm.lower()]
                if md_dir:
                    joined = posixpath.normpath(posixpath.join(md_dir, norm)).lstrip("./")
                    if joined in rel_map:
                        return rel_map[joined]
                    if joined.lower() in rel_lower_map:
                        return rel_lower_map[joined.lower()]
            bname = posixpath.basename(unquote(t_clean).replace("\\", "/")).lower()
            if bname and basename_counts.get(bname) == 1:
                return basename_map[bname]
            return None

        # Rewrite standard Markdown images: ![alt](path) or ![alt](path "title") or ![alt](<path>)
        def _replace_md_img(match: re.Match[str]) -> str:
            alt = match.group(1)
            inside = match.group(2).strip()
            if inside.startswith("<") and ">" in inside:
                end_angle = inside.find(">")
                target = inside[1:end_angle]
                rest = inside[end_angle + 1 :]
            else:
                parts = re.match(r'^(.*?)(\s+(?:"[^"]*"|\'[^\']*\'))?$', inside)
                if parts:
                    target = parts.group(1).strip()
                    rest = parts.group(2) or ""
                else:
                    target = inside
                    rest = ""
            resolved = _resolve_asset_url(target)
            if not resolved:
                return match.group(0)
            return f"![{alt}]({resolved}{rest})"

        rewritten = re.sub(r"!\[([^\]]*)\]\(([^)\n]+)\)", _replace_md_img, clean_md)

        # Also rewrite HTML <img src="..." ...> referencing local assets into Markdown images
        def _replace_html_img(match: re.Match[str]) -> str:
            tag = match.group(0)
            src_m = re.search(r'src\s*=\s*["\']([^"\']+)["\']', tag, flags=re.IGNORECASE)
            if not src_m:
                return tag
            resolved = _resolve_asset_url(src_m.group(1))
            if not resolved:
                return tag
            alt_m = re.search(r'alt\s*=\s*["\']([^"\']*)["\']', tag, flags=re.IGNORECASE)
            alt = alt_m.group(1) if alt_m else ""
            return f"![{alt}]({resolved})"

        rewritten = re.sub(r"<img\b[^>]*>", _replace_html_img, rewritten, flags=re.IGNORECASE)

        return rewritten, md_filename, asset_count


def _extract_markdown_zip_base64(
    zip_base64: str,
    uploads_dir: Path,
    course_id: int,
    exam_id: int,
    chapter_idx: int,
) -> tuple[str, str, int]:
    b64_str = zip_base64
    if "," in b64_str:
        b64_str = b64_str.split(",", 1)[1]
    try:
        zip_bytes = base64.b64decode(b64_str)
    except Exception as exc:
        raise ValueError("压缩包数据解码失败") from exc
    return _extract_markdown_zip_bundle(zip_bytes, uploads_dir, course_id, exam_id, chapter_idx)


def create_handler(ctx: StudyPilotAppContext) -> type[BaseHTTPRequestHandler]:
    """Factory creating an HTTP handler bound to the given StudyPilotAppContext."""

    class Handler(BaseHTTPRequestHandler):
        server_version = "StudySpaceHTTP/0.1"

        def log_message(self, fmt: str, *args: Any) -> None:
            print(f"[StudySpace] {self.command} {self.path} -> {fmt % args}")

        def do_GET(self) -> None:
            parsed = urlparse(self.path)
            path = unquote(parsed.path)
            try:
                if path == "/api/dashboard":
                    self._handle_dashboard()
                elif path == "/api/system-fonts":
                    self._handle_system_fonts()
                elif path == "/api/settings/llm":
                    self._send_json(get_masked_llm_config(ctx.project_root))
                elif m := re.fullmatch(r"/api/courses/(\d+)", path):
                    self._handle_get_course(int(m.group(1)))
                elif m := re.fullmatch(r"/api/materials/(\d+)/page-words/(\d+)", path):
                    self._handle_get_material_page_words(int(m.group(1)), int(m.group(2)))
                elif m := re.fullmatch(r"/api/materials/(\d+)/page/(\d+)", path):
                    self._handle_get_material_page_image(int(m.group(1)), int(m.group(2)))
                elif m := re.fullmatch(r"/api/materials/(\d+)/slides", path):
                    self._handle_get_material_slides(int(m.group(1)))
                elif m := re.fullmatch(r"/api/materials/(\d+)", path):
                    self._handle_get_material(int(m.group(1)))
                elif m := re.fullmatch(r"/api/assignments/(\d+)", path):
                    self._handle_get_assignment(int(m.group(1)))
                elif path.startswith("/uploads/"):
                    rel = path[len("/uploads/") :]
                    self._serve_file_under(ctx.uploads_dir, rel)
                else:
                    static_rel = "index.html" if path in ("/", "") else path.lstrip("/")
                    self._serve_file_under(ctx.static_dir, static_rel, fallback_index=True)
            except Exception as exc:
                traceback.print_exc()
                self._send_json({"error": str(exc)}, status=HTTPStatus.INTERNAL_SERVER_ERROR)

        def do_POST(self) -> None:
            parsed = urlparse(self.path)
            path = unquote(parsed.path)
            try:
                if m_raw := re.fullmatch(r"/api/courses/(\d+)/materials/raw", path):
                    self._handle_upload_material_raw(int(m_raw.group(1)), parsed.query)
                    return
                body = self._read_json_body()
                if path == "/api/courses/manual":
                    self._handle_create_manual_course(body)
                elif path == "/api/settings/llm":
                    saved_cfg = save_runtime_llm_config(
                        ctx.project_root,
                        base_url=str(body.get("base_url") or ""),
                        api_key=str(body.get("api_key") or ""),
                        model=str(body.get("model") or ""),
                    )
                    self._send_json(saved_cfg)
                elif path == "/api/settings/llm/test":
                    test_res = test_llm_connection(
                        ctx.project_root,
                        base_url=str(body.get("base_url") or ""),
                        api_key=str(body.get("api_key") or ""),
                        model=str(body.get("model") or ""),
                    )
                    self._send_json(test_res)
                elif path == "/api/gdrive/list-folder":
                    raw_url = str(body.get("url") or "").strip()
                    kind, item_id = parse_google_drive_url(raw_url)
                    if kind != "folder":
                        raise ValueError("请提供 Google Drive 文件夹链接")
                    items = list_public_folder_items(item_id)
                    self._send_json({"items": items})
                elif path == "/api/gdrive/fetch":
                    urls = body.get("urls") or []
                    if isinstance(urls, str):
                        urls = [urls]
                    urls = [str(u).strip() for u in urls if str(u).strip()]
                    if not urls:
                        raise ValueError("请输入至少一个 Google Drive 分享链接")
                    if len(urls) > 15:
                        raise ValueError("单次最多导入 15 个 Google Drive 链接")
                    files: list[dict[str, str]] = []
                    for u in urls:
                        files.extend(download_google_drive_items(u))
                    self._send_json({"files": files})
                elif path == "/api/courses/from-syllabus":
                    self._handle_create_course_from_syllabus(body)
                elif path == "/api/classroom/auto-slide":
                    self._handle_classroom_auto_slide(body)
                elif path == "/api/classroom/translate":
                    self._handle_classroom_translate(body)
                elif path == "/api/classroom/ai-reply":
                    self._handle_classroom_ai_reply(body)
                elif path == "/api/materials/batch-delete":
                    raw_ids = body.get("ids") or []
                    if not isinstance(raw_ids, list) or not raw_ids:
                        raise ValueError("请先选择要删除的资料")
                    affected_courses: set[int] = set()
                    deleted_count = 0
                    for raw_id in raw_ids:
                        mid = int(raw_id)
                        mat = ctx.storage.get_material(mid)
                        if not mat:
                            continue
                        if ctx.storage.delete_material(mid):
                            deleted_count += 1
                            affected_courses.add(mat.course_id)
                            try:
                                rel = (mat.stored_path or "").lstrip("/")
                                if rel.startswith("uploads/"):
                                    fpath = ctx.uploads_dir / rel[len("uploads/"):]
                                    if fpath.is_file():
                                        fpath.unlink(missing_ok=True)
                            except Exception:
                                pass
                    for cid in affected_courses:
                        ctx.refresh_course_assignments_links(cid)
                        ctx.refresh_course_exam_links(cid)
                    self._send_json({"deleted_count": deleted_count})
                elif m := re.fullmatch(r"/api/courses/(\d+)/materials/from-gdrive", path):
                    self._handle_import_materials_from_gdrive(int(m.group(1)), body)
                elif m := re.fullmatch(r"/api/courses/(\d+)/materials", path):
                    self._handle_upload_materials(int(m.group(1)), body)
                elif m := re.fullmatch(r"/api/courses/(\d+)/assignments", path):
                    self._handle_create_assignment(int(m.group(1)), body)
                elif m := re.fullmatch(r"/api/courses/(\d+)/exams", path):
                    self._handle_save_exam_scope(int(m.group(1)), body)
                elif m := re.fullmatch(r"/api/exams/(\d+)/chapters", path):
                    self._handle_add_exam_chapter(int(m.group(1)), body)
                elif m := re.fullmatch(r"/api/exams/(\d+)/analyze-chapter", path):
                    self._handle_analyze_exam_chapter(int(m.group(1)), body)
                elif m := re.fullmatch(r"/api/exams/(\d+)/import-markdown", path):
                    self._handle_import_exam_chapter_markdown(int(m.group(1)), body)
                elif m := re.fullmatch(r"/api/exams/(\d+)/threads", path):
                    self._handle_create_exam_thread(int(m.group(1)), body)
                elif m := re.fullmatch(r"/api/exams/(\d+)/threads/([^/]+)/messages", path):
                    self._handle_reply_exam_thread(int(m.group(1)), m.group(2), body)
                elif m := re.fullmatch(r"/api/exams/(\d+)/annotations", path):
                    self._handle_create_exam_annotation(int(m.group(1)), body)
                elif m := re.fullmatch(r"/api/exams/(\d+)/quizzes", path):
                    self._handle_create_exam_quiz(int(m.group(1)), body)
                elif m := re.fullmatch(r"/api/exams/(\d+)/quizzes/([^/]+)/submit", path):
                    self._handle_submit_exam_quiz(int(m.group(1)), m.group(2), body)
                elif m := re.fullmatch(r"/api/exams/(\d+)/chapters/(\d+)/marks-sync", path):
                    self._handle_sync_chapter_marks(int(m.group(1)), int(m.group(2)), body)
                else:
                    self._send_json({"error": f"Unknown endpoint: {path}"}, status=HTTPStatus.NOT_FOUND)
            except ValueError as exc:
                self._send_json({"error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            except Exception as exc:
                traceback.print_exc()
                self._send_json({"error": str(exc)}, status=HTTPStatus.INTERNAL_SERVER_ERROR)

        def do_PUT(self) -> None:
            parsed = urlparse(self.path)
            path = unquote(parsed.path)
            try:
                body = self._read_json_body()
                if m := re.fullmatch(r"/api/courses/(\d+)", path):
                    updated = ctx.storage.update_course(int(m.group(1)), body)
                    if not updated:
                        self._send_json({"error": "Course not found"}, status=HTTPStatus.NOT_FOUND)
                        return
                    self._send_json({"course": updated.to_dict()})
                elif m := re.fullmatch(r"/api/exams/(\d+)/chapters/reorder", path):
                    self._handle_reorder_exam_chapters(int(m.group(1)), body)
                elif m := re.fullmatch(r"/api/assignments/(\d+)", path):
                    updated_a = ctx.storage.update_assignment(int(m.group(1)), body)
                    if not updated_a:
                        self._send_json({"error": "Assignment not found"}, status=HTTPStatus.NOT_FOUND)
                        return
                    self._send_json({"assignment": updated_a.to_dict()})
                else:
                    self._send_json({"error": "Unknown PUT endpoint"}, status=HTTPStatus.NOT_FOUND)
            except Exception as exc:
                traceback.print_exc()
                self._send_json({"error": str(exc)}, status=HTTPStatus.INTERNAL_SERVER_ERROR)

        def do_DELETE(self) -> None:
            parsed = urlparse(self.path)
            path = unquote(parsed.path)
            try:
                if m := re.fullmatch(r"/api/courses/(\d+)", path):
                    ok = ctx.storage.delete_course(int(m.group(1)))
                    self._send_json({"deleted": ok})
                elif m := re.fullmatch(r"/api/materials/(\d+)", path):
                    mat = ctx.storage.get_material(int(m.group(1)))
                    ok = ctx.storage.delete_material(int(m.group(1)))
                    if mat:
                        try:
                            rel = (mat.stored_path or "").lstrip("/")
                            if rel.startswith("uploads/"):
                                fpath = ctx.uploads_dir / rel[len("uploads/"):]
                                if fpath.is_file():
                                    fpath.unlink(missing_ok=True)
                        except Exception:
                            pass
                        ctx.refresh_course_assignments_links(mat.course_id)
                        ctx.refresh_course_exam_links(mat.course_id)
                    self._send_json({"deleted": ok})
                elif m := re.fullmatch(r"/api/assignments/(\d+)", path):
                    ok = ctx.storage.delete_assignment(int(m.group(1)))
                    self._send_json({"deleted": ok})
                elif m := re.fullmatch(r"/api/exams/(\d+)/quizzes/([^/]+)", path):
                    self._handle_delete_exam_quiz(int(m.group(1)), m.group(2))
                elif m := re.fullmatch(r"/api/exams/(\d+)/chapters/(\d+)", path):
                    self._handle_delete_exam_chapter(int(m.group(1)), int(m.group(2)))
                elif m := re.fullmatch(r"/api/exams/(\d+)/threads/([^/]+)", path):
                    self._handle_delete_exam_thread(int(m.group(1)), m.group(2))
                elif m := re.fullmatch(r"/api/exams/(\d+)/annotations/([^/]+)", path):
                    self._handle_delete_exam_annotation(int(m.group(1)), m.group(2))
                elif m := re.fullmatch(r"/api/exams/(\d+)", path):
                    ok = ctx.storage.delete_exam_scope(int(m.group(1)))
                    self._send_json({"deleted": ok})
                else:
                    self._send_json({"error": "Unknown DELETE endpoint"}, status=HTTPStatus.NOT_FOUND)
            except Exception as exc:
                traceback.print_exc()
                self._send_json({"error": str(exc)}, status=HTTPStatus.INTERNAL_SERVER_ERROR)

        # -------------------- Endpoint Logic --------------------

        def _handle_system_fonts(self) -> None:
            cached = getattr(ctx, "_cached_system_fonts", None)
            if cached is not None:
                self._send_json({"fonts": cached})
                return

            raw_names: set[str] = set()
            try:
                import winreg  # type: ignore[import-not-found]

                reg_paths = [
                    (winreg.HKEY_LOCAL_MACHINE, r"SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts"),
                    (winreg.HKEY_CURRENT_USER, r"SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts"),
                ]
                for root_key, sub_path in reg_paths:
                    try:
                        with winreg.OpenKey(root_key, sub_path) as key:
                            idx = 0
                            while True:
                                try:
                                    name, _, _ = winreg.EnumValue(key, idx)
                                    idx += 1
                                except OSError:
                                    break
                                cleaned = re.sub(r"\s*\((?:TrueType|OpenType|All res|VGA res|Type 1)\)\s*$", "", str(name), flags=re.I)
                                for part in cleaned.split("&"):
                                    fam = re.sub(
                                        r"\s+(?:Regular|Bold|Italic|Light|Semilight|Semibold|Medium|Black|Thin|Condensed|Narrow|Oblique|UI)+$",
                                        "",
                                        part.strip(),
                                        flags=re.I,
                                    ).strip()
                                    if fam and len(fam) <= 48 and not fam.startswith("@"):
                                        raw_names.add(fam)
                    except OSError:
                        continue
            except Exception:
                pass

            preferred = [
                "Microsoft YaHei",
                "DengXian",
                "SimSun",
                "NSimSun",
                "KaiTi",
                "FangSong",
                "SimHei",
                "Segoe UI",
                "Georgia",
                "Times New Roman",
                "Calibri",
                "Cambria",
                "Arial",
                "Verdana",
                "Consolas",
            ]
            lower_map = {n.lower(): n for n in raw_names}
            ordered: list[str] = []
            seen_lower: set[str] = set()
            for pref in preferred:
                if pref.lower() in lower_map or not raw_names:
                    actual = lower_map.get(pref.lower(), pref)
                    if actual.lower() not in seen_lower:
                        ordered.append(actual)
                        seen_lower.add(actual.lower())
            for fam in sorted(raw_names, key=lambda s: s.lower()):
                if fam.lower() not in seen_lower:
                    ordered.append(fam)
                    seen_lower.add(fam.lower())

            setattr(ctx, "_cached_system_fonts", ordered)
            self._send_json({"fonts": ordered})

        def _handle_dashboard(self) -> None:
            courses = [c.to_dict() for c in reversed(ctx.storage.list_courses())]
            self._send_json({"courses": courses})

        def _handle_create_manual_course(self, body: dict[str, Any]) -> None:
            course_name = str(body.get("course_name") or "").strip()
            if not course_name:
                raise ValueError("请输入课程名称")
            course = CourseStudio(
                id=None,
                course_code="",
                course_name=course_name,
                theme_color=ctx.pick_theme_color(),
                creation_mode="manual",
            )
            created = ctx.storage.create_course(course)
            self._send_json({"course": created.to_dict()}, status=HTTPStatus.CREATED)

        def _handle_create_course_from_syllabus(self, body: dict[str, Any]) -> None:
            file_payload = body.get("file")
            if not isinstance(file_payload, dict) or not file_payload.get("data_base64"):
                raise ValueError("请上传 Syllabus 文件")

            orig_name, saved_path, file_size = ctx.save_uploaded_payload(file_payload, "syllabi")
            try:
                validate_uploaded_file(saved_path)
            except ValueError:
                saved_path.unlink(missing_ok=True)
                raise
            extracted_text = extract_text_from_file(saved_path)
            if not extracted_text.strip():
                saved_path.unlink(missing_ok=True)
                raise ValueError("Unable to extract readable text from the uploaded syllabus file.")

            parsed = parse_syllabus_structured(extracted_text, orig_name, ctx.project_root)

            course = CourseStudio(
                id=None,
                course_code=str(parsed.get("course_code") or ""),
                course_name=str(parsed.get("course_name") or Path(orig_name).stem),
                professor=str(parsed.get("professor") or ""),
                professor_email=str(parsed.get("professor_email") or ""),
                schedule_time=str(parsed.get("schedule_time") or ""),
                classroom=str(parsed.get("classroom") or ""),
                credits=str(parsed.get("credits") or ""),
                office_hours=str(parsed.get("office_hours") or ""),
                office_location=str(parsed.get("office_location") or ""),
                exam_info=str(parsed.get("exam_info") or ""),
                textbooks=list(parsed.get("textbooks") or []),
                grading_breakdown=list(parsed.get("grading_breakdown") or []),
                course_calendar=list(parsed.get("course_calendar") or []),
                theme_color=ctx.pick_theme_color(),
                creation_mode="syllabus",
                description=str(parsed.get("description") or ""),
            )
            created = ctx.storage.create_course(course)

            chunks = split_into_chunks(extracted_text)
            ctx.storage.add_material(
                KnowledgeMaterial(
                    id=None,
                    course_id=int(created.id or 0),
                    title=orig_name,
                    category="syllabus",
                    filename=orig_name,
                    stored_path=ctx.rel_upload_url(saved_path),
                    file_size=file_size,
                    extracted_text=extracted_text,
                    summary=summarize_material(orig_name, extracted_text),
                    chunk_count=len(chunks),
                )
            )

            self._send_json({"course": created.to_dict()}, status=HTTPStatus.CREATED)

        def _handle_get_course(self, course_id: int) -> None:
            course = ctx.storage.get_course(course_id)
            if not course:
                self._send_json({"error": "Course not found"}, status=HTTPStatus.NOT_FOUND)
                return
            materials_raw = ctx.storage.list_materials(course_id)
            materials = [ctx.enrich_material_dict(m) for m in materials_raw]
            assignments = [a.to_dict() for a in ctx.storage.list_assignments(course_id)]
            exams = [ctx.refresh_exam_ppt_links(course_id, e).to_dict() for e in ctx.storage.list_exam_scopes(course_id)]

            textbook_toc_chapters: list[str] = []
            for m in materials_raw:
                if m.category == "textbook" and m.stored_path.startswith("/uploads/"):
                    pdf_path = (ctx.uploads_dir / m.stored_path[len("/uploads/") :]).resolve()
                    for item in extract_pdf_chapters(pdf_path):
                        if item["chapter"] not in textbook_toc_chapters:
                            textbook_toc_chapters.append(item["chapter"])
            if not textbook_toc_chapters and course.course_calendar:
                for row in course.course_calendar:
                    wk = str(row.get("week") or "").strip()
                    tp = str(row.get("topic") or "").strip()
                    note = str(row.get("note") or "").strip()
                    label = f"{wk}: {tp}" + (f" ({note})" if note else "")
                    if label.strip() and label not in textbook_toc_chapters:
                        textbook_toc_chapters.append(label)

            self._send_json(
                {
                    "course": course.to_dict(),
                    "materials": materials,
                    "assignments": assignments,
                    "exams": exams,
                    "textbook_toc_chapters": textbook_toc_chapters,
                }
            )

        def _handle_upload_material_raw(self, course_id: int, query_str: str) -> None:
            """Stream a raw binary file upload directly to disk (supports huge textbooks/PPTs without Base64)."""
            from urllib.parse import parse_qs

            course = ctx.storage.get_course(course_id)
            if not course:
                raise ValueError("课程不存在")
            qs = parse_qs(query_str or "")
            category = str((qs.get("category") or ["slides"])[0] or "slides")
            orig_name = str((qs.get("filename") or ["upload.bin"])[0] or "upload.bin")
            content_length = int(self.headers.get("Content-Length") or 0)
            if content_length <= 0:
                raise ValueError("Uploaded file is empty (0 bytes).")

            save_dir = ctx.uploads_dir / f"course_{course_id}/kb"
            save_dir.mkdir(parents=True, exist_ok=True)
            safe_name = _safe_filename(orig_name)
            unique_name = f"{int(time.time() * 1000)}_{safe_name}"
            saved_path = save_dir / unique_name

            remaining = content_length
            written = 0
            with saved_path.open("wb") as fh:
                while remaining > 0:
                    chunk = self.rfile.read(min(1024 * 1024, remaining))
                    if not chunk:
                        break
                    fh.write(chunk)
                    written += len(chunk)
                    remaining -= len(chunk)

            try:
                validate_uploaded_file(saved_path)
            except ValueError:
                saved_path.unlink(missing_ok=True)
                raise

            extracted_text = extract_text_from_file(saved_path)
            chunks = split_into_chunks(extracted_text)
            mat = ctx.storage.add_material(
                KnowledgeMaterial(
                    id=None,
                    course_id=course_id,
                    title=orig_name,
                    category=category,
                    filename=orig_name,
                    stored_path=ctx.rel_upload_url(saved_path),
                    file_size=written,
                    extracted_text=extracted_text,
                    summary=summarize_material(orig_name, extracted_text),
                    chunk_count=len(chunks),
                )
            )
            ctx.refresh_course_assignments_links(course_id)
            ctx.refresh_course_exam_links(course_id)
            self._send_json({"added": [ctx.enrich_material_dict(mat)]}, status=HTTPStatus.CREATED)

        def _handle_upload_materials(self, course_id: int, body: dict[str, Any]) -> None:
            course = ctx.storage.get_course(course_id)
            if not course:
                raise ValueError("课程不存在")
            files = body.get("files") or []
            category = str(body.get("category") or "slides")
            if not isinstance(files, list) or not files:
                raise ValueError("请选择资料文件")

            added: list[dict[str, Any]] = []
            for f_item in files:
                orig_name, saved_path, file_size = ctx.save_uploaded_payload(
                    f_item, f"course_{course_id}/kb"
                )
                try:
                    validate_uploaded_file(saved_path)
                except ValueError:
                    saved_path.unlink(missing_ok=True)
                    raise
                extracted_text = extract_text_from_file(saved_path)
                chunks = split_into_chunks(extracted_text)
                custom_title = str(f_item.get("title") or orig_name)
                mat = ctx.storage.add_material(
                    KnowledgeMaterial(
                        id=None,
                        course_id=course_id,
                        title=custom_title,
                        category=category,
                        filename=orig_name,
                        stored_path=ctx.rel_upload_url(saved_path),
                        file_size=file_size,
                        extracted_text=extracted_text,
                        summary=summarize_material(custom_title, extracted_text),
                        chunk_count=len(chunks),
                    )
                )
                added.append(ctx.enrich_material_dict(mat))

            ctx.refresh_course_assignments_links(course_id)
            ctx.refresh_course_exam_links(course_id)
            self._send_json({"added": added}, status=HTTPStatus.CREATED)

        def _handle_import_materials_from_gdrive(self, course_id: int, body: dict[str, Any]) -> None:
            course = ctx.storage.get_course(course_id)
            if not course:
                raise ValueError("课程不存在")
            urls = body.get("urls") or []
            if isinstance(urls, str):
                urls = [urls]
            urls = [str(u).strip() for u in urls if str(u).strip()]
            category = str(body.get("category") or "slides")
            if not urls:
                raise ValueError("请输入至少一个 Google Drive 分享链接")

            # Expand any folder URLs into direct file URLs
            expanded_urls: list[str] = []
            for u in urls:
                kind, item_id = parse_google_drive_url(u)
                if kind == "folder":
                    expanded_urls.extend(list_public_folder_urls(item_id)[:25])
                else:
                    expanded_urls.append(u)

            if not expanded_urls:
                raise ValueError("未找到可导入的文件")

            save_dir = ctx.uploads_dir / f"course_{course_id}/kb"
            save_dir.mkdir(parents=True, exist_ok=True)

            target_urls = expanded_urls[:25]

            def _download_one(idx_url: tuple[int, str]) -> tuple[int, str | None, bytes | None, str | None]:
                idx, f_url = idx_url
                try:
                    orig_name, raw_bytes, _mime = download_google_drive_raw(f_url)
                    return idx, orig_name, raw_bytes, None
                except Exception as exc:
                    return idx, None, None, f"{f_url}: {exc}"

            from concurrent.futures import ThreadPoolExecutor

            workers = min(5, max(1, len(target_urls)))
            with ThreadPoolExecutor(max_workers=workers) as pool:
                downloaded = list(pool.map(_download_one, enumerate(target_urls)))
            downloaded.sort(key=lambda item: item[0])

            added: list[dict[str, Any]] = []
            skipped: list[str] = []
            for idx, orig_name, raw_bytes, err_msg in downloaded:
                if err_msg or not orig_name or raw_bytes is None:
                    skipped.append(err_msg or "下载失败")
                    continue
                try:
                    safe_name = _safe_filename(orig_name)
                    unique_name = f"{int(time.time() * 1000)}_{idx}_{safe_name}"
                    saved_path = save_dir / unique_name
                    saved_path.write_bytes(raw_bytes)
                    extracted_text = extract_text_from_file(saved_path)
                    chunks = split_into_chunks(extracted_text)
                    mat = ctx.storage.add_material(
                        KnowledgeMaterial(
                            id=None,
                            course_id=course_id,
                            title=orig_name,
                            category=category,
                            filename=orig_name,
                            stored_path=ctx.rel_upload_url(saved_path),
                            file_size=len(raw_bytes),
                            extracted_text=extracted_text,
                            summary=summarize_material(orig_name, extracted_text),
                            chunk_count=len(chunks),
                        )
                    )
                    added.append(ctx.enrich_material_dict(mat))
                except Exception as exc:
                    skipped.append(f"{orig_name}: {exc}")

            if not added:
                raise ValueError(skipped[0] if skipped else "导入失败")

            ctx.refresh_course_assignments_links(course_id)
            ctx.refresh_course_exam_links(course_id)
            self._send_json({"added": added, "skipped_count": len(skipped)}, status=HTTPStatus.CREATED)

        def _handle_get_material_slides(self, material_id: int) -> None:
            mat = ctx.storage.get_material(material_id)
            if not mat:
                self._send_json({"error": "Material not found"}, status=HTTPStatus.NOT_FOUND)
                return
            rel = (mat.stored_path or "").lstrip("/")
            fpath = ctx.uploads_dir / rel[len("uploads/"):] if rel.startswith("uploads/") else Path(mat.filename)
            if fpath.suffix.lower() == ".pdf" and fpath.is_file():
                total_pages = 0
                aspect_ratio = 16 / 9
                try:
                    import warnings as _w
                    with _w.catch_warnings():
                        _w.simplefilter("ignore")
                        try:
                            import pymupdf as fitz_mod  # type: ignore[import-not-found]
                        except ImportError:
                            import fitz as fitz_mod  # type: ignore[import-not-found]
                    with fitz_mod.open(str(fpath)) as doc:
                        total_pages = len(doc)
                        if total_pages > 0:
                            r = doc[0].rect
                            if r.height > 0:
                                aspect_ratio = round(float(r.width) / float(r.height), 4)
                except Exception:
                    total_pages = 0
                if total_pages > 0:
                    self._send_json({
                        "mode": "pdf_pages",
                        "total_pages": total_pages,
                        "aspect_ratio": aspect_ratio,
                        "title": mat.title,
                    })
                    return
                self._send_json({"mode": "pdf", "url": mat.stored_path, "title": mat.title})
                return
            slides = extract_material_slides(fpath, mat.extracted_text or "")
            self._send_json({"mode": "slides", "slides": slides, "title": mat.title})

        def _handle_get_material_page_words(self, material_id: int, page_num: int) -> None:
            mat = ctx.storage.get_material(material_id)
            if not mat:
                self._send_json({"error": "Material not found"}, status=HTTPStatus.NOT_FOUND)
                return
            rel = (mat.stored_path or "").lstrip("/")
            fpath = ctx.uploads_dir / rel[len("uploads/"):] if rel.startswith("uploads/") else Path(mat.filename)
            if not fpath.is_file() or fpath.suffix.lower() != ".pdf":
                self._send_json({"words": [], "page_text": ""})
                return
            import warnings as _w
            with _w.catch_warnings():
                _w.simplefilter("ignore")
                try:
                    import pymupdf as fitz_mod  # type: ignore[import-not-found]
                except ImportError:
                    import fitz as fitz_mod  # type: ignore[import-not-found]
            with fitz_mod.open(str(fpath)) as doc:
                idx = max(0, min(page_num - 1, len(doc) - 1))
                page = doc[idx]
                w = float(page.rect.width) or 1.0
                h = float(page.rect.height) or 1.0
                raw_words = page.get_text("words") or []
                raw_words.sort(key=lambda item: (item[5], item[6], item[7]))
                words = [
                    {
                        "t": str(item[4]),
                        "l": round(float(item[0]) / w * 100.0, 3),
                        "y": round(float(item[1]) / h * 100.0, 3),
                        "w": round(max(0.2, (float(item[2]) - float(item[0])) / w * 100.0), 3),
                        "h": round(max(0.5, (float(item[3]) - float(item[1])) / h * 100.0), 3),
                    }
                    for item in raw_words
                    if str(item[4]).strip()
                ]
                page_text = page.get_text("text") or ""
            self._send_json({"width": w, "height": h, "words": words, "page_text": page_text})

        def _handle_classroom_auto_slide(self, body: dict[str, Any]) -> None:
            from .ai_extractor import _call_llm_json

            course_id = int(body.get("course_id") or 0)
            material_id = int(body.get("material_id") or 0)
            page_num = int(body.get("page") or 1)
            page_text = str(body.get("page_text") or "").strip()
            caption_ctx = str(body.get("caption_context") or "").strip()

            course = ctx.storage.get_course(course_id)
            course_name = f"{course.course_code} {course.course_name}".strip() if course else "大学专业课"
            materials = ctx.storage.list_materials(course_id) if course else []
            mat = next((m for m in materials if m.id == material_id), None)

            prev_text = ""
            next_text = ""
            if mat:
                rel = (mat.stored_path or "").lstrip("/")
                fpath = ctx.uploads_dir / rel[len("uploads/"):] if rel.startswith("uploads/") else Path(mat.filename)
                if fpath.is_file() and fpath.suffix.lower() == ".pdf":
                    try:
                        import warnings as _w
                        with _w.catch_warnings():
                            _w.simplefilter("ignore")
                            try:
                                import pymupdf as fitz_mod  # type: ignore[import-not-found]
                            except ImportError:
                                import fitz as fitz_mod  # type: ignore[import-not-found]
                        with fitz_mod.open(str(fpath)) as doc:
                            total = len(doc)
                            cur_idx = max(0, min(page_num - 1, total - 1))
                            if not page_text:
                                page_text = (doc[cur_idx].get_text("text") or "").strip()
                            if cur_idx > 0:
                                prev_text = (doc[cur_idx - 1].get_text("text") or "").strip()
                            if cur_idx + 1 < total:
                                next_text = (doc[cur_idx + 1].get_text("text") or "").strip()
                    except Exception:
                        pass

            if not page_text:
                self._send_json(
                    {
                        "explanation_md": f"第 {page_num} 页主要为标题或纯图示，无核心正文需要解析。",
                        "terminologies": [],
                    }
                )
                return

            sys_prompt = (
                "你是一位严谨高效的全英专业课随堂助教。请针对当前这一页 PPT 生成【结构清晰、讲解透彻、便于快速理解的中文整页笔记】，并提取本页原文中出现的所有核心专业术语（terminology）。\n"
                "严格遵守以下要求：\n"
                "1. explanation_md：禁止写成一大段密密麻麻的连续文字！必须严格使用以下紧凑 Markdown 分块结构（专业名词附英文，公式用 $...$ LaTeX，总字数控制在 240-420 字）：\n"
                "#### 核心主题\n"
                "一句话精准概括本页核心（≤30字）。\n\n"
                "#### 要点拆解\n"
                "- **要点名**：把该要点讲透（2-4 句）：不仅翻译定义，还要解释背后的逻辑/原因、拆解公式含义或结合本页例子说明注意事项（共 2-5 条）。\n\n"
                "#### 上下文衔接\n"
                "1-2 句话说明本页如何承接上一页、又为下一页做了什么铺垫。\n"
                "2. terminologies：提取本页 PPT 原文中真实出现的核心英文专业术语/关键词（3-8 个，必须是本页原文里原样出现过的英文词或短语，便于在原文中精准匹配高亮），每个术语给出【2-3 个】准确简短的中文意思，用“ / ”分隔（最贴合语境的排第一）。\n"
                '只输出合法 JSON：{"explanation_md": "...", "terminologies": [{"term": "原文英文术语", "translation": "意思1 / 意思2"}]}'
            )
            user_prompt = (
                f"课程：{course_name}\n"
                f"课件：{mat.title if mat else ''} 第 {page_num} 页\n\n"
                + (f"【上一页 PPT】\n{prev_text[:900]}\n\n" if prev_text else "")
                + f"【当前第 {page_num} 页 PPT 原文】\n{page_text[:2500]}\n\n"
                + (f"【下一页 PPT】\n{next_text[:900]}\n\n" if next_text else "")
                + (f"【课堂实时语音字幕参考】\n{caption_ctx[-800:]}" if caption_ctx else "")
            )
            res = _call_llm_json(sys_prompt, user_prompt, ctx.project_root)
            if not isinstance(res, dict) or not str(res.get("explanation_md") or "").strip():
                raise ValueError("自动解析该页失败，请检查 API 配置")

            raw_terms = res.get("terminologies") if isinstance(res.get("terminologies"), list) else []
            terms = []
            for t in raw_terms:
                if isinstance(t, dict) and str(t.get("term") or "").strip() and str(t.get("translation") or "").strip():
                    terms.append(
                        {
                            "term": str(t["term"]).strip(),
                            "translation": str(t["translation"]).strip(),
                        }
                    )
            self._send_json(
                {
                    "explanation_md": str(res["explanation_md"]).strip(),
                    "terminologies": terms,
                }
            )

        def _handle_classroom_translate(self, body: dict[str, Any]) -> None:
            from .ai_extractor import _call_llm_json

            course_id = int(body.get("course_id") or 0)
            selected_text = str(body.get("selected_text") or "").strip()
            context_snippet = str(body.get("context_snippet") or "").strip()
            if not selected_text:
                raise ValueError("请先选中要翻译的词语")

            course = ctx.storage.get_course(course_id)
            course_name = f"{course.course_code} {course.course_name}".strip() if course else "大学专业课"

            sys_prompt = (
                "你是一位严谨的双语专业课翻译专家。请严格结合给定学科和上下文，提取并给出用户选中英文词/短语的中文翻译。\n"
                "要求：\n"
                "1. translation 字段必须给出【至少 2 个、最多 3 个】准确简短的中文意思，用“ / ”分隔，把最贴合当前上下文的意思放在第一个（例如：表示 / 表征 / 表达）。\n"
                "2. 如果选中词因划词被截断了首尾字母（如 'fully connecte'），请结合上下文自动还原完整规范词形放入 term 字段。\n"
                '只输出合法 JSON：{"term": "规范英文词/短语", "translation": "意思1 / 意思2（/ 意思3）"}'
            )
            user_prompt = (
                f"课程：{course_name}\n"
                f"选中词：{selected_text}\n"
                f"上下文：{context_snippet or selected_text}"
            )
            res = _call_llm_json(sys_prompt, user_prompt, ctx.project_root)
            if not isinstance(res, dict) or not str(res.get("translation") or "").strip():
                raise ValueError("翻译失败，请检查 API 配置后重试")
            self._send_json(
                {
                    "term": str(res.get("term") or selected_text).strip(),
                    "translation": str(res.get("translation") or "").strip(),
                }
            )

        def _handle_classroom_ai_reply(self, body: dict[str, Any]) -> None:
            course_id = int(body.get("course_id") or 0)
            material_id = int(body.get("material_id") or 0)
            selected_text = str(body.get("selected_text") or "").strip()
            context_snippet = str(body.get("context_snippet") or "").strip()
            page_num = int(body.get("page") or 1)
            page_text = str(body.get("page_text") or "").strip()
            caption_ctx = str(body.get("caption_context") or "").strip()
            history = body.get("messages") or []
            user_question = str(body.get("user_question") or "").strip()
            if not selected_text:
                raise ValueError("请先选中要解析的文字")

            course = ctx.storage.get_course(course_id)
            course_dict = course.to_dict() if course else {}
            materials = ctx.storage.list_materials(course_id) if course else []
            mat = next((m for m in materials if m.id == material_id), None)
            chapter_title = f"{mat.title} (Page {page_num})" if mat else f"Page {page_num}"

            # Pull previous / current / next slide text directly from PDF for full lecture context
            prev_text = ""
            next_text = ""
            if mat:
                rel = (mat.stored_path or "").lstrip("/")
                fpath = ctx.uploads_dir / rel[len("uploads/"):] if rel.startswith("uploads/") else Path(mat.filename)
                if fpath.is_file() and fpath.suffix.lower() == ".pdf":
                    try:
                        import warnings as _w
                        with _w.catch_warnings():
                            _w.simplefilter("ignore")
                            try:
                                import pymupdf as fitz_mod  # type: ignore[import-not-found]
                            except ImportError:
                                import fitz as fitz_mod  # type: ignore[import-not-found]
                        with fitz_mod.open(str(fpath)) as doc:
                            total = len(doc)
                            cur_idx = max(0, min(page_num - 1, total - 1))
                            if not page_text:
                                page_text = (doc[cur_idx].get_text("text") or "").strip()
                            if cur_idx > 0:
                                prev_text = (doc[cur_idx - 1].get_text("text") or "").strip()
                            if cur_idx + 1 < total:
                                next_text = (doc[cur_idx + 1].get_text("text") or "").strip()
                    except Exception:
                        pass

            analysis_ctx_parts = []
            if prev_text:
                analysis_ctx_parts.append(f"【上一页 PPT（第 {page_num - 1} 页）】\n{prev_text}")
            if page_text:
                analysis_ctx_parts.append(f"【当前 PPT（第 {page_num} 页）】\n{page_text}")
            if next_text:
                analysis_ctx_parts.append(f"【下一页 PPT（第 {page_num + 1} 页）】\n{next_text}")
            if caption_ctx:
                analysis_ctx_parts.append(f"【课堂实时语音字幕】\n{caption_ctx[-1200:]}")
            analysis_context = "\n\n".join(analysis_ctx_parts) or selected_text

            effective_snippet = context_snippet or page_text[:400] or selected_text
            effective_question = user_question or (
                f"帮我看看「{selected_text}」在这个上下文「{effective_snippet}」里是什么意思。\n"
                "请不要写成一整段长文，不要写英文解释，必须用以下简洁分点 Markdown 格式输出（总计 120 字以内）：\n"
                "- **中文翻译**：给出最贴合语境的中文译名\n"
                "- **语境含义**：1-2 句结合本页内容解释它的意思\n"
                "- **文中作用**：1 句话说明它在定义/推导中的作用"
            )
            chapter_item = {
                "chapter": chapter_title,
                "analysis_md": analysis_context,
                "matched_ppt_ids": [material_id] if material_id else [],
            }

            reply = generate_thread_reply(
                course_dict=course_dict,
                chapter_item=chapter_item,
                all_materials=materials,
                selected_text=selected_text,
                context_snippet=effective_snippet,
                history_messages=history if isinstance(history, list) else [],
                user_question=effective_question,
                project_root=ctx.project_root,
            )
            self._send_json({"reply": reply})

        def _handle_get_material_page_image(self, material_id: int, page_num: int) -> None:
            mat = ctx.storage.get_material(material_id)
            if not mat:
                self._send_json({"error": "Material not found"}, status=HTTPStatus.NOT_FOUND)
                return
            rel = (mat.stored_path or "").lstrip("/")
            fpath = ctx.uploads_dir / rel[len("uploads/"):] if rel.startswith("uploads/") else Path(mat.filename)
            if not fpath.is_file() or fpath.suffix.lower() != ".pdf":
                self._send_json({"error": "Not a PDF material"}, status=HTTPStatus.BAD_REQUEST)
                return
            cache_dir = ctx.uploads_dir / "slide_cache" / f"mat_{material_id}"
            cache_dir.mkdir(parents=True, exist_ok=True)
            cached_png = cache_dir / f"p_{page_num}.png"
            if not cached_png.is_file():
                import warnings as _w
                with _w.catch_warnings():
                    _w.simplefilter("ignore")
                    try:
                        import pymupdf as fitz_mod  # type: ignore[import-not-found]
                    except ImportError:
                        import fitz as fitz_mod  # type: ignore[import-not-found]
                with fitz_mod.open(str(fpath)) as doc:
                    idx = max(0, min(page_num - 1, len(doc) - 1))
                    pix = doc[idx].get_pixmap(dpi=165)
                    pix.save(str(cached_png))
            data = cached_png.read_bytes()
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "image/png")
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "public, max-age=86400")
            self.end_headers()
            self.wfile.write(data)

        def _handle_get_material(self, material_id: int) -> None:
            mat = ctx.storage.get_material(material_id)
            if not mat:
                self._send_json({"error": "Material not found"}, status=HTTPStatus.NOT_FOUND)
                return
            self._send_json({"material": mat.to_dict(include_text=True)})

        def _handle_create_assignment(self, course_id: int, body: dict[str, Any]) -> None:
            course = ctx.storage.get_course(course_id)
            if not course:
                raise ValueError("课程不存在")

            screenshot_payload = body.get("screenshot")
            req_files_payload = body.get("requirement_files") or []
            if not screenshot_payload and not req_files_payload:
                raise ValueError("请上传作业界面截图或作业相关要求文件")

            screenshot_url = ""
            screenshot_ocr_text = ""
            all_filenames: list[str] = []

            if isinstance(screenshot_payload, dict) and screenshot_payload.get("data_base64"):
                s_name, s_path, _ = ctx.save_uploaded_payload(
                    screenshot_payload, f"course_{course_id}/assignments"
                )
                screenshot_url = ctx.rel_upload_url(s_path)
                screenshot_ocr_text = extract_text_from_image(s_path)
                all_filenames.append(s_name)

            attachment_records: list[dict[str, str]] = []
            doc_texts: list[str] = []
            for rf in req_files_payload:
                if not isinstance(rf, dict) or not rf.get("data_base64"):
                    continue
                r_name, r_path, _ = ctx.save_uploaded_payload(
                    rf, f"course_{course_id}/assignments"
                )
                r_url = ctx.rel_upload_url(r_path)
                r_text = extract_text_from_file(r_path)
                attachment_records.append({"filename": r_name, "url": r_url})
                all_filenames.append(r_name)
                if r_text:
                    doc_texts.append(f"--- File: {r_name} ---\n{r_text}")

            combined_doc_text = "\n\n".join(doc_texts)
            parsed = parse_assignment_structured(
                screenshot_ocr_text=screenshot_ocr_text,
                requirement_doc_text=combined_doc_text,
                filenames=all_filenames,
                project_root=ctx.project_root,
            )

            kb_materials = ctx.storage.list_materials(course_id)
            retrieval_query = (
                f"{parsed.get('title', '')}\n{parsed.get('summary', '')}\n"
                f"{combined_doc_text[:3000]}\n{screenshot_ocr_text[:1500]}"
            )
            related_kb = retrieve_related_materials(retrieval_query, kb_materials, top_k=4)

            item = AssignmentItem(
                id=None,
                course_id=course_id,
                title=str(parsed.get("title") or "未命名作业"),
                due_date=str(parsed.get("due_date") or ""),
                points=str(parsed.get("points") or ""),
                submission_format=str(parsed.get("submission_format") or ""),
                status="pending",
                summary=str(parsed.get("summary") or ""),
                requirements_checklist=list(parsed.get("requirements_checklist") or []),
                key_constraints=list(parsed.get("key_constraints") or []),
                screenshot_path=screenshot_url,
                screenshot_ocr_text=screenshot_ocr_text,
                attachment_files=attachment_records,
                requirement_raw_text=combined_doc_text,
                related_materials=related_kb,
            )
            created = ctx.storage.create_assignment(item)
            self._send_json({"assignment": created.to_dict()}, status=HTTPStatus.CREATED)

        def _handle_get_assignment(self, assignment_id: int) -> None:
            asgn = ctx.storage.get_assignment(assignment_id)
            if not asgn:
                self._send_json({"error": "Assignment not found"}, status=HTTPStatus.NOT_FOUND)
                return
            kb_materials = ctx.storage.list_materials(asgn.course_id)
            if kb_materials and not asgn.related_materials:
                query = f"{asgn.title}\n{asgn.summary}\n{asgn.requirement_raw_text}\n{asgn.screenshot_ocr_text}"
                latest_related = retrieve_related_materials(query, kb_materials, top_k=4)
                if latest_related:
                    asgn = ctx.storage.update_assignment(assignment_id, {"related_materials": latest_related}) or asgn
            self._send_json({"assignment": asgn.to_dict()})

        def _handle_save_exam_scope(self, course_id: int, body: dict[str, Any]) -> None:
            course = ctx.storage.get_course(course_id)
            if not course:
                raise ValueError("课程不存在")

            mode = str(body.get("mode") or "custom_text").strip()
            exam_name = str(body.get("exam_name") or "").strip()
            exam_id = body.get("id")
            custom_input = str(body.get("custom_input") or "").strip()
            raw_ppt_ids = body.get("selected_ppt_ids") or []
            selected_ppt_ids = [int(x) for x in raw_ppt_ids if str(x).isdigit()]

            # A newly created exam can start as an empty named workspace. Scope
            # analysis is performed later from the detail view.
            if mode == "manual_name":
                if not exam_name:
                    raise ValueError("请输入考试名称")
                analyzed = {
                    "exam_time": "",
                    "exam_location": "",
                    "exam_format": "",
                    "scope_summary": "",
                    "matched_ppts": [],
                    "textbook_chapters": [],
                }
            else:
                raw_chapters = body.get("selected_chapters") or []
                selected_chapters = [str(x).strip() for x in raw_chapters if str(x).strip()]

                if mode == "custom_text" and not custom_input:
                    raise ValueError("请粘贴考试发布信息")
                if mode == "select_ppt" and not selected_ppt_ids and not selected_chapters:
                    raise ValueError("请至少勾选课本章节或知识库材料")

                # The announcement workflow may omit a separate name. Prefer
                # a recognizable Exam/Quiz label from the pasted text, then
                # fall back to the next available exam number.
                if not exam_name:
                    label_match = re.search(
                        r"(?i)\b((?:exam|quiz|midterm|final|test)\s*[-#]?\s*\d*)\b|((?:考试|测验|期中|期末)\s*[一二三四五六七八九十0-9]*)",
                        custom_input,
                    )
                    if label_match:
                        exam_name = (label_match.group(1) or label_match.group(2) or "").strip()
                    if not exam_name:
                        exam_name = f"Exam {len(ctx.storage.list_exam_scopes(course_id)) + 1}"

                exam_time_opt = str(body.get("exam_time") or "").strip()
                exam_location_opt = str(body.get("exam_location") or "").strip()
                exam_format_opt = str(body.get("exam_format") or "").strip()

                all_materials = ctx.storage.list_materials(course_id)
                analyzed = analyze_exam_scope(
                    mode=mode,
                    course_dict=course.to_dict(),
                    all_materials=all_materials,
                    custom_input=custom_input,
                    selected_ppt_ids=selected_ppt_ids,
                    selected_chapters=selected_chapters,
                    exam_time_opt=exam_time_opt,
                    exam_location_opt=exam_location_opt,
                    exam_format_opt=exam_format_opt,
                    project_root=ctx.project_root,
                )

            saved = ctx.storage.save_exam_scope(
                ExamScopeItem(
                    id=int(exam_id) if exam_id is not None else None,
                    course_id=course_id,
                    exam_name=exam_name,
                    mode=mode,
                    custom_input=custom_input,
                    exam_time=str(analyzed.get("exam_time") or ""),
                    exam_location=str(analyzed.get("exam_location") or ""),
                    exam_format=str(analyzed.get("exam_format") or ""),
                    matched_ppts=list(analyzed.get("matched_ppts") or []),
                    textbook_chapters=list(analyzed.get("textbook_chapters") or []),
                    scope_summary=str(analyzed.get("scope_summary") or ""),
                )
            )
            saved = ctx.refresh_exam_ppt_links(course_id, saved)
            self._send_json({"exam": saved.to_dict()}, status=HTTPStatus.CREATED)

        def _handle_add_exam_chapter(self, exam_id: int, body: dict[str, Any]) -> None:
            exam = ctx.storage.get_exam_scope(exam_id)
            if not exam:
                self._send_json({"error": "考试记录不存在"}, status=HTTPStatus.NOT_FOUND)
                return

            title = str(body.get("title") or "").strip()
            if not title:
                raise ValueError("请输入自定义学习单元名称")

            raw_ids = body.get("material_ids") or []
            selected_ids: list[int] = []
            for x in raw_ids:
                try:
                    selected_ids.append(int(x))
                except (TypeError, ValueError):
                    continue

            all_mats = ctx.storage.list_materials(exam.course_id)
            mat_by_id = {int(m.id): m for m in all_mats if m.id is not None}
            selected_mats = [mat_by_id[mid] for mid in selected_ids if mid in mat_by_id]
            primary_ppt = next((m for m in selected_mats if m.category not in ("textbook", "syllabus")), None)

            initial_sources = [
                {
                    "material_id": int(m.id or 0),
                    "kind": "textbook" if m.category == "textbook" else "ppt",
                    "label": "参考教材" if m.category == "textbook" else "主讲 PPT",
                    "title": m.title,
                    "stored_path": m.stored_path,
                    "pages": [],
                    "subtitle": "自定义关联文件",
                }
                for m in selected_mats
            ]

            chapters = list(exam.textbook_chapters or [])
            chapters.append(
                {
                    "chapter": title,
                    "topics": "",
                    "source_ppt": primary_ppt.title if primary_ppt else "",
                    "source_material_id": int(primary_ppt.id or 0) if primary_ppt else 0,
                    "custom_material_ids": [int(m.id or 0) for m in selected_mats],
                    "analysis_sources": initial_sources,
                }
            )
            exam.textbook_chapters = chapters
            saved = ctx.storage.save_exam_scope(exam)
            self._send_json(
                {"exam": saved.to_dict(), "chapter_index": len(saved.textbook_chapters) - 1},
                status=HTTPStatus.CREATED,
            )

        def _handle_reorder_exam_chapters(self, exam_id: int, body: dict[str, Any]) -> None:
            exam = ctx.storage.get_exam_scope(exam_id)
            if not exam:
                self._send_json({"error": "Exam not found"}, status=HTTPStatus.NOT_FOUND)
                return
            chapters = list(exam.textbook_chapters or [])
            order = body.get("order")
            if isinstance(order, list) and len(order) == len(chapters) and sorted(order) == list(range(len(chapters))):
                reordered = [chapters[i] for i in order]
            else:
                from_idx = int(body.get("from_index", -1))
                to_idx = int(body.get("to_index", -1))
                if not (0 <= from_idx < len(chapters) and 0 <= to_idx < len(chapters)):
                    raise ValueError("无效的学习单元排序索引")
                item = chapters.pop(from_idx)
                chapters.insert(to_idx, item)
                reordered = chapters
            exam.textbook_chapters = reordered
            updated = ctx.storage.save_exam_scope(exam)
            self._send_json({"exam": updated.to_dict()})

        def _handle_delete_exam_chapter(self, exam_id: int, chapter_idx: int) -> None:
            exam = ctx.storage.get_exam_scope(exam_id)
            if not exam:
                self._send_json({"error": "考试记录不存在"}, status=HTTPStatus.NOT_FOUND)
                return
            chapters = list(exam.textbook_chapters or [])
            if not (0 <= chapter_idx < len(chapters)):
                self._send_json({"error": "学习单元不存在"}, status=HTTPStatus.NOT_FOUND)
                return
            chapters.pop(chapter_idx)
            exam.textbook_chapters = chapters
            saved = ctx.storage.save_exam_scope(exam)
            self._send_json({"exam": saved.to_dict()})

        def _handle_create_exam_quiz(self, exam_id: int, body: dict[str, Any]) -> None:
            exam = ctx.storage.get_exam_scope(exam_id)
            if not exam:
                self._send_json({"error": "考试记录不存在"}, status=HTTPStatus.NOT_FOUND)
                return
            course = ctx.storage.get_course(exam.course_id)
            if not course:
                self._send_json({"error": "课程不存在"}, status=HTTPStatus.NOT_FOUND)
                return

            chapter_idx = int(body.get("chapter_index") or 0)
            chapters = list(exam.textbook_chapters or [])
            if not (0 <= chapter_idx < len(chapters)):
                raise ValueError("目标学习单元不存在")

            difficulty = str(body.get("difficulty") or "经典基础题").strip()
            language = str(body.get("language") or "中文").strip()
            choice_mode = str(body.get("choice_mode") or "single").strip().lower()
            if choice_mode not in ("single", "multi", "mixed"):
                choice_mode = "single"
            raw_tc = body.get("type_counts") if isinstance(body.get("type_counts"), dict) else {}
            type_counts: dict[str, int] = {}
            for k in ("choice", "fill", "true_false"):
                val = raw_tc.get(k)
                if val is None or val == "":
                    continue
                if isinstance(val, bool) or isinstance(val, float):
                    raise ValueError("Question count per selected type must be an integer between 5 and 50 (decimals are not allowed).")
                if isinstance(val, int):
                    v = val
                elif isinstance(val, str):
                    s_val = val.strip()
                    if not re.fullmatch(r"\d+", s_val):
                        raise ValueError("Question count per selected type must be an integer between 5 and 50.")
                    v = int(s_val)
                else:
                    raise ValueError("Question count per selected type must be an integer between 5 and 50.")
                if v < 5 or v > 50:
                    raise ValueError("Question count per selected type must be an integer between 5 and 50.")
                type_counts[k] = v
            if not type_counts:
                raise ValueError("Please select at least one question type with a count between 5 and 50.")

            chapter_item = dict(chapters[chapter_idx])
            all_mats = ctx.storage.list_materials(exam.course_id)
            questions = generate_chapter_quiz(
                course_dict=course.to_dict(),
                chapter_item=chapter_item,
                all_materials=all_mats,
                difficulty=difficulty,
                language=language,
                type_counts=type_counts,
                project_root=ctx.project_root,
                choice_mode=choice_mode,
            )
            quiz_obj = {
                "id": f"qz_{int(time.time() * 1000)}",
                "difficulty": difficulty,
                "language": language,
                "choice_mode": choice_mode,
                "type_counts": type_counts,
                "count": len(questions),
                "questions": questions,
                "user_answers": {},
                "submitted": False,
                "score": 0,
            }
            quizzes = list(chapter_item.get("quizzes") or [])
            quizzes.append(quiz_obj)
            chapter_item["quizzes"] = quizzes
            chapters[chapter_idx] = chapter_item
            exam.textbook_chapters = chapters
            saved = ctx.storage.save_exam_scope(exam)
            self._send_json({"exam": saved.to_dict(), "quiz": quiz_obj}, status=HTTPStatus.CREATED)

        def _handle_submit_exam_quiz(self, exam_id: int, quiz_id: str, body: dict[str, Any]) -> None:
            exam = ctx.storage.get_exam_scope(exam_id)
            if not exam:
                self._send_json({"error": "考试记录不存在"}, status=HTTPStatus.NOT_FOUND)
                return
            user_answers = body.get("user_answers") if isinstance(body.get("user_answers"), dict) else {}
            reset_mode = bool(body.get("reset", False))
            chapters = list(exam.textbook_chapters or [])
            found_quiz = None
            for idx, ch in enumerate(chapters):
                quizzes = list(ch.get("quizzes") or [])
                for q_idx, qz in enumerate(quizzes):
                    if qz.get("id") == quiz_id:
                        qz = dict(qz)
                        if reset_mode:
                            qz["user_answers"] = {}
                            qz["submitted"] = False
                            qz["score"] = 0
                        else:
                            clean_ans = {str(k): str(v).strip() for k, v in user_answers.items()}
                            score = 0
                            for q in qz.get("questions") or []:
                                qtype = str(q.get("type") or "choice").lower()
                                u_val = clean_ans.get(q.get("id"), "").strip()
                                c_val = str(q.get("answer") or "").strip()
                                if qtype == "choice":
                                    if u_val.upper()[:1] == c_val.upper()[:1] and u_val:
                                        score += 1
                                elif qtype == "multi_choice":
                                    u_set = "".join(sorted({ch for ch in u_val.upper() if ch in ("A", "B", "C", "D")}))
                                    c_set = "".join(sorted({ch for ch in c_val.upper() if ch in ("A", "B", "C", "D")}))
                                    if u_set and u_set == c_set:
                                        score += 1
                                elif qtype == "true_false":
                                    if u_val.lower() == c_val.lower() and u_val:
                                        score += 1
                                else:
                                    norm_u = re.sub(r"[\s$]+", "", u_val).lower()
                                    norm_c = re.sub(r"[\s$]+", "", c_val).lower()
                                    if norm_u and norm_u == norm_c:
                                        score += 1
                            qz["user_answers"] = clean_ans
                            qz["submitted"] = True
                            qz["score"] = score
                        quizzes[q_idx] = qz
                        ch = dict(ch)
                        ch["quizzes"] = quizzes
                        chapters[idx] = ch
                        found_quiz = qz
                        break
                if found_quiz:
                    break
            if not found_quiz:
                self._send_json({"error": "试题不存在"}, status=HTTPStatus.NOT_FOUND)
                return
            exam.textbook_chapters = chapters
            saved = ctx.storage.save_exam_scope(exam)
            self._send_json({"exam": saved.to_dict(), "quiz": found_quiz})

        def _handle_delete_exam_quiz(self, exam_id: int, quiz_id: str) -> None:
            exam = ctx.storage.get_exam_scope(exam_id)
            if not exam:
                self._send_json({"error": "考试记录不存在"}, status=HTTPStatus.NOT_FOUND)
                return
            chapters = list(exam.textbook_chapters or [])
            for idx, ch in enumerate(chapters):
                quizzes = list(ch.get("quizzes") or [])
                new_quizzes = [qz for qz in quizzes if qz.get("id") != quiz_id]
                if len(new_quizzes) != len(quizzes):
                    ch = dict(ch)
                    ch["quizzes"] = new_quizzes
                    chapters[idx] = ch
                    break
            exam.textbook_chapters = chapters
            saved = ctx.storage.save_exam_scope(exam)
            self._send_json({"exam": saved.to_dict()})

        def _handle_analyze_exam_chapter(self, exam_id: int, body: dict[str, Any]) -> None:
            exam = ctx.storage.get_exam_scope(exam_id)
            if not exam:
                raise ValueError("考试记录不存在")
            course = ctx.storage.get_course(exam.course_id)
            if not course:
                raise ValueError("课程不存在")

            chapters = list(exam.textbook_chapters or [])
            chapter_idx = int(body.get("chapter_index") or 0)
            if chapter_idx < 0 or chapter_idx >= len(chapters):
                raise ValueError("所选章节索引无效")

            style_prompt = str(body.get("style_prompt") or "").strip()
            all_materials = ctx.storage.list_materials(exam.course_id)
            analysis_md, analysis_sources = generate_chapter_analysis(
                course_dict=course.to_dict(),
                chapter_item=chapters[chapter_idx],
                all_materials=all_materials,
                custom_style_prompt=style_prompt,
                project_root=ctx.project_root,
            )

            updated_chap = dict(chapters[chapter_idx])
            updated_chap["style_prompt"] = style_prompt
            updated_chap["analysis_md"] = analysis_md
            updated_chap["analysis_sources"] = analysis_sources
            chapters[chapter_idx] = updated_chap
            exam.textbook_chapters = chapters

            saved = ctx.storage.save_exam_scope(exam)
            self._send_json({"exam": saved.to_dict(), "chapter_index": chapter_idx})

        def _handle_import_exam_chapter_markdown(self, exam_id: int, body: dict[str, Any]) -> None:
            exam = ctx.storage.get_exam_scope(exam_id)
            if not exam:
                raise ValueError("考试记录不存在")

            chapters = list(exam.textbook_chapters or [])
            chapter_idx = int(body.get("chapter_index") or 0)
            if chapter_idx < 0 or chapter_idx >= len(chapters):
                raise ValueError("所选章节索引无效")

            filename = str(body.get("filename") or "").strip()
            clear_marks = bool(body.get("clear_marks", False))
            zip_base64 = body.get("zip_base64")
            asset_count = 0

            if isinstance(zip_base64, str) and zip_base64.strip():
                clean_md, detected_md_name, asset_count = _extract_markdown_zip_base64(
                    zip_base64=zip_base64,
                    uploads_dir=ctx.uploads_dir,
                    course_id=exam.course_id,
                    exam_id=exam_id,
                    chapter_idx=chapter_idx,
                )
                if not filename:
                    filename = detected_md_name
            else:
                raw_md = body.get("markdown")
                if not isinstance(raw_md, str):
                    raise ValueError("请上传有效的 Markdown (.md) 或包含 Markdown 与图片的 .zip 压缩包")
                clean_md = raw_md.lstrip("\ufeff").replace("\r\n", "\n").replace("\r", "\n").strip()
                if not clean_md:
                    raise ValueError("导入的 Markdown 文件内容为空")

            updated_chap = dict(chapters[chapter_idx])
            updated_chap["analysis_md"] = clean_md
            if filename:
                updated_chap["imported_md_name"] = filename
            if clear_marks:
                updated_chap["annotations"] = []
                updated_chap["threads"] = []

            chapters[chapter_idx] = updated_chap
            exam.textbook_chapters = chapters

            saved = ctx.storage.save_exam_scope(exam)
            self._send_json(
                {
                    "exam": saved.to_dict(),
                    "chapter_index": chapter_idx,
                    "asset_count": asset_count,
                }
            )

        def _handle_create_exam_thread(self, exam_id: int, body: dict[str, Any]) -> None:
            exam = ctx.storage.get_exam_scope(exam_id)
            if not exam:
                raise ValueError("考试记录不存在")
            course = ctx.storage.get_course(exam.course_id)
            if not course:
                raise ValueError("课程不存在")

            chapters = list(exam.textbook_chapters or [])
            chapter_idx = int(body.get("chapter_index") or 0)
            if chapter_idx < 0 or chapter_idx >= len(chapters):
                raise ValueError("所选章节索引无效")

            selected_text = str(body.get("selected_text") or "").strip()
            if not selected_text:
                raise ValueError("请先选中需要提问的文本内容")

            prefix = str(body.get("prefix") or "")[-80:]
            suffix = str(body.get("suffix") or "")[:80]
            context_snippet = f"{prefix}{selected_text}{suffix}".strip()

            chapter = dict(chapters[chapter_idx])
            quiz_id = str(body.get("quiz_id") or "").strip()
            target_quiz_idx = -1
            if quiz_id:
                quizzes = list(chapter.get("quizzes") or [])
                target_quiz_idx = next((i for i, qz in enumerate(quizzes) if qz.get("id") == quiz_id), -1)
                if target_quiz_idx == -1:
                    raise ValueError("目标试题不存在")
                target_container = dict(quizzes[target_quiz_idx])
            else:
                target_container = chapter

            threads = list(target_container.get("threads") or [])

            # Reuse existing thread if the exact same selection + surrounding context already exists
            for existing in threads:
                if existing.get("selected_text") == selected_text and existing.get("prefix", "") == prefix:
                    self._send_json({"exam": exam.to_dict(), "thread": existing})
                    return

            auto_explain = body.get("auto_explain", True) is not False
            now_str = time.strftime("%Y-%m-%d %H:%M:%S")
            initial_messages: list[dict[str, str]] = []

            if auto_explain:
                all_materials = ctx.storage.list_materials(exam.course_id)
                initial_reply = generate_thread_reply(
                    course_dict=course.to_dict(),
                    chapter_item=chapter,
                    all_materials=all_materials,
                    selected_text=selected_text,
                    context_snippet=context_snippet,
                    history_messages=[],
                    user_question="",
                    project_root=ctx.project_root,
                )
                initial_messages.append({"role": "assistant", "content": initial_reply, "created_at": now_str})

            thread_obj = {
                "id": f"th_{int(time.time() * 1000)}",
                "selected_text": selected_text,
                "prefix": prefix,
                "suffix": suffix,
                "messages": initial_messages,
                "created_at": now_str,
            }
            threads.append(thread_obj)
            if quiz_id:
                quizzes = list(chapter.get("quizzes") or [])
                target_container["threads"] = threads
                quizzes[target_quiz_idx] = target_container
                chapter["quizzes"] = quizzes
            else:
                chapter["threads"] = threads
            chapters[chapter_idx] = chapter
            exam.textbook_chapters = chapters

            saved = ctx.storage.save_exam_scope(exam)
            self._send_json({"exam": saved.to_dict(), "thread": thread_obj}, status=HTTPStatus.CREATED)

        def _handle_reply_exam_thread(self, exam_id: int, thread_id: str, body: dict[str, Any]) -> None:
            exam = ctx.storage.get_exam_scope(exam_id)
            if not exam:
                raise ValueError("考试记录不存在")
            course = ctx.storage.get_course(exam.course_id)
            if not course:
                raise ValueError("课程不存在")

            question = str(body.get("question") or "").strip()
            if not question:
                raise ValueError("请输入追问内容")

            chapters = list(exam.textbook_chapters or [])
            chapter_idx = int(body.get("chapter_index") or 0)
            if chapter_idx < 0 or chapter_idx >= len(chapters):
                raise ValueError("所选章节索引无效")

            chapter = dict(chapters[chapter_idx])
            quiz_id = str(body.get("quiz_id") or "").strip()
            target_quiz_idx = -1
            if quiz_id:
                quizzes = list(chapter.get("quizzes") or [])
                target_quiz_idx = next((i for i, qz in enumerate(quizzes) if qz.get("id") == quiz_id), -1)
                if target_quiz_idx == -1:
                    raise ValueError("目标试题不存在")
                target_container = dict(quizzes[target_quiz_idx])
            else:
                target_container = chapter

            threads = list(target_container.get("threads") or [])
            target_idx = next((i for i, t in enumerate(threads) if t.get("id") == thread_id), -1)
            if target_idx == -1:
                raise ValueError("提问线程不存在")

            target = dict(threads[target_idx])
            messages = list(target.get("messages") or [])
            context_snippet = f"{target.get('prefix', '')}{target.get('selected_text', '')}{target.get('suffix', '')}".strip()

            all_materials = ctx.storage.list_materials(exam.course_id)
            reply_text = generate_thread_reply(
                course_dict=course.to_dict(),
                chapter_item=chapter,
                all_materials=all_materials,
                selected_text=str(target.get("selected_text") or ""),
                context_snippet=context_snippet,
                history_messages=messages,
                user_question=question,
                project_root=ctx.project_root,
            )

            now_str = time.strftime("%Y-%m-%d %H:%M:%S")
            messages.append({"role": "user", "content": question, "created_at": now_str})
            messages.append({"role": "assistant", "content": reply_text, "created_at": now_str})
            target["messages"] = messages
            threads[target_idx] = target
            if quiz_id:
                quizzes = list(chapter.get("quizzes") or [])
                target_container["threads"] = threads
                quizzes[target_quiz_idx] = target_container
                chapter["quizzes"] = quizzes
            else:
                chapter["threads"] = threads
            chapters[chapter_idx] = chapter
            exam.textbook_chapters = chapters

            saved = ctx.storage.save_exam_scope(exam)
            self._send_json({"exam": saved.to_dict(), "thread": target})

        def _handle_delete_exam_thread(self, exam_id: int, thread_id: str) -> None:
            exam = ctx.storage.get_exam_scope(exam_id)
            if not exam:
                raise ValueError("考试记录不存在")
            chapters = list(exam.textbook_chapters or [])
            changed = False
            for idx, ch in enumerate(chapters):
                updated_ch = dict(ch)
                ch_changed = False
                threads = list(ch.get("threads") or [])
                filtered = [t for t in threads if t.get("id") != thread_id]
                if len(filtered) != len(threads):
                    updated_ch["threads"] = filtered
                    ch_changed = True
                quizzes = list(updated_ch.get("quizzes") or [])
                q_changed = False
                for qi, qz in enumerate(quizzes):
                    q_threads = list(qz.get("threads") or [])
                    q_filtered = [t for t in q_threads if t.get("id") != thread_id]
                    if len(q_filtered) != len(q_threads):
                        qz_copy = dict(qz)
                        qz_copy["threads"] = q_filtered
                        quizzes[qi] = qz_copy
                        q_changed = True
                if q_changed:
                    updated_ch["quizzes"] = quizzes
                    ch_changed = True
                if ch_changed:
                    chapters[idx] = updated_ch
                    changed = True
            if changed:
                exam.textbook_chapters = chapters
                exam = ctx.storage.save_exam_scope(exam)
            self._send_json({"exam": exam.to_dict()})

        def _handle_create_exam_annotation(self, exam_id: int, body: dict[str, Any]) -> None:
            exam = ctx.storage.get_exam_scope(exam_id)
            if not exam:
                raise ValueError("考试记录不存在")
            chapters = list(exam.textbook_chapters or [])
            chapter_idx = int(body.get("chapter_index") or 0)
            if chapter_idx < 0 or chapter_idx >= len(chapters):
                raise ValueError("所选章节索引无效")

            selected_text = str(body.get("selected_text") or "").strip()
            if not selected_text:
                raise ValueError("请先选中需要标注的文本")

            kind = str(body.get("kind") or "highlight")
            if kind not in ("highlight", "underline"):
                kind = "highlight"
            color = str(body.get("color") or "blue")
            if color not in ("blue", "green", "red"):
                color = "blue"

            prefix = str(body.get("prefix") or "")[-80:]
            suffix = str(body.get("suffix") or "")[:80]

            chapter = dict(chapters[chapter_idx])
            quiz_id = str(body.get("quiz_id") or "").strip()
            ann_obj = {
                "id": f"ann_{int(time.time() * 1000)}",
                "kind": kind,
                "color": color,
                "selected_text": selected_text,
                "prefix": prefix,
                "suffix": suffix,
                "created_at": time.strftime("%Y-%m-%d %H:%M:%S"),
            }
            if quiz_id:
                quizzes = list(chapter.get("quizzes") or [])
                q_idx = next((i for i, qz in enumerate(quizzes) if qz.get("id") == quiz_id), -1)
                if q_idx == -1:
                    raise ValueError("目标试题不存在")
                qz_copy = dict(quizzes[q_idx])
                anns = list(qz_copy.get("annotations") or [])
                anns.append(ann_obj)
                qz_copy["annotations"] = anns
                quizzes[q_idx] = qz_copy
                chapter["quizzes"] = quizzes
            else:
                annotations = list(chapter.get("annotations") or [])
                annotations.append(ann_obj)
                chapter["annotations"] = annotations
            chapters[chapter_idx] = chapter
            exam.textbook_chapters = chapters

            saved = ctx.storage.save_exam_scope(exam)
            self._send_json({"exam": saved.to_dict(), "annotation": ann_obj}, status=HTTPStatus.CREATED)

        def _handle_delete_exam_annotation(self, exam_id: int, ann_id: str) -> None:
            exam = ctx.storage.get_exam_scope(exam_id)
            if not exam:
                raise ValueError("考试记录不存在")
            chapters = list(exam.textbook_chapters or [])
            changed = False
            for idx, ch in enumerate(chapters):
                updated_ch = dict(ch)
                ch_changed = False
                annotations = list(ch.get("annotations") or [])
                filtered = [a for a in annotations if a.get("id") != ann_id]
                if len(filtered) != len(annotations):
                    updated_ch["annotations"] = filtered
                    ch_changed = True
                quizzes = list(updated_ch.get("quizzes") or [])
                q_changed = False
                for qi, qz in enumerate(quizzes):
                    q_anns = list(qz.get("annotations") or [])
                    q_filtered = [a for a in q_anns if a.get("id") != ann_id]
                    if len(q_filtered) != len(q_anns):
                        qz_copy = dict(qz)
                        qz_copy["annotations"] = q_filtered
                        quizzes[qi] = qz_copy
                        q_changed = True
                if q_changed:
                    updated_ch["quizzes"] = quizzes
                    ch_changed = True
                if ch_changed:
                    chapters[idx] = updated_ch
                    changed = True
            if changed:
                exam.textbook_chapters = chapters
                exam = ctx.storage.save_exam_scope(exam)
            self._send_json({"exam": exam.to_dict()})

        def _handle_sync_chapter_marks(self, exam_id: int, chapter_idx: int, body: dict[str, Any]) -> None:
            """Atomically sync threads and annotations for a chapter or quiz (supports style edits and Ctrl+Z undo)."""
            exam = ctx.storage.get_exam_scope(exam_id)
            if not exam:
                raise ValueError("考试记录不存在")
            chapters = list(exam.textbook_chapters or [])
            if chapter_idx < 0 or chapter_idx >= len(chapters):
                raise ValueError("所选章节索引无效")

            chapter = dict(chapters[chapter_idx])
            quiz_id = str(body.get("quiz_id") or "").strip()
            if quiz_id:
                quizzes = list(chapter.get("quizzes") or [])
                q_idx = next((i for i, qz in enumerate(quizzes) if qz.get("id") == quiz_id), -1)
                if q_idx == -1:
                    raise ValueError("目标试题不存在")
                qz_copy = dict(quizzes[q_idx])
                if isinstance(body.get("threads"), list):
                    qz_copy["threads"] = body["threads"]
                if isinstance(body.get("annotations"), list):
                    qz_copy["annotations"] = body["annotations"]
                quizzes[q_idx] = qz_copy
                chapter["quizzes"] = quizzes
            else:
                if isinstance(body.get("threads"), list):
                    chapter["threads"] = body["threads"]
                if isinstance(body.get("annotations"), list):
                    chapter["annotations"] = body["annotations"]
            chapters[chapter_idx] = chapter
            exam.textbook_chapters = chapters

            saved = ctx.storage.save_exam_scope(exam)
            self._send_json({"exam": saved.to_dict()})

        # -------------------- Helpers --------------------

        def _read_json_body(self) -> dict[str, Any]:
            length = int(self.headers.get("Content-Length") or 0)
            if length <= 0:
                return {}
            if length > 40 * 1024 * 1024:
                raise ValueError("上传文件大小超过限制")
            raw = self.rfile.read(length)
            return json.loads(raw.decode("utf-8"))

        def _send_json(self, payload: dict[str, Any], status: HTTPStatus = HTTPStatus.OK) -> None:
            encoded = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(int(status))
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(encoded)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(encoded)

        def _serve_file_under(
            self, base_dir: Path, rel_path: str, fallback_index: bool = False
        ) -> None:
            base_resolved = base_dir.resolve()
            candidate = (base_resolved / rel_path).resolve()
            if base_resolved not in candidate.parents and candidate != base_resolved:
                self._send_json({"error": "Forbidden path"}, status=HTTPStatus.FORBIDDEN)
                return
            if not candidate.is_file():
                if fallback_index and (base_resolved / "index.html").is_file():
                    candidate = base_resolved / "index.html"
                else:
                    self._send_json({"error": "File not found"}, status=HTTPStatus.NOT_FOUND)
                    return

            mime, _ = mimetypes.guess_type(str(candidate))
            content_type = mime or "application/octet-stream"
            if content_type.startswith("text/") or content_type == "application/javascript":
                content_type += "; charset=utf-8"

            data = candidate.read_bytes()
            self.send_response(int(HTTPStatus.OK))
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
            self.end_headers()
            self.wfile.write(data)

    return Handler


def run_server(project_root: Path, host: str = "127.0.0.1", port: int = 8765) -> None:
    ctx = StudyPilotAppContext(project_root)
    handler_cls = create_handler(ctx)
    server = ThreadingHTTPServer((host, port), handler_cls)
    print(f"StudySpace running at http://{host}:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
