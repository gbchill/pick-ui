# pick-ui

**An agent skill that shows you UI options, lets you pick, and remembers why.**

AI-built interfaces tend to look alike because nobody decided anything. `pick-ui` makes your coding
agent put real choices in front of you before it writes product code.

![The options page: switching layouts, dark theme and an error state, then leaving a comment](docs/demo.gif)

## Example

One screen of [Outsmart](https://github.com/gbchill/outsmart-poker), a poker math trainer. The right
side is a mock-up the skill proposed, not a shipped change.

![A phone screen with two large cards, beside a proposed list showing all six tools](docs/before-after.png)

## How it works

1. **Brief.** Learns who uses the screen, on what device, and reads your existing design rules.
2. **Research.** Looks at your screenshots, URLs and any reference tool you've connected.
3. **Options.** Builds 3 or 4 layouts that differ in structure, in one clickable page, at 390, 820,
   1180 and 1280px, each with what it's good at and what it costs.
4. **Choose.** Stops and waits for you. Pick one, mix two, or reject them all.
5. **Record.** Writes the winner and the rejected options into `DESIGN.md`, so they don't come back.
6. **Build and check.** Implements your choice and reviews it against an anti-slop and accessibility
   checklist.

## What you can ask

| Ask | What happens |
|---|---|
| `redesign the checkout screen` | Options to choose from |
| `quick: fix the spacing on this card` | A direct fix, no options page |
| `what's wrong with this?` with a screenshot | A short critique, worst problem first |
| `audit my app` | The weakest screens and inconsistent styles |

## In the options page

- **Current** and **Compare with current** show today's screen beside an option.
- **390 to 1280px** and **Light / Dark** switches.
- **Stress buttons:** long text, many rows, no data, error, loading.
- **Comment:** click any part, type a note, then **Copy my choice** to paste it all into the chat.
- A plain scorecard under each option, such as taps to finish.

## Screens behind a sign-in

Run this yourself from your project, sign in in the window that opens, then close the tab:

    node <path to the skill>/scripts/shoot.mjs login http://localhost:3000/login

The session is saved in `.pick-ui/auth.json`, which is ignored by git. **It works like a password:**
don't share it, use a test account with made-up data, and delete it with `shoot.mjs logout`. Sign-ins
kept only in session storage or IndexedDB aren't captured. Screenshots are stored inside the options
page, so don't commit or share pages that show private data.

## Lessons across projects

When you give feedback that applies elsewhere, the skill asks whether to remember it. Only a yes is
saved, to `~/.pick-ui/lessons.md`, which you can edit. Silence is never saved.

Built for web apps such as dashboards and internal tools (React, Next.js, Tailwind).

## Install

First clone this repository: `git clone https://github.com/gbchill/pick-ui.git`. The skill is the folder `skills/pick-ui`, in the open
[Agent Skills](https://agentskills.io/specification) format.

### Claude Code (as a plugin)

    /plugin marketplace add gbchill/pick-ui
    /plugin install pick-ui@pick-ui

Then run `/pick-ui:pick-ui redesign the checkout screen`.

### Any tool (copy the folder)

Copy `skills/pick-ui` into your project at the path for your tool:

| Tool | Project folder | Tested |
|---|---|---|
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/pick-ui/` | Plugin install path only, see [testing](docs/TESTING.md) |
| [Codex](https://developers.openai.com/codex/skills) | `.agents/skills/pick-ui/` | Not yet |
| [Cursor](https://cursor.com/docs/skills) | `.cursor/skills/pick-ui/` or `.agents/skills/pick-ui/` | Not yet |
| [Grok Build](https://docs.grok.com/build/agents-window/skills) | `.grok/skills/pick-ui/` | Not yet |

For example, for Codex on macOS, Linux or Git Bash:

    mkdir -p your-project/.agents/skills
    cp -r skills/pick-ui your-project/.agents/skills/

In PowerShell:

    New-Item -ItemType Directory -Force your-project\.agents\skills
    Copy-Item -Recurse skills\pick-ui your-project\.agents\skills\

Then ask your agent to use the pick-ui skill. Folder locations come from each tool's documentation as
of December 2026 and may change.

## Try the example

Open [`examples/start-a-rental/options.html`](examples/start-a-rental/options.html) in a browser.
All names in it are made up.

## Permissions

The skill reads its own checklists and templates. It works best if your agent may also search the web
and run its screenshot script. That needs Node.js 18 or newer and [Playwright](https://playwright.dev)
in your project; the skill checks for both and asks before installing.
Without those it should tell you what it couldn't check.

## References and Mobbin

No design library is required or included. You can give the skill screenshots and URLs. If you have
your own subscription to a reference tool such as Mobbin and have connected it, the skill can search
it. This project is not affiliated with Mobbin and contains none of its content.

## Project layout

| Path | What it is |
|---|---|
| `skills/pick-ui/SKILL.md` | The workflow |
| `skills/pick-ui/references/` | Anti-slop checklist, tokens, patterns, critique and audit guides |
| `skills/pick-ui/templates/` | Options page, `PRODUCT.md`, `DESIGN.md` |
| `skills/pick-ui/scripts/` | Screenshots the current screen and checks each option |
| `examples/` | A filled-in options page |
| `tests/` | Browser tests and a sample project |
| `scripts/check.py` | Validates the skill's format and files |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). Created by George Badulescu.
