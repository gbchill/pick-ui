# Anti-slop checklist

Each item is a default. A deliberate choice recorded in `DESIGN.md` overrides it.

## Look
- No purple-to-blue gradients, gradient text, glows or blurred blobs.
- No emoji as icons. One icon set, one stroke width.
- Color has a job: action, status, brand. No tinted sections for decoration.
- One radius for controls and surfaces. One shadow, only on things that float.
- No cards inside cards.
- At most two font weights for most screens. Sentence case. No tracked-out uppercase labels above headings.

## Layout
- No grid of identical icon, title and blurb cards as filler.
- A working tool has no hero, greeting banner or decorative stat strip.
- Show a number only if someone acts on it.
- One primary action per view, in a consistent place.
- Actions sit next to what they act on.
- Things that line up, line up: edges, baselines, card bottoms.
- No large empty area beside content squeezed to one side.

## Words
- Buttons say what happens: "Save card", not "Submit".
- No marketing filler: "seamless", "powerful", "unlock", "elevate".
- Don't repeat on screen what is already said nearby.
- The same action uses the same word everywhere.
- Errors say what happened and what to do next.

## Behavior
- Empty, loading and error states are designed. An error never looks like an empty list.
- Every tap gives feedback. Input survives a failed request.
- Offer undo for reversible actions. Confirm the ones that can't be undone.
- Motion is short (about 150 to 200ms) and respects `prefers-reduced-motion`.
- A short list of choices is shown, not hidden in a dropdown.

## Access
- Text contrast at least 4.5:1; large text and control borders at least 3:1.
- Body text 16px or more. Touch targets about 44px or more.
- Visible focus on every control. Real `button`, `a` and `label` elements.
- Status is never color alone.
- No sideways scrolling at 390px.
