# V8 — Legal bases (one-line user assertions)

Recipes cite these identifiers in `legal_basis`. Olvido does not provide legal advice; the user asserts their statutory rights.

## United States — Federal

| ID | Statute | User assertion (one sentence) |
|----|---------|-------------------------------|
| `fcra` | Fair Credit Reporting Act | Delete or stop selling my consumer report data where I am not initiating a permissible purpose. |
| `dppa` | Drivers Privacy Protection Act | Remove motor-vehicle record information used in violation of DPPA limits. |

## United States — California

| ID | Statute | User assertion |
|----|---------|----------------|
| `ccpa` | Cal. Civ. Code §1798.105 | Delete personal information you hold about me as a California consumer. |
| `cpra` | CPRA amendments | Same as CCPA with expanded sensitive-PI categories. |
| `delete_act_sb362` | Delete Act (SB 362) | Use the state delete-mechanism where applicable once in effect. |
| `shine_the_light` | §1798.83 | Disclose categories shared with third parties for marketing (when recipe is SAR-style). |

## United States — State privacy laws

| ID | State | User assertion |
|----|-------|----------------|
| `vcdpa` | Virginia | Delete my personal data under VCDPA. |
| `cpa` | Colorado | Delete my personal data under CPA. |
| `ctdpa` | Connecticut | Delete my personal data under CTDPA. |
| `ucpa` | Utah | Delete my personal data under UCPA. |
| `icdpa` | Iowa | Delete my personal data under ICDPA. |
| `incdpa` | Indiana | Delete my personal data under INCDPA. |
| `tipa` | Tennessee | Delete my personal data under TIPA. |
| `tdpsa` | Texas | Delete my personal data under TDPSA. |
| `ocpa` | Oregon | Delete my personal data under OCPA. |
| `mcdpa` | Montana | Delete my personal data under MCDPA. |
| `dpdpa_de` | Delaware | Delete my personal data under DPDPA. |
| `nhpa` | New Hampshire | Delete my personal data under NHPA. |
| `njdpa` | New Jersey | Delete my personal data under NJDPA. |
| `kcdpa` | Kentucky | Delete my personal data under KCDPA. |

## US — Protected classes (recipe-specific)

| ID | Statute | User assertion |
|----|---------|----------------|
| `daniels_law_nj` | NJ Daniel's Law | Remove information about covered judicial/law-enforcement personnel or family. |
| `daniels_law_ny` | NY equivalent | Same, NY scope. |
| `election_worker_*` | Various state | Remove data exposing election officials where eligible. |

## EU / UK

| ID | Statute | User assertion |
|----|---------|----------------|
| `gdpr_article_17` | GDPR Art. 17 | Erase my personal data without undue delay where no lawful basis remains. |
| `gdpr_article_15` | GDPR Art. 15 | Provide access (SAR) before erasure when recipe requires two-step flow. |
| `gdpr_article_21` | GDPR Art. 21 | Object to processing based on legitimate interests. |
| `uk_dpa_2018_part3` | UK DPA 2018 | Erase/process under UK GDPR equivalent. |

## India

| ID | Statute | User assertion |
|----|---------|----------------|
| `dpdpa_section_12` | DPDPA 2023 §12 | Erase my personal data when consent withdrawn or purpose ended. |
| `dpdpa_section_13` | §13 | Grievance redressal for non-compliance. |

## Brazil, Canada, Australia, Singapore, South Africa

| ID | Statute | User assertion |
|----|---------|----------------|
| `lgpd_article_18` | LGPD Art. 18(VI) | Delete my personal data. |
| `pipeda` | PIPEDA | Challenge compliance / deletion under PIPEDA. |
| `quebec_law_25` | Law 25 | Delete under Quebec private-sector rules. |
| `privacy_act_app_11` | APP 11.2 | Destroy or de-identify personal information no longer needed. |
| `pdpa_sg_16` | PDPA §16 | Correct inaccurate data. |
| `pdpa_sg_22` | PDPA §22 | Withdraw consent and cease processing. |
| `popia_section_24` | POPIA §24 | Request correction or deletion. |

## Recipe authoring rule

Pick the **strongest basis the user plausibly has** given `jurisdiction` and `applicable_us_states` in the identity profile. UI shows plain English; YAML stores machine IDs from this table.
