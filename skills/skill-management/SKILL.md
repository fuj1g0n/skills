---
name: skill-management
description: Manages agent package distribution and consumption. Use when packaging, publishing, evaluating, adopting, updating, or removing skills or plugins in a project or user environment.
---

# Skill management

Identify the requested workflow: prepare a package, publish it, or change a
consumer. Read the applicable repository instructions and existing
configuration before choosing commands. Preparation does not authorize
publication, and publication does not require installing the package.

Prefer Agent Plugins for portable distribution (adding
`.claude-plugin/plugin.json` alongside root `plugin.json` when Claude Code
native loading is also needed). For consumption, prefer SHA-pinned native
client marketplaces (remote or user-level local) for plugins and SHA-pinned
native skill installers (such as `gh skill install --pin <full-40-char-sha>`)
for plain or selectively chosen skills. Do not introduce APM (`apm.yml` or
`apm install`). Package format and installer are independent decisions.

For writing skill content, use `skill-authoring` when available. Its absence
does not authorize installing another dependency or changing the task.

## Prepare or publish a package

1. Locate the producer's source, package manifest, and release instructions.
   Edit sources rather than installed copies.
2. For a new portable package, use the
   [Agent Plugins specification](https://agent-plugins.org/).
   Inspect the root `plugin.json`, declared components, and intended clients.
   When targeting Claude Code natively as well, co-locate
   `.claude-plugin/plugin.json` over the same `skills/` directory and enforce
   metadata parity in CI so both manifests cannot drift. Keep portable skills
   and MCP configuration separate from namespaced client-specific
   capabilities. Do not add an APM manifest (`apm.yml`) or wrapper installer
   metadata to a portable plugin.
3. Validate component paths, manifest parity, skill metadata, licenses, and
   required client capabilities using the producer's applicable checks.
4. For a publication request, follow that producer's branch, version,
   approval, and release policy. Publish the validated artifact at the
   requested reference. For preparation only, leave it unpublished.

Consumer pins and installations are separate work. Do not select a consumer
repository or update one merely because a producer changed.

## Adopt or update a package

1. Inspect existing skills and plugins for overlap. Read the candidate's
   instructions and license before adopting it. Modify upstream material
   only when its license permits that use.
2. Identify the actual consumer manifest, requested scope, selected tools,
   and current deployment owner. Follow symlinks to their maintained source.
   Use an existing configuration repository when the adopter has one.
3. If scope is unspecified, use project scope for project-specific work and
   user scope for a personal cross-project request. Otherwise default to
   project scope in the current repository and report that choice.
4. Select a full commit SHA by default. Use a release tag only when consumer
   policy permits it. Preserve explicitly selected targets instead of
   inferring tools from a portable format.
5. Change only that consumer's maintained source using the adopter's native
   channel:
   - **Plugin marketplace**: pin the repository entry in `marketplace.json` to
     a full 40-character commit SHA.
   - **Plain or selective skill**: record the full 40-character commit SHA in
     the consumer's `gh skill install --pin <full-40-char-sha>` command (or
     equivalent native installer policy).
   Do not introduce `apm.yml` or `apm install`; only touch another manager when
   working inside an existing repository whose explicit policy already mandates
   it.
6. If installation is requested, run the native command for the chosen channel
   and scope:

   | Channel | Default source | Command |
   | --- | --- | --- |
   | Native Copilot marketplace | `marketplace.json` (remote or local directory) | `copilot plugin install <plugin>@<marketplace>` (or `update`) |
   | Plain or selective skill | Consumer deployment script or skill dir | `gh skill install <owner>/<repo> <path> --pin <full-40-char-sha> --dir <target-dir> --force` |

   In GitHub Copilot CLI, `copilot plugin install <plugin>@<marketplace>` is
   synchronous and idempotent across fresh installs and SHA updates, so
   deployments can drive it directly from `marketplace.json` without uninstalling
   plugins or re-registering the marketplace first, and without relying on
   background `enabledPlugins` auto-install.
   For a manifest-only request, leave deployment unchanged and report that
   installation was not performed.
7. For an installation, verify registration and discovery of the required
   components in every selected tool. Report missing capabilities with the
   package revision, installer and runtime versions, and reproduction.
   A successful installer exit is not proof of component support.

For a compatibility fallback, record the affected package, tool, capability,
workaround, and revisit condition in the consumer's own documentation.
Keep one deployment owner per package, tool, and scope.

## Remove or transfer ownership

- To remove a skill from a producer, edit that producer's sources and follow
  the requested preparation or publication workflow.
- To remove a consumer dependency, change its maintained manifest or use
  its manager's scoped uninstall operation. Apply the removal only when
  requested, then check the selected tools for stale components.
- Before changing managers, identify the overlapping deployment and transfer
  ownership without removing deployments belonging to other tools or scopes.
- If removal is refused because files were modified, inspect the changes
  and preserve them before any separately authorized deletion. Do not
  silently discard local work.

## Invariants

- Edit maintained sources rather than downloaded or generated files, because
  managers overwrite outputs or refuse to remove modified copies.
- Keep one deployment owner per package, tool, and scope, because overlapping
  installations can shadow skills or execute hooks twice.
- Keep the requested workflow and scope unchanged, because publishing,
  consumer updates, and user-level installation have different effects.

## Done when

- For preparation, the requested artifact passes applicable producer checks.
  For publication, that validated artifact is available at the agreed
  reference. Neither requires an unrelated consumer update.
- For a consumer source change, the correct maintained manifest records the
  requested revision and targets. A manifest-only task leaves deployment
  unchanged.
- For installation, removal, or ownership transfer, the requested components
  are discoverable or absent as appropriate in each selected tool.
  Missing capabilities remain reported failures, not completed installations.
