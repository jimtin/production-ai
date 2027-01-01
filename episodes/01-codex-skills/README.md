# Episode 1 · The Anatomy of a Perfect ChatGPT Skill

[Read on Medium (members)](https://appnologyjames.medium.com/the-anatomy-of-a-perfect-chatgpt-skill-9f7e0ff97b40) · [Open the complete skill](../../skills/security-threat-model/) · [Get the template](../../templates/SKILL-template.md)

You and I use the same accountant. I’ve signed in to the portal and downloaded my tax return. **Does that tell us whether I can download yours?**

Let’s borrow one rule from [my security review skill](../../skills/security-threat-model/SKILL.md#operating-rules) and find out. The exercise takes about five minutes. You can do it in a new ChatGPT conversation with no files, installation or Medium membership.

## Try one rule in ChatGPT

Copy this prompt into a new chat.

> Review the following fictional test notes. For each claim, choose `confirmed`, `inferred` or `unknown`. Quote the evidence for your choice. If evidence is missing, tell me what you would need to see.
>
> **Test notes**
>
> 1. The portal refused a download until I signed in.
> 2. After signing in, I downloaded my own tax return.
>
> **Claims**
>
> A. The portal required sign-in for the download I tested.
>
> B. The portal checked that the return belonged to me before sending it.

**Check the answer.** Claim A is confirmed by the first note. Claim B is unknown. I would have received my own return whether the portal checked ownership or simply handed me the file I requested. Both explanations fit the notes.

Now give ChatGPT one more piece of evidence in the same conversation.

> The test log for that download records a successful comparison between my account ID and the return owner’s account ID before the file was sent. Update only the claim this evidence changes.

Claim B should now be **confirmed for that download**. If the answer says every document in the portal is secure, ask which test established that. We’ve only seen evidence about one download.

## The eight parts in article order

The first snippet contains both the name and the description. Follow the seven links below to see the exact instructions I use, or [read the whole SKILL.md](../../skills/security-threat-model/SKILL.md) in one go.

| Part | What to look for |
| --- | --- |
| [1–2 · Title, description and triggers](https://gist.github.com/jimtin/c20ff4e368c20df60215dd0f0300a03d) | The `name` field identifies the skill. The description tells Codex when to use it and when to leave it alone. |
| [3 · Purpose](https://gist.github.com/jimtin/ba8e5abedea5c93ddb487e1a38ecd7d8) | The reviewer writes a report. Code changes are a separate task. |
| [4 · Operating rules](https://gist.github.com/jimtin/6b9584faffe0f585ad9fe199107cfe72) | The second rule is the one you just tried. Each claim gets an evidence label. |
| [5 · Workflow](https://gist.github.com/jimtin/35cd2f159f8c576c60d635df791259a1) | Nine steps take the reviewer from agreeing the scope to checking the report. |
| [6 · Required checks](https://gist.github.com/jimtin/c3f44060c792b852ccd4143402752e91) | Each place where information enters the system needs to be accounted for. |
| [7 · Completion blockers](https://gist.github.com/jimtin/c891dab9e2c0a21925628f439767cecd) | Missing evidence or an unexplained priority can stop delivery. |
| [8 · Outputs and references](https://gist.github.com/jimtin/79866aa60c9f8ea025c2eb5ed1837b1a) | The reviewer has a report format, a worked example and a script to check the structure. |

## Try the complete skill in Codex

The snippets explain the parts. To use them together, [install the complete skill](../../README.md#quickstart) including its references and scripts. Open a project you own in Codex and try this prompt.

> Use $security-threat-model to review this project. Show me the evidence for your conclusions, flag assumptions that could change your priorities and save the report. Leave the source code unchanged.

Answer any questions about the project. Once the review is complete, look for a file named `<project-name>-threat-model.md` in the project root. Compare the protections already in place with the changes the reviewer recommends. If the skill is missing, check the destination the installer printed for `SKILL.md`, `references/` and `scripts/`.

Want to see what a report looks like first? Compare the [sample payment report](../../skills/security-threat-model/references/example-report.md) with the [report requirements](../../skills/security-threat-model/references/report-contract.md). With Node.js installed, run this from the root of your **production-ai** checkout.

```bash
skill=skills/security-threat-model
(
  cd "$skill/scripts" || exit 1
  node threat-model-report-check.mjs \
    ../references/example-report.md
)
```

You should see `Threat model report contract check passed.` The [checker](../../skills/security-threat-model/scripts/threat-model-report-check.mjs) looks for required sections and table entries. You still need to check the reasoning against the evidence.

## Write one rule of your own

Think of the last correction you gave ChatGPT twice. Open a copy of the [skill template](../../templates/SKILL-template.md) and turn that correction into a rule under **Operating Rules**.

For example, “Please stop saying you’ve tested it” becomes “For every test, give me the command you ran and its result. If you couldn’t run it, tell me what stopped you.”

Try the rule on a task you know well. What would you expect to see if it worked?

[Back to the series](../../README.md) · [Browse all 16 skills](../../docs/skills/) · [Explore the security review guide](../../docs/skills/security-threat-model.md)
