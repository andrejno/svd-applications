#!/usr/bin/env python3
"""Bundle this buildless site as one HTML file, using only Python's standard library."""
from pathlib import Path
import argparse
import base64
import re


def build(output: Path) -> None:
    root = Path(__file__).resolve().parents[1]
    html = (root / "index.html").read_text(encoding="utf-8")
    css = (root / "assets/style.css").read_text(encoding="utf-8")
    html = html.replace('<link rel="stylesheet" href="assets/style.css">', '<style>\n' + css + '\n</style>')
    favicon = base64.b64encode((root / "assets/favicon.svg").read_bytes()).decode("ascii")
    html = html.replace('href="assets/favicon.svg"', 'href="data:image/svg+xml;base64,' + favicon + '"')
    paths = re.findall(r'<script defer src="([^"]+)"></script>', html)
    scripts = []
    for path in paths:
        code = (root / path).read_text(encoding="utf-8")
        code = re.sub(r'</script', r'<\\/script', code, flags=re.IGNORECASE)
        scripts.append('<script>\n' + code + '\n</script>')
    html = re.sub(r'\s*<script defer src="[^"]+"></script>', '', html)
    # Inline scripts execute after the complete document has been parsed.
    html = html.replace('</body>', '\n' + '\n'.join(scripts) + '\n</body>')
    if 'script defer src=' in html or 'href="assets/' in html:
        raise RuntimeError("An external local dependency remains")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(html, encoding="utf-8")
    print(f"Created {output.name}: {output.stat().st_size:,} bytes")


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', nargs='?', default=str(Path(__file__).resolve().parents[1] / 'SVD-laboratorij.html'))
    build(Path(parser.parse_args().output).resolve())
