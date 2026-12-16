"""Multi-format document parser & Windows native OCR screenshot reader."""

from __future__ import annotations

import json
import os
import subprocess
import warnings
import zipfile
from pathlib import Path
from typing import Any


def validate_uploaded_file(file_path: Path) -> None:
    """Validate that an uploaded file is non-empty and structurally readable before ingestion.

    Raises ValueError with an actionable diagnostic message if the file is empty or corrupted.
    Valid image-only scanned PDFs pass structural checks so downstream WinRT OCR can process them.
    """
    if not file_path.is_file() or file_path.stat().st_size <= 0:
        raise ValueError("Rejected empty file (0 bytes). Please select a non-empty file and re-upload.")

    suffix = file_path.suffix.lower()
    if suffix == ".pdf":
        opened = False
        try:
            with warnings.catch_warnings():
                warnings.simplefilter("ignore")
                try:
                    import pymupdf as fitz_mod  # type: ignore[import-not-found]
                except ImportError:
                    import fitz as fitz_mod  # type: ignore[import-not-found]
            with fitz_mod.open(str(file_path)) as doc:
                if len(doc) > 0:
                    opened = True
        except Exception:
            opened = False

        if not opened:
            try:
                from pypdf import PdfReader

                reader = PdfReader(str(file_path))
                if len(reader.pages) > 0:
                    opened = True
            except Exception:
                opened = False

        if not opened:
            raise ValueError(
                f"Rejected corrupted or unreadable PDF '{file_path.name}' "
                "(invalid PDF header/structure or 0 pages). Please verify or re-export the PDF and upload again."
            )
    elif suffix in (".docx", ".pptx"):
        if not zipfile.is_zipfile(file_path):
            raise ValueError(
                f"Rejected corrupted {suffix.upper()} file '{file_path.name}' "
                "(invalid archive structure). Please re-save the document and upload again."
            )
        try:
            with zipfile.ZipFile(file_path, "r") as zf:
                names = set(zf.namelist())
                if suffix == ".docx" and "word/document.xml" not in names:
                    raise ValueError(
                        f"Rejected corrupted DOCX file '{file_path.name}' (missing word/document.xml)."
                    )
                if suffix == ".pptx" and not any(n.startswith("ppt/slides/slide") for n in names):
                    raise ValueError(
                        f"Rejected corrupted PPTX file '{file_path.name}' (no slide XML entries found)."
                    )
        except ValueError:
            raise
        except Exception as exc:
            raise ValueError(
                f"Rejected corrupted {suffix.upper()} file '{file_path.name}': {exc}"
            ) from exc


def extract_text_from_file(file_path: Path) -> str:
    """Dispatch document extraction by extension using dictionary dispatch."""
    suffix = file_path.suffix.lower()
    dispatch = {
        ".pdf": _extract_pdf,
        ".docx": _extract_docx,
        ".ppt": _extract_ppt,
        ".pptx": _extract_pptx,
        ".ipynb": _extract_ipynb,
        ".png": extract_text_from_image,
        ".jpg": extract_text_from_image,
        ".jpeg": extract_text_from_image,
        ".webp": extract_text_from_image,
        ".bmp": extract_text_from_image,
    }
    handler = dispatch.get(suffix, _extract_plain_text)
    return handler(file_path).strip()


def extract_pdf_chapters(pdf_path: Path) -> list[dict[str, Any]]:
    """Extract chapter list from PDF outline/TOC metadata using PyMuPDF."""
    if not pdf_path.is_file() or pdf_path.suffix.lower() != ".pdf":
        return []
    import re

    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            try:
                import pymupdf as fitz_mod  # type: ignore[import-not-found]
            except ImportError:
                import fitz as fitz_mod  # type: ignore[import-not-found]
        with fitz_mod.open(str(pdf_path)) as doc:
            toc = doc.get_toc() or []
    except Exception:
        return []

    if not toc:
        return []

    chapters: list[dict[str, Any]] = []
    seen: set[str] = set()

    # Prefer numbered chapter entries (e.g. "1 The Role of Algorithms", "Chapter 2: ...", "第1章 ...")
    for level, title, page in toc:
        if level > 2:
            continue
        clean = re.sub(r"\s+", " ", str(title or "")).strip()
        if not clean:
            continue
        m_num = re.match(r"^(?:Chapter\s+)?(\d{1,2})\s*[:.\-–]?\s+(.+)$", clean, flags=re.I)
        m_zh = re.match(r"^(第\s*\d{1,2}\s*章)\s*[:：.\s]*(.+)$", clean)
        if m_num:
            label = f"Chapter {m_num.group(1)}: {m_num.group(2).strip()}"
        elif m_zh:
            label = f"{m_zh.group(1)} {m_zh.group(2).strip()}"
        else:
            continue
        if label not in seen:
            seen.add(label)
            chapters.append({"chapter": label, "page": int(page or 0)})

    # If PDF has non-numbered level-1 TOC entries, use them cleanly
    if not chapters:
        skip_words = {"copyright", "preface", "contents", "table of contents", "index", "bibliography", "cover"}
        for level, title, page in toc:
            if level > 2:
                continue
            clean = re.sub(r"\s+", " ", str(title or "")).strip()
            if not clean or clean.lower() in skip_words or len(clean) < 3:
                continue
            if clean not in seen:
                seen.add(clean)
                chapters.append({"chapter": clean, "page": int(page or 0)})
            if len(chapters) >= 40:
                break

    return chapters


def render_pdf_cover(pdf_path: Path, cover_dest: Path) -> bool:
    """Render the first page of a textbook PDF as a PNG cover image using PyMuPDF."""
    if pdf_path.suffix.lower() != ".pdf":
        return False
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            try:
                import pymupdf as fitz_mod  # type: ignore[import-not-found]
            except ImportError:
                import fitz as fitz_mod  # type: ignore[import-not-found]
        with fitz_mod.open(str(pdf_path)) as doc:
            if len(doc) == 0:
                return False
            page = doc[0]
            pix = page.get_pixmap(matrix=fitz_mod.Matrix(1.4, 1.4), alpha=False)
            cover_dest.parent.mkdir(parents=True, exist_ok=True)
            pix.save(str(cover_dest))
            return cover_dest.is_file()
    except Exception:
        return False


def _extract_pptx(file_path: Path) -> str:
    """Extract slide text from .pptx files using Python's built-in zipfile and XML parser."""
    import xml.etree.ElementTree as ET
    import zipfile

    try:
        slides_text: list[str] = []
        with zipfile.ZipFile(file_path, "r") as zf:
            slide_names = sorted(
                [n for n in zf.namelist() if n.startswith("ppt/slides/slide") and n.endswith(".xml")],
                key=lambda x: int("".join(filter(str.isdigit, x)) or 0),
            )
            for idx, sname in enumerate(slide_names, start=1):
                root = ET.fromstring(zf.read(sname))
                texts = [elem.text.strip() for elem in root.iter() if elem.tag.endswith("}t") and elem.text and elem.text.strip()]
                if texts:
                    slides_text.append(f"[Slide {idx}]\n" + "\n".join(texts))
        return "\n\n".join(slides_text)
    except Exception as exc:
        return f"[PPTX parse notice: {exc}]"


def _extract_pdf(file_path: Path) -> str:
    """Extract text from PDF using PyMuPDF (fitz/pymupdf) or pypdf fallback."""
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            try:
                import pymupdf as fitz_mod  # type: ignore[import-not-found]
            except ImportError:
                import fitz as fitz_mod  # type: ignore[import-not-found]
        pages: list[str] = []
        with fitz_mod.open(str(file_path)) as doc:
            for idx, page in enumerate(doc, start=1):
                text = page.get_text("text").strip()
                if text:
                    pages.append(f"[Page {idx}]\n{text}")
        if pages:
            return "\n\n".join(pages)
    except Exception:
        pass

    try:
        from pypdf import PdfReader

        reader = PdfReader(str(file_path))
        pages = []
        for idx, page in enumerate(reader.pages, start=1):
            text = (page.extract_text() or "").strip()
            if text:
                pages.append(f"[Page {idx}]\n{text}")
        if pages:
            return "\n\n".join(pages)
    except Exception:
        pass

    # Fallback for scanned / image-only PDFs: render pages and run batch Windows WinRT OCR
    ocr_text = _ocr_scanned_pdf(file_path, max_pages=20)
    if ocr_text.strip():
        return ocr_text
    return ""


def _ocr_scanned_pdf(file_path: Path, max_pages: int = 20) -> str:
    """Render scanned/image-only PDF pages to PNG and run a single batch WinRT OCR pass."""
    import tempfile

    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            try:
                import pymupdf as fitz_mod  # type: ignore[import-not-found]
            except ImportError:
                import fitz as fitz_mod  # type: ignore[import-not-found]

        with tempfile.TemporaryDirectory(prefix="studypilot_pdf_ocr_") as tmp_dir:
            tmp_root = Path(tmp_dir)
            img_paths: list[tuple[int, Path]] = []
            with fitz_mod.open(str(file_path)) as doc:
                total = min(len(doc), max_pages)
                for idx in range(total):
                    pix = doc[idx].get_pixmap(dpi=160)
                    out_png = tmp_root / f"page_{idx + 1:03d}.png"
                    pix.save(str(out_png))
                    img_paths.append((idx + 1, out_png))

            if not img_paths:
                return ""

            paths_ps = ", ".join(
                f"'{str(p.resolve()).replace(chr(39), chr(39) * 2)}'" for _, p in img_paths
            )
            ps_script = f"""
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.SoftwareBitmap,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
$null = [Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$null = [Windows.Globalization.Language,Windows.Foundation,ContentType=WindowsRuntime]

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {{
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
}})[0]

function Await($WinRtTask, $ResultType) {{
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(-1) | Out-Null
    $netTask.Result
}}

$engine = $null
foreach ($langTag in @('en-US', 'zh-Hans-CN')) {{
    $lang = [Windows.Globalization.Language]::new($langTag)
    if ([Windows.Media.Ocr.OcrEngine]::IsLanguageSupported($lang)) {{
        $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($lang)
        if ($null -ne $engine) {{ break }}
    }}
}}
if ($null -eq $engine) {{
    $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
}}

$files = @({paths_ps})
$pageBlocks = @()
for ($i = 0; $i -lt $files.Count; $i++) {{
    $file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($files[$i])) ([Windows.Storage.StorageFile])
    $stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
    $decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
    $bitmap = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
    $ocrResult = Await ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
    $lines = $ocrResult.Lines | ForEach-Object {{ $_.Text }}
    $txt = ($lines -join "`n").Trim()
    if ($txt.Length -gt 0) {{
        $pageBlocks += ("[Page " + ($i + 1) + "]`n" + $txt)
    }}
    $stream.Dispose()
}}
Write-Output ($pageBlocks -join "`n`n")
"""
            completed = subprocess.run(
                ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", ps_script],
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=90,
            )
            if completed.returncode == 0 and completed.stdout.strip():
                return completed.stdout.strip()
    except Exception:
        pass
    return ""


def extract_material_slides(file_path: Path, fallback_text: str = "") -> list[dict[str, object]]:
    """Return slide-by-slide structured pages [{page, title, lines}] for PPTX/PPT/DOCX/TXT viewing."""
    suffix = file_path.suffix.lower()
    slides: list[dict[str, object]] = []

    if suffix == ".pptx" and file_path.is_file():
        import xml.etree.ElementTree as ET
        import zipfile
        import re as _re

        try:
            with zipfile.ZipFile(str(file_path), "r") as zf:
                slide_names = [
                    n for n in zf.namelist() if _re.fullmatch(r"ppt/slides/slide\d+\.xml", n)
                ]
                slide_names.sort(key=lambda s: int(_re.search(r"slide(\d+)\.xml", s).group(1)))
                for idx, sname in enumerate(slide_names, 1):
                    root = ET.fromstring(zf.read(sname))
                    paragraphs: list[str] = []
                    for p in root.iter():
                        if p.tag.endswith("}p"):
                            texts = [t.text for t in p.iter() if t.tag.endswith("}t") and t.text]
                            joined = "".join(texts).strip()
                            if joined:
                                paragraphs.append(joined)
                    title = paragraphs[0] if paragraphs else f"Slide {idx}"
                    body = paragraphs[1:] if len(paragraphs) > 1 else []
                    slides.append({"page": idx, "title": title, "lines": body})
            if slides:
                return slides
        except Exception:
            pass

    # Fallback: split extracted text into readable page cards
    raw = (fallback_text or (extract_text_from_file(file_path) if file_path.is_file() else "")).strip()
    if not raw:
        return [{"page": 1, "title": file_path.name, "lines": ["（该文件暂无可预览的文本内容）"]}]

    blocks = [b.strip() for b in raw.split("\n\n") if b.strip()]
    # Group short consecutive blocks into ~4-6 line slide cards for comfortable reading
    cur_lines: list[str] = []
    page_num = 1
    for blk in blocks:
        blk_lines = [ln.strip() for ln in blk.splitlines() if ln.strip()]
        if cur_lines and len(cur_lines) + len(blk_lines) > 8:
            slides.append({"page": page_num, "title": cur_lines[0], "lines": cur_lines[1:]})
            page_num += 1
            cur_lines = []
        cur_lines.extend(blk_lines)
    if cur_lines:
        slides.append({"page": page_num, "title": cur_lines[0], "lines": cur_lines[1:]})
    return slides


def _extract_ppt(file_path: Path) -> str:
    """Extract slide text natively from legacy binary PowerPoint 97-2003 (.ppt) files."""
    import struct

    try:
        data = file_path.read_bytes()
    except Exception as exc:
        return f"[PPT read notice: {exc}]"

    boilerplate = {
        "click to edit master title style",
        "click to edit master text styles",
        "second level",
        "third level",
        "fourth level",
        "fifth level",
    }
    blocks: list[str] = []
    seen_recent: list[str] = []
    i = 0
    n = len(data)
    while i + 8 <= n:
        ver_inst, rec_type, rec_len = struct.unpack_from("<HHI", data, i)
        chunk = ""
        if (
            rec_type == 0x0FA0
            and (ver_inst & 0x000F) == 0
            and 2 <= rec_len <= 200000
            and i + 8 + rec_len <= n
            and rec_len % 2 == 0
        ):
            chunk = data[i + 8 : i + 8 + rec_len].decode("utf-16le", errors="ignore")
            i += 8 + rec_len
        elif (
            rec_type == 0x0FA8
            and (ver_inst & 0x000F) == 0
            and 2 <= rec_len <= 200000
            and i + 8 + rec_len <= n
        ):
            chunk = data[i + 8 : i + 8 + rec_len].decode("cp1252", errors="ignore")
            i += 8 + rec_len
        else:
            i += 1
            continue

        lines = [ln.strip() for ln in chunk.replace("\r", "\n").splitlines() if ln.strip()]
        cleaned_lines = [
            ln for ln in lines if ln.lower() not in boilerplate and any(ch.isalnum() for ch in ln)
        ]
        if not cleaned_lines:
            continue
        text = "\n".join(cleaned_lines)
        if text in seen_recent[-4:]:
            continue
        seen_recent.append(text)
        blocks.append(text)

    return "\n\n".join(blocks)


def _extract_docx(file_path: Path) -> str:
    """Extract paragraphs and table cells from Word .docx files."""
    try:
        import docx  # python-docx

        document = docx.Document(str(file_path))
        blocks: list[str] = [p.text.strip() for p in document.paragraphs if p.text.strip()]
        for table in document.tables:
            for row in table.rows:
                cells = [c.text.strip().replace("\n", " ") for c in row.cells if c.text.strip()]
                if cells:
                    # Deduplicate merged cells
                    deduped: list[str] = []
                    for c in cells:
                        if not deduped or deduped[-1] != c:
                            deduped.append(c)
                    blocks.append(" | ".join(deduped))
        return "\n".join(blocks)
    except Exception as exc:
        return f"[DOCX parse notice: {exc}]"


def _extract_ipynb(file_path: Path) -> str:
    """Extract markdown and code cells from Jupyter Notebooks (.ipynb)."""
    try:
        raw = json.loads(file_path.read_text(encoding="utf-8", errors="replace"))
        cells_text: list[str] = []
        for cell in raw.get("cells", []):
            src = "".join(cell.get("source", [])).strip()
            if src:
                cells_text.append(src)
        return "\n\n".join(cells_text)
    except Exception:
        return _extract_plain_text(file_path)


def _extract_plain_text(file_path: Path) -> str:
    """Read plain text / markdown / csv / code files with encoding fallback."""
    for enc in ("utf-8-sig", "utf-8", "gb18030", "latin-1"):
        try:
            return file_path.read_text(encoding=enc)
        except UnicodeDecodeError:
            continue
    return file_path.read_text(encoding="utf-8", errors="replace")


def extract_text_from_image(image_path: Path) -> str:
    """Run zero-dependency Windows native WinRT OCR (Chinese + English) on screenshots."""
    if os.name != "nt":
        return f"[Image uploaded: {image_path.name}]"

    abs_path = str(image_path.resolve()).replace("'", "''")
    ps_script = f"""
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null = [Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder,Windows.Foundation,ContentType=WindowsRuntime]
$null = [Windows.Globalization.Language,Windows.Foundation,ContentType=WindowsRuntime]

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {{
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
}})[0]

function Await($WinRtTask, $ResultType) {{
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(-1) | Out-Null
    return $netTask.Result
}}

$file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync('{abs_path}')) ([Windows.Storage.StorageFile])
$stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
$decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
$bitmap = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])

$results = @()
foreach ($tag in @('en-US', 'zh-Hans-CN')) {{
    $lang = New-Object Windows.Globalization.Language($tag)
    if ([Windows.Media.Ocr.OcrEngine]::IsLanguageSupported($lang)) {{
        $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($lang)
        if ($null -ne $engine) {{
            $ocrResult = Await ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
            $lines = $ocrResult.Lines | ForEach-Object {{ $_.Text }}
            $results += ($lines -join "`n")
        }}
    }}
}}
$stream.Dispose()
Write-Output ($results -join "`n---OCR_LANG_SPLIT---`n")
"""
    try:
        completed = subprocess.run(
            ["powershell", "-NoProfile", "-NonInteractive", "-Command", ps_script],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=20,
        )
        if completed.returncode == 0 and completed.stdout.strip():
            parts = [p.strip() for p in completed.stdout.split("---OCR_LANG_SPLIT---") if p.strip()]
            if not parts:
                return ""
            # If image contains Chinese characters, zh-Hans-CN captures both CJK & English;
            # while en-US preserves clean spacing between English tokens. Merge smartly:
            if len(parts) == 2:
                en_text, zh_text = parts[0], parts[1]
                has_cjk = any("\u4e00" <= ch <= "\u9fff" for ch in zh_text)
                if has_cjk:
                    # Clean CJK internal spaces added by WinRT OCR while keeping English lines
                    cleaned_zh = _clean_cjk_spaces(zh_text)
                    return f"{cleaned_zh}\n\n[EN-OCR Supplement]\n{en_text}".strip()
                return en_text
            return parts[0]
    except Exception:
        pass
    return ""


def _clean_cjk_spaces(text: str) -> str:
    """Remove spurious spaces inserted between adjacent CJK characters by WinRT OCR."""
    import re

    return re.sub(r"(?<=[\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])", "", text)
