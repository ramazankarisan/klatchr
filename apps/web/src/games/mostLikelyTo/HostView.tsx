import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { tvType } from '../../components/board.js';
import { fillIn, inColor, nameLine, nameLines } from '../../components/pieces.js';
import { nameOf } from '../../players.js';
import { tokens } from '../../tokens.js';
import type { PublicPlayer } from '../../transport/types.js';
import { ActedProgress } from '../progressChips.js';
import { BoardStack, Prompt, TallyBars, actedIds, gameHostView, seatedIds } from '../viewKit.js';
import { type ResultsView, type VoteHostView, asHostView } from './frames.js';

function VoteBoard({
  v,
  players,
}: { v: VoteHostView; players: readonly PublicPlayer[] }): ReactNode {
  return (
    <BoardStack>
      <Prompt text={v.prompt} note="Vote on your phone" />
      <ActedProgress
        ids={seatedIds(players)}
        done={actedIds(v.voted)}
        verb="voted"
        players={players}
      />
    </BoardStack>
  );
}

// Up to this many tied winners stack in one column.
const STACK_MAX = 3;

/** A winner's name, as large as its block and its length let it stay whole. */
function nameSize(name: string, size: 'alone' | 'stack' | 'pair'): string {
  if (size === 'pair') {
    return 'clamp(21px, 1.7vw, 33px)';
  }
  if (size === 'stack') {
    return name.length <= 8 ? 'clamp(30px, 3.4vw, 65px)' : 'clamp(24px, 2.4vw, 46px)';
  }
  if (name.length <= 5) {
    return 'clamp(56px, 8.4vw, 160px)';
  }
  return name.length <= 7
    ? 'clamp(48px, 5.6vw, 106px)'
    : name.length <= 11
      ? 'clamp(38px, 4vw, 76px)'
      : 'clamp(28px, 2.8vw, 54px)';
}

/** A winner: their name large on their own colour. */
function Winner({
  id,
  points,
  total,
  size,
  oneLine,
  players,
}: {
  id: string;
  points: number;
  total: number;
  /** How much room the block has: the whole height, a share of it, or half the width too. */
  size: 'alone' | 'stack' | 'pair';
  /** Many tied: a long name is cut here, and stands whole in the tally beside it. */
  oneLine: boolean;
  players: readonly PublicPlayer[];
}): ReactNode {
  const pair = size === 'pair';
  return (
    <Box
      sx={{
        ...inColor(id, players),
        ...fillIn,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: pair ? '.15em' : '.3em',
        p: pair ? 'clamp(6px, .5vw, 12px) clamp(10px, 1vw, 20px)' : 'clamp(14px, 1.7vw, 32px)',
        borderRadius: `${tokens.radius.card}px`,
        fontSize:
          size === 'alone' ? tvType.title : pair ? 'clamp(17px, 1.25vw, 24px)' : tvType.body,
        lineHeight: 1.15,
      }}
    >
      {pair ? null : <Box component="span">Most likely</Box>}
      <Box
        component="span"
        sx={{
          fontWeight: 750,
          ...(oneLine ? nameLine : nameLines),
          fontSize: nameSize(nameOf(id, players), size),
          lineHeight: 1.05,
        }}
      >
        {nameOf(id, players)}
      </Box>
      <Box component="span">
        {points} of {total} votes
      </Box>
    </Box>
  );
}

function TieLine({ count }: { count: number }): ReactNode {
  return (
    <Box component="span" sx={{ fontSize: tvType.body, fontWeight: 650 }}>
      Most likely: a tie of {count}
    </Box>
  );
}

/** The top of the vote: one block, a stack of two or three, or a wider tie in pairs under one
 * shared line, so the blocks stay short enough for a TV. */
function Winners({
  winners,
  total,
  players,
}: {
  winners: ResultsView['tally'];
  total: number;
  players: readonly PublicPlayer[];
}): ReactNode {
  const size = winners.length === 1 ? 'alone' : winners.length > STACK_MAX ? 'pair' : 'stack';
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'clamp(8px, .8vw, 14px)' }}>
      {size === 'pair' ? <TieLine count={winners.length} /> : null}
      <Box
        sx={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: `repeat(${size === 'pair' ? 2 : 1}, minmax(0, 1fr))`,
          gridAutoRows: '1fr',
          gap: 'inherit',
        }}
      >
        {winners.map((w) => (
          <Winner
            key={w.playerId}
            id={w.playerId}
            points={w.points}
            total={total}
            size={size}
            oneLine={winners.length > 6}
            players={players}
          />
        ))}
      </Box>
    </Box>
  );
}

function ResultsBoard({
  v,
  players,
}: { v: ResultsView; players: readonly PublicPlayer[] }): ReactNode {
  // F5: a tie has co-winners, so show everyone at the top count, not just the
  // first in roster order.
  const max = Math.max(0, ...v.tally.map((t) => t.points));
  const total = v.tally.reduce((sum, t) => sum + t.points, 0);
  const winners = max > 0 ? v.tally.filter((t) => t.points === max) : [];
  // Past this many the blocks would only repeat the bars, so one line says it.
  const crowd = winners.length > 8;
  return (
    <BoardStack>
      <Prompt text={v.prompt} compact />
      {crowd ? <TieLine count={winners.length} /> : null}
      <Box
        sx={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            md: winners.length > 0 && !crowd ? 'minmax(0, 3fr) minmax(0, 7fr)' : 'minmax(0, 1fr)',
          },
          gap: 'clamp(18px, 2.4vw, 46px)',
        }}
      >
        {winners.length > 0 && !crowd ? (
          <Winners winners={winners} total={total} players={players} />
        ) : null}
        <TallyBars rows={v.tally} players={players} board />
      </Box>
    </BoardStack>
  );
}

export const HostView = gameHostView(asHostView, (v, players) =>
  v.phase === 'vote' ? (
    <VoteBoard v={v} players={players} />
  ) : (
    <ResultsBoard v={v} players={players} />
  ),
);
