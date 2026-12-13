---
name: skill-management
description: Manages Agent Plugins and skills packaging and consumption. Use when packaging, publishing, installing, updating, or removing skills or plugins.
---

# Skill management

Identify whether the request is to prepare a package, publish it, or change a
consumer. Inspecting manifests, licenses, symlinks, installed components, and
running producer checks proceed without asking. Preparation does not authorize
publication, and publication does not authorize consumer pin updates or
installations.

Defaults when repository policy does not state otherwise:

- **Distribution:** ship an [Agent Plugins 1.0](https://agent-plugins.org/)
  root `plugin.json`, and co-locate `.claude-plugin/plugin.json` over the
  same `skills/` tree with CI metadata parity when targeting Claude Code.
- **Consumption:** use SHA-pinned native client marketplaces (remote or
  user-level local) for plugins, and SHA-pinned `gh skill install --pin <sha>`
  for standalone or selectively chosen skills. Do not introduce APM (`apm.yml`
  or `apm install`).

For writing skill content, hand off to `skill-authoring` when available.

## Prepare or publish a package

1. Locate the producer's source tree, manifests, and release instructions.
   Edit maintained sources, not installed copies.
2. Keep portable skills and MCP config separate from client-specific
   extensions. Do not add APM metadata to a portable plugin.
3. Run the producer's validation checks for manifests, component paths,
   frontmatter, and licenses.
4. For publication, follow the producer's branch, version, approval, and
   release policy at the requested reference. For preparation only, leave the
   artifact unpublished.

## Adopt or update a consumer

1. Check existing skills and plugins for overlap, and inspect the candidate's
   instructions and license before adoption. Modify upstream files only when
   the license permits it.
2. Identify the maintained consumer manifest, scope, selected tools, and
   deployment owner. Follow symlinks to their tracked source. If scope is
   unspecified, default to project scope in the current repository (or user
   scope for an explicitly personal cross-project request) and report the
   default.
3. Pin to a full 40-character commit SHA by default (use a release tag only
   when consumer policy allows it) and preserve explicitly selected tools.
4. Edit only the maintained consumer source for its native channel:
   - **Plugin marketplace:** pin the entry in `marketplace.json` to the full
     40-character commit SHA.
   - **Standalone or selective skill:** update the full 40-character commit
     SHA in the consumer's `gh skill install --pin <sha>` command or script.
   Touch another manager only inside a repository whose explicit policy
   already requires it.
5. Run installation only when requested; for manifest-only edits, leave
   deployment unchanged and say so.

   | Channel | Command |
   | --- | --- |
   | Native Copilot marketplace | `copilot plugin install <plugin>@<marketplace>` |
   | Plain or selective skill | `gh skill install <owner>/<repo> <path> --pin <40-char-sha> --dir <target-dir> --force` |

   `copilot plugin install <plugin>@<marketplace>` is synchronous and
   idempotent across fresh installs and SHA updates; do not rely on background
   `enabledPlugins` auto-install.
6. After installation, verify registration and component discovery in every
   selected client. If one client fails, still verify the remaining clients
   and report each failure with revision, installer/runtime versions, and
   reproduction; an installer exit code alone does not prove support.

Record any compatibility workaround (package, tool, capability, workaround,
removal condition) in the consumer's documentation.

## Remove or transfer ownership

- Remove a producer skill in the producer's source tree under its release
  policy.
- Remove a consumer dependency in its maintained manifest and apply the
  scoped uninstall only when requested, then verify stale components are gone.
- When transferring managers, remove overlap only for the targeted tool and
  scope. If removal is refused because files have local edits, preserve those
  changes and report them before any separately authorized deletion.

## Invariants

- Edit maintained sources rather than downloaded or generated files, because
  installers overwrite outputs or refuse to remove modified copies.
- Keep one deployment owner per package, tool, and scope, because overlapping
  installations shadow skills or execute hooks twice.
- Keep preparation, publication, manifest edits, and installation separated by
  the user's request, because each step has distinct blast radius.

## Done when

- Preparation passes producer checks without publishing; publication makes the
  validated artifact available at the requested reference.
- Consumer source edits record the requested revision and targets in the
  maintained manifest; manifest-only tasks leave deployment unchanged.
- Installation, removal, or ownership transfer is verified in every selected
  client, with missing capabilities reported explicitly as failures.
