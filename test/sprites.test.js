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
