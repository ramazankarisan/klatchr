# plan-18: visual redesign, "Evening"

**Status:** direction E approved (owner, 2026-12-27, from the second of two sets of three).

## Goal

Replace "Face down" (plan-17), which the owner was not happy with. UI only: no change to rules,
flows, messages, roles or what any view receives.

## Research

- The first set (a 1970s quiz show, a colour per player on white, stretched type) was rejected as "too
  retro or gimmicky": no themes, no poster type; a modern app that is still colourful.
- What both games share is people and a reveal, so colour is spent on people only and the reveal is
  where it arrives.
- The board is read from 2 to 6 metres, often in a bright room: off-white on dark petrol, outlines at
  3:1 and up.
- `PRODUCT.md` records the users, the setting and the principles the design is judged against.

## Decisions

- **No new deps.** Gabarito is self-hosted (OFL) and replaces both earlier families.
- **View-only** holds. The guess board's strips carry no name, and tiles appear only in "Who has
  acted" until the reveal. The board does not say how many guessed an answer: no view has it.
- Twelve colours times two tile shapes give 24 distinct players.
- The round's points stay in the standings as `+N`, so that someone who skipped sees theirs too.

## Implementation

1. `tokens.ts`, `theme.ts`, `fonts/`, `components/icons.tsx`; `components/cards.tsx` becomes
   `components/pieces.tsx`.
2. Host board, lobby, progress, results, standings, dialogs, question editor.
3. Phone: landing, join, waiting room, answer, guess, vote, results.
4. Tests follow the new wording; redaction assertions stay.

## Log

- Built as planned. Checked at 6, 12 and 23 players (20 seated, 3 waiting) with 20-character names
  and 130-character answers, at 1440x900, 1920x1080, 1024x700 and phone widths.
- Impeccable critique of the build: 30/40. Fixed: waiting screens that were louder than the reveal,
  full rooms that ran past the TV, names broken mid-word in the standings, a giant 0 for losing
  players, phones without the author strip, the question editor pushing the players off the screen,
  bare text buttons, empty bars for no votes, a flat last standings.
- Known limit: 12 answers with several past 80 characters can still scroll a little on a 1080p TV; the
  controls stay in reach.
- Not taken: hiding the name search in small rooms (removes a control).
- Independent review of the PR, fixed before merge: a tie of four or more, the last row of the vote board
  with 13 to 15 players, a skipper's round points.
- Impeccable's own guides, run one by one after the build: `layout` (lobby players hidden under the bar on
  a 768px laptop, larger room code), `typeset` (about 20 phone text sizes became 5 roles), `colorize`
  (no change), `distill` (the tie named once, a repeated sentence in the question editor), `clarify`
  ("#2 of 6 · 0 pts" is "Place 2 of 6 · 0 points", "Overall" is "Standings", the seat and Done hints),
  `onboard` (the empty lobby and the empty question list say what to do), `adapt` (tablets, 320px
  phones, zoom and short windows), `harden` (emoji, right-to-left, long words), `polish`, `document`.
- Critique repeated: 28/40, fixed (crowded standings, the hole in the lobby, faint results and disabled
  buttons, samples that looked like buttons, overflow with 12 or more), then 31/40 with nothing blocking.
- Docs checked: `design.md`, `docs/plans/design-changelog.md`, `docs/plans/README.md`,
  `docs/backlog.md`, `README.md` and its screenshots.
- After the release, on the owner's laptop (1288x711): a wide room code (SWSM) ran under the game cards,
  and a question added after a pack landed behind the bottom bar, so Add looked broken. The checks before
  had used whatever code came up and mostly full 16:9 screens. Every screen, button and dialog was then
  walked with WWWW codes, 20-character names and ten window sizes; `e2e/layout.spec.ts` keeps the code
  and Add covered. Also fixed: the corner code over the cards on Change game, players cut off in short
  windows, long names and words spilling on the phone, an empty name search with no message, names
  cut to a letter or two in the final standings, a round the host ended still saying "thinking…", and no
  visible reason when the question list is full.
- Docs checked: `design.md`. A phone that reloads still returns to the start page and rejoins by code
  and name, as before.
