#!/usr/bin/env python3
"""Render social images (1200x630) for every published guide and the two site images.

Run after adding or retitling a guide:  python3 scripts/og.py
Needs Python Playwright with Chromium (pip install playwright && playwright install chromium).
Writes public/og/<lang>/<slug>.png, public/og-en.png and public/og-es.png. Commit the images.
"""
import http.server, os, pathlib, shutil, subprocess, sys, tempfile, threading
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path(tempfile.mkdtemp(prefix="og-"))
env = dict(os.environ, OG_RENDER="1")
subprocess.run(["npx", "astro", "build", "--outDir", str(out)], cwd=root, env=env, check=True, stdout=subprocess.DEVNULL)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
handler = lambda *a, **k: Quiet(*a, directory=str(out), **k)
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"

cards = sorted(p.parent for p in (out / "og").glob("*/*/index.html"))
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": 1200, "height": 630})
    for d in cards:
        lang, slug = d.parent.name, d.name
        page.goto(f"{base}/og/{lang}/{slug}/")
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(150)
        target = root / "public" / (f"og-{lang}.png" if slug == "_site" else f"og/{lang}/{slug}.png")
        target.parent.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(target), clip={"x": 0, "y": 0, "width": 1200, "height": 630})
        print("wrote", target.relative_to(root))
    browser.close()
server.shutdown()
shutil.rmtree(out, ignore_errors=True)
