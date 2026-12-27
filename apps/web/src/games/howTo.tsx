import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { tvType } from '../components/board.js';
import { srOnly } from '../components/surface.js';
import { tokens } from '../tokens.js';
import type { GameOption } from './registry.js';

/** The TV lobby's how-to-play (UX-2): the three steps inside the picked game, large enough
 * to read from the couch while people join. */
export function BoardHowTo({ game }: { game: GameOption }): ReactNode {
  return (
    <Box
      component="section"
      aria-label={`How to play ${game.name}`}
      sx={{ fontSize: tvType.body, lineHeight: 1.3 }}
    >
      <Typography variant="h4" component="h2" sx={srOnly}>
        How to play {game.name}
      </Typography>
      <Box component="ol" sx={{ m: 0, pl: '1.25em', display: 'grid', gap: '.3em' }}>
        {game.howTo.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </Box>
    </Box>
  );
}

/** The phone waiting room's next game (UX-2): its name and its three steps. */
export function PhoneHowTo({ game }: { game: GameOption }): ReactNode {
  return (
    <Box component="section" aria-label={`How to play ${game.name}`}>
      <Typography variant="h3" component="h3" sx={{ fontSize: tokens.type.heading }}>
        Next up: {game.name}
      </Typography>
      <Box
        component="ol"
        sx={{
          m: 0,
          mt: 1,
          pl: 2.75,
          display: 'flex',
          flexDirection: 'column',
          gap: 0.75,
          fontSize: tokens.type.body,
          lineHeight: 1.35,
        }}
      >
        {game.howTo.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </Box>
    </Box>
  );
}
