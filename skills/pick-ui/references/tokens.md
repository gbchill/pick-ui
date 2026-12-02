# Tokens

Decide these once, write them in `DESIGN.md`, and use names in code, not raw values.

## Deriving from an existing project
Read the Tailwind config, global CSS and the most used components. List the colors, sizes, radii and
shadows actually in use. Keep the dominant ones, merge near-duplicates, and show the user what would
be merged before changing code.

## Starting from nothing
- **Color:** a ground, a surface, two text grays, a divider, an input border, one action color, a
  danger color, and status pairs (dark text on light tint). Record the contrast ratio beside each,
  computed rather than guessed.
- **Brand color:** if it fails contrast as text or button fill, keep it for the mark and selection only.
- **Type:** four or five roles (page, section, body, label, badge) with size and line height.
- **Spacing:** a 4px base: 4, 8, 12, 16, 24, 32, 48.
- **Radius:** one for most things.
- **Elevation:** borders for resting surfaces; one shadow for floating ones.
- **Breakpoints:** name them after the devices in `PRODUCT.md`.
- **Containers:** when to use a dialog, a side sheet or a page.
