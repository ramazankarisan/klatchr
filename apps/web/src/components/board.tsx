import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { tokens } from '../tokens.js';
import { Icon } from './icons.js';
import { RoomCode } from './pieces.js';
import { LiveRegion, ReconnectingStrip, ScreenTitle, dimWhileReconnecting } from './surface.js';

/** A size in the board's proportions: `vw` percent of a 16:9 screen, by width or, in a flatter
 * window (a laptop's, under the browser's own bars), by height. */
export function tv(min: number, vw: number, max: number): string {
  return `clamp(${min}px, min(${vw}vw, ${((vw * 16) / 9).toFixed(2)}vh), ${max}px)`;
}

/** Board-scale type: clamped to the viewport so it reads from the couch on a TV (1080p,
 * or 4K at its usual 200% scaling) and still fits a laptop (UX-1). Shared by the host screen's own pieces. */
export const tvType = {
  body: tv(18, 1.55, 29),
  lead: tv(20, 1.9, 36),
  title: tv(24, 2.05, 39),
  button: tv(19, 1.5, 28),
} as const;

// The board's side margin; past 1800px the content stops growing and the margin takes the rest.
const gutter = 'max(clamp(20px, 3.4vw, 64px), calc((100% - 1672px) / 2))';

/** The width the in-game code takes at the top right; a question beside it stays clear of it. */
export const clearOfCode = { pr: { xs: 0, md: 'clamp(300px, 27vw, 500px)' } } as const;

/** The lobby's code-first join block: the join link "Join at <host>/<CODE>" (UX-2: the link opens
 * the join form with the code filled in) over the room code, the largest thing on the board. The
 * host is this page's own origin (the VITE_WS_URL rule: never a baked host). */
function JoinHero({ code, joinHost }: { code: string; joinHost: string }): ReactNode {
  return (
    <Box
      sx={{
        // The room code is sized by this column's width.
        containerType: 'inline-size',
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 'clamp(12px, 1.4vw, 26px)',
      }}
    >
      {joinHost === '' ? null : (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '.5em',
            fontSize: tv(21, 2.1, 40),
          }}
        >
          <Icon name="phone" />
          <Typography sx={{ fontSize: 'inherit', lineHeight: 1.2, overflowWrap: 'anywhere' }}>
            Join at{' '}
            <Box component="b" sx={{ fontWeight: 700 }}>
              {joinHost}/{code}
            </Box>
          </Typography>
        </Box>
      )}
      <RoomCode code={code} size="hero" />
    </Box>
  );
}

/** In play the code sits small in the corner, with a quiet join line beside it. */
function CornerCode({ code, joinHost }: { code: string; joinHost: string }): ReactNode {
  return (
    <Box
      sx={{
        display: 'flex',
        // One over the other, so that no host name or code can run into the question.
        flexDirection: { md: 'column' },
        alignItems: { xs: 'center', md: 'flex-end' },
        justifyContent: 'flex-end',
        flexWrap: { xs: 'wrap', md: 'nowrap' },
        columnGap: 1.5,
        lineHeight: 1.2,
        // Beside the question on a wide board, above it on a narrow one.
        position: { md: 'absolute' },
        top: { md: tv(10, 1.5, 30) },
        right: { md: gutter },
        maxWidth: { md: 'clamp(290px, 26vw, 480px)' },
      }}
    >
      {joinHost === '' ? null : (
        <Typography sx={{ fontSize: tv(17, 1.25, 24), lineHeight: 'inherit' }}>
          join at {joinHost}/{code}
        </Typography>
      )}
      <RoomCode code={code} />
    </Box>
  );
}

/** The host shared-screen board (8.2, UX-1): the whole viewport, its content up to 1800px wide. In the lobby
 * it is code-first: the join hero beside the game's content, and who is in (`below`) under both.
 * In-game the code shrinks to the top corner, with a small "join at <host>" line for latecomers
 * (they join as spectators). `foot`, the host's controls, stays on the bottom edge however long
 * the page gets. */
export function Board({
  code,
  hint,
  joinHost,
  codeFirst = false,
  below,
  foot,
  children,
  reconnecting,
  announce,
}: {
  code: string;
  hint?: ReactNode;
  /** Where players join (this page's host); omitted on the recover / opening boards. */
  joinHost?: string;
  /** The lobby: show the code-first join hero instead of the corner code. */
  codeFirst?: boolean;
  /** Under the code-first lobby's two columns: who is in. */
  below?: ReactNode;
  /** Along the bottom edge: the host's controls. */
  foot?: ReactNode;
  children: ReactNode;
  reconnecting?: boolean;
  /** The phase, for the board's polite live region (UX-2). */
  announce?: string;
}): ReactNode {
  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <ScreenTitle>Klatchr host board</ScreenTitle>
      <LiveRegion text={announce} />
      {reconnecting ? <ReconnectingStrip /> : null}
      <Box
        sx={{
          position: 'relative',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: tv(12, 1.3, 28),
          p: `${tv(14, 2.1, 42)} ${gutter} ${tv(12, 1.5, 30)}`,
          ...(reconnecting ? dimWhileReconnecting : {}),
        }}
      >
        {codeFirst ? null : <CornerCode code={code} joinHost={joinHost ?? ''} />}
        {hint ? <Typography sx={{ fontSize: tvType.title }}>{hint}</Typography> : null}
        {codeFirst ? (
          <>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
                gap: `${tv(14, 1.8, 40)} clamp(24px, 3vw, 60px)`,
                alignItems: 'start',
              }}
            >
              <JoinHero code={code} joinHost={joinHost ?? ''} />
              <Box sx={{ minWidth: 0 }}>{children}</Box>
            </Box>
            <Box sx={{ mt: 'auto' }}>{below}</Box>
          </>
        ) : (
          children
        )}
      </Box>
      {foot === undefined ? null : (
        <Box
          sx={{
            position: 'sticky',
            bottom: 0,
            zIndex: 1,
            backgroundColor: tokens.color.ground,
            borderTop: `2px solid ${tokens.color.line}`,
            // Zoomed in or in a very short window, a fixed bar would cover what it belongs to.
            '@media (max-height: 520px)': { position: 'static' },
            px: gutter,
            py: tv(10, 1.1, 22),
            ...(reconnecting ? dimWhileReconnecting : {}),
          }}
        >
          {foot}
        </Box>
      )}
    </Box>
  );
}
