# V6 — Prior art and failure modes

One paragraph per project: what it does, and which Olvido anti-pattern (AP1–AP5) it illustrates or avoids.

## Paid competitors (reference only — do not copy)

**DeleteMe (Abine)** — ~600 brokers, human-assisted automation, $129+/yr. Validates market size. Olvido avoids AP4 (not a legal service) and AP5 (never holds user data centrally).

**Incogni / Optery / Kanary / Privacy Bee / EasyOptOuts** — SaaS with accounts and recurring billing. Illustrates **AP1** if any telemetry or central identity store exists. Olvido: no accounts (N4), no hosted processing (N3).

**Onerep** — Used by Mozilla Monitor Plus; Krebs 2024 conflict-of-interest story. Canonical **AP1** + trust collapse. Olvido never operates brokers or a backend that sees identity.

## Open inputs (we ingest, not redistribute)

**Yael Grauer — Big Ass Data Broker Opt-Out List** — CC directory of ~600 brokers. Primary seed for broker IDs and URLs. We derive recipes from brokers’ own public opt-out pages, not by copying her prose.

**Michael Bazzell — IntelTechniques workbook** — Paid PDF, gold-standard manual flows. Reference for which brokers matter; **never redistribute** content.

**State data broker registries (CA, VT, TX, OR)** — Authoritative broker lists for US coverage prioritization.

## Open-source attempts

**kevinl95/Privotron** — Python + Playwright, pluggable broker configs, MIT. Closest architectural cousin. Risk: arbitrary Python per broker → unmaintainable (**AP2**). Olvido uses bounded YAML DSL + signed recipes.

**RhythrosaLabs/data-broker-optout** — Selenium + Flask dashboard, ~20 brokers, local SQLite. Good local-first intent; smaller corpus; Selenium heavier than Playwright sidecar pattern.

**puurpl/datapurge** — PWA, 700+ brokers via **email templates**, not browser automation. Strong on jurisdiction templates; weak on brokers that require web forms/CAPTCHA. Complementary; Olvido automates form-heavy US people-search sites.

**visible-cx/databroker_remover** — Next.js + **AWS SES** sends email to ~60 brokers. Violates Olvido **N3** (hosted sending sees user data on server). Useful only as broker contact list reference.

**AnalogJ/justvanish** — Go, registry of orgs, email automation. Email-first; not a Playwright recipe runtime.

**OWASP BLT-Vanish** (if revived) — Hybrid local app + Cloudflare Workers for metadata. Workers path risks **AP1** if user PII touches edge. Olvido keeps metadata fetch to static GitHub raw only.

## Historical OSS failure modes (generic)

| Pattern | Example behavior | Olvido countermeasure |
|---------|------------------|------------------------|
| Solo maintainer burnout | 18-month abandonware | CONTRIBUTING, recipe-lint, 90-min contributor path (S16) |
| JS-in-recipes | RCE via community PR | Declarative DSL + domain allowlist (N2) |
| “Anonymous analytics” | Trust death spiral | ADR 0002, no telemetry (N1) |
| Legal overclaim | DoNotPay UPL suits | Disclaimers, user is requester (AP4) |

## Conclusion

No serious open-source **desktop, local-first, declarative, signed-recipe** competitor exists at charter write time. Closest gaps to close: Privotron (automation) + datapurge (corpus size) without adopting their trust weaknesses.
