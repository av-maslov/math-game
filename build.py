"""Package Star Math as one self-contained page for offline use and Pages."""
from pathlib import Path
from base64 import b64encode
from datetime import datetime, timezone

VERSION = "1.1.0"
stamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
html = Path("index.html").read_text()
html = html.replace('<small id="build-info"></small>',
                    f'<small id="build-info">v{VERSION} · {stamp}</small>')
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>'+Path("style.css").read_text()+'</style>')
for script in ("practice.js", "app.js"):
    html = html.replace(f'<script src="{script}"></script>', '<script>'+Path(script).read_text()+'</script>')
for asset, mime in [('cue.mp3','audio/mpeg'),('display.woff2','font/woff2'),('space.webp','image/webp')]:
    html = html.replace(asset,'data:'+mime+';base64,'+b64encode(Path(asset).read_bytes()).decode())
Path('Star-Math.html').write_text(html+'\n<!--'+Path('OFL.txt').read_text()+'-->')
