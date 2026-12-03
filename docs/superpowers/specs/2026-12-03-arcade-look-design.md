# The arcade look: design

Date: 2026-12-03. Goal: murmuration-ui-refresh. Look reference: `DESIGN.md` (rewritten for this change on this branch).

## Intent

Murmuration works; its owner dislikes how it looks. It should feel as finished as the owner's other tools, and in particular sit in the same family as the standup tracker's arcade cabinet. The picture is a murmuration at dusk: a pixel sunset, a telephone pole, neon wires, and one pixel bird per student.

Only the look changes. What the panel reads, decides and does to Meet stays exactly as it is.

## Goals

- The side panel, in every state, and the roster page are drawn as `DESIGN.md` describes.
- The header tally shows the room split at a glance: students per room, active students, working groups.
- The room list stays the place where rooms are checked and edited, with every control it has today.
- Every colour, font and radius comes from the tokens in `src/index.css`, which this branch already holds.

## Non-goals

- No change to `src/logic/`, `src/meet/`, `src/store.js`, `src/background.js` or `manifest.json`.
- No change to what `src/panel/controller.js` publishes or does. If a component needs something the view lacks, it derives it in the component.
- No new feature, control, setting or text, beyond the hidden lines for screen readers below.
- No light theme. `DESIGN.md` records light values; nothing switches them on.

## Anti-goals

- A bird that stands for no student, or a student with no bird.
- A picture that slows the panel during a live call, or that moves under `prefers-reduced-motion`.
- A state where the look hides a control or a line of text the owner has today.
- A network request from the built extension (fonts are bundled).

## Constraints

- Chrome extension, Manifest V3: no inline script, no remote font or image.
- The panel is about 360 px wide and may be widened; it must hold from 360 px up. The kit's checks also run it at 375, 768 and 1440 px, where it must not scroll sideways.
- The repo's `## Code conventions` hold, except the ones this change replaces (listed under "Conventions to record").
- Chat text and display names stay React text children. Name keys are looked up with `Object.hasOwn`.

## Approaches

1. **Canvas scene, SVG perched birds (chosen by the owner).** One `<canvas>` in the header draws the sky, sun, hills and the flying flocks, reading its colours from the tokens at run time. The wires and perched birds are inline SVG in the page. It is what the owner approved in the render, it keeps the DOM small (a flock of 30 birds is one canvas), and tokens still recolour everything.
2. **All SVG with CSS animation.** No canvas, but about 30 animated sprites of 40 rectangles each and a dithered sky in the DOM: heavy for a side panel, and the dither is thousands of nodes.
3. **Pre-drawn sprite images.** Cheap to draw, but each stage and group colour pair needs its own image, so the tokens could no longer recolour them.

## The approved render

The owner approved the look on the real Split screen on 2026-12-03, from a throwaway build: branch `design/arcade-direction`, worktree `~/Work/ATech/mmg-arcade-direction`. Its captures are in `docs/design/arcade/`:

- `arcade-split-360-480.png`: the Split screen at 360 and 480 px, 28 students, 5 stages, 8 rooms.
- `arcade-split-top.png`: a close-up of the header and the first rooms.
- `arcade-group-palette.png`: the group colour candidates; the owner picked white, blue, lime, red.
- `arcade-roster-1440.png`: the roster page with its sunset strip.

The throwaway build is a reference for sprites, measures and drawing code (`src/panel/arcade.tsx` there), never a base: it has no stories, arbitrary sizes in class names and colour literals. Nothing is merged from it.

## The panel

The question the screen answers: who is in which room, and is the split good enough to fill?

### The scene (header), in each state

| State | What the header shows |
|---|---|
| Loading | The short scene: title, sky, sun, hills. No lanes, no pole. |
| Before Start | The short scene. Below it, the line and the Start button as today. |
| Started, no answer yet | The short scene with the answer count ("0 answers"). Below it, the "No answers yet…" line as today. |
| Collecting (answers, no plan) | One lane per stage. Today's tally already previews the rooms before Split (`summary.stages[].rooms`), so each lane shows one flock per previewed room with its tag, exactly as after Split. The pole stands from the first lane down to the ground, with no wires. |
| Split | Lanes as above. The pole runs on down the room list. |
| Filling, Filled | As Split. A student placed after Fill is in `roomPeople`, so they join their room's flock and wire. |

- The title is "Murmuration"; the answer count sits on its line at the right, as today.
- A lane: the stage's label in its colour and its count, on a `background` label at the left; its rooms' flocks from the right edge, first room rightmost; behind each flock a tag with the room's letter and size (`A4`). A stage with more than three rooms flies them in two rows and its lane is taller.
- A flock: a leader, two behind, then the rest, as in the reference's `CLUSTER`. It must hold a room of any size the split can produce: past the reference's eight places the formation continues backwards in the same pattern.
- A lone student's stage (`summary.lone`): the lane's label carries today's line ("Ana is alone" or "Ana joins S01 Arc01 · A") and today's two icon buttons, with their labels, pressed states and disabled rule unchanged. A long line truncates with its full text as the tooltip. The student still has their bird (session's call): kept alone or not yet chosen, they have a room of their own in `summary.stages[].rooms`, drawn as a flock of one at the lane's right with its tag; joining another stage's room, they fly in that room's flock and their own lane has no bird.
- A bird's body, flying or perched, is its room's stage colour (so a student who joined another stage's room takes that room's colour, and their row keeps today's stage tag); wings and back take the working group's colour when the student is on the roster and in a group. An active student has the sparkle above the bird.
- The flocks flap and drift as `DESIGN.md`'s Motion section says, and hold one frame under `prefers-reduced-motion`. The drawing loop stops when the component unmounts and does not run while the document is hidden.
- The canvas redraws when its width changes.
- When flocks do not fit (session's call): a lane's flocks never pass under its label. A lane takes as many rows of flocks as it needs to keep them right of the label plus 8 px, and grows 38 px per row; the "more than three rooms" rule is the usual case of this. Sprites are never scaled or dropped.

### The room list

Shown once there is a plan, directly under the scene so the pole joins them.

- Each room: a wire in its stage colour off the pole; its name (as today, such as `S01 Arc01 · A`) in the stage colour and its count pill above the wire at the left; one perched bird per person of `roomPeople`, from the right, in the order of the rows; then the rows. When the birds do not fit at 32 px apart between the pole gutter and the right edge (session's call), the spacing closes evenly, down to 10 px, so birds overlap like a crowded wire, later birds in front; sprites keep their size and the wire block keeps its 66 px. At 360 px that holds 27 birds, more than a room can have. The room's name truncates before it reaches the first bird's sparkle.
- The count pill: the size, a star per active student, and a filled ring per working group with two or more members in the room. Rings and the thick group-coloured stretch of wire show only when working groups are kept together (today's `ties`, that is `!session.mixWorkingGroups`). A leg ring and coloured wings show whenever the student is in a group.
- A member row keeps today's cells and controls: name (with the chat message in its tooltip), group mark, `new`, `?`, the stage tag when it differs from the room's, the active star, and before Fill the stage picker and Ignore. The group mark becomes the group's ring and name.
- Between the scene and the rooms, as opaque boxes the pole passes behind: the three alerts drawn at the top today (owner names missing, notice, errors) and "Changed since Split…".
- After the rooms, in this order: the fill result, the Mix checkbox, then Re-split and Fill (and "Change rooms in Meet directly." once filled). Before there is a plan, Mix and Split stay at the bottom above End, as today.

### Below the rooms

"Working groups split by stage" moves from above the rooms to just after their buttons (owner's decision). Then, unchanged in order and behaviour: Not in a room yet, Flags, Unclear, No answer, Ignored, End, the Roster link, the Fake Meet box. They are restyled only: Silkscreen muted headings, dotted rules between rows, small text for hints, group rings in place of diamonds.

### Colours of stages and groups

- A stage's colour: its index in `summary.stages`, modulo 5, as `stage-1` … `stage-5`. The owner knows the colours can shift while answers arrive.
- A group's colour: its index among the roster's groups, modulo 4, as `group-1` … `group-4`. The view gives a member only the group's name, and the controller is not to change, so the panel takes the order of first appearance of group names in `session.members`. (Session's call: this can differ from the roster page's order; see "Left to the builder".)

### Screen readers

- The canvas and every sprite are hidden from the accessibility tree.
- Each lane is a list item whose text reads, for example, "S01 Arc01: 8 students, room A 4, room B 4" (visually hidden where it would repeat what is visible). The visible tags are hidden from the tree so nothing is read twice.
- Each room keeps a heading with its name, and the count pill an accessible label such as "4 students, 2 active, 1 working group". The rows already name everyone.
- The section keeps an "Rooms" heading, visually hidden.

### States the kit asks for

- Empty: the "No answers yet…" line; a section with no rows is not drawn (as today).
- Loading: the short scene only (as today, nothing else until the store is read).
- Error: the alerts, restyled.
- Widths: one column at every width. At 375 px nothing scrolls sideways; the room name may truncate before it reaches the birds. At 768 and 1440 px the sky and wires lengthen, labels stay left, birds stay right.

## The roster page

The question it answers: what does the roster hold, and how do I change it?

- The page's `<h1>` becomes the short scene with the title "Roster": sky, sun and hills across the page's full width, no lanes, no pole, no birds. Same in its loading state.
- Everything else keeps its layout and behaviour, restyled by the tokens and components: Silkscreen muted section headings, square controls, cabinet buttons. The sideways-scrolling table keeps its region, border and `scroll-shadow-x`.
- No group ring on this page.

## Components

| Component | Status |
|---|---|
| `Button`, `Badge`, `Checkbox`, `Input`, `Textarea`, `Select`, `Alert`, `Label`, `Toggle`, `Table` (`src/components/ui/*`) | Existing, hand-restyled to `DESIGN.md` (square, 2 px `input` outlines, base strips, no weights). Their stories stay and still show every variant. |
| `ActiveToggle`, `StageSelect`, `ClampedText` | Existing, restyled where they name old classes. |
| `Scene` | New: the header canvas with title, meta and lanes. Nothing existing draws a picture. |
| `Wire` | New: a room's wire with its perched birds and its label slot. |
| `Sprite` (with the sparkle) | New: one pixel sprite as SVG. |
| `Ring` | New: a working group's square ring; replaces the `Diamond` icon. |
| Room cluster and the plumage `sheen` | Removed, with the `--sheen-*` leftovers if any remain. |

Each new component gets its `<name>.stories.tsx` (object form, `fn()` callbacks, no `play`). `Scene` has stories for: short, five lanes, a lane with two rows of rooms, a lone stage, a room of nine. The Panel and RosterPage stories keep covering every state they cover today.

Sizes that the throwaway wrote as arbitrary classes (25, 18, 15, 13, 12 and 9 px type) become named type tokens in `src/index.css`'s `@theme`, matching `DESIGN.md`'s typography table, which now has a `count` level at 18 px for the answer count, a lane's total and the count pill. The two colours the throwaway wrote as literals are tokens too, added on this branch: `--sprite-shine` (a sprite's highlight cells) and `--shade` (the hard shadow under a lane label and the strip inside a count pill). Sprite grids, the cluster pattern and pixel measures are constants in the scene's module. The sky, sun, hills, pole and ink colours are read from the tokens already exported (`--sky-1` … `--sky-10`, `--sun-1` … `--sun-3`, `--hills`, `--pole*`, `--sprite-ink`); the sparkle uses `--star`.

## Demo data

`src/panel/demo.js` stays the small call it is (tests and stories lean on it). The panel's stories add one usual-size call (about 28 students, 5 stages, 8 rooms, 3 working groups, one of them split by stage) built through `src/logic/` functions, so the look is judged at the size it was designed for. The data in the throwaway's `demo.js` is the model.

## Screens this changes

`/src/panel/panel.html?fake`, `/src/panel/panel.html?fake&at=collecting`, `/src/panel/panel.html?fake&at=split`, `/src/panel/panel.html?fake&at=filled`, `/src/roster-page/roster-page.html?fake`.

## Checks

- `npm test`, `npm run typecheck`, `npm run build`, `npm run build-storybook`.
- `npm run check:extension` after a build: the built extension still loads and makes no network request.
- The ui kit's checks on the screens above.

## Conventions to record (in `CLAUDE.md`, `## Code conventions`)

Replace:
- "The look is hand-edited into `src/components/ui/*` (`icon-sm` is 28 px, and `Input` and `Textarea` are `text-sm` at every width)…": keep the rule, restate what the hand edits now are.
- "A room's pill, rows and tally cluster all draw from `roomPeople`…": now the pill, rows, wire and flock.

Add, one line each:
- Every bird is one student: the scene and the wires draw only from `roomPeople`.
- The canvas reads its colours from the tokens at run time; no colour literal in drawing code.
- A stage's colour is its place in `summary.stages`; a group's is its place among the call's groups; both always sit beside a printed label.
- Sprites and the canvas are hidden from the accessibility tree; a lane's hidden line and the rows carry the same facts.

(`CLAUDE.md` already names the two fonts on this branch.)

## Left to the builder

- How `Scene` is split into drawing functions and a component, and where the modules live under `src/panel/` or `src/components/`.
- The exact formation past eight birds, and the exact wording of the hidden lines, within the examples above.
- Whether the roster page's group order should drive the panel's group colours. It would need the controller to publish the order, which this change rules out; if the builder finds the mismatch confusing in the stories, they report it rather than change the controller.
- Whether `font-strong` and `tracking-title` remain as tokens or go with their last use.

## Before the extension is packed

`/Users/shoklah/Extensions/murmuration/mockups/` (outside the repo, in the built extension's folder) is throwaway and is deleted by the owner. The throwaway branch and worktree are deleted once the run is done.
