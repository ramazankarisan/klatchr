import { Box, Button, Typography } from '@mui/material';
import { type ReactNode, useState } from 'react';
import { ConfirmDialog } from '../components/confirmDialog.js';
import { Icon } from '../components/icons.js';
import { PlayerTag, PlayerTile } from '../components/pieces.js';
import { PhoneHowTo } from '../games/howTo.js';
import type { GameOption } from '../games/registry.js';
import { tokens } from '../tokens.js';
import type { PublicPlayer } from '../transport/types.js';

/**
 * The phone waiting room (UX-2): who you are and a way out, what's up next and how it
 * plays, who's in the room, and a note that the phone can sleep. Leaving confirms first,
 * then the caller sends `leave` and goes back to the join form.
 */
export function PhoneLobby({
  code,
  youId,
  players,
  game,
  onLeave,
}: {
  code: string;
  youId: string;
  players: readonly PublicPlayer[];
  game: GameOption | undefined;
  onLeave: () => void;
}): ReactNode {
  const [confirming, setConfirming] = useState(false);
  const me = players.find((p) => p.id === youId);
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          // A name that needs the width puts the button under it.
          flexWrap: 'wrap',
          gap: 1.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
          <PlayerTile id={youId} players={players} sx={{ fontSize: 34 }} />
          <Typography
            variant="h3"
            component="p"
            sx={{ fontSize: tokens.type.title, lineHeight: 1.1, overflowWrap: 'anywhere' }}
          >
            {me?.nickname ?? 'You'}
          </Typography>
        </Box>
        <Button
          variant="outlined"
          color="inherit"
          onClick={() => setConfirming(true)}
          startIcon={<Icon name="leave" />}
          sx={{ flex: '0 0 auto', px: 1.75, fontSize: tokens.type.body }}
        >
          Leave room
        </Button>
      </Box>
      <Typography variant="h2" sx={{ fontSize: tokens.type.title, lineHeight: 1.15 }}>
        You’re in. Waiting for the host to start.
      </Typography>
      {game !== undefined && game.howTo.length > 0 ? (
        <PhoneHowTo game={game} />
      ) : (
        <Typography sx={{ fontSize: tokens.type.body, color: tokens.color.textSoft }}>
          The host is picking a game.
        </Typography>
      )}
      <Box
        component="section"
        aria-label="In the room"
        sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}
      >
        <Typography variant="h3" sx={{ fontSize: tokens.type.heading }}>
          In the room ({players.length})
        </Typography>
        <Box
          component="ul"
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '12px 16px',
            m: 0,
            p: 0,
            listStyle: 'none',
            fontSize: tokens.type.body,
          }}
        >
          {players.map((p) => (
            <li key={p.id}>
              <PlayerTag id={p.id} players={players} suffix={p.id === youId ? ' (you)' : ''} />
            </li>
          ))}
        </Box>
      </Box>
      <Typography sx={{ mt: 'auto', fontSize: tokens.type.body, color: tokens.color.textSoft }}>
        Keep this page open. If you lock your phone, your seat is kept for 3 minutes.
      </Typography>
      <ConfirmDialog
        open={confirming}
        title="Leave the room?"
        body={`You’ll give up your seat in room ${code}. You can join again with the code.`}
        confirmLabel="Leave room"
        danger
        onConfirm={() => {
          setConfirming(false);
          onLeave();
        }}
        onCancel={() => setConfirming(false)}
      />
    </Box>
  );
}
