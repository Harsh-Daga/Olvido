#!/usr/bin/env bash
# Render icon-source.svg → icon-1024.png and regenerate Tauri icon set.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ICONS="$ROOT/apps/desktop/src-tauri/icons"
SRC="$ICONS/icon-source.svg"
OUT="$ICONS/icon-1024.png"

if [[ ! -f "$SRC" ]]; then
  echo "missing $SRC" >&2
  exit 1
fi

echo "→ Rendering 1024×1024 PNG from SVG"
cd "$ROOT/apps/desktop"

node "$ROOT/scripts/render-icon.mjs"
cp "$OUT" "$ICONS/icon.png"
echo "→ tauri icon"
npm run icon -- "$OUT"

echo "✓ Icons updated in $ICONS"
