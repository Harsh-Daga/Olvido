# Template: DMCA counter-notification / recipe dispute

**Not legal advice.** GitHub's process: https://docs.github.com/en/site-policy/content-removal-policies/dmca-takedown-policy

---

## If a broker claims a **recipe** infringes copyright

Recipes document **procedural steps** to submit a legal opt-out (facts about public processes). They do not reproduce substantial creative expression from broker databases.

Maintainer response checklist:

1. Confirm takedown notice includes §512(c)(3) elements.
2. Identify claimed infringing file under `/recipes/`.
3. If claim is meritless (procedure-only YAML): consider counter-notification with counsel.
4. If URL/procedure is wrong: fix recipe and notify claimant — fastest resolution.

## Counter-notification skeleton (counsel review required)

I swear under penalty of perjury that I have a good faith belief that the material was removed or disabled as a result of mistake or misidentification.

- **Signature:** [MAINTAINER]
- **Contact:** [ADDRESS, EMAIL, PHONE]
- **Identified material:** [COMMIT/FILE PATH]
- **Jurisdiction consent:** [STATE/COUNTRY]

---

## Preventive

- Recipes contain no broker HTML dumps, screenshots of copyrighted marketing, or database excerpts.
- `broker_url` points to public pages only.
