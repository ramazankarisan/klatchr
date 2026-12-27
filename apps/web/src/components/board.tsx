import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { tokens } from '../tokens.js';
import { Icon } from './icons.js';
import { RoomCode } from './pieces.js';
import { LiveRegion, ReconnectingStrip, ScreenTitle, dimWhileReconnecting } from './surface.js';

/** Board-scale type: clamped to the viewport so it reads from the couch on a 1080p/4K TV
 * and still fits a laptop (UX-1). Shared by the host screen's own pieces. */
export const tvType = {
  body: 'clamp(18px, 1.55vw, 29px)',
  lead: 'clamp(20px, 1.9vw, 36px)',
  title: 'clamp(24px, 2.05vw, 39px)',
  button: 'clamp(19px, 1.5vw, 28px)',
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
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'clamp(12px, 1.4vw, 26px)' }}>
      {joinHost === '' ? null : (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '.5em',
            fontSize: 'clamp(21px, 2.1vw, 40px)',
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
        alignItems: 'center',
        justifyContent: 'flex-end',
        flexWrap: 'wrap',
        columnGap: 1.5,
        // Beside the question on a wide board, above it on a narrow one.
        position: { md: 'absolute' },
        top: { md: 'clamp(18px, 2vw, 40px)' },
        right: { md: gutter },
        maxWidth: { md: 'clamp(290px, 26vw, 480px)' },
      }}
    >
      {joinHost === '' ? null : (
        <Typography sx={{ fontSize: 'clamp(17px, 1.25vw, 24px)', color: tokens.color.textSoft }}>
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
        minHeight: 'calc(100dvh / var(--board-zoom, 1))',
        zoom: 'var(--board-zoom, 1)',
        // The sizes stop growing at 1080p, so a wider desktop scales the whole board.
        '@media (min-width: 2500px)': { '--board-zoom': '1.33' },
        '@media (min-width: 3400px)': { '--board-zoom': '2' },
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
          gap: 'clamp(14px, 1.3vw, 28px)',
          p: `clamp(18px, 2.1vw, 42px) ${gutter} clamp(16px, 1.5vw, 30px)`,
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
                gap: 'clamp(24px, 3vw, 60px)',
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
            py: 'clamp(12px, 1.1vw, 22px)',
            ...(reconnecting ? dimWhileReconnecting : {}),
          }}
        >
          {foot}
        </Box>
      )}
    </Box>
  );
}
