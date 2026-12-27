import { Box, type SxProps, type Theme } from '@mui/material';
import type { ReactNode } from 'react';
import { nameOf } from '../players.js';
import { playerMark, tokens } from '../tokens.js';
import type { PublicPlayer } from '../transport/types.js';

/** The pieces every screen is built from: the panel, a player's tile and name, the room code. */

const { color, radius } = tokens;

/** The one container: a slightly lighter fill with a visible outline. */
export const panel = {
  backgroundColor: color.panel,
  border: `2px solid ${color.line}`,
  borderRadius: `${radius.card}px`,
} as const;

/** A surface in a player's own colour. */
export function inColor(id: string, players: readonly PublicPlayer[]) {
  return { backgroundColor: playerMark(id, players).color, color: color.ink } as const;
}

/** The app's one motion: a player's colour rising into place, everywhere at the same moment. */
export const fillIn = {
  '@keyframes klatchrFillIn': {
    from: { clipPath: 'inset(100% 0 0 0)' },
    to: { clipPath: 'inset(0)' },
  },
  animation: 'klatchrFillIn .36s cubic-bezier(.2,.8,.3,1) backwards',
} as const;

/** Names run to 20 characters: they wrap to a second line, and past that they end in "…". */
export const nameLines = {
  minWidth: 0,
  maxWidth: '100%',
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 2,
  overflow: 'hidden',
  overflowWrap: 'anywhere',
  unicodeBidi: 'plaintext',
} as const;

/** What people type: a long word breaks, and right-to-left text keeps its punctuation in place. */
export const anyWords = {
  minWidth: 0,
  overflowWrap: 'anywhere',
  unicodeBidi: 'plaintext',
} as const;

/** For a crowd: one line, cut where the space ends. */
export const nameLine = {
  minWidth: 0,
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
  unicodeBidi: 'plaintext',
} as const;

/** The first visible character of a name, kept whole for emoji and combining marks. */
function initial(name: string): string {
  const [first] = new Intl.Segmenter().segment(name.trim());
  return (first?.segment ?? '?').toUpperCase();
}

/** A player's tile: their colour and initial, 2em square. The name always stands beside it. */
export function PlayerTile({
  id,
  players,
  sx,
}: { id: string; players: readonly PublicPlayer[]; sx?: SxProps<Theme> }): ReactNode {
  const { round } = playerMark(id, players);
  return (
    <Box
      component="span"
      aria-hidden
      // Drawn with CSS content, so the initial is never read out or matched as text.
      data-initial={initial(nameOf(id, players))}
      sx={[
        {
          ...inColor(id, players),
          display: 'inline-grid',
          placeItems: 'center',
          flex: '0 0 auto',
          width: '2em',
          height: '2em',
          borderRadius: round ? '50%' : '.52em',
          lineHeight: 1,
          fontWeight: 750,
          '&::before': { content: 'attr(data-initial)' },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
}

/** A player inline: tile and name, with an optional ` (you)` or the like. */
export function PlayerTag({
  id,
  players,
  suffix = '',
  oneLine = false,
}: {
  id: string;
  players: readonly PublicPlayer[];
  suffix?: string;
  /** For a crowd: a long name is cut on its first line. */
  oneLine?: boolean;
}): ReactNode {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        verticalAlign: 'middle',
        alignItems: 'center',
        gap: '.55em',
        minWidth: 0,
        maxWidth: '100%',
        fontWeight: 600,
        lineHeight: 1.15,
      }}
    >
      <PlayerTile id={id} players={players} sx={{ fontSize: '.8em' }} />
      <Box component="span" sx={oneLine ? nameLine : nameLines}>
        {nameOf(id, players)}
        {suffix}
      </Box>
    </Box>
  );
}

// The room code's sizes: a phone's header, the board's in-game corner, the join form, and the
// lobby hero, which is the largest thing on the TV so the room can read it from the couch.
const codeSize = {
  small: { fontSize: tokens.type.heading },
  corner: { fontSize: 'clamp(26px, 2.3vw, 44px)' },
  form: { fontSize: 48 },
  hero: { fontSize: { xs: 'min(27vw, 130px)', sm: 'clamp(130px, 16.6vw, 300px)' } },
} as const;

/** The room code. */
export function RoomCode({
  code,
  size = 'corner',
}: { code: string; size?: keyof typeof codeSize }): ReactNode {
  return (
    <Box
      component="span"
      role="img"
      aria-label={`room code ${code}`}
      sx={{
        display: 'inline-block',
        fontWeight: 700,
        lineHeight: size === 'hero' ? 0.95 : 1,
        letterSpacing: size === 'hero' ? '.04em' : '.08em',
        ...(size === 'hero' ? { ml: '-.04em' } : {}),
        ...codeSize[size],
      }}
    >
      {code}
    </Box>
  );
}
