# Feature Flag Cleanup Notes

This repository intentionally mixes:

- canonical flag keys
- legacy aliases
- string literals inside UI and service code
- helper-based checks through a shared package

The point is to give automation enough surface area to test:

- inventory generation
- usage discovery
- safe removal planning
- alias detection
- PR generation

Current scripts in `scripts/` are placeholders and only report metadata or likely references.

## Messy examples intentionally left in place

- `new_checkout` is effectively launched, but checkout UI and API code still branch on both `new_checkout` and `new-checkout`.
- `search_reranker_v1` is checked through helpers, while older code still reads `process.env.SEARCH_RERANKER_V1` and the alias key `SEARCH_RERANKER_V1`.
- `legacy_referrals_flow` still appears in stale docs and tests, and some admin analytics still emit `referrals.revamp` naming.
- `invoice_pdf_redesign` mostly affects copy now, but it still survives in web and admin UI branches.
- `ops_disable_email_sends` is an active safety kill switch and should not be removed casually.
- `worker_shadow_mode` is active and ambiguous because it changes whether background jobs mutate state.
- `api_read_replica_rollout` exists in metadata and only appears in a few backend checks; low reference count does not mean safe removal.

## Cleanup warnings

- TODO(flag-cleanup): remove the `new_checkout` alias checks after parity verification in checkout, API, and analytics.
- TODO(flag-cleanup): stop emitting `referrals.revamp` analytics names once legacy referrals links are finally deleted.
- TODO(flag-cleanup): collapse `invoice_pdf_redesign` copy branches after billing confirms the old PDF messaging is unused.
