"""Run after editing the game to refresh the single-file download."""
from base64 import b64encode
from pathlib import Path
import re, json, sys
from datetime import datetime, timezone

base = Path(__file__).parent
def read(name):
    return (base / name).read_text(encoding="utf-8")

# Stamp once per release so offline and Android rebuilds retain the web build time.
version = json.loads(read("package.json"))["version"]
if "--stamp" in sys.argv:
    stamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    app, count = re.subn(r'^\$\("buildInfo"\)\.textContent=.*$',
                         f'$("buildInfo").textContent="v{version} · {stamp}"',
                         read("app.js"), flags=re.M)
    if count != 1:
        raise SystemExit("Expected one build label in app.js")
    (base / "app.js").write_text(app, encoding="utf-8")
if f'$("buildInfo").textContent="v{version} · ' not in read("app.js"):
    raise SystemExit("Run python3 build_offline.py --stamp for the new version")

def inline_module(name):
    source = read(name + ".js")
    source = re.sub(r"^(import .*|export \{.*)$", "", source, flags=re.M)
    return source.replace("export function ", "function ")

modules = ["clock", "storage", "ui", "audio", "trajectory", "flight", "effects", "exercises", "lessons", "progress", "guide", "missions", "language", "app"]
code = "\n".join(map(inline_module, modules))
code = code.split("if('serviceWorker' in navigator")[0]
html = re.sub(r'<a href="orbit.html".*?</a>', '', read("index.html"))
for stylesheet in ("space.css", "academy.css"):
    html = re.sub(r'<link rel="stylesheet" href="' + stylesheet + r'[^"]*">',
                  lambda _: "<style>"+read(stylesheet)+"</style>", html)
html = re.sub(r'<script type="module" src="app.js[^"]*">', lambda _: '<script>(()=>{\n'+code+'\n})()', html)
for name, mime in (("bold.woff2", "font/woff2"), ("heavy.woff2", "font/woff2"),
                   ("russo.woff2", "font/woff2"), ("stars.svg", "image/svg+xml")):
    encoded = b64encode((base / name).read_bytes()).decode()
    html = html.replace(name, f"data:{mime};base64,{encoded}")
for image in sorted((base / "worlds").glob("*.webp")):
    encoded = b64encode(image.read_bytes()).decode()
    html = html.replace("worlds/" + image.name, "data:image/webp;base64," + encoded)
html += "<!--"+read("worlds/credits.md")+"-->"
html += "<!--"+read("OFL.txt")+read("Russo-OFL.txt")+"-->"
(base / "orbit.html").write_text(html, encoding="utf-8")
