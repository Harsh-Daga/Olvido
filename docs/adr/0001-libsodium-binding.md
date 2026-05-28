# ADR 0001: Use dryoc instead of sodiumoxide for vault crypto

## Status

Accepted (2026-05-28)

## Context

Charter Part E specifies `sodiumoxide OR dryoc` for libsodium-compatible crypto (vault `secretstream`, Argon2id is separate via `argon2` crate). The identity vault requires:

- Secretstream-style authenticated encryption (XChaCha20-Poly1305)
- Secure memory handling and zeroization on lock/panic-close
- Minimal native/C build complexity for reproducible releases

`sodiumoxide` was **deprecated and archived** in 2022; RustSec treats it as unmaintained except critical security patches.

## Decision

Use **`dryoc`** (pure Rust, libsodium-compatible Classic API) for vault encryption primitives.

Use **`argon2`** crate for passphrase KDF (charter: Argon2id m=64MB, t=3, p=1 minimum).

## Consequences

**Positive**

- No bundled libsodium C compile in CI (simpler cross-platform builds)
- Active maintenance (releases through 2026)
- Protected memory helpers align with N10 panic-close zeroization

**Negative**

- Not 100% libsodium API parity — verify `secretstream` equivalents before implementation
- Smaller ecosystem than sodiumoxide had at peak — mitigated by narrow use case

## Alternatives considered

| Option | Rejected because |
|--------|------------------|
| sodiumoxide | Deprecated, archived |
| libsodium-sys direct | C toolchain burden; dryoc already pure Rust |
| RustCrypto AEAD only | Would reassemble secretstream semantics manually |

## Verification

Before vault ships: unit test that vault ciphertext round-trips; forensic grep test that no plaintext key material appears under `~/.config/olvido/` (charter Week 2 audit).
