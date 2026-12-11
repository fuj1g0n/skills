---
type: Research Snapshot
---

# Agent skill packaging, provisioning, and user-level local marketplaces

Point-in-time snapshot, 2026-12-11. Supports `skill-management` and consumer
marketplace design across GitHub Copilot, Claude Code, and OpenAI Codex.
Primary sources fetched on the snapshot date; live CLI observations on
`GitHub Copilot CLI 1.0.124-3` (WinGet and Copilot App SDK bundle) are
marked as field observations. This file is immutable; a re-survey is a new
file.

## Question

How should reusable agent skills be packaged for broad consumption across
GitHub Copilot (GHCP), Claude Code, and OpenAI Codex, and how do user-level
and repository-level provisioning (including user-level local marketplaces
pointing to remote SHA-pinned GitHub plugins) work on each client?

## Sources

- Agent Plugins, [Agent Plugins 1.0 specification portal](https://agent-plugins.org/)
- GitHub Docs, [Agent skills](https://docs.github.com/en/copilot/concepts/customizations/agent-skills)
- GitHub Docs, [Plugins for GitHub Copilot](https://docs.github.com/en/copilot/concepts/customizations/plugins)
- GitHub Docs, [Plugin and marketplace reference](https://docs.github.com/en/copilot/reference/plugin-and-marketplace-reference)
- GitHub Docs, [GitHub Copilot CLI plugin reference](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-plugin-reference)
- GitHub Docs, [GitHub Copilot CLI configuration directory](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-config-dir-reference)
- GitHub Docs, [Creating and sharing a plugin marketplace on GitHub](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/create-and-share-plugin-marketplaces)
- GitHub Docs, [Configuring settings for GitHub Copilot in the cloud](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/configuring-agent-settings)
- VS Code Docs, [Agent plugin authoring reference](https://code.visualstudio.com/docs/agents/reference/agent-plugin-reference)
- Claude Code Docs, [Plugin manifest reference](https://code.claude.com/docs/en/plugins/manifest-reference)
- Claude Code Docs, [Marketplace reference](https://code.claude.com/docs/en/plugins/marketplace-reference)
- Claude Code Docs, [Plugin loading reference](https://code.claude.com/docs/en/plugins/loading)
- Claude Code Docs, [Create a marketplace](https://code.claude.com/docs/en/plugins/create-marketplace)
- Claude Code Docs, [Publish and distribute a plugin](https://code.claude.com/docs/en/plugins/publish)
- OpenAI Developers, [Package your plugin](https://developers.openai.com/plugins/build/plugins)
- ChatGPT Learn, [Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)
- ChatGPT Learn, [Plugin management](https://learn.chatgpt.com/docs/enterprise/plugin-management)
- Microsoft APM, [Package Types](https://microsoft.github.io/apm/reference/package-types/)
- Microsoft APM, [Install plugins](https://microsoft.github.io/apm/consumer/install-plugins/)
- Microsoft APM, [apm install](https://microsoft.github.io/apm/reference/cli/install/)
- GitHub Changelog, [Dependabot version updates support Agent Package Manager](https://github.blog/changelog/month/11-2026/page/5/)
- Thoughtworks Technology Radar Vol. 35, [Agent Package Manager](https://www.thoughtworks.com/en-gb/radar/tools/agent-package-manager) and [Macro trends (Nov 2026)](https://www.thoughtworks.com/en-gb/insights/blog/technology-strategy/macro-trends-tech-industry-november-2026)

## Findings

### 1. Packaging formats and dual-manifest coexistence

- **Plain Agent Skills (`skills/<name>/SKILL.md`)** are the broadest portable
  floor. GitHub Copilot, Claude Code, Codex, Cursor, and OpenCode load them,
  and `gh skill`, `npx skills`, and APM install them without target refusal.
- **Agent Plugins 1.0 (root `plugin.json` with canonical `$schema`)** is
  supported natively by GitHub Copilot (CLI, App, VS Code), OpenAI Codex,
  and Cursor. Skills are discovered from `skills/` at fixed paths.
- **Claude Code** does not document support for Agent Plugins 1.0 root
  `plugin.json`; its manifest path is `.claude-plugin/plugin.json`.
- **Dual-manifest coexistence (`plugin.json` + `.claude-plugin/plugin.json`)**:
  - Per Agent Plugins spec section 5.1, Copilot CLI and VS Code give root
    `plugin.json` (with Agent Plugins `$schema`) precedence over
    `.claude-plugin/plugin.json`.
  - Codex reads root `plugin.json` as the portable entry point.
  - Claude Code reads `.claude-plugin/plugin.json` and shares the same
    root `skills/` directory.
  - Metadata (`name`, `version`, `description`, `author`, `repository`) is
    duplicated across the two files and requires an automated parity check
    to prevent drift.
- **APM precedence caveat**: APM classifies any package whose root
  `plugin.json` declares the Agent Plugins v1 `$schema` as a Portable Agent
  Plugin and natively registers it only when targets include `copilot`.
  Non-Copilot targets (such as `--target claude` or `--target codex`) are
  refused with exit code 1 and require a skill-subpath dependency such as
  `owner/repo/skills/<name>#<ref>` even when `.claude-plugin/plugin.json` is
  present.

### 2. Provisioning: user scope vs repository scope

| Client | Plain skill paths (user / repo) | Declarative repo plugin enablement | Trust and runtime limits |
| --- | --- | --- | --- |
| GitHub Copilot | `~/.agents/skills`, `~/.copilot/skills` / `.github/skills`, `.agents/skills`, `.claude/skills` | `.github/copilot/settings.json` (`extraKnownMarketplaces` + `enabledPlugins`) | Read by CLI and Cloud Agent; managed policies override local choices |
| Claude Code | `~/.claude/skills` / `.claude/skills` | `.claude/settings.json` (`extraKnownMarketplaces` + `enabledPlugins`) | Requires Workspace Trust approval; Anthropic-hosted cloud sessions do not add repo `extraKnownMarketplaces` |
| OpenAI Codex | `~/.agents/skills` / repo skill dirs | `.codex/config.toml` (`[plugins."<name>@<mkt>"] enabled = true`, plus optional `.agents/plugins/marketplace.json`) | Loaded for trusted projects only; IDE extension does not support plugins; workspace admin state overrides repo config |

- **Vendoring vs dependency pinning**: Unmanaged manual copying of third-party
  skills causes version drift and diff noise. Current practice converges on
  keeping repository-specific skills directly in the repository while managing
  external skills and plugins declaratively via SHA-pinned marketplaces or a
  lockfile manager (such as APM, which GitHub Dependabot added version-update
  support for in November 2026).
- **Marketplace ownership**: Marketplaces are normally separate shared
  repositories (platform/community catalogs, organization allowlists with
  `CODEOWNERS` and CI, author bundles, or personal dotfiles), not duplicated
  inside every consuming application repository, because marketplace `name`
  values must be unique per user environment.

### 3. Direct install and user-level local marketplaces across clients

| Client | Direct user-level plugin install (no marketplace) | User-level local marketplace behavior |
| --- | --- | --- |
| GitHub Copilot | Supported in CLI (`copilot plugin install OWNER/REPO`, subdir, Git URL, or local path -> `installed-plugins/_direct/`); VS Code supports `chat.pluginLocations` (Experimental) | Explicit registration only (`copilot plugin marketplace add <dir>` or `extraKnownMarketplaces` with `directory` source). No auto-scanned home convention path. |
| Claude Code | Claude-format plugins (`.claude-plugin/plugin.json`) load across sessions from `~/.claude/skills/<name>/` or per session via `--plugin-dir` / `--plugin-url`. `claude plugin install` requires `<plugin>@<marketplace>`. | Explicit registration only (`claude plugin marketplace add <dir>` or `extraKnownMarketplaces` `directory`/`file` source). No auto-scanned home convention path. |
| OpenAI Codex | Official workflow routes through a marketplace (no direct non-marketplace plugin install command documented). | Auto-discovers `~/.agents/plugins/marketplace.json` (root is `~`) and `$REPO_ROOT/.agents/plugins/marketplace.json`, plus explicit `codex plugin marketplace add <dir>`. Entries support `local`, `url`, `git-subdir`, and `npm` with `ref`/`sha`. |

- **Sharing `~/.agents/plugins/marketplace.json` across clients is not
  viable**: Codex expects `~`-relative paths plus `policy` and `category`
  fields, whereas GHCP and Claude Code require `owner` and resolve relative
  paths from the marketplace directory. Furthermore, APM deploys global native
  plugins under `~/.agents/plugins/<plugin>/` with a generated
  `~/.agents/plugins/.claude-plugin/marketplace.json`, so manual local
  marketplaces should live in a separate directory when APM is also used.

### 4. Field observations on `GitHub Copilot CLI 1.0.124-3` (2026-12-11)

Tested in isolated temporary `COPILOT_HOME` and `COPILOT_CACHE_HOME`
directories on Windows against both the WinGet binary and the Copilot Desktop
App SDK-bundled binary (`AppData\Local\copilot-sdk\cli\1.0.124-3\copilot.exe`,
distinct SHA-256 from WinGet):

- A local directory marketplace (`.github/plugin/marketplace.json`) referencing
  remote `github` sources pinned by full 40-character `sha` (both repo root
  `fuj1g0n/skills` and subdirectory `michael-denyer/pstack-claude`
  `plugins/pstack`) succeeded on `marketplace add`, `plugin install`,
  `marketplace update`, and `plugin list --json` without discarding plugins
  (resolving the earlier 1.0.104 limitation).
- Editing the local `marketplace.json` to a newer commit `sha` and running
  `copilot plugin update <name>` updated the installed tree on disk (verified
  by directory SHA-256 change).
- A fresh `copilot -p` session in an empty working directory discovered skills
  from both installed plugins (`skill-authoring` and `poteto-mode`) and
  retained both entries in `plugin list --json` after exit.
- Writing `extraKnownMarketplaces` (`directory` source) and `enabledPlugins`
  in `settings.json` alone, without running `copilot plugin install`, did not
  auto-install or load the plugin in `copilot -p`.
- **Unverified**: Copilot Desktop App GUI (`github.exe` Customize panel)
  rendering and UI-triggered refresh for a local `directory`-source
  marketplace were not visually tested.
