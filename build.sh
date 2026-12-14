#!/bin/bash
# build.sh — baut "Counterpointer.app" und legt sie in ~/Downloads ab
set -euo pipefail
cd "$(dirname "$0")"

APP_NAME="Counterpointer"
BUILD="build"
BUNDLE="$BUILD/$APP_NAME.app"
TARGET="${TARGET_DIR:-$HOME/Downloads}"
DST="$TARGET/$APP_NAME.app"

rm -rf "$BUILD"
mkdir -p "$BUNDLE/Contents/MacOS" "$BUNDLE/Contents/Resources"

echo "→ Icon erzeugen"
python3 macos/make-icon.py
ICONSET="$BUILD/icon.iconset"
mkdir -p "$ICONSET"
for size in 16 32 64 128 256 512 1024; do
  /usr/bin/sips -z $size $size "$BUILD/icon-1024.png" --out "$ICONSET/icon_${size}x${size}.png" >/dev/null
  if [ $size -ge 32 ]; then
    mkdir -p "$ICONSET"
    half=$((size / 2))
    /usr/bin/sips -z $size $size "$BUILD/icon-1024.png" --out "$ICONSET/icon_${half}x${half}@2x.png" >/dev/null
  fi
done
/usr/bin/iconutil -c icns "$ICONSET" -o "$BUNDLE/Contents/Resources/AppIcon.icns"

echo "→ Swift-App kompilieren"
/usr/bin/swiftc -O -target arm64-apple-macosx13.0 \
  -framework Cocoa -framework WebKit \
  macos/main.swift -o "$BUNDLE/Contents/MacOS/$APP_NAME"

echo "→ Web-Ressourcen kopieren"
cp -R index.html css js "$BUNDLE/Contents/Resources/"

cat > "$BUNDLE/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>Counterpointer</string>
  <key>CFBundleDisplayName</key><string>Counterpointer</string>
  <key>CFBundleIdentifier</key><string>de.mirco.counterpointer.clone</string>
  <key>CFBundleVersion</key><string>1.0</string>
  <key>CFBundleShortVersionString</key><string>1.0</string>
  <key>CFBundleExecutable</key><string>Counterpointer</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleIconFile</key><string>AppIcon</string>
  <key>LSMinimumSystemVersion</key><string>13.0</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSPrincipalClass</key><string>NSApplication</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.music</string>
</dict>
</plist>
PLIST

printf 'APPL????' > "$BUNDLE/Contents/PkgInfo"
# Keine Code-Signatur: lokal gebaute, unquarantänisierte Apps starten problemlos,
# und eine veraltete Signatur nach Updates würde macOS sogar ablehnen.
rm -rf "$BUNDLE/Contents/_CodeSignature"

# ---------------------------------------------------------------------------
# Installation nach ~/Downloads
# macOS schützt bereits gestartete App-Bundles (TCC "App Management"):
# Löschen/Überschreiben aus dem Terminal ist dann gesperrt — der Finder darf es.
# ---------------------------------------------------------------------------
mkdir -p "$TARGET"

if [ -e "$DST" ]; then
  echo "→ Alte Installation in den Papierkorb legen"
  /usr/bin/osascript -e "tell application \"Finder\" to delete POSIX file \"$DST\"" >/dev/null 2>&1 || true
  sleep 0.5
fi

if [ -e "$DST" ]; then
  echo "! Konnte die alte App nicht ersetzen — bitte '$APP_NAME.app' im Finder löschen und erneut bauen."
  exit 1
fi

cp -R "$BUNDLE" "$DST"
xattr -dr com.apple.quarantine "$DST" 2>/dev/null || true

echo "✓ Fertig: $DST"
