---
name: windows-user-tools
description: Manages explicit user-wide native Windows tools via official self-upgrading installers or WinGet user scope. Use only for requested global Windows tool changes.
---

# Windows User Tools

Explicit-only owner of user-wide tools on native Windows. Searching and
inspecting `winget`, `Get-Command`, and official Windows install documentation
proceed without asking.

## Scope routing

- Not an explicit user-wide native Windows request: hand off to
  `missing-tools` (one-shot), hand off to `project-dev-tools` (project tool),
  or hand off to `linux-user-tools` (Linux or WSL).
- Request names Scoop, Chocolatey, or mise as the Windows user-wide manager:
  Block: no skill owns that channel. Report the supported route and end
  without changes.

## Workflow

1. Inspect `winget search <name>`, `winget --info`,
   `winget list --id <id> -e`, and `Get-Command <tool>` (from WSL, call
   `winget.exe` and `powershell.exe -NoProfile -Command ...`). If the tool is
   already present in one channel, keep it there; for an install request on an
   existing tool, make no change and report the available upgrade.
2. For a new install, read the tool's official Windows install docs. When they
   offer a non-elevated per-user installer with a built-in updater, follow
   **Self-upgrading installers** below even if WinGet lists it.
3. On the WinGet path, if device policy blocks WinGet, Block: report the
   policy and end without changes.
4. Inspect `winget show --id <id> -e --scope user` for installer type and
   dependencies. Prefer `portable`, `msix`, or `msi`; `exe`, `inno`,
   `nullsoft`, and `burn` installers can still require elevation.
5. If no user-scope installer exists or a dependency needs machine scope,
   Block: report it and end without changes. Otherwise install with
   `--scope user`; upgrade and remove by ID:

   ```powershell
   winget show --id <id> -e --scope user
   winget install --id <id> -e --scope user
   winget upgrade --id <id> -e
   winget uninstall --id <id> -e
   winget list --id <id> -e
   ```

Portable packages install under `%LOCALAPPDATA%\Microsoft\WinGet\Packages`
with shims in `%LOCALAPPDATA%\Microsoft\WinGet\Links`. When a configuration
repository declares the user's WinGet packages (`winget export` or
`winget configure`), edit that source first and apply from it.

## Self-upgrading installers

The tool owns its own updates, and WinGet reads the Windows app list, so a
second channel misreports or replaces it.

- Run the official non-elevated per-user installer or release asset as the
  current user. Verify the published checksum or signature when provided, and
  report when upstream provides none.
- Upgrade with the tool's self-upgrade command; remove with official
  uninstall instructions.
- If the install directory is not on user `PATH` afterward, report it and
  leave `PATH` unchanged.

## Invariants

- No global change inferred from a project need or missing command, because
  user-wide state outlives the request and affects every project.
- No tool managed through two channels, because each channel overwrites or
  misreads the other's version.
- No machine-scope install, elevation, or Scoop, Chocolatey, or mise global
  configuration on native Windows, because machine state requires
  administrator approval and extra channels sit outside device management.
- No manual edits to user or system `PATH`, because installers and WinGet own
  the entries they add.

## Done when

- For WinGet, `winget list --id <id> -e` shows the requested version and
  `Get-Command <tool>` resolves under the user profile.
- For a self-upgrading installer, `Get-Command <tool>` resolves to the
  documented user directory and reports its version.
- The report names the channel, package ID or installer type, upgrade
  command, and removal command.

Canonical references: [WinGet install](https://learn.microsoft.com/windows/package-manager/winget/install)
and [WinGet scope troubleshooting](https://learn.microsoft.com/windows/package-manager/winget/troubleshooting#scope-for-specific-user-vs-machine-wide).
