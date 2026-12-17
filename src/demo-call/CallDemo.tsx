import './call.css';
import { Hand, Mic, PhoneOff, Video } from 'lucide-react';
import { Panel } from '@/panel/Panel';
import type { PanelActions, PanelView } from '@/panel/controller.js';

type Room = { name: string; members: string[] };
type Box = { x: number; y: number; width: number; height: number };

// The call's floor, in px: tiles in rows of six, then, once the rooms are filled, two rooms per row and the rest below them.
const TILE = { width: 80, height: 98 };
const SMALL_TILE = { width: 53, height: 58 };
const ROOM = { width: 250, height: 110 };
const FLOOR_WIDTH = 510;

const roomBox = (i: number): Box => ({ x: (i % 2) * 260, y: Math.floor(i / 2) * 120, ...ROOM });
const inRoom = (room: Box, k: number): Box => ({ x: room.x + 8 + k * 58, y: room.y + 30, ...SMALL_TILE });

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
  messages: { sender: string; text: string }[];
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
          {messages.map(({ sender, text }, i) => <p key={i}><span>{sender}</span> {text}</p>)}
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
  const left = people.filter(name => !rooms.some(room => room.members.includes(name)));
  const rest: Box = { ...roomBox(rooms.length + rooms.length % 2), width: FLOOR_WIDTH };
  const boxes = filled ? [...rooms.map((room, i) => ({ ...room, box: roomBox(i) })), { name: 'Main call', members: left, box: rest }] : [];
  const boxOf = (name: string, i: number): Box => {
    const room = boxes.find(r => r.members.includes(name));
    return room ? inRoom(room.box, room.members.indexOf(name)) : { x: (i % 6) * 85.5, y: Math.floor(i / 6) * 104, ...TILE };
  };
  return (
    <div className="democall-floor" style={{ width: FLOOR_WIDTH }}>
      {boxes.map(({ name, box }) => <h3 key={name} style={place(box)}>{name}</h3>)}
      {people.map((name, i) => (
        <div key={name} className="democall-tile" data-small={filled || undefined} style={place(boxOf(name, i))}>
          <span aria-hidden>{name[0]}</span>{name}
        </div>
      ))}
    </div>
  );
}
