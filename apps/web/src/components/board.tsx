import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { tokens } from '../tokens.js';
import { CodeCards } from './cards.js';
import { LiveRegion, ReconnectingStrip, ScreenTitle, dimWhileReconnecting } from './surface.js';

/** Board-scale type: clamped to the viewport so it reads from the couch on a 1080p/4K TV
 * and still fits a laptop (UX-1). Shared by the host screen's own pieces. */
export const tvType = {
  body: 'clamp(17px, 1.4vw, 26px)',
  lead: 'clamp(20px, 1.9vw, 34px)',
  title: 'clamp(26px, 2.6vw, 48px)',
  button: 'clamp(18px, 1.6vw, 30px)',
} as const;

const gutter = 'clamp(20px, 3.2vw, 64px)';

/** The lobby's code-first join block: the room code dealt as four cards (the largest thing on
 * the board), then the join link "Join at <host>/<CODE>" (UX-2: the link opens the join form
 * with the code filled in). The host is this page's own origin (the VITE_WS_URL rule: never a
 * baked host). */
function JoinHero({ code, joinHost }: { code: string; joinHost: string }): ReactNode {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'clamp(14px, 1.4vw, 28px)' }}>
      <CodeCards code={code} size="hero" />
      {joinHost === '' ? null : (
        <Typography
          sx={{ fontSize: 'clamp(22px, 2.3vw, 42px)', lineHeight: 1.2, overflowWrap: 'anywhere' }}
        >
          Join at{' '}
          <Box component="b" sx={{ fontWeight: 700 }}>
            {joinHost}/{code}
          </Box>
        </Typography>
      )}
    </Box>
  );
}

/** In play the code sits small in the corner, with a quiet join line beside it. */
function CornerCode({ code, joinHost }: { code: string; joinHost: string }): ReactNode {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      {joinHost === '' ? null : (
        <Typography sx={{ fontSize: tvType.body, color: tokens.color.onTableSoft }}>
          join at {joinHost}/{code}
        </Typography>
      )}
      <CodeCards code={code} />
    </Box>
  );
}

/** The host shared-screen board (8.2, UX-1): the whole viewport is the table, up to 1800px
 * wide. In the lobby it is code-first: a join hero (and who is in) beside the game's content. `foot`,
 * the host's controls, stays on the bottom edge however long the page gets. In-game the code shrinks to the top corner, with a
 * small "join at <host>" line for latecomers (they join as spectators). The top bar carries
 * the round (`badge`), a status `hint` and the quiet `corner` control. */
export function Board({
  code,
  hint,
  badge,
  corner,
  joinHost,
  codeFirst = false,
  heroFoot,
  foot,
  children,
  reconnecting,
  announce,
}: {
  code: string;
  hint?: ReactNode;
  badge?: ReactNode;
  corner?: ReactNode;
  /** Where players join (this page's host); omitted on the recover / opening boards. */
  joinHost?: string;
  /** The lobby: show the code-first join hero instead of the corner code. */
  codeFirst?: boolean;
  /** Under the join hero in the code-first lobby: how to play (UX-2) and who is in. */
  heroFoot?: ReactNode;
  /** Along the bottom edge of the table: the primary controls. */
  foot?: ReactNode;
  children: ReactNode;
  reconnecting?: boolean;
  /** The phase, for the board's polite live region (UX-2). */
  announce?: string;
}): ReactNode {
  return (
    <Box
      sx={{
        width: 'min(100%, 1800px)',
        minHeight: '100dvh',
        mx: 'auto',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <ScreenTitle>Klatchr host board</ScreenTitle>
      <LiveRegion text={announce} />
      {reconnecting ? <ReconnectingStrip /> : null}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 'clamp(20px, 1.9vw, 44px)',
          p: `clamp(16px, 1.7vw, 34px) ${gutter} clamp(16px, 1.4vw, 32px)`,
          ...(reconnecting ? dimWhileReconnecting : {}),
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 3 }}>
            {codeFirst ? (
              <Typography sx={{ fontSize: tvType.lead, fontWeight: 700 }}>
                Join on your phone
              </Typography>
            ) : null}
            {badge}
            {hint ? <Typography sx={{ fontSize: tvType.lead }}>{hint}</Typography> : null}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 3 }}>
            {corner}
            {codeFirst ? null : <CornerCode code={code} joinHost={joinHost ?? ''} />}
          </Box>
        </Box>
        {codeFirst ? (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                md: 'minmax(0, 1.35fr) minmax(0, 1fr)',
              },
              gap: 'clamp(28px, 4vw, 80px)',
              alignItems: 'start',
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'clamp(20px, 2vw, 44px)' }}>
              <JoinHero code={code} joinHost={joinHost ?? ''} />
              {heroFoot}
            </Box>
            <Box sx={{ minWidth: 0 }}>{children}</Box>
          </Box>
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
            mx: gutter,
            py: 'clamp(12px, 1.2vw, 22px)',
            backgroundColor: tokens.color.table,
            borderTop: `1px solid ${tokens.color.tableLine}`,
            ...(reconnecting ? dimWhileReconnecting : {}),
          }}
        >
          {foot}
        </Box>
      )}
    </Box>
  );
}
