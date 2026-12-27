import type { Score } from '@klatchr/core';
import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { playerMark, tokens } from '../tokens.js';
import type { PublicPlayer } from '../transport/types.js';
import { tv, tvType } from './board.js';
import { PlayerTag, inColor, panel } from './pieces.js';
import { srOnly } from './surface.js';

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

/** A leading row, on the phone and the board alike: the one light row among dark ones. */
const leader = {
  backgroundColor: tokens.color.text,
  borderColor: tokens.color.text,
  color: tokens.color.ink,
} as const;

/**
 * Cumulative session standings (S6): a ranked list of `sessionScores`, the
 * leaders on the light fill. Non-secret (past revealed rounds only), so it shows on the board's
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
      <Typography variant="h3" component="h2" sx={{ fontSize: tokens.type.heading, mb: 1.25 }}>
        {title}
      </Typography>
      <Box
        component="ol"
        sx={{
          m: 0,
          p: 0,
          listStyle: 'none',
          fontSize: tokens.type.lead,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
        }}
      >
        {rows.map(({ row: s, rank, lead }) => (
          <Box
            component="li"
            key={s.playerId}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              ...panel,
              p: '9px 14px',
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

// Past this many players the entries tighten, so a full room still fits a TV.
const ROOMY_MAX = 6;
// Past this many, the entries go seven to a row.
const CROWD_MIN = 12;

/**
 * The board's one ranked standings table at the end of a round (UX-1): rank, player,
 * "This round" (+N, or a quiet 0) and "Total", the leaders on the light fill. It runs along the
 * foot of the result as one entry per player: rank, name, "+N", total. The headings and a 0 are
 * read out, not drawn. Public by nature: it shows only on the
 * SCORES screen, after the round's reveal, so mid-round scores never spoil it.
 */
export function RoundStandings({
  round,
  session,
  players,
  title,
  final = false,
}: {
  round: readonly Score[] | null;
  session: readonly Score[];
  players: readonly PublicPlayer[];
  title: string;
  /** The last round of the set: larger, with the leaders in their own colour. */
  final?: boolean;
}): ReactNode {
  const rows = ranked(standingRows(round, session, players), (r) => r.total);
  if (rows.length === 0) {
    return null;
  }
  const roomy = rows.length <= ROOMY_MAX;
  const crowd = rows.length > CROWD_MIN;
  // Five or six stand in two rows of three: side by side, their names would be cut.
  const perRow = rows.length <= 4 ? Math.max(rows.length, 3) : roomy ? 3 : crowd ? 7 : 6;
  const size = crowd
    ? tv(16, 1.15, 22)
    : final && rows.length <= 4
      ? tv(20, 2, 38)
      : tv(17, 1.4, 27);
  return (
    <Box>
      <Typography
        variant="h2"
        component="h2"
        sx={{ fontSize: tvType.body, lineHeight: 1.2, mb: tv(8, 0.7, 14) }}
      >
        {title}
      </Typography>
      <Box
        component="table"
        aria-label={title}
        sx={{
          display: 'block',
          fontSize: size,
        }}
      >
        <Box component="thead" sx={srOnly}>
          <Box component="tr">
            {['#', 'Player', 'This round', 'Total'].map((label) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </Box>
        </Box>
        <Box
          component="tbody"
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'minmax(0, 1fr)',
              sm: 'repeat(2, minmax(0, 1fr))',
              md: `repeat(${perRow}, minmax(0, 1fr))`,
            },
            gap: rows.length <= 4 ? 'clamp(10px, 1vw, 18px)' : 'clamp(6px, .55vw, 10px)',
          }}
        >
          {rows.map(({ row: r, rank, lead }) => (
            <Box
              component="tr"
              key={r.playerId}
              aria-current={lead ? 'true' : undefined}
              sx={{
                ...panel,
                display: 'flex',
                alignItems: 'center',
                gap: '.5em',
                px: '.55em',
                py: rows.length <= 4 ? '.55em' : '.22em',
                fontVariantNumeric: 'tabular-nums',
                '& td': { p: 0 },
                ...(lead ? leader : {}),
                ...(lead && final
                  ? {
                      ...inColor(r.playerId, players),
                      borderColor: playerMark(r.playerId, players).color,
                    }
                  : {}),
              }}
            >
              <td>{rank}</td>
              <Box component="td" sx={{ flex: 1, minWidth: 0 }}>
                <PlayerTag id={r.playerId} players={players} oneLine={rows.length > 4} />
              </Box>
              <Box
                component="td"
                sx={
                  r.round > 0
                    ? {
                        color: lead
                          ? final
                            ? 'inherit'
                            : tokens.color.inkSoft
                          : tokens.color.textSoft,
                      }
                    : srOnly
                }
              >
                {r.round > 0 ? `+${r.round}` : '0'}
              </Box>
              <Box
                component="td"
                sx={{
                  fontWeight: 750,
                  fontSize: '1.15em',
                }}
              >
                {r.total}
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
