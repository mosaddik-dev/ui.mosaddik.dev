#!/usr/bin/env python3
"""Build the downloadable copies of the kit.

Run before every deploy:  python3 scripts/build.py

Reads the version from package.json and writes
  download/mosaddik-ui-<version>.zip   (that release, never changes)
  download/mosaddik-ui.zip             (always the newest release)
Each zip holds one folder, mosaddik-ui/, with the v1 files flat inside, so a
project can drop it into public/ or static/ and link mosaddik.css from there.
"""
import json
import pathlib
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = ["mosaddik.css", "fonts.css", "tokens.css", "base.css", "components.css", "ui.js"]

version = json.loads((ROOT / "package.json").read_text())["version"]

readme = f"""# mosaddik ui {version}

Your own copy of the kit. It keeps working even if ui.mosaddik.dev is down.

Put this folder where your site serves static files (public/, static/ or the
web root), then add to the <head> of every page:

  <script>document.documentElement.classList.add("m-js");try{{const t=localStorage.getItem("m-theme");if(t)document.documentElement.dataset.theme=t}}catch{{}}</script>
  <link rel="stylesheet" href="/mosaddik-ui/mosaddik.css">
  <script src="/mosaddik-ui/ui.js" defer></script>

Don't edit these files. To update, download the newest zip and replace the folder:
  https://mosaddik.dev/tools/ui/download/mosaddik-ui.zip

fonts.css loads the three fonts from Google Fonts. For no outside requests at
all, host the fonts yourself, link tokens.css, base.css and components.css in
that order instead of mosaddik.css, and set --m-font, --m-font-bn and
--m-font-mono on :root.

How to use every component: https://mosaddik.dev/tools/ui/agent.md
What changed: https://mosaddik.dev/tools/ui/releases
"""

out = ROOT / "download"
out.mkdir(exist_ok=True)
for name in (f"mosaddik-ui-{version}.zip", "mosaddik-ui.zip"):
    with zipfile.ZipFile(out / name, "w", zipfile.ZIP_DEFLATED) as z:
        for f in FILES:
            z.write(ROOT / "v1" / f, f"mosaddik-ui/{f}")
        z.writestr("mosaddik-ui/README.md", readme)
        z.writestr("mosaddik-ui/VERSION", version + "\n")
    print(f"wrote download/{name}")
