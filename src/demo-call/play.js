// The demo call's story: the usual-size call played answer by answer into a fake Meet and the
// panel's own logic, then split and filled. No DOM here.

import { syncFromMeet, fillRooms } from '../logic/flow.js';
import { lastKnownStages } from '../logic/history.js';
import { createSession, split } from '../logic/session.js';
import { createFakeMeet } from '../meet/fake-meet.js';
import { panelView } from '../panel/controller.js';
import { USUAL } from '../panel/demo-usual.js';

const [question, ...answers] = USUAL.answers;

// Every 11th answer in turn, so the stages count up together and the chat mixes the ways of writing one.
export const ANSWERS = answers.map((_, i) => answers[(i * 11 + 4) % answers.length]);

/** A started call with the mentor's question in its chat. */
export async function createCall() {
  const meet = createFakeMeet({ participants: USUAL.participants });
  const ctx = { roster: structuredClone(USUAL.roster), lastStages: lastKnownStages(USUAL.history) };
  const session = createSession({ startedAt: '2026-11-24T17:00:00Z', meetingCode: 'abc-defg-hij' });
  const messages = [];
  const say = async ([sender, text]) => {
    meet.say(sender, text);
    messages.push({ sender, text });
    await syncFromMeet(meet, session, ctx);
  };
  await say(question);
  return {
    answer: i => say(ANSWERS[i]),
    split: () => split(session, ctx),
    fill: () => fillRooms(meet, session, { createRooms: true }),
    view: () => ({ people: USUAL.participants, messages: [...messages], rooms: meet.rooms, panel: panelView({ session, ctx }) }),
  };
}

/** A call with its first `count` answers in; with all of them in, also split and filled. */
export async function play(count = ANSWERS.length) {
  const call = await createCall();
  for (let i = 0; i < count; i++) await call.answer(i);
  if (count === ANSWERS.length) {
    call.split();
    await call.fill();
  }
  return call;
}

export const LOOP_MS = 6000;

// The loop's steps: when each one runs, and the call it leaves. Before the first, the rooms are filled.
export const LOOP = [
  { ms: 1800, run: createCall },
  ...ANSWERS.map((_, i) => ({ ms: 2100 + i * 62, run: async call => { await call.answer(i); return call; } })),
  { ms: 4350, run: async call => { call.split(); return call; } },
  { ms: 5050, run: async call => { await call.fill(); return call; } },
];
