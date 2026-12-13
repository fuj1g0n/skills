# Authoring Contract

How a skill moves control and states its limits. Rule IDs refer to
[contract-rules.tsv](contract-rules.tsv), which `scripts/audit.sh` enforces;
this file defines the structural rules behind them.

## Contents

- Calibrate against current official prompting guides
- Transfer verbs
- Sections
- Descriptions
- Rule notes

## Calibrate against current official prompting guides

Model capabilities and instruction-following behavior shift across releases.
Before authoring or substantially revising a skill, consult the current
official prompting guides from Anthropic, OpenAI, and Google and adjust what
the skill specifies (granularity, gates, autonomous scope, descriptions,
verification, and phrasing) to match current models:

- Anthropic: [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
  and [Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- OpenAI: [Prompt engineering](https://developers.openai.com/api/docs/guides/prompt-engineering)
  and [Latest model guide](https://developers.openai.com/api/docs/guides/latest-model)
- Google: [Gemini prompt design strategies](https://ai.google.dev/gemini-api/docs/prompting-strategies)

Remove instructions, guards, or workarounds written for earlier models when
current guides indicate they are unnecessary or counterproductive.

## Transfer verbs

Four phrases move control out of a workflow. Each has one meaning.

| Verb | Write | Executor does |
|---|---|---|
| Ask | Ask the user to approve/decide X, presenting Y. | Ends the turn with Y ready to review and one decision. |
| Hand off | Hand off to `<skill>` when ... | Loads that skill and continues in the same turn. Not a pause. |
| Block | Block: condition. Report evidence and end without changes. | Leaves the blocked action untouched; only a separate explicit decision lifts it. |
| Done when | `## Done when` bullets | Keeps working until every bullet holds. |

Placement rules:

- State which read-only and reversible steps proceed without approval.
- Put an Ask where its artifact exists, after the reviewable plan, diff, or
  candidate is ready and before the first irreversible action.
- Reserve Ask for irreversible, architecture-changing, product, or credential
  decisions. Keep at most two per skill (C10). A request that already
  authorizes the workflow is a precondition, not a second Ask.
- Replace `ask when unclear` with a stated default that the final report
  names (C11). If no default is defensible, use an Ask with an artifact.
- `stop` (C03, C04) and bare `confirm` (C05) are ambiguous between asking
  the user and handing off. Use a verb above, or "verify" for checking
  external state.
- Distinguish ordinary obstacles (diagnose and recover or change approach)
  from deliberate Block conditions; when a blocker affects only part of a
  task, finish independent work and report what stayed blocked.

## Sections

- `## Done when` (required, C07): observable end state (command output, file
  property, or deployment state). Avoid generic self-checking steps (C06).
- `## Invariants` (when absolute rules exist, C08): one bullet per rule,
  each stating its scope, any exception, and its reason ("because ...", C09).
  Workflow steps refer to an invariant instead of restating it. Reserve
  invariants for rules whose violation is unsafe, irreversible, or crosses an
  ownership boundary; make everything else a workflow default.
- No uppercase emphasis (C01) or role prompt (C02). State the task and the
  reason plainly.
- Skills are deployed away from this repository, so cite no repository
  decision records (C15); state the rule itself.
- Keep required evaluation models and effort settings in the adopter's
  project policy, not in shared instructions. Use
  [testing-skills.md](testing-skills.md) for the method.

## Descriptions

Write what the skill does and when to use it in third person, concise with
narrow triggers and no workflow summary. Cover the exact symptoms, error
messages, or tool names that warrant loading the skill, without pressure
language (C12). For explicit-only skills, state that plainly.

## Rule notes

- Fenced blocks, inline code, and frontmatter are exempt from pattern
  rules, so quoted examples do not trip them. The handoff check (C13) reads
  inline code to resolve the target skill name.
- Warnings never fail the audit; review each one. A fail-level finding
  exits 1.
- `exclude-path` rows in `contract-rules.tsv` can exempt vendored upstream
  files by relative path when needed.
- Adding a rule: add a row to `contract-rules.tsv`, a positive and a
  negative fixture to `scripts/test-audit.sh`, and a note here if the
  reason is not obvious from the message.
