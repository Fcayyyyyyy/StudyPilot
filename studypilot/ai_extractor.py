"""Hybrid LLM (DeepSeek / OpenAI-compatible) + Local Regex Structured Extractor."""

from __future__ import annotations

import json
import os
import re
import ssl
import time
import urllib.error
import urllib.parse
import urllib.request
from html import unescape
from datetime import datetime
from pathlib import Path
from typing import Any


def _runtime_config_path(project_root: Path) -> Path:
    return project_root / "data" / "llm_config.json"


def load_env_config(project_root: Path) -> dict[str, str]:
    """Load API configuration from runtime data/llm_config.json, .env files, or OS env."""
    cfg: dict[str, str] = {
        "DEEPSEEK_BASE_URL": "https://api.deepseek.com",
        "DEEPSEEK_MODEL": "deepseek-chat",
        "DEEPSEEK_API_KEY": "",
    }
    env_path = project_root / ".env"
    if env_path.is_file():
        for raw_line in env_path.read_text(encoding="utf-8", errors="ignore").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            cfg[k.strip()] = v.strip().strip('"').strip("'")

    for key in ("DEEPSEEK_API_KEY", "DEEPSEEK_MODEL", "DEEPSEEK_BASE_URL", "OPENAI_API_KEY", "OPENAI_BASE_URL"):
        if os.environ.get(key):
            cfg[key] = os.environ[key]

    # Runtime UI-saved configuration overrides .env defaults
    rt_path = _runtime_config_path(project_root)
    if rt_path.is_file():
        try:
            saved = json.loads(rt_path.read_text(encoding="utf-8"))
            if isinstance(saved, dict):
                if saved.get("base_url"):
                    cfg["DEEPSEEK_BASE_URL"] = str(saved["base_url"]).strip()
                if saved.get("model"):
                    cfg["DEEPSEEK_MODEL"] = str(saved["model"]).strip()
                if saved.get("api_key"):
                    cfg["DEEPSEEK_API_KEY"] = str(saved["api_key"]).strip()
        except Exception:
            pass
    return cfg


def save_runtime_llm_config(project_root: Path, base_url: str, api_key: str, model: str) -> dict[str, Any]:
    """Persist user-configured LLM settings in data/llm_config.json (excluded from source code)."""
    current = load_env_config(project_root)
    final_key = api_key.strip() if api_key.strip() else (current.get("DEEPSEEK_API_KEY") or current.get("OPENAI_API_KEY") or "")
    final_url = base_url.strip() or current.get("DEEPSEEK_BASE_URL") or "https://api.deepseek.com"
    final_model = model.strip() or current.get("DEEPSEEK_MODEL") or "deepseek-chat"

    rt_path = _runtime_config_path(project_root)
    rt_path.parent.mkdir(parents=True, exist_ok=True)
    rt_path.write_text(
        json.dumps(
            {"base_url": final_url, "api_key": final_key, "model": final_model},
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    return get_masked_llm_config(project_root)


def has_valid_api_key(project_root: Path) -> bool:
    """Return True if a non-placeholder LLM API key is configured for project_root."""
    cfg = load_env_config(project_root)
    raw_key = (cfg.get("DEEPSEEK_API_KEY") or cfg.get("OPENAI_API_KEY") or "").strip()
    return bool(raw_key and not raw_key.startswith("your_"))


def get_masked_llm_config(project_root: Path) -> dict[str, Any]:
    """Return current LLM configuration with masked API key for safe frontend display."""
    cfg = load_env_config(project_root)
    raw_key = cfg.get("DEEPSEEK_API_KEY") or cfg.get("OPENAI_API_KEY") or ""
    has_key = bool(raw_key and not raw_key.startswith("your_"))
    masked = f"{raw_key[:5]}...{raw_key[-4:]}" if has_key and len(raw_key) > 10 else ("已配置" if has_key else "")
    return {
        "base_url": cfg.get("DEEPSEEK_BASE_URL") or cfg.get("OPENAI_BASE_URL") or "https://api.deepseek.com",
        "model": cfg.get("DEEPSEEK_MODEL") or "deepseek-chat",
        "has_key": has_key,
        "masked_key": masked,
    }


def _chat_completions_endpoint(base_url: str) -> str:
    """Build the chat-completions URL for DeepSeek and OpenAI-compatible APIs.

    DeepSeek's current OpenAI-compatible endpoint is ``/chat/completions``
    (without ``/v1``), while many other compatible providers use
    ``/v1/chat/completions``.  A caller may also supply either path explicitly.
    """
    base = (base_url or "https://api.deepseek.com").strip().rstrip("/")
    if base.endswith("/chat/completions"):
        return base
    if base.endswith("/v1"):
        return f"{base}/chat/completions"
    host = urllib.parse.urlparse(base).netloc.lower()
    if host == "api.deepseek.com" or host.endswith(".api.deepseek.com"):
        return f"{base}/chat/completions"
    return f"{base}/v1/chat/completions"


def _chat_request_options(base_url: str) -> dict[str, Any]:
    """Return provider-specific options without breaking other OpenAI-compatible APIs."""
    host = urllib.parse.urlparse((base_url or "").strip()).netloc.lower()
    if host == "api.deepseek.com" or host.endswith(".api.deepseek.com"):
        # DeepSeek Flash enables thinking by default.  For this workstation we
        # need the final Markdown in message.content, not only reasoning_content.
        return {"thinking": {"type": "disabled"}}
    return {}


def test_llm_connection(
    project_root: Path,
    base_url: str = "",
    api_key: str = "",
    model: str = "",
) -> dict[str, Any]:
    """Test live connectivity to the configured OpenAI-compatible chat completion API."""
    cfg = load_env_config(project_root)
    use_key = api_key.strip() or cfg.get("DEEPSEEK_API_KEY") or cfg.get("OPENAI_API_KEY") or ""
    if not use_key or use_key.startswith("your_"):
        return {"ok": False, "error": "尚未填写有效的 API Key"}

    use_base = base_url.strip() or cfg.get("DEEPSEEK_BASE_URL") or "https://api.deepseek.com"
    endpoint = _chat_completions_endpoint(use_base)
    use_model = model.strip() or cfg.get("DEEPSEEK_MODEL") or "deepseek-chat"

    payload = {
        "model": use_model,
        "messages": [{"role": "user", "content": 'Reply with JSON only: {"status": "ok"}'}],
        "temperature": 0.1,
        "max_tokens": 32,
    }
    payload.update(_chat_request_options(use_base))
    t0 = time.perf_counter()
    try:
        ssl_ctx = ssl.create_default_context()
        req = urllib.request.Request(
            endpoint,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Authorization": f"Bearer {use_key}",
                "Content-Type": "application/json",
                "User-Agent": "StudySpace/0.1",
            },
            method="POST",
        )
        with urllib.request.urlopen(req, context=ssl_ctx, timeout=20) as resp:
            body = json.loads(resp.read().decode("utf-8"))
            elapsed_ms = int((time.perf_counter() - t0) * 1000)
            actual_model = body.get("model") or use_model
            reply = body["choices"][0]["message"]["content"].strip()
            return {
                "ok": True,
                "latency_ms": elapsed_ms,
                "model": actual_model,
                "reply": reply[:80],
            }
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")[:240]
        return {"ok": False, "error": f"HTTP {exc.code}: {err_body}"}
    except Exception as exc:
        return {"ok": False, "error": str(exc)}


def _extract_json_dict(raw_text: str) -> dict[str, Any] | None:
    """Robustly parse a JSON object from LLM markdown/text output."""
    cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw_text.strip(), flags=re.DOTALL).strip()
    try:
        parsed = json.loads(cleaned)
        if isinstance(parsed, dict):
            return parsed
    except Exception:
        pass
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start != -1 and end > start:
        try:
            parsed = json.loads(cleaned[start : end + 1])
            if isinstance(parsed, dict):
                return parsed
        except Exception:
            pass
    return None


def _call_llm_messages(
    messages: list[dict[str, str]],
    project_root: Path,
    temperature: float = 0.25,
) -> str | None:
    """Call OpenAI-compatible API with a multi-turn message list and return plain Markdown/text."""
    cfg = load_env_config(project_root)
    api_key = cfg.get("DEEPSEEK_API_KEY") or cfg.get("OPENAI_API_KEY") or ""
    if not api_key or api_key.startswith("your_"):
        return None

    base_url = (
        cfg.get("DEEPSEEK_BASE_URL")
        or cfg.get("OPENAI_BASE_URL")
        or "https://api.deepseek.com"
    )
    endpoint = _chat_completions_endpoint(base_url)

    configured_model = cfg.get("DEEPSEEK_MODEL") or "deepseek-chat"
    candidate_models = [configured_model]
    if configured_model != "deepseek-chat":
        candidate_models.append("deepseek-chat")

    ssl_ctx = ssl.create_default_context()

    for model_name in candidate_models:
        payload = {
            "model": model_name,
            "messages": messages,
            "temperature": temperature,
        }
        payload.update(_chat_request_options(base_url))
        try:
            req = urllib.request.Request(
                endpoint,
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                    "User-Agent": "StudySpace/0.1",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, context=ssl_ctx, timeout=65) as resp:
                if resp.status != 200:
                    continue
                data = json.loads(resp.read().decode("utf-8"))
                content = data["choices"][0]["message"]["content"].strip()
                if content:
                    return content
        except Exception:
            continue
    return None


def _call_llm_text(system_prompt: str, user_prompt: str, project_root: Path, temperature: float = 0.25) -> str | None:
    """Call OpenAI-compatible API and return plain Markdown/text response."""
    return _call_llm_messages(
        [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        project_root=project_root,
        temperature=temperature,
    )


def _call_llm_json(system_prompt: str, user_prompt: str, project_root: Path) -> dict[str, Any] | None:
    """Call OpenAI-compatible API using Windows native Trusted Root CA store (ssl.create_default_context)."""
    cfg = load_env_config(project_root)
    api_key = cfg.get("DEEPSEEK_API_KEY") or cfg.get("OPENAI_API_KEY") or ""
    if not api_key or api_key.startswith("your_"):
        return None

    base_url = (
        cfg.get("DEEPSEEK_BASE_URL")
        or cfg.get("OPENAI_BASE_URL")
        or "https://api.deepseek.com"
    )
    endpoint = _chat_completions_endpoint(base_url)

    configured_model = cfg.get("DEEPSEEK_MODEL") or "deepseek-chat"
    candidate_models = [configured_model]
    if configured_model != "deepseek-chat":
        candidate_models.append("deepseek-chat")

    ssl_ctx = ssl.create_default_context()

    for model_name in candidate_models:
        payload = {
            "model": model_name,
            "messages": [
                {"role": "system", "content": system_prompt + "\nIMPORTANT: Output raw valid JSON only, without markdown fences."},
                {"role": "user", "content": user_prompt},
            ],
            "temperature": 0.1,
            "max_tokens": 8192,
        }
        payload.update(_chat_request_options(base_url))
        try:
            req = urllib.request.Request(
                endpoint,
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                    "User-Agent": "StudySpace/0.1",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, context=ssl_ctx, timeout=42) as resp:
                if resp.status != 200:
                    continue
                data = json.loads(resp.read().decode("utf-8"))
                content = data["choices"][0]["message"]["content"]
                parsed = _extract_json_dict(content)
                if parsed is not None:
                    return parsed
        except Exception:
            continue
    return None


# Capture original references so callers can distinguish real unconfigured runs from patched unit tests.
_ORIG_CALL_LLM_MESSAGES = _call_llm_messages
_ORIG_CALL_LLM_TEXT = _call_llm_text
_ORIG_CALL_LLM_JSON = _call_llm_json


# ==================== 1. Syllabus Extraction ====================


def parse_syllabus_structured(text: str, filename: str, project_root: Path) -> dict[str, Any]:
    """Extract comprehensive course studio fields from a syllabus document."""
    heuristic = _heuristic_parse_syllabus(text, filename)

    sys_prompt = (
        "You are an academic syllabus parser for a university learning workstation. "
        "Extract structured course metadata strictly from the provided syllabus text and return ONLY valid JSON "
        "with these keys:\n"
        "{\n"
        '  "course_code": "e.g. CS 101",\n'
        '  "course_name": "e.g. Python Programming",\n'
        '  "professor": "Instructor name",\n'
        '  "professor_email": "Instructor email",\n'
        '  "schedule_time": "Class meeting days & time, e.g. Mon / Wed 13:00 - 14:45",\n'
        '  "classroom": "Class room / building location, e.g. GEH B302",\n'
        '  "credits": "Course credit hours if stated in syllabus, e.g. 3 Credits (empty string if not stated)",\n'
        '  "office_hours": "Office hours schedule",\n'
        '  "office_location": "Instructor office room",\n'
        '  "exam_info": "Midterm and Final exam dates/policies",\n'
        '  "textbooks": ["Textbook 1", "Textbook 2"],\n'
        '  "grading_breakdown": [{"item": "Assignments", "weight": "30%"}],\n'
        '  "course_calendar": [{"week": "Week 1", "topic": "Introduction", "note": ""}],\n'
        '  "description": "1-2 sentence concise overview of the course"\n'
        "}\n"
        "Use empty string or empty list if a field is genuinely absent."
    )
    truncated_text = (text or "")[:12000]
    llm_data = _call_llm_json(
        sys_prompt,
        f"Filename: {filename}\n\nSyllabus Content:\n{truncated_text}",
        project_root,
    )

    if llm_data:
        merged = dict(heuristic)
        for key, val in llm_data.items():
            if val not in (None, "", [], {}):
                merged[key] = val
        merged["extraction_engine"] = "llm"
        return merged

    heuristic["extraction_engine"] = "local_heuristic"
    return heuristic


def _heuristic_parse_syllabus(text: str, filename: str) -> dict[str, Any]:
    """Rule-based regex fallback so syllabus extraction always works offline without API keys."""
    lines = [ln.strip() for ln in (text or "").splitlines() if ln.strip() and not ln.strip().startswith("[Page ")]
    full = "\n".join(lines)

    # Course code (e.g. CS 101, MATH 201, ENG 102)
    code_match = re.search(r"\b([A-Z]{2,5}\s*[-]?\s*\d{3,4}[A-Z]?)\b", full) or re.search(
        r"\b([A-Z]{2,5}\s*[-]?\s*\d{3,4}[A-Z]?)\b", filename.upper()
    )
    course_code = re.sub(r"\s+", " ", code_match.group(1)).strip() if code_match else ""

    # Course name
    course_name = ""
    name_patterns = [
        r"(?:Course\s*(?:Title|Name)|课程名称)\s*[:：]\s*(.+)",
        rf"{re.escape(course_code)}\s*[-:：·—]\s*(.+)" if course_code else r"^$",
    ]
    for pat in name_patterns:
        m = re.search(pat, full, flags=re.IGNORECASE)
        if m and m.group(1).strip():
            course_name = re.sub(r"\s*Syllabus.*$", "", m.group(1).strip(), flags=re.IGNORECASE)
            break
    if not course_name:
        for ln in lines[:6]:
            cleaned = re.sub(r"syllabus|course outline|fall \d{4}|spring \d{4}", "", ln, flags=re.I).strip(" -—:：·")
            if cleaned and len(cleaned) > 3 and cleaned != course_code:
                if course_code and cleaned.startswith(course_code):
                    cleaned = cleaned[len(course_code) :].strip(" -—:：·")
                if cleaned:
                    course_name = cleaned[:80]
                    break
    if not course_name:
        course_name = Path(filename).stem.replace("_", " ").replace("-", " ")

    def _find_field(patterns: list[str]) -> str:
        for pat in patterns:
            m = re.search(pat, full, flags=re.IGNORECASE)
            if m:
                return m.group(1).strip(" |·")
        return ""

    professor = _find_field([
        r"(?:Instructor|Professor|Lecturer|授课教师|任课教师|教师)\s*[:：]\s*([^\n|]+)",
    ])
    email_m = re.search(r"([a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+)", full)
    professor_email = email_m.group(1) if email_m else ""

    schedule_time = _find_field([
        r"(?:^|\n)\s*(?:Class\s*(?:Time|Schedule|Meeting)|Meeting\s*Time|Lecture\s*Time|Course\s*Schedule|Schedule|上课时间)\s*[:：]\s*([^\n|]+)",
    ])
    if not schedule_time:
        for ln in lines:
            if re.search(r"office\s*hours?|答疑", ln, flags=re.IGNORECASE):
                continue
            m_sched = re.search(
                r"((?:Mon|Tue|Wed|Thu|Fri|周一|周二|周三|周四|周五)[^\n]{2,36}\d{1,2}:\d{2}\s*[-–~]\s*\d{1,2}:\d{2})",
                ln,
                flags=re.IGNORECASE,
            )
            if m_sched:
                schedule_time = m_sched.group(1).strip(" |·")
                break
    classroom = _find_field([
        r"(?:^|\n)\s*(?:Classroom|Class\s*Location|Lecture\s*Room|Room|上课地点|教室)\s*[:：]\s*([^\n|]+)",
        r"(?:^|\n)\s*(?!Office\s*Location)(?:Course\s*)?Location\s*[:：]\s*([^\n|]+)",
    ])
    credits_raw = _find_field([
        r"(?:^|\n)\s*(?:Credits?|Credit\s*Hours?|Semester\s*Hours?|学分)\s*[:：]\s*(\d+(?:\.\d+)?(?:\s*(?:Credits?|Credit\s*Hours?|学分))?)",
        r"\b(\d+(?:\.\d+)?\s*(?:Credits?|Credit\s*Hours?|学分))\b",
    ])
    office_hours = _find_field([
        r"(?:^|\n)\s*(?:Office\s*Hours?|答疑时间)\s*[:：]\s*([^\n|]+)",
    ])
    office_location = _find_field([
        r"(?:^|\n)\s*(?:Office\s*(?:Location|Room)|Office|办公室)\s*[:：]\s*([^\n|]+)",
    ])
    exam_info = _find_field([
        r"(?:^|\n)\s*(?:Exam\s*(?:Schedule|Dates?|Info)|Final\s*Exam|Midterm\s*(?:&|and)\s*Final|考试安排|期末考试)\s*[:：]\s*([^\n]+)",
    ])

    # Textbooks
    textbooks: list[str] = []
    tb_section = re.search(
        r"(?:Required\s*)?(?:Textbooks?|Reference\s*Books?|参考教材|教材)\s*[:：]?\s*\n((?:.+\n){1,5})",
        full,
        flags=re.IGNORECASE,
    )
    if tb_section:
        for ln in tb_section.group(1).splitlines():
            s = ln.strip(" -•*1234567890.")
            if not s or re.match(r"^(Grading|Assessment|Course\s*Schedule|Office|评分|课程安排)", s, re.I):
                break
            if len(s) > 6:
                textbooks.append(s)

    # Grading breakdown (line-scoped so newlines never bleed across headings and digits like '(Week 5)' are preserved)
    grading: list[dict[str, str]] = []
    seen_items: set[str] = set()
    for ln in lines:
        clean_ln = re.sub(r"^[\s\-•*·]+", "", ln).strip()
        if not clean_ln:
            continue
        m = re.search(
            r"^([A-Za-z\u4e00-\u9fff][A-Za-z0-9\u4e00-\u9fff \t/&()\-]{1,60}?)\s*[:：|\-–]\s*(\d{1,3}(?:\.\d+)?\s*%)",
            clean_ln,
        )
        if not m:
            continue
        item_name = re.sub(r"\s+", " ", m.group(1)).strip(" -•*·:：|")
        weight = m.group(2).replace(" ", "")
        if item_name and item_name.lower() not in seen_items and len(grading) < 12:
            seen_items.add(item_name.lower())
            grading.append({"item": item_name, "weight": weight})

    # Course calendar (Week 1 ... Week N)
    calendar: list[dict[str, str]] = []
    for m in re.finditer(r"(Week\s*\d{1,2}|第\s*\d{1,2}\s*周)\s*[:：|\-–\s]\s*([^\n]+)", full, flags=re.IGNORECASE):
        wk = m.group(1).strip()
        rest = m.group(2).strip(" |")
        parts = [p.strip() for p in re.split(r"\s*\|\s*|\s*—\s*|\s*;\s*", rest, maxsplit=1)]
        topic = parts[0]
        note = parts[1] if len(parts) > 1 else ""
        if len(calendar) < 18:
            calendar.append({"week": wk, "topic": topic, "note": note})

    return {
        "course_code": course_code,
        "course_name": course_name,
        "professor": professor,
        "professor_email": professor_email,
        "schedule_time": schedule_time,
        "classroom": classroom,
        "credits": credits_raw,
        "office_hours": office_hours,
        "office_location": office_location,
        "exam_info": exam_info,
        "textbooks": textbooks,
        "grading_breakdown": grading,
        "course_calendar": calendar,
        "description": f"{course_code} {course_name}".strip(),
    }


# ==================== 2. Assignment Extraction ====================


def parse_assignment_structured(
    screenshot_ocr_text: str,
    requirement_doc_text: str,
    filenames: list[str],
    project_root: Path,
) -> dict[str, Any]:
    """Extract structured assignment DDL, metadata, and requirement checklist from screenshot + files."""
    heuristic = _heuristic_parse_assignment(screenshot_ocr_text, requirement_doc_text, filenames)

    sys_prompt = (
        "You are an assignment assistant inside a student learning workstation. "
        "You receive (1) OCR text from an assignment platform screenshot (used primarily for DDL/due date, "
        "points, submission type, and title) and (2) text from assignment specification files. "
        "Return ONLY valid JSON with these keys:\n"
        "{\n"
        '  "title": "Clear assignment title",\n'
        '  "due_date": "Normalized deadline in YYYY-MM-DD HH:MM format if possible (assume year 2026 if omitted), else original string",\n'
        '  "points": "e.g. 100 pts",\n'
        '  "submission_format": "e.g. File Upload (.py, .zip)",\n'
        '  "summary": "2-3 sentence summary in Chinese of what this assignment asks the student to do",\n'
        '  "requirements_checklist": [\n'
        '    {"id": 1, "text": "Specific actionable deliverable/task step in Chinese", "done": false}\n'
        "  ],\n"
        '  "key_constraints": ["Important grading rule, formatting rule, or penalty notice in Chinese"]\n'
        "}"
    )
    user_payload = (
        f"Attached Filenames: {', '.join(filenames)}\n\n"
        f"=== [A] Assignment Screenshot OCR Text ===\n{(screenshot_ocr_text or '')[:4000]}\n\n"
        f"=== [B] Assignment Requirement File Text ===\n{(requirement_doc_text or '')[:10000]}"
    )

    llm_data = _call_llm_json(sys_prompt, user_payload, project_root)
    if llm_data:
        merged = dict(heuristic)
        for key, val in llm_data.items():
            if val not in (None, "", [], {}):
                merged[key] = val
        # Ensure checklist items have consistent structure
        raw_list = merged.get("requirements_checklist", [])
        normalized_list: list[dict[str, Any]] = []
        for idx, entry in enumerate(raw_list, start=1):
            if isinstance(entry, dict) and entry.get("text"):
                normalized_list.append({"id": idx, "text": str(entry["text"]), "done": bool(entry.get("done", False))})
            elif isinstance(entry, str) and entry.strip():
                normalized_list.append({"id": idx, "text": entry.strip(), "done": False})
        if normalized_list:
            merged["requirements_checklist"] = normalized_list
        merged["due_date"] = normalize_due_date(str(merged.get("due_date", ""))) or heuristic["due_date"]
        merged["extraction_engine"] = "llm"
        return merged

    heuristic["extraction_engine"] = "local_heuristic"
    return heuristic


def normalize_due_date(raw: str) -> str:
    """Normalize common English/Chinese deadline strings to 'YYYY-MM-DD HH:MM'."""
    s = (raw or "").strip()
    if not s:
        return ""

    # ISO-like: 2026-12-19 23:59 or 2026/12/19 23:59
    m_iso = re.search(r"(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})(?:\s+(\d{1,2}):(\d{2}))?", s)
    if m_iso:
        yr, mo, dy = int(m_iso.group(1)), int(m_iso.group(2)), int(m_iso.group(3))
        hr = int(m_iso.group(4)) if m_iso.group(4) is not None else 23
        mi = int(m_iso.group(5)) if m_iso.group(5) is not None else 59
        return f"{yr:04d}-{mo:02d}-{dy:02d} {hr:02d}:{mi:02d}"

    # Chinese: 2026年12月19日 23:59 or 12月19日 23:59
    m_zh = re.search(r"(?:(20\d{2})年)?\s*(\d{1,2})月(\d{1,2})日(?:\s*(\d{1,2})[:：](\d{2}))?", s)
    if m_zh:
        yr = int(m_zh.group(1)) if m_zh.group(1) else 2026
        mo, dy = int(m_zh.group(2)), int(m_zh.group(3))
        hr = int(m_zh.group(4)) if m_zh.group(4) is not None else 23
        mi = int(m_zh.group(5)) if m_zh.group(5) is not None else 59
        return f"{yr:04d}-{mo:02d}-{dy:02d} {hr:02d}:{mi:02d}"

    # English Canvas style: Dec 19, 2026 at 11:59pm / December 19 at 23:59 / Dec 19 11:59 PM
    months = {
        "jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6,
        "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12,
    }
    m_en = re.search(
        r"\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(20\d{2}))?(?:\s*(?:at|by|,|-)?\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?)?",
        s,
        flags=re.IGNORECASE,
    )
    if m_en:
        mo = months[m_en.group(1)[:3].lower()]
        dy = int(m_en.group(2))
        yr = int(m_en.group(3)) if m_en.group(3) else 2026
        hr = int(m_en.group(4)) if m_en.group(4) is not None else 23
        mi = int(m_en.group(5)) if m_en.group(5) is not None else (59 if m_en.group(4) is None else 0)
        ampm = (m_en.group(6) or "").lower()
        if ampm == "pm" and hr < 12:
            hr += 12
        elif ampm == "am" and hr == 12:
            hr = 0
        try:
            datetime(yr, mo, dy, hr, mi)
            return f"{yr:04d}-{mo:02d}-{dy:02d} {hr:02d}:{mi:02d}"
        except ValueError:
            pass

    return s


def _heuristic_parse_assignment(
    screenshot_ocr_text: str,
    requirement_doc_text: str,
    filenames: list[str],
) -> dict[str, Any]:
    """Offline fallback parser for assignment screenshot OCR + specification documents."""
    combined_for_meta = f"{screenshot_ocr_text}\n{requirement_doc_text}".strip()

    # 1. Extract DDL (prioritize lines containing Due / Deadline / DDL / 截止)
    due_raw = ""
    ddl_patterns = [
        r"(?:Due\s*(?:Date)?|Deadline|DDL|截止(?:时间|日期)?)\s*[:：]?\s*([^\n|]{5,45})",
        r"((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:,?\s*20\d{2})?(?:\s+at\s+\d{1,2}:\d{2}\s*(?:am|pm)?)?)",
        r"(20\d{2}[-/.]\d{1,2}[-/.]\d{1,2}(?:\s+\d{1,2}:\d{2})?)",
        r"(\d{1,2}月\d{1,2}日(?:\s*\d{1,2}[:：]\d{2})?)",
    ]
    for src in (screenshot_ocr_text, requirement_doc_text):
        if not src:
            continue
        for pat in ddl_patterns:
            m = re.search(pat, src, flags=re.IGNORECASE)
            if m:
                candidate = normalize_due_date(m.group(1).strip())
                if candidate:
                    due_raw = candidate
                    break
        if due_raw:
            break

    # 2. Extract Points
    points = ""
    pts_m = re.search(r"(?:Points?|Score|满分|分值)\s*[:：]?\s*(\d{1,3}(?:\s*(?:pts|points|分))?)", combined_for_meta, re.I)
    if not pts_m:
        pts_m = re.search(r"\b(\d{2,3}\s*(?:pts|points|分))\b", combined_for_meta, re.I)
    if pts_m:
        val = pts_m.group(1).strip()
        points = val if re.search(r"(pts|points|分)", val, re.I) else f"{val} pts"

    # 3. Extract Submission Format
    sub_fmt = ""
    sub_m = re.search(
        r"(?:Submitting|Submission\s*(?:Format|Type)?|File\s*Types?|提交(?:方式|格式))\s*[:：]\s*([^\n]+)",
        combined_for_meta,
        re.I,
    )
    if sub_m:
        sub_fmt = sub_m.group(1).strip()[:80]

    # 4. Extract Title
    title = ""
    for src in (screenshot_ocr_text, requirement_doc_text):
        for ln in (src or "").splitlines():
            s = ln.strip(" #-*|")
            if not s or s.startswith("[Page ") or s.startswith("[EN-OCR"):
                continue
            if re.search(r"(Assignment\s*\d+|Homework\s*\d+|Lab\s*\d+|Project|作业\s*\d*)", s, re.I) and len(s) < 95:
                title = s
                break
        if title:
            break
    if not title:
        for fn in filenames:
            stem = Path(fn).stem
            if "screenshot" not in stem.lower():
                title = stem.replace("_", " ")
                break
        if not title:
            title = Path(filenames[0]).stem.replace("_", " ") if filenames else "未命名作业项"

    # 5. Summary & Checklist from requirement_doc_text (or OCR text if no doc)
    body_source = requirement_doc_text.strip() or screenshot_ocr_text.strip()
    clean_lines = [
        ln.strip()
        for ln in body_source.splitlines()
        if ln.strip() and not ln.strip().startswith("[Page ") and not ln.strip().startswith("[EN-OCR")
    ]

    summary_lines = [ln for ln in clean_lines[1:6] if len(ln) > 15 and not ln.startswith(("-", "*", "1.", "2."))]
    summary = " ".join(summary_lines)[:260] if summary_lines else "系统已从上传的作业截图中提取截止信息，并整合了作业附件要求。"

    checklist: list[dict[str, Any]] = []
    constraints: list[str] = []
    for ln in clean_lines:
        bullet_m = re.match(r"^(?:\d+[\.\)、]|[-•*])\s*(.+)", ln)
        if bullet_m:
            item_txt = bullet_m.group(1).strip()
            if len(item_txt) < 6:
                continue
            if re.search(r"(late|penalty|deduct|forbid|must not|naming|zip|deadline|逾期|扣分|严禁|命名|格式)", item_txt, re.I):
                if len(constraints) < 6:
                    constraints.append(item_txt)
            elif len(checklist) < 8:
                checklist.append({"id": len(checklist) + 1, "text": item_txt, "done": False})

    if not checklist and clean_lines:
        checklist = [
            {"id": 1, "text": "阅读并核对作业要求说明与输入输出规范", "done": False},
            {"id": 2, "text": "结合课程资料知识库完成核心代码/文档实现", "done": False},
            {"id": 3, "text": "在截止时间（DDL）前检查提交格式并上传", "done": False},
        ]

    return {
        "title": title,
        "due_date": due_raw,
        "points": points,
        "submission_format": sub_fmt,
        "summary": summary,
        "requirements_checklist": checklist,
        "key_constraints": constraints,
    }


# ==================== 3. Exam Scope Semantic Analysis ====================


def analyze_exam_scope(
    mode: str,
    course_dict: dict[str, Any],
    all_materials: list[Any],
    custom_input: str,
    selected_ppt_ids: list[int],
    exam_time_opt: str,
    exam_location_opt: str,
    exam_format_opt: str,
    project_root: Path,
    selected_chapters: list[str] | None = None,
) -> dict[str, Any]:
    """
    Analyze exam scope via two modes:
    - 'custom_text': Semantic analysis of user free-text -> matched KB materials/chapters + time/location/format.
    - 'select_ppt': Analyze user-checked PPTs -> map to corresponding textbook chapters + optional metadata.
    """
    ppts = [m for m in all_materials if m.category not in ("textbook", "syllabus")]
    textbooks = [m for m in all_materials if m.category == "textbook"]
    ppt_by_id = {int(m.id): m for m in ppts if m.id is not None}

    # Build concise knowledge base digest for LLM prompt
    tb_titles = list(course_dict.get("textbooks") or []) + [t.title for t in textbooks]
    tb_excerpt_parts: list[str] = []
    for tb in textbooks[:2]:
        tb_excerpt_parts.append(f"[Uploaded Textbook: {tb.title}]\n{(tb.extracted_text or '')[:4500]}")
    calendar_str = json.dumps(course_dict.get("course_calendar") or [], ensure_ascii=False)

    if mode == "select_ppt":
        chosen_ppts = [ppt_by_id[pid] for pid in selected_ppt_ids if pid in ppt_by_id]
        chosen_chapters = [str(ch).strip() for ch in (selected_chapters or []) if str(ch).strip()]

        # If user explicitly picked textbook chapters without needing PPT-to-chapter guessing,
        # honor their exact chosen chapters and attach checked PPTs directly!
        if chosen_chapters and not chosen_ppts:
            return {
                "exam_time": exam_time_opt.strip(),
                "exam_location": exam_location_opt.strip(),
                "exam_format": exam_format_opt.strip(),
                "scope_summary": f"已自定义选定 {len(chosen_chapters)} 个课本章节。",
                "matched_ppts": [],
                "textbook_chapters": [
                    {"chapter": ch, "topics": "", "source_ppt": ""} for ch in chosen_chapters
                ],
                "engine": "manual_selection",
            }

        ppt_context = "\n\n".join(
            f"[PPT ID={m.id} | Filename={m.title}]\n{(m.extracted_text or '')[:3500]}"
            for m in chosen_ppts
        )
        if chosen_ppts:
            # PPT-first architecture: Study Space tabs are organized by selected PPTs,
            # while textbook chapters serve as reference & cross-validation.
            return {
                "exam_time": exam_time_opt.strip(),
                "exam_location": exam_location_opt.strip(),
                "exam_format": exam_format_opt.strip(),
                "scope_summary": (
                    f"已选定 {len(chosen_ppts)} 份主讲 PPT（以课件为主线解析）"
                    + (f"，并关联 {len(chosen_chapters)} 个课本章节作为参考与交叉验证。" if chosen_chapters else "，课本作为参考与交叉验证。")
                ),
                "matched_ppts": [
                    {
                        "material_id": int(m.id or 0),
                        "title": m.title,
                        "stored_path": m.stored_path,
                        "matched_topics": m.summary or "主讲 PPT 课件",
                    }
                    for m in chosen_ppts
                ],
                "textbook_chapters": [
                    {
                        "chapter": m.title,
                        "topics": m.summary or "",
                        "source_ppt": m.title,
                        "source_material_id": int(m.id or 0),
                        "reference_chapters": chosen_chapters,
                    }
                    for m in chosen_ppts
                ],
                "engine": "manual_selection",
            }
        sys_prompt = (
            "You are an academic exam preparation analyzer. The student selected specific lecture PPTs for an exam. "
            "Analyze the selected PPT contents against the course textbook information and syllabus schedule, "
            "and map them to the corresponding textbook chapters and core concepts. "
            "Return ONLY valid JSON with these exact keys:\n"
            "{\n"
            '  "scope_summary": "Concise 1-2 sentence overview in Chinese of the exam scope covered by these PPTs",\n'
            '  "matched_ppts": [\n'
            '    {"material_id": 5, "title": "PPT1.pdf", "matched_topics": "Concise summary in Chinese of tested topics in this PPT"}\n'
            "  ],\n"
            '  "textbook_chapters": [\n'
            '    {"chapter": "e.g. Chapter 1 & Chapter 2: Getting Started", "topics": "Corresponding concepts in Chinese", "source_ppt": "PPT1.pdf"}\n'
            "  ]\n"
            "}"
        )
        user_prompt = (
            f"Course: {course_dict.get('course_code', '')} {course_dict.get('course_name', '')}\n"
            f"Reference Textbooks: {json.dumps(tb_titles, ensure_ascii=False)}\n"
            f"Syllabus Schedule Mapping: {calendar_str}\n"
            f"Uploaded Textbook Excerpt:\n{chr(10).join(tb_excerpt_parts)}\n\n"
            f"=== Selected Exam PPTs ===\n{ppt_context}"
        )
    else:
        all_ppt_context = "\n\n".join(
            f"[PPT ID={m.id} | Filename={m.title}]\n{(m.extracted_text or '')[:2600]}"
            for m in ppts
        )
        sys_prompt = (
            "You are an academic exam scope semantic analyzer. The student entered a custom description/announcement of an exam.\n"
            "1. Extract exam_time, exam_location, and exam_format if mentioned or implied in the user text (else empty string).\n"
            "2. Carefully check the Syllabus Schedule Mapping (e.g. topics taught after Quiz 2, before Midterm, specific units) "
            "and Uploaded Textbook Excerpt to determine the exact textbook_chapters tested.\n"
            "3. Check Available Knowledge Base PPTs: ONLY include a PPT in matched_ppts if its actual slide topics genuinely belong "
            "to this exam scope. If an uploaded PPT is about unrelated units (e.g. Unit 1 intro when the exam only tests Graph topics after Quiz 2), "
            "DO NOT include it — return an empty list [] for matched_ppts!\n"
            "Return ONLY valid JSON with these exact keys:\n"
            "{\n"
            '  "exam_time": "Extracted exam date/time in Chinese/English or empty string",\n'
            '  "exam_location": "Extracted exam room/location or empty string",\n'
            '  "exam_format": "Extracted exam format description in Chinese or empty string",\n'
            '  "scope_summary": "Clear, accurate summary in Chinese of what this exam covers (and note if corresponding PPTs are not yet uploaded)",\n'
            '  "matched_ppts": [\n'
            '    {"material_id": 5, "title": "PPT1.pdf", "matched_topics": "Specific matched contents in Chinese"}\n'
            "  ],\n"
            '  "textbook_chapters": [\n'
            '    {"chapter": "Corresponding textbook chapter title/number", "topics": "Matched concepts in Chinese", "source_ppt": ""}\n'
            "  ]\n"
            "}"
        )
        user_prompt = (
            f"Course: {course_dict.get('course_code', '')} {course_dict.get('course_name', '')}\n"
            f"Syllabus Exam Info: {course_dict.get('exam_info', '')}\n"
            f"Reference Textbooks: {json.dumps(tb_titles, ensure_ascii=False)}\n"
            f"Syllabus Schedule Mapping: {calendar_str}\n"
            f"Uploaded Textbook Excerpt:\n{chr(10).join(tb_excerpt_parts)}\n\n"
            f"=== Available Knowledge Base PPTs ===\n{all_ppt_context or '(No PPT uploaded yet)'}\n\n"
            f"=== Student Custom Exam Description ===\n{custom_input}"
        )

    fallback = _heuristic_analyze_exam_scope(
        mode=mode,
        course_dict=course_dict,
        ppts=ppts,
        textbooks=textbooks,
        custom_input=custom_input,
        selected_ppt_ids=selected_ppt_ids,
    )

    llm_res = _call_llm_json(sys_prompt, user_prompt, project_root)
    result = dict(fallback)
    if llm_res:
        result["engine"] = "llm"
        for k in ("scope_summary", "exam_time", "exam_location", "exam_format"):
            if k in llm_res and llm_res[k] is not None:
                result[k] = str(llm_res[k]).strip()
        if isinstance(llm_res.get("textbook_chapters"), list):
            result["textbook_chapters"] = [
                {
                    "chapter": str(ch.get("chapter") or ""),
                    "topics": str(ch.get("topics") or ""),
                    "source_ppt": str(ch.get("source_ppt") or ""),
                }
                for ch in llm_res["textbook_chapters"]
                if isinstance(ch, dict) and ch.get("chapter")
            ]
        if isinstance(llm_res.get("matched_ppts"), list):
            enriched_ppts: list[dict[str, Any]] = []
            for mp in llm_res["matched_ppts"]:
                if not isinstance(mp, dict):
                    continue
                mid = mp.get("material_id")
                mat_obj = ppt_by_id.get(int(mid)) if isinstance(mid, int) or (isinstance(mid, str) and mid.isdigit()) else None
                if not mat_obj and mp.get("title"):
                    for candidate in ppts:
                        if candidate.title == mp["title"] or candidate.filename == mp["title"]:
                            mat_obj = candidate
                            break
                if mat_obj:
                    enriched_ppts.append(
                        {
                            "material_id": int(mat_obj.id or 0),
                            "title": mat_obj.title,
                            "stored_path": mat_obj.stored_path,
                            "matched_topics": str(mp.get("matched_topics") or ""),
                        }
                    )
            if enriched_ppts or mode == "custom_text":
                result["matched_ppts"] = enriched_ppts
    else:
        result["engine"] = "fallback"

    # In select_ppt mode, guarantee all user-checked PPTs are listed even if LLM omitted one
    if mode == "select_ppt":
        existing_ids = {int(x["material_id"]) for x in result["matched_ppts"] if x.get("material_id")}
        for pid in selected_ppt_ids:
            if pid in ppt_by_id and pid not in existing_ids:
                m = ppt_by_id[pid]
                result["matched_ppts"].append(
                    {
                        "material_id": int(m.id or 0),
                        "title": m.title,
                        "stored_path": m.stored_path,
                        "matched_topics": m.summary or "已勾选纳入本次考试范围",
                    }
                )

    # Explicit optional dropdown/input values take priority if provided by user
    if exam_time_opt.strip():
        result["exam_time"] = exam_time_opt.strip()
    if exam_location_opt.strip():
        result["exam_location"] = exam_location_opt.strip()
    if exam_format_opt.strip():
        result["exam_format"] = exam_format_opt.strip()

    # PPT-first architecture: whenever matched PPTs exist, Study Space tabs should be driven by the PPTs,
    # keeping textbook chapters as reference_chapters for cross-validation.
    if result.get("matched_ppts"):
        ref_chaps = [
            str(ch.get("chapter") or "").strip()
            for ch in (result.get("textbook_chapters") or [])
            if isinstance(ch, dict) and str(ch.get("chapter") or "").strip()
        ]
        ppt_tabs = []
        for mp in result["matched_ppts"]:
            ppt_tabs.append(
                {
                    "chapter": mp["title"],
                    "topics": mp.get("matched_topics", ""),
                    "source_ppt": mp["title"],
                    "source_material_id": int(mp.get("material_id") or 0),
                    "reference_chapters": ref_chaps,
                }
            )
        result["textbook_chapters"] = ppt_tabs

    return result


DEFAULT_CHAPTER_STYLE_PROMPT = """1. 我是一名学生，在这个领域有一定的基础，但是大多都似懂非懂，逻辑和知识架构很不牢固。希望有一定逻辑顺序地搞懂这个PPT或者PDF中所有涉及的知识点。

2. 你是一名知识架构师，同时也是一名平易近人且讲课生动形象且通俗易懂的不说废话的老教授，虽然理解所有事物，但是你的逻辑却很杂，你想要尽你最大的努力把所有的知识点按照程序进行的顺序去讲清楚。

3. 重构内容架构：严格按照知识点的体系边界，完整性与互相解释性，对所有内容进行重排，重构和重组，让其变成多个单位知识体系，这个过程中不能漏掉任何一个知识点。过程中特别强调知识点之间只有两种关系：一定程度的联系和隔离。

4. 逻辑与顺序：按照内容的必要性的从高到低，基础性从基础到进阶进行从前往后排序，不允许直接出现从来没有出现过的概念，除非是最底层的知识常识，否则必须提前解释是什么或者前文有过解释的就可以直接使用，如果有关系就要解释和之前有什么关系，有什么意义，但是不要刻意牵扯上关系，不要为了扯上关系而扯上关系，严肃地尊重事实。不要使用提问的形式去推进行文，直接用最简单的演示形式呈现就行。

5. 语言风格：整体语言风格保持通俗易懂，要让我很容易在保证知识点的准确性的前提下自然而然地看得懂，完全理解。严格按照中国初中生级别的中文最基础准确的用词，语法表达。严禁出现废话，冗余重复的话，一个词在一个上下文中的同一个语境下永远只出现一遍，保证每一次对话的信息增量和含金量，尽可能地去用最少的词描述和表达最准确的含义。同时禁止所谓的“不是什么什么，而是什么什么”类似的废话，直接说什么是什么就行了，不需要拐着弯来说一句话。不允许用：不是而是，你已经知道什么什么，我们有什么什么，这是一个需要理解的模块，对于什么什么什么都包含了你已经学过的什么什么什么，注意什么什么什么，如果怎么怎么样就不能怎么怎么样等，目前为止你已经理解了什么什么。等没有文字和知识增量的，重复的同时也不具备完整概括能力的话。不要夸奖和赞美我，所有的都是基于事实的。不用问题引出主题，直接用内容的专业主题名来引出主题。

6. 表达方式：多多使用emoji调节对话氛围。禁止对信息进行无意义的分段回车，不无意义地出现plain text和任何其他框架排版，并列一定要分段，而且还要用好看的字体和形式呈现，可视化追求图的精确度。如果PPT上就有对应的逻辑说明或者可视化的原图，则优先用课本上的原图做呈现，而且是直接呈现在对应的文本之间，不要只给链接。不要夸奖我，不要赞美我，尊重事实。所有的例子都必须以“举个例子”单独成行和开头，并且必须是只能对于一个抽象的知识点必须要例子说明，删除其他多余的说明和阐述，同时善于用可视化去举例子。

7. 语言选择：用中文回答，当遇到专业名词，定义，重点单词，考试常见单词，易错词时需要同时加上英语，不允许出现中英混杂来组成一个完整的句子，只允许中文组句，但是有以上的情况用英语呈现个别满足条件的单词。

8. 不要使用含义不明确的 ↓、→ 等符号来代替具体关系，如果可以直接用一句话说清楚，就直接写清楚，例如“整数转化为二进制，例如10110110”，不要为了可视化强行拆行。"""


def _render_matched_pdf_pages(
    matched_pages: list[tuple[Any, int, str]],
    project_root: Path,
    max_images: int = 4,
) -> list[dict[str, str]]:
    """Render matched PPT/Textbook PDF pages containing diagrams/slides to PNGs for inline Markdown embedding."""
    import warnings

    uploads_dir = (project_root / "data" / "uploads").resolve()
    renders_dir = uploads_dir / "page_renders"
    renders_dir.mkdir(parents=True, exist_ok=True)

    rendered: list[dict[str, str]] = []
    seen_keys: set[tuple[int, int]] = set()

    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            try:
                import pymupdf as fitz_mod  # type: ignore[import-not-found]
            except ImportError:
                import fitz as fitz_mod  # type: ignore[import-not-found]
    except Exception:
        return []

    for mat, page_num, page_text in matched_pages:
        if len(rendered) >= max_images:
            break
        # Strictly only render PPT slides (never textbook or syllabus pages)
        if mat.category in ("textbook", "syllabus"):
            continue
        key = (int(mat.id or 0), page_num)
        if key in seen_keys:
            continue
        if not str(mat.stored_path).startswith("/uploads/"):
            continue
        rel = str(mat.stored_path)[len("/uploads/") :]
        pdf_path = (uploads_dir / rel).resolve()
        if not pdf_path.is_file() or pdf_path.suffix.lower() != ".pdf":
            continue

        try:
            with fitz_mod.open(str(pdf_path)) as doc:
                if page_num < 1 or page_num > len(doc):
                    continue
                page = doc[page_num - 1]
                page_area = max(float(page.rect.width * page.rect.height), 1.0)

                # 1. Detect meaningful embedded raster images (skip tiny logos & full-slide backgrounds)
                has_real_image = False
                for img_info in page.get_image_info(xrefs=True):
                    bbox = img_info.get("bbox")
                    if not bbox or len(bbox) != 4:
                        continue
                    w = max(0.0, float(bbox[2]) - float(bbox[0]))
                    h = max(0.0, float(bbox[3]) - float(bbox[1]))
                    ratio = (w * h) / page_area
                    if 0.035 <= ratio <= 0.90:
                        has_real_image = True
                        break

                # 2. Detect meaningful vector diagrams/graphs/flowcharts (skip text-only slides & thin rules)
                has_real_diagram = False
                if not has_real_image:
                    meaningful_rects = []
                    for d in page.get_drawings():
                        r = d.get("rect")
                        if not r:
                            continue
                        w = max(0.0, float(r.width))
                        h = max(0.0, float(r.height))
                        area = w * h
                        if area < 120.0:
                            continue
                        # Ignore full-width header/footer accent bars or tiny thin lines
                        aspect = max(w, h) / max(min(w, h), 0.5)
                        if aspect > 22.0 and min(w, h) < 4.0:
                            continue
                        if area / page_area > 0.85:
                            continue
                        meaningful_rects.append((float(r.x0), float(r.y0), float(r.x1), float(r.y1)))
                    if len(meaningful_rects) >= 10:
                        ux0 = min(x[0] for x in meaningful_rects)
                        uy0 = min(x[1] for x in meaningful_rects)
                        ux1 = max(x[2] for x in meaningful_rects)
                        uy1 = max(x[3] for x in meaningful_rects)
                        union_ratio = ((ux1 - ux0) * (uy1 - uy0)) / page_area
                        if union_ratio >= 0.06:
                            has_real_diagram = True

                if not (has_real_image or has_real_diagram):
                    continue

                out_name = f"mat_{mat.id}_p{page_num}.png"
                out_path = renders_dir / out_name
                if not out_path.is_file():
                    pix = page.get_pixmap(matrix=fitz_mod.Matrix(1.5, 1.5), alpha=False)
                    pix.save(str(out_path))
                seen_keys.add(key)
                first_line = next((ln.strip() for ln in page_text.splitlines() if ln.strip()), f"{mat.title} 第 {page_num} 页")
                rendered.append(
                    {
                        "url": f"/uploads/page_renders/{out_name}",
                        "label": f"{mat.title} 第 {page_num} 页 ({first_line[:60]})",
                    }
                )
        except Exception:
            continue

    return rendered


def _web_search_snippets(query: str, max_results: int = 3) -> list[dict[str, str]]:
    """Best-effort public web lookup used only when local course material is incomplete."""
    if not query.strip():
        return []
    try:
        url = "https://html.duckduckgo.com/html/?" + urllib.parse.urlencode({"q": query})
        req = urllib.request.Request(url, headers={"User-Agent": "StudySpace/0.1"})
        with urllib.request.urlopen(req, context=ssl.create_default_context(), timeout=8) as resp:
            page = resp.read().decode("utf-8", errors="replace")
        results: list[dict[str, str]] = []
        pattern = re.compile(
            r'<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>(.*?)</a>(.*?)(?=<div class="result|</body>)',
            flags=re.I | re.S,
        )
        for match in pattern.finditer(page):
            href = unescape(match.group(1))
            title = re.sub(r"<[^>]+>", "", unescape(match.group(2))).strip()
            block = match.group(3)
            snippet_match = re.search(r'class="result__snippet"[^>]*>(.*?)</', block, flags=re.I | re.S)
            snippet = re.sub(r"<[^>]+>", "", unescape(snippet_match.group(1) if snippet_match else "")).strip()
            if "uddg=" in href:
                href = urllib.parse.parse_qs(urllib.parse.urlparse(href).query).get("uddg", [href])[0]
            if title and href.startswith(("http://", "https://")):
                results.append({"title": title[:160], "url": href, "snippet": snippet[:420]})
            if len(results) >= max_results:
                break
        return results
    except Exception:
        return []


def _match_chapter_ppts_with_llm(
    course_dict: dict[str, Any],
    chapter_title: str,
    chapter_topics: str,
    ppt_materials: list[Any],
    project_root: Path,
) -> list[dict[str, Any]]:
    """Use LLM to semantically identify which uploaded PPTs/materials cover this chapter."""
    if not ppt_materials:
        return []

    catalog_parts: list[str] = []
    for mat in ppt_materials:
        raw = (mat.extracted_text or "").strip()
        # Extract representative slide headings + excerpt so LLM sees full topic coverage
        lines = [ln.strip() for ln in raw.splitlines() if ln.strip() and not ln.strip().startswith("[Page ")]
        preview = "\n".join(lines[:45])[:1800]
        catalog_parts.append(
            f"[Material ID={mat.id} | Title={mat.title} | Category={mat.category}]\n"
            f"Summary: {mat.summary or '(none)'}\n"
            f"Excerpt:\n{preview}"
        )

    sys_prompt = (
        "You are an academic course material matcher. Given a textbook chapter and a list of uploaded course PPTs/materials, "
        "determine which uploaded PPTs/materials genuinely cover, explain, or relate to this chapter's concepts.\n"
        "Return ONLY valid JSON with this exact schema:\n"
        '{"matched_ppts": [{"material_id": 5, "reason": "简短中文说明该课件对应本章哪些内容"}]}\n'
        "Rules:\n"
        "1. Order matched_ppts in logical teaching order for this chapter.\n"
        "2. Only include materials that actually cover topics in this chapter (do not include completely unrelated units).\n"
        "3. If none match, return {\"matched_ppts\": []}."
    )
    user_prompt = (
        f"Course: {course_dict.get('course_code', '')} {course_dict.get('course_name', '')}\n"
        f"Target Chapter: {chapter_title}\n"
        f"Chapter Topics: {chapter_topics or '(all core topics in this chapter)'}\n\n"
        f"=== Uploaded Course PPTs & Materials ===\n" + "\n\n".join(catalog_parts)
    )

    llm_res = _call_llm_json(sys_prompt, user_prompt, project_root)
    if not isinstance(llm_res, dict) or not isinstance(llm_res.get("matched_ppts"), list):
        return []

    by_id = {int(m.id or 0): m for m in ppt_materials}
    matched: list[dict[str, Any]] = []
    seen: set[int] = set()
    for item in llm_res["matched_ppts"]:
        if not isinstance(item, dict):
            continue
        mid = item.get("material_id")
        try:
            mid_int = int(mid)
        except (TypeError, ValueError):
            continue
        if mid_int in by_id and mid_int not in seen:
            seen.add(mid_int)
            matched.append(
                {
                    "material": by_id[mid_int],
                    "reason": str(item.get("reason") or "大模型检索匹配课件").strip(),
                }
            )
    return matched


def generate_chapter_analysis(
    course_dict: dict[str, Any],
    chapter_item: dict[str, Any],
    all_materials: list[Any],
    custom_style_prompt: str,
    project_root: Path,
) -> tuple[str, list[dict[str, Any]]]:
    """Generate comprehensive exam-prep explanation for a selected chapter using KB materials + custom/default style."""
    llm_is_mocked = _call_llm_text is not _ORIG_CALL_LLM_TEXT
    if not has_valid_api_key(project_root) and not llm_is_mocked:
        raise ValueError(
            "LLM API key is not configured. Please open Settings to configure a valid API key "
            "(or set DEEPSEEK_API_KEY in .env) before generating a study guide. "
            "Any existing saved analysis has been preserved."
        )

    from .knowledge import split_into_chunks, tokenize

    chapter_title = str(chapter_item.get("chapter") or "选定章节").strip()
    chapter_topics = str(chapter_item.get("topics") or "").strip()
    source_ppt = str(chapter_item.get("source_ppt") or "").strip()
    source_material_id = int(chapter_item.get("source_material_id") or 0)
    custom_material_ids = [
        int(x) for x in (chapter_item.get("custom_material_ids") or []) if str(x).isdigit()
    ]
    if custom_material_ids:
        custom_set = set(custom_material_ids)
        filtered = [m for m in all_materials if int(m.id or 0) in custom_set or m.category == "textbook"]
        if filtered:
            all_materials = filtered
    reference_chapters = [
        str(x).strip() for x in (chapter_item.get("reference_chapters") or []) if str(x).strip()
    ]

    # Identify primary PPT if this Study Space tab is PPT-driven
    primary_ppt_mat = None
    for m in all_materials:
        if m.category in ("textbook", "syllabus"):
            continue
        if (source_material_id and int(m.id or 0) == source_material_id) or (
            source_ppt and (m.title == source_ppt or m.filename == source_ppt)
        ):
            primary_ppt_mat = m
            break

    # When driven by a primary PPT, enrich query tokens with the PPT's own content + reference chapters
    # so textbook retrieval accurately finds the corresponding reference sections for cross-validation.
    extra_ppt_query = (primary_ppt_mat.extracted_text or "")[:1800] if primary_ppt_mat else ""
    ref_chap_str = " ".join(reference_chapters)
    q_tokens = set(tokenize(f"{chapter_title} {chapter_topics} {source_ppt} {ref_chap_str} {extra_ppt_query}"))
    chapter_num_match = re.search(r"(?:chapter|第)\s*(\d+)", f"{chapter_title} {ref_chap_str}", flags=re.I)
    chapter_num = chapter_num_match.group(1) if chapter_num_match else ""
    chapter_title_tokens = set(tokenize(f"{chapter_title} {ref_chap_str}")) - {"chapter", chapter_num}
    scored_chunks: list[tuple[int, Any, str]] = []
    scored_pdf_pages: list[tuple[int, Any, int, str]] = []

    for mat in all_materials:
        if mat.category == "syllabus":
            continue
        is_source_ppt = bool(source_ppt and (mat.title == source_ppt or mat.filename == source_ppt))
        raw_text = mat.extracted_text or ""

        # Page-level matching for inline PPT/Textbook original figure rendering
        for pm in re.finditer(r"\[Page (\d+)\]\n(.*?)(?=\n\[Page \d+\]|\Z)", raw_text, flags=re.DOTALL):
            pnum = int(pm.group(1))
            ptext = pm.group(2).strip()
            ptokens = set(tokenize(ptext))
            chapter_bonus = 4 if chapter_num and re.search(
                rf"(?:\bchapter\s*{re.escape(chapter_num)}\b|第\s*{re.escape(chapter_num)}\s*章)",
                ptext,
                flags=re.I,
            ) else 0
            title_bonus = 8 if len(chapter_title_tokens & ptokens) >= 2 else 0
            p_overlap = len(q_tokens & ptokens) + (3 if is_source_ppt else 0) + chapter_bonus + title_bonus
            if p_overlap >= 2:
                scored_pdf_pages.append((p_overlap, mat, pnum, ptext))

        for chunk in split_into_chunks(raw_text, chunk_size=750):
            c_tokens = set(tokenize(chunk))
            chapter_bonus = 4 if chapter_num and re.search(
                rf"(?:\bchapter\s*{re.escape(chapter_num)}\b|第\s*{re.escape(chapter_num)}\s*章)",
                chunk,
                flags=re.I,
            ) else 0
            title_bonus = 8 if len(chapter_title_tokens & c_tokens) >= 2 else 0
            overlap = len(q_tokens & c_tokens) + (4 if is_source_ppt else 0) + chapter_bonus + title_bonus
            if overlap > 0:
                scored_chunks.append((overlap, mat, f"[{mat.category.upper()}: {mat.title}]\n{chunk}"))

    scored_chunks.sort(key=lambda x: x[0], reverse=True)
    scored_pdf_pages.sort(key=lambda x: x[0], reverse=True)
    kb_context = "\n\n".join(c for _, _, c in scored_chunks[:14])[:11000]

    ppt_visual_candidates = [
        (m, pn, pt) for _, m, pn, pt in scored_pdf_pages if m.category not in ("textbook", "syllabus")
    ]
    visual_assets = _render_matched_pdf_pages(
        ppt_visual_candidates[:24],
        project_root=project_root,
        max_images=4,
    )
    visual_instructions = ""
    if visual_assets:
        asset_lines = "\n".join(f"- 图片地址: {a['url']} | 对应 PPT 图示页: {a['label']}" for a in visual_assets)
        visual_instructions = (
            "\n\n【可直接内嵌的 PPT 原图/图示资源】\n"
            f"{asset_lines}\n"
            "仅在正文上下文恰好讲解到上述 PPT 图示/流程图/图解对应的内容时，才用 Markdown 图片语法 `![图示说明](图片地址)` 将原图嵌入在对应段落之间；"
            "若某页与当前讲解无关或没有对应图示，不要强行插图，也严禁引用课本纯文字截图。"
        )

    # Build a durable source manifest while the same retrieval pass is still in memory.
    # The UI uses this to show exactly which textbook pages/PPTs/web references supported the answer.
    textbook_materials = [m for m in all_materials if m.category == "textbook"]
    ppt_materials = [m for m in all_materials if m.category not in ("textbook", "syllabus")]
    analysis_sources: list[dict[str, Any]] = []

    def _pages_for(material: Any) -> list[int]:
        entries = [(int(page_no), page_text) for _, mat, page_no, page_text in scored_pdf_pages if mat.id == material.id]
        pages = sorted({page_no for page_no, _ in entries})
        # For textbooks, prefer the actual chapter range over an early table-of-contents hit.
        # The extracted PDF keeps one [Page N] block per page, so the chapter heading gives us
        # a stable anchor even when the model query contains generic words such as "graph".
        if material.category == "textbook" and chapter_num:
            title_tokens = set(tokenize(chapter_title)) - {"chapter", chapter_num}
            title_tokens_all = tokenize(chapter_title)
            title_phrase = " ".join(title_tokens_all[1:] if title_tokens_all[:1] == ("chapter",) else title_tokens_all)
            title_phrase = re.sub(r"\s+", " ", title_phrase).strip()
            heading_pattern = r"\s+".join(
                re.escape(token).replace(r"\-", r"[-\s]?") for token in title_phrase.split()
            )
            heading_anchors = [
                page_no
                for page_no, page_text in entries
                if re.search(rf"(?im)^\s*{re.escape(chapter_num)}\s+{heading_pattern}", page_text)
            ]
            anchors_exact = []
            anchors = []
            for page_no, page_text in entries:
                normalized_page = re.sub(r"[^a-z0-9]+", " ", page_text.lower()).strip()
                normalized_title = re.sub(r"[^a-z0-9]+", " ", title_phrase.lower()).strip()
                if normalized_title and normalized_title in normalized_page:
                    anchors_exact.append(page_no)
                if len(title_tokens & set(tokenize(page_text))) >= 2:
                    anchors.append(page_no)
            if heading_anchors:
                anchors = heading_anchors
            elif anchors_exact:
                anchors = anchors_exact
            high_anchors = [page_no for page_no in anchors if page_no >= 500]
            if high_anchors:
                # Prefer the first page of the actual chapter heading. If no heading was
                # found, use the earliest strong title match after the introductory pages.
                start = min(high_anchors)
                available = {int(m.group(1)) for m in re.finditer(r"\[Page (\d+)\]", material.extracted_text or "")}
                chapter_window = [page_no for page_no in range(start, start + 12) if page_no in available]
                if chapter_window:
                    return chapter_window
        return pages[:12]

    for material in textbook_materials:
        pages = _pages_for(material)
        has_chunks = any(mat.id == material.id for _, mat, _ in scored_chunks)
        if pages or has_chunks:
            analysis_sources.append(
                {
                    "kind": "textbook",
                    "label": "教材",
                    "title": material.title,
                    "stored_path": material.stored_path,
                    "pages": pages,
                    "subtitle": f"对应 {chapter_title}",
                }
            )

    ppt_scores: dict[Any, int] = {}
    for score, material, _ in scored_chunks:
        if material.category not in ("textbook", "syllabus"):
            ppt_scores[material.id] = max(ppt_scores.get(material.id, 0), score)

    added_ppt_ids: set[int] = set()
    # 1. Always place the primary PPT FIRST if this tab is PPT-driven
    if primary_ppt_mat is not None:
        mid = int(primary_ppt_mat.id or 0)
        added_ppt_ids.add(mid)
        analysis_sources.insert(
            0,
            {
                "material_id": mid,
                "kind": "ppt",
                "label": "主讲 PPT",
                "title": primary_ppt_mat.title,
                "stored_path": primary_ppt_mat.stored_path,
                "pages": _pages_for(primary_ppt_mat),
                "subtitle": "以本课件为主线进行系统解析",
            },
        )
    else:
        llm_matched_ppts = _match_chapter_ppts_with_llm(
            course_dict=course_dict,
            chapter_title=chapter_title,
            chapter_topics=chapter_topics,
            ppt_materials=ppt_materials,
            project_root=project_root,
        )
        for entry in llm_matched_ppts:
            material = entry["material"]
            mid = int(material.id or 0)
            if mid in added_ppt_ids:
                continue
            added_ppt_ids.add(mid)
            analysis_sources.insert(
                0,
                {
                    "material_id": mid,
                    "kind": "ppt",
                    "label": "PPT",
                    "title": material.title,
                    "stored_path": material.stored_path,
                    "pages": _pages_for(material),
                    "subtitle": entry.get("reason") or "大模型检索匹配课件",
                },
            )
        for material in ppt_materials:
            mid = int(material.id or 0)
            if mid in added_ppt_ids:
                continue
            is_direct = bool(source_ppt and (material.title == source_ppt or material.filename == source_ppt))
            if is_direct or (not llm_matched_ppts and ppt_scores.get(material.id, 0) >= 2):
                added_ppt_ids.add(mid)
                analysis_sources.insert(
                    0,
                    {
                        "material_id": mid,
                        "kind": "ppt",
                        "label": "PPT",
                        "title": material.title,
                        "stored_path": material.stored_path,
                        "pages": _pages_for(material),
                        "subtitle": "按课件顺序纳入解析",
                    },
                )

    # Mark textbook sources clearly as reference & cross-validation
    for src in analysis_sources:
        if src.get("kind") == "textbook":
            src["label"] = "参考教材"
            src["subtitle"] = "作为参考与交叉验证"

    textbook_context = "\n\n".join(
        text for _, material, text in scored_chunks if material.category == "textbook"
    )[:8500]
    matched_ppt_ids = {int(item["material_id"]) for item in analysis_sources if item.get("kind") == "ppt" and item.get("material_id")}
    ordered_ppt_titles = [
        item["title"] for item in analysis_sources if item.get("kind") == "ppt" and item.get("title")
    ]
    if primary_ppt_mat is not None and (primary_ppt_mat.extracted_text or "").strip():
        ppt_context = f"[主讲 PPT: {primary_ppt_mat.title}]\n{(primary_ppt_mat.extracted_text or '')[:11500]}"
    else:
        ppt_chunk_parts = [
            text
            for _, material, text in scored_chunks
            if material.category not in ("textbook", "syllabus") and int(material.id or 0) in matched_ppt_ids
        ]
        present_in_chunks = {
            int(material.id or 0)
            for _, material, _ in scored_chunks
            if material.category not in ("textbook", "syllabus") and int(material.id or 0) in matched_ppt_ids
        }
        for material in ppt_materials:
            mid = int(material.id or 0)
            if mid in matched_ppt_ids and mid not in present_in_chunks and (material.extracted_text or "").strip():
                ppt_chunk_parts.append(f"[PPT: {material.title}]\n{(material.extracted_text or '')[:3200]}")
        ppt_context = "\n\n".join(ppt_chunk_parts)[:9500]

    web_results: list[dict[str, str]] = []
    if not textbook_context and not ppt_context and has_valid_api_key(project_root):
        web_results = _web_search_snippets(f"{chapter_title} {chapter_topics} algorithms", max_results=3)
        for result in web_results:
            analysis_sources.append(
                {
                    "kind": "web",
                    "label": "网络参考",
                    "title": result["title"],
                    "stored_path": result["url"],
                    "pages": [],
                    "subtitle": "本地资料未覆盖时的补充来源",
                }
            )
    web_context = "\n\n".join(
        f"[网络参考] {item['title']}\n{item.get('snippet', '')}\n{item['url']}" for item in web_results
    )

    effective_style = custom_style_prompt.strip() if custom_style_prompt.strip() else DEFAULT_CHAPTER_STYLE_PROMPT

    sys_prompt = (
        "请严格遵循用户给出的全部提示词指令、角色定位、重构逻辑、语言禁忌与表达格式要求，输出高质量 Markdown 解析内容。\n"
        "综合解析必须严格遵循以下证据优先级：优先以主讲 PPT 课件的内容和讲授脉络为主线，确保课件中所有核心概念、推导和例题全部覆盖；"
        "使用教材对应章节作为参考与交叉验证，补全 PPT 中省略的定义、前提条件和证明细节；"
        "只有当 PPT 与教材均未覆盖时才参考网络结果。严禁编造资料中不存在的结论。\n"
        f"{effective_style}"
    )

    ref_chap_hint = "、".join(reference_chapters) if reference_chapters else "自动检索对应教材章节"
    user_prompt = (
        f"课程：{course_dict.get('course_code', '')} {course_dict.get('course_name', '')}\n"
        f"参考教材：{', '.join(course_dict.get('textbooks') or []) or '未指定'}\n"
        f"本次主讲解析对象（PPT/章节）：{chapter_title}\n"
        f"对应考查知识点：{chapter_topics or '全课件核心知识点'}\n"
        f"参考与交叉验证教材范围：{ref_chap_hint}\n\n"
        "【步骤 1：主讲 PPT 课件原文（解析主线）】\n"
        f"主讲 PPT：{'、'.join(ordered_ppt_titles) or '未检索到匹配 PPT'}\n"
        f"{ppt_context or '（当前尚未上传对应 PPT，请以步骤 2 教材内容为主）'}\n\n"
        "【步骤 2：教材对应章节（参考与交叉验证）】\n"
        f"{textbook_context or '（未检索到教材对应原文）'}\n\n"
        "【步骤 3：网络补充（仅在 PPT 与教材均缺失时使用）】\n"
        f"{web_context or '（本地资料足够，未使用网络补充）'}\n\n"
        f"【本次检索到的补充课程资料片段】\n{kb_context or '（暂无可用片段）'}"
        f"{visual_instructions}"
    )

    llm_md = _call_llm_text(sys_prompt, user_prompt, project_root, temperature=0.25)
    if llm_md and llm_md.strip():
        return llm_md.strip(), analysis_sources

    raise ValueError(
        "Failed to generate comprehensive study guide (the LLM returned an empty response or the request timed out). "
        "Existing saved analysis and sources were preserved. Please verify your API configuration via 'Test Connection' and retry."
    )


def _parse_choice_answer_letters(raw_ans: Any, valid_letters: tuple[str, ...]) -> list[str]:
    """Strictly parse A-D option letter(s) from an LLM answer field without guessing or scanning prose."""
    if raw_ans is None or isinstance(raw_ans, bool):
        return []
    letters: list[str] = []
    if isinstance(raw_ans, list):
        if not raw_ans:
            return []
        for item in raw_ans:
            if not isinstance(item, str):
                return []
            s = item.strip().upper()
            m = re.fullmatch(r"(?:OPTION\s+)?([A-D])(?:[\.\)）:：].*)?", s)
            if not m or m.group(1) not in valid_letters:
                return []
            letters.append(m.group(1))
        return sorted(set(letters))

    if not isinstance(raw_ans, str):
        return []
    s = raw_ans.strip().upper()
    if not s:
        return []

    # Form 1: compact or delimiter-separated option letters only (e.g., "B", "AC", "A, C", "Option B")
    m_pure = re.fullmatch(r"(?:OPTION\s+)?([A-D](?:[\s,，、;/|&]*[A-D])*)", s)
    if m_pure:
        parsed = [ch for ch in m_pure.group(1) if ch in "ABCD"]
        if parsed and all(ch in valid_letters for ch in parsed):
            return sorted(set(parsed))
        return []

    # Form 2: option prefix with explicit punctuation delimiter (e.g., "B. O(V+E)" or "A) Breadth-First")
    m_pref = re.match(r"^(?:OPTION\s+)?([A-D])[\.\)）:：]", s)
    if m_pref and m_pref.group(1) in valid_letters:
        return [m_pref.group(1)]

    return []


def _sanitize_quiz_question(q: Any, choice_mode: str) -> tuple[str, dict[str, Any]] | None:
    """Validate and normalize one LLM-generated question; return (bucket, clean_dict) or None if invalid."""
    if not isinstance(q, dict):
        return None
    qtype = str(q.get("type") or "").strip().lower()
    if qtype not in ("choice", "multi_choice", "fill", "true_false"):
        return None
    stem = str(q.get("stem") or "").strip()
    if not stem:
        return None
    exp = str(q.get("explanation") or "").strip()

    if qtype in ("choice", "multi_choice"):
        raw_opts = q.get("options")
        if not isinstance(raw_opts, list) or len(raw_opts) != 4:
            return None
        expected_letters = ("A", "B", "C", "D")
        opts: list[str] = []
        seen_bodies: set[str] = set()
        for idx, raw_o in enumerate(raw_opts):
            if raw_o is None or isinstance(raw_o, bool) or not isinstance(raw_o, (str, int, float)):
                return None
            s_opt = str(raw_o).strip()
            if not s_opt:
                return None
            m_pref = re.match(r"^\s*([A-Za-z])\s*[\.\)、:：]\s*(.*)$", s_opt)
            if m_pref:
                if m_pref.group(1).upper() != expected_letters[idx]:
                    return None
                body = m_pref.group(2).strip()
            else:
                body = s_opt
            if not body:
                return None
            norm_body = re.sub(r"\s+", " ", body).lower()
            if norm_body in seen_bodies:
                return None
            seen_bodies.add(norm_body)
            opts.append(s_opt)

        valid_letters = expected_letters
        letters = _parse_choice_answer_letters(q.get("answer"), valid_letters)
        if not letters:
            return None
        if choice_mode == "single":
            if len(letters) != 1:
                return None
            qtype = "choice"
            ans = letters[0]
        elif choice_mode == "multi":
            if len(letters) < 2:
                return None
            qtype = "multi_choice"
            ans = "".join(letters)
        else:
            qtype = "multi_choice" if len(letters) > 1 else "choice"
            ans = "".join(letters)
        bucket = "choice"
    elif qtype == "true_false":
        opts = ["True / 正确", "False / 错误"]
        raw_val = q.get("answer")
        if raw_val is True:
            ans = "True"
        elif raw_val is False:
            ans = "False"
        elif isinstance(raw_val, str):
            norm = raw_val.strip().lower()
            if norm in ("true", "t", "对", "正确", "yes", "1"):
                ans = "True"
            elif norm in ("false", "f", "错", "错误", "no", "0"):
                ans = "False"
            else:
                return None
        else:
            return None
        bucket = "true_false"
    else:
        raw_val = q.get("answer")
        if raw_val is None or isinstance(raw_val, bool) or not isinstance(raw_val, (str, int, float)):
            return None
        ans = str(raw_val).strip()
        if not ans:
            return None
        opts = []
        bucket = "fill"

    return (
        bucket,
        {
            "type": qtype,
            "topic": str(q.get("topic") or "").strip(),
            "source_quote": str(q.get("source_quote") or "").strip(),
            "stem": stem,
            "options": opts,
            "answer": ans,
            "explanation": exp,
        },
    )


def generate_chapter_quiz(
    course_dict: dict[str, Any],
    chapter_item: dict[str, Any],
    all_materials: list[Any],
    difficulty: str,
    language: str,
    type_counts: dict[str, int],
    project_root: Path,
    choice_mode: str = "single",
    max_workers: int = 4,
) -> list[dict[str, Any]]:
    """Generate grounded exam practice questions with strict validation and up to 3 automatic replenishment retries."""
    chapter_title = str(chapter_item.get("chapter") or "当前单元").strip()
    source_ppt = str(chapter_item.get("source_ppt") or "").strip()
    source_material_id = int(chapter_item.get("source_material_id") or 0)
    custom_material_ids = [
        int(x) for x in (chapter_item.get("custom_material_ids") or []) if str(x).isdigit()
    ]
    analysis_md = str(chapter_item.get("analysis_md") or "").strip()

    n_choice = max(0, min(50, int(type_counts.get("choice") or 0)))
    n_fill = max(0, min(50, int(type_counts.get("fill") or 0)))
    n_tf = max(0, min(50, int(type_counts.get("true_false") or 0)))
    total_count = n_choice + n_fill + n_tf
    if total_count <= 0:
        raise ValueError("Please select at least one question type with a positive count.")
    if choice_mode not in ("single", "multi", "mixed"):
        choice_mode = "single"

    llm_is_mocked = _call_llm_json is not _ORIG_CALL_LLM_JSON
    if not has_valid_api_key(project_root) and not llm_is_mocked:
        raise ValueError(
            "LLM API key is not configured. Please open Settings to configure a valid API key "
            "(or set DEEPSEEK_API_KEY in .env) and retry."
        )

    # 1. Primary PPT + generated analysis context
    ppt_parts: list[str] = []
    if analysis_md:
        ppt_parts.append(f"[已生成的本单元综合解析]\n{analysis_md[:5500]}")

    for m in all_materials:
        if m.category in ("syllabus", "textbook"):
            continue
        mid = int(m.id or 0)
        is_primary = (source_material_id and mid == source_material_id) or (
            source_ppt and (m.title == source_ppt or m.filename == source_ppt)
        )
        if is_primary or (custom_material_ids and mid in custom_material_ids):
            ppt_parts.append(f"[PPT: {m.title}]\n{(m.extracted_text or '')[:6500]}")

    if not ppt_parts:
        for m in all_materials[:2]:
            if m.category not in ("syllabus", "textbook") and (m.extracted_text or "").strip():
                ppt_parts.append(f"[PPT: {m.title}]\n{(m.extracted_text or '')[:4000]}")

    # 2. Textbook reference & cross-validation context
    from .knowledge import split_into_chunks, tokenize

    q_seed = f"{chapter_title} {source_ppt} {(ppt_parts[0][:1200] if ppt_parts else '')}"
    q_tokens = set(tokenize(q_seed))
    tb_scored: list[tuple[int, str]] = []
    for m in all_materials:
        if m.category != "textbook" or not (m.extracted_text or "").strip():
            continue
        for chunk in split_into_chunks(m.extracted_text or "", chunk_size=750):
            ov = len(q_tokens & set(tokenize(chunk)))
            if ov > 0:
                tb_scored.append((ov, f"[教材: {m.title}]\n{chunk}"))
    tb_scored.sort(key=lambda x: x[0], reverse=True)
    textbook_context = "\n\n".join(c for _, c in tb_scored[:6])[:4800]

    # 3. Web consensus snippets (skipped when no API key is configured)
    web_snippets = (
        _web_search_snippets(
            f"{course_dict.get('course_name', '')} {chapter_title} concepts theorem", max_results=3
        )
        if has_valid_api_key(project_root)
        else []
    )
    web_context = "\n\n".join(
        f"[网络参考] {w['title']}\n{w.get('snippet', '')}" for w in web_snippets
    )[:1800]

    diff_guide = {
        "经典基础题": "侧重核心定义、基本性质、标准算法流程、直接的时间/空间复杂度与基本结论。",
        "适中拔高题": "侧重概念迁移、边界条件、算法执行过程追踪、不同方案的对比取舍与中等推理。",
        "地狱爆难题": "侧重深层定理证明、极端边界与反例构造、循环不变量破坏分析及多知识点综合压轴。",
    }.get(difficulty, "难度适中的高校专业课考试题。")

    lang_guide = {
        "英语": "题干与选项严格使用规范学术英语；但 explanation 解析必须使用清晰易懂的中文撰写，关键专业名词处附带英文。",
        "中文": "题干、选项、答案与解析均使用准确清晰的中文，关键专业名词处附带英文。",
        "中英双译": "题干与选项统一采用英文在上、中文在下的两行对照格式（中间用换行符 \\n 分隔，英文第一行，中文第二行）；explanation 解析必须使用清晰准确的中文撰写，关键专业名词处附带英文。",
    }.get(language, "使用清晰中文并附英文术语。")

    def _build_batch_prompts(b_choice: int, b_fill: int, b_tf: int, batch_note: str) -> tuple[str, str]:
        b_total = b_choice + b_fill + b_tf
        b_parts: list[str] = []
        if b_choice:
            if choice_mode == "multi":
                b_parts.append(
                    f'- 选择题 {b_choice} 题（全部为多选题，type: "multi_choice"，4 个选项 A/B/C/D，每题至少 2 个正确答案，answer 为按字母排序的大写串如 "AC" 或 "ABD"）'
                )
            elif choice_mode == "mixed":
                b_parts.append(
                    f'- 选择题 {b_choice} 题（单选与多选混合且数量随机分布：单选题 type: "choice" 仅 1 个正确选项如 "B"，多选题 type: "multi_choice" 至少 2 个正确选项如 "AC"）'
                )
            else:
                b_parts.append(
                    f'- 选择题 {b_choice} 题（全部为单选题，type: "choice"，4 个选项 A/B/C/D，有且仅有一个正确答案 "A"|"B"|"C"|"D"）'
                )
        if b_fill:
            b_parts.append(
                f'- 填空题 {b_fill} 题（type: "fill"，题干含 "____"，严禁把 "____" 放进 $...$ 数学公式内部，必须把 "____" 放在公式外面；options 为 []，answer 为简短唯一标准术语/公式/数值）'
            )
        if b_tf:
            b_parts.append(
                f'- 判断题 {b_tf} 题（type: "true_false"，options 为 ["True / 正确", "False / 错误"]，answer 为 "True" 或 "False"）'
            )

        b_sys = (
            "【角色与核心任务】\n"
            "你是一位严谨的高校专业课出题教授兼命题审校专家。请严格围绕当前学习单元，按动态参数生成一套高质量、零争议的考试自测题。\n\n"
            "【本次动态出题参数】\n"
            f"- 难度梯度：{difficulty} — {diff_guide}\n"
            f"- 语言要求：{language} — {lang_guide}\n"
            + (f"- 本批命题范围：{batch_note}\n" if batch_note else "")
            + "- 题型与题量分布（请严格按此顺序与数量生成）：\n"
            + "\n".join(b_parts)
            + "\n\n【规则 1：单题型全单元均匀覆盖】\n"
            "- 每一种被勾选的题型，其全部题目必须尽量均匀覆盖当前学习单元从头到尾的所有核心知识点与子模块，严禁扎堆考察前几页或重复考察同一知识点。\n\n"
            "【规则 2：PPT + 教材 + 网络三源交叉验证】\n"
            "- 以主讲 PPT 为出题主线，用参考教材核对正式定义、前提条件与推导细节，并结合网络/学界通用标准交叉验证，确保结论无分歧。\n\n"
            "【规则 3：零争议命题红线】\n"
            "- 严禁出现表述含糊、依赖未声明默认约定的争议题（如有向/无向图、负权边、下标从0/1开始、渐近界类型等必须在题干中明确写清）。\n"
            "- 单选题有且仅有一个绝对无争议正确项；多选题每个正确项严格成立、错误项严格不成立；填空题答案简短唯一；判断题为客观可证伪的严谨命题。\n\n"
            "【规则 4：强制出题后自检与修正（输出前必须完成）】\n"
            "输出前必须在内部逐题完成 5 项审校，发现错误、歧义或覆盖失衡立即重写后再输出：\n"
            "1. 覆盖检查：每种题型是否均匀覆盖全单元主要知识点？\n"
            "2. 事实推导检查：独立演算每题答案，与 PPT、教材及学界标准核对一致。\n"
            "3. 争议与前提检查：是否存在未写明的前提或歧义选项？\n"
            "4. 答案与解析一致性检查：answer 字段与 explanation 结论完全一致。\n"
            "5. 格式检查：数学符号统一用标准 $...$ LaTeX，题型数量与要求完全一致。\n\n"
            "【输出格式（仅输出合法 JSON，不要附带任何额外说明文字）】\n"
            "{\n"
            '  "questions": [\n'
            "    {\n"
            '      "type": "choice" | "multi_choice" | "fill" | "true_false",\n'
            '      "topic": "本题对应的本单元知识点名称",\n'
            '      "source_quote": "从本单元综合解析原文中摘录 10-28 字最直接对应本题考点的原句片段（用于一键跳转溯源）",\n'
            '      "stem": "题干内容（数学符号使用标准 $...$ LaTeX）",\n'
            '      "options": ["A. ...", "B. ...", "C. ...", "D. ..."],\n'
            '      "answer": "A" | "AC" | "简短标准填空答案" | "True" | "False",\n'
            '      "explanation": "清晰严谨的中文解析（说明正确原因，简述干扰项错误原因，关键专业名词附英文）"\n'
            "    }\n"
            "  ]\n"
            "}\n"
            f"请严格生成共 {b_total} 道题目。"
        )
        b_user = (
            f"课程：{course_dict.get('course_code', '')} {course_dict.get('course_name', '')}\n"
            f"目标学习单元：{chapter_title}\n"
            f"本批题量：{b_total}（choice={b_choice} [{choice_mode}], fill={b_fill}, true_false={b_tf}）\n"
            + (f"本批侧重分段：{batch_note}\n" if batch_note else "")
            + "\n=== 【来源 1：主讲 PPT 与单元解析】 ===\n"
            + ("\n\n".join(ppt_parts)[:9000] or "（未上传 PPT，请以教材与通用课程标准为主）")
            + "\n\n=== 【来源 2：参考教材交叉验证片段】 ===\n"
            + (textbook_context or "（未检索到教材片段）")
            + "\n\n=== 【来源 3：网络参考共识片段】 ===\n"
            + (web_context or "（未拉取到网络片段，请依学科公认标准交叉验证）")
        )
        return b_sys, b_user

    batch_limit = 10 if language == "中英双译" else 15

    def _plan_batches(req_c: int, req_f: int, req_t: int, extra_note: str = "") -> list[tuple[int, int, int, str]]:
        planned: list[tuple[int, int, int, str]] = []
        sub_total = req_c + req_f + req_t
        if sub_total <= batch_limit:
            planned.append((req_c, req_f, req_t, extra_note))
            return planned
        for qtype_key, count_val in (("choice", req_c), ("fill", req_f), ("true_false", req_t)):
            if count_val <= 0:
                continue
            n_parts = (count_val + batch_limit - 1) // batch_limit
            base_q = count_val // n_parts
            rem_q = count_val % n_parts
            for p_idx in range(n_parts):
                cnt = base_q + (1 if p_idx < rem_q else 0)
                if n_parts == 1:
                    seg_note = "覆盖本学习单元全部核心知识点"
                else:
                    seg_note = (
                        f"第 {p_idx + 1}/{n_parts} 分段（请重点覆盖本学习单元第 {p_idx + 1}/{n_parts} 区域的知识点，避免与其他分段重复）"
                    )
                if extra_note:
                    seg_note = f"{seg_note}；{extra_note}"
                planned.append(
                    (
                        cnt if qtype_key == "choice" else 0,
                        cnt if qtype_key == "fill" else 0,
                        cnt if qtype_key == "true_false" else 0,
                        seg_note,
                    )
                )
        return planned

    def _run_batch(idx_b: tuple[int, tuple[int, int, int, str]]) -> tuple[int, list[dict[str, Any]]]:
        b_idx, (bc, bf, bt, bnote) = idx_b
        b_sys, b_user = _build_batch_prompts(bc, bf, bt, bnote)
        res = _call_llm_json(b_sys, b_user, project_root)
        qs_part = res.get("questions") if isinstance(res, dict) else None
        return b_idx, (qs_part if isinstance(qs_part, list) else [])

    def _execute_batches(batch_list: list[tuple[int, int, int, str]]) -> list[dict[str, Any]]:
        workers = max(1, min(int(max_workers or 1), len(batch_list)))
        if workers == 1 or len(batch_list) == 1:
            out: list[dict[str, Any]] = []
            for item in enumerate(batch_list):
                _, part = _run_batch(item)
                out.extend(part)
            return out
        from concurrent.futures import ThreadPoolExecutor

        with ThreadPoolExecutor(max_workers=workers) as pool:
            batch_results = list(pool.map(_run_batch, enumerate(batch_list)))
        batch_results.sort(key=lambda x: x[0])
        out = []
        for _, part in batch_results:
            out.extend(part)
        return out

    requested = {"choice": n_choice, "fill": n_fill, "true_false": n_tf}
    collected: dict[str, list[dict[str, Any]]] = {"choice": [], "fill": [], "true_false": []}
    seen_stems: set[str] = set()
    rejected_count = 0

    def _ingest_raw(raw_items: list[Any]) -> int:
        nonlocal rejected_count
        accepted = 0
        for item in raw_items:
            sanitized = _sanitize_quiz_question(item, choice_mode)
            if sanitized is None:
                rejected_count += 1
                continue
            bucket, clean_q = sanitized
            if len(collected[bucket]) >= requested[bucket]:
                continue
            stem_key = re.sub(r"\s+", " ", clean_q["stem"]).strip().lower()
            if stem_key in seen_stems:
                rejected_count += 1
                continue
            seen_stems.add(stem_key)
            collected[bucket].append(clean_q)
            accepted += 1
        return accepted

    def _missing_counts() -> dict[str, int]:
        return {
            k: requested[k] - len(collected[k])
            for k in ("choice", "fill", "true_false")
            if requested[k] > len(collected[k])
        }

    # Initial generation pass
    initial_batches = _plan_batches(n_choice, n_fill, n_tf)
    _ingest_raw(_execute_batches(initial_batches))

    # Automatic validation & replenishment loop (fails after 3 failed replenishment attempts)
    failed_retries = 0
    max_replenish_failures = 3
    missing = _missing_counts()
    while missing:
        if failed_retries >= max_replenish_failures:
            got_total = sum(len(v) for v in collected.values())
            detail = ", ".join(
                f"{k}: {len(collected[k])}/{requested[k]}"
                for k in ("choice", "fill", "true_false")
                if requested[k] > 0
            )
            raise ValueError(
                f"Quiz generation failed to produce the requested valid questions after {max_replenish_failures} "
                f"automatic retry attempts (valid: {got_total}/{total_count} [{detail}]; rejected/duplicate: {rejected_count}). "
                "Possible causes: (1) invalid/expired API key or quota limit, (2) LLM returned malformed JSON or missing/invalid answers, "
                "(3) network timeout or provider rate limiting, or (4) insufficient material attached to this study unit. "
                "Suggested actions: run 'Test Connection' in Settings, attach more lecture slides/notes to this unit, or reduce question counts and retry."
            )

        existing_preview = [q["stem"][:60] for bucket_list in collected.values() for q in bucket_list][-12:]
        avoid_note = (
            f"补全缺失题目（第 {failed_retries + 1}/{max_replenish_failures} 次自动补全，必须给出完整合法 answer 字段，不要重复已有题干："
            + " | ".join(existing_preview)
            + "）"
            if existing_preview
            else f"补全缺失题目（第 {failed_retries + 1}/{max_replenish_failures} 次自动补全，每题必须包含合法完整的 options 与 answer 字段）"
        )
        rep_batches = _plan_batches(
            missing.get("choice", 0),
            missing.get("fill", 0),
            missing.get("true_false", 0),
            extra_note=avoid_note,
        )
        _ingest_raw(_execute_batches(rep_batches))
        missing = _missing_counts()
        if missing:
            failed_retries += 1

    cleaned: list[dict[str, Any]] = []
    idx = 1
    for bucket_key in ("choice", "fill", "true_false"):
        for q_obj in collected[bucket_key]:
            entry = dict(q_obj)
            entry["id"] = f"q{idx}"
            cleaned.append(entry)
            idx += 1
    return cleaned


def _heuristic_analyze_exam_scope(
    mode: str,
    course_dict: dict[str, Any],
    ppts: list[Any],
    textbooks: list[Any],
    custom_input: str,
    selected_ppt_ids: list[int],
) -> dict[str, Any]:
    """Offline fallback for exam scope analysis using TF-IDF & syllabus calendar matching."""
    from .knowledge import retrieve_related_materials, tokenize

    ppt_by_id = {int(m.id): m for m in ppts if m.id is not None}
    matched_ppts: list[dict[str, Any]] = []
    query_basis = custom_input

    if mode == "select_ppt":
        chosen = [ppt_by_id[pid] for pid in selected_ppt_ids if pid in ppt_by_id]
        for m in chosen:
            lines = [
                ln.strip()
                for ln in (m.extracted_text or "").splitlines()
                if len(ln.strip()) > 5 and not ln.strip().startswith("[Page") and not ln.strip().startswith("[Slide")
            ]
            preview = " · ".join(lines[:4])[:140]
            matched_ppts.append(
                {
                    "material_id": int(m.id or 0),
                    "title": m.title,
                    "stored_path": m.stored_path,
                    "matched_topics": preview or "已勾选纳入考试复习范围",
                }
            )
        query_basis = "\n".join(f"{m.title}\n{(m.extracted_text or '')[:1500]}" for m in chosen)
    else:
        related = retrieve_related_materials(custom_input, ppts, top_k=5)
        for r in related:
            matched_ppts.append(
                {
                    "material_id": r["material_id"],
                    "title": r["title"],
                    "stored_path": r.get("stored_path", ""),
                    "matched_topics": r["snippet"],
                }
            )

    # Match syllabus calendar units -> textbook chapters
    chapters: list[dict[str, str]] = []
    q_tokens = set(tokenize(query_basis))
    for row in course_dict.get("course_calendar") or []:
        topic_str = str(row.get("topic") or "")
        note_str = str(row.get("note") or "")
        row_tokens = set(tokenize(f"{topic_str} {note_str}"))
        if (q_tokens & row_tokens) or re.search(r"chapter|chap|第.+章", note_str, re.I):
            if q_tokens & row_tokens:
                chap_label = note_str if re.search(r"chapter|chap|appendi|第.+章", note_str, re.I) else str(row.get("week") or "对应章节")
                chapters.append(
                    {
                        "chapter": chap_label,
                        "topics": topic_str,
                        "source_ppt": "",
                    }
                )

    if not chapters and textbooks:
        tb_hits = retrieve_related_materials(query_basis, textbooks, top_k=3)
        for h in tb_hits:
            chapters.append({"chapter": h["title"], "topics": h["snippet"], "source_ppt": ""})

    # Extract time / location / format from custom_input if present
    exam_time = ""
    exam_location = ""
    exam_format = ""
    if mode == "custom_text" and custom_input:
        t_m = re.search(
            r"(\d{4}[-/.年]\d{1,2}[-/.月]\d{1,2}日?(?:\s*\d{1,2}:\d{2}(?:\s*[-–~]\s*\d{1,2}:\d{2})?)?|(?:下?周[一二三四五六日天]|Mon|Tue|Wed|Thu|Fri)[a-z]*\s*\d{1,2}:\d{2}(?:\s*[-–~]\s*\d{1,2}:\d{2})?)",
            custom_input,
            re.I,
        )
        if t_m:
            exam_time = t_m.group(1).strip()
        loc_m = re.search(r"\b([A-Z]{2,5}\s*[A-Z]?\d{3})\b|(?:地点|考场|教室)\s*[:：在]?\s*([^\s,，。；;]+)", custom_input)
        if loc_m:
            exam_location = (loc_m.group(1) or loc_m.group(2) or "").strip()
        fmt_m = re.search(r"(闭卷(?:笔试)?|开卷(?:笔试)?|半开卷|上机(?:考试)?|线上(?:测试|考试)?|closed[- ]book|open[- ]book|online)", custom_input, re.I)
        if fmt_m:
            exam_format = fmt_m.group(1).strip()

    summary = (
        f"已关联 {len(matched_ppts)} 份课件与 {len(chapters)} 处教材章节内容。"
        if (matched_ppts or chapters)
        else "已完成考试范围记录，上传更多 PPT 或教材至资料知识库后可重新分析获取更精确章节映射。"
    )

    return {
        "exam_time": exam_time,
        "exam_location": exam_location,
        "exam_format": exam_format,
        "scope_summary": summary,
        "matched_ppts": matched_ppts,
        "textbook_chapters": chapters[:8],
    }


# ==================== 4. Selection Thread Deep-Dive Q&A ====================


def generate_thread_reply(
    course_dict: dict[str, Any],
    chapter_item: dict[str, Any],
    all_materials: list[Any],
    selected_text: str,
    context_snippet: str,
    history_messages: list[dict[str, str]],
    user_question: str,
    project_root: Path,
) -> str:
    """
    Generate a focused explanation or follow-up reply for a highlighted text span inside a chapter analysis.
    Reads the full chapter analysis + matching textbook & PPT chunks + web search snippets.
    Initial explanation strictly follows:
      a. Meaning of the term/span + how it is introduced in this analysis + its role/function
      b. How this part will be applied in subsequent concepts/problems
    """
    from .knowledge import split_into_chunks, tokenize

    llm_is_mocked = _call_llm_messages is not _ORIG_CALL_LLM_MESSAGES
    if not has_valid_api_key(project_root) and not llm_is_mocked:
        return (
            f"### Meaning & Role\n"
            f"LLM API key is not configured, so an AI explanation for 「{selected_text}」 cannot be generated yet. "
            f"Please configure your API key in Settings and retry."
        )

    chapter_title = str(chapter_item.get("chapter") or "当前章节").strip()
    analysis_md = str(chapter_item.get("analysis_md") or "").strip()
    source_ppt = str(chapter_item.get("source_ppt") or "").strip()
    course_label = f"{course_dict.get('course_code', '')} {course_dict.get('course_name', '')}".strip()

    # 1. Retrieve relevant chunks from Textbook & PPTs in Knowledge Base
    q_tokens = set(tokenize(f"{selected_text} {context_snippet} {chapter_title}"))
    scored_chunks: list[tuple[int, str]] = []
    for mat in all_materials:
        if mat.category == "syllabus":
            continue
        is_source_ppt = bool(source_ppt and (mat.title == source_ppt or mat.filename == source_ppt))
        for chunk in split_into_chunks(mat.extracted_text or "", chunk_size=700):
            c_tokens = set(tokenize(chunk))
            overlap = len(q_tokens & c_tokens) + (2 if is_source_ppt else 0)
            if overlap >= 2:
                kind = "教材" if mat.category == "textbook" else "PPT"
                scored_chunks.append((overlap, f"[{kind}: {mat.title}]\n{chunk}"))
    scored_chunks.sort(key=lambda x: x[0], reverse=True)
    kb_context = "\n\n".join(text for _, text in scored_chunks[:6])[:5200]

    # 2. Best-effort web reference snippets for the selected term (only when API key is configured)
    web_query = f"{course_dict.get('course_name', '')} {chapter_title} {selected_text[:80]}".strip()
    web_items = _web_search_snippets(web_query, max_results=3) if has_valid_api_key(project_root) else []
    web_context = "\n".join(
        f"- {w['title']}: {w['snippet']}" for w in web_items if w.get("snippet")
    )

    is_initial = not history_messages and not user_question.strip()

    system_prompt = (
        f"你是课程《{course_label}》的专项答疑助教。用户在阅读「{chapter_title}」的综合解析时，"
        f"用鼠标选中了以下片段并开启了独立提问线程：\n【{selected_text}】\n"
        f"该片段在原文中的上下文位置：{context_snippet or selected_text}\n\n"
        "请通读下方提供的【本章节完整综合解析】、【课程教材与 PPT 相关原文】以及【网络参考信息】，"
        "所有回答必须严格围绕用户选中的这个片段展开，清晰、准确、直白，不要偏题，不要说客套废话。\n"
        "使用中文组句，遇到专业术语时附英文，支持标准 Markdown 与数学公式（如 $O(E \\log V)$）。\n\n"
        f"=== 本章节完整综合解析 ===\n{analysis_md[:9500]}\n\n"
        f"=== 课程教材与 PPT 相关原文 ===\n{kb_context or '（资料库暂未匹配到额外原文片段）'}\n\n"
        f"=== 网络参考信息 ===\n{web_context or '（无额外网络摘录）'}"
    )

    messages: list[dict[str, str]] = [{"role": "system", "content": system_prompt}]

    if is_initial:
        messages.append(
            {
                "role": "user",
                "content": (
                    f"请专门针对我选中的这部分内容「{selected_text}」进行详细解释，严格按照以下两个部分的顺序作答：\n"
                    "### 一、含义与在本解析中的逻辑作用\n"
                    "先解释这个词或片段的具体含义；再逻辑清晰地说明它在这整篇综合解析中是如何被引出的，以及它在当前内容中起到什么作用和功能。\n"
                    "### 二、后续如何应用\n"
                    "解释后续学习、算法推导、考试题型或实际场景中，这部分内容会如何得到进一步应用。"
                ),
            }
        )
    else:
        for msg in history_messages[-12:]:
            role = msg.get("role")
            content = str(msg.get("content") or "").strip()
            if role in ("user", "assistant") and content:
                messages.append({"role": role, "content": content})
        if user_question.strip():
            messages.append({"role": "user", "content": user_question.strip()})

    reply = _call_llm_messages(messages, project_root=project_root, temperature=0.25)
    if reply:
        return reply.strip()

    return (
        f"### 一、含义与在本解析中的逻辑作用\n"
        f"当前未连通大模型接口，暂时无法针对「{selected_text}」生成深度解析。请检查左侧「API 配置」后重试。\n\n"
        f"### 二、后续如何应用\n"
        f"连通接口后可继续在本线程中追问该知识点的后续应用。"
    )
