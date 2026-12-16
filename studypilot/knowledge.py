"""Course Knowledge Base chunking & TF-IDF inverted-index retrieval engine."""

from __future__ import annotations

import math
import re
from collections import Counter, defaultdict
from functools import lru_cache
from typing import Any

from .models import KnowledgeMaterial

_STOPWORDS = {
    "the", "and", "for", "with", "that", "this", "from", "are", "was", "were",
    "will", "you", "your", "have", "has", "not", "but", "can", "all", "use",
    "using", "into", "each", "should", "must", "page", "assignment", "course",
    "的", "了", "和", "是", "在", "与", "及", "或", "等", "中", "对", "将", "请", "并",
}


@lru_cache(maxsize=2048)
def tokenize(text: str) -> tuple[str, ...]:
    """Tokenize mixed English + Chinese text into normalized keywords and CJK bigrams."""
    lowered = text.lower()
    en_tokens = [w for w in re.findall(r"[a-z][a-z0-9_+-]{1,}", lowered) if w not in _STOPWORDS]
    cjk_runs = re.findall(r"[\u4e00-\u9fff]{2,}", lowered)
    cjk_tokens: list[str] = []
    for run in cjk_runs:
        if len(run) <= 4:
            cjk_tokens.append(run)
        for i in range(len(run) - 1):
            bg = run[i : i + 2]
            if bg not in _STOPWORDS:
                cjk_tokens.append(bg)
    return tuple(en_tokens + cjk_tokens)


def split_into_chunks(text: str, chunk_size: int = 450) -> list[str]:
    """Split extracted document text into semantic paragraphs/chunks using a generator pipeline."""
    paragraphs = (p.strip() for p in re.split(r"\n{2,}", text or "") if p.strip())
    chunks: list[str] = []
    current: list[str] = []
    current_len = 0
    for para in paragraphs:
        if current_len + len(para) > chunk_size and current:
            chunks.append("\n".join(current))
            current = [para]
            current_len = len(para)
        else:
            current.append(para)
            current_len += len(para)
    if current:
        chunks.append("\n".join(current))
    return chunks


def summarize_material(title: str, text: str) -> str:
    """Create a concise one-line summary preview for a knowledge base document."""
    cleaned = re.sub(r"\[Page \d+\]", "", text or "").strip()
    lines = [ln.strip() for ln in cleaned.splitlines() if len(ln.strip()) > 6]
    if not lines:
        return f"{title}（已入库，可供各工作室自动检索调用）"
    preview = " · ".join(lines[:3])
    return preview[:140] + ("..." if len(preview) > 140 else "")


def retrieve_related_materials(
    query_text: str,
    materials: list[KnowledgeMaterial],
    top_k: int = 4,
) -> list[dict[str, Any]]:
    """
    Retrieve the most relevant Knowledge Base documents & snippets for an assignment/exam task
    using an inverted index + TF-IDF scoring over document chunks.
    """
    if not materials or not query_text.strip():
        return []

    query_tokens = tokenize(query_text)
    if not query_tokens:
        return []
    query_counts = Counter(query_tokens)

    # Build chunk-level inverted index across the course's knowledge base
    chunk_records: list[dict[str, Any]] = []
    inverted_index: dict[str, set[int]] = defaultdict(set)

    for mat in materials:
        # Exclude syllabus only if there are dedicated slides/textbooks/handouts, or weight slides higher
        raw_text = f"{mat.title}\n{mat.extracted_text}"
        chunks = split_into_chunks(raw_text, chunk_size=420) or [mat.title]
        category_boost = {
            "slides": 1.25,
            "textbook": 1.2,
            "question_bank": 1.15,
            "handout": 1.1,
            "syllabus": 0.75,
        }.get(mat.category, 1.0)

        for chunk in chunks:
            tokens = tokenize(f"{mat.title} {chunk}")
            if not tokens:
                continue
            cid = len(chunk_records)
            tf = Counter(tokens)
            chunk_records.append(
                {
                    "material": mat,
                    "chunk": chunk,
                    "tf": tf,
                    "length": len(tokens),
                    "boost": category_boost,
                }
            )
            for tok in tf:
                inverted_index[tok].add(cid)

    if not chunk_records:
        return []

    total_chunks = len(chunk_records)
    candidate_ids: set[int] = set()
    for q_tok in query_counts:
        if q_tok in inverted_index:
            candidate_ids.update(inverted_index[q_tok])

    # Score candidate chunks via TF-IDF
    best_per_material: dict[int, dict[str, Any]] = {}
    for cid in candidate_ids:
        rec = chunk_records[cid]
        score = 0.0
        matched_terms: list[str] = []
        for q_tok, q_weight in query_counts.items():
            tf_val = rec["tf"].get(q_tok, 0)
            if tf_val == 0:
                continue
            df_val = len(inverted_index[q_tok])
            idf = math.log((total_chunks + 1) / (df_val + 0.5)) + 1.0
            norm_tf = tf_val / (rec["length"] ** 0.5)
            score += norm_tf * idf * min(q_weight, 3)
            if len(q_tok) >= 2 and q_tok not in matched_terms:
                matched_terms.append(q_tok)

        score *= rec["boost"]
        mat: KnowledgeMaterial = rec["material"]
        mat_id = int(mat.id or 0)
        if score > 0 and (mat_id not in best_per_material or score > best_per_material[mat_id]["score"]):
            snippet = re.sub(r"\s+", " ", rec["chunk"]).strip()
            best_per_material[mat_id] = {
                "material_id": mat_id,
                "title": mat.title,
                "category": mat.category,
                "filename": mat.filename,
                "stored_path": mat.stored_path,
                "score": round(score, 2),
                "matched_keywords": matched_terms[:6],
                "snippet": snippet[:200] + ("..." if len(snippet) > 200 else ""),
            }

    ranked = sorted(best_per_material.values(), key=lambda x: x["score"], reverse=True)
    return ranked[:top_k]
