---
name: linux-user-tools
description: Manages explicit user-wide tools on Linux or WSL via official self-upgrading binaries or user-level mise. Use only for requested global tool changes.
---

# Linux User Tools

Explicit-only owner of user-wide tools on Linux or WSL. Inspecting
`command -v`, `mise ls -g`, `~/.local/bin`, `~/.config/mise/config.toml`, and
official Linux install documentation proceeds without asking.

## Scope routing

- Not an explicit user-wide request: hand off to `missing-tools` for a
  one-shot need or hand off to `project-dev-tools` for a project tool.
- Native Windows target: hand off to `windows-user-tools`.
- Request names a channel outside official per-user binaries and user-level
  mise (such as system `apt` or Homebrew): Block: no skill owns that channel.
  Report the supported route and end without changes.

## Channel selection

1. Inspect `command -v <tool>`, `mise ls -g`, and `~/.local/bin`. If the tool
   is already installed in one channel, keep it there; for an install request
   on an existing tool, make no change and report the upgrade command.
2. For a new install, read the tool's official Linux install docs. When they
   offer a rootless per-user install (such as `~/.local/bin`) with a built-in
   self-updater, use the **Self-upgrading binaries** path below (including
   when installing `mise` itself).
3. Otherwise use **User-level mise** below.

## Self-upgrading binaries

The tool owns its own updates, so a second manager would fight its updater.

- Install with the official rootless installer or release asset into the
  documented per-user directory. Verify the published checksum or signature
  when provided, and report when the upstream publishes none.
- Skip shell-profile edits (for example `UV_NO_MODIFY_PATH=1`); if the
  installer has no opt-out flag, install the official release asset directly.
- Upgrade with the tool's self-upgrade command; remove using the official
  uninstall files list.
- If the install directory is not on `PATH`, report it and leave shell
  startup files unchanged.

## User-level mise

If `mise` is not installed, Block: installing `mise` is separate machine setup
unless explicitly requested via its official per-user installer. Report it and
end without changes.

Choose an exact version and verified backend (`core:`, `packslip:`, `aqua:`,
`github:`/`gitlab:`; inspect with `mise tool <tool> --backend`) following the
backend and supply-chain rules in `project-dev-tools`. Manage global pins in
`~/.config/mise/config.toml`:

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
- No floating versions such as `latest` and no `asdf:`, `vfox:`, or `ubi:`
  backend in user-level mise, because unpinned or unverified plugins break
  reproducibility and supply-chain verification.
- No edits to project manifests (`mise.toml`, `mise.lock`, task recipes,
  language locks), shell startup files, or native Win32 `PATH`, because those
  belong to project owners, the user's shell setup, or Windows.

## Done when

- For a self-upgrading binary, `command -v <tool>` resolves to the documented
  per-user directory, the tool reports its version, and the report names its
  channel, self-upgrade command, and removal command.
- For user-level mise, `mise ls -g` shows the exact pinned version, the
  resolved executable reports that version, and the report names the backend,
  upgrade command, and removal command.

Canonical reference: [mise configuration](https://mise.jdx.dev/configuration.html#global-config-config-mise-config-toml).
