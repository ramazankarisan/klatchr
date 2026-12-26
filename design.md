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

## Design direction: Face down (chosen 2026-12-26)

Both games are about a secret and a reveal, so the app is a **card table**. The ground is a deep
berry table. **A card's back is a person; a card's face is something said.** An answer lands face
down when it is sent and turns up when the host shows the cards. The room code is dealt as four
cards. Nothing else is a card: lists, forms, headings and standings sit straight on the table.

One committed look for every light condition; there is no light or dark variant.

It replaced the paper / bulletin-board direction (Cycles 1 to 16), whose history is in the
changelog. The three directions it was chosen from are in
[design directions](https://claude.ai/artifact/3TukMQ9UzVm7UDBCezNEVQ).

## Tokens

Code reads these from `apps/web/src/tokens.ts`.

| Token | Value | Notes |
|---|---|---|
| color.table | `#6A1039` | the ground of every screen |
| color.onTable | `#FFFFFF` | text on the table |
| color.onTableSoft | `#F0D3DF` | secondary text on the table (AA) |
| color.tableLine | `#C08BA3` | outlines, rules and trailing bars on the table, non-text |
| color.tableDeep | `#4D0A29` | wells and hover fills on the table |
| color.card | `#FFFFFF` | a face-up card, a field, a dialog |
| color.ink | `#3D0720` | text on a card and on the action blue |
| color.inkSoft | `#75465A` | secondary text on a card (AA) |
| color.cardLine / cardWell | `#DCC6D0` / `#F7EEF2` | rules and quiet fills on a card |
| color.action | `#A9DCF2` | the primary button, the current pick, the leader. Nothing else |
| color.actionDeep | `#8CCBE6` | its hover |
| color.good / bad | `#0D6B5C` / `#B3261E` | right guess / failure and destructive, on a card only |
| backs[8] | `#C2255C #D9820B #2563C9 #7A4BC2 #0D7F6C #B8420F #4C7A1D #465A70` | card-back colours |
| font.display | Rokkitt 700 | headings, prompts, card faces, the room code |
| font.body | Hanken Grotesk 400 to 700 | everything else, labels and buttons included |
| radius.card / control | `10px` / `8px` | cards / buttons and fields. No pills |
| elevation.card | `0 4px 12px rgba(42,3,21,.45)` | the one shadow, on cards only |

**Card backs.** `playerBack` gives each player a colour and one of three patterns (diamonds, stripes,
dots) by roster position. Both step per player, so neighbours differ in both and the first 24
players all differ. A back is never the only label: the name always stands beside it.

**Fonts** are self-hosted in `apps/web/src/fonts` (`OFL.txt`), latin and latin-ext.

**Two grounds, one set of components.** Text, labels and quiet buttons inherit `currentColor`, so
the same picker works on the table and on a card. MUI is the component library; `theme.ts` maps
the tokens.

**Motion.** One effect: `turnUp`, a card turning face up (320ms, dealt 60ms apart). It is used
when the answers go up, at the reveal and on the winner. All motion is off under
`prefers-reduced-motion`.

**Not used.** Small capitals or labels above a heading, monospace, pills, tape, stamps, gradients
behind content, text glyphs standing in for icons (use `components/icons.tsx`), dashes in UI copy.

**Wording.** Plain and short. Buttons name what happens ("Send answer", "Choose who wrote it").

## Patterns (current)

What the shipped app does today. Each cycle's approved sketch and the reasoning behind it
are in [docs/plans/design-changelog.md](docs/plans/design-changelog.md); when a new cycle
changes a pattern, update it here and log the cycle there.

### Both surfaces

- **Layout.** The phone fills the viewport: a fluid column, `max-width ~480px`, centered,
  `min-height: 100dvh`, with the primary action in thumb reach. The board is
  `width: min(100%, 1800px)` with `clamp()` type, sized for a TV across a room: prompt
  `clamp(38px, 5vw, 88px)`, smaller once answers or results are the thing to read, body from 17px.
  The board's controls sit in a bar that stays on the bottom edge however long the page is, with
  the primary button always at its right end and any hint at its left.
- **Contrast (WCAG AA).** Primary buttons are ink on the action blue; secondary text is `onTableSoft`
  on the table and `inkSoft` on a card. Tap targets are at least 44px, with one `h1` per screen.
- **No hardcoded host or cap** (the VITE_WS_URL rule). The join line comes from
  `window.location.host`; player-count copy comes from the picked game's `maxPlayers`.
- **Reconnecting.** A full-width action-blue strip ("Reconnecting…") sits along the top of the board or phone, and the content dims to about 50% behind it.
  It is non-blocking: taps queue and flush on reconnect. It clears the moment the socket is
  live. The first connect keeps its own "Joining… / Opening the room…" placeholder.
- **Errors and dead ends.** A bad code, a full or closed room, or a failed host resume
  replaces the screen: a face-up card with a red `!`, a human title ("No room 'ZZZZ'"), one
  line of reason, and a recover button ("Try another code" / "Back"). There is never an
  infinite spinner.
- **Confirm dialogs.** One shared `ConfirmDialog` guards End round, Change game, Leave &
  close room and Leave room. Cancel is the safe default; Leave & close room and Leave room confirm in red.
- **Phase announcements.** `Board` and `Phone` each hold one visually hidden, polite live
  region that says "Now: `<phase>`", using each game's `phaseNames`.

### Host board

- **Lobby.** The room code as four cards, `clamp(96px, 9.8vw, 190px)`, is the largest thing on the
  board, with "Join at `<host>/<CODE>`" under it, then the picked game's three how-to-play steps, then
  who is in the room.
  Beside it, "Pick a game": one outlined option per game (name, blurb, player range), and the pick
  becomes a white card. An empty room shows three dashed places. Up to 8
  players get a whole face-down card each; past that the roster turns into small backs with names,
  laid out for 50. In game and on standings, the code moves to the top-right corner with a small
  "join at `<host>/<CODE>`" line, since latecomers join as spectators.
- **Questions.** Under the picked game, one disclosure ("Using the built-in question bank ·
  Customize") opens the shared `PromptSetEditor` on a white card. Pack buttons toggle (filled with
  a check when added), rows drag to reorder (list order is ask order) and each can be removed, a
  field adds your own. An opened, emptied list disables Start with a hint.
- **Who has acted.** One `ActedProgress`: "N of M `<verb>`", then a place per seated player: a
  face-down card once they have acted, an empty dashed place marked "thinking…" until then. It
  shows who acted, never what, and no player name appears anywhere else on the board before the
  reveal. Most Likely To has no target and no running tally, since the host view is the strictest.
- **Results.** Guess Who keeps the question up, with "Who wrote what" under it: the answer cards with each author's back and name.
  Most Likely To puts the winner (or every tied winner) on a card over a ranked bar tally, leaders
  in the action blue.
- **Standings.** One ranked table (`RoundStandings`) beside the result: `#`, Player, This round
  (`+N` or a quiet `0`), Total. Competition ranking (1, 1, 3); every player on the top total above 0 is on
  the action blue. The top bar reads `Round N of M` in play and `Round N of M · standings` after
  (`Round N` / `Round N · standings` when the set is unbounded), never "done". Once the question
  set is spent it reads `All N questions played` and offers only Change game and Leave, never New
  round.
- **Leave & close room…** is a quiet underlined control in the top-right corner. It closes
  the room for everyone and returns to the landing.

### Player phone

- **Join.** `/<CODE>` or `?code=` (any case, only a code `isRoomCode` accepts) opens the
  join form with the code dealt as cards under "Joining room", a "Not this room?"
  link, and focus on the name. Without a link, the code field carries
  `autoCapitalize`/`inputMode`/`autoFocus` hints. A Back control returns to the landing. Once used, the address
  is replaced with `/` (a `replaceState`, no new history entry).
- **Waiting room.** The header (wordmark and code, plus the game and your standing between rounds),
  your own card back and name, "Leave room", "You’re in. Waiting for the host to start.", "Next up: `<game>`" with its
  how-to-play, "In the room (N)" with yours marked "(you)", and a foot note
  that the phone can be locked for 3 minutes. Leave room confirms, sends `leave` and returns to
  the join form; it forgets the room's token and saved name only if the link was live (else
  the seat is reaped after the grace window, or a rejoin reclaims it).
- **Act.** Collect is a large white field plus *Send answer*; once sent, your card lies face down
  on the phone. Guess Who's guess is every answer on a card, each with "Choose who wrote it", which
  opens a searchable author picker (backs and names in two columns plus a search field), under the
  question and "Who wrote each card? N of M named"; your own card is marked and unpickable, and a
  placed guess can be changed. Most Likely To's vote reuses the same picker: a tap votes at once
  (under the question: "Voted for X. Tap another name to change it.", and a check on the name); self-votes are allowed.
- **After you act.** "N of M answered/voted", the shared `ProgressBar` and a "look up at the
  big screen" line, in a polite status region. Counts only: player views do not say who.
- **Results.** Your own number on a card beside "Round done". Guess Who then lists each answer with
  its author and your guess, right or wrong. Most Likely To shows the counts-only tally. Who voted
  for whom is never shown.
- **Standings.** The compact `SessionStandings` "Overall" list shares the board's ranking and
  top-total rule; the lead rows are on the action blue.

## Screens

- Host: **lobby** (room code + joining players), **in-game** per phase,
  **scores**.
- Player: **join** (code + nickname), **in-game** per phase, **scores**.

**Scale constraint (E1, plan-2):** rooms hold up to **50** players. Sketch the
host lobby + scores at 50, not at 6 — roster needs a compact/paged layout, not
one large tile per player. Player-phone screens are unaffected by room size.

Each gets a sketch → approval → build. Redaction is verified in the game view,
not left to the UI.
