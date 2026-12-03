// Demo data for `?fake&call=usual`: a usual-size call of 28 answering students over five stages,
// three working groups (one split by stage), and Sam, Mia and Noor with no stage: Sam's message is unclear.

import { emptyRoster, addStudent, createGroup, nameKey } from '../logic/roster.js';

const roster = emptyRoster();
roster.ownerNames = ['Mentor'];
const byte = createGroup(roster, 'Byte Club');
const fg = createGroup(roster, 'Finn & Gia');
const owls = createGroup(roster, 'Night Owls');

// [name, answer, active, group]
/** @type {[string, string, boolean, string | null][]} */
const CALL = [
  ['Ana', 'S01 Arc01', true, null], ['Ben', 's1a1', true, null], ['Ines', 'S01 Arc01', false, null], ['Uma', 'S01 arc 1', false, null],
  ['Cleo', 'S01 Arc01', false, byte], ['Dan', 'S1 A1', false, byte], ['Tom', 'S01 Arc01', false, byte], ['Eva', 'S01 Arc01', false, owls],
  ['Finn', 'S02 DS', false, fg], ['Gia', 's2 ds', false, fg], ['Max', 'S02 DS', true, null], ['Nia', 'S02 DS', false, null],
  ['Hugo', 'season 2 ds', false, owls], ['Oli', 'S02 DS', false, null], ['Pia', 'S02 DS', false, null],
  ['Leo', 'S03 SE', true, null], ['Quin', 'S03 SE', false, null], ['Rui', 'S03 SE', false, null],
  ['Sara', 'S03 SE', false, null], ['Bea', 'S03 SE', false, null], ['Cyd', 'S03 SE', false, null],
  ['Jon', 'S02 SE', false, null], ['Kai', 'S02 SE', false, null], ['Lou', 'S02 SE', false, null], ['Vic', 'S02 SE', true, null],
  ['Xav', 'S03 DS', false, null], ['Yara', 'S03 DS', false, null], ['Zoe', 'S03 DS', false, null],
];
for (const [name, , active, group] of CALL) {
  Object.assign(roster.students[addStudent(roster, name)], { track: null, active, group });
}
for (const name of ['Sam', 'Mia', 'Noor']) addStudent(roster, name);

const record = (startedAt, students) => ({
  startedAt, meetingCode: 'abc-defg-hij',
  students: students.map(([name, stage]) => ({
    key: nameKey(name), name, stage, source: 'answer', room: null,
    active: false, group: null, alone: null, afterFill: false,
  })),
});

const history = [record('2026-11-17T17:00:00Z', [['Mia', 'PW'], ['Leo', 'S02SE']])];

export const USUAL = {
  participants: ['Mentor', ...CALL.map(c => c[0]), 'Sam', 'Mia', 'Noor'],
  answers: [
    ['Mentor', 'Write your stage in the chat please'],
    ...CALL.map(([name, answer]) => [name, answer]),
    ['Sam', 'stuck on "my_ls", segfault on the second argument'],
  ],
  roster,
  history,
};
