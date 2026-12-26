import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { tvType } from '../components/board.js';
import { tokens } from '../tokens.js';
import type { GameOption } from './registry.js';

/** The TV lobby's how-to-play (UX-2): the three steps side by side on the table, large enough
 * to read from the couch while people join. */
export function BoardHowTo({ game }: { game: GameOption }): ReactNode {
  return (
    <Box component="section" aria-label={`How to play ${game.name}`}>
      <Typography variant="h3" component="h2" sx={{ fontSize: tvType.lead, mb: 1 }}>
        How to play {game.name}
      </Typography>
      <Box
        component="ol"
        sx={{
          m: 0,
          p: 0,
          listStyle: 'none',
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(3, minmax(0, 1fr))' },
          gap: 'clamp(12px, 2vw, 36px)',
          fontSize: tvType.body,
          lineHeight: 1.35,
          color: tokens.color.onTableSoft,
        }}
      >
        {game.howTo.map((step, i) => (
          <li key={step}>
            {i + 1}. {step}
          </li>
        ))}
      </Box>
    </Box>
  );
}

/** The phone waiting room's next game (UX-2): its name and its three steps. */
export function PhoneHowTo({ game }: { game: GameOption }): ReactNode {
  return (
    <Box component="section" aria-label={`How to play ${game.name}`}>
      <Typography variant="h3" component="h3" sx={{ fontSize: 24 }}>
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
          fontSize: 17,
          lineHeight: 1.4,
          color: tokens.color.onTableSoft,
        }}
      >
        {game.howTo.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </Box>
    </Box>
  );
}
