#!/usr/bin/env python3
"""
Build MALFB_User_Manual.pdf from docs/MALFB_User_Manual.md

Embeds PNG figures referenced as ![caption](manual-figures/....png) paths relative
to docs/. Run scripts/capture_manual_screenshots.py first to generate figures.
The first page includes the ministry logo from public/images/ when present.

Requires: fpdf2; optional pillow (or PNG IHDR) for figure scaling to page

Usage:
  python3 scripts/build_malfb_user_manual_pdf.py
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
MD_PATH = DOCS / "MALFB_User_Manual.md"
OUT_PATH = ROOT / "public" / "docs" / "MALFB_User_Manual.pdf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

# Ministry cover logo (first existing file is used); same assets as the web app
COVER_LOGO_CANDIDATES = (
    ROOT / "public" / "images" / "malfb-logo.png",
    ROOT / "public" / "images" / "malfb_logo_transparent_clean.png",
)
COVER_LOGO_MAX_W_MM = 52
COVER_LOGO_MAX_H_MM = 42

IMG_RE = re.compile(r"^\s*!\[([^\]]*)\]\(([^)]+)\)\s*$")

# Space reserved below figure for caption + breathing room (mm)
FIGURE_CAPTION_RESERVE_MM = 16


def clean_inline(text: str) -> str:
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    text = text.replace("`", "")
    return text


def _png_pixel_size(path: Path) -> tuple[int, int] | None:
    try:
        with path.open("rb") as f:
            if f.read(8) != b"\x89PNG\r\n\x1a\n":
                return None
            while True:
                raw_len = f.read(4)
                if len(raw_len) < 4:
                    return None
                length = int.from_bytes(raw_len, "big")
                ctype = f.read(4)
                if len(ctype) < 4:
                    return None
                data = f.read(length)
                f.read(4)  # CRC
                if ctype == b"IHDR" and len(data) >= 8:
                    w = int.from_bytes(data[0:4], "big")
                    h = int.from_bytes(data[4:8], "big")
                    return (w, h)
                if ctype == b"IEND":
                    break
    except OSError:
        return None
    return None


def image_pixel_size(path: Path) -> tuple[int, int] | None:
    try:
        from PIL import Image  # type: ignore[import-untyped]

        with Image.open(path) as im:
            return int(im.width), int(im.height)
    except Exception:
        pass
    if path.suffix.lower() == ".png":
        return _png_pixel_size(path)
    return None


def fit_image_mm(
    max_w_mm: float, max_h_mm: float, px_w: int, px_h: int
) -> tuple[float, float]:
    """Return (width_mm, height_mm) preserving aspect ratio inside the box."""
    if px_w <= 0 or px_h <= 0 or max_w_mm <= 0 or max_h_mm <= 0:
        return max_w_mm, 0.0
    ar = px_h / float(px_w)
    w_mm = max_w_mm
    h_mm = w_mm * ar
    if h_mm <= max_h_mm:
        return w_mm, h_mm
    h_mm = max_h_mm
    w_mm = max_h_mm / ar
    return w_mm, h_mm


def resolve_cover_logo_path() -> Path | None:
    for candidate in COVER_LOGO_CANDIDATES:
        if candidate.is_file():
            return candidate
    return None


def main() -> int:
    try:
        from fpdf import FPDF
    except ImportError:
        print("fpdf2 is required. Run: python3 -m venv .venv-guide && .venv-guide/bin/pip install fpdf2", file=sys.stderr)
        return 1

    if not MD_PATH.is_file():
        print(f"Missing source: {MD_PATH}", file=sys.stderr)
        return 1

    if not Path(FONT_REG).is_file():
        print(f"Missing font: {FONT_REG}", file=sys.stderr)
        return 1

    lines = MD_PATH.read_text(encoding="utf-8").splitlines()
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)

    pdf = FPDF(unit="mm", format="A4")
    pdf.set_auto_page_break(auto=True, margin=20)
    pdf.set_margins(left=18, top=16, right=18)
    pdf.add_font("DejaVu", "", FONT_REG)
    pdf.add_font("DejaVu", "B", FONT_BOLD)

    epw = pdf.w - pdf.l_margin - pdf.r_margin

    def draw_cover_logo() -> None:
        logo_path = resolve_cover_logo_path()
        if logo_path is None:
            return
        max_w = min(epw, COVER_LOGO_MAX_W_MM)
        max_h = COVER_LOGO_MAX_H_MM
        px = image_pixel_size(logo_path)
        if px:
            w_mm, h_mm = fit_image_mm(max_w, max_h, px[0], px[1])
        else:
            w_mm, h_mm = max_w, 0.0
        x_img = pdf.l_margin + (epw - w_mm) / 2
        try:
            if h_mm > 0:
                pdf.image(
                    str(logo_path),
                    x=x_img,
                    w=w_mm,
                    h=h_mm,
                    keep_aspect_ratio=True,
                )
            else:
                pdf.image(str(logo_path), x=x_img, w=w_mm)
        except Exception as exc:  # noqa: BLE001
            print(f"Cover logo skipped ({logo_path}): {exc}", file=sys.stderr)
            return
        pdf.ln(10)

    def flush_paragraph(buf: list[str]) -> None:
        if not buf:
            return
        text = clean_inline("\n".join(buf).strip())
        if not text:
            return
        pdf.set_x(pdf.l_margin)
        pdf.set_font("DejaVu", "", 11)
        pdf.multi_cell(epw, 6, text)
        pdf.ln(2)

    def available_body_height_mm(reserve_below: float) -> float:
        return pdf.h - pdf.b_margin - pdf.get_y() - reserve_below

    def embed_figure(rel_path: str, alt: str) -> None:
        rel_path = rel_path.strip()
        if rel_path.startswith("/"):
            img_path = Path(rel_path)
        else:
            img_path = (DOCS / rel_path).resolve()
        if not img_path.is_file():
            pdf.ln(2)
            pdf.set_font("DejaVu", "", 9)
            pdf.set_x(pdf.l_margin)
            pdf.set_text_color(120, 60, 60)
            pdf.multi_cell(epw, 5, f"[Figure missing — run scripts/capture_manual_screenshots.py]: {rel_path}")
            pdf.set_text_color(0, 0, 0)
            pdf.ln(2)
            return
        pdf.ln(3)
        cap = clean_inline(alt.strip())
        caption_lines = 2 if cap else 1
        reserve = FIGURE_CAPTION_RESERVE_MM + caption_lines * 5

        px = image_pixel_size(img_path)
        max_h = available_body_height_mm(reserve)
        # If almost no room left, continue on a new page so the figure uses the full column.
        if max_h < 28:
            pdf.add_page()
            max_h = available_body_height_mm(reserve)

        w_mm: float
        h_mm: float
        if px:
            w_mm, h_mm = fit_image_mm(epw, max_h, px[0], px[1])
        else:
            w_mm, h_mm = epw, 0.0

        x_img = pdf.l_margin + (epw - w_mm) / 2 if w_mm < epw - 0.1 else pdf.l_margin
        try:
            if h_mm > 0:
                pdf.image(
                    str(img_path),
                    x=x_img,
                    w=w_mm,
                    h=h_mm,
                    keep_aspect_ratio=True,
                )
            else:
                pdf.image(str(img_path), x=pdf.l_margin, w=epw)
        except Exception as exc:  # noqa: BLE001 — surface bad image to PDF
            pdf.set_font("DejaVu", "", 9)
            pdf.multi_cell(epw, 5, f"[Could not embed image {rel_path}: {exc}]")
        pdf.ln(2)
        if cap:
            pdf.set_font("DejaVu", "", 9)
            pdf.set_x(pdf.l_margin)
            pdf.multi_cell(epw, 5, f"Figure: {cap}")

    in_table = False
    first_h1 = True
    para: list[str] = []

    for raw in lines:
        line = raw.rstrip()
        img_m = IMG_RE.match(line)
        if img_m:
            flush_paragraph(para)
            para = []
            in_table = False
            embed_figure(img_m.group(2), img_m.group(1))
            continue

        if line.strip() == "---":
            flush_paragraph(para)
            para = []
            continue

        if line.startswith("# ") and first_h1:
            flush_paragraph(para)
            para = []
            pdf.add_page()
            draw_cover_logo()
            pdf.set_font("DejaVu", "B", 22)
            pdf.set_x(pdf.l_margin)
            pdf.multi_cell(epw, 10, clean_inline(line[2:].strip()))
            pdf.ln(6)
            first_h1 = False
            continue

        if line.startswith("## "):
            flush_paragraph(para)
            para = []
            in_table = False
            pdf.add_page()
            pdf.set_font("DejaVu", "B", 15)
            pdf.set_x(pdf.l_margin)
            pdf.multi_cell(epw, 9, clean_inline(line[3:].strip()))
            pdf.ln(4)
            continue

        if line.startswith("### "):
            flush_paragraph(para)
            para = []
            in_table = False
            pdf.ln(2)
            pdf.set_font("DejaVu", "B", 12)
            pdf.set_x(pdf.l_margin)
            pdf.multi_cell(epw, 7, clean_inline(line[4:].strip()))
            pdf.ln(2)
            continue

        stripped = line.strip()
        if stripped.startswith("|") and stripped.endswith("|"):
            flush_paragraph(para)
            para = []
            if re.match(r"^\|\s*-+", stripped):
                continue
            in_table = True
            pdf.set_font("DejaVu", "", 9)
            pdf.set_x(pdf.l_margin)
            pdf.multi_cell(epw, 5, clean_inline(stripped))
            continue

        if in_table and not stripped.startswith("|"):
            in_table = False

        if not stripped:
            flush_paragraph(para)
            para = []
            continue

        if stripped.startswith("- "):
            flush_paragraph(para)
            para = []
            pdf.set_font("DejaVu", "", 11)
            pdf.set_x(pdf.l_margin)
            pdf.multi_cell(epw, 6, "  • " + clean_inline(stripped[2:]))
            continue

        para.append(line)

    flush_paragraph(para)

    pdf.output(str(OUT_PATH))
    print(f"Wrote {OUT_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
