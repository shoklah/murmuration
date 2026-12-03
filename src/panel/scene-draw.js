// The header's pixel sunset and its flying flocks, drawn on a 2D canvas context.
// Every colour comes from `palette`, the tokens read from the page at run time.

import { cells, FLY_DOWN, FLY_UP, outline, SPARK } from './sprites.js';

const SKY = ['--sky-1', '--sky-2', '--sky-3', '--sky-4', '--sky-5', '--sky-6', '--sky-7', '--sky-8', '--sky-9', '--sky-10'];
const SUN = ['--sun-1', '--sun-2', '--sun-3'];

/** The custom properties the scene paints with. */
export const PALETTE_TOKENS = [...SKY, ...SUN, '--hills', '--background', '--border', '--muted-foreground', '--star', '--sprite-ink'];

const P = 4, PX = 2, SUN_R = 46;

/**
 * The sky in dithered bands with its stars, the half sun 60 px from the right edge, the hills and the ground.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ width: number, height: number, palette: Record<string, string> }} opts
 */
export function drawBackdrop(ctx, { width, height, palette }) {
  const horizon = height - 28;
  // Sky: 4 px squares; a checker of the next band through the lower part of each band.
  const bandH = horizon / SKY.length;
  for (let y = 0; y < horizon; y += P) for (let x = 0; x < width; x += P) {
    const f = y / bandH, i = Math.floor(f);
    const next = f - i > 0.6 && (x / P + y / P) % 2 === 0 && i + 1 < SKY.length;
    ctx.fillStyle = palette[SKY[Math.min(SKY.length - 1, next ? i + 1 : i)]];
    ctx.fillRect(x, y, P, P);
  }
  for (let i = 0; i < width / 9; i++) {
    const sx = (i * 97) % width, sy = (i * 53) % (horizon * 0.4);
    ctx.fillStyle = palette[i % 5 ? '--muted-foreground' : '--star'];
    ctx.fillRect(sx - sx % 4, sy - sy % 4, 2, 2);
  }
  // Sun: bands of 4 px rows, with gaps in its lower half.
  const cx = width - 60;
  for (let y = -SUN_R; y < 0; y += P) {
    if (y > -SUN_R * 0.55 && (-y / P) % 3 === 0) continue;
    const half = Math.sqrt(SUN_R * SUN_R - y * y), t = (y + SUN_R) / SUN_R;
    ctx.fillStyle = palette[SUN[t < 0.35 ? 0 : t < 0.7 ? 1 : 2]];
    ctx.fillRect(Math.round((cx - half) / P) * P, horizon + y, Math.round(half * 2 / P) * P, P);
  }
  // Hills, then the ground with its dashes.
  ctx.fillStyle = palette['--hills'];
  for (let x = 0; x < width; x += P) {
    const ry = horizon - P * Math.round(Math.sin(x * 0.045) * 3 + Math.sin(x * 0.13) * 1.5);
    ctx.fillRect(x, ry, P, horizon - ry + P);
  }
  ctx.fillStyle = palette['--background'];
  ctx.fillRect(0, horizon + P, width, height - horizon);
  ctx.fillStyle = palette['--border'];
  for (let x = 0; x < width; x += 8) ctx.fillRect(x, horizon + 8 + ((x / 8) % 2) * P, P, 2);
}

/**
 * One sprite at `PX` pixels per cell, `colors` picking each role's colour; with `ink`, its outline first.
 * @param {CanvasRenderingContext2D} ctx
 * @param {string[]} grid
 * @param {number} left
 * @param {number} top
 * @param {Record<string, string>} colors
 * @param {string | null} ink
 */
function stamp(ctx, grid, left, top, colors, ink) {
  if (ink) {
    ctx.fillStyle = ink;
    for (const { x, y } of outline(grid)) ctx.fillRect(left + x * PX, top + y * PX, PX, PX);
  }
  for (const { x, y, role } of cells(grid)) {
    ctx.fillStyle = colors[role];
    ctx.fillRect(left + x * PX, top + y * PX, PX, PX);
  }
}

/**
 * The flying birds at frame `t`: wings up or down by `t` and `phase`, each room drifting 2 px as one,
 * the sparkle above an active bird. `x`, `y`: the top left of the bird's 12 by 8 grid.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ birds: { x: number, y: number, body: string, group: string | null, active: boolean, phase: number, room: number }[], palette: Record<string, string>, t: number }} opts
 */
export function drawBirds(ctx, { birds, palette, t }) {
  const ink = palette['--sprite-ink'], star = palette['--star'];
  for (const b of birds) {
    const up = Math.floor(t / 10 + b.phase) % 2 === 0;
    const x = b.x + Math.round(Math.sin(t / 40 + b.room * 2)) * 2;
    const y = Math.round(b.y + (up ? 0 : PX - 1) + Math.round(Math.sin(t / 55 + b.room * 4)) * 2);
    stamp(ctx, up ? FLY_UP : FLY_DOWN, x, y, { body: b.body, group: b.group ?? b.body, ink }, ink);
    if (b.active) stamp(ctx, SPARK, x + 7 * PX, y - 2 * PX, { ink, star }, null);
  }
}

/**
 * Calls `draw(t)` with t = 0, then again each time `schedule` fires unless `still`.
 * @param {(t: number) => void} draw
 * @param {{ still: boolean, schedule: (fn: () => void) => () => void }} opts  `schedule` returns its cancel
 * @returns {() => void}  stops the loop
 */
export function frames(draw, { still, schedule }) {
  let t = 0, cancel = () => {};
  const step = () => {
    draw(t++);
    if (!still) cancel = schedule(step);
  };
  step();
  return () => cancel();
}
