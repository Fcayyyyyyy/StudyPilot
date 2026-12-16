"""Data models for StudyPilot using Python dataclasses and type hints."""

from __future__ import annotations

from dataclasses import asdict, dataclass, field
from typing import Any


@dataclass
class CourseStudio:
    """Represents a course studio card on the Lobby and its full syllabus metadata."""

    id: int | None
    course_code: str
    course_name: str
    professor: str = ""
    professor_email: str = ""
    schedule_time: str = ""
    classroom: str = ""
    credits: str = ""
    office_hours: str = ""
    office_location: str = ""
    exam_info: str = ""
    textbooks: list[str] = field(default_factory=list)
    grading_breakdown: list[dict[str, Any]] = field(default_factory=list)
    course_calendar: list[dict[str, str]] = field(default_factory=list)
    theme_color: str = "#2563eb"
    creation_mode: str = "manual"  # "syllabus" or "manual"
    description: str = ""
    created_at: str = ""

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass
class KnowledgeMaterial:
    """Represents an uploaded course document in the Knowledge Base."""

    id: int | None
    course_id: int
    title: str
    category: str  # "textbook", "slides", "question_bank", "syllabus", "handout"
    filename: str
    stored_path: str
    file_size: int = 0
    extracted_text: str = ""
    summary: str = ""
    chunk_count: int = 0
    created_at: str = ""

    def to_dict(self, include_text: bool = False) -> dict[str, Any]:
        data = asdict(self)
        if not include_text:
            preview = (self.extracted_text or "")[:360].strip()
            data["text_preview"] = preview
            data.pop("extracted_text", None)
        return data


@dataclass
class AssignmentItem:
    """Represents an assignment workspace item inside a Course's Assignment Studio."""

    id: int | None
    course_id: int
    title: str
    due_date: str = ""
    points: str = ""
    submission_format: str = ""
    status: str = "pending"  # "pending", "in_progress", "completed"
    summary: str = ""
    requirements_checklist: list[dict[str, Any]] = field(default_factory=list)
    key_constraints: list[str] = field(default_factory=list)
    screenshot_path: str = ""
    screenshot_ocr_text: str = ""
    attachment_files: list[dict[str, str]] = field(default_factory=list)
    requirement_raw_text: str = ""
    related_materials: list[dict[str, Any]] = field(default_factory=list)
    notes: str = ""
    created_at: str = ""

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass
class ExamScopeItem:
    """Represents an exam scope configuration and LLM analysis inside Exam Prep Studio."""

    id: int | None
    course_id: int
    exam_name: str  # e.g. "Exam 1", "Exam 2"
    mode: str = "custom_text"  # "custom_text" or "select_ppt"
    custom_input: str = ""
    exam_time: str = ""
    exam_location: str = ""
    exam_format: str = ""
    matched_ppts: list[dict[str, Any]] = field(default_factory=list)
    textbook_chapters: list[dict[str, Any]] = field(default_factory=list)
    scope_summary: str = ""
    created_at: str = ""

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)
