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

test('layoutScene gives each label room up to its first tag less 8 px, or the right inset with no flock', () => {
  const { lanes } = layoutScene([{ flocks: [1], labelWidth: 90 }, { flocks: [], labelWidth: 90 }, { flocks: [4, 4], labelWidth: 90 }], 360);
  assert.deepEqual(lanes.map(l => l.labelMax), [360 - 56 - 8 - 32, 360 - 14 - 32, 280 - 8 - 32]);
});
