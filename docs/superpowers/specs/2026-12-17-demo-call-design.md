# Demo call: design

Approved by the owner on 2026-12-17, from a moving mockup with the real panel.

**Why.** Murmuration's page on the owner's portfolio must show at once, to a reader who knows
nothing about it, that the extension sits beside a call and works from its chat.

**What.** A page, `src/demo-call/call.html`, with an invented call (tiles of initials and a chat)
and the real `Panel` beside it on the real grouping logic. Its only use is to be captured.

**The question it answers:** what does the extension do during a call?

## The four pictures

| Picture | Page | Frame |
|---|---|---|
| Main, a 6 s loop | `/src/demo-call/call.html` | 1200 x 750, and 360 x 720 for a phone |
| Rooms where people can work together | `/src/panel/panel.html?fake&at=split` | 360 x 720 |
| Nothing new to learn, a still | `/src/demo-call/call.html?at=answering` | 680 x 720 |
| A roster that remembers | `/src/roster-page/roster-page.html?fake&call=usual` | 1200 x 750 |

- **The loop** opens and closes on the filled rooms, so its first frame, used as the poster, tells
  the story, and a 6 s recording started during the opening hold loops without a jump. In between:
  the answers arrive one by one in the chat and the panel counts them, Split, then Fill, when the
  call's tiles move into their rooms.
- **The still** stops partway through the answers, when the chat shows several ways of writing a stage.
- **Widths:** from 1200 px the call, the chat and the panel; below 1200 px the chat and the panel;
  below 600 px the last four messages above the panel.
- **States:** the two above. The page has no loading, empty or error state: its data is in the page.
  With reduced motion it stays on the filled rooms.

## Constraints

- No Google name, logo or look, no photo, no real person.
- Not in the extension's build, and nothing in a real call changes.
- The data is the usual-size call (`demo-usual.js`), which has no `<b>Bold</b>`. It gains each
  student's track and three past calls, for the roster. The demo student named Hugo becomes Hana,
  so that nobody reads the owner's name in a picture.

## Approaches

1. **The real `Panel` drawn from `panelView`, driven by the page's own steps.** Picked: every step
   shows at once, so the story fits in 6 s.
2. The panel page with its controller, in a frame: it reads the chat every 2 s, too slow for the clip.
3. A drawn imitation of the panel: it would drift from the real one.

## Components

`Panel` and `RosterPage` exist and are unchanged. `CallDemo` is new: nothing draws a call. Its
styles are plain CSS on the neutral `--sidebar` tokens, and Tailwind does not read its folder, so
that nothing there enters the extension's stylesheet.
