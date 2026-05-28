# Olvido design system (implements CHARTER Part J0)

**Authority:** [CHARTER.md](../CHARTER.md) Part J0.

## Research workflow

Before each major UI milestone, browse [Land-book](https://land-book.com/) with filters **Dark**, **Animation**, **Technology**. Log takeaways in [design/references.md](./design/references.md).

## Tokens

Source of truth: `apps/desktop/src/styles/tokens.css`

## Typography

| Role | Family | Weight |
|------|--------|--------|
| Hero / display | Syne | 700–800 |
| UI body | DM Sans | 400–600 |
| Broker IDs, logs, evidence | IBM Plex Mono | 400–500 |

## Engineering

React implementation rules: [react-conventions.md](./react-conventions.md). Monorepo-wide standards: [engineering-standards.md](./engineering-standards.md).

## App icon

Decay orbit (broken phosphor ring + central void). Source: `apps/desktop/src-tauri/icons/icon-source.svg`. Regenerate: `./scripts/generate-icon.sh`. See [design/icon.md](./design/icon.md).

## Signature components (React)

| Component | Purpose |
|-----------|---------|
| `SciFiShell` | Page wrapper: grain, scanlines, vignette, parallax blobs, grid |
| `SignalField` | Canvas particle field + network lines; erasure pull to center |
| `OrbitalRings` | Hero focal rings (SVG, slow rotate) |
| `InstrumentChrome` | Corner HUD: vault sealed, egress none, UTC, parallax coords |
| `HudPanel` | Glass telemetry card with 3D tilt |
| `ShimmerText` | Hero accent line with phosphor sweep |
| `PrimaryButton` | Gradient CTA + hover scale |
| `useScrambleText` | Status decode effect while runs are active |
| `useParallaxVars` | Mouse-driven layer offset via CSS vars (max ~24px, no React state on move) |
| `useReducedMotion` | Gates all motion / canvas animation |
| `TelemetryPanel` | HUD telemetry card (status chip + live region) |
| `ErrorBoundary` | Catches render errors at app root |

### Composition rules

1. **Shell first** — wrap every full screen in `SciFiShell`.
2. **Chrome always** — `InstrumentChrome` on mission screens (splash, run, settings).
3. **One shimmer** — at most one `ShimmerText` block per viewport.
4. **Running state** — beam progress in panel + scramble text + pulse status chip.
5. **Stealth** — `data-theme="stealth"` disables FX (see `theme-stealth.css`).

## Motion

- Library: `framer-motion` via **`LazyMotion` + `domAnimation`** only (`MotionProvider.tsx`) — do not import full `motion` feature set.
- CSS loops: shimmer, CTA breathe, indeterminate beam
- All loops disabled under `prefers-reduced-motion`
- `SignalField` canvas pauses when `document.visibilityState !== 'visible'` (N11)

## Performance (N11)

See [resource-budget.md](./resource-budget.md). UI work must not break idle budgets.

## Screen recipes (v1)

### Splash / idle (current)

```
SciFiShell
  SignalField + OrbitalRings + InstrumentChrome
  Hero (Syne + ShimmerText)
  HudPanel (standby telemetry)
  PrimaryButton + CTA ring when idle
```

### Active run (Week 4 target)

Same shell + split pane; broker list rows use mono + beam; browser well with scanline overlay on thumbnail.

## Stealth override

`apps/desktop/src/styles/theme-stealth.css` — neutral grays, hide `.olvido-parallax-layer`, `SignalField`, grain.

## PR checklist

See CHARTER J0. Attach screenshot + land-book reference line from `design/references.md`.
