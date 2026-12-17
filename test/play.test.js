import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANSWERING, ANSWERS, LOOP, LOOP_MS, createCall, play } from '../src/demo-call/play.js';
import { USUAL } from '../src/panel/demo-usual.js';

test('every answer of the usual call is played once, in another order', () => {
  assert.deepEqual(ANSWERS.toSorted(), USUAL.answers.slice(1).toSorted());
  assert.notDeepEqual(ANSWERS, USUAL.answers.slice(1));
});

test('a new call shows the question in the chat and nobody in a room', async () => {
  const { messages, rooms, panel } = (await createCall()).view();
  assert.deepEqual(messages.map(m => m.text), ['Write your stage in the chat please']);
  assert.deepEqual(rooms, []);
  assert.equal(panel.session.summary.answers, 0);
});

test('an answer is in the chat and in the panel at once', async () => {
  const call = await createCall();
  await call.answer(0);
  const { messages, panel } = call.view();
  assert.deepEqual([messages.at(-1).sender, messages.at(-1).text], ANSWERS[0]);
  assert.equal(panel.session.summary.answers, 1);
});

test('played to the end: the same eight rooms in the call and in the panel', async () => {
  const { rooms, panel } = (await play()).view();
  assert.equal(rooms.length, 8);
  assert.equal(panel.session.filled, true);
  assert.deepEqual(rooms.map(r => r.members.length), panel.session.summary.rooms.map(r => r.members.length));
});

test('played partway: that many answers in the chat after the question, and no room yet', async () => {
  const { messages, rooms } = (await play(ANSWERING)).view();
  assert.equal(messages.length, ANSWERING + 1);
  assert.deepEqual(rooms, []);
});

test('the loop holds the filled rooms while a recording starts, and its steps come in order within it', () => {
  const times = LOOP.map(step => step.ms);
  assert.ok(times[0] >= 1800);                                       // a recording starts about 1.1 s after the page opens
  assert.deepEqual(times, times.toSorted((a, b) => a - b));
  assert.ok(times.at(-1) < LOOP_MS);
});
