---
name: user-tools
description: Manages explicit user-wide tools via official self-upgrading installers or user-level mise on Linux, WSL, and Windows. Use only for requested global tool changes.
---

# User Tools

Explicit-only owner of user-wide tools on Linux, WSL, and native Windows.
Inspecting `mise ls -g`, `mise config`, `command -v` (Linux or WSL) or
`Get-Command` (Windows), `~/.local/bin` or the documented user directory, and
official OS-specific installation documentation proceeds without asking.

## Scope routing

- Not an explicit user-wide request: hand off to `missing-tools` for a
  one-shot need or hand off to `project-dev-tools` for a project tool.
- Request names another user-wide package manager outside official per-user
  installers and user-level mise (such as `apt`, Homebrew, WinGet, Scoop, or
  Chocolatey): Block: no skill owns that channel. Report the supported route
  and end without changes.

## Channel selection

1. Inspect `mise ls -g` and `command -v <tool>` (Linux or WSL) or
   `Get-Command <tool>` (Windows). If the tool is already installed in one
   channel, keep it there; for an install request on an existing tool, make
   no change and report the upgrade command.
2. For a new install, read the tool's official installation docs for the
   target OS (Linux docs on Linux or WSL; Windows docs on native Windows).
   When they offer a non-elevated per-user installer or binary (such as
   `~/.local/bin` on Linux or WSL, or a user-profile install on Windows) with
   a built-in self-updater, follow **Self-upgrading installers** below
   (including when installing `mise` itself).
3. Otherwise use **User-level mise** below.

## Self-upgrading installers

The tool owns its own updates, so a second manager would fight its updater.

- Run the official non-elevated per-user installer or release asset as the
  current user. Verify the published checksum or signature when provided, and
  report when upstream publishes none.
- On Linux or WSL, skip shell-profile edits (for example
  `UV_NO_MODIFY_PATH=1`); if the installer has no opt-out flag, install the
  official release asset directly.
- Upgrade with the tool's self-upgrade command; remove using the official
  uninstall instructions.
- If the install directory is not on `PATH` afterward, report it and leave
  shell startup files and Windows user or system `PATH` unchanged.

## User-level mise

If `mise` is not installed, Block: installing `mise` is separate machine
setup unless explicitly requested via its official per-user installer. Report
it and end without changes.

Choose an exact version and verified backend (`core:`, `packslip:`, `aqua:`,
`github:`/`gitlab:`; inspect with `mise tool <tool> --backend`) following the
backend and supply-chain rules in `project-dev-tools`. Keep native Windows
paths native. Manage global pins in mise's user configuration:

```sh
mise ls -g
mise use -g <backend>:<tool>@<exact-version>
mise upgrade <tool>
mise unuse -g <tool>
```

## Invariants

- No global change inferred from a project need or missing command, because
  user-wide state outlives the request and affects every project.
- No tool managed through two channels, because each channel overwrites or
  misreads the other's version.
- No machine-scope install, elevation, or unsupported user-wide manager
  (such as `apt`, Homebrew, WinGet, Scoop, or Chocolatey), because machine
  state requires administrator approval and extra channels fragment
  ownership.
- No floating versions such as `latest` and no `asdf:`, `vfox:`, or `ubi:`
  backend in user-level mise, because unpinned or unverified plugins break
  reproducibility, fail on native Windows, or bypass supply-chain
  verification.
- No edits to project manifests (`mise.toml`, `mise.lock`, task recipes,
  language locks), shell startup files, or Windows user or system `PATH`,
  because those belong to project owners, shell setup, or installers.

## Done when

- For a self-upgrading installer, `command -v <tool>` (Linux or WSL) or
  `Get-Command <tool>` (Windows) resolves to the documented user directory,
  the tool reports its version, and the report names its channel,
  self-upgrade command, and removal command.
- For user-level mise, `mise ls -g` shows the exact pinned version, the
  resolved executable reports that version, and the report names the backend,
  upgrade command, and removal command.

Canonical reference: [mise configuration](https://mise.jdx.dev/configuration.html#global-config-config-mise-config-toml).
