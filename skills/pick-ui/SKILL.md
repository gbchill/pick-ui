---
name: pick-ui
description: Designs web app UI by showing real options (A, B, C) in a clickable mock-up, letting the user choose, recording the decision in DESIGN.md, then building and checking it. Use when asked to design, redesign, restyle or improve the look of a screen, flow or component in a web app (dashboards and tools, React/Next.js, Tailwind), to critique a UI screenshot, or when UI looks generic or AI-made. Not needed for a one-line style fix.
license: MIT
---

# pick-ui

UI looks generated when nobody decided anything. Your job is to get decisions made, by the user, from
real options, and to remember them.

Paths such as `references/anti-slop.md` and `templates/options.html` are relative to this skill's
folder, not the user's project. If you can't read one, ask for access. If that isn't possible, say
which file you skipped and don't claim its checks were done.

## Choose the path

| Request | Path |
|---|---|
| New screen, flow, redesign, "this looks off" | Steps 1 to 6 |
| Small fix with one obvious answer (spacing, a label, a bug) | Fix it, then step 6 |
| "What's wrong with this?" plus a screenshot or URL | `references/critique.md` |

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
- Make the options look like this app: its tokens, theme (the one the user sees by default), font,
  header and navigation. A mock-up in the wrong theme can't be compared. Embed the project's font with
  `node <skill folder>/scripts/shoot.mjs font <options.html> "<family>" <file.woff2>`.
- Use realistic content: real field names, long names, an empty list, an error. Copy header and
  account values from the current screen. No lorem ipsum, no invented metrics, no real customer data.
- For a redesign, add the screen as it is today. With the app running, use
  `node <skill folder>/scripts/shoot.mjs current <url> <options.html> light` (or `dark`). Look at that
  screenshot before drawing the options. Screenshots get embedded in the page, so don't capture
  screens showing real people's data.
- For each option write one line on what it is good at and one on what it costs.
- Recommend one and say why, in terms of the user from the brief.
- Check every option against `references/anti-slop.md` before showing it.
- Run `node <skill folder>/scripts/shoot.mjs check <options.html>`, **look at the screenshots**, and
  fix what it finds. Run it from the user's project, which needs Playwright; ask before installing
  anything. If you can't run it, say the options are unchecked.

## 4. Choose

Open the page for the user, give its absolute path, and ask which they want. Then **stop and wait**.
Don't build the product code before they answer.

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

Then run the app, screenshot it at 390, 820, 1180 and 1280 wide (`scripts/shoot.mjs page <url>
<outDir>`, or whatever browser tool is available), **look at the screenshots**, and go through `references/anti-slop.md` and
`references/critique.md`. Fix what fails and screenshot again.

Report what you checked and what you couldn't. If you couldn't render it, say so.
