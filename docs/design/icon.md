# Olvido app icon

**Mark:** Decay orbit — an incomplete phosphor ring collapsing into a central void. Original to Olvido; not a crystal/gem clone.

**Quality bar:** Premium desktop-app discipline (depth, restraint, reads at 16px) — same *class* of craft as top native icons, distinct silhouette.

| Element | Meaning |
|---------|---------|
| Broken ring | Your trace in the broker field — an “O” / orbit without closing |
| Dissolving particles | Signal **decay** at the gap (data leaving the network) |
| Central void | Erasure / forgetting (*olvido*) |
| Teal–cyan arc | J0 phosphor instrument palette |
| Faint inner ring | Vault telemetry boundary |
| Micro ticks | Instrument HUD (mission control, not consumer app) |

## Source files

| File | Role |
|------|------|
| `apps/desktop/src-tauri/icons/icon-source.svg` | Master vector (edit here) |
| `apps/desktop/src-tauri/icons/icon-1024.png` | Raster master for `tauri icon` |

## Regenerate all sizes

```bash
chmod +x scripts/generate-icon.sh
./scripts/generate-icon.sh
```

Then rebuild: `cd apps/desktop && npm run tauri build`.
