# Changelog

[简体中文](CHANGELOG.md) ｜ **English**

Format follows Keep a Changelog; version numbers follow SemVer.

## [0.1.3] — 2026-12-01

### Security

- Removed the demo-account/initial-password string that was shipped in build output through the i18n dictionary (dead `demoNote` key); the repo now contains no plaintext account passwords.
- `scripts/en-scan.mjs` no longer ships a default password: `EASY_SCAN_PASS` or `ADMIN_PASSWORD` is required; it exits when absent.
- Community `SEED_DEMO` now defaults to `false`: a fresh deployment no longer seeds demo projects automatically; set `SEED_DEMO=true` explicitly if you want demo data (existing installations are unaffected).

### Added

- Build-time secret gate `scripts/check-dist-secrets.mjs`: scans `dist` for hardcoded password assignments, known dev defaults, cloud keys, private-key blocks and "password word + weak digits"; fail-closed (missing target, empty output, unreadable/invalid allowlist all fail); logs only rule name + masked excerpt; supports `.secret-gate-allowlist` path allowlist for third-party base64 false positives.
- Wired into CI (after build) and `deploy/Dockerfile.web.community` (image build); a hit fails the build.

## [0.1.2] — 2026-11-30

### Removed

- Per-item transcribed VDA Automotive SPICE PAM-derived BP/WP catalogs from the process library (copyrighted); the process skeleton (ID/name/purpose summary) remains.

### Added

- Customer-supplied PAM catalog import (server-side): `PAM_CATALOG_PATH` or `server/data/pam-catalog.json` (loaded on first DB init; first existing file wins; Compose can mount it read-only). The repo ships and loads no catalog content; the UI reads from the server database.

### Changed

- HARA "ASIL table" replaced by a calculator that derives ASIL from S/E/C; the standard table layout is no longer rendered. Logic is implemented independently per ISO 26262-3 methodology.
- Legal notice in README; historical-release note in SECURITY.md; `asil.ts` comments rewritten in methodology wording.

## [0.1.1] — 2026-11-30

### Security

- Upgraded editor dependencies `@tiptap/*` to 3.35.1, clearing the `@tiptap/core` moderate advisory
  (mergeAttributes prototype pollution).
- Disabled StarterKit 3's built-in Link / Underline to preserve v0.1.0 behavior (pasted URLs are not auto-linked).

## [0.1.0] — 2026-11-27

The first self-hostable version.

### Included

- Local account system: the administrator is created on first launch, with no factory default password; administrators can create/disable users and reset passwords.
- Projects and members, A-SPICE process tree and work products, requirements/traceability matrix, reviews and electronic signatures.
- Hash-chained audit trail (verifiable), change request / problem resolution / configuration management views.
- Basic FMEA; functional safety domain: HARA, safety requirement chain (SG/FSC/TSC), FMEDA, FTA, DFA, Safety Case, confirmation measures, safety plan.
- CSV / JSON export; bilingual UI.
- One-command self-hosting with Docker Compose (PostgreSQL 16 + Node API + nginx static frontend).

### Not included (commercial edition capabilities)

- Standards and regulatory content library (this repository contains no standards text).
- AI scaffolding and AI assistant.
- Cross-product collaboration (BOM / 3D model library).
- Multi-tenancy, trial provisioning, billing.

### Notes

- Demo data consists of fictional cases and is only for exploring the UI; disable it with `SEED_DEMO=false`.
- Audit and signatures are engineering traceability mechanisms; they are not equivalent to a certification body's conclusion.
- SheetJS is vendored in this repository (`vendor/`), so installs and builds do not depend on an external CDN.
