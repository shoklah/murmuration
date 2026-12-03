# The Arcade Look Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Draw Murmuration's side panel and roster page as `DESIGN.md`'s arcade cabinet: a pixel sunset header with flocks in stage lanes, a pole, and each room as a wire of perched birds, with no change in behaviour.

**Architecture:** Pure geometry and view-shaping live in plain JavaScript modules under `src/panel/` with node tests (`picture.js`, `sprites.js`, `scene-draw.js`, `look.js`). Four new components (`Sprite`, `Ring`, `Wire`, `Scene`) draw from them; `Panel.tsx` and `RosterPage.tsx` are re-laid on top. The base shadcn components are hand-restyled to the tokens this branch already exports.

**Tech Stack:** React 19, Tailwind 4 with `@theme` tokens in `src/index.css`, shadcn components in `src/components/ui`, Storybook 10, Node's test runner, a 2D `<canvas>`.

**Spec:** `docs/superpowers/specs/2026-12-03-arcade-look-design.md`. Look reference: `DESIGN.md`. Approved captures: `docs/design/arcade/`.

**Reference build (read, never copy wholesale or merge):** `~/Work/ATech/mmg-arcade-direction`, files `src/panel/arcade.tsx`, `src/panel/Panel.tsx`, `src/components/ui/*`, `src/panel/demo.js`. It holds the sprite grids, the sky, sun and hills drawing and the class changes the owner approved. It also holds colour literals and arbitrary sizes, which this plan replaces with tokens.

**Beyond the spec (the owner rules on it at plan approval):** the spec asks for the usual-size call in stories only. Task 4 also adds the page mode `?fake&call=usual` and its screen, because the ui kit's checks run on page URLs and the approved captures show the usual call. If the owner says no, Task 4 drops the `main.tsx` change, the sixth screen and the convention line, and compares in the `UsualSplit` story.

## Global Constraints

- No change to `src/logic/`, `src/meet/`, `src/store.js`, `src/background.js`, `manifest.json`, or to what `src/panel/controller.js` publishes or does.
- No new control, setting or visible text. The only new text is the visually hidden lines and accessible labels this plan names.
- No colour literal, arbitrary `text-[…]`, `bg-[…]`, `shadow-[…]`, `rounded-[…]`, `font-[…]`, `leading-[…]` or `tracking-[…]` in hand-written files. Colours, type sizes and shadows are tokens in `src/index.css`. Layout-only arbitrary values (sizes, positions, grid templates) are allowed. A stage or group colour is passed as `var(--stage-N)` / `var(--group-N)` in a `style` attribute.
- Canvas drawing code takes every colour from a palette object read from the tokens at run time.
- Every bird is one student: flocks and wires are built only from `roomPeople`.
- Chat text and display names are React text children. Name-keyed lookups use `Map` or `Object.hasOwn`, never `in` or a plain object indexed by a display name or group name.
- Hand-written components declare no return type and import `cn` from `@/lib/utils`.
- Every component `.tsx` has a `<name>.stories.tsx` beside it in object form (`satisfies Meta<typeof X>`), callbacks from `fn()`, no `play`.
- The built extension makes no network request; fonts stay the bundled `woff2` files.
- Nothing moves under `prefers-reduced-motion: reduce`.
- Commit after each task; every commit message ends with the attribution line the session gives.

## Review Focus

1. A room of nine or more people on a 360 px wire: every bird is drawn right of the pole gutter, none dropped or shrunk. (Task 1 test `perchXs closes the spacing…`; Task 2 story `Crowded`.)
2. A stage whose flocks do not fit beside its label at 360 px: flocks wrap to more rows and never sit under the label. (Task 1 tests `layoutScene wraps…` and `…keeps a flock that fits nowhere`.)
3. A group named `__proto__` or `constructor`, and a member off the roster who has a group name: colours come from a `Map`, the off-roster member gets no group colour. (Task 4 test `lookOf is safe with hostile group names`.)
4. A sixth stage and a fifth group: colours reuse the first, and the printed labels still tell them apart. (Task 4 test `lookOf reuses colours in order`.)
5. Reduced motion or a hidden tab: the drawing loop does not run. Reduced motion draws one frame (Task 3 test `frames stops…`; Task 3 step 6 check); every later frame is asked for through `requestAnimationFrame`, which Chrome does not fire in a hidden document.

---

### Task 1: Geometry and sprites

**Files:**
- Create: `src/panel/sprites.js`, `src/panel/picture.js`
- Test: `test/sprites.test.js`, `test/picture.test.js`

**Interfaces:**
- Produces, from `src/panel/sprites.js`:
  - `PERCH`, `FLY_UP`, `FLY_DOWN`, `SPARK`: `string[]` grids, copied from the reference's `arcade.tsx`, `'.'` meaning empty.
  - `cells(grid)` → `{ x: number, y: number, role: 'body'|'group'|'shine'|'ink'|'star' }[]`, one per non-empty cell. Roles by character: `#`, `b`, `l` → `body`; `w`, `r` → `group`; `s` → `shine`; `e`, `k` → `ink`; `y` → `star`.
  - `outline(grid)` → `{ x, y }[]`: the cells one step up, down, left or right of any non-empty cell, without duplicates (they may overlap the sprite's own cells; the sprite is drawn over them).
- Produces, from `src/panel/picture.js`:
  - `LANES_TOP = 84`, `SHORT_HEIGHT = 124`, `POLE_GUTTER = 32`, `WIRE_HEIGHT = 66`.
  - `formation(n)` → `[col, row][]` of length `n`.
  - `layoutScene(lanes, width)` where `lanes` is `{ flocks: number[], labelWidth: number }[]` (each flock its size) → `{ height: number, lanes: { top, height, mid, birds: { flock: number, index: number, x: number, y: number }[], tags: { flock: number, x: number, y: number }[] }[] }`. `x`, `y` are the top-left of a flying sprite's 12 by 8 grid in canvas pixels at 2 px per cell.
  - `perchXs(tied, width)` where `tied` is `boolean[]`, one per bird (`tied[i]`: bird `i` sits with bird `i - 1`) → `number[]`, each bird's anchor x. A perched sprite's grid starts at `x - 14`.
  - `wireY(x, width)` → `number`, the wire's top y at `x` inside the 66 px wire block.

- [ ] **Step 1: Write the failing tests**

`test/sprites.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { PERCH, FLY_UP, FLY_DOWN, SPARK, cells, outline } from '../src/panel/sprites.js';

test('grids are rectangular', () => {
  for (const [grid, w, h] of [[PERCH, 12, 10], [FLY_UP, 12, 8], [FLY_DOWN, 12, 8], [SPARK, 5, 5]]) {
    assert.equal(grid.length, h);
    for (const line of grid) assert.equal(line.length, w);
  }
});

test('cells names each role', () => {
  const roles = new Set(cells(PERCH).map(c => c.role));
  assert.deepEqual([...roles].sort(), ['body', 'group', 'ink', 'shine']);
  assert.deepEqual(new Set(cells(FLY_UP).map(c => c.role)), new Set(['body', 'group', 'ink']));
  assert.deepEqual(new Set(cells(SPARK).map(c => c.role)), new Set(['ink', 'star']));
  assert.equal(cells(SPARK).length, 13);
});

test('outline surrounds a sprite without duplicates', () => {
  const out = outline(SPARK);
  assert.equal(new Set(out.map(c => `${c.x},${c.y}`)).size, out.length);
  assert.ok(out.some(c => c.x === 2 && c.y === -1));
  assert.ok(out.some(c => c.x === -1 && c.y === 2));
});
```

`test/picture.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { LANES_TOP, SHORT_HEIGHT, formation, layoutScene, perchXs, wireY } from '../src/panel/picture.js';

test('formation leads with one, two behind, then the rest, and never repeats a place', () => {
  assert.deepEqual(formation(5), [[0, 0], [-1, -1], [-1, 1], [-2, 0], [-2, -2]]);
  assert.deepEqual(formation(11).slice(5), [[-2, 2], [-3, -1], [-3, 1], [-4, 0], [-4, -2], [-4, 2]]);
  const places = formation(40);
  assert.equal(new Set(places.map(String)).size, 40);
  assert.ok(places.every(([, row]) => Math.abs(row) <= 2));
});

test('layoutScene with no lane is the short scene', () => {
  assert.deepEqual(layoutScene([], 360), { height: SHORT_HEIGHT, lanes: [] });
});

test('layoutScene places two flocks of four in one row', () => {
  const { height, lanes: [lane] } = layoutScene([{ flocks: [4, 4], labelWidth: 110 }], 360);
  assert.equal(height, LANES_TOP + 42 + 44);
  assert.deepEqual([lane.top, lane.height, lane.mid], [84, 42, 105]);
  assert.equal(lane.birds.length, 8);
  assert.deepEqual(lane.birds[0], { flock: 0, index: 0, x: 320, y: 97 });
  assert.deepEqual(lane.birds[1], { flock: 0, index: 1, x: 308, y: 88 });
  assert.deepEqual(lane.birds[4], { flock: 1, index: 0, x: 238, y: 97 });
  assert.deepEqual(lane.tags, [{ flock: 0, x: 280, y: 101 }, { flock: 1, x: 198, y: 101 }]);
});

test('layoutScene wraps flocks that would pass under the label', () => {
  const { lanes: [lane] } = layoutScene([{ flocks: [4, 4, 4], labelWidth: 110 }], 360);
  assert.equal(lane.height, 80);
  assert.deepEqual(lane.birds[8], { flock: 2, index: 0, x: 320, y: 135 });
  assert.ok(lane.tags.every(tag => tag.x >= 32 + 110 + 8));
  // wider, they fit one row
  assert.equal(layoutScene([{ flocks: [4, 4, 4], labelWidth: 110 }], 480).lanes[0].height, 42);
});

test('layoutScene keeps a flock that fits nowhere, alone in its row', () => {
  const { lanes: [lane] } = layoutScene([{ flocks: [9, 3], labelWidth: 300 }], 360);
  assert.equal(lane.birds.length, 12);
  assert.equal(lane.height, 80);
});

test('layoutScene stacks lanes', () => {
  const { height, lanes } = layoutScene([{ flocks: [3], labelWidth: 90 }, { flocks: [], labelWidth: 200 }, { flocks: [1], labelWidth: 200 }], 360);
  assert.deepEqual(lanes.map(l => l.top), [84, 126, 168]);
  assert.equal(height, 84 + 3 * 42 + 44);
  assert.deepEqual(lanes[1].birds, []);
});

test('perchXs sits birds from the right, 32 apart, 24 within a working group', () => {
  assert.deepEqual(perchXs([false, false, false, false], 360), [222, 254, 286, 318]);
  assert.deepEqual(perchXs([false, true, true, false], 360), [238, 262, 286, 318]);
  assert.deepEqual(perchXs([], 360), []);
});

test('perchXs closes the spacing when a room does not fit, never past the pole gutter', () => {
  const xs = perchXs(Array(12).fill(false), 360);
  assert.equal(xs.length, 12);
  assert.equal(xs.at(-1), 318);
  assert.equal(xs[0], 54);
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] >= 10);
  assert.ok(perchXs(Array(27).fill(false), 360)[0] >= 54);
});

test('wireY sags four pixels in the middle, in two-pixel steps', () => {
  assert.equal(wireY(22, 360), 56);
  assert.equal(wireY(191, 360), 60);
  assert.equal(wireY(360, 360), 56);
  assert.equal(wireY(100, 360) % 2, 0);
});
```

- [ ] **Step 2: Run them to see them fail**

Run: `node --test test/sprites.test.js test/picture.test.js`
Expected: FAIL, modules not found.

- [ ] **Step 3: Write `src/panel/sprites.js`**

Copy the four grids from the reference. `cells` and `outline` as specified above.

- [ ] **Step 4: Write `src/panel/picture.js`**

The rules the tests pin, with the reference's measures (2 px cells, `UX = 12`, `UY = 9`):

- `formation`: column 0 holds row 0; odd columns hold rows −1, 1; even columns from 2 hold rows 0, −2, 2; columns go 0, −1, −2, …
- A flock's leader of the first flock in a row is at `x = width - 40`. A bird is at `leaderX + col * 12`, `rowMid + row * 9 - 8`.
- A flock's depth is its largest `|col|`. Its tag is at `leaderX - depth * 12 - 16`, `rowMid - 4`. The next flock's leader is `58 + 12 * max(2, depth)` to the left.
- A flock starts a new row when its tag's x would be less than `POLE_GUTTER + labelWidth + 8` and it is not the first flock of its row.
- A lane's height is `42 + (rows - 1) * 38` (42, then 80 for two rows, as `DESIGN.md` and the spec say; the reference drew 44 and 82); row `r` of `rows` has `rowMid = mid + (r - (rows - 1) / 2) * 38`; lanes stack from `LANES_TOP`; the scene's height is the last lane's bottom plus 44, or `SHORT_HEIGHT` with no lane.
- `perchXs`: the last bird at `width - 42`; gaps of 32, or 24 where `tied`; when the first bird would be left of 54, all gaps scale by one factor so it lands on 54, results rounded.
- `wireY(x, width)`: `t = (x - 22) / (width - 22)`; `round((56 + 16 * t * (1 - t)) / 2) * 2`.

- [ ] **Step 5: Run the tests**

Run: `node --test test/sprites.test.js test/picture.test.js`, then `npm test`
Expected: PASS, and the whole suite still passes.

- [ ] **Step 6: Commit**

```bash
git add src/panel/sprites.js src/panel/picture.js test/sprites.test.js test/picture.test.js
git commit -m "feat: sprite grids and the picture's geometry"
```

---

### Task 2: Cabinet components, and Sprite, Ring and Wire

**Kit:** ui [react-tailwind-shadcn]
**Screens:** /src/panel/panel.html?fake&at=split, /src/roster-page/roster-page.html?fake
**Failing-test check:** exempt: styling of existing components and three presentational components whose geometry Task 1 tests; the repo has no test runner for `.tsx`.

**Files:**
- Modify: `src/index.css` (the `@theme inline` block and utilities only; the `:root` colour values stay)
- Modify: `src/components/ui/button.tsx`, `badge.tsx`, `checkbox.tsx`, `input.tsx`, `textarea.tsx`, `select.tsx`, `alert.tsx`, `label.tsx`, `toggle.tsx`, `table.tsx` (only the ones that name an old class)
- Modify: `src/components/StageSelect.tsx`, `src/components/ActiveToggle.tsx`
- Create: `src/components/Sprite.tsx`, `Sprite.stories.tsx`, `Ring.tsx`, `Ring.stories.tsx`, `Wire.tsx`, `Wire.stories.tsx`

**Interfaces:**
- Consumes (Task 1): `PERCH`, `SPARK`, `cells` from `@/panel/sprites.js`; `perchXs`, `wireY`, `POLE_GUTTER`, `WIRE_HEIGHT` from `@/panel/picture.js`.
- Produces:
  - Type tokens as Tailwind utilities: `text-title` (25 px), `text-count` (18 px), `text-room` (15 px), `text-heading` (13 px), `text-lane` (12 px), `text-tag` (9 px), each with line-height 1.15, beside the existing `text-xs` (17 px) and `text-sm` (20 px). `cn` does not know these six names as sizes and merges them as text colours (`cn('text-count text-muted-foreground')` gives `text-muted-foreground`), so they are written only in literal `className` strings on plain elements, never through `cn` or a ui component's `className`.
  - Colour utilities `sprite-ink` and `sprite-shine` (so `fill-sprite-ink` and `fill-sprite-shine` exist). `--shade` and `--hills` get none: they are read as `var(--shade)` in the shadow tokens and by the canvas.
  - Shadow tokens: `shadow-base-primary` (`inset 0 -4px 0 var(--primary-base)`), `shadow-base-secondary` (`inset 0 -4px 0 var(--secondary-base)`), `shadow-base-count` (`inset 0 -3px 0 var(--shade)`), `shadow-label` (`2px 2px 0 var(--shade)`).
  - Utilities: `title-shadow` (`text-shadow: 3px 3px 0 var(--headline-shadow)`), `row-dots` (the reference's dotted 2 px rule in `--border` above every row but the first), and a base rule giving `svg.lucide` square caps and mitred joins.
  - `export type Bird = { key: string; active: boolean; group: string | null; tied: boolean }` from `@/components/Sprite` (`group`: a CSS colour, or null; `tied`: the bird sits with the one before it, same working group).
  - `<Sprite grid px body group? className? style? />`: one sprite as an `aria-hidden` SVG with crisp edges; `body` and `group` are CSS colours; `shine`, `ink` and `star` cells use the tokens' fill utilities.
  - `<Sparkle px className? style? />`: the `SPARK` sprite.
  - `<Ring color solid? />`: `aria-hidden`; hollow 10 px square with a 3 px border in `color`, or with `solid` a 9 px square filled with `color` inside a 2 px `background` border.
  - `useWidth(ref)` → `number`, exported from `@/components/Wire`: an element's width, kept up to date by a `ResizeObserver`, 360 until measured (the reference's `useWidth` in `arcade.tsx`).
  - `<Wire color birds ties label />` with `birds: Bird[]`, `ties: boolean`, `label: ReactNode`: the 66 px wire block of the spec's room list.

- [ ] **Step 1: Add the tokens and utilities to `src/index.css`** as listed under Produces. Name them exactly so.

- [ ] **Step 2: Restyle the base components** to `DESIGN.md`'s Components section, taking the reference's class changes as the model and replacing its arbitrary shadows with the shadow tokens: buttons (primary and outline with their base strips and 4 px of bottom padding, ghost hovering `accent`, no font weight), badge (no weight, `input` outline), checkbox, input, textarea and select (2 px `input` outline, `field` fill, select popover ringed in `input`), alert (`card`, 2 px `input` outline), label (no weight), `StageSelect` and `ActiveToggle` (hover `accent`). After this step `grep -rn "primary/\|font-semibold\|font-bold\|font-medium" src/components` prints nothing.

- [ ] **Step 3: Write `Sprite.tsx`, `Ring.tsx` and their stories.** Sprite stories: a perched bird, a perched bird with a group colour, the sparkle; each on `stage-1`. Ring stories: hollow and solid in each of the four group colours.

- [ ] **Step 4: Write `Wire.tsx` and its stories.**
  - Measures its own width with `useWidth` and draws: the wire as 4 px wide, 2 px high steps from x 22 to the right edge at `wireY`; a 20 by 4 px insulator stub at x 4, y 54, in `pole-lit`; under each run of tied birds (`ties` and `bird.tied`; a run is a bird and the tied birds that follow it) a 4 px high stretch in the group's colour from the run's first `x - 14` to its last `x + 18`, at the first bird's `wireY`.
  - Birds: `perchXs(tied, width)` with `tied[i] = ties && birds[i].tied`; each a `Sprite` of `PERCH` at 2.5 px in `color`, grid at `x - 14`, standing on `wireY(x) - 24`; later birds in front; a `Sparkle` above an active one at the reference's offset.
  - `label` sits at the top left, 32 px in, 6 px down, and may not reach the first bird's sparkle: its box ends at the first bird's `x - 5`, 4 px before the sparkle's place (13 px right of the sprite's left edge, 14 px above its top, the reference's offset), and its content truncates. At 360 px with four birds that is 217, which holds `S01 Arc01 · B` and its pill as in `arcade-split-top.png`.
  - Everything drawn is `aria-hidden`; `label` is the only accessible content.
  - Stories (birds written out with their `tied`): three birds; four with two tied and one active; `Crowded` with twelve birds in a 360 px frame; `ties: false` with grouped birds.

- [ ] **Step 5: Verify**

Run: `npm run typecheck && npm test && npm run build && npm run build-storybook`
Expected: all pass. Open the `Wire` and `Button` stories in Storybook and compare with `docs/design/arcade/arcade-split-top.png`.

- [ ] **Step 6: Commit**

```bash
git add src/index.css src/components
git commit -m "feat: cabinet styling for the base components, and Sprite, Ring and Wire"
```

---

### Task 3: The scene

**Kit:** exempt: the scene reaches no screen until Task 4, whose kit checks and review cover it. Its implementer still reads the kit's `guidance.md` and `motion.md` first.

**Files:**
- Create: `src/panel/scene-draw.js`, `test/scene-draw.test.js`
- Create: `src/components/Scene.tsx`, `src/components/Scene.stories.tsx`

**Interfaces:**
- Consumes (Task 1): `FLY_UP`, `FLY_DOWN`, `SPARK`, `cells`, `outline`; `layoutScene`, `LANES_TOP`. (Task 2): the type, colour and shadow tokens, `title-shadow`, `type Bird` from `@/components/Sprite`, and `useWidth` from `@/components/Wire`.
- Produces, from `src/panel/scene-draw.js`:
  - `PALETTE_TOKENS`: `string[]`, the custom property names the scene reads: `--sky-1` … `--sky-10`, `--sun-1` … `--sun-3`, `--hills`, `--background`, `--border`, `--muted-foreground`, `--star`, `--sprite-ink`.
  - `drawBackdrop(ctx, { width, height, palette })`: sky, stars, sun, hills and ground, as the reference draws them, the sun centred 60 px from the right edge.
  - `drawBirds(ctx, { birds, palette, t })` where `birds` is `{ x, y, body, group, active, phase, room }[]` (`body`, `group` already resolved colours): each bird with its ink outline, wings up or down by `t` and `phase`, the reference's 2 px drift per `room`, and the sparkle above an active one.
  - `frames(draw, { still, schedule })` → `stop()`: calls `draw(t)` once, then about 30 times a second unless `still`. `schedule(fn)` asks for the next frame and returns its cancel, so the test needs no DOM; `Scene` passes the reference's 33 ms timeout followed by `requestAnimationFrame`, which Chrome does not fire in a hidden document.
- Produces: `<Scene title meta lanes />` from `@/components/Scene`, with
  `export type Lane = { key: string; label: string; count: number; color: string; line: string; flocks: { letter: string; birds: Bird[] }[]; extra?: ReactNode }`.

- [ ] **Step 1: Write the failing tests**, `test/scene-draw.test.js`, with a fake context that records `fillStyle` at each `fillRect`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { PALETTE_TOKENS, drawBackdrop, drawBirds, frames } from '../src/panel/scene-draw.js';

const palette = Object.fromEntries(PALETTE_TOKENS.map((name, i) => [name, `#0000${String(i).padStart(2, '0')}`]));
function fakeCtx() {
  const used = [];
  return { used, fillStyle: '', fillRect(x, y, w, h) { used.push({ fill: this.fillStyle, x, y, w, h }); } };
}

test('the backdrop paints only palette colours and covers the canvas', () => {
  const ctx = fakeCtx();
  drawBackdrop(ctx, { width: 360, height: 338, palette });
  const allowed = new Set(Object.values(palette));
  assert.ok(ctx.used.length > 100);
  assert.ok(ctx.used.every(r => allowed.has(r.fill)));
  assert.ok(ctx.used.some(r => r.x === 0 && r.y === 0));
  assert.ok(ctx.used.every(r => r.x < 360));
});

test('birds paint their own colours, the ink and the star only', () => {
  const ctx = fakeCtx();
  const bird = { x: 100, y: 50, body: '#aa0000', group: '#00bb00', active: true, phase: 0, room: 0 };
  drawBirds(ctx, { birds: [bird, { ...bird, x: 200, group: null, active: false }], palette, t: 0 });
  const fills = new Set(ctx.used.map(r => r.fill));
  assert.deepEqual([...fills].sort(), ['#00bb00', '#aa0000', palette['--sprite-ink'], palette['--star']].sort());
});

test('frames stops when still and when stopped', () => {
  let queued = null, draws = 0;
  const opts = still => ({ still, schedule: fn => { queued = fn; return () => { queued = null; }; } });
  frames(() => { draws++; }, opts(true));
  assert.equal(draws, 1);
  assert.equal(queued, null);

  draws = 0;
  const stop = frames(() => { draws++; }, opts(false));
  assert.equal(draws, 1);
  queued(); assert.equal(draws, 2);
  assert.notEqual(queued, null);
  stop(); assert.equal(queued, null);
});
```

- [ ] **Step 2: Run to see them fail**

Run: `node --test test/scene-draw.test.js`
Expected: FAIL, module not found.

- [ ] **Step 3: Write `src/panel/scene-draw.js`** from the reference's `sky`, `sun`, `ground` and `stamp`, every colour taken from `palette` (the stars use `--muted-foreground` and `--star`; the ground is `--background`; its dashes `--border`). No DOM access and no colour literal in this file.

- [ ] **Step 4: Run the tests**

Run: `node --test test/scene-draw.test.js`
Expected: PASS.

- [ ] **Step 5: Write `Scene.tsx`**
  - A `<header>` whose height is `layoutScene(…).height`. It measures its width with `useWidth` and each lane label's width (refs, read in a layout effect; 150 until measured), and lays out again when either changes.
  - One `<canvas aria-hidden>` covering it, pixelated, sized in CSS pixels. An effect resolves `PALETTE_TOKENS` and each lane's and bird's `var(--…)` colour with `getComputedStyle(document.documentElement)`, then runs `frames` with `still` true under `matchMedia('(prefers-reduced-motion: reduce)')` or when no lane has a bird (the short scene and the roster page draw once), and `schedule` as a 33 ms timeout followed by `requestAnimationFrame` (its cancel clears both), and returns `stop` as its cleanup.
  - The title: an `<h1>` in `font-heading text-title font-bold tracking-title text-headline title-shadow`, 14 px from the top and sides; `meta` on its line at the right in `text-count text-muted-foreground`.
  - Lanes as a `<ul>`; each `<li>` holds a visually hidden span with `lane.line`, the label (absolute, 32 px from the left, vertically centred on the lane, `bg-background shadow-label`, `aria-hidden` on the stage name and count since `line` says them; `extra` stays exposed), and the tags (`aria-hidden`, `font-heading text-tag`, in `lane.color`). The label's maximum width leaves 100 px at the right, so a flock of one and its tag always fit; its content truncates.
  - With no lane it is the short scene.

- [ ] **Step 6: Write `Scene.stories.tsx`**: `Short`; `FiveLanes` (the usual call's shape: 4+4, 4, 4+3, 3+3, 3, with actives and three groups); `Wrapped` (one stage with four rooms in a 360 px frame); `LoneStage` (a lane with one bird, a long `extra` line and two icon buttons); `RoomOfNine`. Check in Storybook: with the system set to reduce motion, the birds hold still; `FiveLanes` matches `docs/design/arcade/arcade-split-top.png`.

- [ ] **Step 7: Verify**

Run: `npm run typecheck && npm test && npm run build-storybook`
Expected: all pass.

- [ ] **Step 8: Commit**

```bash
git add src/panel/scene-draw.js test/scene-draw.test.js src/components/Scene.tsx src/components/Scene.stories.tsx
git commit -m "feat: the scene, a sunset with flocks in stage lanes"
```

---

### Task 4: The panel

**Kit:** ui [react-tailwind-shadcn]; tags: motion
**Screens:** /src/panel/panel.html?fake, /src/panel/panel.html?fake&at=collecting, /src/panel/panel.html?fake&at=split, /src/panel/panel.html?fake&at=filled, /src/panel/panel.html?fake&at=split&call=usual

**Files:**
- Create: `src/panel/look.js`, `test/look.test.js`, `src/panel/demo-usual.js`
- Modify: `src/panel/Panel.tsx`, `src/panel/Panel.stories.tsx`, `src/panel/fake-states.js`, `test/fake-states.test.js`, `src/panel/main.tsx`
- Modify: `CLAUDE.md` (`## Kits` screens line, `## Code conventions`)

**Interfaces:**
- Consumes: `Scene`, `type Lane` (Task 3); `Wire`, `Ring`, `type Bird` (Task 2); `LANES_TOP` (Task 1).
- Produces, from `src/panel/look.js` (plain JavaScript, typed with JSDoc from `controller.js`'s typedefs):
  - `roomPeople(room, members)` → `Member[]`: moved here from `Panel.tsx`, unchanged (`members` is the `Map` by key).
  - `lookOf(session)` → `{ stage(code): string, group(name): string | null }`. `stage`: `var(--stage-N)` with `N = (index of code in session.summary.stages) % 5 + 1`, index 0 when absent. `group`: `var(--group-N)` with `N = (index of name among the distinct group names of on-roster members of session.members, in order of first appearance) % 4 + 1`; `null` for `null` or an unknown name.
  - `birdsOf(people, look)` → `Bird[]`: `{ key, active, group: onRoster ? look.group(m.group) : null, tied }`, `tied` true when the person and the one before are both on the roster with the same non-null group name (compared by name, so two groups that share a colour never tie).
  - `laneLine(label, count, flocks)` → for `('S01 Arc01', 8, [{letter:'A',birds:[…4]},{letter:'B',birds:[…4]}])`: `'S01 Arc01: 8 students, room A 4, room B 4'`. `count` is the stage's visible count (`summary.stages[].count`), which can differ from its rooms' sizes; one student reads `1 student`; no flock reads `'S02 DS: 1 student, no room'`.
  - `lanesOf(session, members, look)` → `{ key, label, count, color, line, flocks, lone }[]`, one per `summary.stages` entry: `flocks` from the entry's `rooms` (`letter` the text after the last `' · '` of the room's name, `birds` from `birdsOf(roomPeople(…))`), `line` from `laneLine(label, count, flocks)`, `lone` the `summary.lone` entry of that stage or `null`.
  - `countLabel(people, tiedGroups)` → for 4 people, 2 active, 1 group: `'4 students, 2 active, 1 working group'`; parts with zero are left out; `1 student`, `2 working groups`.
- Produces: `fakeAt(at, demo = DEMO)` and `playDemo(meet, demo = DEMO)`; `USUAL` from `src/panel/demo-usual.js` with `DEMO`'s shape.

- [ ] **Step 1: Write the failing tests**

`test/look.test.js` builds sessions as plain objects in the view's shape (see the typedefs at the top of `src/panel/controller.js`):

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { lookOf, lanesOf, laneLine, countLabel, roomPeople, birdsOf } from '../src/panel/look.js';

const member = (key, extra = {}) => ({ key, name: key, stage: 'S01A1', guessed: false, message: null, isNew: false, onRoster: true, active: false, group: null, ...extra });
const room = (name, stage, members, placed = []) => ({ name, stage, members, placed, active: 0, units: 0 });
const sessionOf = (members, stages, lone = []) => ({ members, summary: { stages, lone, rooms: stages.flatMap(s => s.rooms) } });

test('lookOf reuses colours in order', () => {
  const codes = ['PW', 'PD', 'S01A1', 'S01A2', 'S02SE', 'S02DS'];
  const groups = ['a', 'b', 'c', 'd', 'e'];
  const look = lookOf(sessionOf(groups.map(g => member(g, { group: g })), codes.map(stage => ({ stage, label: stage, count: 1, rooms: [] }))));
  assert.equal(look.stage('PW'), 'var(--stage-1)');
  assert.equal(look.stage('S02SE'), 'var(--stage-5)');
  assert.equal(look.stage('S02DS'), 'var(--stage-1)');
  assert.equal(look.stage('nope'), 'var(--stage-1)');
  assert.equal(look.group('a'), 'var(--group-1)');
  assert.equal(look.group('d'), 'var(--group-4)');
  assert.equal(look.group('e'), 'var(--group-1)');
  assert.equal(look.group(null), null);
});

test('lookOf is safe with hostile group names', () => {
  const look = lookOf(sessionOf([
    member('x', { group: '__proto__' }), member('y', { group: 'constructor' }), member('z', { group: 'ghost', onRoster: false }),
  ], []));
  assert.equal(look.group('__proto__'), 'var(--group-1)');
  assert.equal(look.group('constructor'), 'var(--group-2)');
  assert.equal(look.group('ghost'), null);
  assert.equal(look.group('toString'), null);
});

test('birdsOf gives one bird per person, with no group colour off the roster', () => {
  const people = [member('a', { active: true, group: 'g' }), member('b', { group: 'g', onRoster: false })];
  const look = lookOf(sessionOf(people, []));
  assert.deepEqual(birdsOf(people, look), [{ key: 'a', active: true, group: 'var(--group-1)', tied: false }, { key: 'b', active: false, group: null, tied: false }]);
});

test('birdsOf ties neighbours of one group by name, not by colour', () => {
  const names = ['g1', 'g2', 'g3', 'g4', 'g5'];
  const people = [member('a', { group: 'g1' }), member('b', { group: 'g1' }), member('c', { group: 'g5' }), member('d')];
  const look = lookOf(sessionOf([...names.map(g => member(g, { group: g })), ...people], []));
  assert.equal(look.group('g5'), look.group('g1'));
  assert.deepEqual(birdsOf(people, look).map(b => b.tied), [false, true, false, false]);
});

test('lanesOf has one flock per room, placed students included, and carries the lone entry', () => {
  const members = ['a', 'b', 'c', 'late', 'solo'].map(k => member(k));
  const byKey = new Map(members.map(m => [m.key, m]));
  const stages = [
    { stage: 'S01A1', label: 'S01 Arc01', count: 4, rooms: [room('S01 Arc01 · A', 'S01A1', ['a', 'b'], ['late']), room('S01 Arc01 · B', 'S01A1', ['c'])] },
    { stage: 'S02DS', label: 'S02 DS', count: 1, rooms: [room('S02 DS · A', 'S02DS', ['solo'])] },
  ];
  const lone = [{ key: 'solo', name: 'solo', stage: 'S02DS', choice: null, joinRoom: 'S01 Arc01 · A' }];
  const session = sessionOf(members, stages, lone);
  const lanes = lanesOf(session, byKey, lookOf(session));
  assert.deepEqual(lanes.map(l => l.flocks.map(f => f.birds.length)), [[3, 1], [1]]);
  assert.deepEqual(lanes[0].flocks.map(f => f.letter), ['A', 'B']);
  assert.equal(lanes[0].color, 'var(--stage-1)');
  assert.equal(lanes[0].line, 'S01 Arc01: 4 students, room A 3, room B 1');
  assert.equal(lanes[0].lone, null);
  assert.equal(lanes[1].lone, lone[0]);
  assert.deepEqual(roomPeople(stages[0].rooms[0], byKey).map(m => m.key), ['a', 'b', 'late']);
});

test('the hidden lines read naturally', () => {
  assert.equal(laneLine('S02 DS', 1, []), 'S02 DS: 1 student, no room');
  assert.equal(laneLine('S02 DS', 4, [{ letter: 'A', birds: [{}, {}, {}] }]), 'S02 DS: 4 students, room A 3');
  assert.equal(countLabel([member('a', { active: true }), member('b', { active: true }), member('c'), member('d')], ['g']), '4 students, 2 active, 1 working group');
  assert.equal(countLabel([member('a')], []), '1 student');
  assert.equal(countLabel([member('a'), member('b')], ['g', 'h']), '2 students, 2 working groups');
});
```

Add to `test/fake-states.test.js`:

```js
test('fakeAt plays another call when given one', async () => {
  const { store } = await fakeAt('split', USUAL);
  const { current } = await store.load();
  assert.equal(current.plan.length, 8);
  assert.equal(current.plan.flatMap(r => r.members).length, 28);
  assert.ok(current.plan.every(r => r.members.length >= 3 && r.members.length <= 4));
});
```

(with `import { USUAL } from '../src/panel/demo-usual.js';`).

- [ ] **Step 2: Run to see them fail**

Run: `node --test test/look.test.js test/fake-states.test.js`
Expected: FAIL, modules not found.

- [ ] **Step 3: Write `src/panel/look.js`, `src/panel/demo-usual.js`, and `fakeAt`'s second parameter.** `demo-usual.js` is the reference's `src/panel/demo.js` under the name `USUAL` (28 answering students over five stages, three working groups, three silent students, one unclear message); `src/panel/demo.js` is not touched. `fakeAt` uses `demo` wherever it used `DEMO`, and `playDemo` takes the same second parameter (`playDemo(meet, demo = DEMO)`), since it reads `DEMO.answers` itself; `fakeAt` passes `demo` on.

- [ ] **Step 4: Run the tests**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Re-lay `Panel.tsx`** as the spec's "The panel" section says, with the reference's `Panel.tsx` as the model for structure and its arbitrary classes replaced by Task 2's tokens:
  - `<main>` has no padding. First, in order: a `relative` wrapper around `Scene` (title "Murmuration", `meta` the answer count, `lanes` from `lanesOf`, each lane's `extra` the lone line and its two `IconButton`s exactly as `Tally` builds them today); then a `relative` block holding the alerts (owner names, notice, errors, "Changed since Split…"; `relative`, opaque, 12 px side padding) and, when there is a plan, the room list.
  - The pole, when there is a session with at least one answer: 8 px wide, 14 px from the left, three vertical bands (`pole-lit` 2 px, `pole` 4 px, `pole-shade` 2 px), `aria-hidden`, in two stretches so that without a plan it stops at the scene's ground whatever alerts follow. In the scene's wrapper: from `LANES_TOP` to the wrapper's bottom with a plan, to 24 px above it without; and the crossarm 14 px below `LANES_TOP` (28 by 4 px in `pole-lit`, 4 px from the left, with a 4 px `ring` square on each end above it). In the alerts-and-rooms block, with a plan only: from its top to 8 px above its bottom, drawn under the alerts.
  - The room list: a `<section>` with a visually hidden `<h2>Rooms</h2>`, pulled up 6 px; per room an `<li>` with a `Wire` (`color` the room's stage colour, `birds` from `birdsOf(roomPeople(…))`, `ties` `!session.mixWorkingGroups`, `label` an `<h3>` with the room's name in `font-heading text-room` in the stage colour, truncating with the full name as its `title`, then the count pill), then its member rows with 32 px left and 12 px right padding.
  - The count pill: a plain `<span role="img">` (not `Badge`, whose `cn` would drop `text-count`'s partner classes; `role="img"` because `aria-label` is not allowed on a bare `span`, as `RoomCluster` does today) with a literal class string: the stage colour as background, `text-count text-primary-foreground shadow-base-count`, square, never shrinking; in it the size, a filled `Star` per active student, a solid `Ring` per tied group (`ties` and `unitsOf`, as `RoomSize` computes today), with `aria-label={countLabel(…)}` and its contents hidden from the tree.
  - Below, in a block with 12 px side padding and 16 px gaps: before a session the line and Start; else the "No answers yet…" line when there are none; with a plan the fill result, Mix, Re-split and Fill; then `SplitGroups`, Not in a room yet, Flags, Unclear, No answer, Ignored; without a plan Mix and Split; End; then the Roster link and the Fake Meet box.
  - `Section` headings: `font-heading text-heading text-muted-foreground`. Rows: `row-dots`, hover `accent`, no radius. `GroupMark` is a `Ring` in the group's colour and the name in `text-xs`. Hints (`Last: …`, a split member's stage) in `text-xs`.
  - Remove `RoomCluster`, `Tally`'s grid, the `sheen` class, the `Diamond` import and every `font-strong` class in `Panel.tsx` (the Fake Meet heading included). Keep every `key`, label, title, disabled rule and handler as it is today.

- [ ] **Step 6: `main.tsx` and the stories.** In `main.tsx`, `fakeAt(params.get('at'), params.get('call') === 'usual' ? USUAL : DEMO)`, and the Fake Meet box's `playDemo` passes the same call. In `Panel.stories.tsx`, the `at` helper takes an optional call; add `UsualSplit`, `UsualCollecting` and `UsualFilled` from `USUAL`; every existing story stays.

- [ ] **Step 7: `CLAUDE.md`.** Add `/src/panel/panel.html?fake&at=split&call=usual` to the kit's `screens:` line. Under `## Code conventions`: replace the `roomPeople` line with "A room's pill, rows, wire and flock all draw from `roomPeople` in `src/panel/look.js` (members, then students placed after Fill); pages do not read the summary's `room.active` or `room.units`."; restate the hand-edit line as "The look is hand-edited into `src/components/ui/*` (square, 2 px `input` outlines, base-strip shadows, no font weights; `icon-sm` is 28 px); regenerating a component with the shadcn CLI drops it, so re-apply the edits after."; replace the "Every panel row uses the one row grid…" line only if its wording no longer holds; add the four lines the spec lists under "Conventions to record", "The type tokens (`text-title`, `text-count`, `text-room`, `text-heading`, `text-lane`, `text-tag`) go in literal class strings on plain elements, never through `cn` or a ui component's `className`: `cn` merges them as text colours.", and "`?fake&call=usual` plays the usual-size call from `src/panel/demo-usual.js`."

- [ ] **Step 8: Verify**

Run: `npm run typecheck && npm test && npm run build && npm run check:extension && npm run build-storybook`
Expected: all pass. Serve the pages and compare `?fake&at=split&call=usual` at 360 px with `docs/design/arcade/arcade-split-360-480.png`; check `?fake`, `?fake&at=collecting` (lanes with flocks, bare pole, no wires) and `?fake&at=filled`.

- [ ] **Step 9: Commit**

```bash
git add src/panel test/look.test.js test/fake-states.test.js CLAUDE.md
git commit -m "feat: the panel as a scene, a pole and rooms on wires"
```

---

### Task 5: The roster page and the leftovers

**Kit:** ui [react-tailwind-shadcn]
**Screens:** /src/roster-page/roster-page.html?fake
**Failing-test check:** exempt: a heading swapped for the scene and unused tokens removed; no behaviour changes.

**Files:**
- Modify: `src/roster-page/RosterPage.tsx`, `src/roster-page/RosterPage.stories.tsx` (only if a story names a removed class)
- Modify: `src/index.css`

**Interfaces:**
- Consumes: `Scene` (Task 3) with `lanes={[]}`.

- [ ] **Step 1: The page.** Both `<h1>Roster</h1>` (loaded and loading) become `<Scene title="Roster" meta={null} lanes={[]} />` across the full width, with the page's 16 px padding moved to the content under it. Section headings take `font-heading text-heading text-muted-foreground`. The table's region, border and `scroll-shadow-x` are untouched. No ring is added.

- [ ] **Step 2: Leftovers.** Remove any `sheen` leftover from `src/index.css`. Drop each remaining `font-strong` class (VT323 has one weight), then delete `--font-weight-strong` once `grep -rn "font-strong" src .storybook` prints nothing. `--tracking-title` stays: `Scene`'s title uses it. No other token is touched.

- [ ] **Step 3: Verify**

Run: `npm run typecheck && npm test && npm run build && npm run check:extension && npm run build-storybook`
Expected: all pass. `grep -rn "sheen\|Source Sans\|font-strong" src .storybook` prints nothing. Compare the page at 1440 px with `docs/design/arcade/arcade-roster-1440.png`.

- [ ] **Step 4: Commit**

```bash
git add src/roster-page src/index.css
git commit -m "feat: the roster page in the cabinet, with a sunset strip"
```
