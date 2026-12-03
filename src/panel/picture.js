// The picture's geometry: where the flocks fly in the header's lanes and where
// birds perch on a room's wire. Canvas pixels, 2 px per sprite cell.

export const LANES_TOP = 84;
export const SHORT_HEIGHT = 124;
export const POLE_GUTTER = 32;
export const WIRE_HEIGHT = 66;

const UX = 12, UY = 9, LANE_HEIGHT = 42, ROW_STEP = 38, GAP = 32, TIED_GAP = 24, RIGHT_INSET = 14;

/**
 * A flock's places as [col, row]: a leader, two behind, then the rest, columns going back.
 * @param {number} n
 * @returns {[number, number][]}
 */
export function formation(n) {
  const places = [];
  for (let col = 0; places.length < n; col--) {
    const rows = col === 0 ? [0] : col % 2 ? [-1, 1] : [0, -2, 2];
    for (const row of rows) if (places.length < n) places.push([col, row]);
  }
  return places;
}

/**
 * The header's lanes, one per stage, each holding its flocks in rows that wrap
 * before a flock's tag would pass under the lane's label. `labelMax` is the widest the
 * label may grow: to the first flock's tag less 8 px, which never wraps, or to the right inset.
 * @param {{ flocks: number[], labelWidth: number }[]} lanes  each flock its size
 * @param {number} width
 * @returns {{ height: number, lanes: { top: number, height: number, mid: number, labelMax: number, birds: { flock: number, index: number, x: number, y: number }[], tags: { flock: number, x: number, y: number }[] }[] }}
 */
export function layoutScene(lanes, width) {
  let top = LANES_TOP;
  const laid = lanes.map(({ flocks, labelWidth }) => {
    // Each flock's row and leader x.
    const placed = [];
    let row = 0, leaderX = width - 40, first = true;
    flocks.forEach((size, flock) => {
      const places = formation(size);
      const depth = Math.max(0, ...places.map(([col]) => -col));
      if (!first && leaderX - depth * UX - 16 < POLE_GUTTER + labelWidth + 8) {
        row++;
        leaderX = width - 40;
      }
      placed.push({ flock, row, leaderX, places, depth });
      leaderX -= 58 + UX * Math.max(2, depth);
      first = false;
    });
    const rows = row + 1;
    const height = LANE_HEIGHT + (rows - 1) * ROW_STEP;
    const mid = top + height / 2;
    const birds = [], tags = [];
    for (const { flock, row, leaderX, places, depth } of placed) {
      const rowMid = mid + (row - (rows - 1) / 2) * ROW_STEP;
      places.forEach(([col, r], index) => birds.push({ flock, index, x: leaderX + col * UX, y: rowMid + r * UY - 8 }));
      tags.push({ flock, x: leaderX - depth * UX - 16, y: rowMid - 4 });
    }
    const labelMax = (tags.length ? tags[0].x - 8 : width - RIGHT_INSET) - POLE_GUTTER;
    const lane = { top, height, mid, labelMax, birds, tags };
    top += height;
    return lane;
  });
  return { height: lanes.length ? top + 44 : SHORT_HEIGHT, lanes: laid };
}

/**
 * Each perched bird's anchor x, sitting from the right; a bird tied to the one
 * before it sits closer. The gaps close up so the first bird stays right of the pole.
 * @param {boolean[]} tied  tied[i]: bird i sits with bird i - 1
 * @param {number} width
 * @returns {number[]}
 */
export function perchXs(tied, width) {
  const last = width - 42;
  // offsets[i]: how far bird i sits left of the last bird.
  const offsets = [];
  let at = 0;
  for (let i = tied.length - 1; i >= 0; i--) {
    offsets[i] = at;
    at += tied[i] ? TIED_GAP : GAP;
  }
  const room = last - 54;
  const scale = offsets.length && offsets[0] > room ? room / offsets[0] : 1;
  return offsets.map(offset => Math.round(last - offset * scale));
}

/**
 * The wire's top y at x inside the wire block: it sags four pixels in the middle, in two-pixel steps.
 * @param {number} x
 * @param {number} width
 * @returns {number}
 */
export function wireY(x, width) {
  const t = (x - 22) / (width - 22);
  return Math.round((56 + 16 * t * (1 - t)) / 2) * 2;
}
