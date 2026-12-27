import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { tvType } from '../../components/board.js';
import { fillIn, inColor } from '../../components/pieces.js';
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

/** A lone winner's name, as large as its length lets it stay whole. */
function soloSize(name: string): string {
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
  alone,
  players,
}: {
  id: string;
  points: number;
  total: number;
  /** Not a tie: the block has the whole height, so the name can be larger. */
  alone: boolean;
  players: readonly PublicPlayer[];
}): ReactNode {
  return (
    <Box
      sx={{
        ...inColor(id, players),
        ...fillIn,
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: '.3em',
        p: 'clamp(14px, 1.7vw, 32px)',
        borderRadius: `${tokens.radius.card}px`,
        fontSize: alone ? tvType.title : tvType.body,
        lineHeight: 1.15,
      }}
    >
      <Box component="span">Most likely</Box>
      <Box
        component="span"
        sx={{
          fontWeight: 750,
          fontSize: alone ? soloSize(nameOf(id, players)) : 'clamp(30px, 3.4vw, 65px)',
          lineHeight: 1,
          overflowWrap: 'anywhere',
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

function ResultsBoard({
  v,
  players,
}: { v: ResultsView; players: readonly PublicPlayer[] }): ReactNode {
  // F5: a tie has co-winners, so show everyone at the top count, not just the
  // first in roster order.
  const max = Math.max(0, ...v.tally.map((t) => t.points));
  const total = v.tally.reduce((sum, t) => sum + t.points, 0);
  const winners = max > 0 ? v.tally.filter((t) => t.points === max) : [];
  return (
    <BoardStack>
      <Prompt text={v.prompt} compact />
      <Box
        sx={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            md: winners.length > 0 ? 'minmax(0, 3fr) minmax(0, 7fr)' : 'minmax(0, 1fr)',
          },
          gap: 'clamp(18px, 2.4vw, 46px)',
        }}
      >
        {winners.length > 0 ? (
          <Box
            sx={{
              display: 'flex',
              // Two or three winners stack; a wider tie wraps into pairs.
              ...(winners.length > 3
                ? { flexWrap: 'wrap', '& > *': { flexBasis: '40%' } }
                : { flexDirection: 'column' }),
              gap: 'clamp(8px, .8vw, 14px)',
            }}
          >
            {winners.map((w) => (
              <Winner
                key={w.playerId}
                id={w.playerId}
                points={w.points}
                total={total}
                alone={winners.length === 1}
                players={players}
              />
            ))}
          </Box>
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
