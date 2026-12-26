# plan-17: visual redesign, "Face down"

**Status:** direction C approved (owner, 2026-12-26, from three sketched directions).

## Goal

Klatchr looks designed for its own games. UI only: no change to rules, flows, messages, roles or
what any view receives.

## Research

- The old look (cream paper, rust accent, mono small capitals, identical rounded cards) is the most
  common generated palette and layout, and its props (tape, stamps) carried no meaning.
- What the games share is a secret and a reveal, which is what a face-down card is.
- Rooms run from 3 to 50 people, so the roster and progress need two densities, and 8 colours repeat
  past 8 players.

## Decisions

- **No new deps.** Fonts are self-hosted woff2 files (OFL); icons are a small SVG set.
- **View-only** holds. The answered state shows a card back with a name, inside the "Who has acted"
  region, and answer cards carry no back until the reveal.
- **Colour roles.** Backs mean people, blue means act / picked / leading, red means failure.
- Eight colours times three patterns give 24 distinct backs.

## Implementation

1. `tokens.ts`, `theme.ts`, `fonts/`, `components/cards.tsx`, `components/icons.tsx`;
   `components/paper.tsx` becomes `components/surface.tsx`.
2. Host board, lobby, progress, results, standings, dialogs, question editor.
3. Phone: landing, join, waiting room, answer, guess, vote, results.
4. Tests follow the new wording and the board's places; redaction assertions stay.

## Log

- Built as planned. Checked at 6 players and at 23 (20 seated, 3 waiting) with 20-character names.
- Fixed on the way: the visually hidden headings used `width: 1`, which `sx` reads as 100%.
- Impeccable critique of the finished build: 29/40, three P1 findings. Fixed: the board's controls
  could fall below the fold (now a bar on the bottom edge), the question vanished at the reveal, a
  full room's results ran to two screens; also answer size, vote confirmation, disabled buttons,
  card backs that all shared a pattern, and "End game", which ends a round, is now "End round".
- Not taken: hiding the name search for small rooms (removes a control) and a QR code, separate host
  controls and marking who will wait before the start (new behaviour).
- Docs checked: `design.md`, `docs/plans/design-changelog.md`, `docs/plans/README.md`,
  `docs/backlog.md`, `README.md` and its screenshots.
