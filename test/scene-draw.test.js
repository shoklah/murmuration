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
