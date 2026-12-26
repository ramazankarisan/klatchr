import type { Score } from '@klatchr/core';
import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { tokens } from '../tokens.js';
import type { PublicPlayer } from '../transport/types.js';
import { tvType } from './board.js';
import { PlayerTag } from './cards.js';

/**
 * The one ranking rule for every standings view, board and phone alike: competition ranking
 * over rows already sorted best-first (equal points share a rank — 1, 1, 3), and every row at
 * the top total leads, so a tie highlights all its leaders (and nobody leads on 0).
 */
function ranked<T>(
  rows: readonly T[],
  points: (row: T) => number,
): { row: T; rank: number; lead: boolean }[] {
  const top = Math.max(0, ...rows.map(points));
  return rows.map((row) => ({
    row,
    rank: 1 + rows.filter((other) => points(other) > points(row)).length,
    lead: top > 0 && points(row) === top,
  }));
}

/** A leading row, on the phone and the board alike. */
const leader = { backgroundColor: tokens.color.action, color: tokens.color.ink } as const;

/**
 * Cumulative session standings (S6): a ranked list of `sessionScores`, the
 * leaders in the action blue. Non-secret (past revealed rounds only), so it shows on the board's
 * round result and its final game-over screen.
 */
export function SessionStandings({
  scores,
  players,
  title = 'Standings so far',
}: {
  scores: readonly Score[];
  players: readonly PublicPlayer[];
  title?: string;
}): ReactNode {
  // Only rank players still in the room (B6): a left player's tally is pruned
  // server-side, but guard the render too so a ghost id never shows as a "(left)" row.
  const rows = ranked(
    scores
      .filter((s) => players.some((p) => p.id === s.playerId))
      .sort((a, b) => b.points - a.points),
    (s) => s.points,
  );
  return (
    <Box>
      <Typography variant="h3" component="h2" sx={{ fontSize: 24, mb: 1 }}>
        {title}
      </Typography>
      <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', fontSize: 18 }}>
        {rows.map(({ row: s, rank, lead }) => (
          <Box
            component="li"
            key={s.playerId}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              p: '10px 12px',
              borderTop: `1px solid ${tokens.color.tableLine}`,
              ...(lead ? leader : {}),
            }}
          >
            <Box component="span" sx={{ minWidth: 20, fontVariantNumeric: 'tabular-nums' }}>
              {rank}
            </Box>
            <PlayerTag id={s.playerId} players={players} />
            <Box
              component="span"
              sx={{ ml: 'auto', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
            >
              {s.points}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

interface StandingRow {
  playerId: string;
  round: number;
  total: number;
}

/** One row per player still in the room: this round's points and the running total, ranked
 * by total (then this round). A left player's tally never shows (B6). */
function standingRows(
  round: readonly Score[] | null,
  session: readonly Score[],
  players: readonly PublicPlayer[],
): StandingRow[] {
  const pointsOf = (scores: readonly Score[] | null, id: string): number =>
    scores?.find((s) => s.playerId === id)?.points ?? 0;
  const ids = new Set([...session, ...(round ?? [])].map((s) => s.playerId));
  return players
    .filter((p) => ids.has(p.id))
    .map((p) => ({ playerId: p.id, round: pointsOf(round, p.id), total: pointsOf(session, p.id) }))
    .sort((a, b) => b.total - a.total || b.round - a.round);
}

// Past this many rows the table tightens, so a full room still fits a TV.
const ROOMY_MAX = 10;

const cell = {
  verticalAlign: 'middle',
  py: 'clamp(8px, .8vw, 15px)',
  px: 'clamp(8px, .8vw, 16px)',
} as const;
const head = {
  ...cell,
  fontWeight: 400,
  fontSize: 'clamp(18px, 1.2vw, 22px)',
  textAlign: 'left',
  verticalAlign: 'bottom',
  color: tokens.color.onTableSoft,
} as const;
const num = { ...cell, textAlign: 'right', fontVariantNumeric: 'tabular-nums' } as const;

/**
 * The board's one ranked standings table at the end of a round (UX-1): rank, player,
 * "This round" (+N, or a quiet 0) and "Total", the leader row highlighted. Replaces
 * the round tally + cumulative list that used to stack. Public by nature — it shows only
 * on the SCORES screen, after the round's reveal, so mid-round scores never spoil it.
 */
export function RoundStandings({
  round,
  session,
  players,
  title,
}: {
  round: readonly Score[] | null;
  session: readonly Score[];
  players: readonly PublicPlayer[];
  title: string;
}): ReactNode {
  const rows = ranked(standingRows(round, session, players), (r) => r.total);
  if (rows.length === 0) {
    return null;
  }
  return (
    <Box>
      <Typography
        variant="h2"
        component="h2"
        sx={{ fontSize: tvType.title, lineHeight: 1, mb: 'clamp(8px, .8vw, 16px)' }}
      >
        {title}
      </Typography>
      <Box
        component="table"
        aria-label={title}
        sx={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: 'clamp(18px, 1.55vw, 30px)',
          ...(rows.length > ROOMY_MAX
            ? { fontSize: 'clamp(17px, 1.2vw, 24px)', '& td': { py: '3px' } }
            : {}),
        }}
      >
        <thead>
          <tr>
            <Box component="th" scope="col" sx={{ ...head, width: '1%' }}>
              #
            </Box>
            <Box component="th" scope="col" sx={head}>
              Player
            </Box>
            <Box component="th" scope="col" sx={{ ...head, textAlign: 'right' }}>
              This round
            </Box>
            <Box component="th" scope="col" sx={{ ...head, textAlign: 'right' }}>
              Total
            </Box>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ row: r, rank, lead }) => (
            <Box
              component="tr"
              key={r.playerId}
              aria-current={lead ? 'true' : undefined}
              sx={{
                borderTop: `1px solid ${tokens.color.tableLine}`,
                ...(lead ? leader : {}),
              }}
            >
              <Box component="td" sx={cell}>
                {rank}
              </Box>
              <Box component="td" sx={cell}>
                <PlayerTag id={r.playerId} players={players} />
              </Box>
              <Box
                component="td"
                sx={{ ...num, ...(r.round > 0 || lead ? {} : { color: tokens.color.onTableSoft }) }}
              >
                {r.round > 0 ? `+${r.round}` : '0'}
              </Box>
              <Box component="td" sx={{ ...num, fontWeight: 700 }}>
                {r.total}
              </Box>
            </Box>
          ))}
        </tbody>
      </Box>
    </Box>
  );
}
