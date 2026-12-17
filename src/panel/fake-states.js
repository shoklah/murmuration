// The `?fake&at=<state>` states: a demo call played up to collecting, split or filled.

import { DEMO } from './demo.js';
import { createFakeMeet } from '../meet/fake-meet.js';
import { createStore } from '../store.js';
import { syncFromMeet, fillRooms } from '../logic/flow.js';
import { createSession, split } from '../logic/session.js';
import { lastKnownStages } from '../logic/history.js';

const STATES = ['collecting', 'split', 'filled'];

/** Plays a demo call's stage answers into the fake Meet's chat. */
export function playDemo(meet, demo = DEMO) {
  for (const [sender, text] of demo.answers) meet.say(sender, text);
}

/** A demo call just started: its fake Meet, its session and the panel's `ctx`. */
export function fakeCall(demo) {
  return {
    meet: createFakeMeet({ participants: demo.participants }),
    session: createSession({ startedAt: '2026-11-24T17:00:00Z', meetingCode: 'abc-defg-hij' }),
    ctx: { roster: structuredClone(demo.roster), lastStages: lastKnownStages(demo.history) },
  };
}

/**
 * The fake Meet and the in-memory store of a `?fake` page, brought to a state.
 * Resolves to `{ meet, store }`.
 * @param {string|null} at  null, 'collecting', 'split' or 'filled'; anything else is before Start
 * @param {typeof DEMO} demo  the call to play: DEMO, or USUAL from demo-usual.js
 */
export async function fakeAt(at, demo = DEMO) {
  const { meet, session, ctx } = fakeCall(demo);
  const step = STATES.indexOf(at);
  if (step >= 0) {
    playDemo(meet, demo);
    await syncFromMeet(meet, session, ctx);
    if (step >= 1) split(session, ctx);
    if (step >= 2) {
      await fillRooms(meet, session, { createRooms: true });
      meet.join('Noor');
      meet.say('Noor', 'S02 DS');
      await syncFromMeet(meet, session, ctx);
    }
  }
  return { meet, store: createStore({ memory: true, seed: { roster: ctx.roster, history: demo.history, current: step >= 0 ? session : null } }) };
}
