// The demo call's story: the usual-size call played answer by answer into a fake Meet and the
// panel's own logic, then split and filled. No DOM here.

import { syncFromMeet, fillRooms } from '../logic/flow.js';
import { split } from '../logic/session.js';
import { panelView } from '../panel/controller.js';
import { USUAL } from '../panel/demo-usual.js';
import { fakeCall } from '../panel/fake-states.js';

const [question, ...answers] = USUAL.answers;

// Every 11th answer in turn, so the stages count up together and the chat mixes the ways of writing one.
// Each answer comes once as long as 11 does not divide their number (29).
export const ANSWERS = answers.map((_, i) => answers[(i * 11 + 4) % answers.length]);

// The answers in at the still: the chat then shows several ways of writing a stage.
export const ANSWERING = 18;

/** A started call with the mentor's question in its chat. */
export async function createCall() {
  const { meet, session, ctx } = fakeCall(USUAL);
  const say = async ([sender, text]) => {
    meet.say(sender, text);
    await syncFromMeet(meet, session, ctx);
  };
  await say(question);
  return {
    answer: i => say(ANSWERS[i]),
    split: async () => split(session, ctx),
    fill: () => fillRooms(meet, session, { createRooms: true }),
    view: () => ({ people: USUAL.participants, messages: meet.messages, rooms: meet.rooms, panel: panelView({ session, ctx }) }),
  };
}

export const LOOP_MS = 6000;

// What happens in a loop and when, from a new call to filled rooms. Before the first step, the last loop's rooms are still shown.
export const LOOP = [
  // The first answer comes with the question: a panel with no answer at all names Google's product.
  { ms: 1800, run: async () => { const call = await createCall(); await call.answer(0); return call; } },
  ...ANSWERS.slice(1).map((_, i) => ({ ms: 2160 + i * 62, run: async call => { await call.answer(i + 1); return call; } })),
  { ms: 4350, run: async call => { await call.split(); return call; } },
  { ms: 5050, run: async call => { await call.fill(); return call; } },
];

/** A call played at once: with its first `count` answers in (one or more), or to the loop's end. */
export async function play(count) {
  let call = null;
  for (const step of count === undefined ? LOOP : LOOP.slice(0, count)) call = await step.run(call);
  return call;
}
