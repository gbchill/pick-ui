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

## Not yet tested

- Codex, Cursor and Grok Build
- Installing through `/plugin marketplace add`, or by copying the folder
- A real project with a running app, and screenshot checks by the skill itself
- A side-by-side comparison with the same request without the skill
