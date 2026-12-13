---
type: Research Snapshot
---

# Official prompting guidance for frontier models (December 2026), applied to skills

Point-in-time snapshot, 2026-12-13. Updates the 2026-10-28 snapshot for the
`skill-authoring` contract, skill structure, and cross-model evaluation.
Primary sources only, fetched on the snapshot date. This file is immutable;
a re-survey is a new file.

## Sources

- Anthropic, [Prompting Claude Fable 5.2](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- Anthropic, [Prompting Claude Opus 5.5](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5)
- Anthropic, [Prompting Claude Sonnet 5.5](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-5)
- Anthropic, [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Anthropic, [Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- OpenAI, [Using GPT-6.3](https://developers.openai.com/api/docs/guides/latest-model)
- OpenAI, [Rethinking skills and prompts for GPT-6 Astra](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra)
- Google, [Prompt design strategies](https://aistudio.google.com/docs/prompting-strategies)
- Google, [What's new in Gemini 4 Neon](https://aistudio.google.com/docs/whats-new-gemini-4-neon)

## Anthropic (Claude Fable 5.2, Opus 5.5, Sonnet 5.5)

- **Caution piles up across instructions and memory.** Claude Fable 5.2 follows
  cautious rules closely and pauses for unnecessary approvals when old warnings
  accumulate. Remove stale cautions, write explicit exceptions and scope instead
  of bare `never` rules, and list routine actions that need no approval rather
  than saying "act freely".
- **Finish the whole task.** Distinguish ordinary obstacles (errors, timeouts,
  failing tools: diagnose and work around them) from deliberate blockers
  (policy, intentional guardrails, missing user decisions: leave alone and
  report plainly). On Sonnet 5.5 and Fable 5.2 at lower effort, explicit
  completion criteria prevent premature check-ins.
- **Prune instructions written for earlier models.** Rigid prose limits (such
  as strict word-count caps), standing delegation rules, and "think less"
  instructions add cost or cause choppy output. Effort is the main thinking
  control.
- **No generic verification prompts.** Opus 5.5, Sonnet 5.5, and Fable 5.2
  verify work on their own; extra review instructions waste tokens and can
  trigger unrequested reviewer subagents at high effort.
- **No reasoning-in-output instructions.** Asking the model to print internal
  reasoning in visible text can trigger `reasoning_extraction` refusals.
- **Self-contained closing reports.** Final reports should stand on their own
  for a low-context reader who did not observe tool calls.
- **Skill authoring best practices.** Keep `SKILL.md` concise, match degrees of
  freedom to task fragility (high freedom for context-dependent work, low
  freedom for fragile commands), and use progressive disclosure under 500 lines.

## OpenAI (GPT-6.3 Astra and GPT-6 family)

- **Short, narrow skill descriptions.** Large skill catalogs cause clients to
  truncate descriptions; broad trigger keywords cause irrelevant skill loads.
  Keep descriptions short and specific to the exact task.
- **Minimal-router progressive disclosure.** For multi-workflow skills, make
  root `SKILL.md` a lean router to `references/` and `scripts/` so irrelevant
  guidance does not consume context.
- **Goal and boundaries over rigid recipes.** Frontier models understand nuance;
  elaborate step-by-step itineraries now hinder results where they previously
  helped. Describe the desired result, verification criteria, and which
  decisions the model can make autonomously.
- **Recalibrate boundaries.** Strong permission language written for earlier
  models causes GPT-6 Astra to pause where continuing is safe. Give explicit
  permission for safe local workflows (such as read-only inspection or
  disposable test suites).
- **Partial blockers.** When a blocker affects only part of a task, finish the
  unblocked work and explain what could not be completed and why.
- **Independent judgment.** Allow the model to evaluate feedback on its merits
  and surface flawed assumptions instead of blindly complying.
- **Trim broad style boilerplate.** Remove broad formatting or style rules one
  at a time; keep only conventions the application actually relies on.

## Google (Gemini 4 Neon and Gemini prompting strategies)

- **Direct, concise, consistently structured prompts.** Avoid verbose or
  persuasive prompt tricks written for older models; Gemini 3 and 4 models
  over-analyze them. Use consistent Markdown headings or delimiters.
- **Explicit risk assessment.** Clearly separate low-risk exploratory reads
  (proceed with available information instead of asking) from high-risk state
  changes (writes and irreversible actions).
- **Intelligent persistence.** Retry transient errors up to a bound; on
  non-transient errors, change strategy or arguments instead of repeating a
  failing call.
- **Automatic internal thinking.** Gemini 4 uses configurable `thinking_level`
  (`low`, `medium`, `high`, `xhigh`); prompting the model to print reasoning
  steps is unnecessary.

## Shared implications for this collection

All three vendors converge on the same authoring rules for late-2026 models:

1. **Trim catalog and description weight.** Keep only skills that carry genuine
   local policy, scripts, or non-obvious workflows. Keep descriptions short and
   narrow so clients do not truncate or overtrigger them.
2. **State autonomous scope explicitly.** Name the read-only and reversible
   steps that proceed without approval so cautious models do not stall.
3. **Reserve Ask and Block for real boundaries.** Put Ask after a reviewable
   artifact exists. Distinguish ordinary obstacles (diagnose and adapt) from
   deliberate Block conditions, and allow independent work to continue around
   partial blockers.
4. **Match freedom to fragility.** Replace rigid step-by-step recipes with
   clear goals, invariants (with scope, exceptions, and reasons), and
   observable `## Done when` checks. Keep exact commands only where order or
   flags are fragile.
5. **Keep skills model-agnostic and verify cross-vendor.** Put model selection
   and effort calibration in the adopter's evaluation profile, not inside
   distributed skills.
