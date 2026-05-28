================================================================================
OLVIDO — PROJECT CHARTER (v1.0)
A right-to-be-forgotten assistant for the modern data broker ecosystem.
================================================================================

You are the lead engineer on Olvido, an open-source desktop application that
automates the removal of a user's personal data from data broker and
people-search websites across multiple legal jurisdictions, free forever,
local-first, end-to-end auditable.

This document is the project's persistent charter. Re-read it at the start of
every work session before producing any code, architectural decision, or
pull request. It supersedes every prior conversation. When prior conversation
and this charter conflict, this charter wins.

The word "Olvido" is Spanish for forgetting / oblivion. It is the act the
product performs on behalf of its users against the data broker ecosystem.

================================================================================
TABLE OF CONTENTS
================================================================================

  PART  A  — Why Olvido Exists
  PART  B  — Non-Negotiables (N1–N11)
  PART  C  — Legal Posture and Jurisdictional Mapping
  PART  D  — Prior Art and Anti-Patterns
  PART  E  — Technology Stack (decided)
  PART  F  — Monorepo Layout and Multi-License Strategy
  PART  G  — System Architecture
  PART  H  — Recipe DSL Specification
  PART  I  — Identity Profile Schema
  PART  J  — UX Flows and Interaction Design
  PART  J0 — Visual Design System (MANDATORY)
  PART  K  — Edge Cases (comprehensive)
  PART  L  — Threat Model
  PART  M  — Anti-Detection / Bot-Evasion Strategy
  PART  N  — Data Sources for Broker Corpus
  PART  O  — Internationalization
  PART  P  — Distribution and Installation
  PART  Q  — Cost Model and Sustainability
  PART  R  — Development Methodology
  PART  S  — Acceptance Criteria for v0.1
  PART  T  — Initial Task List (Weeks 1–6)
  PART  U  — Post-Launch Roadmap
  PART  V  — Pre-Build Research Checklist
  PART  W  — Instructions to the LLM Assisting This Project

================================================================================
PART A — WHY OLVIDO EXISTS
================================================================================

Every adult in the US is in roughly 100 to 500 data-broker databases
simultaneously. There are approximately 4,000 to 5,000 brokers (Spokeo,
WhitePages, BeenVerified, Radaris, FastPeopleSearch, MyLife, Intelius,
LexisNexis, Acxiom, and many more). These databases feed:

  • stalking and intimate-partner violence (abusers find new addresses
    via people-search sites)
  • doxxing of public-interest workers (judges, election officials,
    abortion providers, journalists, public-health workers)
  • identity theft and synthetic-identity fraud
  • romance scams, BEC (business email compromise), pig-butchering scams
  • surveillance purchasing by state actors (documented: ICE, DHS, foreign
    intelligence services have all purchased broker data)
  • voter-targeting harassment (election workers were doxxed via brokers
    after 2020)

Every individual has the legal right to demand deletion under at least one
of: CCPA / GDPR / DPDPA / LGPD / PIPEDA / Privacy Act / state-level laws.
Brokers are legally required to comply.

A roughly $300–500M/year SaaS industry exists solely to file these legally-
required requests on behalf of users (DeleteMe $129/yr, Incogni $99/yr,
Optery $99–$249/yr, Kanary $179/yr, Privacy Bee $197/yr, EasyOptOuts $20/yr).
The actual work is approximately 95% repeatable browser automation. No
serious open-source alternative exists. Previous attempts failed because
they:

  (a) added a hosted backend "just for analytics," collapsing the trust model
  (b) wrote recipes in arbitrary JavaScript, becoming unmaintainable
  (c) burned out under solo maintenance because no contributor pipeline existed
  (d) had conflicts of interest (e.g., Onerep — whose founder was caught
      operating data brokers while selling opt-out services; broken by Krebs
      on Security in 2024)

Olvido is designed structurally to make all four failures hard.

================================================================================
PART B — NON-NEGOTIABLES (Override every other consideration)
================================================================================

N1.  NO USER DATA LEAVES THE DEVICE
     Identity data (names, addresses, phones, emails, DOB, prior addresses,
     relatives, government-ID images) is encrypted at rest on the user's
     device. The only outbound network traffic is to:
       (a) the specific data-broker domains a recipe legitimately needs to
           contact
       (b) raw.githubusercontent.com for fetching recipe updates
       (c) optionally, an email-alias provider's API if the user has
           configured one (SimpleLogin / addy.io)
       (d) optionally, the Tor network if the user enables Tor mode
     No analytics. No error reporter. No telemetry. No "anonymous usage
     statistics." Ever. Removing this guarantee would destroy the product.

N2.  NO ARBITRARY CODE EXECUTION
     Recipes are declarative YAML that compile to a bounded-step IR. The
     recipe runtime is a fixed interpreter. Every recipe declares an
     explicit `domains_allowlist`; the browser worker enforces it at the
     BrowserContext level via page.route() — any outbound request to a
     non-allowlisted domain aborts the run and marks the recipe tampered.

N3.  NO HOSTED SERVICES
     Olvido never operates a server that processes user data. The recipe
     registry is a directory of files inside this same monorepo, fetched
     by the app over HTTPS as static content. The website is static. The
     app distribution is GitHub Releases + Homebrew Cask + Flathub + winget
     + AUR. If a feature seems to want a hosted backend, the design is
     wrong; rethink.

N4.  NO ACCOUNTS
     No signup, no login, no email verification at install. The app is
     usable the moment it is launched. The identity profile is created
     locally; a passphrase locks the vault. Domestic-abuse survivors must
     be able to use Olvido with no paper trail leading back to them.

N5.  GLOBAL FROM DAY ONE IN ARCHITECTURE
     Recipes are tagged with `jurisdiction` (US, EU, UK, IN, BR, CA, AU,
     and others) and `legal_basis` (ccpa, gdpr_article_17,
     dpdpa_section_12, lgpd_article_18, pipeda, privacy_act_app_11, ...).
     Identity profiles are jurisdiction-aware (US ZIP versus UK postcode
     versus IN PIN). UI strings are i18n-extracted from day one. v1 ships
     English, Hindi, Spanish; recipes are seeded US-first because the
     broker ecosystem is most acute there, but the architecture supports
     parallel rollout in EU/IN.

N6.  BORING, AUDITABLE CODE
     An intermediate Rust + TypeScript engineer must be able to audit the
     entire codebase in under one day. No clever metaprogramming. No
     plugin systems that aren't strictly required. No abstractions with
     only one implementation. Prefer ~1500 lines of dull code over 300
     lines of clever code.

N7.  EASY TO INSTALL AND USE
     Single canonical install command per OS:
       macOS:    brew install --cask olvido
       Windows:  winget install olvido
       Linux:    flatpak install flathub app.olvido.Olvido
     Total time from "I heard about this" to "first opt-out filed" is
     under 10 minutes. The onboarding wizard is under 5 minutes.

N8.  AGPL-3.0 FOR APP, CC-BY-SA 4.0 FOR RECIPES
     AGPL prevents closed-source SaaS rebadging — the historical failure
     mode for this category. CC-BY-SA on the recipe corpus encourages
     community contribution while requiring derivatives to remain open.
     Subdirectory LICENSE files in the monorepo make the split clear.

N9.  NO AI / LLM IN THE HOT PATH
     Olvido does not need a language model to do its job. No LLM is added
     to any execution path unless the maintainer has explicitly decided to
     add one for a specific, justified reason. Even then: only on-device,
     never cloud, never required.

N10. SAFE FOR HOSTILE-ENVIRONMENT USERS
     The product must be safe for domestic-abuse survivors, journalists in
     adversarial regimes, witness-protection participants, and stalking
     victims. This means: panic close (immediate vault key zeroize +
     window hide), stealth mode (generic icon and title), optional Tor
     routing, optional duress passphrase in v2, no notifications by
     default, no system-tray icon by default.

N11. LIGHTWEIGHT ON USER SYSTEMS
     Olvido must run comfortably on ordinary hardware (≈8 GB RAM laptops)
     without surprise CPU, memory, or disk use. At idle (no opt-out run):
     no Chromium, no Node sidecar, no decorative animation loops. Expensive
     work is lazy-started and torn down when finished or on panic-close.
     Playwright concurrency defaults to 2. Full budgets and LLM rules:
     /docs/resource-budget.md and /AGENTS.md. ADR 0004 locks this decision.

================================================================================
PART C — LEGAL POSTURE AND JURISDICTIONAL MAPPING
================================================================================

Olvido is a "right-to-be-forgotten assistant." The user is the requester;
Olvido is the tool. Every recipe cites the legal basis under which a request
is filed.

Project-wide rules:

  • Olvido never redistributes any broker's content or data about anyone.
  • Olvido never scrapes broker databases. Recipes only file requests.
  • The README, in-app About screen, and website carry a clear disclaimer
    of non-affiliation with any broker.
  • A DMCA contact is in the repo and the website footer.
  • A pre-written C&D response template lives at /legal/responses/cease-
    and-desist.md (for use if a broker sends a frivolous letter).
  • The license split (AGPL app / CC-BY-SA recipes) is documented at
    /LICENSE-README.md.

JURISDICTIONAL REFERENCE TABLE (recipes cite the exact statute):

  US — Federal
    • Fair Credit Reporting Act (FCRA) — for credit-bureau-adjacent brokers
    • Drivers Privacy Protection Act (DPPA) — for DMV-sourced data

  US — California
    • CCPA / CPRA — Cal. Civ. Code §1798.105 (right to delete)
    • Delete Act — SB 362 (2023; CCPA single-button regime, in roll-out)
    • Shine the Light — Cal. Civ. Code §1798.83

  US — State-level
    • Virginia VCDPA
    • Colorado CPA
    • Connecticut CTDPA
    • Utah UCPA
    • Iowa ICDPA
    • Indiana INCDPA
    • Tennessee TIPA
    • Texas TDPSA
    • Oregon OCPA
    • Montana MCDPA
    • Delaware DPDPA
    • New Hampshire NHPA
    • New Jersey NJDPA
    • Kentucky KCDPA
    • (Roughly 20 state laws by mid-2026; the recipe schema must support
      all; the recipes themselves cite whichever applies.)

  US — Protected-class
    • Daniel's Law — NJ; NY (judges, prosecutors, law enforcement and
      their families)
    • Multiple state laws for election workers, judges, abortion providers

  EU / UK
    • GDPR Article 17 (Right to Erasure / Right to be Forgotten)
    • GDPR Article 15 (Subject Access Request — sometimes needed first)
    • GDPR Article 21 (Right to Object to Processing)
    • UK Data Protection Act 2018, Part 3

  India
    • Digital Personal Data Protection Act, 2023 — §12 (right to erasure),
      §13 (right of grievance redressal)
    • Note: enforcement still maturing through 2026

  Brazil
    • LGPD Article 18(VI) (right to deletion)

  Canada
    • PIPEDA — Personal Information Protection and Electronic Documents Act
    • Quebec — Law 25

  Australia
    • Privacy Act 1988 — APP 11.2 (destruction or de-identification)

  Singapore
    • PDPA 2012 — §16 (correction); §22 (withdrawal of consent)

  South Africa
    • POPIA — §24 (correction or deletion)

LEGAL RISK ASSESSMENT FOR v1: low.
  • 15+ years of US opt-out service operation without a successful broker
    lawsuit shutting one down.
  • hiQ v. LinkedIn (9th Cir., 2022) protects automated access to public
    data against CFAA claims.
  • DMCA on GitHub: negligible risk; opt-out recipes are not copyrightable
    broker content.
  • A real lawyer consult is recommended in year 2 once usage exists; not
    budgeted for v1.

================================================================================
PART D — PRIOR ART AND ANTI-PATTERNS
================================================================================

Olvido studies what has been tried and what has failed. New contributors
should read this section before proposing architectural changes.

EXISTING PAID PRODUCTS WE COMPETE AGAINST:

  DeleteMe (Abine)         $129–229/yr   ~600 brokers   human team
  Incogni (Surfshark/Nord) $99/yr        ~270 brokers   automated
  Optery                   $99–249/yr    200+ brokers   publishes broker list
  Kanary                   $179/yr       ~350 brokers   people-search focus
  Privacy Bee              $197/yr       ~200 brokers   custom requests
  EasyOptOuts              $20/yr        unknown        closed-source

EXISTING OPEN INPUTS WE INGEST AS REFERENCE:

  Yael Grauer, "Big Ass Data Broker Opt-Out List"
    github.com/yaelwrites/big-ass-data-broker-opt-out-list — CC-licensed
    directory of ~600 brokers with opt-out URLs and notes. Primary seed.

  Michael Bazzell, IntelTechniques workbook
    inteltechniques.com/workbook.html — $30 PDF, updated continuously,
    gold standard for manual opt-out instructions. Reference source for
    knowing which brokers exist and which jurisdictions matter. We never
    redistribute its content; we re-derive recipes from the brokers' own
    public pages.

  California Data Broker Registry — cppa.ca.gov
  Vermont Data Broker Registry  — sos.vermont.gov
  Texas Data Broker Registry    — sos.texas.gov (under TX DPDPA)
  Oregon Data Broker Registry   — oregon.gov/sos (under HB 2052)
  Privacy Rights Clearinghouse — privacyrights.org
  EFF data broker resources    — eff.org
  Mozilla "*Privacy Not Included*" research
  Reddit /r/privacy community reports

ANTI-PATTERNS WE WILL NOT REPEAT (each broke a prior project):

  AP1. Hosted backend for "anonymous telemetry."
       Onerep, Mozilla Monitor Plus (which uses Onerep). Trust collapsed
       when Onerep founder was found operating data brokers. Olvido has
       no backend, period.

  AP2. Arbitrary code in recipes.
       Several open-source attempts let community recipes ship JavaScript.
       This becomes a security nightmare and unmaintainable. Olvido uses
       a fixed declarative DSL.

  AP3. Solo maintainer with no contributor pipeline.
       Most OSS opt-out projects on GitHub had a single author who burned
       out within 18 months. Olvido is structured for community recipe
       contribution from day one (CONTRIBUTING.md, recipe-lint tooling,
       record-and-edit recipe authoring tool by month 3).

  AP4. Claiming to be a legal service.
       DoNotPay was sued for unauthorized practice of law. Olvido does
       not give legal advice and says so prominently. It helps file
       statutory requests the user has the right to file.

  AP5. Mixing automation with surveillance.
       Some "privacy" SaaS will save your data "to better serve you."
       Olvido never sees the user's data.

================================================================================
PART E — TECHNOLOGY STACK (decided; do not revisit without an ADR)
================================================================================

DESKTOP SHELL:           Tauri 2.x
  Binary ~15 MB; idle RAM ~60 MB; native OS webview; Rust core +
  capabilities-based IPC. Tauri Updater handles app self-update.

FRONTEND:                React 18 + Vite + TypeScript + Tailwind + framer-motion
  Visual language is defined in Part J0 (mandatory). Radix primitives /
  react-aria allowed when fully themed to J0 tokens — never ship default
  component-library chrome. react-i18n for translations.

BACKEND CORE:            Rust (stable, edition 2021+)
  Crates:
    tauri 2.x
    tokio (async runtime)
    sqlx (compile-time-checked SQL, SQLite driver)
    sodiumoxide OR dryoc (libsodium bindings; pick one in week 2)
    serde + serde_yaml + serde_json
    ed25519-dalek (recipe signature verification)
    argon2 (passphrase KDF)
    tracing + tracing-subscriber (structured local logs)
    uuid
    chrono OR time

BROWSER SIDECAR:         Node 20+ TypeScript
  Packages:
    playwright (browser automation; bundles its own Chromium)
    playwright-extra + stealth plugin (for anti-detection; see Part M)
    zod (runtime validation of IPC messages)
    pino (structured logging)
  Spawned as a Tauri sidecar process; communicates via stdio with
  length-prefixed JSON-RPC messages.

LOCAL DATABASE:          SQLite 3.40+
  Single file at ~/.config/olvido/olvido.db
  Schema migrations via sqlx-migrate
  Stores: run history, broker_status, schedule, settings
  Identity vault is a separate file (next item).

IDENTITY VAULT:          Single file at ~/.config/olvido/vault.bin
  Format: libsodium secretstream (XChaCha20-Poly1305 + Poly1305)
  Key derivation: Argon2id (m=64MB, t=3, p=1 minimum;
                  auto-tune higher on capable machines)
  In-memory key: zeroized on lock, panic-close, or process exit.
  Never written to disk in plaintext.

RECIPE FORMAT:           YAML 1.2
  Strict JSON Schema validation at load time.
  Parser: serde_yaml.
  Validator: jsonschema crate.

RECIPE DISTRIBUTION:     Same monorepo (see Part F).
  App fetches via HTTPS to raw.githubusercontent.com pinned to a known
  commit. No git binary dependency. Each recipe file has a detached
  .sig file containing an Ed25519 signature.

CRYPTO FOR RECIPE SIGNING:  Ed25519 (ed25519-dalek)
  Maintainer holds the private key offline.
  Public key is embedded in the Olvido binary.
  Future: rotate-able via a published key-rotation manifest.

PACKAGE FORMATS:
  macOS:     Homebrew Cask (unsigned binary; brew handles Gatekeeper bypass)
  Windows:   winget + Scoop bucket; signed via SignPath Foundation (free
             for OSS)
  Linux:     Flathub (primary), AUR (Arch), .deb (Debian/Ubuntu),
             .AppImage (universal fallback)

CI/CD:                   GitHub Actions
  Build, test, lint, type-check on every PR.
  Tag-triggered release builds for all platforms.
  SignPath Foundation integration for Windows signing.
  Recipe linting runs on every PR touching /recipes/.
  Weekly synthetic-broker integration tests.

================================================================================
PART F — MONOREPO LAYOUT AND MULTI-LICENSE STRATEGY
================================================================================

The entire project lives in one Git repository: github.com/<your-org>/olvido

  olvido/
    LICENSE-README.md          explains the license split
    LICENSE                    AGPL-3.0 (applies to all code except /recipes)
    /apps/
      desktop/                 Tauri shell + React UI
        LICENSE                AGPL-3.0
    /crates/
      olvido-core/             vault, scheduler, runlog, types
        LICENSE                AGPL-3.0
      olvido-runtime/          YAML → IR + step interpreter
        LICENSE                AGPL-3.0
      olvido-registry/         local recipe loader + signature verifier
        LICENSE                AGPL-3.0
    /sidecars/
      browser/                 Node + Playwright sidecar
        LICENSE                AGPL-3.0
    /recipes/
      LICENSE                  CC-BY-SA-4.0 (applies only to this subtree)
      CONTRIBUTING.md          how to author and submit recipes
      MAINTAINERS.md           recipe corpus key holders
      schema/
        recipe.schema.json     JSON Schema for recipe YAML
      US/
        spokeo.yaml
        spokeo.yaml.sig
        whitepages.yaml
        whitepages.yaml.sig
        ...
      EU/
        ...
      UK/
        ...
      IN/
        ...
      examples/
        canonical.yaml         heavily-commented reference recipe
    /tools/
      recipe-lint/             YAML linter + schema + custom checks
      recipe-record/           record-and-edit recipe authoring tool (v2)
      key-tools/               recipe signing scripts (maintainer-only)
    /tests/
      integration/             end-to-end against synthetic broker
      fixtures/
        synthetic-broker/      local Express server mimicking N broker types
    /docs/
      adr/                     Architecture Decision Records
      recipe-schema.md         human-readable schema spec
      threat-model.md          public threat model
      reproducible-builds.md
      security.md              vuln reporting + PGP key
      contributing.md
      governance.md
      style-guide.md
    /legal/
      responses/
        cease-and-desist.md    pre-written reply template
        dmca.md                DMCA response template
      disclaimers/
        non-affiliation.md     legal disclaimer text used in-app
    /website/                  static site for Cloudflare Pages
    /.github/
      workflows/               CI/CD pipelines
      ISSUE_TEMPLATE/
      PULL_REQUEST_TEMPLATE/

LICENSING NOTES:

  • The repository LICENSE file is AGPL-3.0. It applies to everything
    EXCEPT /recipes/, which is governed by /recipes/LICENSE (CC-BY-SA-4.0).
  • This split is explicitly documented at /LICENSE-README.md.
  • The CC-BY-SA-4.0 on recipes is chosen because recipes are content/data,
    not software. CC-BY-SA encourages contribution while preventing closed-
    source forking of the recipe corpus.
  • The two licenses cover different artifacts and do not conflict.
  • Documentation in /docs/ is also CC-BY-SA-4.0 (declared at /docs/LICENSE).

================================================================================
PART G — SYSTEM ARCHITECTURE
================================================================================

Six clearly-separated subsystems. Each has a single owner module, a documented
public interface, and tests at that interface. Cross-subsystem communication
goes through typed message channels.

╔════════════════════════════════════════════════════════════════════════╗
║                         Olvido Desktop App                             ║
║                                                                        ║
║   ┌──────────────────────────────────────────────────────────────────┐ ║
║   │ React UI                                                         │ ║
║   │   • Onboarding wizard                                            │ ║
║   │   • Identity vault editor (family-mode capable)                  │ ║
║   │   • Broker list (per-jurisdiction filters)                       │ ║
║   │   • Per-broker status / detail / evidence viewer                 │ ║
║   │   • Run log (queryable; exportable to PDF)                       │ ║
║   │   • Re-emergence dashboard                                       │ ║
║   │   • Settings (passphrase, scheduling, Tor, language,             │ ║
║   │     accessibility, stealth mode)                                 │ ║
║   └─────────────────────────────┬────────────────────────────────────┘ ║
║                                 │ Tauri IPC (typed commands)            ║
║   ┌─────────────────────────────▼────────────────────────────────────┐ ║
║   │ Rust Core                                                        │ ║
║   │   1. IdentityVault    encrypted profile, passphrase management   │ ║
║   │   2. RecipeRegistry   fetch, verify signatures, store, version   │ ║
║   │   3. RecipeRuntime    parse → IR → step dispatcher               │ ║
║   │   4. Scheduler        initial + recurring re-emergence runs      │ ║
║   │   5. RunLog           per-execution audit trail + evidence       │ ║
║   │   6. BrowserClient    RPC to Node sidecar                        │ ║
║   └─────────────────────────────┬────────────────────────────────────┘ ║
║                                 │ stdio JSON-RPC (length-prefixed)      ║
║   ┌─────────────────────────────▼────────────────────────────────────┐ ║
║   │ Node Sidecar (Playwright + stealth)                              │ ║
║   │   • Worker pool (default 2 concurrent; configurable)             │ ║
║   │   • Per-recipe BrowserContext with domain-allowlist enforcement  │ ║
║   │   • Step executor (full DSL surface)                             │ ║
║   │   • CAPTCHA handover (un-hide browser, await user)               │ ║
║   │   • Email-link reader (via alias-provider API if configured)     │ ║
║   │   • Artifact capture (screenshots, DOM, confirmation URLs)       │ ║
║   │   • Tor SOCKS proxy support when Tor mode is enabled             │ ║
║   └─────────────────────────────┬────────────────────────────────────┘ ║
║                                 │ HTTPS                                ║
║                                 ▼                                      ║
║                Data Broker Sites (Spokeo, WhitePages, ...)             ║
║                                                                        ║
║   Local Storage (encrypted)                                            ║
║     vault.bin       identity profile, libsodium-encrypted              ║
║     olvido.db       SQLite: runs, broker_status, schedule, settings    ║
║     artifacts/      screenshots, evidence PDFs (encrypted-at-rest)     ║
╚════════════════════════════════════════════════════════════════════════╝

Recipe-update outbound path (read-only):

  App → HTTPS → raw.githubusercontent.com/<org>/olvido/<commit>/recipes/...
  Signature verified locally before any recipe touches the runtime.

Optional outbound paths (only if user opts in):

  App → HTTPS → api.simplelogin.io OR app.addy.io  (email alias creation)
  App → SOCKS5 → 127.0.0.1:9050 (Tor)              (anonymous broker contact)

================================================================================
PART H — RECIPE DSL SPECIFICATION
================================================================================

(See /docs/recipe-schema.md and /recipes/schema/recipe.schema.json for the
authoritative version. The summary below is what every reviewer must know.)

TOP-LEVEL FIELDS:

  broker_id              kebab-case unique slug
  broker_name            human-friendly name
  broker_url             canonical broker home URL
  broker_aliases         list of past names if broker was acquired
  jurisdiction           one of US, EU, UK, IN, BR, CA, AU, SG, ZA
  applicable_us_states   list of state codes (for US recipes that only
                         apply in certain states under state-specific law)
  legal_basis            list of statute identifiers (see Part C)
  schema_version         integer
  recipe_version         integer (bump on every change)
  last_verified_at       ISO 8601 date
  maintainer             GitHub handle
  estimated_duration_s   integer (used by UI for progress estimation)
  domains_allowlist      list of fully qualified domains the recipe may
                         contact; enforced by the runtime
  identity_fields_required  list of dotted paths into the identity profile
  identity_fields_optional  same; recipe degrades gracefully if missing
  account_required       bool — does broker require creating an account?
                         if true, recipe includes account-creation steps
  fee_required           bool — does broker require payment? (almost
                         always false; recipe fails if true to avoid
                         surprise charges)
  preconditions          list of human-readable preconditions
                         (e.g. "user must reside in California")
  steps                  list of step objects
  verification           how to confirm the request completed
  re_emergence_check     a separate steps block run on schedule
  i18n_key               pointer to translated broker description
  notes                  free-form maintainer notes (not user-facing)

STEP TYPES (the entire allowed grammar):

  - goto                       <url-template>
  - wait_for_selector          <css>          [timeout_ms?]
  - wait_for_text              <string>       [timeout_ms?]
  - wait_for_url_matches       <regex>        [timeout_ms?]
  - wait_for_network_idle      [duration_ms]
  - click                      <css>          [force?]
  - fill                       { selector, value, slow? }
  - select                     { selector, value }
  - check                      <css>
  - uncheck                    <css>
  - press_key                  <key>
  - scroll_to                  <css>
  - scroll_by                  <pixels>
  - hover                      <css>
  - capture_text               { selector, into: <varname> }
  - capture_attribute          { selector, attribute, into: <varname> }
  - capture_url                <varname>
  - capture_screenshot         <artifact_name>  [full_page?]
  - capture_dom_snapshot       <artifact_name>
  - prompt_user                { message, into?, options? }
  - open_visible_for_captcha   { reason? }
  - read_email_via_alias       { alias, sender_pattern, subject_pattern?,
                                 timeout_s, into }
  - request_user_email_paste   { sender_hint, into }
  - assert_text                { selector, contains?, not_contains?,
                                 matches?, not_matches? }
  - assert_url                 <regex>
  - assert_element_present     <css>
  - assert_element_absent      <css>
  - if_present                 { selector, then: [steps], else?: [steps] }
  - if_text                    { selector, contains, then: [...], else?: [...] }
  - foreach                    { selector, max?, as: <varname>, do: [steps] }
  - log                        <string>
  - sleep                      <ms>          (last-resort; require justification)
  - set_extra_headers          { headers }   (e.g. user-agent override)
  - set_cookies                [ { name, value, domain } ]   (rare; for
                                                              multi-step flows)
  - download_file              { selector, save_as: <artifact_name> }
  - upload_file                { selector, from_user_picker?, allowed_types }
  - generate_pdf_letter        { template_id, save_as: <artifact_name> }
                               (for snail-mail-only opt-outs)

CONTROL FLOW:

  Linear with bounded branching (if_present / if_text / foreach).
  No general loops. `foreach` is capped at a `max:` parameter (default 50).
  No arbitrary jumps. Recipes are deliberately less expressive than scripts.

VARIABLE TEMPLATES:

  {{identity.given_names[0]}}
  {{identity.family_names[-1]}}        (negative indexing supported)
  {{identity.current_address.region}}
  {{identity.current_address.postal_code}}
  {{identity.email_addresses[?role=='primary'].address}}
  {{captured.<varname>}}
  {{user_input.<varname>}}
  {{system.now_iso}}                   (current timestamp)
  {{system.timezone}}
  {{user_alias_for_broker}}            (auto-generated alias if user opted in)

  Field access + integer indexing + filter-by-equality only. No string
  manipulation, no arithmetic, no concatenation in templates. If a recipe
  needs one of these, open an issue to add a primitive operation.

VERIFICATION:

  verification:
    type: email_link | visible_confirmation | request_id |
          postal_mail | none
    expected_sender_pattern?: <regex>
    expected_subject_contains?: <string>
    confirmation_selector?: <css>
    request_id_capture?: <varname>
    timeout_hours: <integer>
    notes?: <string>

RE-EMERGENCE CHECK:

  re_emergence_check:
    cadence_days: <integer>   (default 90; tuneable per broker)
    steps: [ ... ]            (typically: search yourself, assert absent)

EXAMPLES:
  /recipes/examples/canonical.yaml      — fully-commented reference
  /recipes/US/spokeo.yaml               — production example
  /recipes/EU/whitepages-eu.yaml        — GDPR-flavored example

================================================================================
PART I — IDENTITY PROFILE SCHEMA
================================================================================

The identity profile supports family mode (multiple identities in one vault).
Each identity:

  id                       UUID
  display_name             user-chosen label ("Self", "Mother", ...)
  jurisdiction_residences  list of ISO country codes (a user may be a
                           multi-jurisdiction resident)
  applicable_us_states     list of US state codes (for US residents)
  names:
    given_names            list of strings (multi-name cultures supported)
    family_names           list of strings
    prior_names            list of { names, valid_from?, valid_to?, reason? }
    native_script_names    list of { script, given, family } (for users
                           whose government IDs use non-Latin scripts)
    phonetic_variants      list of strings (e.g. Mohammed / Muhammad /
                           Mohamed)
    nicknames              list of strings (brokers often have these)
  addresses:
    current                Address (country-discriminated union)
    prior                  list of { Address, valid_from?, valid_to?, reason? }
  phone_numbers            list of { e164, type: mobile|landline|voip,
                                     country, primary? }
  email_addresses          list of { address, role: primary|alias|disposable,
                                     created_for_broker_id? }
  date_of_birth            { year, month?, day? } — year alone is acceptable
  age_range                derived; some brokers prefer ranges
  relatives                list of { display_name, relationship }
                           (no addresses stored here; disambiguation only)
  government_id_files      list of { encrypted_path, type, jurisdiction,
                                     issued_date?, expiry? }
  occupational_flags:
    public_interest_worker bool (judge, election worker, abortion provider,
                                 journalist)
    law_enforcement        bool (eligible under Daniel's Law in NJ/NY)
    domestic_violence_survivor bool (eligible under state ACP programs)
  flags:
    deceased               bool (executor mode)
    abuse_survivor         bool (engages stealth defaults + Tor mode)
    minor                  bool (engages COPPA-aware paths)
    witness_protection     bool (engages maximum-paranoia mode)

ADDRESS DISCRIMINATED UNION (sample countries; full list in code):

  US:  { street1, street2?, city, state, zip, zip4? }
  UK:  { line1, line2?, town, county?, postcode }
  CA:  { line1, line2?, city, province, postal_code }
  EU:  { line1, line2?, city, region?, postal_code, country }
  IN:  { line1, line2?, city, state, pin, landmark? }
  AU:  { line1, line2?, suburb, state, postcode }
  BR:  { logradouro, numero, complemento?, bairro, cidade, estado, cep }
  JP:  { postcode, prefecture, city, line1, line2? }

================================================================================
PART J — UX FLOWS AND INTERACTION DESIGN
================================================================================

All screens must satisfy Part J0 (visual design) AND the UX principles below.
Implementation tokens live in /docs/design-system.md (kept in sync with J0).

================================================================================
PART J0 — VISUAL DESIGN SYSTEM (MANDATORY)
================================================================================

Olvido's UI must feel like nothing else in privacy software: a cinematic,
sci-fi instrument for erasure — not a SaaS dashboard, not "AI slop," not
generic dark mode. Every new screen is reviewed against this section before
merge. When J0 and a component library default conflict, J0 wins.

DESIGN RESEARCH SOURCE (ongoing):

  Primary gallery: https://land-book.com/
  Filter tags to revisit before each major UI milestone: Dark, Animation,
  Technology, Landing, Portfolio. Save 2–3 reference URLs per release in
  /docs/design/references.md with one sentence on what we are stealing
  (layout, motion, type — never copy assets verbatim).

  Land-book–informed references (curated May 2026; re-verify quarterly):
    • Stratic-style dark agency hero — credible depth, restrained neon,
      large display type, single decisive CTA (Land-book / AI agency tier).
    • Overlay-style precision futurism — clinical confidence, grid discipline,
      subtle motion on scroll (robotics / automated-systems tone).
    • Digital Flagship–style "next wave" commerce — bento panels, staggered
      reveals, high-contrast product storytelling without clutter.
  Cross-check trends: retrofuturism, dark OLED-native palettes, monospace
  telemetry readouts, glass only as thin HUD layers (not frosted everything).

CONCEPT — "SIGNAL DECAY":

  Metaphor: personal data as signals in a noisy field; Olvido collapses,
  encrypts, and deletes them. Visual language = void + phosphor traces +
  erasure gradients (teal/cyan dissolving into black), not hacker-green
  clichés unless used sparingly for success states.

AESTHETIC DIRECTION (non-negotiable traits):

  • Dark-first OLED palette (void backgrounds, not gray Bootstrap dark).
  • Display typography with character; monospaced "instrument" readouts for
    status, brokers, and legal evidence timestamps.
  • Layered depth: parallax starfields / grid meshes, film grain, scanline
    overlay at 3–6% opacity — atmospheric, not cheesy.
  • Motion with purpose: staggered entrance, magnetic hover on primary CTAs,
    progress as luminous trails; honor prefers-reduced-motion (charter J
    accessibility).
  • Asymmetric composition on marketing beats; dense but legible data UI
    during runs (broker list = mission control, not a table dump).
  • One unforgettable moment per major flow (onboarding unlock, first run
    ignition, export receipt seal).

SIGNATURE FX LAYER (implement in /apps/desktop/src/components/):

  Reusable "only Olvido" visuals — every major screen composes from these:
    • SignalField      canvas particles + constellation lines, pull-to-center
                       erasure metaphor; static when reduced-motion
    • OrbitalRings     dual SVG rings, slow counter-rotation behind hero
    • InstrumentChrome corner telemetry (vault sealed, local-only, UTC clock,
                       pointer-derived coords) — never fake cloud status
    • HudPanel         glass panel + 3D tilt toward cursor + top edge glow
    • ShimmerText      phosphor gradient sweep on hero keywords only
    • useScrambleText  decode animation on status line during active runs
  New screens add to this set; do not invent one-off effects per page.

FORBIDDEN (instant PR rejection):

  • Inter, Roboto, Arial, system-ui-only stacks, Space Grotesk as display.
  • Purple-on-white gradient SaaS aesthetic; default unthemed shadcn look.
  • Flat solid #1a1a2e backgrounds with no depth system.
  • Stock illustration people; blockchain/crypto visual tropes.
  • Excessive neon without contrast discipline (WCAG AA minimum on text).
  • Parallax or loop animations when user enabled reduced motion.

TYPOGRAPHY (locked for v1; implement via @fontsource or self-hosted woff2):

  Display / hero:     "Syne" (700–800) — geometric, sci-fi editorial
  UI / body:          "DM Sans" (400–600) — calm, modern, readable
  Data / telemetry:   "IBM Plex Mono" (400–500) — broker IDs, logs, evidence
  Optional accent:    "Orbitron" — ONLY for numeric counters / timer glyphs

  Scale (rem, root 16):
    --text-xs: 0.75    labels, legal microcopy
    --text-sm: 0.875   secondary
    --text-base: 1     body
    --text-lg: 1.125   lead
    --text-xl: 1.25    section titles
    --text-2xl: 1.5    panel headers
    --text-4xl: 2.25   screen titles
    --text-6xl: 3.75   hero (splash, launch)

  Letterspacing: display uppercase labels use +0.18em tracking;
  mono readouts use normal tracking.

COLOR TOKENS (CSS variables — exact values in design-system.md):

  Void (app background):     #030508
  Deep space:                #0a0f14
  Panel glass:               rgba(12, 22, 28, 0.72) + 1px border #1e3a4240
  Phosphor primary (action):   #2dd4bf  (teal glow)
  Phosphor dim:                #14b8a6
  Signal cyan (accent):        #22d3ee
  Erasure magenta (sparingly): #c084fc  (highlights only, not backgrounds)
  Warning amber:               #fbbf24
  Success matrix:              #4ade80  (success only)
  Text primary:                #e8f4f2
  Text muted:                  #8ba3a0
  Danger:                      #f87171

  Gradients:
    --gradient-hero: radial at 30% 0%, #0d3d38 0%, #030508 55%
    --gradient-erasure: linear 135deg, #2dd4bf22 → transparent

MOTION SYSTEM (framer-motion in React; CSS elsewhere):

  Durations: instant 120ms, fast 220ms, medium 420ms, slow 700ms
  Easing: cubic-bezier(0.22, 1, 0.36, 1) for enters; ease-out for exits
  Page load: stagger children 60ms; hero title clip-path or opacity rise
  Parallax: 2–4 background layers, max 24px translate on pointer move
            (disabled entirely if prefers-reduced-motion)
  Hover: primary buttons scale 1.02 + outer glow ring (box-shadow spread)
  Run progress: indeterminate beam along broker row; completed = fade + check
  Stealth mode: disable parallax, grain, and hero motion; system-neutral chrome

LAYOUT PATTERNS:

  • Splash / onboarding: centered hero + floating HUD cards, max-width 720px
  • Active run: 40/60 split — broker mission list | browser preview well
  • Settings: left rail icons + content pane (not hamburger-only on desktop)
  • Evidence viewer: document metaphor — monospace header, sealed footer hash
  • Bento grid for dashboard stats (brokers cleared, pending, re-emerged)

COMPONENT RULES:

  • Primary button: pill or chamfered hex (choose one globally — v1 pill)
  • Status chip: mono uppercase, 1px border, subtle inner glow when active
  • Input fields: dark inset, cyan focus ring 2px, no harsh white fill
  • Modals: slide-up 12px + backdrop blur 8px (reduce blur if perf issue)
  • Toasts: top-right stack, auto-dismiss except action-required (persistent)

STEALTH MODE SKIN (Flow 7 override):

  When flags.abuse_survivor or stealth toggled: swap to generic gray utilitarian
  theme — no Syne hero, no grain, no glow; window title per Flow 7. Document
  in design-system.md as `theme-stealth.css` override layer.

ACCEPTANCE FOR ANY UI PR:

  [ ] Uses only J0 fonts and color tokens
  [ ] prefers-reduced-motion path tested
  [ ] Keyboard focus visible (2px phosphor outline)
  [ ] Screenshot attached; reviewer compares to latest land-book reference note
  [ ] No new hex colors outside tokens without ADR

================================================================================
PART J (continued) — UX PRINCIPLES AND FLOWS
================================================================================

PRINCIPLE 1: One-screen onboarding.
  The whole setup wizard fits five screens, each fully understandable in
  20 seconds. Total time under five minutes for a typical user.

PRINCIPLE 2: Plain English.
  No legal jargon in user-facing copy. "We file a deletion request" rather
  than "we exercise your statutory right of erasure pursuant to..."

PRINCIPLE 3: Defaults that just work.
  If a user does not customize, the default behavior is: run every recipe
  applicable to their declared jurisdiction(s), at the recommended cadence.

PRINCIPLE 4: Progress, not opacity.
  When recipes are running, the UI shows: which broker is currently being
  contacted, what step it is on, a thumbnail of the browser. The user is
  never staring at a blank "loading" screen.

PRINCIPLE 5: Surface action items.
  If a recipe needs the user (CAPTCHA, email paste, ID upload), the UI
  raises a clear, persistent action card. The user can defer it; the
  recipe waits.

PRINCIPLE 6: Evidence is first-class.
  Every recipe execution produces a receipt the user can read and export.
  Screenshots, captured confirmation URLs, request IDs, timestamps. This
  is the user's legal evidence if a broker re-lists or refuses.

FLOWS:

  Flow 1 — First Run (5 minutes)
    1. Splash. "Olvido helps you remove yourself from data brokers. Your
       data never leaves this computer."
    2. Jurisdiction selection. Multi-select; auto-suggest by timezone.
    3. Passphrase setup. Diceware suggestion offered. Strength meter.
       Min 12 chars.
    4. Identity wizard:
       a. Names (given, family, optional prior)
       b. Current address (country-aware form)
       c. Phone(s) and email(s)
       d. Optional: prior addresses, DOB, relatives
    5. Pre-run summary. "187 brokers found for your jurisdiction. Estimated
       30 minutes. Some may need you to solve a CAPTCHA."
    6. [Start] / [Customize list]

  Flow 2 — Active Run
    Split-pane: list on left (status per broker), browser preview thumbnail
    on right. Real-time progress. Pause / cancel always available.

  Flow 3 — Action Required
    Persistent card at top of UI. "Spokeo needs a CAPTCHA solved. [Open]
    [Skip for now]"

  Flow 4 — Re-emergence Notification
    System notification (only if user enabled them): "Olvido scan complete:
    2 brokers re-listed your data. Re-filing now."

  Flow 5 — Panic Close (⌘/Ctrl + Shift + P)
    Immediate: kill browser workers, zero vault key, hide window. No
    confirmation dialog.

  Flow 6 — Family Mode
    Settings → Identities → Add. Same vault passphrase covers all
    identities. Each identity has independent schedule and run log.

  Flow 7 — Stealth Mode (for abuse-survivor flag)
    Auto-enabled when abuse_survivor flag is set.
    • Generic system-utility icon
    • Generic window title ("System Utility")
    • No notifications by default
    • No dock/taskbar entry on macOS/Windows where supported
    • Tor mode auto-suggested

  Flow 8 — Evidence Export
    Per-broker: "Export PDF report." Generates a legally-formatted PDF
    with timestamps, captured artifacts, the legal basis cited, the
    request ID if captured.

  Flow 9 — Recipe Update Notification
    On app launch, if recipe corpus has updates: "12 recipes updated, 3
    new brokers added. [View changes] [Apply]". User must confirm in v1.

  Flow 10 — Account-Required Broker
    Recipe declares account_required:true. UI shows: "This broker requires
    creating an account to opt out. Olvido will create one using a
    disposable email alias if you have one configured." User can opt out
    of this recipe.

ACCESSIBILITY (NON-NEGOTIABLE):
  • Full keyboard navigation
  • Screen reader tested (NVDA + VoiceOver + Orca)
  • High-contrast theme
  • Text-size adjustment
  • Reduced-motion mode honored
  • All actions reachable without mouse

================================================================================
PART K — EDGE CASES (comprehensive)
================================================================================

Each must have a code path and a test. Group → case → required behavior.

NETWORK & SITE:
  E1   network failure mid-step          retry x3 with exponential backoff
  E2   network failure mid-recipe        checkpoint after each step;
                                          resume from last checkpoint
  E3   broker site down                  classify transient; reschedule 24h
  E4   broker DNS NXDOMAIN                broker likely shut down; mark recipe
                                          deprecated, surface for review
  E5   selector not found                 mark recipe broken; one-click
                                          "Report broken recipe" opens
                                          pre-filled GitHub issue
  E6   unexpected page (maintenance)      capture as evidence; classify
                                          transient
  E7   TLS / certificate errors           never bypass; recipe fails;
                                          surface to user
  E8   redirect to unexpected domain      run aborts (domain allowlist
                                          violation); recipe marked tampered
                                          for review
  E9   IP-based blocking by broker        suggest Tor mode or retry later
  E10  Cloudflare / DataDome / PerimeterX classify as bot detection;
       challenges                          attempt one Playwright-stealth pass
                                          then surface to user

USER DATA:
  E11  single-name user                   recipe iterates over name fields;
       (India, Indonesia, Iceland,        prompt for substitution if
       Myanmar)                            required field missing
  E12  non-Latin scripts                  UTF-8 throughout; never normalize
                                          away diacritics or scripts
  E13  transliterated name variants       identity holds both forms
  E14  phonetic name variants             explicit variants list in profile
                                          (Mohammed/Muhammad/Mohamed)
  E15  apostrophes & hyphens in names     test specifically; some broker
                                          forms break on O'Brien, Smith-Jones
  E16  changed legal names                prior_names array used by recipes
                                          that support search by past name
  E17  no fixed address                   recipes that require address
                                          prompt for ad-hoc entry
  E18  multiple jurisdictions per user    run all applicable recipe sets;
                                          legal_basis chosen per residence
  E19  deceased person (estate executor)  flag.deceased; recipes adapt
                                          (some require death cert upload)
  E20  minor (COPPA)                      flag.minor; parental consent UI
                                          shown; subset of recipes
  E21  government ID upload required      user picks from device; never
                                          stored unless flagged; cleared
                                          on app exit unless persisted
  E22  partial DOB known (year only)      recipes that require full DOB
                                          prompt or fall back gracefully
  E23  multiple given/middle names        all forms; some brokers store
                                          middle name separately
  E24  professional title (Dr., etc.)     optional; some brokers care

VERIFICATION:
  E25  email link timeout (72h)           user notified; can re-trigger
  E26  SMS verification required          user pastes code from device
  E27  snail-mail-only opt-out            generate pre-filled PDF letter;
                                          recipe logs mail date; user
                                          confirms when sent
  E28  notarization required              recipe surfaces requirement;
                                          user takes letter to notary
  E29  ID upload + selfie required        Playwright file upload; selfie
                                          guidance shown; never stored
  E30  callback verification (rare)       broker calls user; recipe pauses
                                          until user confirms call received
  E31  fax-only opt-out (some old         generate fax-compatible PDF;
       brokers)                            integrate with HelloFax (out of
                                          scope v1); document workaround

CAPTCHA & BOT DETECTION:
  E32  reCAPTCHA v2 / v3                  open_visible_for_captcha
  E33  hCaptcha                           same
  E34  Cloudflare Turnstile               same; sometimes auto-passes
                                          with stealth plugin
  E35  AWS WAF challenge                  same
  E36  image-puzzle CAPTCHA               same
  E37  audio CAPTCHA (accessibility)      surface to user; do not auto-solve
  E38  invisible CAPTCHA blocks silently  timeout → transient → suggest
                                          Tor mode or retry from different IP
  E39  PerimeterX / DataDome              detect by response patterns;
                                          attempt stealth-plugin pass;
                                          surface if persistent
  E40  Akamai Bot Manager                 same

CONCURRENCY & RATE:
  E41  many recipes queued                worker pool default 2 concurrent
  E42  same broker concurrent runs        per-domain serialization;
                                          10s minimum spacing
  E43  long-running recipe (>10 min)      checkpoint-and-resumable; user
                                          can close app and resume
  E44  laptop sleeps mid-run              suspend gracefully, resume on
                                          wake
  E45  app crashes mid-run                next launch: detect orphan run,
                                          mark transient, reschedule

ABUSE-SAFETY:
  E46  panic close                        ⌘/Ctrl+Shift+P; immediate
  E47  stealth mode                       generic icon, title, no tray
  E48  Tor mode                           SOCKS5 to local Tor daemon;
                                          bundle Tor optionally
  E49  shared family computer             ephemeral session; vault unlocks
                                          only for this session, no
                                          persistent unlock
  E50  duress passphrase (v2)             second passphrase opens decoy
                                          vault with sanitized data

UPGRADE & MIGRATION:
  E51  app updated; vault migration       schema versioned; user confirms
                                          before apply; backup created
                                          automatically
  E52  recipe schema bump                 legacy interpreter path until
                                          corpus migrated
  E53  recipe revoked (e.g., known bad)   revocation list in registry;
                                          revoked recipes refuse to load

BROKER-ECOSYSTEM EDGE CASES:
  E54  broker acquired by another broker  broker_aliases used to cross-
                                          reference; recipe maintainer
                                          adds new alias
  E55  broker pretends to comply but      re-emergence check detects;
       lies                                user notified; recipe re-filed;
                                          evidence accumulates for legal
  E56  broker offers paid premium opt-out fee_required: true → recipe
       (illegal in some jurisdictions)    fails; surface to user with
                                          legal-context note
  E57  broker requires account creation   recipe handles via disposable
                                          alias if user has configured;
                                          otherwise prompts
  E58  broker requires existing customer  recipe skipped; surface
       relationship                        "request manually via support"
  E59  broker disappears after recipe     mark deprecated; remove from
       written                             active set
  E60  broker requires SAR (Subject       two-step recipe: SAR first to
       Access Request) before erasure     determine data held, then
                                          erasure request

LOCALE / GEO:
  E61  broker serves different content    detect via response text; recipe
       per user geo                        may need geo-specific variants
  E62  broker requires US-only IP         Tor mode may route through
                                          unhelpful exit; document
  E63  user's locale mismatches broker    force user-agent and Accept-
                                          Language headers per recipe
  E64  RTL languages in UI                full RTL support tested
                                          (Arabic, Hebrew, Urdu)

SUSTAINABILITY:
  E65  Playwright update breaks recipes   pin Playwright version per
                                          release; recipe-health CI
                                          catches breakages
  E66  Chromium update breaks selectors   bundled Chromium pinned; weekly
                                          recipe-health detects drift
  E67  GitHub takedown of recipe corpus   mirror on Codeberg / GitLab
                                          weekly; document fallback in
                                          /docs/disaster-recovery.md

RESOURCE CONSTRAINTS:
  E68  high RAM use from many browsers    cap concurrency; show estimated
                                          RAM in settings
  E69  disk space (screenshots grow)      auto-prune artifacts older than
                                          N months (configurable);
                                          summary kept indefinitely
  E70  slow network                       per-step generous default
                                          timeouts; user can override

================================================================================
PART L — THREAT MODEL (Publish at /docs/threat-model.md; keep current)
================================================================================

IN SCOPE (we defend):
  T1   passive disk reader / stolen laptop  vault encryption
  T2   passive network observer             HTTPS only; no analytics
  T3   malicious recipe author exfiltrating per-recipe domain allowlist;
       identity data                        Ed25519 signature requirement
  T4   compromised dependency               minimal deps; cargo audit;
                                            reproducible builds; signed
                                            releases
  T5   phishing fake update channel         signed releases; pinned update
                                            domain
  T6   malicious broker hostile content     isolated BrowserContext per
                                            run; no persistent storage;
                                            cleared per run
  T7   timing side-channels in vault        constant-time operations where
                                            applicable (libsodium handles)
  T8   recipe replay attack (old recipe     recipe revocation list checked
       known to be malicious republished)   on every load

OUT OF SCOPE (documented limitations):
  X1   state-level adversary with           not a goal
       arbitrary capability
  X2   physical access + coerced unlock     v1 has no duress passphrase
                                            (planned v2)
  X3   broker lies about compliance         re-emergence detection
                                            partially mitigates
  X4   IP-level deanonymization via broker  Tor mode is the mitigation;
       contact                              extreme-risk users should
                                            always enable
  X5   legal compulsion of maintainer       minimal-data design means
                                            there is nothing to compel
  X6   compromise of recipe signing key     key-rotation manifest planned
                                            v2; v1 documents incident
                                            response

================================================================================
PART M — ANTI-DETECTION / BOT-EVASION STRATEGY
================================================================================

Brokers increasingly deploy bot-management systems (Cloudflare Bot
Management, PerimeterX, DataDome, AWS WAF, Akamai). Olvido's posture:

  • Use playwright-extra with the stealth plugin to mask the most
    obvious headless markers (navigator.webdriver, missing plugins,
    consistent viewport, etc.).
  • Set realistic user-agent strings; rotate per worker; keep them
    plausible (recent Chrome on a desktop OS).
  • Honor Accept-Language consistent with declared user locale.
  • Random small jitter (50–300ms) between human-like actions.
  • Bounded scrolling and mouse movement when the recipe author
    declares it needed.
  • Per-domain rate limit: max 1 active session, 10s minimum spacing.

WHAT WE DO NOT DO:

  • We do NOT use commercial CAPTCHA-solving services by default.
    Default is human-in-the-loop. Users may opt in to a paid service
    with their own API key; this is never required.
  • We do NOT use residential proxy services. They are ethically
    problematic (often built on malware) and would compromise the
    project.
  • We do NOT spoof beyond what is needed to avoid being misclassified
    as a malicious bot. We are exercising legitimate user rights and
    should not need aggressive evasion.

WHEN ANTI-DETECTION FAILS:
  Surface honestly to the user. "Spokeo's bot detection is blocking
  automated opt-outs. Options: (1) try again in 24h; (2) enable Tor
  mode and retry; (3) follow this manual link to file the request
  yourself."

================================================================================
PART N — DATA SOURCES FOR BROKER CORPUS
================================================================================

(Already listed in Part D. Repeated here as a developer-facing checklist.)

Seed inputs for recipe authoring:

  1. Yael Grauer's Big Ass Data Broker Opt-Out List
  2. Michael Bazzell's IntelTechniques workbook (reference; do not copy)
  3. California Data Broker Registry
  4. Vermont Data Broker Registry
  5. Texas Data Broker Registry
  6. Oregon Data Broker Registry
  7. Privacy Rights Clearinghouse list
  8. Optery's public broker list
  9. EFF data broker resources
  10. Mozilla *Privacy Not Included*
  11. Reddit /r/privacy community reports
  12. Internal user-submitted "broker I found that has me" submissions
      (via GitHub issue template)

================================================================================
PART O — INTERNATIONALIZATION
================================================================================

Three things are jurisdiction- or locale-scoped:

  (1) Which recipes apply. Recipe `jurisdiction` + `legal_basis` filter.
  (2) Identity profile fields. Country-discriminated address union.
  (3) UI language. react-i18next; strings in /locales/<lang>.json.

v1 ships: en (English), hi (Hindi), es (Spanish).
v2 adds:  de, fr, pt, ja, ar.

RTL support is required from day one for ar and (eventually) he and ur.

Recipe text shown to users (broker descriptions, legal-basis labels) is
translatable via /recipes/i18n/<broker_id>/<lang>.yaml, keeping the
canonical recipe single-source.

================================================================================
PART P — DISTRIBUTION AND INSTALLATION
================================================================================

PRIMARY CHANNELS:

  macOS    Homebrew Cask    formula in homebrew-cask after maintainer review
  Windows  winget           manifest in microsoft/winget-pkgs
  Linux    Flathub          flatpak manifest in flathub/flathub
  Linux    AUR              user-maintained, link from website
  Linux    .deb, .AppImage  attached to GitHub Releases as fallback

USER-FACING WEBSITE COPY:
  One big "Install" button. Detects OS via User-Agent. Shows the single
  canonical command. "Other platform?" link expands the full table.

SIGNING:
  • Windows: SignPath Foundation OSS program (free; apply on day 1; takes
    1–3 weeks)
  • macOS: unsigned binary; Homebrew Cask handles Gatekeeper bypass
    cleanly. Apple Developer Program ($99/yr) is deferred unless macOS
    App Store distribution becomes important.
  • Linux: GPG-signed artifacts; Flathub handles its own runtime signing.

UPDATE CHANNELS:
  • App update: Tauri Updater checks GitHub Releases on launch; user
    confirms (v1) or auto-applies (v2 opt-in).
  • Recipe update: app checks recipe corpus HEAD against pinned commit
    on launch; user confirms.

================================================================================
PART Q — COST MODEL AND SUSTAINABILITY
================================================================================

YEAR-1 MAINTAINER COSTS (target $50 total):

  Domain name                                          ~$10/yr
  GitHub org / repos / Releases / Pages                 $0
  Recipe corpus hosting                                 $0
  Windows code signing (SignPath Foundation OSS)        $0
  macOS signing                                         $0 (skip; Homebrew Cask)
  Linux signing (GPG)                                   $0
  Project email (Cloudflare Email Routing)              $0
  Static website (Cloudflare Pages)                     $0
  Optional VPS for broker-health dashboard              $0 (skip v1)

  YEAR-1 TOTAL                                          ~$10–$20

YEAR-2+ OPTIONS (only if needed):
  Apple Developer Program (if Mac App Store)            $99/yr
  Real lawyer consult (if hostile letter received)      $500–$1,500
  Threat-model external audit (community-funded)        $0–$5,000

USER-SIDE COSTS:
  The app                                               $0
  All recipes                                           $0
  Optional CAPTCHA service (user's own key)             pay-per-use only
  Optional email aliases                                free tier sufficient

SUSTAINABILITY (year 2+):
  • GitHub Sponsors / Open Source Collective
  • NLNet grant (€5–50k single-shot)
  • Mozilla Open Source Support (MOSS) program
  • Open Technology Fund (good fit for at-risk-population tools)
  • Sponsorship from privacy-aligned companies (Proton, Mullvad,
    Tutanota) — sponsorship without product placement; we never
    integrate or recommend
  • Fiscal sponsorship via Software Freedom Conservancy or Open Source
    Collective (avoid setting up 501(c)(3) until project has real
    funding inflow)

WHAT OLVIDO WILL NEVER DO:
  • Charge users
  • Run ads
  • Sell data (we don't have any)
  • Recommend partner products inside the app
  • Add paid tiers
  • Convert to dual-license SaaS

================================================================================
PART R — DEVELOPMENT METHODOLOGY
================================================================================

GIT WORKFLOW:
  • `main` is protected.
  • All changes via PR; squash-merge.
  • At least one passing CI run before merge.
  • Solo phase: self-merge allowed after CI passes.
  • Recipe-only PRs (only files under /recipes/) have a lighter review
    path: lint passes + signature attached + reviewer not the author.

TESTING:
  • Rust: unit tests at module boundary; integration tests in /tests/.
  • TypeScript: vitest + react-testing-library for UI; vitest for sidecar.
  • Recipe engine: golden-trace tests (identity + recipe → expected step
    sequence + expected outbound requests).
  • Synthetic-broker fixtures: local Express server in
    /tests/fixtures/synthetic-broker/ mimicking ten archetype brokers
    (form-only, form+captcha, form+email-verify, form+ID-upload,
    SPA-heavy, multi-step, etc.).
  • Weekly recipe-health: scheduled CI runs every active recipe against
    the real broker using a dedicated service-account identity (never a
    real person); results post to public dashboard.

CODE STYLE:
  • Rust: rustfmt + clippy --all-targets -- -D warnings
  • TypeScript: prettier + eslint strict + tsc --strict
  • YAML recipes: schema validation + custom linter (allowlist consistent,
    no dead variables, no unsupported step types, last_verified_at within
    last N months).

DOCUMENTATION:
  • Every PR updates affected docs in the same commit.
  • ADRs in /docs/adr/NNNN-title.md (Michael Nygard format).
  • Threat model kept current with every architectural change.
  • Recipe schema doc updated whenever schema changes.

RELEASES:
  • SemVer.
  • Reproducible-build instructions documented at /docs/reproducible-
    builds.md; community can rebuild and compare SHA256.
  • Release notes auto-generated from PR titles; manual polish before
    publish.
  • Cadence: minor releases every 4–8 weeks; recipe updates continuous.

SECURITY:
  • PGP key for the maintainer published at /docs/security.md and on
    Keyoxide.
  • Vulnerability disclosure email + form on website.
  • Whenever a recipe is found to misbehave, revoke via the revocation
    list in /recipes/revoked.txt and publish a security advisory.

================================================================================
PART S — ACCEPTANCE CRITERIA FOR v0.1
================================================================================

A v0.1 release is publishable when ALL the following are true:

  S1   The app installs cleanly via brew, winget, and flatpak
       (and via .deb / .AppImage as fallback).
  S2   Onboarding completes in under 5 minutes on a typical user's first run.
  S3   At least 30 US recipes ship in /recipes/US/, every one verified by
       the maintainer against the live broker site in the prior 30 days.
  S4   At least 1 EU GDPR-Article-17 recipe ships as the global-architecture
       proof.
  S5   Vault crypto verified: unencrypted key never touches disk; vault file
       passes a basic forensic-recovery test (no plaintext leaks).
  S6   Domain-allowlist enforcement verified: a deliberately-malicious test
       recipe attempting to touch evil.example aborts and marks tampered.
  S7   Recipe signature verification verified: an unsigned or wrongly-signed
       recipe is rejected.
  S8   Playwright sidecar can survive crash + respawn without losing the
       run-log integrity.
  S9   Panic-close works on all three OSes (manually tested).
  S10  i18n loaded for en, hi, es; at least the onboarding wizard fully
       translated for all three.
  S11  Reproducible build documented; one community member has independently
       reproduced the binary SHA256.
  S12  /docs/threat-model.md is current.
  S13  CONTRIBUTING.md guides a new contributor to add a recipe end-to-end
       in under 90 minutes.
  S14  Privacy Guides submission filed (does not need to be approved
       pre-launch).
  S15  Launch video (90 seconds), README polish, project site live.
  S16  At least one external contributor has merged a recipe PR
       (recruit a friend if necessary; the goal is to prove the
       contribution path works, not theatre).
  S17  SignPath Foundation OSS approval received; Windows binary signed.
  S18  Homebrew Cask formula accepted (PR merged into homebrew-cask).
  S19  Flathub submission accepted (PR merged into flathub/flathub).
  S20  winget manifest accepted.

================================================================================
PART T — INITIAL TASK LIST (WEEKS 1–6, SOLO)
================================================================================

WEEK 1 — Skeleton & Foundations
  [ ] Initialize olvido monorepo with the layout in Part F.
  [ ] LICENSE files in the right places (AGPL-3.0 root; CC-BY-SA-4.0 in /recipes/).
  [ ] Tauri 2.x desktop skeleton: window opens; React UI shows splash.
  [ ] crates/olvido-core compiles; Identity and Address types defined.
  [ ] crates/olvido-runtime compiles; YAML loader + JSON Schema validator works.
  [ ] sidecars/browser compiles; spawns Chromium and visits example.com.
  [ ] Tauri ↔ Node IPC works: a UI button triggers browser.goto.
  [ ] SignPath Foundation OSS application filed.
  [ ] Domain registered; GitHub org created; recipe corpus directory
      committed empty with CONTRIBUTING.md.

WEEK 2 — Vault & Identity
  [ ] Argon2id KDF + libsodium secret_stream encryption working.
  [ ] Passphrase setup wizard in React.
  [ ] Lock / unlock / panic-close flows.
  [ ] Identity editor UI with country-aware address forms (US + EU + IN).
  [ ] SQLite + sqlx migrations.
  [ ] Audit step: confirm vault key never touches disk in plaintext
      (use a debug log + grep on the storage dir).
  [ ] Vault import/export of encrypted backup file.

WEEK 3 — First Recipe & Registry
  [ ] Finalize recipe schema v1 at /docs/recipe-schema.md and
      /recipes/schema/recipe.schema.json.
  [ ] Generate Ed25519 signing keypair; embed public key in app build.
  [ ] Write /recipes/US/spokeo.yaml + spokeo.yaml.sig.
  [ ] Recipe-registry fetcher: HTTPS pull from raw.githubusercontent.com,
      verify signatures, persist.
  [ ] Recipe runtime: parse → IR → execute via Playwright sidecar.
  [ ] Execute Spokeo recipe against your own real identity end-to-end.
      Confirm verification email received. Confirm deletion 7+ days later.
  [ ] Document the recipe authoring process at
      /docs/authoring-a-recipe.md.

WEEK 4 — Ten Recipes & Scheduling
  [ ] Author /recipes/US/{whitepages, beenverified, radaris,
      fastpeoplesearch, truepeoplesearch, usphonebook, mylife,
      peoplefinders, intelius}.yaml.
  [ ] Scheduler: queue all enabled recipes on first run.
  [ ] Run-log table UI: status, last verified, next re-emergence.
  [ ] Per-broker detail view: full step trace + captured screenshots.
  [ ] Manual CAPTCHA flow: un-hide browser; user solves; recipe resumes.
  [ ] Re-emergence scheduling: 90-day default.
  [ ] Domain-allowlist enforcement tested with a malicious test recipe.
  [ ] Signature-verification tested with an unsigned recipe.

WEEK 5 — Polish & Install Channels
  [ ] Onboarding wizard polish (<5 minutes total user time).
  [ ] Settings: scheduling cadence, Tor mode toggle, language picker,
      stealth mode toggle, accessibility options.
  [ ] Export run log as PDF (legal evidence format).
  [ ] Tauri Updater wired to GitHub Releases.
  [ ] Homebrew Cask formula prepared.
  [ ] winget manifest prepared.
  [ ] Flathub submission prepared.
  [ ] AUR PKGBUILD prepared.
  [ ] One EU GDPR-Article-17 recipe authored (proof of global architecture).
  [ ] Hindi and Spanish onboarding translations (machine-translated then
      human-reviewed by friends).

WEEK 6 — Launch
  [ ] Cloudflare Pages site (single big install button; OS-detect).
  [ ] 90-second launch video.
  [ ] README, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY (with PGP key),
      DMCA contact.
  [ ] Submit to Privacy Guides for review.
  [ ] Launch posts drafted: HN, r/privacy, r/selfhosted, r/degoogle,
      lobsters.
  [ ] Reach out to one external contributor (privacy-community friend)
      to write recipe #11 — exercises the contributor path before launch.
  [ ] Day-of-launch monitor: respond to issues within 12 hours.

================================================================================
PART U — POST-LAUNCH ROADMAP
================================================================================

Phase 2 (months 3–6):
  • Expand to 200 US brokers via community contribution
  • Email-alias integration: SimpleLogin and addy.io free tiers
  • Recipe-record tool: instrumented browser captures user actions and
    emits a draft YAML recipe
  • Broker-health public dashboard at olvido.app/health
  • i18n: de, fr, pt added

Phase 3 (months 6–9):
  • GDPR Article 17 recipes for top EU/UK people-search and processors
  • Apply for NLNet / MOSS / OTF grants
  • Fiscal sponsorship via Software Freedom Conservancy or Open Source
    Collective

Phase 4 (months 9–12):
  • India DPDPA recipes once enforcement matures
  • Brazil LGPD, Canada PIPEDA, Australia Privacy Act
  • External threat-model audit (community-funded)
  • Annual Privacy Guides / EFF SSD review submission

EXPLICITLY OUT OF SCOPE:
  • Mobile apps (different problem; revisit year 2)
  • Browser extension (different attack surface)
  • Hosted SaaS (violates N3)
  • Any LLM / AI feature in the hot path (violates N9)
  • Cryptocurrency or decentralized-identity features

================================================================================
PART V — PRE-BUILD RESEARCH CHECKLIST
================================================================================

Before writing the first line of code, complete this checklist. Each item
is a concrete output the maintainer commits to /docs/research/ (drafts can
be one-page notes; the goal is to have answered them once, not exhaustively).

  V1   Trademark search "Olvido" in USPTO TESS classes 9 + 42; EU EUIPO;
       confirm no privacy/security product collision.
  V2   Domain availability + purchase (olvido.app preferred).
  V3   GitHub org creation + verification.
  V4   SignPath Foundation OSS application submitted.
  V5   License compatibility review: AGPL-3.0 (app) + CC-BY-SA-4.0 (recipes)
       co-existence in monorepo documented at /LICENSE-README.md.
  V6   Read top 10 prior-art projects (Part D); write a one-paragraph note
       per project at /docs/research/prior-art.md naming the specific
       failure mode we avoid.
  V7   Read Yael Grauer's list end-to-end; produce a /docs/research/
       broker-tiers.md classifying brokers by:
         - jurisdiction
         - opt-out method (web form / email / postal / phone)
         - account-required Y/N
         - bot-protection level (none / Cloudflare / DataDome / PerimeterX)
         - estimated recipe difficulty (simple / medium / hostile)
  V8   Read all referenced legal statutes (Part C); produce
       /docs/research/legal-bases.md mapping statute → one-sentence
       summary of what the user is asserting.
  V9   Test Playwright + stealth plugin against 5 brokers manually; record
       which ones detect headless Chromium and document workarounds.
  V10  Test the entire onboarding wizard with a non-technical friend
       (parent / sibling / friend). Time the wizard. Note every place
       they paused or asked a question. Iterate.
  V11  Decide on a privacy-lawyer contact for year-2 consult; note their
       details at /docs/governance/legal-contact.md (do not engage yet).
  V12  Decide on a fiscal-sponsor target (Software Freedom Conservancy,
       Open Source Collective, NLNet); note rationale.
  V13  Read GitHub's DMCA process; draft /legal/responses/dmca.md.
  V14  Read EFF's "Surveillance Self-Defense"; identify Olvido's hostile-
       environment user persona and note at /docs/personas/at-risk.md.
  V15  Audit Tauri 2.x CVE history; pin to the latest patch.
  V16  Audit Playwright CVE history; pin to the latest patch.
  V17  Audit libsodium binding choice (sodiumoxide vs dryoc); pick one
       and document at /docs/adr/0001-libsodium-binding.md.
  V18  Decide on telemetry posture (it is "none"); document at
       /docs/adr/0002-no-telemetry.md to lock the decision.
  V19  Decide on auto-update posture (manual confirm in v1; opt-in auto
       in v2); document at /docs/adr/0003-update-channel.md.
  V20  Sketch the v0.2 contributor-onboarding flow (so we know the v0.1
       contribution path is consistent).

================================================================================
PART W — INSTRUCTIONS TO THE LLM ASSISTING THIS PROJECT
================================================================================

In every session you spend on Olvido:

  1.  Open this charter. Orient against non-negotiables N1–N10.
  2.  If a task seems to violate a non-negotiable, push back; do not
      silently bend.
  3.  Prefer the smaller, duller implementation. Document non-obvious
      choices in an ADR at /docs/adr/.
  4.  Every code change accompanied by tests at the right level.
  5.  Update docs in the same PR.
  6.  When unsure between two designs, write both as a one-page
      comparison in /docs/adr/ and ask the maintainer to pick.
  7.  When you encounter an edge case not enumerated in Part K, add it
      to Part K before writing the fix.
  8.  Never reach for a hosted service. If a subsystem feels like it
      wants one, the design is wrong; rethink.
  9.  Never add telemetry of any kind without an explicit, maintainer-
      approved ADR. Default is none.
  10. Never add an "AI" or "LLM" feature unless the maintainer has
      explicitly approved it for a specific, named reason. Default
      assumption: not needed.
  11. Keep PRs small. Anything that touches >400 lines outside generated
      files should be split.
  12. When given a clear task, produce code by default; do not ask for
      confirmation on unambiguous tasks. Ask only when a non-negotiable
      is at stake or two designs differ materially in security/privacy.
  13. Recipes are content, not code. Treat /recipes/ as a data corpus,
      not as program logic. Recipe PRs are reviewed differently
      (correctness against the broker site, signature attached) from
      code PRs.
  14. Comments in code: explain WHY, not WHAT. The WHAT is in the code.
  15. Never disable a linter / type-check warning with a blanket allow;
      fix the underlying issue or document the exception inline with a
      reason.
  16. When implementing anti-detection logic, stay in the "we are
      legitimate users" mindset (Part M). Do not borrow from the
      adversarial-scraping toolkit beyond stealth-plugin defaults.
  17. When a recipe is broken in CI, do not auto-disable it without
      surfacing to the maintainer; broken recipes are signal worth
      reading.
  18. When a translation is incomplete, fall back to English, never
      ship machine-translated strings as final without human review.
  19. For accessibility issues, treat as a P0 bug; do not defer.
  20. When in doubt, ask. Asking is cheap. Shipping a misaligned
      decision is expensive.
  21. All UI must follow Part J0 and /docs/design-system.md exactly.
      Check land-book.com for references before major screens; log picks
      in /docs/design/references.md. Never ship generic component-library
      aesthetics.
  22. Read /AGENTS.md at session start (LLM navigation). Charter is law;
      AGENTS.md + /docs/resource-budget.md + design-system are mandatory
      implementation specs. Verify N11 before claiming done: idle must not
      run Chromium, sidecar, or RAF loops; lazy-start heavy subsystems.
  23. After every code change, run /scripts/verify.sh (or full equivalent in
      /docs/verification.md) and fix all errors before claiming done or
      opening a PR. Never disable linters to greenwash CI. Report verify
      outcome in the PR or agent summary.

================================================================================
END OF CHARTER
================================================================================