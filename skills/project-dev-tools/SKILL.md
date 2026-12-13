---
name: project-dev-tools
description: Manages project development CLIs and runtimes through mise. Use when initializing, adding, pinning, updating, removing, or activating project tools.
---

# Project Dev Tools

Manage project developer tools and environment variables through mise
(`mise.toml` or `.mise.toml` and `mise.lock`). Inspecting configuration, CI,
editor setup, and backend resolution (`mise tool <tool> --backend`) proceeds
without asking.

Aqua appears only as mise's `aqua:` backend, never as the standalone aqua CLI
or `aqua.yaml`.

## Scope contract

Own:

- exact version pinning for project CLIs and runtimes (`mise.toml`,
  `mise.lock`);
- project environment variables, activation, and shell, editor, and agent
  `PATH` visibility (keep native Windows paths native);
- install, lock, update, remove, diagnosis, backend choice, and supply-chain
  verification.

Do not own:

- task or recipe definitions (`justfile` recipes or mise `[tasks]`). Pinning
  `just` as a tool is in scope; editing recipes is ordinary repository work.
- language dependency graphs and locks (their language-local managers remain
  authoritative).

## Workflow

1. Inspect existing `mise.toml` or `.mise.toml`, `mise.lock`, CI, editor
   setup, and language-local managers. Preserve existing conventions.
2. Select an exact version and verified backend. Read
   [references/backends-and-supply-chain.md](references/backends-and-supply-chain.md)
   for backend priority (`core:`, `packslip:`, `aqua:`, `github:`/`gitlab:`)
   and corporate npm policy.
3. Update project-scoped mise config and lock data, install from the trusted
   source, and activate through mise for the shell, editor, and agent.
4. Run existing repository validation or task recipes without redefining them.

## Invariants

- No floating versions such as `latest`, because an unpinned tool resolves to
  a different artifact on later runs.
- No `asdf:`, `vfox:`, or `ubi:` backend, because they run unverified plugin
  code, fail on native Windows, or are deprecated.
- No standalone `aqua.yaml` beside mise, because mise's `aqua:` backend owns
  those recipes and a second manifest splits tool ownership.

## Done when

- Project mise configuration and lock data pin the exact version and backend.
- The installed tool reports that version from the expected executable
  location, and checksum or signature verification passed.
- A minimal command runs in the shell, IDE, and agent environment.
