---
name: missing-tools
description: Triages missing CLI commands and runs one-shot tools without persistent mutation. Use on command-not-found errors or unspecified install scope.
---

# Missing Tools

Own one-shot command recovery and scope triage, not persistent tool state.
Checking shell activation, inspecting project mise manifests, and running an
ephemeral one-shot command proceed without asking.

## Scope triage

1. Re-check the current shell; activation can reset between commands.
2. Classify the request. Default to one-shot when scope is unspecified, and
   note the recurring-tool option in the final report so recurring needs do
   not stay hidden behind ephemeral runs.
   - **one-shot:** continue below;
   - **recurring project tool:** hand off to `project-dev-tools`;
   - **explicit user-wide request:** hand off to `linux-user-tools` on Linux
     or WSL, or hand off to `windows-user-tools` on native Windows.

## One-shot execution

Reuse an already provisioned project environment first:

```sh
mise exec -- <command>
direnv exec . <command>
```

If the tool is not provisioned, run an exact ephemeral version (normally the
newest admitted release) under the backend policy in `project-dev-tools`:

```sh
mise exec <backend>:<tool>@<exact-version> -- <command>
```

For npm tools, use an already committed exact dependency and lockfile after
`npm ci`. If none exists, Ask the user to approve adding a persistent project
dependency, presenting the package, an admitted exact version, and the
manifest change under the `project-dev-tools` supply-chain policy.

## Invariants

- No global install or user configuration change, because one-shot recovery
  leaves no state for later sessions to inherit (an unactivated download cache
  from an exact ephemeral run is allowed).
- No project manifest, lockfile, or task recipe change, because persistent
  dependencies belong to `project-dev-tools` or the language manager.
- No floating `latest`, floating `npx` download, unpinned download, registry
  bypass, or verification downgrade, because each defeats the supply-chain
  policy.

## Done when

- The requested command ran through the project environment or an exact
  ephemeral version, and its output was reported.
- `git status` shows no manifest, lockfile, or recipe change.
