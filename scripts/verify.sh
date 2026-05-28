#!/usr/bin/env bash
# Run all local quality gates (same checks as CI). Exit non-zero on first failure.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

export RUSTFLAGS="${RUSTFLAGS:--Dwarnings}"

echo "════════════════════════════════════════"
echo " Olvido verify — Rust workspace"
echo "════════════════════════════════════════"

echo "→ cargo fmt --check"
cargo fmt --all -- --check

echo "→ cargo clippy"
cargo clippy --workspace --all-targets -- -D warnings

echo "→ cargo test"
cargo test --workspace

echo ""
echo "════════════════════════════════════════"
echo " Olvido verify — browser sidecar"
echo "════════════════════════════════════════"

cd "$ROOT/sidecars/browser"
if [[ ! -d node_modules ]]; then
  npm install
fi
npm run build
npm test

echo ""
echo "════════════════════════════════════════"
echo " Olvido verify — desktop UI"
echo "════════════════════════════════════════"

cd "$ROOT/apps/desktop"
if [[ ! -d node_modules ]]; then
  npm install
fi
npm run lint

echo ""
echo "✓ All verify checks passed."
