import './call.css';
import { Hand, Mic, PhoneOff, Video } from 'lucide-react';
import { nameKey } from '@/logic/roster.js';
import { Panel } from '@/panel/Panel';
import type { PanelActions, PanelView } from '@/panel/controller.js';

type Room = { name: string; members: string[] };
type Box = { x: number; y: number; width: number; height: number };

// The call's floor, in px: tiles in rows of six, then, once the rooms are filled, two rooms per row and the rest below them.
const TILE = { width: 80, height: 98 };
const SMALL_TILE = { width: 53, height: 58 };
const ROOM = { width: 250, height: 110 };
const ROOM_GAP = 10;
const TILE_GAP = 5;
const FLOOR_WIDTH = 2 * ROOM.width + ROOM_GAP;

const tileBox = (i: number): Box => ({ x: (i % 6) * (FLOOR_WIDTH - TILE.width) / 5, y: Math.floor(i / 6) * (TILE.height + TILE_GAP), ...TILE });
const roomBox = (i: number): Box => ({ x: (i % 2) * (ROOM.width + ROOM_GAP), y: Math.floor(i / 2) * (ROOM.height + ROOM_GAP), ...ROOM });
const inRoom = (room: Box, k: number): Box => ({ x: room.x + 8 + k * (SMALL_TILE.width + TILE_GAP), y: room.y + 30, ...SMALL_TILE });

const place = ({ x, y, width, height }: Box) => ({ width, height, transform: `translate(${x}px, ${y}px)` });

// Nothing is pressed in a picture.
const none = async () => {};
const actions: PanelActions = {
  start: none, end: none, split: none, fill: none, setStage: none, setIgnored: none,
  setLone: none, setMix: none, toggleActive: none, markPlaced: none,
};

/** An invented video call, its chat and the real side panel, for pictures of the extension in use. */
export function CallDemo({ people, messages, rooms, panel }: {
  people: string[];
  messages: { id: string; sender: string; text: string }[];
  rooms: Room[];      // empty until Fill: then the tiles move into them
  panel: PanelView;
}) {
  return (
    <div className="democall">
      <section className="democall-call" aria-label="Call">
        <div className="democall-bar"><h2>Mentoring call</h2><span>{people.length} people</span></div>
        <Floor people={people} rooms={rooms} />
        <div className="democall-controls" aria-hidden>
          <span><Mic /></span><span><Video /></span><span><Hand /></span><span><PhoneOff /></span>
        </div>
      </section>
      <section className="democall-chat" aria-label="Chat">
        <h2>Chat</h2>
        <div className="democall-log">
          {messages.map(({ id, sender, text }) => <p key={id}><span>{sender}</span> {text}</p>)}
        </div>
        <div className="democall-entry" aria-hidden>Send a message</div>
      </section>
      <div className="democall-panel">
        <Panel view={panel} actions={actions} rosterHref="../roster-page/roster-page.html?fake&call=usual" />
      </div>
    </div>
  );
}

function Floor({ people, rooms }: { people: string[]; rooms: Room[] }) {
  const filled = rooms.length > 0;
  const boxes = rooms.map((room, i) => ({ ...room, box: roomBox(i) }));
  if (filled) {
    const placed = new Set(rooms.flatMap(room => room.members.map(nameKey)));
    const left = people.filter(name => !placed.has(nameKey(name)));
    boxes.push({ name: 'Main call', members: left, box: { ...roomBox(rooms.length + rooms.length % 2), width: FLOOR_WIDTH } });
  }
  const seats = new Map(boxes.flatMap(({ members, box }) => members.map((name, k) => [nameKey(name), inRoom(box, k)] as const)));
  return (
    <div className="democall-floor" style={{ width: FLOOR_WIDTH }}>
      {boxes.map(({ name, box }) => <h3 key={name} style={place(box)}>{name}</h3>)}
      {people.map((name, i) => (
        <div key={nameKey(name)} className="democall-tile" data-small={filled || undefined} style={place(seats.get(nameKey(name)) ?? tileBox(i))}>
          <span aria-hidden>{name[0]}</span>{name}
        </div>
      ))}
    </div>
  );
}
