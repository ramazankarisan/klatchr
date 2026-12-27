# design.md — Klatchr design system

Source of truth for the look and feel of `apps/web`. Per `apps/web/CLAUDE.md` (design before code),
**every UI change is sketched and approved before it is built.** This file is
updated alongside the sketch, and component code is written against it.

## Workflow

1. Sketch the screen/component as a page the user can open (an HTML sketch or
   **claude.ai/design**).
2. Publish it for the user to review and control. Wait for approval.
3. Only then implement in React + MUI, matching the approved sketch and the
   tokens below.
4. Update this file if the design introduced or changed a token/pattern, and log
   the cycle in `docs/plans/design-changelog.md`.

## Two surfaces

Klatchr is Jackbox-shaped: one shared screen plus phones.

- **Host screen** — laptop/TV, shared, viewed from across a room. Large type,
  high contrast, glanceable. Shows the room code, roster, prompts, tallies,
  scores. Never shows any player's hidden data (redaction; see the `Viewer`
  `{ role: 'host' }` boundary).
- **Player phone** — compact, portrait, touch. One primary action per phase
  (type an answer, pick a guess). Thumb-reachable controls.

## Design direction: Evening (chosen 2026-12-27)

A quiet, dark petrol screen where **the only bright colours are the people**. Each player owns a
colour and a tile with their initial, from the lobby to the last result. An answer goes up with an
empty strip under it; at the reveal every strip fills with its author's colour at once. That is the
loudest moment, and every other screen stays quieter so that it can be.

One committed look for every light condition; there is no light or dark variant.

It replaced "Face down" (plan-17), whose playing cards the owner found too much of a theme. The
three directions it was chosen from are in
[design directions](https://claude.ai/artifact/FUFDwEU73CS7yPPwv5okNU).

## Tokens

Code reads these from `apps/web/src/tokens.ts`.

| Token | Value | Notes |
|---|---|---|
| color.ground | `#11343A` | every screen |
| color.panel | `#1A454B` | a panel, a row, a dialog |
| color.control | `#285A61` | a secondary button; the hover of a panel |
| color.well | `#0C272C` | tracks and quiet fills |
| color.line / lineSoft | `#7FA9AB` / `#3D6B70` | outlines (3:1 and up) / rules inside a panel and free places, decorative |
| color.text | `#EEF6F3` | text; also the fill of the primary button and of a leading row, and the outline of the current pick |
| color.textSoft | `#B5CFCD` | secondary text (AA on ground, panel and control) |
| color.ink / inkSoft | `#0F2A2F` / `#4A6468` | text on a player's colour, on the primary button and in a field / placeholders |
| color.field | `#FFFFFF` | fields |
| color.good / bad | `#7FE0A8` / `#FFB0A3` | a right guess / a wrong guess or a dead end, always with an icon |
| color.danger | `#C93423` | the fill of a destructive confirm |
| players[12] | see `tokens.ts` | bright colours that carry dark ink. The first ones differ most |
| font | Gabarito 400 to 900 | everything |
| type (phone) | 18 body, 20 lead, 24 heading, 28 title, 38 page | one size per role; figures and tiles stand outside the scale |
| `tvType` (board) | `board.tsx` | body, lead, title and button, from `tv()`: a `clamp()` on the screen's width, or its height when the window is wide and short |
| radius.card / control | `14px` / `12px` | panels / buttons and fields. No pills |

**Players.** `playerMark` gives each player a colour by roster position, on a rounded square; from
the 13th on the colours repeat on a round tile, so the first 24 all differ. Colour is never the only
label: the name always stands beside or on it. Nothing else in the app uses these colours.

**Pieces** (`components/pieces.tsx`): `panel` (the one container: fill and outline, no shadow),
`PlayerTile`, `PlayerTag`, `RoomCode`. Names wrap to two lines, then end in "…"
(one line in a crowd). `anyWords` goes on whatever people type: long words break, and right-to-left
text reads correctly.

**Fonts** are self-hosted in `apps/web/src/fonts` (`OFL.txt`), latin and latin-ext. MUI is the
component library; `theme.ts` maps the tokens.

**Motion.** One effect: `fillIn`, a player's colour rising into place (360ms, all at the same
moment). It is off under `prefers-reduced-motion`.

**Buttons** have a fill or a border, and an icon when they sit in the board's bar or start
something. The primary is the only light one.

**Not used.** Themes and props (cards, paper, tape), poster-size type, small capitals or labels
above a heading, monospace, pills, shadows, gradients, text glyphs standing in for icons (use
`components/icons.tsx`), dashes in UI copy.

**Wording.** Plain and short. Buttons name what happens ("Send answer", "Choose a name").

## Patterns (current)

What the shipped app does today. Each cycle's approved sketch and the reasoning behind it
are in [docs/plans/design-changelog.md](docs/plans/design-changelog.md); when a new cycle
changes a pattern, update it here and log the cycle there.

### Both surfaces

- **Layout.** The phone fills the viewport: a fluid column, `max-width ~480px`, centered,
  `min-height: 100dvh`, with the primary action in thumb reach. The board fills
  the screen, its content up to 1800px wide, with `clamp()` type sized for a TV across a room: prompt
  `clamp(34px, 4.1vw, 78px)`, smaller once answers or results are the thing to read, body from 18px.
  The board's controls sit in a bar that stays on the bottom edge however long the page is, with
  the primary button always at its right end and Close room at its left, followed by the game, the
  round and any hint. Sizes and gaps on the board come from `tv()`, which follows the window's height once it
  is shorter than 16:9 (a laptop browser), so a screen that fits a TV also fits there. In a window under 520px high, or zoomed in that far, the bar scrolls with the page.
- **Contrast (WCAG AA).** Every text pair is at least 4.5:1, every outline 3:1. Tap targets are at least 44px, with one `h1` per screen.
- **No hardcoded host or cap** (the VITE_WS_URL rule). The join line comes from
  `window.location.host`; player-count copy comes from the picked game's `maxPlayers`.
- **Reconnecting.** A full-width off-white strip ("Reconnecting…") sits along the top of the board or phone, and the content dims to about 50% behind it.
  It is non-blocking: taps queue and flush on reconnect. It clears the moment the socket is
  live. The first connect keeps its own "Joining… / Opening the room…" placeholder.
- **Errors and dead ends.** A bad code, a full or closed room, or a failed host resume
  replaces the screen: a large outlined `!`, a human title ("No room 'ZZZZ'"), one
  line of reason, and a recover button ("Try another code" / "Back"). There is never an
  infinite spinner.
- **Confirm dialogs.** One shared `ConfirmDialog` guards End round, Change game, Close room
  and Leave room. Cancel is the safe default; Close room and Leave room confirm in red.
- **Phase announcements.** `Board` and `Phone` each hold one visually hidden, polite live
  region that says "Now: `<phase>`", using each game's `phaseNames`.

### Host board

- **Lobby.** "Join at `<host>/<CODE>`" over the room code, the largest thing on the
  board: as wide as its column allows for its own letters (WWWW fits, IIII stops at 300px). Beside it, "Pick a game": a panel per game (icon, name, player range, one
  line). The picked one gets a light outline and a check, and opens up with its how-to-play steps and
  its questions. Along the foot, who is in the room: up to 6 players get a panel each with a large
  tile, and the free places of that row are dashed (their height follows the window's, so the row
  stays above the bar on a laptop); past that, compact name rows, laid out for 50. In
  game and on standings, the code moves to the top-right corner beside the question, under a small
  "join at `<host>/<CODE>`" line, since latecomers join as spectators.
- **Questions.** In the picked game, "Customize questions" opens the shared `PromptSetEditor` in place
  of the how-to-play steps. Pack buttons toggle (filled with a check when added), a field adds your
  own, rows drag to reorder (list order is ask order) and each can be removed; the list scrolls in
  itself. Every press of Add answers: the new row scrolls into view, outlined; an empty field takes the
  focus; a repeated question is kept in the field with "This question is already in your list." and a full list says so there too. An opened, emptied list disables Start with a hint.
- **Who has acted.** One `ActedProgress`: "N of M `<verb>`", then an entry per seated player: their
  tile in colour and a check once they have acted, a dashed outline without colour until then
  ("thinking…", read out only in a big room). Large while people answer or vote, one compact row
  under the answers while they guess. It shows who acted, never what, and no player name appears
  anywhere else on the board before the reveal. Most Likely To has no target and no running tally,
  since the host view is the strictest.
- **Answers.** A panel per answer in 2 to 4 columns, with a dashed strip "Who wrote this?". Past 6
  answers, and past 80 characters, the type steps down, and past 8 the empty strips go, so that 12 fit a TV.
- **Results.** Guess Who keeps the question up and fills each strip with its author's colour and
  name. Most Likely To puts the winner (or every tied winner; four to eight in pairs, under one line; past that the line alone) on a block of their colour
  beside a ranked bar per player; a full bar would be every vote. No votes, no bar.
- **Standings.** One ranked table (`RoundStandings`) along the foot of the result, an entry per
  player: `#`, Player, `+N` for this round (a 0 is only read out), Total.
  Up to 4 players share one row, 5 or 6 stand in rows of three so names stay whole. A round the host
  ended shows "Round over" instead of the unfinished game view, as on the phones.
  Competition ranking (1, 1, 3); every player on the top total above 0 is on the light fill, or on
  their own colour, larger, once the set is over. The bottom bar reads `Round N of M` in play and
  `Round N of M · standings` after (`Round N` / `Round N · standings` when the set is unbounded),
  never "done". Once the question set is spent it reads `All N questions played` and offers only
  Change game and Close room, never New round.
- **Close room** sits at the left end of the bottom bar, away from the round's own buttons. It closes
  the room for everyone and returns to the landing.

### Player phone

- **Join.** `/<CODE>` or `?code=` (any case, only a code `isRoomCode` accepts) opens the
  join form with the code large under "Joining room", a "Not this room?"
  button, and focus on the name. Without a link, the code field carries
  `autoCapitalize`/`inputMode`/`autoFocus` hints. A Back control returns to the landing. Once used, the address
  is replaced with `/` (a `replaceState`, no new history entry).
- **Waiting room.** The header (wordmark and code, plus the game and your standing between rounds),
  your own tile and name, "Leave room", "You’re in. Waiting for the host to start.", "Next up: `<game>`" with its
  how-to-play, "In the room (N)" with yours marked "(you)", and a foot note
  that the seat is kept for 3 minutes if the phone is locked. Leave room confirms, sends `leave` and returns to
  the join form; it forgets the room's token and saved name only if the link was live (else
  the seat is reaped after the grace window, or a rejoin reclaims it).
- **Act.** Collect is a large white field plus *Send answer*; once sent, a large check says it
  is in. Guess Who's guess is a panel per answer, each with "Choose a name", which opens a searchable
  picker (tiles in columns for up to 8 names, compact rows past that), under the question and "Who
  wrote each answer? N of M named"; your own answer is marked and unpickable, and a placed guess
  shows the person with a "Change" button. Most Likely To's vote reuses the same picker: a tap votes at once
  (under the question: "Voted for X. Tap another name to change it.", and a light outline and check on the name); self-votes are allowed.
- **After you act.** "N of M answered/voted", the shared `ProgressBar` and a "look up at the
  big screen" line, in a polite status region. Counts only: player views do not say who.
- **Results.** Your own number beside "Round done" (a 0 stays small). Guess Who then lists each answer
  with your guess, right or wrong, over its author's strip. Most Likely To shows the counts-only
  tally, under your own large tile and "The room picked you" if you won. Who voted
  for whom is never shown.
- **Standings.** The compact `SessionStandings` "Standings" list shares the board's ranking and
  top-total rule; the lead rows are on the light fill.

## Screens

- Host: **lobby** (room code + joining players), **in-game** per phase,
  **scores**.
- Player: **join** (code + nickname), **in-game** per phase, **scores**.

**Scale constraint (E1, plan-2):** rooms hold up to **50** players. Sketch the
host lobby + scores at 50, not at 6 — roster needs a compact/paged layout, not
one large tile per player. Player-phone screens are unaffected by room size.

Each gets a sketch → approval → build. Redaction is verified in the game view,
not left to the UI.
