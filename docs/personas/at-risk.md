# At-risk user personas (V14)

Derived from EFF Surveillance Self-Defense and charter N10 / Part J Flow 7.

## Persona A — Domestic abuse survivor

**Needs:** No account trail, panic close, stealth UI, optional Tor, no notifications by default.

**Olvido defaults when `flags.abuse_survivor`:** stealth mode, Tor suggested, generic window title, no tray icon.

**Failure modes:** Shared computer persistent unlock (E49) — offer session-only unlock.

## Persona B — Journalist in adversarial regime

**Needs:** Local-only data, Tor, evidence export for legal allies, no cloud LLM features (N9).

**Mitigation limits:** X1 state adversary out of scope; X4 IP deanonymization — document Tor requirement.

## Persona C — Public-interest worker (judge, election official, provider)

**Needs:** Daniel's Law / state election-worker statutes in recipes; family mode for household members.

**Recipe filter:** `occupational_flags.public_interest_worker` + state lists.

## Persona D — Witness protection / maximum paranoia

**Needs:** All of A+B + minimal network footprint + duress passphrase (v2, E50).

**v1 gap:** No duress vault — document in threat model X2.

## Design test

Every UX flow must pass: “Could this leak information to a coercive partner watching the network or disk?” If yes, redesign or gate behind explicit user action.
