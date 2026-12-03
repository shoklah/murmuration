import test from 'node:test';
import assert from 'node:assert/strict';
import { lookOf, lanesOf, laneLine, countLabel, roomPeople, birdsOf } from '../src/panel/look.js';

const member = (key, extra = {}) => ({ key, name: key, stage: 'S01A1', guessed: false, message: null, isNew: false, onRoster: true, active: false, group: null, ...extra });
const room = (name, stage, members, placed = []) => ({ name, stage, members, placed, active: 0, units: 0 });
const sessionOf = (members, stages, lone = []) => ({ members, summary: { stages, lone, rooms: stages.flatMap(s => s.rooms) } });

test('lookOf reuses colours in order', () => {
  const codes = ['PW', 'PD', 'S01A1', 'S01A2', 'S02SE', 'S02DS'];
  const groups = ['a', 'b', 'c', 'd', 'e'];
  const look = lookOf(sessionOf(groups.map(g => member(g, { group: g })), codes.map(stage => ({ stage, label: stage, count: 1, rooms: [] }))));
  assert.equal(look.stage('PW'), 'var(--stage-1)');
  assert.equal(look.stage('S02SE'), 'var(--stage-5)');
  assert.equal(look.stage('S02DS'), 'var(--stage-1)');
  assert.equal(look.stage('nope'), 'var(--stage-1)');
  assert.equal(look.group('a'), 'var(--group-1)');
  assert.equal(look.group('d'), 'var(--group-4)');
  assert.equal(look.group('e'), 'var(--group-1)');
  assert.equal(look.group(null), null);
});

test('lookOf is safe with hostile group names', () => {
  const look = lookOf(sessionOf([
    member('x', { group: '__proto__' }), member('y', { group: 'constructor' }), member('z', { group: 'ghost', onRoster: false }),
  ], []));
  assert.equal(look.group('__proto__'), 'var(--group-1)');
  assert.equal(look.group('constructor'), 'var(--group-2)');
  assert.equal(look.group('ghost'), null);
  assert.equal(look.group('toString'), null);
});

test('birdsOf gives one bird per person, with no group colour off the roster', () => {
  const people = [member('a', { active: true, group: 'g' }), member('b', { group: 'g', onRoster: false })];
  const look = lookOf(sessionOf(people, []));
  assert.deepEqual(birdsOf(people, look), [{ key: 'a', active: true, group: 'var(--group-1)', tied: false }, { key: 'b', active: false, group: null, tied: false }]);
});

test('birdsOf ties neighbours of one group by name, not by colour', () => {
  const names = ['g1', 'g2', 'g3', 'g4', 'g5'];
  const people = [member('a', { group: 'g1' }), member('b', { group: 'g1' }), member('c', { group: 'g5' }), member('d')];
  const look = lookOf(sessionOf([...names.map(g => member(g, { group: g })), ...people], []));
  assert.equal(look.group('g5'), look.group('g1'));
  assert.deepEqual(birdsOf(people, look).map(b => b.tied), [false, true, false, false]);
});

test('lanesOf has one flock per room, placed students included, and carries the lone entry', () => {
  const members = ['a', 'b', 'c', 'late', 'solo'].map(k => member(k));
  const byKey = new Map(members.map(m => [m.key, m]));
  const stages = [
    { stage: 'S01A1', label: 'S01 Arc01', count: 4, rooms: [room('S01 Arc01 · A', 'S01A1', ['a', 'b'], ['late']), room('S01 Arc01 · B', 'S01A1', ['c'])] },
    { stage: 'S02DS', label: 'S02 DS', count: 1, rooms: [room('S02 DS · A', 'S02DS', ['solo'])] },
  ];
  const lone = [{ key: 'solo', name: 'solo', stage: 'S02DS', choice: null, joinRoom: 'S01 Arc01 · A' }];
  const session = sessionOf(members, stages, lone);
  const lanes = lanesOf(session, byKey, lookOf(session));
  assert.deepEqual(lanes.map(l => l.flocks.map(f => f.birds.length)), [[3, 1], [1]]);
  assert.deepEqual(lanes[0].flocks.map(f => f.letter), ['A', 'B']);
  assert.equal(lanes[0].color, 'var(--stage-1)');
  assert.equal(lanes[0].line, 'S01 Arc01: 4 students, room A 3, room B 1');
  assert.equal(lanes[0].lone, null);
  assert.equal(lanes[1].lone, lone[0]);
  assert.deepEqual(roomPeople(stages[0].rooms[0], byKey).map(m => m.key), ['a', 'b', 'late']);
});

test('the hidden lines read naturally', () => {
  assert.equal(laneLine('S02 DS', 1, []), 'S02 DS: 1 student, no room');
  assert.equal(laneLine('S02 DS', 4, [{ letter: 'A', birds: [{}, {}, {}] }]), 'S02 DS: 4 students, room A 3');
  assert.equal(countLabel([member('a', { active: true }), member('b', { active: true }), member('c'), member('d')], ['g']), '4 students, 2 active, 1 working group');
  assert.equal(countLabel([member('a')], []), '1 student');
  assert.equal(countLabel([member('a'), member('b')], ['g', 'h']), '2 students, 2 working groups');
});
