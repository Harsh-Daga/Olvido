# Recipe signing keys

Ed25519 public keys authorized to sign recipes are embedded in the desktop app build. Private keys are held offline by maintainers.

## v0.1 (placeholder)

| Maintainer | GitHub | Public key (hex) | Status |
|------------|--------|------------------|--------|
| TBD        | TBD    | TBD              | Key not yet generated |

## Key generation (maintainers only)

See `/tools/key-tools/` once implemented. Never commit private keys.

## Rotation

Future: `/recipes/key-rotation.json` manifest (v2). On compromise, publish advisory, bump revocation list in `/recipes/revoked.txt`, rotate embedded public key in next app release.
