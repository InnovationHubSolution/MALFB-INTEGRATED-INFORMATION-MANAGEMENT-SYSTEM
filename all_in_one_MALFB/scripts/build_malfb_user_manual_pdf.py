#!/usr/bin/env python3
"""
Build MALFB_User_Manual.pdf from docs/MALFB_User_Manual.md

Requires: fpdf2 (use project venv: python3 -m venv .venv-guide && .venv-guide/bin/pip install fpdf2)

Usage:
  python3 scripts/build_malfb_user_manual_pdf.py
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MD_PATH = ROOT / "docs" / "MALFB_User_Manual.md"
OUT_PATH = ROOT / "public" / "docs" / "MALFB_User_Manual.pdf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def clean_inline(text: str) -> str:
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    text = text.replace("`", "")
    return text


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
    pdf.set_auto_page_break(auto=True, margin=18)
    pdf.set_margins(left=20, top=18, right=20)
    pdf.add_font("DejaVu", "", FONT_REG)
    pdf.add_font("DejaVu", "B", FONT_BOLD)

    in_table = False
    first_h1 = True

    epw = pdf.w - pdf.l_margin - pdf.r_margin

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

    para: list[str] = []

    for raw in lines:
        line = raw.rstrip()
        if line.strip() == "---":
            flush_paragraph(para)
            para = []
            continue

        if line.startswith("# ") and first_h1:
            flush_paragraph(para)
            para = []
            pdf.add_page()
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
