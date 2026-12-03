---
version: alpha
name: Murmuration
description: >
  An arcade cabinet at dusk. A pixel sunset behind the header, a telephone pole down the room list,
  each room a neon wire with one pixel bird per student. Dark only.
colors:
  primary: "#ffe14d"
  primary-foreground: "#100d22"
  primary-base: "#c9a800"
  background: "#100d22"
  foreground: "#f1eeff"
  card: "#18143a"
  card-foreground: "#f1eeff"
  popover: "#1f1a47"
  popover-foreground: "#f1eeff"
  secondary: "#2a2458"
  secondary-foreground: "#f1eeff"
  secondary-base: "#1a1640"
  muted: "#1f1a47"
  muted-foreground: "#b4addc"
  accent: "#262054"
  accent-foreground: "#f1eeff"
  destructive: "#ff6b6b"
  border: "#3d3577"
  input: "#7066c0"
  ring: "#4cd4ff"
  field: "#1f1a47"
  line: "#3d3577"
  star: "#ffe14d"
  headline: "#ffe14d"
  headline-shadow: "#ff5d8f"
  stage-1: "#ff5d8f"
  stage-2: "#4dff8f"
  stage-3: "#4cd4ff"
  stage-4: "#c48bff"
  stage-5: "#ff9a3d"
  group-1: "#f1eeff"
  group-2: "#4d6bff"
  group-3: "#c6ff3d"
  group-4: "#ff3b3b"
  pole: "#3d3577"
  pole-lit: "#7066c0"
  pole-shade: "#241f52"
  sprite-ink: "#100d22"
  sprite-shine: "#ffffff8c"
  shade: "#00000059"
  hills: "#241f52"
typography:
  body:
    fontFamily: VT323
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.15
  count:
    fontFamily: VT323
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.15
  small:
    fontFamily: VT323
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.15
  title:
    fontFamily: Silkscreen
    fontSize: 25px
    fontWeight: 700
    letterSpacing: -0.02em
  room:
    fontFamily: Silkscreen
    fontSize: 15px
    fontWeight: 400
  heading:
    fontFamily: Silkscreen
    fontSize: 13px
    fontWeight: 400
  lane:
    fontFamily: Silkscreen
    fontSize: 12px
    fontWeight: 400
  tag:
    fontFamily: Silkscreen
    fontSize: 9px
    fontWeight: 400
rounded:
  sm: 0px
  md: 0px
  lg: 0px
  full: 0px
spacing:
  row: 32px
  inside-group: 4px
  between-groups: 16px
  page: 12px
  pole-gutter: 32px
  wire: 66px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
  button-outline:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    rounded: "{rounded.md}"
  room-count:
    backgroundColor: "{colors.stage-1}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
  lane-label:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
  field:
    backgroundColor: "{colors.field}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
  alert:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.md}"
---

# Murmuration

## Overview

A murmuration is a flock of birds. The look is an arcade cabinet showing one at dusk, in the same
family as the standup tracker's cabinet.

- Every bird is one real student of the call. There are no decorative birds.
- The header is a pixel sunset. In it, the tally: one lane per stage, and in each lane one small
  flock per room.
- A telephone pole stands in the room list and rises into the sky, so header and list are one
  picture. The header has no hard bottom edge: its ground is the page's colour.
- Each room is a neon wire off the pole, in its stage's colour, with one perched bird per student
  and the students' rows under it.
- A yellow sparkle above a bird is an active student. A working group shows as its colour on the
  wings in flight and as a leg ring on the wire.

It is used in a side panel beside Meet's dark window, 360 px wide or a little more, during a live
call. The tally shows the split at a glance; the room list is where rooms are checked and edited.
The tally and the wires may say the same thing; they only look different.

## Colors

| Role | Value | Used for |
|---|---|---|
| background | `#100d22` | the page, the ground, sprite outlines |
| foreground | `#f1eeff` | text |
| card | `#18143a` | alerts |
| popover | `#1f1a47` | open dropdowns |
| primary | `#ffe14d` | the one main action per state (Start, Split, Fill), checked boxes |
| primary-foreground | `#100d22` | text on primary and on a room count |
| primary-base | `#c9a800` | the base strip of the primary button |
| secondary | `#2a2458` | outline buttons, pressed icon buttons, `new` and `?` badges |
| secondary-base | `#1a1640` | the base strip of an outline button |
| muted | `#1f1a47` | quiet fills |
| muted-foreground | `#b4addc` | metadata, hints, unlit icons, section headings |
| accent | `#262054` | the row under the mouse, the highlighted item in a dropdown |
| destructive | `#ff6b6b` | error text and the error box's border |
| border | `#3d3577` | the dotted rule between rows (decorative) |
| input | `#7066c0` | control outlines (3:1 or more) |
| ring | `#4cd4ff` | keyboard focus, links, the pole's insulators |
| field | `#1f1a47` | the fill of fields and dropdowns |
| star | `#ffe14d` | a lit active star in a row, the sparkle above a bird |
| headline, headline-shadow | `#ffe14d`, `#ff5d8f` | the title and its hard offset shadow |
| stage-1 … stage-5 | `#ff5d8f` `#4dff8f` `#4cd4ff` `#c48bff` `#ff9a3d` | one colour per stage |
| group-1 … group-4 | `#f1eeff` `#4d6bff` `#c6ff3d` `#ff3b3b` | one colour per working group |
| pole, pole-lit, pole-shade | `#3d3577`, `#7066c0`, `#241f52` | the pole's body, lit edge and shaded edge |
| sprite-ink | `#100d22` | the one-pixel outline and the eye of a sprite |
| sprite-shine | white at 55 % | the highlight cells on a perched bird |
| shade | black at 35 % | the hard shadow under a lane label, the strip inside a room count |
| sky-1 … sky-10 | `#100d22` `#16113a` `#221650` `#3a1a5e` `#5c1f68` `#8a2470` `#c43f7d` `#ff5d8f` `#ff7a6a` `#ff9a3d` | the sunset's bands, top to bottom |
| sun-1 … sun-3, hills | `#ffe14d` `#ffb347` `#ff7a6a`, `#241f52` | the sun's bands and the hills on the horizon |

Rules for the two palettes:

- A stage takes its colour by its place in the call's tally: the first stage listed is `stage-1`.
  A sixth stage reuses `stage-1`. A stage is never identified by colour alone: its label is printed
  in its lane and in each of its rooms' names.
- A working group takes its colour by its place in the roster's groups. White comes first because
  it is the only one that reads on all five stage colours; blue is weak on violet, lime sits near
  green, red is weak on pink and orange, so they come later. A fifth group reuses `group-1`. A
  group is never identified by colour alone: its name is printed in every member's row.
- Yellow is the title, the main action and the active star. No stage and no group is yellow.

Contrast, as checked (WCAG ratios, on background and on card): foreground 16.7 and 15.3;
muted-foreground 9.0 and 8.3; primary 14.6 and 13.4; ring 11.0 and 10.1; destructive 6.9 and 6.3;
input outline 3.9 and 3.6. Stage colours as text on background 6.5 to 14.5, and ink on a stage
colour the same. Group colours on background: white 16.7, lime 16.1, red 5.4, blue 4.4.
Muted-foreground on a field 7.7.

## Typography

Two families, both SIL Open Font License 1.1, bundled as `woff2` files. No font is loaded from the
network.

- **VT323** for everything people read: names, buttons, counts, hints. It is a bitmap terminal
  face, so it sits larger than a sans: body 20 px, small 17 px. The Tailwind scale is reset so
  `text-sm` and `text-base` are 20 px and `text-xs` is 17 px.
- **Silkscreen** for headings only, never running text.

| Level | Face and size | Used for |
|---|---|---|
| title | Silkscreen 700, 25 px | the page name, yellow with a 3 px pink hard shadow |
| room | Silkscreen 15 px | a room's name on its wire, in its stage colour |
| heading | Silkscreen 13 px | section headings, muted |
| lane | Silkscreen 12 px | a stage's label in its lane, in its stage colour |
| tag | Silkscreen 9 px | a flock's room letter and count (`A4`), in its stage colour |
| body | VT323 20 px | everything else |
| count | VT323 18 px | the answer count, a lane's total, a room count |
| small | VT323 17 px | group names, `Last: …`, stage beside a name, chat text |

VT323 has one weight, so emphasis is carried by face, size and colour, never by bold. Silkscreen
draws capitals only; no VT323 text is set in all-caps. Figures are tabular wherever they line up.

## Layout

- One column that fills the width it is given. The picture is anchored to both edges: the pole and
  the labels to the left, the flocks and the perched birds to the right. A wider panel only
  lengthens the sky and the wires.
- **Header (the scene):** the title and the answer count on one line, 14 px from the top. Lanes
  start 84 px down, one per stage, 42 px high (80 px when a stage has more than three rooms, which
  then fly in two rows). 44 px of horizon and ground follow the last lane.
- **Pole:** 8 px wide, 14 px from the left edge, from the first lane to the last room. Everything
  in the room list starts 32 px from the left edge, clear of the pole.
- **Room:** a 66 px wire block (name and count at the top left, birds at the right, standing on
  the wire), then its rows.
- Every list row is one line, 32 px high, on one grid: the name first and flexible, then fixed
  columns at the trailing edge (28 px per icon, 112 px for a stage dropdown). Rows are parted by a
  dotted 2 px rule.
- After the rooms: the Mix checkbox and Re-split and Fill, then "Working groups split by stage",
  then the other sections. Sections below the room list have 12 px page padding and 16 px between
  them.
- An alert sits between the header and the rooms as an opaque box; the pole passes behind it.
- **Roster page:** the same cabinet with no pole and no birds. Its title sits on a short strip of
  the same sunset (sky, sun and hills) across the top of the page.

## Elevation & Depth

Flat, like a screen: no drop shadows, no glows. Depth comes from the surface ladder (background,
card, popover). The exceptions are hard, unblurred offsets: the 4 px base strip inside the primary
and outline buttons, the 3 px strip inside a room count, the title's 3 px shadow and the 2 px shadow
under a lane label.

## Shapes

- The radius is 0 everywhere. Nothing is rounded.
- Sprites are drawn on a pixel grid, rendered crisp: a flying bird is 12 by 8 cells at 2 px with a
  one-cell ink outline; a perched bird is 12 by 10 cells at 2.5 px with no outline; the sparkle is
  5 by 5 cells.
- The sky is 4 px squares in ten bands, dithered in a checker where two bands meet. The wires and
  the pole are drawn in 2 and 4 px steps.
- Icons are the stack's line icons with square caps and mitred joins.

## Components

- **Title:** Silkscreen in `headline` with a 3 px hard offset shadow in `headline-shadow`.
- **Scene:** sky, stars, a half sun on the horizon at the right, hills, then ground in
  `background`. It is one canvas that reads its colours from tokens.
- **Lane:** on the left, a label on `background` with the stage's name in its colour and its total
  in foreground. On the right, the stage's rooms as flocks, the first room rightmost.
- **Flock:** one flying bird per student: a leader, two behind, then the rest. A tag with the
  room's letter and count trails it. A lone student's lane carries their line and the two choices
  as icon buttons in its label; their bird flies alone, or in the room they join. Flocks never pass
  under a lane's label: the lane takes more rows instead.
- **Flying bird:** body in the stage's colour; wings and back in the working group's colour when
  the student is in one. Two frames, wings up and down.
- **Sparkle:** a yellow pixel star with an ink outline, above an active student's bird, in the
  tally and on the wires.
- **Wire:** a 2 px line in the stage's colour from the pole to the right edge, sagging 4 px, on a
  4 px insulator stub. Under two or more members of one working group it is 4 px thick in the
  group's colour.
- **Perched bird:** one per student, from the right, 32 px apart (closer, down to 10 px, when a room would not fit), in the stage's colour. A member
  of a working group wears a leg ring in the group's colour; members of one group in a room sit
  24 px apart. The birds stand in the order of the rows beneath them.
- **Room count:** a square pill in the room's stage colour with ink text: the size, a star per
  active student and a filled ring per working group with two or more members there.
- **Ring:** a 10 px hollow square in a group's colour, before the group's name in a row.
- **Button, primary:** `primary` fill, ink text, a 4 px `primary-base` strip along the bottom.
  One per state.
- **Button, outline:** `secondary` fill, a 2 px `input` outline, a 4 px `secondary-base` strip.
- **Icon button:** 28 px, muted until hovered or pressed; hover fills with `accent`. Its label is
  its tooltip and its accessible name.
- **Badge:** square; `secondary` for `new` and `?`; a 1 px `input` outline for a stage tag.
- **Field, dropdown and checkbox:** `field` fill (the checkbox has none), a 2 px `input` outline.
- **Alert:** `card` with a 2 px `input` outline; an error uses `destructive` for text and outline.
- **Focus ring:** 3 px in `ring` around a control.
- **Link:** `ring` text, underlined.

## Do's and Don'ts

Do:

- Draw exactly one bird per student, in the tally and on the wires.
- Use monospace and pixel type everywhere. *(The kit's checklist lists monospace body type as a
  machine-made tell; here it is chosen: it is the cabinet.)*
- Give the title its hard pink shadow. *(Chosen too: a hard offset, never a blur or a glow.)*
- Animate the flocks: two-frame flapping and a 2 px drift per room. *(Decorative motion, chosen:
  it is the murmuration. It stops under reduced motion.)*
- Keep the scene's colours in bands and checker dither. *(It is the one place a colour ramp is
  decoration.)*
- Print the stage's label and the group's name wherever their colour is used.
- Keep a sprite's outline in the tally, so every stage colour reads on every band of the sky.

Don't:

- Don't add a bird, cloud or other sprite that stands for nothing.
- Don't round a corner, blur a shadow or add a glow.
- Don't use a smooth gradient anywhere, the scene included.
- Don't use yellow for a stage or a working group.
- Don't set running text in Silkscreen, or anything in bold VT323.
- Don't put a card around a room: the wire is the room's frame.
- Don't scale a sprite to a fractional pixel size other than the two given.

## Data display

- One value per cell. A room's make-up is a flock, a wire of birds or a count pill, never a sentence.
- Counts are right-aligned with tabular figures.
- Stages are shown by their label (`S02 DS`), never their code (`S02DS`).
- Zero is shown, muted. Unknown is a muted dash with an accessible label, never `0` or blank.
- A long name truncates with its full text as the tooltip; a long chat message is clamped to two
  lines and expands on click.
- A table that scrolls sideways sits in its own named, focusable region with a visible border.

## States

- **Empty:** one muted line that says what the area is and how it fills. A section with nothing
  in it is not drawn, unless the design gives it an empty line.
- **Loading:** storage is local and immediate, so no spinner. A running action disables its button
  and renames it (`Filling rooms…`).
- **Error:** an alert in `destructive` that says what failed and what to do next.

## Motion

- The flocks flap between two frames about three times a second, each bird a little out of step,
  and each room's flock drifts by 2 px as one. Nothing else moves for decoration.
- Hover and press change colour only, in under 150 ms.
- A dropdown opens with the stack's default fade, under 200 ms; nothing shifts the layout.
- With `prefers-reduced-motion`, the flocks hold one frame and transitions are removed.

## Dark mode

The extension is dark only: nothing switches a light theme on. Each role still has a light value,
taken from the standup tracker's light cabinet, so one can be added later without redesigning.
The scene is a sunset in both.

| Role | Dark (in use) | Light (recorded, not in use) |
|---|---|---|
| background | `#100d22` | `#f3f0ff` |
| foreground | `#f1eeff` | `#1a1640` |
| card | `#18143a` | `#ffffff` |
| popover | `#1f1a47` | `#ffffff` |
| primary | `#ffe14d` | `#d0216a` |
| primary-foreground | `#100d22` | `#ffffff` |
| primary-base | `#c9a800` | `#9c1850` |
| secondary | `#2a2458` | `#e9e4ff` |
| secondary-foreground | `#f1eeff` | `#1a1640` |
| secondary-base | `#1a1640` | `#d6cff5` |
| muted | `#1f1a47` | `#e9e4ff` |
| muted-foreground | `#b4addc` | `#575080` |
| accent | `#262054` | `#ebe6ff` |
| destructive | `#ff6b6b` | `#c4202f` |
| border | `#3d3577` | `#d6cff5` |
| input | `#7066c0` | `#7a70b8` |
| ring | `#4cd4ff` | `#0a6fa0` |
| field | `#1f1a47` | `#ffffff` |
| line | `#3d3577` | `#d6cff5` |
| star | `#ffe14d` | `#8a6400` |
| headline | `#ffe14d` | `#1a1640` |
| headline-shadow | `#ff5d8f` | `#ffd84d` |
| stage-1 … stage-5 | `#ff5d8f` `#4dff8f` `#4cd4ff` `#c48bff` `#ff9a3d` | `#c81e5a` `#0f7a3e` `#0a6fa0` `#7136c8` `#a14700` |
| group-1 … group-4 | `#f1eeff` `#4d6bff` `#c6ff3d` `#ff3b3b` | `#1a1640` `#2a3fd0` `#5a7a00` `#c4202f` |
| pole, pole-lit, pole-shade | `#3d3577` `#7066c0` `#241f52` | `#7a70b8` `#a8a0dc` `#575080` |
| sprite-ink | `#100d22` | `#100d22` |
| sprite-shine, shade | white at 55 %, black at 35 % | the same |
| sky, sun, hills | as above | as above |

The light values are recorded, not checked for contrast.

## Chart colours

The extension has no chart. If one is added, its series take the stage colours in order, then
`muted-foreground`, read from tokens at run time.

---

References: the standup tracker's cabinet (`~/Work/ATech/standup-tracker/DESIGN.md`, the owner's
own project, as read on 2026-12-03) for the palette, the two faces, the square shapes and the
cabinet buttons; the scene, the pole, the wires and the flocks are this project's own, settled over
nine rounds of mockups and rendered on the Split screen on 2026-12-03. It follows no kit genre and
no library reference. The look before this one was "Starling plumage" (2026-11-22).
