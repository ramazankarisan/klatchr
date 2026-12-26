import { Button, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { tvType } from '../components/board.js';
import { tokens } from '../tokens.js';

const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

/** The round label's words (S6, F4, UX-1): `Round N of M` while it plays and
 * `Round N of M · standings` on the standings screen — which End round can also reach
 * mid-round, so it never claims the round finished (`Round N` / `Round N · standings` when
 * unbounded) — and `All N questions played` once the set is spent (the game-over screen). */
function roundText(round: number, total: number, over: boolean, exhausted: boolean): string {
  if (exhausted) {
    return `All ${plural(round, 'question', 'questions')} played`;
  }
  const of = total > 0 ? `Round ${round} of ${total}` : `Round ${round}`;
  return over ? `${of} · standings` : of;
}

/** The round counter in the board's top bar. */
export function RoundLabel({
  round,
  total,
  over,
  exhausted,
}: { round: number; total: number; over: boolean; exhausted: boolean }): ReactNode {
  return (
    <Typography
      component="span"
      sx={{ fontSize: tvType.lead, color: tokens.color.onTableSoft, whiteSpace: 'nowrap' }}
    >
      {roundText(round, total, over, exhausted)}
    </Typography>
  );
}

/** "Leave & close room…" (F6) as a quiet corner control (UX-1) — out of the primary row,
 * so nobody hits it reaching for the next step. Still guarded by its confirm dialog (F7). */
export function LeaveControl({ onLeave }: { onLeave: () => void }): ReactNode {
  return (
    <Button
      variant="text"
      color="inherit"
      onClick={onLeave}
      sx={{
        px: 0,
        fontSize: 'clamp(16px, 1.1vw, 20px)',
        fontWeight: 600,
        color: tokens.color.onTableSoft,
        textDecoration: 'underline',
        textUnderlineOffset: '.25em',
        whiteSpace: 'nowrap',
        '&:hover': { textDecoration: 'underline', color: tokens.color.onTable },
      }}
    >
      Leave &amp; close room…
    </Button>
  );
}

/** Where players go to join — this host's own origin (the VITE_WS_URL rule: never a
 * baked host). */
export function joinHost(): string {
  return typeof window === 'undefined' ? '' : window.location.host;
}
