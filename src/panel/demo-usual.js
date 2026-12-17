// Demo data for `?fake&call=usual`: a usual-size call of 28 answering students over five stages,
// three working groups (one split by stage), and Sam, Mia and Noor with no stage: Sam's message is unclear.
// Also the demo call's and, as `?fake&call=usual`, the roster page's data: each student has a track and past calls on its path.

import { parseAnswer, resolveStage } from '../logic/answers.js';
import { emptyRoster, addStudent, createGroup, nameKey } from '../logic/roster.js';
import { PATHS } from '../logic/stages.js';

const roster = emptyRoster();
roster.ownerNames = ['Mentor'];
const byte = createGroup(roster, 'Byte Club');
const fg = createGroup(roster, 'Finn & Gia');
const owls = createGroup(roster, 'Night Owls');

// [name, track, answer, active, group]
/** @type {[string, string, string, boolean, string | null][]} */
const CALL = [
  ['Ana', 'SE', 'S01 Arc01', true, null], ['Ben', 'DS', 's1a1', true, null], ['Ines', 'SE', 'S01 Arc01', false, null], ['Uma', 'DS', 'S01 arc 1', false, null],
  ['Cleo', 'SE', 'S01 Arc01', false, byte], ['Dan', 'DS', 'S1 A1', false, byte], ['Tom', 'SE', 'S01 Arc01', false, byte], ['Eva', 'DS', 'S01 Arc01', false, owls],
  ['Finn', 'DS', 'S02 DS', false, fg], ['Gia', 'DS', 's2 ds', false, fg], ['Max', 'DS', 'S02 DS', true, null], ['Nia', 'DS', 'S02 DS', false, null],
  ['Hana', 'DS', 'season 2 ds', false, owls], ['Oli', 'DS', 'S02 DS', false, null], ['Pia', 'DS', 'S02 DS', false, null],
  ['Leo', 'SE', 'S03 SE', true, null], ['Quin', 'SE', 'S03 SE', false, null], ['Rui', 'SE', 'S03 SE', false, null],
  ['Sara', 'SE', 'S03 SE', false, null], ['Bea', 'SE', 'S03 SE', false, null], ['Cyd', 'SE', 'S03 SE', false, null],
  ['Jon', 'SE', 'S02 SE', false, null], ['Kai', 'SE', 'S02 SE', false, null], ['Lou', 'SE', 'S02 SE', false, null], ['Vic', 'SE', 'S02 SE', true, null],
  ['Xav', 'DS', 'S03 DS', false, null], ['Yara', 'DS', 'S03 DS', false, null], ['Zoe', 'DS', 'S03 DS', false, null],
];
for (const [name, track, , active, group] of CALL) {
  Object.assign(roster.students[addStudent(roster, name)], { track, active, group });
}
for (const name of ['Sam', 'Mia', 'Noor']) addStudent(roster, name);

const record = (startedAt, students) => ({
  startedAt, meetingCode: 'abc-defg-hij',
  students: students.map(([name, stage]) => ({
    key: nameKey(name), name, stage, source: 'answer', room: null,
    active: false, group: null, alone: null, afterFill: false,
  })),
});

// Each student's path up to the stage they give in this call, the latest first.
const CLIMBS = CALL.map(([name, track, answer]) => {
  const { stage } = resolveStage(parseAnswer(answer), { track, lastStage: null });
  return { name, stages: PATHS[track].slice(0, PATHS[track].indexOf(stage) + 1).reverse() };
});

// The three calls before this one: each student moves up to their stage, and misses one call in five.
const history = ['2026-11-03', '2026-11-10', '2026-11-17'].map((day, call) => record(`${day}T17:00:00Z`, [
  ...CLIMBS.filter((_, i) => (i + call) % 5 !== 0)
    .map(({ name, stages }, i) => [name, stages[[2, 1, i % 2][call]] ?? stages.at(-1)]),
  ['Mia', 'PW'],
]));

export const USUAL = {
  participants: ['Mentor', ...CALL.map(c => c[0]), 'Sam', 'Mia', 'Noor'],
  answers: [
    ['Mentor', 'Write your stage in the chat please'],
    ...CALL.map(([name, , answer]) => [name, answer]),
    ['Sam', 'stuck on "my_ls", segfault on the second argument'],
  ],
  roster,
  history,
};
