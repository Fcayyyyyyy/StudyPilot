"""SQLite storage layer for StudyPilot using context managers and relative paths."""

from __future__ import annotations

import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime
from pathlib import Path
from typing import Any, Iterator

from .models import AssignmentItem, CourseStudio, ExamScopeItem, KnowledgeMaterial


def _now_iso() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


class StudyPilotStorage:
    """Manages persistent SQLite data for courses, knowledge base, and assignments."""

    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_schema()

    @contextmanager
    def _connect(self) -> Iterator[sqlite3.Connection]:
        conn = sqlite3.connect(str(self.db_path))
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON;")
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    def _init_schema(self) -> None:
        with self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS courses (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    course_code TEXT NOT NULL DEFAULT '',
                    course_name TEXT NOT NULL,
                    professor TEXT NOT NULL DEFAULT '',
                    professor_email TEXT NOT NULL DEFAULT '',
                    schedule_time TEXT NOT NULL DEFAULT '',
                    classroom TEXT NOT NULL DEFAULT '',
                    credits TEXT NOT NULL DEFAULT '',
                    office_hours TEXT NOT NULL DEFAULT '',
                    office_location TEXT NOT NULL DEFAULT '',
                    exam_info TEXT NOT NULL DEFAULT '',
                    textbooks_json TEXT NOT NULL DEFAULT '[]',
                    grading_json TEXT NOT NULL DEFAULT '[]',
                    calendar_json TEXT NOT NULL DEFAULT '[]',
                    theme_color TEXT NOT NULL DEFAULT '#2563eb',
                    creation_mode TEXT NOT NULL DEFAULT 'manual',
                    description TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS knowledge_materials (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    course_id INTEGER NOT NULL,
                    title TEXT NOT NULL,
                    category TEXT NOT NULL DEFAULT 'handout',
                    filename TEXT NOT NULL,
                    stored_path TEXT NOT NULL,
                    file_size INTEGER NOT NULL DEFAULT 0,
                    extracted_text TEXT NOT NULL DEFAULT '',
                    summary TEXT NOT NULL DEFAULT '',
                    chunk_count INTEGER NOT NULL DEFAULT 0,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS assignments (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    course_id INTEGER NOT NULL,
                    title TEXT NOT NULL,
                    due_date TEXT NOT NULL DEFAULT '',
                    points TEXT NOT NULL DEFAULT '',
                    submission_format TEXT NOT NULL DEFAULT '',
                    status TEXT NOT NULL DEFAULT 'pending',
                    summary TEXT NOT NULL DEFAULT '',
                    checklist_json TEXT NOT NULL DEFAULT '[]',
                    constraints_json TEXT NOT NULL DEFAULT '[]',
                    screenshot_path TEXT NOT NULL DEFAULT '',
                    screenshot_ocr_text TEXT NOT NULL DEFAULT '',
                    attachments_json TEXT NOT NULL DEFAULT '[]',
                    requirement_raw_text TEXT NOT NULL DEFAULT '',
                    related_materials_json TEXT NOT NULL DEFAULT '[]',
                    notes TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS exam_scopes (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    course_id INTEGER NOT NULL,
                    exam_name TEXT NOT NULL,
                    mode TEXT NOT NULL DEFAULT 'custom_text',
                    custom_input TEXT NOT NULL DEFAULT '',
                    exam_time TEXT NOT NULL DEFAULT '',
                    exam_location TEXT NOT NULL DEFAULT '',
                    exam_format TEXT NOT NULL DEFAULT '',
                    matched_ppts_json TEXT NOT NULL DEFAULT '[]',
                    textbook_chapters_json TEXT NOT NULL DEFAULT '[]',
                    scope_summary TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
                );
                """
            )
            cols = {row[1] for row in conn.execute("PRAGMA table_info(courses)").fetchall()}
            if "credits" not in cols:
                conn.execute("ALTER TABLE courses ADD COLUMN credits TEXT NOT NULL DEFAULT ''")

    # -------------------- Course CRUD --------------------

    def create_course(self, course: CourseStudio) -> CourseStudio:
        created_at = course.created_at or _now_iso()
        with self._connect() as conn:
            cur = conn.execute(
                """
                INSERT INTO courses (
                    course_code, course_name, professor, professor_email,
                    schedule_time, classroom, credits, office_hours, office_location,
                    exam_info, textbooks_json, grading_json, calendar_json,
                    theme_color, creation_mode, description, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    course.course_code.strip(),
                    course.course_name.strip(),
                    course.professor.strip(),
                    course.professor_email.strip(),
                    course.schedule_time.strip(),
                    course.classroom.strip(),
                    course.credits.strip(),
                    course.office_hours.strip(),
                    course.office_location.strip(),
                    course.exam_info.strip(),
                    json.dumps(course.textbooks, ensure_ascii=False),
                    json.dumps(course.grading_breakdown, ensure_ascii=False),
                    json.dumps(course.course_calendar, ensure_ascii=False),
                    course.theme_color or "#2563eb",
                    course.creation_mode or "manual",
                    course.description.strip(),
                    created_at,
                ),
            )
            course_id = int(cur.lastrowid)
        return self.get_course(course_id)  # type: ignore[return-value]

    def update_course(self, course_id: int, updates: dict[str, Any]) -> CourseStudio | None:
        existing = self.get_course(course_id)
        if not existing:
            return None
        merged = existing.to_dict()
        merged.update(updates)
        with self._connect() as conn:
            conn.execute(
                """
                UPDATE courses SET
                    course_code = ?, course_name = ?, professor = ?, professor_email = ?,
                    schedule_time = ?, classroom = ?, credits = ?, office_hours = ?, office_location = ?,
                    exam_info = ?, textbooks_json = ?, grading_json = ?, calendar_json = ?,
                    theme_color = ?, creation_mode = ?, description = ?
                WHERE id = ?
                """,
                (
                    str(merged.get("course_code", "")).strip(),
                    str(merged.get("course_name", "")).strip(),
                    str(merged.get("professor", "")).strip(),
                    str(merged.get("professor_email", "")).strip(),
                    str(merged.get("schedule_time", "")).strip(),
                    str(merged.get("classroom", "")).strip(),
                    str(merged.get("credits", "")).strip(),
                    str(merged.get("office_hours", "")).strip(),
                    str(merged.get("office_location", "")).strip(),
                    str(merged.get("exam_info", "")).strip(),
                    json.dumps(merged.get("textbooks", []), ensure_ascii=False),
                    json.dumps(merged.get("grading_breakdown", []), ensure_ascii=False),
                    json.dumps(merged.get("course_calendar", []), ensure_ascii=False),
                    str(merged.get("theme_color", "#2563eb")),
                    str(merged.get("creation_mode", "manual")),
                    str(merged.get("description", "")).strip(),
                    course_id,
                ),
            )
        return self.get_course(course_id)

    def delete_course(self, course_id: int) -> bool:
        with self._connect() as conn:
            cur = conn.execute("DELETE FROM courses WHERE id = ?", (course_id,))
            return cur.rowcount > 0

    def list_courses(self) -> list[CourseStudio]:
        with self._connect() as conn:
            rows = conn.execute("SELECT * FROM courses ORDER BY id DESC").fetchall()
        return [self._row_to_course(r) for r in rows]

    def get_course(self, course_id: int) -> CourseStudio | None:
        with self._connect() as conn:
            row = conn.execute("SELECT * FROM courses WHERE id = ?", (course_id,)).fetchone()
        return self._row_to_course(row) if row else None

    def get_course_counts(self, course_id: int) -> dict[str, int]:
        with self._connect() as conn:
            kb_count = conn.execute(
                "SELECT COUNT(*) FROM knowledge_materials WHERE course_id = ?", (course_id,)
            ).fetchone()[0]
            asgn_total = conn.execute(
                "SELECT COUNT(*) FROM assignments WHERE course_id = ?", (course_id,)
            ).fetchone()[0]
            asgn_pending = conn.execute(
                "SELECT COUNT(*) FROM assignments WHERE course_id = ? AND status != 'completed'",
                (course_id,),
            ).fetchone()[0]
        return {
            "knowledge_count": int(kb_count),
            "assignment_count": int(asgn_total),
            "pending_assignment_count": int(asgn_pending),
        }

    # -------------------- Knowledge Base CRUD --------------------

    def add_material(self, mat: KnowledgeMaterial) -> KnowledgeMaterial:
        created_at = mat.created_at or _now_iso()
        with self._connect() as conn:
            cur = conn.execute(
                """
                INSERT INTO knowledge_materials (
                    course_id, title, category, filename, stored_path,
                    file_size, extracted_text, summary, chunk_count, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    mat.course_id,
                    mat.title.strip(),
                    mat.category.strip() or "handout",
                    mat.filename,
                    mat.stored_path,
                    mat.file_size,
                    mat.extracted_text,
                    mat.summary.strip(),
                    mat.chunk_count,
                    created_at,
                ),
            )
            mat_id = int(cur.lastrowid)
        return self.get_material(mat_id)  # type: ignore[return-value]

    def list_materials(self, course_id: int) -> list[KnowledgeMaterial]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT * FROM knowledge_materials WHERE course_id = ? ORDER BY id DESC",
                (course_id,),
            ).fetchall()
        return [self._row_to_material(r) for r in rows]

    def get_material(self, material_id: int) -> KnowledgeMaterial | None:
        with self._connect() as conn:
            row = conn.execute(
                "SELECT * FROM knowledge_materials WHERE id = ?", (material_id,)
            ).fetchone()
        return self._row_to_material(row) if row else None

    def delete_material(self, material_id: int) -> bool:
        with self._connect() as conn:
            cur = conn.execute("DELETE FROM knowledge_materials WHERE id = ?", (material_id,))
            return cur.rowcount > 0

    # -------------------- Assignment CRUD --------------------

    def create_assignment(self, item: AssignmentItem) -> AssignmentItem:
        created_at = item.created_at or _now_iso()
        with self._connect() as conn:
            cur = conn.execute(
                """
                INSERT INTO assignments (
                    course_id, title, due_date, points, submission_format,
                    status, summary, checklist_json, constraints_json,
                    screenshot_path, screenshot_ocr_text, attachments_json,
                    requirement_raw_text, related_materials_json, notes, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    item.course_id,
                    item.title.strip(),
                    item.due_date.strip(),
                    item.points.strip(),
                    item.submission_format.strip(),
                    item.status or "pending",
                    item.summary.strip(),
                    json.dumps(item.requirements_checklist, ensure_ascii=False),
                    json.dumps(item.key_constraints, ensure_ascii=False),
                    item.screenshot_path,
                    item.screenshot_ocr_text,
                    json.dumps(item.attachment_files, ensure_ascii=False),
                    item.requirement_raw_text,
                    json.dumps(item.related_materials, ensure_ascii=False),
                    item.notes,
                    created_at,
                ),
            )
            asgn_id = int(cur.lastrowid)
        return self.get_assignment(asgn_id)  # type: ignore[return-value]

    def list_assignments(self, course_id: int | None = None) -> list[AssignmentItem]:
        with self._connect() as conn:
            if course_id is not None:
                rows = conn.execute(
                    "SELECT * FROM assignments WHERE course_id = ? ORDER BY due_date ASC, id DESC",
                    (course_id,),
                ).fetchall()
            else:
                rows = conn.execute(
                    "SELECT * FROM assignments ORDER BY due_date ASC, id DESC"
                ).fetchall()
        return [self._row_to_assignment(r) for r in rows]

    def get_assignment(self, assignment_id: int) -> AssignmentItem | None:
        with self._connect() as conn:
            row = conn.execute(
                "SELECT * FROM assignments WHERE id = ?", (assignment_id,)
            ).fetchone()
        return self._row_to_assignment(row) if row else None

    def update_assignment(
        self, assignment_id: int, updates: dict[str, Any]
    ) -> AssignmentItem | None:
        existing = self.get_assignment(assignment_id)
        if not existing:
            return None
        merged = existing.to_dict()
        merged.update(updates)
        with self._connect() as conn:
            conn.execute(
                """
                UPDATE assignments SET
                    title = ?, due_date = ?, points = ?, submission_format = ?,
                    status = ?, summary = ?, checklist_json = ?, constraints_json = ?,
                    related_materials_json = ?, notes = ?
                WHERE id = ?
                """,
                (
                    str(merged.get("title", "")).strip(),
                    str(merged.get("due_date", "")).strip(),
                    str(merged.get("points", "")).strip(),
                    str(merged.get("submission_format", "")).strip(),
                    str(merged.get("status", "pending")),
                    str(merged.get("summary", "")).strip(),
                    json.dumps(merged.get("requirements_checklist", []), ensure_ascii=False),
                    json.dumps(merged.get("key_constraints", []), ensure_ascii=False),
                    json.dumps(merged.get("related_materials", []), ensure_ascii=False),
                    str(merged.get("notes", "")),
                    assignment_id,
                ),
            )
        return self.get_assignment(assignment_id)

    def delete_assignment(self, assignment_id: int) -> bool:
        with self._connect() as conn:
            cur = conn.execute("DELETE FROM assignments WHERE id = ?", (assignment_id,))
            return cur.rowcount > 0

    # -------------------- Exam Scope CRUD --------------------

    def save_exam_scope(self, item: ExamScopeItem) -> ExamScopeItem:
        """Create or update an exam scope record (matched by id or course_id + exam_name)."""
        created_at = item.created_at or _now_iso()
        with self._connect() as conn:
            existing_id = item.id
            if existing_id is None:
                row = conn.execute(
                    "SELECT id FROM exam_scopes WHERE course_id = ? AND exam_name = ?",
                    (item.course_id, item.exam_name.strip()),
                ).fetchone()
                if row:
                    existing_id = int(row["id"])

            if existing_id is not None:
                conn.execute(
                    """
                    UPDATE exam_scopes SET
                        exam_name = ?, mode = ?, custom_input = ?,
                        exam_time = ?, exam_location = ?, exam_format = ?,
                        matched_ppts_json = ?, textbook_chapters_json = ?, scope_summary = ?
                    WHERE id = ?
                    """,
                    (
                        item.exam_name.strip(),
                        item.mode,
                        item.custom_input.strip(),
                        item.exam_time.strip(),
                        item.exam_location.strip(),
                        item.exam_format.strip(),
                        json.dumps(item.matched_ppts, ensure_ascii=False),
                        json.dumps(item.textbook_chapters, ensure_ascii=False),
                        item.scope_summary.strip(),
                        existing_id,
                    ),
                )
                exam_id = existing_id
            else:
                cur = conn.execute(
                    """
                    INSERT INTO exam_scopes (
                        course_id, exam_name, mode, custom_input,
                        exam_time, exam_location, exam_format,
                        matched_ppts_json, textbook_chapters_json, scope_summary, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        item.course_id,
                        item.exam_name.strip(),
                        item.mode,
                        item.custom_input.strip(),
                        item.exam_time.strip(),
                        item.exam_location.strip(),
                        item.exam_format.strip(),
                        json.dumps(item.matched_ppts, ensure_ascii=False),
                        json.dumps(item.textbook_chapters, ensure_ascii=False),
                        item.scope_summary.strip(),
                        created_at,
                    ),
                )
                exam_id = int(cur.lastrowid)
        return self.get_exam_scope(exam_id)  # type: ignore[return-value]

    def list_exam_scopes(self, course_id: int) -> list[ExamScopeItem]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT * FROM exam_scopes WHERE course_id = ? ORDER BY id ASC",
                (course_id,),
            ).fetchall()
        return [self._row_to_exam_scope(r) for r in rows]

    def get_exam_scope(self, exam_id: int) -> ExamScopeItem | None:
        with self._connect() as conn:
            row = conn.execute("SELECT * FROM exam_scopes WHERE id = ?", (exam_id,)).fetchone()
        return self._row_to_exam_scope(row) if row else None

    def delete_exam_scope(self, exam_id: int) -> bool:
        with self._connect() as conn:
            cur = conn.execute("DELETE FROM exam_scopes WHERE id = ?", (exam_id,))
            return cur.rowcount > 0

    # -------------------- Row Mappers --------------------

    @staticmethod
    def _row_to_course(row: sqlite3.Row) -> CourseStudio:
        return CourseStudio(
            id=row["id"],
            course_code=row["course_code"],
            course_name=row["course_name"],
            professor=row["professor"],
            professor_email=row["professor_email"],
            schedule_time=row["schedule_time"],
            classroom=row["classroom"],
            credits=row["credits"] if "credits" in row.keys() else "",
            office_hours=row["office_hours"],
            office_location=row["office_location"],
            exam_info=row["exam_info"],
            textbooks=json.loads(row["textbooks_json"] or "[]"),
            grading_breakdown=json.loads(row["grading_json"] or "[]"),
            course_calendar=json.loads(row["calendar_json"] or "[]"),
            theme_color=row["theme_color"],
            creation_mode=row["creation_mode"],
            description=row["description"],
            created_at=row["created_at"],
        )

    @staticmethod
    def _row_to_material(row: sqlite3.Row) -> KnowledgeMaterial:
        return KnowledgeMaterial(
            id=row["id"],
            course_id=row["course_id"],
            title=row["title"],
            category=row["category"],
            filename=row["filename"],
            stored_path=row["stored_path"],
            file_size=row["file_size"],
            extracted_text=row["extracted_text"],
            summary=row["summary"],
            chunk_count=row["chunk_count"],
            created_at=row["created_at"],
        )

    @staticmethod
    def _row_to_assignment(row: sqlite3.Row) -> AssignmentItem:
        return AssignmentItem(
            id=row["id"],
            course_id=row["course_id"],
            title=row["title"],
            due_date=row["due_date"],
            points=row["points"],
            submission_format=row["submission_format"],
            status=row["status"],
            summary=row["summary"],
            requirements_checklist=json.loads(row["checklist_json"] or "[]"),
            key_constraints=json.loads(row["constraints_json"] or "[]"),
            screenshot_path=row["screenshot_path"],
            screenshot_ocr_text=row["screenshot_ocr_text"],
            attachment_files=json.loads(row["attachments_json"] or "[]"),
            requirement_raw_text=row["requirement_raw_text"],
            related_materials=json.loads(row["related_materials_json"] or "[]"),
            notes=row["notes"],
            created_at=row["created_at"],
        )

    @staticmethod
    def _row_to_exam_scope(row: sqlite3.Row) -> ExamScopeItem:
        return ExamScopeItem(
            id=row["id"],
            course_id=row["course_id"],
            exam_name=row["exam_name"],
            mode=row["mode"],
            custom_input=row["custom_input"],
            exam_time=row["exam_time"],
            exam_location=row["exam_location"],
            exam_format=row["exam_format"],
            matched_ppts=json.loads(row["matched_ppts_json"] or "[]"),
            textbook_chapters=json.loads(row["textbook_chapters_json"] or "[]"),
            scope_summary=row["scope_summary"],
            created_at=row["created_at"],
        )
