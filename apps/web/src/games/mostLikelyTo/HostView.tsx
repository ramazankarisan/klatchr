import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { tvType } from '../../components/board.js';
import { CardBack, face, turnUp } from '../../components/cards.js';
import { nameOf } from '../../players.js';
import { playerBack, tokens } from '../../tokens.js';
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

/** The winner, turned face up: their name large on a card, with their own back beside it. */
function WinnerCard({
  id,
  points,
  players,
}: { id: string; points: number; players: readonly PublicPlayer[] }): ReactNode {
  return (
    <Box
      sx={{
        ...face,
        ...turnUp(0),
        display: 'flex',
        alignItems: 'center',
        gap: 'clamp(16px, 1.8vw, 34px)',
        p: 'clamp(16px, 1.7vw, 32px)',
        pr: 'clamp(24px, 3vw, 56px)',
      }}
    >
      <CardBack
        back={playerBack(id, players)}
        sx={{
          fontSize: 'clamp(15px, 1.5vw, 28px)',
          boxShadow: `0 0 0 1px ${tokens.color.cardLine}`,
        }}
      />
      <Box sx={{ minWidth: 0 }}>
        <Box
          sx={{
            fontFamily: tokens.font.display,
            fontWeight: 700,
            fontSize: 'clamp(40px, 4.6vw, 84px)',
            lineHeight: 1,
            overflowWrap: 'anywhere',
          }}
        >
          {nameOf(id, players)}
        </Box>
        <Box sx={{ display: 'flex', gap: '.6em', fontSize: tvType.lead, mt: 1 }}>
          <Box component="span" sx={{ fontWeight: 700 }}>
            Most likely
          </Box>
          <Box component="span" sx={{ color: tokens.color.inkSoft }}>
            {points} {points === 1 ? 'vote' : 'votes'}
          </Box>
        </Box>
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
  const winners = max > 0 ? v.tally.filter((t) => t.points === max) : [];
  return (
    <BoardStack>
      <Prompt text={v.prompt} compact />
      {winners.length > 0 ? (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(14px, 1.5vw, 28px)' }}>
          {winners.map((w) => (
            <WinnerCard key={w.playerId} id={w.playerId} points={w.points} players={players} />
          ))}
        </Box>
      ) : null}
      <TallyBars rows={v.tally} players={players} board />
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
