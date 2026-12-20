"""Bundle the same self-contained game used for web downloads into Capacitor."""
from pathlib import Path

root = Path(__file__).parent
web_dir = root / "www"
web_dir.mkdir(exist_ok=True)
(web_dir / "index.html").write_bytes((root / "orbit.html").read_bytes())
