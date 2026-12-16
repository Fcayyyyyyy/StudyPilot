"""Zero-config Google Drive public share link downloader."""
from __future__ import annotations

import base64
import html as html_lib
import http.cookiejar
import mimetypes
import re
import ssl
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
)
MAX_DOWNLOAD_BYTES = 120 * 1024 * 1024  # 120 MB safety cap


def parse_google_drive_url(raw_url: str) -> tuple[str, str]:
    """Return (kind, file_id) from a Google Drive / Docs / Slides / Sheets URL."""
    url = str(raw_url or "").strip()
    if not url:
        raise ValueError("请输入 Google Drive 链接")

    patterns = [
        ("folder", r"drive\.google\.com/drive/(?:u/\d+/)?folders/([a-zA-Z0-9_-]{10,})"),
        ("docs", r"docs\.google\.com/document/d/([a-zA-Z0-9_-]{10,})"),
        ("slides", r"docs\.google\.com/presentation/d/([a-zA-Z0-9_-]{10,})"),
        ("sheets", r"docs\.google\.com/spreadsheets/d/([a-zA-Z0-9_-]{10,})"),
        ("file", r"drive\.google\.com/file/d/([a-zA-Z0-9_-]{10,})"),
        ("file", r"drive\.google\.com/(?:open|uc)\?[^#\s]*\bid=([a-zA-Z0-9_-]{10,})"),
        ("file", r"drive\.usercontent\.google\.com/download\?[^#\s]*\bid=([a-zA-Z0-9_-]{10,})"),
    ]
    for kind, pat in patterns:
        m = re.search(pat, url)
        if m:
            return kind, m.group(1)

    raise ValueError("无法识别该 Google Drive 链接，请粘贴标准的文件、文件夹或 Docs/Slides 分享链接")


def _extract_filename(headers: Any, default_name: str, content_type: str) -> str:
    cd = headers.get("Content-Disposition") or ""
    # RFC 5987 filename*=UTF-8''...
    m_star = re.search(r"filename\*\s*=\s*(?:UTF-8|utf-8)''([^;\r\n]+)", cd)
    if m_star:
        name = urllib.parse.unquote(m_star.group(1).strip().strip('"'))
        if name:
            return name
    m_plain = re.search(r'filename\s*=\s*"([^"]+)"|filename\s*=\s*([^;\r\n]+)', cd)
    if m_plain:
        raw_name = (m_plain.group(1) or m_plain.group(2) or "").strip().strip('"')
        try:
            raw_name = raw_name.encode("latin-1").decode("utf-8")
        except Exception:
            pass
        if raw_name:
            return raw_name

    # Fallback extension from Content-Type
    ctype = (content_type or "").split(";")[0].strip().lower()
    ext = mimetypes.guess_extension(ctype) or ""
    if ext == ".jpe":
        ext = ".jpg"
    if ext and not default_name.lower().endswith(ext):
        return f"{default_name}{ext}"
    return default_name


def _build_confirm_url(html_text: str, file_id: str) -> str | None:
    """Parse Google Drive large-file virus-scan confirmation form if present."""
    if "download-form" not in html_text and "confirm=" not in html_text:
        return None
    action_m = re.search(r'<form[^>]+id="download-form"[^>]+action="([^"]+)"', html_text)
    action = html_lib.unescape(action_m.group(1)) if action_m else "https://drive.usercontent.google.com/download"
    params: dict[str, str] = {"id": file_id, "export": "download"}
    for inp_m in re.finditer(r'<input[^>]+type="hidden"[^>]*>', html_text):
        tag = inp_m.group(0)
        n_m = re.search(r'name="([^"]+)"', tag)
        v_m = re.search(r'value="([^"]*)"', tag)
        if n_m and v_m:
            params[n_m.group(1)] = html_lib.unescape(v_m.group(1))
    if "confirm" not in params:
        c_m = re.search(r'confirm=([0-9A-Za-z_-]+)', html_text)
        if c_m:
            params["confirm"] = c_m.group(1)
    return f"{action}?{urllib.parse.urlencode(params)}"


def download_google_drive_raw(raw_url: str) -> tuple[str, bytes, str]:
    """Download a public Google Drive file and return (filename, raw_bytes, mime_type)."""
    kind, file_id = parse_google_drive_url(raw_url)
    if kind == "docs":
        target_url = f"https://docs.google.com/document/d/{file_id}/export?format=pdf"
        fallback_name = f"google_doc_{file_id[:8]}.pdf"
    elif kind == "slides":
        target_url = f"https://docs.google.com/presentation/d/{file_id}/export/pdf"
        fallback_name = f"google_slides_{file_id[:8]}.pdf"
    elif kind == "sheets":
        target_url = f"https://docs.google.com/spreadsheets/d/{file_id}/export?format=pdf"
        fallback_name = f"google_sheet_{file_id[:8]}.pdf"
    else:
        target_url = f"https://drive.google.com/uc?export=download&id={file_id}"
        fallback_name = f"gdrive_{file_id[:8]}"

    jar = http.cookiejar.CookieJar()
    ssl_ctx = ssl.create_default_context()
    opener = urllib.request.build_opener(
        urllib.request.HTTPCookieProcessor(jar),
        urllib.request.HTTPSHandler(context=ssl_ctx),
    )

    def _fetch(url: str) -> tuple[bytes, str, Any, str]:
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with opener.open(req, timeout=45) as resp:
            ctype = resp.headers.get("Content-Type") or "application/octet-stream"
            data = resp.read(MAX_DOWNLOAD_BYTES + 1)
            if len(data) > MAX_DOWNLOAD_BYTES:
                raise ValueError("文件超过 120MB 大小限制，请直接本地上传")
            return data, ctype, resp.headers, resp.geturl()

    try:
        data, ctype, headers, final_url = _fetch(target_url)
    except urllib.error.HTTPError as exc:
        if exc.code in (401, 403):
            raise ValueError("该 Google Drive 文件未开启公开访问，请先将权限设为「知道链接的任何人可查看」") from exc
        if exc.code == 404:
            raise ValueError("Google Drive 文件不存在或链接已失效") from exc
        raise ValueError(f"Google Drive 下载失败（HTTP {exc.code}）") from exc
    except Exception as exc:
        raise ValueError(f"无法连接 Google Drive，请检查网络或代理设置（{exc}）") from exc

    if "text/html" in ctype.lower():
        html_text = data.decode("utf-8", errors="replace")
        confirm_url = _build_confirm_url(html_text, file_id)
        if confirm_url:
            try:
                data, ctype, headers, final_url = _fetch(confirm_url)
            except Exception as exc:
                raise ValueError(f"Google Drive 大文件确认下载失败（{exc}）") from exc

    if "text/html" in ctype.lower() or "accounts.google.com" in (final_url or ""):
        raise ValueError("该 Google Drive 文件未开启公开访问，请先将权限设为「知道链接的任何人可查看」")

    if not data:
        raise ValueError("下载到的文件内容为空")

    filename = _extract_filename(headers, fallback_name, ctype)
    mime_clean = (ctype.split(";")[0].strip() or mimetypes.guess_type(filename)[0] or "application/octet-stream")
    return filename, data, mime_clean


def download_google_drive_url(raw_url: str) -> dict[str, str]:
    """Download a public Google Drive file and return {name, data_base64} payload."""
    filename, data, mime_clean = download_google_drive_raw(raw_url)
    b64 = base64.b64encode(data).decode("ascii")
    return {
        "name": filename,
        "data_base64": f"data:{mime_clean};base64,{b64}",
    }


def list_public_folder_items(folder_id: str) -> list[dict[str, str]]:
    """List {url, name} items inside a public Google Drive folder."""
    embed_url = f"https://drive.google.com/embeddedfolderview?id={folder_id}#list"
    ssl_ctx = ssl.create_default_context()
    req = urllib.request.Request(embed_url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(req, context=ssl_ctx, timeout=30) as resp:
            final_url = resp.geturl() or ""
            html_text = resp.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as exc:
        if exc.code in (401, 403):
            raise ValueError("该 Google Drive 文件夹未开启公开访问，请先将权限设为「知道链接的任何人可查看」") from exc
        if exc.code == 404:
            raise ValueError("Google Drive 文件夹不存在或链接已失效") from exc
        raise ValueError(f"无法读取 Google Drive 文件夹（HTTP {exc.code}）") from exc
    except Exception as exc:
        raise ValueError(f"无法连接 Google Drive 文件夹，请检查网络或代理设置（{exc}）") from exc

    if "accounts.google.com" in final_url or "ServiceLogin" in html_text:
        raise ValueError("该 Google Drive 文件夹未开启公开访问，请先将权限设为「知道链接的任何人可查看」")

    found: list[dict[str, str]] = []
    seen: set[str] = set()

    # Primary: parse flip-entry blocks to get exact file title + URL
    entry_pat = re.compile(
        r'<a[^>]+href="(https://(?:drive|docs)\.google\.com/(?:file|document|presentation|spreadsheets)/d/([a-zA-Z0-9_-]{10,})[^"]*)"[^>]*>([\s\S]*?)</a>',
        re.IGNORECASE,
    )
    for m in entry_pat.finditer(html_text):
        full_url, fid, inner = m.group(1), m.group(2), m.group(3)
        if fid == folder_id or fid in seen:
            continue
        title_m = re.search(r'class="[^"]*flip-entry-title[^"]*"[^>]*>([\s\S]*?)</div>', inner, re.IGNORECASE)
        raw_title = title_m.group(1) if title_m else re.sub(r"<[^>]+>", " ", inner)
        clean_title = html_lib.unescape(re.sub(r"\s+", " ", raw_title)).strip()
        if not clean_title:
            continue
        seen.add(fid)
        clean_url = re.sub(r"\?.*$", "", full_url)
        found.append({"url": clean_url, "name": clean_title})

    # Fallback: plain regex if entry structure differs
    if not found:
        link_pat = re.compile(
            r"https://(?:drive|docs)\.google\.com/(?:file|document|presentation|spreadsheets)/d/([a-zA-Z0-9_-]{10,})"
        )
        for m in link_pat.finditer(html_text):
            fid = m.group(1)
            if fid == folder_id or fid in seen:
                continue
            seen.add(fid)
            found.append({"url": m.group(0), "name": f"文件 {len(found) + 1} ({fid[:8]})"})

    if not found:
        raise ValueError("该文件夹中未检测到可直接导入的文件（请确认文件夹已公开且包含文件，而非仅包含子文件夹）")
    return found


def list_public_folder_urls(folder_id: str) -> list[str]:
    """List direct file / Docs / Slides / Sheets URLs inside a public Google Drive folder."""
    return [item["url"] for item in list_public_folder_items(folder_id)]


def download_google_drive_items(raw_url: str, max_folder_files: int = 25) -> list[dict[str, str]]:
    """Download either a single Google Drive file or all files inside a public folder."""
    kind, item_id = parse_google_drive_url(raw_url)
    if kind == "folder":
        file_urls = list_public_folder_urls(item_id)[:max_folder_files]
        items: list[dict[str, str]] = []
        for u in file_urls:
            items.append(download_google_drive_url(u))
        return items
    return [download_google_drive_url(raw_url)]
