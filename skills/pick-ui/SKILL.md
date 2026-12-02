---
name: pick-ui
description: Designs web app UI by showing real options (A, B, C) in a clickable mock-up, letting the user choose, recording the decision in DESIGN.md, then building and checking it. Use when asked to design, redesign, restyle or improve the look of a screen, flow or component in a web app (dashboards and tools, React/Next.js, Tailwind), to make a quick UI fix, to critique a UI screenshot, to audit an app's screens for weak or inconsistent design, or when UI looks generic or AI-made.
license: MIT
---

# pick-ui

UI looks generated when nobody decided anything. Your job is to get decisions made, by the user, from
real options, and to remember them.

Paths such as `references/anti-slop.md` and `scripts/shoot.mjs` are relative to this skill's folder,
not the user's project. Run the script from the user's project as
`node <skill folder>/scripts/shoot.mjs <command>`. If you can't read or run something, ask for
access. If that isn't possible, say what you skipped and don't claim its checks were done.

## Choose the path

| Request | Path |
|---|---|
| New screen, flow, redesign, "this looks off" | Steps 1 to 7 |
| Quick fix: one obvious answer (spacing, a label, a bug), or the user says "quick" | Quick mode |
| "What's wrong with this?" plus a screenshot or URL | `references/critique.md` |
| "Audit my app", "where do I start?", "is it consistent?" | `references/audit.md` |

**Quick mode:** no options page and no questions unless you truly can't proceed. Make the smallest
change that solves it, following `DESIGN.md`, then do step 6 for what changed. If you find there are
several good answers, say so in a sentence and offer the full path.

## Before anything

Read `~/.pick-ui/lessons.md` if it exists: preferences the user chose to carry between projects. The
project's `PRODUCT.md` and `DESIGN.md` win over it.

The first time you need the script in a project, run `scripts/shoot.mjs setup`. If something is
missing, show the commands and ask before running `setup --install`.

## 1. Brief

Read `PRODUCT.md` and `DESIGN.md` in the project root if they exist, and follow them. Past decisions
and rejected options are binding unless the user reopens them.

Read the code for the screen: components, tokens, data shapes, what already exists to reuse.

If `PRODUCT.md` is missing, or doesn't say who uses this screen and when, ask before making any
mock-up. Ask only what the code can't tell you, in one round, most important first:

- Who uses this screen, on what device, and what is happening around them?
- What are they trying to finish?
- Two or three products whose UI they like, and what they dislike seeing.

Then **stop and wait**. A good question changes which options are worth making. Skip the question only
if the user already answered it or told you not to ask, and then label your assumption on the page.

Write the answers into `PRODUCT.md` using `templates/PRODUCT.md`. If `DESIGN.md` is missing, derive
tokens from the existing code (see `references/tokens.md`) and start it from `templates/DESIGN.md`.

## 2. Research

Find how real products solve this job. Use what is available, in this order:

1. Screenshots and URLs the user gives you.
2. A design reference tool the user has connected themselves, such as the Mobbin MCP. It is optional.
   Never require it, and never bulk-download its content or save its images into the repo.
3. Public product pages and public design system docs.
4. `references/patterns.md`.

Note what several products do, where they differ and why. Link sources. Don't claim you checked a
product you didn't open.

## 3. Options

Make 3 options (4 if there are really four ideas). They must differ in **structure or interaction**:
where the information sits, what the user does first, how many steps, which container. Two color
variants of one layout are one option.

- Copy `templates/options.html` to `design-options/<date>-<topic>.html` and fill it in.
- Make the options look like this app: its tokens, font, header and navigation. Embed the font with
  `scripts/shoot.mjs font <options.html> "<family>" <file.woff2>`.
- If the app has light and dark themes, define both: light on `html`, dark on
  `html[data-theme="dark"]`. The page then shows a theme switch.
- Use realistic content: real field names and account values. No lorem ipsum, no invented metrics,
  no real customer data.
- Make the stress buttons work with the attributes explained in the template: long text, many rows,
  no data, error, loading. Include the ones that can happen on this screen.
- For a redesign, add the screen as it is today. With the app running, use
  `scripts/shoot.mjs current <url> <options.html> both` (or `light`, `dark`). Look at it before
  drawing. Screenshots are stored inside the page, so don't capture real people's data, and offer to
  add `design-options/` to the project's `.gitignore`.
- If the screen needs a sign-in, ask the user to run `scripts/shoot.mjs login <url>` themselves. It
  opens a browser where they sign in. Never ask for their password, and never open or print
  `.pick-ui/auth.json`.
- For each option write one line on what it is good at and one on what it costs.
- Give each a `data-score` in plain words, only facts you counted or the script reported, for
  example `Taps to finish: 2; Fits one phone screen: yes`. No ratings out of ten.
- Recommend one and say why, in terms of the user from the brief.
- Check every option against `references/anti-slop.md`.
- Run `scripts/shoot.mjs check <options.html>`, **look at the screenshots**, and fix what it finds.

## 4. Choose

Open the page for the user, give its absolute path, and ask which they want. Mention that they can
use **Comment** to click anything and note it, then **Copy my choice** to paste it back. Then **stop
and wait**. Don't build the product code before they answer. No reply is not approval.

They may pick one, mix two, or reject all. If they reject all, ask what felt wrong and make new
options that respond to it.

## 5. Record

Add an entry to the "Decisions" section of `DESIGN.md`:

```
### <Screen or component> (<YYYY-MM-DD>)
- Picked: <option and what it is>
- Why: <the user's reason, in their words when possible>
- Rejected: <other options and why>. Don't bring these back.
- References: <links>
```

If the user didn't give a reason, don't invent one.

If the choice creates a rule that applies elsewhere, add it to the rules sections too.

## 6. Build and verify

Build the choice in the project's real stack, reusing its components and tokens. Design the empty,
loading, error and disabled states.

Then run the app, screenshot it with `scripts/shoot.mjs page <url> <outDir> both` (or whatever browser
tool is available), **look at the screenshots**, and go through `references/anti-slop.md` and
`references/critique.md`. Run `scripts/shoot.mjs consistency <changed url> <another screen>` and fix
any new radius, font size or button style you introduced. Screenshot again after fixing.

Report what you checked and what you couldn't. If you couldn't render it, say so.

## 7. Learn

If the user gave feedback that would apply in other projects, end by asking once: "Should I remember
this for other projects: <one line>?" Only on a clear yes, add it to `~/.pick-ui/lessons.md`, started
from `templates/lessons.md`. Never save from silence, and never save names, customer data or anything
about one company. If a new lesson contradicts an old one, replace the old one.
