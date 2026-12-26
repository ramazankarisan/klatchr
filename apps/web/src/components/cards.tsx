import { Box, type SxProps, type Theme } from '@mui/material';
import type { ReactNode } from 'react';
import { nameOf } from '../players.js';
import { type Back, playerBack, tokens } from '../tokens.js';
import type { PublicPlayer } from '../transport/types.js';

/**
 * The playing-card pieces every screen is built from. A card's back is a person; a card's face
 * is something said. All are sized in `em`, so a caller sets one font size and the card scales.
 */

const light = 'rgba(255,255,255,.4)';

/** A length in pattern units: `--grain` is 1em, and coarser on the tiny backs beside a name. */
const grain = (n: number): string => `calc(var(--grain, 1em) * ${n})`;

/** The three back patterns: diamonds, stripes, dots. */
const patterns = [
  {
    backgroundImage: `conic-gradient(from 45deg, transparent 75%, ${light} 0), conic-gradient(from 225deg, transparent 75%, ${light} 0)`,
    backgroundSize: `${grain(1)} ${grain(1)}`,
  },
  {
    backgroundImage: `repeating-linear-gradient(45deg, ${light} 0 ${grain(0.3)}, transparent ${grain(0.3)} ${grain(0.8)})`,
    backgroundSize: 'auto',
  },
  {
    backgroundImage: `radial-gradient(circle, ${light} ${grain(0.27)}, transparent ${grain(0.3)})`,
    backgroundSize: `${grain(0.9)} ${grain(0.9)}`,
  },
] as const;

/** A face-down card, 5em by 7em. Decorative: the name always stands beside it. */
export function CardBack({ back, sx }: { back: Back; sx?: SxProps<Theme> }): ReactNode {
  return (
    <Box
      component="span"
      aria-hidden
      sx={[
        {
          display: 'inline-block',
          flex: '0 0 auto',
          width: '5em',
          height: '7em',
          border: '.35em solid #fff',
          borderRadius: '.6em',
          backgroundColor: back.color,
          backgroundPosition: 'center',
          backgroundClip: 'padding-box',
          boxShadow: `0 0 0 1px rgba(61,7,32,.2), ${tokens.elevation.card}`,
          ...patterns[back.pattern],
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
}

/** A face-up card: white, with ink text. The one raised surface in the app. */
export const face = {
  backgroundColor: tokens.color.card,
  color: tokens.color.ink,
  borderRadius: `${tokens.radius.card}px`,
  boxShadow: tokens.elevation.card,
} as const;

/** The app's one motion: a card turning up. `order` deals a row one after another. */
export function turnUp(order: number): Record<string, unknown> {
  return {
    '@keyframes klatchrTurnUp': {
      from: { transform: 'perspective(60em) rotateY(90deg)' },
      to: { transform: 'perspective(60em) rotateY(0deg)' },
    },
    animation: 'klatchrTurnUp .32s cubic-bezier(.2,.8,.3,1) backwards',
    animationDelay: `${Math.min(order, 8) * 60}ms`,
  };
}

/** A player inline: a small back and the name, with an optional ` (you)` or the like. */
export function PlayerTag({
  id,
  players,
  suffix = '',
}: { id: string; players: readonly PublicPlayer[]; suffix?: string }): ReactNode {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        verticalAlign: 'middle',
        alignItems: 'center',
        gap: '.55em',
        minWidth: 0,
        fontWeight: 700,
        lineHeight: 1.15,
      }}
    >
      <CardBack
        back={playerBack(id, players)}
        sx={{ fontSize: '.24em', '--grain': '2em', boxShadow: '0 0 0 1px rgba(61,7,32,.3)' }}
      />
      <Box component="span" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
        {nameOf(id, players)}
        {suffix}
      </Box>
    </Box>
  );
}

// The room code's sizes: a phone's header, the board's in-game corner, the join card, and the
// lobby hero, which is the largest thing on the TV so the room can read it from the couch.
const codeSize = {
  small: { fontSize: 20 },
  corner: { fontSize: 'clamp(26px, 2.5vw, 46px)' },
  form: { fontSize: 44 },
  hero: { fontSize: { xs: 'min(20vw, 96px)', sm: 'clamp(96px, 9.8vw, 190px)' } },
} as const;

/** The room code, dealt as one card per letter. */
export function CodeCards({
  code,
  size = 'corner',
}: { code: string; size?: keyof typeof codeSize }): ReactNode {
  return (
    <Box
      component="span"
      role="img"
      aria-label={`room code ${code}`}
      sx={{
        display: 'inline-flex',
        gap: '.12em',
        fontFamily: tokens.font.display,
        fontWeight: 700,
        lineHeight: 1,
        ...codeSize[size],
      }}
    >
      {[...code].map((letter, i) => (
        <Box
          component="span"
          // The position is the letter's identity here.
          // biome-ignore lint/suspicious/noArrayIndexKey: a code's letters repeat and never move
          key={i}
          sx={{
            ...face,
            width: '.98em',
            height: '1.36em',
            borderRadius: '.09em',
            display: 'grid',
            placeItems: 'center',
            ...(size === 'hero' ? {} : { boxShadow: 'none' }),
          }}
        >
          {/* Rokkitt sits high in its line, so nudge it down to look centred. */}
          <Box component="span" sx={{ fontSize: size === 'hero' ? '.84em' : '.74em', pt: '.1em' }}>
            {letter}
          </Box>
        </Box>
      ))}
    </Box>
  );
}
