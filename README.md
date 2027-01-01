# Production AI

What’s the last thing you had to explain to ChatGPT three times?

Start there. In this series, I’ll show you how to turn the instructions you keep repeating into a skill. You’ll decide when it should run, what it should do and what evidence you want to see before it tells you it’s finished.

**[Start Episode 1](episodes/01-codex-skills/)** · [Browse all 16 skills](docs/skills/) · [Install a skill](#quickstart)

## Episode 1 · The Anatomy of a Perfect ChatGPT Skill

You and I use the same accountant. We can both sign in to the client portal. Can I download your tax return?

Try that question with one rule from my security review skill. Give ChatGPT a second piece of evidence and see which part of its answer changes. Then explore the eight parts of the skill and write a rule of your own.

[Read on Medium (members)](https://appnologyjames.medium.com/the-anatomy-of-a-perfect-chatgpt-skill-9f7e0ff97b40) · [Get the complete skill](skills/security-threat-model/) · [Try the exercise and explore the snippets](episodes/01-codex-skills/)

## The library

Pick the job you’re working on. Each guide explains when to use the skill, what it produces and how to adapt it.

- **I have an idea for an app.** [Turn a brief into requirements](docs/skills/client-requirements-to-plan.md) or [clarify what to build](docs/skills/clarify-before-build.md).
- **I’m adding a feature.** [Check the design](docs/skills/feature-design-preflight.md) and [map each user action to a test](docs/skills/user-action-coverage-review.md).
- **I’ve inherited a codebase.** [Review the app](docs/skills/full-app-review.md) or [document how it works](docs/skills/repo-technical-documentation.md).
- **I’m getting ready to release.** [Check test readiness](docs/skills/test-readiness-preflight.md) and [review security risks](docs/skills/security-threat-model.md).

[All 16 guides and installable skills](docs/skills/) · [Template for your own skill](templates/SKILL-template.md)

## Quickstart

You can [try the first exercise in ChatGPT](episodes/01-codex-skills/#try-one-rule-in-chatgpt) without installing anything.

For the complete example in **Codex**, use Git and Bash. Clone this repository once, then open the project folder.

```bash
git clone https://github.com/jimtin/production-ai.git
cd production-ai
```

Review the [skill instructions](skills/security-threat-model/SKILL.md) and [supporting files](skills/security-threat-model/) first. The [installer](scripts/install-skill.sh) **replaces an existing folder with the same name**. This example stops if you already have a copy.

```bash
name=security-threat-model
base="${CODEX_HOME:-$HOME/.codex}"
dest="$base/skills/$name"
if [ -e "$dest" ] || [ -L "$dest" ]
then
  echo "Existing skill found."
  echo "Review your copy first."
else
  ./scripts/install-skill.sh "$name"
fi
```

Look for `Installed security-threat-model` and the destination folder. In a project you own, try the [example prompt and report check](episodes/01-codex-skills/#try-the-complete-skill-in-codex). For a different skill, use its folder name from the [catalogue](docs/skills/) in the `name` line.

## The patterns

- [Skill anatomy](docs/skill-anatomy.md) and the [skill graph](docs/skill-graph.md) explain how to write skills and connect them.
- [Workspace rules](docs/workspace-constitution.md) describe how one [AGENTS.md template](templates/AGENTS-workspace-template.md) can apply across projects. From the repository root, open `templates/AGENTS-workspace-template.md` and copy the rules you can enforce into your workspace’s `AGENTS.md`. Keep any existing project instructions.
- [The PR production gate](docs/patterns/pr-production-gate.md) explains how to check a proposed change on your own machine.
- [The learning loop](docs/patterns/learning-loop.md) and [sync and backup](docs/patterns/sync-and-backup.md) cover improving and preserving your setup.

## Published videos

On [Building The Age of AI](https://www.youtube.com/@building-the-age-of-ai), I explore the ideas behind these skills.

- [What It Actually Takes to Build the Age of AI](https://www.youtube.com/watch?v=ZxtLxXH-r4U) explains how the pieces fit together.
- [How to Actually Scale Your Agentic AI Workflows](https://www.youtube.com/watch?v=FlaiPTj7ifA) covers local testing and regression checks.
- [Stop Trusting Your AI Agent: Build a GitHub CI/CD Pipeline](https://www.youtube.com/watch?v=A-A2WY4JuSU) walks through version control and automated checks.
- [What If Your AI Code Fixed Its Own Tech Debt?](https://www.youtube.com/watch?v=_lQJIqvI8_s) connects planning, review and maintenance.

## Portability

The [installer](scripts/install-skill.sh) targets [Codex](https://github.com/openai/codex). For Claude Code or another assistant, adapt the install location, workspace instructions and references to other skills to suit the tool you use.

## What is deliberately not here

I review each skill before adding it to this public library. Keep client integrations, credentials, private paths, session logs and real customer data out of contributions. Use fictional examples. The [structure check](scripts/validate.sh) and [privacy scan](scripts/privacy-scan.sh) run locally.

## License

[MIT](LICENSE). You’re welcome to adapt these skills and share what you build.
