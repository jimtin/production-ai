# Security threat model

[Episode 1 walkthrough](../../episodes/01-codex-skills/) · [Read on Medium (members)](https://appnologyjames.medium.com/the-anatomy-of-a-perfect-chatgpt-skill-9f7e0ff97b40) · [Complete skill](../../skills/security-threat-model/) · [All skills](./README.md)

A reviewer tells you that customers have to sign in to download their documents. How do you know the reviewer checked which documents each customer can see?

The `security-threat-model` skill asks for the files behind each claim, the data or system at risk and the reason for each priority. [Try the portal exercise](../../episodes/01-codex-skills/#try-one-rule-in-chatgpt) to see how one extra piece of evidence changes a conclusion.

## Video

Published companion: [What If Your AI Code Fixed Its Own Tech Debt?](https://www.youtube.com/watch?v=_lQJIqvI8_s) introduces threat modeling as one of the Production AI gates that keeps agent-built systems secure by design.

## What it does

Builds and writes `<target>-threat-model.md` for a repo, subsystem, or automation:

1. Scope and system model — components, entrypoints, stores, integrations, each with file evidence and a confidence tag (`confirmed / inferred / unknown`).
2. Trust boundaries as concrete edges (protections observed, gaps) and the assets that drive risk.
3. An attacker profile with **capabilities and non-capabilities** — the severity-inflation guard.
4. A short list of real abuse paths, classified (`access / exfiltration / integrity / execution / availability / detection-evasion`) and prioritized by justified likelihood × impact, adjusted for evidenced controls.
5. Interactive assumption validation when a user is available, or explicit `unvalidated` assumptions in headless gate runs.
6. Mitigations in two never-merged lists: existing (with evidence) and recommended (with a location and control type).
7. A lightweight report-contract check so generated reports prove their structure before they are handed back.

## The bundled support

- `references/example-report.md` — a compact example showing the expected evidence density.
- `references/surface-checklists.md` — prompts for common web, agent, LLM, CI/CD, provider-token, file/media, and scheduled-job surfaces.
- `scripts/threat-model-report-check.mjs` — a structural checker for generated reports.

## The design choices worth stealing

- **Evidence tags on architecture claims.** The same `confirmed / inferred / unknown` discipline as [repo-technical-documentation](repo-technical-documentation.md) — inferred architecture can't masquerade as fact, which is where most wrong threat models start.
- **Non-capabilities are part of the model.** Writing down what the attacker *can't* do is what keeps a single-tenant internal tool from collecting ten "critical" findings written for a public multi-tenant SaaS.
- **Runtime ≠ CI ≠ dev.** Three surfaces, three different attackers, three blast radii — modeled separately instead of smeared together.
- **Assumption validation without deadlock.** Ranking-critical assumptions go to the user as 1–3 targeted questions when a user is available; headless PR gates record those assumptions as `unvalidated`, mark affected priorities conditional, and fail closed only when the unknown prevents a defensible risk decision. Same house pattern as [clarify-before-build](clarify-before-build.md).
- **Few threats, fully traced.** The completion blockers kill checklist dumps: any threat that can't name its entrypoint, boundary, and asset doesn't ship.
- **Dismissed boundaries are allowed.** A boundary does not need a fake abuse path; it can be marked low relevance with evidence. Forced findings are just another kind of noise.
- **It's the library's security escalation point.** Seven other skills route to `$security-threat-model` when scope turns sensitive — see [docs/skill-graph.md](../../docs/skill-graph.md).

## Bad finding vs. good abuse path

Bad:

> Validate webhook inputs.

Good:

> `AP-1`: Replay a valid provider event through `POST /api/webhooks/payments` -> webhook boundary without event-id idempotency -> invoice payment state. Class: `integrity`. Likelihood: `medium` because the route is public and replay storage was not found. Impact: `high` because duplicate state transitions can corrupt billing. Mitigation: persist processed provider event IDs before invoice mutation.

The good version names the entrypoint, boundary, asset, class, likelihood, impact, existing evidence gap, and exact mitigation location.

## Install

Follow the [Codex installation steps](../../README.md#quickstart). The installer replaces a skill folder with the same name, so review any existing copy first.

Use the [example prompt and sample report check](../../episodes/01-codex-skills/#try-the-complete-skill-in-codex) to get started. Other skills can also request this review when they encounter sensitive features.

## Adapt it

- Extend `references/boundaries-assets-controls.md` with your stack's recurring boundaries (mobile clients, IoT, internal RPC meshes).
- If your org uses a risk register, map the report's priority levels onto it in `references/report-contract.md`.
- Threat model your own agent automations with it — anything holding tokens or deploy rights qualifies. The library's gate and learning-loop docs assume you will.

## Provenance

The role this skill plays was originally filled in the private setup by the Apache-2.0 curated `security-threat-model` skill from [openai/skills](https://github.com/openai/skills) (curated by Trail of Bits) — worth a look in its own right. This skill is a from-scratch rewrite in this library's house style — its own structure, text, taxonomies, and completion contract — written so the whole library ships under one MIT license. Threat-modeling methodology itself (boundaries, assets, attacker calibration, likelihood × impact) is long-standing public practice.

[Back to Episode 1](../../episodes/01-codex-skills/) · [Browse the library](./README.md)
