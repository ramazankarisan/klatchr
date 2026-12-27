import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { PlayerTile } from '../../components/pieces.js';
import { nameOf } from '../../players.js';
import { tokens } from '../../tokens.js';
import type { PublicPlayer } from '../../transport/types.js';
import { NamePicker } from '../namePicker.js';
import { PhoneProgress } from '../phoneProgress.js';
import { PhonePrompt, PlayerResults, TallyBars, gamePlayerView } from '../viewKit.js';
import { type ResultsView, type VotePlayerView, asPlayerView } from './frames.js';

function VotePhone({
  v,
  players,
  onVote,
}: {
  v: VotePlayerView;
  players: readonly PublicPlayer[];
  onVote: (target: string) => void;
}): ReactNode {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, flex: 1 }}>
      {/* The tally shows counts only, so a pick is never shown to anyone. */}
      <PhonePrompt
        text={v.prompt}
        note={
          v.yourVote === undefined
            ? 'Tap a name. Votes are secret.'
            : `Voted for ${nameOf(v.yourVote, players)}. Tap another name to change it.`
        }
      />
      <NamePicker
        candidates={v.candidates}
        players={players}
        selectedId={v.yourVote}
        onPick={onVote}
      />
      {v.yourVote !== undefined ? (
        <Box sx={{ mt: 'auto' }}>
          {/* UX-2: how far the room has got — a count, never who (the view has no ids). */}
          <PhoneProgress
            done={v.votedCount}
            total={v.total}
            verb="voted"
            next="Look up at the big screen for the results."
          />
        </Box>
      ) : null}
    </Box>
  );
}

function ResultsPhone({
  v,
  players,
  youId,
}: {
  v: ResultsView;
  players: readonly PublicPlayer[];
  youId: string;
}): ReactNode {
  const points = v.tally.find((t) => t.playerId === youId)?.points ?? 0;
  const total = v.tally.reduce((sum, t) => sum + t.points, 0);
  if (points > 0 && v.tally.every((t) => t.points <= points)) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            pt: 3,
          }}
        >
          <PlayerTile id={youId} players={players} sx={{ fontSize: 88 }} />
          <Typography variant="h2" sx={{ fontSize: tokens.type.title, lineHeight: 1.15, mt: 3 }}>
            The room picked you
          </Typography>
          <Typography sx={{ fontSize: tokens.type.heading, mt: 0.5 }}>
            {points} of {total} votes
          </Typography>
        </Box>
        <TallyBars rows={v.tally} players={players} />
      </Box>
    );
  }
  return (
    <PlayerResults value={points} unit={points === 1 ? 'vote this round' : 'votes this round'}>
      <TallyBars rows={v.tally} players={players} />
    </PlayerResults>
  );
}

export const PlayerView = gamePlayerView(asPlayerView, (v, { players, youId, onEvent }) =>
  v.phase === 'vote' ? (
    <VotePhone v={v} players={players} onVote={(target) => onEvent({ type: 'vote', target })} />
  ) : (
    <ResultsPhone v={v} players={players} youId={youId} />
  ),
);
