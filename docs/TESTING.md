# Testing

## How to test

Copy `tests/bike-desk` (a made-up bike shop) somewhere outside this repo, open your agent there with
the skill installed, and ask:

> Use pick-ui to redesign the repair booking screen in src/BookRepair.jsx. Prices are in US dollars.

Then pick an option. Check that:

- [ ] it offers 3 or 4 options that differ in structure
- [ ] the options page is made from the template
- [ ] `src/BookRepair.jsx` is unchanged before you pick
- [ ] it says what it couldn't check
- [ ] after you pick, `DESIGN.md` records the choice, your reason and the rejected options
- [ ] the built screen matches the choice and renders at 390, 820, 1180 and 1280px

## Results, 2026-12-02

Claude Code 2.1.334, headless, skill loaded as a plugin. Three runs; the second was continued with a
pick.

| Check | Result |
|---|---|
| Three structurally different options | Passed in all three runs |
| Source unchanged before the pick | Passed in all three runs |
| Said what it couldn't check | Passed in all three runs |
| Used the options template | Failed in runs 1 and 2: the skill's files couldn't be read, and it made its own page. Passed in run 3, with read access |
| Decision recorded after the pick | Passed (run 2) |
| Built screen renders correctly | **Not tested.** The sample has no React or Tailwind setup |

Run 3's options page was opened in a browser afterwards: option A at 1280 and 390px, and option B at
390px.

**Changed because of this:** `SKILL.md` now says its paths are relative to the skill folder, and to
ask for access or name the skipped file instead of improvising. Run 3 used that wording but also had
read access, so the new instruction itself hasn't been exercised.

## Results, 2026-12-02: a real app, with and without the skill

One page of [Outsmart](https://github.com/gbchill/outsmart-poker) (the tool menu, which took a lot of
scrolling on a phone), on a copy. Claude Code, headless, one run each.

| | Without the skill | Skill, first version | Skill with the screenshot script |
|---|---|---|---|
| Time | 68s | 249s | 22s to its question, then 231s |
| Asked who uses the page before drawing | No | No, asked afterwards | Yes |
| Output | Edited the page | 3 options | Current screen and 3 options |
| Mock-ups match the app | Not applicable | No: fallback font, made-up header values | Yes at 390px: theme, font and header |
| Checked its own screens | No | No | Yes, with the script, and fixed one contrast problem |

Without the skill, the result was close to the option the skill recommended. This shows the skill gives
more choice and checking for more time, not that its designs are better. The user's reply to the
question was "just go", so the options rest on a labelled assumption. Nothing was picked or built in
the third column.

Seen in these runs: mock-ups covered one theme only, and a first-visit notice appeared in the
"Current" screenshot.

## Not yet tested

- Codex, Cursor and Grok Build
- Installing through `/plugin marketplace add`, or by copying the folder
- Screens behind a sign-in
- `shoot.mjs page` on a screen built by the skill
- Repeated runs, and other kinds of screens
