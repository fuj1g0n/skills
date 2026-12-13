# skills

Home for everything involved in developing agent skills that reproduce
@fuj1g0n's development environment and process: the research
([docs/research/](docs/research/)) and the resulting skills
(`skills/`), which are the deliverables.
The repository ships both an [Agent Plugins 1.0](https://agent-plugins.org/)
manifest (`plugin.json`) for GitHub Copilot, VS Code, and OpenAI Codex and a
[Claude Code plugin](https://code.claude.com/docs/en/plugins/manifest-reference)
manifest (`.claude-plugin/plugin.json`) over the same `skills/` tree.
Distribution format and consumption management are independent: consume this
package through a SHA-pinned native marketplace (remote or user-level local),
direct client plugin install, or plain Agent Skill tools (`gh skill`,
`npx skills`).
Format portability does not guarantee support for every component in every
tool.

Not every investigation yields a skill; research snapshots are kept as
records either way.

## Skills

| Skill | Purpose | Adapted from |
|-------|---------|--------------|
| [skill-management](skills/skill-management/SKILL.md) | Operational rules: Agent Plugins 1.0 + Claude manifest parity, SHA-pinned native consumption, compatibility exceptions, full-SHA pinning | original (concepts from mizchi/skills skill-selector) |
| [skill-authoring](skills/skill-authoring/SKILL.md) | Quality rules for writing skills: authoring contract, narrow description discipline, explicit-source validation, and behavior evaluation | original (adapted from [ryoppippi/dotfiles](https://github.com/ryoppippi/dotfiles), [obra/superpowers](https://github.com/obra/superpowers), [mizchi/skills](https://github.com/mizchi/skills), all MIT; concepts from [anthropics/skills](https://github.com/anthropics/skills), Apache 2.0) |
| [project-dev-tools](skills/project-dev-tools/SKILL.md) | Manage cross-platform project developer tools and environment through mise, preferring verified release backends such as `aqua:` | original |
| [missing-tools](skills/missing-tools/SKILL.md) | Recover one-shot missing commands without persistent mutation; route recurring and explicit global needs to their current owner | [ryoppippi/dotfiles](https://github.com/ryoppippi/dotfiles) |
| [linux-user-tools](skills/linux-user-tools/SKILL.md) | Manage explicit user-wide Linux/WSL tools, preferring official self-upgrading per-user binaries, otherwise user-level mise | [wcygan/dotfiles](https://github.com/wcygan/dotfiles) |
| [windows-user-tools](skills/windows-user-tools/SKILL.md) | Manage explicit user-wide native Windows tools, preferring official self-upgrading per-user installers, otherwise WinGet user scope | original |

Tool-management skills are named for scope, environment, and use case
(`project-*`, `linux-*`, `windows-*`), not for the package manager behind
them. Project development tools are managed through mise (`project-dev-tools`).
User-wide tools prefer an official self-upgrading per-user binary, otherwise
user-level mise on Linux or WSL and WinGet user scope on native Windows.
Toolchain skills may pin a task runner but do not define recipes.

Coding workflows, architecture design, technical writing, and domain
modeling/ADRs live outside this collection (for example in `pstack` and
`domain-modeling`).

## Install

### User-level plugin install

<details>
<summary>GitHub Copilot</summary>

Install directly from GitHub:

```sh
copilot plugin install fuj1g0n/skills
```

Direct `owner/repo` installs are deprecated in Copilot CLI. For SHA-pinned and
forward-compatible installs, declare `fuj1g0n/skills` with a full 40-character
commit SHA in a Copilot `marketplace.json` (see the
[Copilot marketplace reference](https://docs.github.com/en/copilot/reference/plugin-and-marketplace-reference))
and run:

```sh
copilot plugin marketplace add <marketplace-source>
copilot plugin install skills@<marketplace>
```

</details>

<details>
<summary>Claude Code</summary>

Inside a Claude Code terminal session (v2.1.337 or later), install directly at
user scope from GitHub:

```text
/plugin install fuj1g0n/skills
```

From your shell, install at user scope through a Claude marketplace that
references `fuj1g0n/skills`:

```sh
claude plugin install skills --marketplace <marketplace-source>
```

</details>

<details>
<summary>OpenAI Codex</summary>

Codex CLI installs plugins from a marketplace and has no direct non-marketplace
install command. Reference `fuj1g0n/skills` in a Codex marketplace
(`.agents/plugins/marketplace.json`) and run:

```sh
codex plugin marketplace add <marketplace-source>
codex plugin add skills@<marketplace>
```

Omit `codex plugin marketplace add` when the entry lives in the auto-discovered
personal `~/.agents/plugins/marketplace.json`.

</details>

### User-level plain Agent Skill install (any compatible client)

<details>
<summary>gh skill install</summary>

Install an individual skill at user scope with `gh skill install`. Set
`--agent` to your client (such as `github-copilot`, `claude-code`, `codex`,
`cursor`, or `universal`) and `--pin` to a commit SHA:

```sh
gh skill install fuj1g0n/skills skills/<name> --scope user --agent <agent> --pin <full-40-char-sha>
```

Omit `--agent` for the default (`github-copilot`), or pass `--dir <path>` to
target a custom user skills directory.

</details>

Record compatibility failures and workarounds in the affected consumer.

## Development

The [instruction scopes](docs/design/skill-instruction-scopes.md) separate
reusable adopter workflows from this repository's maintenance procedures
and consumer-specific configuration.
Read [AGENTS.md](AGENTS.md) for contributor instructions.

Development tools and tasks are defined in `mise.toml` and pinned in
`mise.lock`, including the npm dependency graph under `.mise/locks/`.

```sh
mise trust
mise install
mise run audit   # manifest parity and skill contract audit
mise run lint    # Markdown lint
```

### Evaluation profile

This collection's behavior-evaluation profile is a maintainer choice.
It is not a requirement for users of the distributed skills.
Run each required scenario with fresh agents on both targets:

| Target model | Effort |
| --- | --- |
| Claude Opus 5.5 | `medium` |
| GPT-6.3 Astra | `medium` |

Use the [shared evaluation method](skills/skill-authoring/references/testing-skills.md).
Report unavailable targets as unverified. Mechanical checks or repeated runs
on one model do not satisfy this cross-model profile.
Publish only when requested. A release does not itself update any consumer.

## Documentation

[docs/](docs/index.md) is an Open Knowledge Format (OKF) v0.2 bundle.
