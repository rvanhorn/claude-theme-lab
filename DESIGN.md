---
version: alpha
name: Claude Theme Lab
description: A dark catalog of Claude desktop themes for people choosing a look; it must read as many themes at a glance, each shown on a real window.
colors:
  page: "#101114"
  panel: "#16171b"
  raised: "#1e2025"
  ink: "#e4e6ea"
  muted: "#a4a8b1"
  accent: "#8fb3f0"
  on-fill: "#101114"
  line: "#ffffff1f"
  logo-green: "#7cc77a"
  logo-blue: "#70b4e5"
  logo-purple: "#a98cf0"
  logo-pink: "#e5738f"
typography:
  display:
    fontFamily: Geist
    fontSize: 30px
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: -0.01em
  brand:
    fontFamily: Geist
    fontSize: 15px
    fontWeight: 600
  body:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  control: 4px
  panel: 8px
  window: 14px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-fill}"
    rounded: "{rounded.control}"
---

## Overview

A dark, dense catalog page: a rail of themes on the left and one theme drawn on a Desktop window on the right. The reference is Ghostty Atlas, for its wall of theme swatches, its hue families, and its palette strips. The signature element is the drawn 1280 by 800 Desktop window, painted from a theme's own data. Dials: density 7, motion 2, variance 3.

## Colors

The page itself stays neutral and dark so the themes carry all the color. The accent `#8fb3f0` marks the current theme's name, the count, and the primary button. The four logo colors belong to the Fan Deck logo only.

## Typography

Geist at 400, 500, 600, and 800. The brand line is "Claude" at 600 and "Theme Lab" at 800. Display type at 800 is for the theme name heading and the brand only.

## Layout

A 244 px rail beside the content; below 860 px the rail stacks above the content. The drawn window keeps its 1280 by 800 ratio and scales to the column.

## Shapes

Controls take 4 px corners, panels 8 px, and the drawn window 14 px. Borders are a 1 px `line`; no shadows on the page's own controls.

## Components

Native elements first: buttons, a search input, checkboxes, a select, and `dialog` drawers from the right edge.

## Interaction

- Every mode or state the user can enter is visible on screen without opening anything.
- Every overlay opens from the edge of the control that opened it and closes on Escape and on an outside click.
- Every icon-only button has a visible tooltip or label, and its effect can be undone.

## Motion

The one deliberate moment is the right-edge drawer sliding in over 200 ms on `--ease-drawer`.

- Decide by how often the user sees it. Nothing moves on a keyboard-started action or one used 100 or more times a day. What is seen tens of times a day gets a fast color or opacity change or nothing. Modals, drawers, and toasts get standard motion.
- Name what each motion is for: feedback, where something came from or went, a state change, or bridging content that would jump. With no purpose, it does not move. Data the user reads or acts on never moves for style.
- Interface motion stays under 300 ms. A modal, drawer, or sheet may take up to 500 ms, and a toast 400 ms. Hover takes 150 ms or less, changes only color or opacity, and sits behind `@media (hover: hover) and (pointer: fine)`.
- Curves, as tokens: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` to enter and exit, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` to move on screen, and `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` at 500 ms for a sheet on the screen's edge. A small floating drawer takes about 200 ms. Never ease-in.
- An entrance starts at scale 0.95 with opacity 0, never at scale 0. A popover scales from its trigger; a modal from the center.
- Anything the user can fire twice in a second uses a transition, not keyframes. A dragged element follows the finger with no easing; on release, a spring seeded with its speed finishes the move.
- An element leaves the way it came in. A deliberate action, such as a hold or a destructive confirm, moves slower; the system's response snaps.
- One entrance per container: when a panel slides in, its content is already there. No stagger on menus, lists, or tabs used often; a stagger elsewhere varies its timing by importance. Exits are shorter and run together. Motion never blocks a click.
- An animated blur stays under 20 px.

## Do's and Don'ts

- 2026-12-02 Do: UI text in Title Case for headings, buttons, tabs, and labels. Owner's standing preference.
- 2026-12-02 Don't: a colored bar on the side of a selected item, a card, a quote, or a callout. Use weight, fill, or an outline. Owner's standing preference.
- 2026-12-02 Don't: muted text for headings, labels, or options; muted is for descriptions and help text. Owner's standing preference.
- 2026-12-02 Don't: a tinted background behind a setting row. Owner's standing preference.
- 2026-12-02 Do: the Open Graph card takes Ghostty Atlas as its reference, a wall of theme swatches that reads as a big catalog. Owner's pick in the card interview.
- 2026-12-02 Do: one 1280 by 640 card serves both the site's `og:image` and the GitHub repository's social preview. Owner's pick; one size fits both slots.
- 2026-12-02 Do: the card carries the Fan Deck logo, "Claude Theme Lab", a one-sentence tagline, and the site's address; no theme count, so nothing on it goes stale. Owner's call after the first round: the name alone left out what the site is and where it lives.
- 2026-12-02 Don't: a wall of dozens of theme windows on the card; show a few large ones. Owner's call on the first round's Atlas Wall: "so much to look at."
- 2026-12-02 Do: the card is the Tilted Grid: the text in a left column, and fifteen theme windows in five rows tilted 10 degrees on the right, running off the top, right, and bottom edges. Owner's pick from the second round, with a fifth row so the tilt runs top to bottom.
- 2026-12-02 Do: the grid shows thirteen colorful dark themes, one per background hue family first, and two light themes, one warm and one cool. Owner's call: the plain dark themes and the first light pair looked too much alike.
- 2026-12-02 Do: the logo sits left of the two-line name at the name's full height, and the tagline and address start at the logo drawing's left edge. Owner's call.
- 2026-12-02 Do: the card's tagline is 34 px and its address 30 px, so both stay readable when a chat shrinks the card to about 500 px wide. Owner's call after the design review found them near 10 px at that size.
- 2026-12-02 Do: `bun run og` renders the card from the theme data in the local Firefox and writes `site/og.png`, which is committed; the Pages workflow only copies it. Owner's pick over rendering in CI.
