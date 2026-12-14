#!/bin/bash
# build-web.sh — erzeugt docs/ als statische Web-/PWA-Version (GitHub Pages)
set -euo pipefail
cd "$(dirname "$0")"

OUT="docs"
rm -rf "$OUT"
mkdir -p "$OUT/icons"

echo "→ App-Dateien kopieren"
cp index.html "$OUT/"
cp -R css js "$OUT/"
cp web-extras/manifest.webmanifest web-extras/sw.js "$OUT/"
touch "$OUT/.nojekyll"

echo "→ Icons erzeugen"
python3 macos/make-icon.py "$OUT/icons/icon-1024.png"
for size in 180 192 512; do
  /usr/bin/sips -z $size $size "$OUT/icons/icon-1024.png" --out "$OUT/icons/icon-${size}.png" >/dev/null
done

echo "→ Maskable Icon (Sicherheitsrand für iOS/Android)"
python3 - "$OUT/icons/icon-1024.png" "$OUT/icons/icon-maskable-512.png" <<'PY'
import sys
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
img = Image.open(src).convert("RGBA")
bg = Image.new("RGBA", (1024, 1024), (18, 20, 27, 255))          # #12141b
inner = img.resize((int(1024 * 0.72), int(1024 * 0.72)), Image.LANCZOS)
off = ((1024 - inner.width) // 2, (1024 - inner.height) // 2)
bg.paste(inner, off, inner)
bg.resize((512, 512), Image.LANCZOS).save(dst)
print("   geschrieben:", dst)
PY

echo "→ Größe prüfen"
du -sh "$OUT"
find "$OUT" -maxdepth 2 -type f | sort | sed 's/^/   /'
echo "✓ Web-Version fertig: $OUT/"
