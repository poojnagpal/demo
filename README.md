# feature-flag-removal-sandbox

`feature-flag-removal-sandbox` is a local-only pnpm monorepo that simulates a messy internal production codebase with feature flags scattered across apps, services, and shared packages.

It is intended for testing workflows that need to:

- list feature flags from a central registry
- inspect references across a codebase
- trigger cleanup for a selected flag
- prepare a PR with the resulting changes

The repository is intentionally realistic rather than polished. It includes:

- a Next.js marketing and operations web app
- a React + Vite admin app
- an Express API
- a TypeScript worker
- shared feature flag, analytics, and utility packages
- inconsistent aliases and stale flag references to make cleanup work non-trivial
- docs, config, tests, and TODO comments that still mention already-launched rollouts

## Workspace layout

```text
apps/
  web/
  admin/
services/
  api/
  worker/
packages/
  feature-flags/
  analytics/
  shared/
docs/
scripts/
```

## Getting started

```bash
pnpm install
pnpm dev
```

Useful commands:

```bash
pnpm lint
pnpm test
pnpm typecheck
pnpm flags:list
pnpm flags:refs --flag new_checkout
pnpm flags:remove --flag new_checkout --permanent true
```

Feature-flag tooling behavior:

- `pnpm flags:list` prints each registry entry with `key`, `owner`, `status`, inferred `type`, and `permanentValue` when that field exists.
- `pnpm flags:refs --flag <flagKey>` scans the repository and prints human-readable matches grouped by file.
- `pnpm flags:refs` also checks obvious variants already used in this repo, including `new_checkout` / `new-checkout`, `search_reranker_v1` / `SEARCH_RERANKER_V1` / `process.env.SEARCH_RERANKER_V1`, and `legacy_referrals_flow` / `referrals.revamp`.
- `pnpm flags:remove --flag <flagKey> --permanent true|false` currently validates inputs and prints the planned cleanup steps without editing files.

## Feature flags

The canonical flag registry lives at `packages/feature-flags/registry/flags.json`.

The registry currently includes 12 flags:

- Safe to remove: `new_checkout`, `admin_bulk_actions_v2`, `invoice_pdf_redesign`, `search_reranker_v1`, `legacy_referrals_flow`, `new_user_onboarding_experiment`
- Still active: `ops_disable_email_sends`, `worker_shadow_mode`, `api_read_replica_rollout`
- Alias or variant forms: `new-checkout`, `SEARCH_RERANKER_V1`, `referrals.revamp`

These flags now show up in intentionally inconsistent ways across the monorepo:

- Web: checkout rendering, onboarding messaging, invoice export copy, search config reads
- Admin: bulk action footer branches, referrals maintenance tools, safety badges
- API: checkout route logic, email suppression, search config responses, health metadata
- Worker: shadow mode processing, reranker env checks, legacy referrals job handling
- Analytics: wrapper helpers, old event names, and exposure tracking
- Tests and docs: stale aliases and cleanup notes that no longer match current product reality

## Notes

- Everything uses mock data and local behavior only.
- There is no authentication.
- There is no database.
- The flag removal scripts are intentionally lightweight scaffolds for future automation work.
- `ops_disable_email_sends`, `worker_shadow_mode`, and `api_read_replica_rollout` should be treated as active operational flags, not cleanup candidates.
