# V7 — Broker tiers (seed taxonomy)

**Status:** Draft. Expand while ingesting [Yael Grauer's list](https://github.com/yaelwrites/big-ass-data-broker-opt-out-list) and state registries.

## Tier definitions

| Tier | Meaning | Recipe priority |
|------|---------|-----------------|
| T1 | High-traffic people-search (Spokeo, WhitePages, BeenVerified, Radaris, FastPeopleSearch, TruePeopleSearch, Intelius, MyLife) | Week 4 charter set |
| T2 | Mid-traffic US people-search + background check consumer portals | v0.1 toward 30 recipes |
| T3 | Marketing data / credit-adjacent (Acxiom, Epsilon, LexisNexis consumer paths) | Post-launch |
| T4 | EU/UK people-search and processors | S4 proof recipe |
| T5 | Niche / low traffic / broken sites | Community |

## Classification dimensions

For each broker entry (spreadsheet or YAML index later):

| Field | Values |
|-------|--------|
| `jurisdiction` | US, EU, UK, IN, … |
| `opt_out_method` | web_form, email, postal, phone, fax, account_portal |
| `account_required` | Y / N |
| `fee_required` | Y / N (if Y, recipe fails per charter) |
| `bot_protection` | none, cloudflare, turnstile, datadome, perimeterx, akamai |
| `difficulty` | simple, medium, hostile |
| `re_emergence_cadence_days` | default 90 |

## T1 US seed (Week 4 targets)

| broker_id | bot_protection (expected) | difficulty |
|-----------|---------------------------|------------|
| spokeo | cloudflare / turnstile | medium |
| whitepages | cloudflare | medium |
| beenverified | cloudflare | medium |
| radaris | varies | medium |
| fastpeoplesearch | light | simple |
| truepeoplesearch | light | simple |
| usphonebook | light | simple |
| mylife | hostile | hostile |
| peoplefinders | medium | medium |
| intelius | cloudflare | medium |

## Next steps

1. Import Yael list CSV → `tools/broker-index` (future) with URL + notes.
2. Cross-walk CA/VT/TX/OR registries for legal entity names → `broker_aliases`.
3. V9 pilot fills `bot_protection` column with evidence.
