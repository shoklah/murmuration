// What the panel's picture draws from the view: the stage and group colours,
// a room's people as birds, the header's lanes and the hidden lines read for them.

/**
 * @typedef {import('./controller.js').Member} Member
 * @typedef {import('./controller.js').SessionView} SessionView
 * @typedef {import('./controller.js').RoomSummary} RoomSummary
 * @typedef {{ stage: (code: string) => string, group: (name: string | null) => string | null }} Look
 * @typedef {{ key: string, active: boolean, group: string | null, tied: boolean }} Bird
 * @typedef {{ letter: string, birds: Bird[] }} Flock
 */

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/**
 * A room's people: its members, then the students placed in it after Fill.
 * @param {RoomSummary} room
 * @param {Map<string, Member>} members  by key
 * @returns {Member[]}
 */
export const roomPeople = (room, members) => [...room.members, ...room.placed].map(key => /** @type {Member} */ (members.get(key)));

/**
 * The colours: a stage's by its place in the tally, a working group's by its first appearance among the call's members on the roster.
 * @param {SessionView} session
 * @returns {Look}
 */
export function lookOf(session) {
  const stages = session.summary.stages.map(s => s.stage);
  const groups = new Map();
  for (const m of session.members) {
    if (m.onRoster && m.group !== null && !groups.has(m.group)) groups.set(m.group, groups.size);
  }
  return {
    stage: code => `var(--stage-${(Math.max(0, stages.indexOf(code)) % 5) + 1})`,
    group: name => (name !== null && groups.has(name) ? `var(--group-${(groups.get(name) % 4) + 1})` : null),
  };
}

/**
 * One bird per person; a bird is tied when it and the one before are on the roster in the same working group.
 * @param {Member[]} people
 * @param {Look} look
 * @returns {Bird[]}
 */
export function birdsOf(people, look) {
  return people.map((m, i) => {
    const before = people[i - 1];
    const tied = Boolean(before && m.onRoster && before.onRoster && m.group !== null && m.group === before.group);
    return { key: m.key, active: m.active, group: m.onRoster ? look.group(m.group) : null, tied };
  });
}

/**
 * A lane's line for a screen reader, such as "S01 Arc01: 8 students, room A 4, room B 4".
 * @param {string} label
 * @param {number} count
 * @param {{ letter: string, birds: unknown[] }[]} flocks
 * @returns {string}
 */
export function laneLine(label, count, flocks) {
  const rooms = flocks.length ? flocks.map(f => `room ${f.letter} ${f.birds.length}`) : ['no room'];
  return `${label}: ${[plural(count, 'student', 'students'), ...rooms].join(', ')}`;
}

/**
 * The header's lanes, one per stage, each with one flock per room and the stage's lone student, if any.
 * @param {SessionView} session
 * @param {Map<string, Member>} members  by key
 * @param {Look} look
 * @returns {{ key: string, label: string, count: number, color: string, line: string, flocks: Flock[], lone: SessionView['summary']['lone'][number] | null }[]}
 */
export function lanesOf(session, members, look) {
  const { summary } = session;
  return summary.stages.map(entry => {
    const flocks = entry.rooms.map(room => ({
      letter: /** @type {string} */ (room.name.split(' · ').at(-1)),
      birds: birdsOf(roomPeople(room, members), look),
    }));
    return {
      key: entry.stage,
      label: entry.label,
      count: entry.count,
      color: look.stage(entry.stage),
      line: laneLine(entry.label, entry.count, flocks),
      flocks,
      lone: summary.lone.find(l => l.stage === entry.stage) ?? null,
    };
  });
}

/**
 * A room count's accessible label, such as "4 students, 2 active, 1 working group"; parts with zero are left out.
 * @param {Member[]} people
 * @param {string[]} tiedGroups  the working groups with two or more of them, when kept together
 * @returns {string}
 */
export function countLabel(people, tiedGroups) {
  const active = people.filter(m => m.active).length;
  return [
    plural(people.length, 'student', 'students'),
    active > 0 && `${active} active`,
    tiedGroups.length > 0 && plural(tiedGroups.length, 'working group', 'working groups'),
  ].filter(Boolean).join(', ');
}
