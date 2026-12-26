/**
 * Design tokens: the single source in code for design.md's "Face down" direction. A deep berry
 * table with white playing cards on it. The MUI theme (theme.ts) maps these onto
 * palette/typography; the card pieces (components/cards.tsx) read them directly via `sx`.
 */
export const tokens = {
  color: {
    table: '#6A1039', // the ground of every screen
    onTable: '#FFFFFF',
    onTableSoft: '#F0D3DF', // secondary text on the table (AA)
    tableLine: '#C08BA3', // outlines and rules on the table (non-text, ≥3:1)
    tableDeep: '#4D0A29', // wells and tracks on the table
    card: '#FFFFFF',
    ink: '#3D0720', // text on a card, and on the action blue
    inkSoft: '#75465A', // secondary text on a card (AA)
    cardLine: '#DCC6D0', // outlines and rules on a card
    cardWell: '#F7EEF2', // a quiet fill on a card
    action: '#A9DCF2', // the primary button, the current pick, the leader. Nothing else.
    actionDeep: '#8CCBE6', // its hover
    good: '#0D6B5C', // a right guess, on a card only
    bad: '#B3261E', // failure and destructive actions, on a card only
  },
  /** Card-back colours. With the three patterns they make 24 different backs. */
  backs: ['#C2255C', '#D9820B', '#2563C9', '#7A4BC2', '#0D7F6C', '#B8420F', '#4C7A1D', '#465A70'],
  font: {
    display: '"Rokkitt", Rockwell, Georgia, serif',
    body: '"Hanken Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif',
  },
  radius: { card: 10, control: 8 },
  elevation: { card: '0 4px 12px rgba(42,3,21,.45)' },
} as const;

/** A player's own card back: a colour and one of three patterns. */
export interface Back {
  color: string;
  pattern: number;
}

const PATTERNS = 3;

/** A stable card back per player, by roster position, else hashed from id. Colour and
 * pattern both step per player, so neighbours differ in both and the first 24 backs are unique. */
export function playerBack(id: string, roster: readonly { id: string }[]): Back {
  const pos = roster.findIndex((p) => p.id === id);
  const idx = pos >= 0 ? pos : hash(id);
  const n = tokens.backs.length;
  return {
    color: tokens.backs[idx % n] ?? tokens.backs[0],
    pattern: idx % PATTERNS,
  };
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i += 1) {
    h = (h + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}
