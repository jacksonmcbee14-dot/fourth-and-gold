#!/usr/bin/env python3
"""Give every style and script file in index.html a fresh version tag (?v=...).

Run this right before publishing:   python3 tools/stamp-version.py
Phones then fetch the new files instead of reusing old saved copies, so they never
mix old and new pieces of the app.
"""
import os
import re
import time
from pathlib import Path

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
css_dir = Path(ROOT) / "css"
sources = sorted(css_dir.glob("[0-9][0-9]-*.css"))
bundle = "/* Generated from numbered CSS sources by tools/stamp-version.py, in order. */\n"
bundle += "\n".join("/* css/" + source.name + " */\n" + source.read_text(encoding="utf-8").rstrip() + "\n" for source in sources)
(css_dir / "resort.bundle.css").write_text(bundle, encoding="utf-8")
path = os.path.join(ROOT, "index.html")
version = time.strftime("%Y%m%d%H%M%S")
with open(path, encoding="utf-8") as f:
    html = f.read()
html, n = re.subn(r'((?:href|src)="(?:css|js)/[^"?]+\.(?:css|js))(?:\?v=[^"]*)?"', r'\1?v=' + version + '"', html)
with open(path, "w", encoding="utf-8") as f:
    f.write(html)
print("Stamped %d files with version %s" % (n, version))
