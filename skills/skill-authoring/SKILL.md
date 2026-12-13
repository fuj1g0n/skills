---
name: skill-authoring
description: Guides authoring, editing, and auditing Agent Skills (SKILL.md). Use when creating, refining, testing, or auditing a skill or skill collection.
---

# Skill Authoring

Write and validate skills in the adopter's source repository. Reading
repository instructions, drafting or editing skill files, and running source
validators proceed without asking. Publication and consumer installation are
separate tasks; use `skill-management` when separately requested.

## When a new skill is warranted

Add a skill only when recurring work needs local policy, non-obvious
workflows, references, or scripts that load on demand. Otherwise extend an
existing skill. Every skill's metadata loads into every session, so extra
skills shrink description budgets and risk catalog truncation.

## Frontmatter

```yaml
---
name: skill-name
description: What the skill does and narrow triggers for when to use it.
---
```

- `name`: ≤ 64 chars, lowercase letters, numbers, and hyphens only; no
  `anthropic` or `claude`.
- `description`: ≤ 1024 chars hard limit; aim for ~15–25 words, third person,
  narrow triggers only, no workflow summary. Broad nouns cause irrelevant
  loads; workflow summaries make models skip the body. Full rules:
  [references/contract.md](references/contract.md) ("Descriptions").

## Body and progressive disclosure

Consult the current official prompting guides from Anthropic, OpenAI, and
Google (linked in [references/contract.md](references/contract.md)) and adjust
what the skill specifies (granularity, gates, autonomous scope, descriptions,
verification, and phrasing) to match current model capabilities. Match
freedom to fragility: state goals, boundaries, and observable completion
checks for context-dependent work, and reserve exact commands for fragile
steps.

- **~150 lines (soft limit):** treat root `SKILL.md` as a minimal router.
  Move conditional detail (platform notes, tables > ~30 lines, failure
  playbooks, examples) into `references/*.md` linked one level deep with the
  trigger condition.
- **~500 lines (hard ceiling):** split before reaching this. Keep per-run
  rules and chunks < ~20 lines inline.
- Link canonical documentation URLs or repository file paths instead of
  pasting copies. Put deterministic or fragile logic in `scripts/` so only
  stdout consumes context.

## Authoring contract

Read [references/contract.md](references/contract.md) before writing or
substantially editing a skill. It links the official Anthropic, OpenAI, and
Google prompting guides and defines the structural rules (`Ask`, `Hand off`,
`Block`, `## Done when`, `## Invariants`) that `scripts/audit.sh` enforces
through `references/contract-rules.tsv`.

When two skills overlap, cross-link by skill name (one canonical home) or
merge when neither earns its own trigger.

## Iteration 0 and behavior testing

After authoring or editing, reconcile `description` triggers against the
scope the body actually covers so models do not improvise missing steps.

When a change touches an Ask, an invariant, a `## Done when` bullet, or a
description, run the behavior evaluation in
[references/testing-skills.md](references/testing-skills.md) on the adopter's
selected models and runtimes. Other edits need source checks only.

## Auditing a collection

1. Run the adopter's source validator, or run the bundled validator against
   an explicit source collection (`AUTHORING_DIR` = this installed skill
   directory, `SOURCE_SKILLS_DIR` = directory of source skill folders):

   ```bash
   bash "$AUTHORING_DIR/scripts/audit.sh" "$SOURCE_SKILLS_DIR"
   ```

   It exits 1 on hard length flags or fail-level contract findings and 2 if
   the target argument is missing. Warnings require review, not failure.
2. Review flagged skills and cross-skill overlap against
   [references/audit-checks.md](references/audit-checks.md), checking
   descriptions with `rg -N '^description:' "$SOURCE_SKILLS_DIR"/*/SKILL.md`.
3. Fix findings and re-run the validator. Audit the adopter's source tree,
   not an installed copy.

## Done when

- The requested source changes pass the applicable source checks.
- Every description trigger maps to scope covered by the body (Iteration 0).
- When required, behavior evaluation passes on the selected targets, with
  unavailable targets reported as unverified.
- Publication, consumer pins, and installations remain unchanged unless
  separately requested.

## Attribution

- Workflow, frontmatter rules, and audit script adapted from
  [ryoppippi/dotfiles](https://github.com/ryoppippi/dotfiles)
  `skill-creator` and `skill-maintenance` (MIT).
- Description discipline and pressure testing adapted from
  [obra/superpowers](https://github.com/obra/superpowers) `writing-skills`
  (MIT).
- Iteration-0 check and two-sided evaluation adapted from
  [mizchi/skills](https://github.com/mizchi/skills)
  `meta/empirical-prompt-tuning` (MIT).
- Progressive-disclosure framing from
  [anthropics/skills](https://github.com/anthropics/skills) `skill-creator`
  (Apache 2.0).
- Authoring contract derived from the Anthropic, OpenAI, and Google prompting
  guides linked in `references/contract.md`.
