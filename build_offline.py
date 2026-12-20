"""Run after editing the game to refresh the single-file download."""
from base64 import b64encode
from pathlib import Path
import re

base = Path(__file__).parent
def read(name):
    return (base / name).read_text(encoding="utf-8")

def inline_module(name):
    source = read(name + ".js")
    source = re.sub(r"^(import .*|export \{.*)$", "", source, flags=re.M)
    return source.replace("export function ", "function ")

modules = ["ui", "effects", "exercises", "lessons", "missions", "language", "app"]
code = "\n".join(map(inline_module, modules))
code = code.split("if('serviceWorker' in navigator")[0]
html = re.sub(r'<footer>.*?</footer>', '<footer>Offline edition</footer>', read("index.html"))
html = re.sub(r'<link rel="stylesheet" href="space.css[^"]*">', lambda _: "<style>"+read("space.css")+"</style>", html)
html = re.sub(r'<script type="module" src="app.js[^"]*">', lambda _: '<script>(()=>{\n'+code+'\n})()', html)
for name in ["bold.ttf","heavy.ttf","russo.ttf","orbit.webp"]:
    mime = "image/webp" if name.endswith("webp") else "font/ttf"
    encoded = b64encode((base / name).read_bytes()).decode()
    html = html.replace(name, f"data:{mime};base64,{encoded}")
html += "<!--"+read("OFL.txt")+read("Russo-OFL.txt")+"-->"
(base / "orbit.html").write_text(html, encoding="utf-8")
