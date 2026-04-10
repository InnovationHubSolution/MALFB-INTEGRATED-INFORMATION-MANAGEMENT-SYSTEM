#!/usr/bin/env python3
"""
Create placeholder PNGs under docs/manual-figures/ when Playwright/Chromium is unavailable.

For real UI captures, run scripts/capture_manual_screenshots.py on a machine with Chromium.

Requires: pip install pillow
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "manual-figures"

# (filename, title line, subtitle)
ITEMS: list[tuple[str, str, str]] = [
    ("01-login.png", "Login", "Sign-in page (training UI)"),
    ("02-dashboard.png", "My Dashboard", "Module cards after sign-in"),
    ("03-project-management.png", "Project Management", "PMIS home / GIP overview"),
    ("04-annual-business-plan.png", "Annual Business Plan", "Performance dashboard"),
    ("05-fpifsts.png", "FPIFSTS", "Farm-to-institution module"),
    ("06-trade-ims.png", "MALFB Trade IMS", "Trade dashboards"),
    ("07-procurement.png", "Procurement", "Requests and vendors"),
    ("08-nfi.png", "NFI Management", "Supply-chain views"),
    ("09-executive-todo.png", "Executive Todo", "Executive actions"),
    ("10-admin.png", "System Admin", "Users and configuration"),
]


def main() -> int:
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        print("pillow is required: pip install pillow", file=sys.stderr)
        return 1

    OUT.mkdir(parents=True, exist_ok=True)
    w, h = 1440, 900
    header_h = 72

    try:
        title_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 36)
        sub_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 22)
        hint_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18)
    except OSError:
        title_font = ImageFont.load_default()
        sub_font = hint_font = title_font

    for fname, title, sub in ITEMS:
        im = Image.new("RGB", (w, h), (240, 244, 248))
        draw = ImageDraw.Draw(im)
        draw.rectangle((0, 0, w, header_h), fill=(26, 58, 82))
        draw.rectangle((0, header_h - 4, w, header_h), fill=(255, 193, 7))
        draw.text((40, 18), title, fill=(255, 255, 255), font=title_font)
        draw.text((40, header_h + 40), sub, fill=(40, 55, 70), font=sub_font)
        hint = (
            "Placeholder figure — replace with a real screenshot using:\n"
            "  python3 scripts/capture_manual_screenshots.py"
        )
        y = header_h + 120
        for line in hint.split("\n"):
            draw.text((40, y), line, fill=(100, 110, 125), font=hint_font)
            y += 28
        im.save(OUT / fname, "PNG")

    print(f"Wrote {len(ITEMS)} placeholders to {OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
