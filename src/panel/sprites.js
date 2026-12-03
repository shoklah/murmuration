// The pixel sprites: one string per row, one character per cell, '.' empty.

export const PERCH = ['......####..', '.....###e#bb', '....######..', '..####s####.', '.#######s##.', '###.##s###..', '##...####...', '#.....l.l...', '......r.r...', '......l.l...'];
export const FLY_UP = ['...ww.......', '....ww......', '.....ww.....', '#....####eb.', '#wwwww####b.', '.#########..', '............', '............'];
export const FLY_DOWN = ['............', '............', '............', '#....####eb.', '#wwwww####b.', '.########...', '.....ww.....', '....ww......'];
export const SPARK = ['..k..', '.kyk.', 'kyyyk', '.kyk.', '..k..'];

const ROLES = { '#': 'body', b: 'body', l: 'body', w: 'group', r: 'group', s: 'shine', e: 'ink', k: 'ink', y: 'star' };

/**
 * The grid's non-empty cells, each with the role that picks its colour.
 * @param {string[]} grid
 * @returns {{ x: number, y: number, role: 'body'|'group'|'shine'|'ink'|'star' }[]}
 */
export function cells(grid) {
  let found = cellsOf.get(grid);
  if (!found) cellsOf.set(grid, found = cellsIn(grid));
  return found;
}

// The grids are constants, so each one's cells and outline are worked out once; drawing asks for them every frame.
const cellsOf = new WeakMap();
const outlineOf = new WeakMap();

/** @param {string[]} grid */
function cellsIn(grid) {
  return grid.flatMap((line, y) => [...line].map((ch, x) => ({ x, y, ch })))
    .filter(c => c.ch !== '.')
    .map(({ x, y, ch }) => ({ x, y, role: ROLES[ch] }));
}

/**
 * The cells one step up, down, left or right of any non-empty cell, once each;
 * they may overlap the sprite, which is drawn over them.
 * @param {string[]} grid
 * @returns {{ x: number, y: number }[]}
 */
export function outline(grid) {
  let found = outlineOf.get(grid);
  if (!found) outlineOf.set(grid, found = outlineIn(grid));
  return found;
}

/** @param {string[]} grid */
function outlineIn(grid) {
  const seen = new Set();
  const out = [];
  for (const { x, y } of cells(grid)) {
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const key = `${x + dx},${y + dy}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ x: x + dx, y: y + dy });
    }
  }
  return out;
}
