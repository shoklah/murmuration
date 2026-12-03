import type { CSSProperties, FormEvent, ReactNode } from 'react';
import { Check, Eye, EyeOff, Star, User, Users } from 'lucide-react';
import { stageLabel } from '@/logic/stages.js';
import { nameKey } from '@/logic/roster.js';
import { unitsOf } from '@/logic/grouping.js';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ActiveToggle } from '@/components/ActiveToggle';
import { ClampedText } from '@/components/ClampedText';
import { StageSelect } from '@/components/StageSelect';
import { Ring } from '@/components/Ring';
import { Scene } from '@/components/Scene';
import type { Lane } from '@/components/Scene';
import { Wire } from '@/components/Wire';
import { LANES_TOP } from './picture.js';
import { birdsOf, countLabel, lanesOf, lookOf, roomPeople } from './look.js';
import type { Member, PanelActions, PanelView, SessionView } from './controller.js';

export type FakeMeetBox = {
  rooms: { name: string; members: string[] }[];
  say(sender: string, text: string): void;
  join(name: string): void;
  playDemo(): void;
};


type Look = ReturnType<typeof lookOf>;

// What every section of a started session draws from.
type Parts = { session: SessionView; actions: PanelActions; members: Map<string, Member>; locked: boolean; look: Look };

/** The side panel: draws the controller's view and calls its actions. */
export function Panel({ view, actions, rosterHref, onOpenRoster, fake }: {
  view: PanelView;
  actions: PanelActions;
  rosterHref: string;
  onOpenRoster?: () => void;   // when given, the Roster link calls it instead of following its href
  fake?: FakeMeetBox;          // when given, the Fake Meet box is drawn at the bottom
}) {
  const { session } = view;
  const answers = session && (session.summary.answers === 1 ? '1 answer' : `${session.summary.answers} answers`);
  const parts: Parts | null = session && {
    session,
    actions,
    members: new Map(session.members.map(m => [m.key, m])),
    locked: session.filled || session.filling,
    look: lookOf(session),
  };
  const pole = session !== null && session.summary.answers > 0;
  const hasPlan = session !== null && session.hasPlan;
  return (
    <main className="flex w-full min-w-0 flex-col text-sm wrap-anywhere">
      <div className="relative">
        <Scene title="Murmuration" meta={answers} lanes={parts ? lanesFor(parts) : []} />
        {pole && (
          <>
            {/* The pole rises from the room list into the sky; without a plan it stops at the scene's ground. */}
            <Pole style={{ top: LANES_TOP, bottom: hasPlan ? 0 : 24 }} />
            <div aria-hidden className="absolute left-1 flex w-7 flex-col" style={{ top: LANES_TOP + 14 }}>
              <div className="flex justify-between">
                <span className="size-1 bg-ring" />
                <span className="size-1 bg-ring" />
              </div>
              <span className="h-1 bg-pole-lit" />
            </div>
          </>
        )}
      </div>
      {!view.loading && (
        <>
          <div className="relative">
            {pole && hasPlan && <Pole style={{ top: 0, bottom: 8 }} />}
            <div className="relative flex flex-col gap-2 px-3 pb-2 empty:hidden">
              {view.ownerNamesMissing && (
                <Alert>Your own Meet names aren't set, so your messages count as a student's. Set them on the roster page.</Alert>
              )}
              {view.notice !== null && <Alert>{view.notice}</Alert>}
              {view.errors.length > 0 && (
                <Alert variant="destructive">
                  <ul className="list-disc pl-4">
                    {view.errors.map((text, i) => <li key={i}>{text}</li>)}
                  </ul>
                </Alert>
              )}
              {session && session.outdated && !session.filled && <Alert>Changed since Split. Press Re-split before Fill.</Alert>}
            </div>
            {parts && hasPlan && <RoomList {...parts} />}
          </div>
          <div className="flex flex-col gap-4 px-3 pb-3">
            {parts === null ? (
              <div className="flex flex-col items-start gap-2">
                <p>Start a session to read stage answers from the Meet chat.</p>
                <Button disabled={view.starting} onClick={() => actions.start()}>Start</Button>
              </div>
            ) : (
              <Session {...parts} />
            )}
            <p>
              <a
                href={rosterHref}
                target="_blank"
                onClick={onOpenRoster && (event => { event.preventDefault(); onOpenRoster(); })}
              >
                Roster
              </a>
            </p>
            {fake && <FakeMeet fake={fake} />}
          </div>
        </>
      )}
    </main>
  );
}

// The telephone pole: a lit edge, its body and a shaded edge, 14 px from the left.
const Pole = ({ style }: { style: CSSProperties }) => (
  <div aria-hidden className="absolute left-3.5 flex w-2" style={style}>
    <span className="w-0.5 bg-pole-lit" />
    <span className="w-1 bg-pole" />
    <span className="w-0.5 bg-pole-shade" />
  </div>
);

function Session(parts: Parts) {
  const { session, actions } = parts;
  return (
    <>
      {session.summary.answers === 0 && <p className={muted}>No answers yet. Students write their stage in the Meet chat.</p>}
      {session.hasPlan && <Rooms {...parts} />}
      <SplitGroups {...parts} />
      <NotInRoom {...parts} />
      <Flags {...parts} />
      <Unclear {...parts} />
      <NoAnswer {...parts} />
      <Ignored {...parts} />
      {!session.hasPlan && <MixCheckbox {...parts} />}
      <div className="flex flex-wrap justify-end gap-2">
        {!session.hasPlan && <Button onClick={() => actions.split()}>Split</Button>}
        <Button variant="outline" disabled={session.filling} onClick={() => actions.end()}>
          {session.endArmed ? 'Press again to end' : 'End'}
        </Button>
      </div>
    </>
  );
}

// The checkbox that changes what Split and Re-split do: drawn just above the one on screen.
function MixCheckbox({ session, actions, locked }: Parts) {
  return (
    <div className="flex items-center gap-2">
      <Checkbox
        id="mix"
        checked={session.mixWorkingGroups}
        disabled={locked}
        onCheckedChange={checked => actions.setMix(checked === true)}
      />
      <Label htmlFor="mix">Mix working groups this time</Label>
    </div>
  );
}

// A section with a heading, drawn only when it has rows.
function Section({ title, children }: { title: string; children: ReactNode[] }) {
  if (children.length === 0) return null;
  return (
    <section className="flex flex-col gap-1">
      <h2 className="font-heading text-heading text-muted-foreground">{title}</h2>
      <ul>{children}</ul>
    </section>
  );
}

const muted = 'text-muted-foreground';

// Every list row: one line high, its name cell first, its controls in fixed columns at the trailing edge.
const rowLook = 'row-dots grid min-h-8 items-center gap-x-1 hover:bg-accent';
const row = `${rowLook} -mx-1.5 px-1.5`;
const ICON = '1.75rem';
const PICK = '7rem';
const cols = (...trailing: string[]) => ({ gridTemplateColumns: ['minmax(0, 1fr)', ...trailing].join(' ') });

const Name = ({ children }: { children: string }) => <span className="min-w-0 truncate" title={children}>{children}</span>;
const NewBadge = ({ isNew }: { isNew: boolean }) => (isNew ? <Badge variant="secondary">new</Badge> : null);

// An action shown as its icon; the label is its tooltip and accessible name.
// A disabled Button takes no pointer events, so a wrapper carries the tooltip then.
function IconButton({ label, pressed, disabled, onClick, children }: {
  label: string; pressed?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode;
}) {
  const button = (
    <Button
      variant={pressed ? 'secondary' : 'ghost'}
      size="icon-sm"
      className={pressed ? undefined : 'text-muted-foreground hover:text-foreground'}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  );
  return disabled ? <span className="flex" title={label}>{button}</span> : button;
}

// The working groups with two or more students in a room, when `ties`.
const tiedGroups = (people: Member[], ties: boolean) => (ties ? unitsOf(people).map(unit => unit[0].group!) : []);

// A room's count on its stage colour: its size, a star per active student and, when `ties`, a ring per working group with two or more of them.
function RoomSize({ people, color, ties, look }: { people: Member[]; color: string; ties: boolean; look: Look }) {
  const active = people.filter(m => m.active).length;
  const groups = tiedGroups(people, ties);
  return (
    <span
      role="img"
      aria-label={countLabel(people, groups)}
      className="flex shrink-0 items-center gap-1 px-1 pb-0.5 text-count text-primary-foreground tabular-nums shadow-base-count"
      style={{ background: color }}
    >
      <span aria-hidden>{people.length}</span>
      {Array.from({ length: active }, (_, i) => <Star key={`a${i}`} aria-hidden className="size-3 fill-current" />)}
      {groups.map(g => <Ring key={g} solid color={look.group(g)!} />)}
    </span>
  );
}

// The tally: one lane per stage, one flock per room; a lone student's lane carries their line and choices.
function lanesFor({ session, actions, members, locked, look }: Parts): Lane[] {
  return lanesOf(session, members, look).map(({ lone, ...lane }) => {
    if (!lone) return lane;
    const joining = lone.choice === 'join' && lone.joinRoom;
    const loneText = joining ? `${lone.name} joins ${lone.joinRoom}` : `${lone.name} is alone`;
    return {
      ...lane,
      extra: (
        <>
          <span className={`min-w-0 truncate ${muted}`} title={loneText}>{loneText}</span>
          <IconButton
            label={`Keep ${lone.name} alone`}
            pressed={lone.choice === 'alone'}
            disabled={locked}
            onClick={() => actions.setLone(lone.key, 'alone')}
          >
            <User />
          </IconButton>
          {lone.joinRoom && (
            <IconButton
              label={`${lone.name} joins ${lone.joinRoom}`}
              pressed={lone.choice === 'join'}
              disabled={locked}
              onClick={() => actions.setLone(lone.key, 'join')}
            >
              <Users />
            </IconButton>
          )}
        </>
      ),
    };
  });
}

// A working group's mark: its ring and its name, muted.
const GroupMark = ({ name, color }: { name: string; color: string | null }) => (
  <span className={`flex min-w-0 items-center gap-1.5 text-xs ${muted}`}>
    <Ring color={color ?? 'currentColor'} />
    <span className="min-w-0 truncate" title={name}>{name}</span>
  </span>
);

function SplitGroups({ session, look }: Parts) {
  return (
    <Section title="Working groups split by stage">
      {session.summary.splitGroups.map((g, i) => (
        <li key={i} className="not-first:pt-1">
          <GroupMark name={g.group ?? 'Working group'} color={look.group(g.group)} />
          <ul>
            {g.members.map(m => (
              <li key={nameKey(m.name)} className={row} style={cols('auto')}>
                <span className="min-w-0 truncate" title={m.name}>{m.name}</span>
                <span className={`text-xs ${muted}`}>{stageLabel(m.stage)}</span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </Section>
  );
}

// A room member in the preview: the name and its marks, then the star and, before Fill, change stage and ignore.
function MemberRow({ member, roomStage, actions, locked, look }: {
  member: Member; roomStage: string; actions: PanelActions; locked: boolean; look: Look;
}) {
  return (
    <li className={`${rowLook} pr-3 pl-8`} style={locked ? cols(ICON) : cols(ICON, ICON, ICON)}>
      <span className="flex min-w-0 items-center gap-1.5">
        <span className="min-w-0 truncate" title={member.message ? `${member.name}: ${member.message}` : member.name}>{member.name}</span>
        {member.onRoster && member.group && <GroupMark name={member.group} color={look.group(member.group)} />}
        <NewBadge isNew={member.isNew} />
        {member.guessed && <Badge variant="secondary" title="Guessed stage">?</Badge>}
        {member.stage !== null && member.stage !== roomStage && <Badge variant="outline">{stageLabel(member.stage)}</Badge>}
      </span>
      {member.onRoster
        ? <ActiveToggle active={member.active} onToggle={() => actions.toggleActive(member.key)} label="Active student" />
        : <span />}
      {!locked && (
        <>
          <StageSelect
            compact
            value={member.stage}
            onChange={code => actions.setStage(member.key, code)}
            label={`Change stage for ${member.name}`}
          />
          <IconButton label={`Ignore ${member.name}`} onClick={() => actions.setIgnored(member.key, true)}>
            <EyeOff />
          </IconButton>
        </>
      )}
    </li>
  );
}

// The rooms: each a wire off the pole with its perched students, and their rows under it.
function RoomList({ session, actions, members, locked, look }: Parts) {
  return (
    <section className="relative -mt-1.5">
      <h2 className="sr-only">Rooms</h2>
      <ul>
        {session.summary.rooms.map(room => {
          const people = roomPeople(room, members);
          const color = look.stage(room.stage);
          const ties = !session.mixWorkingGroups;
          const cut = room.name.lastIndexOf(' · ');
          return (
            <li key={room.name} className="pb-2">
              <Wire
                color={color}
                birds={birdsOf(people, look)}
                ties={ties}
                label={(
                  <h3 className="flex min-w-0 items-center gap-2">
                    {/* The stage part truncates; the letter stays whole. */}
                    <span className="flex min-w-0 font-heading text-room" style={{ color }} title={room.name}>
                      <span className="min-w-0 truncate">{room.name.slice(0, cut)}</span>
                      <span className="shrink-0 whitespace-pre">{room.name.slice(cut)}</span>
                    </span>
                    <RoomSize people={people} color={color} ties={ties} look={look} />
                  </h3>
                )}
              />
              <ul>
                {people.map(member => (
                  <MemberRow key={member.key} member={member} roomStage={room.stage} actions={actions} locked={locked} look={look} />
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// After the rooms: the fill result, then Mix just above Re-split and Fill.
function Rooms(parts: Parts) {
  const { session, actions, locked } = parts;
  const { fillResult } = session;
  const fillText = session.filling ? 'Filling rooms…' : session.ownerCreatesRooms ? 'Fill names' : 'Fill breakout rooms';
  return (
    <div className="flex flex-col gap-3">
      {fillResult && (
        <Alert variant={fillResult.ok ? 'default' : 'destructive'}>
          {fillResult.lines.map((text, i) => <p key={i}>{text}</p>)}
          {fillResult.items.length > 0 && (
            <ul className="list-disc pl-4">
              {fillResult.items.map((text, i) => <li key={i}>{text}</li>)}
            </ul>
          )}
        </Alert>
      )}
      <MixCheckbox {...parts} />
      <div className="flex flex-wrap items-center justify-end gap-2">
        {session.filled && <span className={muted}>Change rooms in Meet directly.</span>}
        <Button variant="outline" disabled={locked} onClick={() => actions.split()}>Re-split</Button>
        {!session.filled && (
          <Button disabled={session.outdated || session.filling} onClick={() => actions.fill()}>{fillText}</Button>
        )}
      </div>
    </div>
  );
}

function NotInRoom({ session, actions, members }: Parts) {
  return (
    <Section title="Not in a room yet">
      {session.summary.notInRoom.map(n => {
        const hint = n.suggested
          ? `Suggested: ${n.suggested}`
          : (n.stage ? `No room fits ${stageLabel(n.stage)}` : 'No stage yet');
        return (
          <li key={n.key} className={row} style={cols(PICK, ICON)}>
            <span className="flex min-w-0 items-center gap-1.5">
              <Name>{n.name}</Name>
              {n.guess && n.stage && <span className={`truncate text-xs ${muted}`}>{`Last: ${stageLabel(n.stage)}`}</span>}
            </span>
            <StageSelect value={members.get(n.key)!.stage} onChange={code => actions.setStage(n.key, code)} label={`Stage for ${n.name}`} />
            <IconButton
              label={n.suggested ? `${n.name} is placed in ${n.suggested}` : `No room to place ${n.name} in`}
              disabled={n.suggested === null}
              onClick={() => actions.markPlaced(n.key, n.suggested!)}
            >
              <Check />
            </IconButton>
            <span className={`col-span-full truncate pb-1 ${muted}`}>{hint}</span>
          </li>
        );
      })}
    </Section>
  );
}

function Flags({ session, actions }: Parts) {
  return (
    <Section title="Flags">
      {session.summary.flags.map(f => (
        <li key={f.key} className={row} style={cols(PICK)}>
          <span>{`${f.name} wrote ${f.text} after Fill. Move them in Meet if needed.`}</span>
          <StageSelect value={null} onChange={code => actions.setStage(f.key, code)} label={`Stage for ${f.name}`} />
        </li>
      ))}
    </Section>
  );
}

function Unclear({ session, actions, locked }: Parts) {
  return (
    <Section title="Unclear">
      {session.summary.unclear.map(u => (
        <li key={u.key} className={`${row} pb-1`} style={cols(PICK, ICON)}>
          <span className="flex min-w-0 items-center gap-1.5">
            <Name>{u.name}</Name>
            <NewBadge isNew={u.isNew} />
          </span>
          <StageSelect value={u.stage} onChange={code => actions.setStage(u.key, code)} label={`Stage for ${u.name}`} disabled={session.filling} />
          <IconButton label={`Ignore ${u.name}`} disabled={locked} onClick={() => actions.setIgnored(u.key, true)}>
            <EyeOff />
          </IconButton>
          <ClampedText text={u.text} className={`col-span-full ${muted}`} />
        </li>
      ))}
    </Section>
  );
}

function NoAnswer({ session, actions }: Parts) {
  const { noAnswer } = session.summary;
  return (
    <Section title={`No answer (${noAnswer.length})`}>
      {noAnswer.map(n => (
        <li key={n.key} className={row} style={cols(PICK, ICON)}>
          <span className="flex min-w-0 items-center gap-1.5">
            <Name>{n.name}</Name>
            <NewBadge isNew={n.isNew} />
            {n.lastStage && <span className={`truncate text-xs ${muted}`}>{`Last: ${stageLabel(n.lastStage)}`}</span>}
          </span>
          <StageSelect value={null} onChange={code => actions.setStage(n.key, code)} label={`Stage for ${n.name}`} disabled={session.filling} />
          <IconButton label={`Ignore ${n.name}`} disabled={session.filling} onClick={() => actions.setIgnored(n.key, true)}>
            <EyeOff />
          </IconButton>
        </li>
      ))}
    </Section>
  );
}

function Ignored({ session, actions }: Parts) {
  return (
    <Section title="Ignored">
      {session.summary.ignored.map(i => (
        <li key={i.key} className={row} style={cols(ICON)}>
          <Name>{i.name}</Name>
          <IconButton label={`Restore ${i.name}`} onClick={() => actions.setIgnored(i.key, false)}>
            <Eye />
          </IconButton>
        </li>
      ))}
    </Section>
  );
}

function FakeMeet({ fake }: { fake: FakeMeetBox }) {
  // Splits "Name: message" at the first colon; a line with no colon does nothing.
  function say(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const line = String(new FormData(form).get('line'));
    const colon = line.indexOf(':');
    if (colon === -1) return;
    fake.say(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
    form.reset();
  }
  function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = String(new FormData(form).get('name')).trim();
    if (name) fake.join(name);
    form.reset();
  }
  return (
    <section className="flex flex-col gap-2 rounded-md border border-dashed p-2">
      <h2 className="font-heading text-heading text-muted-foreground">Fake Meet</h2>
      <form className="flex gap-2" onSubmit={say}>
        <Input name="line" placeholder="Name: message" aria-label="Name: message" autoComplete="off" />
        <Button type="submit" variant="outline">Send</Button>
      </form>
      <p>
        <Button variant="outline" onClick={() => fake.playDemo()}>Play demo answers</Button>
      </p>
      <form className="flex gap-2" onSubmit={join}>
        <Input name="name" placeholder="Name" aria-label="Name" autoComplete="off" />
        <Button type="submit" variant="outline">Join</Button>
      </form>
      {fake.rooms.length > 0 && (
        <pre className="font-sans whitespace-pre-wrap">{fake.rooms.map(r => `${r.name}: ${r.members.join(', ')}`).join('\n')}</pre>
      )}
    </section>
  );
}
