/**
 * Design tokens: the single source in code for design.md's "Evening" direction. A quiet, dark
 * petrol screen where the only bright colours are the players. The MUI theme (theme.ts) maps
 * these onto palette/typography; the pieces (components/pieces.tsx) read them directly via `sx`.
 */
export const tokens = {
  color: {
    ground: '#11343A', // every screen
    panel: '#1A454B', // a card, a row, a dialog
    control: '#285A61', // a secondary button; the hover of a panel
    well: '#0C272C', // tracks and quiet fills
    line: '#7FA9AB', // outlines (non-text, ≥3:1 on ground and panel)
    lineSoft: '#3D6B70', // rules inside a panel, decorative only
    text: '#EEF6F3', // text, and the fill of the primary button and the current pick
    textSoft: '#B5CFCD', // secondary text (AA on ground, panel and control)
    ink: '#0F2A2F', // text on a player's colour, on the primary button and in a field
    inkSoft: '#4A6468', // placeholder text in a field
    field: '#FFFFFF',
    good: '#7FE0A8', // a right guess
    bad: '#FFB0A3', // a wrong guess, a dead end
    danger: '#C93423', // the fill of a destructive confirm
  },
  /** Player colours, all dark-ink on bright. The first ones differ most, for small rooms. */
  players: [
    '#FF6B57',
    '#5DA9FF',
    '#F4C84A',
    '#58C27D',
    '#F48AC4',
    '#4FD0D8',
    '#FF9D4D',
    '#B49BFF',
    '#B6D84C',
    '#E8A0A0',
    '#C9D6DD',
    '#D9AB6B',
  ],
  font: 'Gabarito, system-ui, -apple-system, "Segoe UI", sans-serif',
  /** The phone's text sizes, one per role. The TV's (`tvType`, board.tsx) scale with its screen. */
  type: {
    body: 18, // sentences, labels, small buttons
    lead: 20, // buttons, fields, rows of names
    heading: 24, // an answer, a section's title
    title: 28, // the question, a state
    page: 38, // the join form's title
  },
  radius: { card: 14, control: 12 },
} as const;

/** A player's own mark: a colour, and a square or (past the first 12) a round tile. */
interface Mark {
  color: string;
  round: boolean;
}

/** A stable mark per player, by roster position, else hashed from id. The first 24 differ. */
export function playerMark(id: string, roster: readonly { id: string }[]): Mark {
  const pos = roster.findIndex((p) => p.id === id);
  const idx = pos >= 0 ? pos : hash(id);
  const n = tokens.players.length;
  return {
    color: tokens.players[idx % n] ?? tokens.players[0],
    round: Math.floor(idx / n) % 2 === 1,
  };
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i += 1) {
    h = (h + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}
