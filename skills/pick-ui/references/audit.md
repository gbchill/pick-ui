# Audit

For "where do I start?" and "is it consistent?". Change no code during an audit.

1. List the screens from the routes. If there are more than about ten, ask which matter most.
2. With the app running, screenshot each with `scripts/shoot.mjs page <url> <outDir>`. For screens
   behind a sign-in, see step 3 of `SKILL.md`.
3. Run `scripts/shoot.mjs consistency <url> <url> ...` across them.
4. Look at the screenshots and judge each with `references/critique.md`.

Report:

- **Weakest screens:** at most five, worst first. For each: the main problem, who it hurts, the fix,
  and whether it is a quick fix or worth options.
- **Consistency:** the styles to merge, such as a third button style or spacing off the scale, each
  with the value to keep. The script's counts are a lead; confirm in the code.
- **Not checked:** screens you couldn't reach.

Then offer to start on the first one.
