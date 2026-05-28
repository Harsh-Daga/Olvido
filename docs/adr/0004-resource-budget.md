# ADR 0004: Resource budget and lightweight-first delivery

## Status

Accepted (2026-05-29)

## Context

Olvido runs on user-owned hardware alongside browsers, video calls, and productivity apps. Charter Part E chose Tauri (~60 MB idle target) and a Playwright sidecar. UI work added canvas particles and framer-motion. Without explicit budgets, features creep upward until the app feels like "another Electron monster."

Users include at-risk personas on older machines (charter N10). Trust requires **predictable** resource use, not peak benchmark wins.

## Decision

1. Add **N11** to charter non-negotiables: lightweight on user systems.
2. Maintain **`docs/resource-budget.md`** as the operational spec (soft/hard limits, patterns).
3. Maintain **`AGENTS.md`** as the LLM entry point; charter remains supreme law.
4. **Lazy-start** Playwright Chromium on first navigation, not sidecar `spawn`.
5. **Pause** decorative canvas when the document is hidden.
6. **LazyMotion** (`domAnimation` only) for framer-motion in the desktop UI.
7. Future features must include idle vs active resource analysis in PRs.

## Consequences

**Positive**

- Clear merge bar for agents and humans.
- Idle RAM/CPU stay low; Chromium cost only when user opts out.
- Documented verification checklist before release.

**Negative**

- Slightly colder first navigation (one-time Chromium launch latency).
- Agents must read AGENTS.md + resource-budget, not charter alone.

## Alternatives considered

| Alternative | Rejected because |
|-------------|------------------|
| Charter only (no AGENTS.md) | Too long; LLMs miss N11 and J0 details |
| No canvas / no motion | J0 product differentiation still required with guards |
| Persistent Chromium for speed | Violates idle budget; surprises users on RAM |
