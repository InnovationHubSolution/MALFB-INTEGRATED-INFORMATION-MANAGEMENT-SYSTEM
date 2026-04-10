#!/usr/bin/env python3
"""
Capture UI screenshots for docs/MALFB_User_Manual.md into docs/manual-figures/.

Serves public/ over HTTP (Playwright needs http:// for stable routing), logs in as
the demo System Administrator, then screenshots each module page.

Requires: pip install playwright

Either run `playwright install chromium` or set the system browser path, e.g.:
  export PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium

Usage (from repository root, same parent as public/ and docs/):
  python3 scripts/capture_manual_screenshots.py
"""

from __future__ import annotations

import argparse
import http.server
import os
import socket
import sys
import threading
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
OUT_DIR = ROOT / "docs" / "manual-figures"

# Demo credentials (see public/js/credentials.js) — training only.
LOGIN_EMAIL = "admin@malfb.gov.vu"
LOGIN_PASSWORD = "malfb2026"

# (filename, path after base URL, optional extra wait ms)
SHOTS: list[tuple[str, str, int]] = [
    ("01-login.png", "/login.html", 800),
    ("02-dashboard.png", "/dashboard.html", 2000),
    ("03-project-management.png", "/project-management.html#home", 2500),
    ("04-annual-business-plan.png", "/annual-business-plan.html#dashboard", 2500),
    ("05-fpifsts.png", "/fsi.html", 2500),
    ("06-trade-ims.png", "/MALFB_Trade_IMS.html", 2500),
    ("07-procurement.png", "/procurement.html", 2000),
    ("08-nfi.png", "/nfi-management-system.html", 2000),
    ("09-executive-todo.png", "/malfb-executive-todo.html", 2000),
    ("10-admin.png", "/admin.html", 2500),
]


def _free_port() -> int:
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.bind(("127.0.0.1", 0))
    _, port = s.getsockname()
    s.close()
    return int(port)


def _serve_public(port: int) -> http.server.HTTPServer:
    public = str(PUBLIC)

    class _Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=public, **kwargs)

    httpd = http.server.HTTPServer(("127.0.0.1", port), _Handler)
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd


def main() -> int:
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print(
            "playwright is required. Run:\n"
            "  python3 -m pip install playwright\n"
            "  playwright install chromium",
            file=sys.stderr,
        )
        return 1

    if not PUBLIC.is_dir():
        print(f"Missing public directory: {PUBLIC}", file=sys.stderr)
        return 1

    parser = argparse.ArgumentParser(description="Capture manual screenshots")
    parser.add_argument("--viewport-width", type=int, default=1440)
    parser.add_argument("--viewport-height", type=int, default=900)
    args = parser.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    port = _free_port()
    base = f"http://127.0.0.1:{port}"
    httpd = _serve_public(port)
    time.sleep(0.2)

    try:
        exe = os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH", "").strip() or None
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, executable_path=exe)
            context = browser.new_context(
                viewport={"width": args.viewport_width, "height": args.viewport_height},
                device_scale_factor=1,
            )
            page = context.new_page()

            # Login once
            page.goto(f"{base}/login.html", wait_until="load", timeout=120_000)
            page.wait_for_timeout(500)
            page.screenshot(path=str(OUT_DIR / SHOTS[0][0]), full_page=False)

            page.fill("#email", LOGIN_EMAIL)
            page.fill("#password", LOGIN_PASSWORD)
            page.click("#loginBtn")
            page.wait_for_url("**/dashboard.html", timeout=60_000)
            page.wait_for_timeout(1500)
            page.screenshot(path=str(OUT_DIR / SHOTS[1][0]), full_page=False)

            for fname, path, extra_ms in SHOTS[2:]:
                page.goto(f"{base}{path}", wait_until="load", timeout=120_000)
                page.wait_for_timeout(max(800, extra_ms))
                page.screenshot(path=str(OUT_DIR / fname), full_page=False)

            browser.close()
    finally:
        httpd.shutdown()

    print(f"Wrote {len(SHOTS)} PNGs under {OUT_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
