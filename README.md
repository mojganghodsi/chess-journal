# Product & design framework

[![Live demo](https://img.shields.io/badge/live%20demo-working%20prototype-brightgreen)](https://mojganghodsi.github.io/chess-journal/initiatives/chess-journal/prototypes/)
![Views](https://visitor-badge.laobi.icu/badge?page_id=mojganghodsi.chess-journal.views&left_text=views)
![Version](https://img.shields.io/badge/version-0.1-blue)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

Version 0.1 — portable starter

A human-led workflow for turning a vague idea into an approved product and technical specification. The main conversation owns decisions and routes work. Specialist agents are optional delegates, not approval authorities.

## Start
1. Unzip into a working directory (or version-control this folder).
2. In your coding assistant, reference AGENTS.md and .claude/commands/product.md (or type /product in Claude Code), then describe your idea. For an existing codebase, give it the repository path; keep initiative artifacts there or in a separate project workspace.
3. For a single phase, reference the corresponding command file and your existing initiative artifacts.
4. Tell the assistant which initiative folder to use and what agent or execution tools are available. If subagents are unavailable, use sequential independent passes and record the limitation.

The Markdown command files are portable prompt contracts, not executable shell commands. In Claude Code, the skills, agents and commands in .claude/ are registered automatically, so names such as /product work as slash commands. The architecture command is /architect-phase because /architect is the skill. For another harness, create an adapter. This package does not assume a specific IDE or model.

## Route
| Entry point | Result |
| --- | --- |
| /product | Resume and orchestrate applicable phases |
| /discover | Evidence-grounded problem brief |
| /refine | Approved product requirements |
| /prototype | A design you chose from several, then built and tested |
| /architect-phase | A technical solution you chose from complete proposals, detailed and checked |
| /spec | Reviewed implementation-ready contract |

Three permanent personas: product strategist, prototyping engineer, software architect. A fourth agent, the journalist, documents how you work in each initiative's process-journal.md; ask for it by name. Independent critics, Arena candidates and judges are temporary roles. See .claude/agents/ and .claude/commands/.

## What is included
Twelve standalone, adapted skills inspired by Addy Osmani's agent-skills and Cursor's Pstack, six command contracts, three personas, a journalist agent with its session-log script, reusable templates, a sample initiative layout and evaluation cases. These are concise original adaptations, not verbatim upstream installations; see SOURCES.md for identifiable upstream files. Skills not in use yet are kept in .claude/skills/later/; to use one, move its folder back to .claude/skills/ and add its name to the Routing line of the command that needs it. No third-party model names or external tools are assumed. No production code is generated or shipped by this package.

## How phases work
The full path from requirements to shipping is drawn in [docs/workflow.md](docs/workflow.md).

Every phase is a loop: the assistant does a round, shows you what changed and what is open, and waits. Whatever you reply is treated as feedback on that phase. It moves on only when you say so, for example "let's move on to prototype", or when you type the next command. The full rule is "Phase loop" in AGENTS.md.

In the prototype phase you see three rough, clickable designs on one comparison page. You mix, replace or pick; only your pick becomes a working prototype. Technical questions, such as speed, are tested separately.

In the architecture phase you first confirm the main processes and bottlenecks, then see two or three complete solutions, each with its own tech stack, compared against those processes. The one you pick is worked out part by part with trade-offs and edge cases, then every main process is run through it again.

By moving on, you accept that phase's result:
- Discover: the problem and target users.
- Refine: the scope and requirements.
- Prototype: the design you picked (or the reason prototyping is unnecessary).
- Architect: the technical solution and tech stack you chose. Mention preferences or limits in any earlier phase and they are kept as constraints.
- Spec: the last phase; it ends when you approve the final engineering contract.

Any newly discovered uncertainty can reopen an earlier gate. Unapproved documents remain drafts.

## Initiative layout
Copy templates into docs/initiatives/<slug>/ as appropriate. Record phase status, round and decisions in initiative.md. Keep prototype code isolated from production code. Do not copy every template into every tiny task; skip with rationale.
