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
- The round's points move from the standings into the reveal's strips, and stay in the table for
  screen readers.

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
- Docs checked: `design.md`, `docs/plans/design-changelog.md`, `docs/plans/README.md`,
  `docs/backlog.md`, `README.md` and its screenshots.
