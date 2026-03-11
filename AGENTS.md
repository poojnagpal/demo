# AGENTS.md

This repository is designed for coding agents and internal automation that need a stable playground for feature-flag cleanup workflows.

## Commands

Install dependencies:

```bash
pnpm install
```

Run the workspace in development mode:

```bash
pnpm dev
```

Run linting:

```bash
pnpm lint
```

Run tests:

```bash
pnpm test
```

Run typechecking:

```bash
pnpm typecheck
```

## Feature flag scripts

List all flags:

```bash
pnpm flags:list
```

This reads `packages/feature-flags/registry/flags.json` and prints each flag with key metadata. If `type` is absent in the registry, the script prints a deterministic inferred type.

Inspect references for a flag:

```bash
pnpm flags:refs --flag <flagKey>
```

This performs a local repository scan and groups matches by file. It also searches obvious in-repo variants such as alias keys and env-style references.

Prepare a future flag removal flow:

```bash
pnpm flags:remove --flag <flagKey> --permanent true
pnpm flags:remove --flag <flagKey> --permanent false
```

This currently validates arguments, confirms the flag exists in the registry, and prints the cleanup plan it would follow.

## Expectations for future automation

- Use `packages/feature-flags/registry/flags.json` as the source of truth.
- Treat alias-like keys as independent registry entries unless a workflow explicitly normalizes them.
- Keep cleanup changes local and reviewable.
- Do not add external feature flag providers.
