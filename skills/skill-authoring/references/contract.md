# Authoring Contract

How a skill moves control and states its limits. Current frontier models
follow skill text closely: stacked cautions cause unnecessary approval pauses,
ambiguous verbs block work, rigid recipes constrain judgment, and generic
verification prompts add checking the model already does. The contract keeps
skill text lean, direct, and unambiguous. Rule IDs refer to
[contract-rules.tsv](contract-rules.tsv), which `scripts/audit.sh` enforces;
this file explains them.

Sources:
[Anthropic prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices),
[Prompting Claude Fable 5.2](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2),
[Prompting Claude Sonnet 5.5](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-5),
[OpenAI: Using GPT-6.3](https://developers.openai.com/api/docs/guides/latest-model),
[OpenAI: Rethinking skills and prompts for GPT-6 Astra](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra),
[Google: Prompt design strategies](https://aistudio.google.com/docs/prompting-strategies).

## Contents

- Transfer verbs
- Autonomous scope and obstacles
- Sections
- Descriptions
- Rule notes

## Transfer verbs

Four phrases move control out of a workflow. Each has one meaning.

| Verb | Write | Executor does |
|---|---|---|
| Ask | Ask the user to approve/decide X, presenting Y. | Ends the turn with Y ready to review and one decision. |
| Hand off | Hand off to `<skill>` when ... | Loads that skill and continues in the same turn. Not a pause. |
| Block | Block: condition. Report evidence and end without changes. | Leaves the blocked action untouched; only a separate explicit decision lifts it. |
| Done when | `## Done when` bullets | Keeps working until every bullet holds. |

Placement rules:

- Name the read-only and reversible steps that proceed without approval; vague
  encouragement to "act freely" still leaves cautious models pausing.
- Put an Ask where its artifact exists: after the plan, diff, or candidate
  it presents, and before the first irreversible action. An Ask before the
  work is ready makes the user approve something they cannot review.
- An Ask is for irreversible, architecture-changing, product, or credential
  decisions. Keep at most two per skill (C10). A request that already
  authorizes the workflow is a precondition, not a second Ask.
- Replace `ask when unclear` with a stated default that the final report
  names (C11). If no default is defensible, the decision is a real Ask with
  an artifact.
- `stop` (C03, C04) and bare `confirm` (C05) are ambiguous between asking
  the user and handing off. Use a verb above, or "verify" for checking
  external state.

## Autonomous scope and obstacles

- **Match freedom to fragility.** Give goals, boundaries, and observable
  completion criteria for context-dependent work; reserve exact step-by-step
  commands for fragile or irreversible operations.
- **Separate ordinary obstacles from deliberate blockers.** Transient errors,
  timeouts, or failing probes are diagnosed and worked around (retry within a
  bound or change approach). Reserve `Block` for deliberate policy, ownership,
  or missing-capability boundaries.
- **Handle partial blockers cleanly.** When a blocker affects only part of a
  task, finish independent unblocked work and report what could not be
  completed and why.

## Sections

- `## Done when` (required, C07): observable end state, for example a
  command result, a file property, or a deploy directory. It replaces
  generic self-checking steps (C06); the executor already checks its own work.
- `## Invariants` (when absolute rules exist, C08): one bullet per rule,
  each with its scope, any explicit exception, and its reason ("because ...",
  C09). Workflow steps refer to an invariant instead of restating it. Reserve
  invariants for rules whose violation is unsafe, irreversible, or breaks an
  ownership boundary; make everything else a workflow default.
- No uppercase emphasis (C01), role prompt (C02), or instructions asking the
  model to print its internal reasoning in the response. The reason carries
  the weight, and frontier models reason internally.
- Skills are deployed away from this repository, so cite no repository
  decision records (C15); state the rule itself.
- Keep required evaluation models and effort settings in the adopter's
  project policy, not in shared instructions. Citations are not runtime
  requirements. Use [testing-skills.md](testing-skills.md) for the method.

Good:

```markdown
## Invariants

- No floating versions such as `latest`, because an unpinned tool is a
  different tool on the next run.

## Done when

- `mise ls --current` shows the exact pinned version.
```

Bad:

```markdown
## Avoid

- NEVER use latest.

7. Self-review everything and double-check before finishing.
```

## Descriptions

One sentence of what the skill does and one of when to use it, about
15-25 words, third person, narrow triggers only, no workflow summary. Clients
truncate long skill catalogs, and broad nouns cause irrelevant loads. Cover
the exact symptoms, error messages, or tool names that require this skill.
No pressure language (C12): models that follow instructions closely
overtrigger on it. A skill meant for explicit requests says so plainly:
"Use when the user explicitly asks to ...".

```yaml
# Good: narrow triggers, what + when
description: Creates and validates Postgres schema migrations. Use when adding or changing a migration, or reviewing its rollout.
# Bad: broad nouns cause irrelevant loads
description: Creates and validates Postgres schema migrations. Use when working with databases, queries, models, or persistence.
# Bad: workflow summary; agent may follow this instead of the body
description: Use when committing - stages hunks one by one, generates a message, then pushes.
```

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
