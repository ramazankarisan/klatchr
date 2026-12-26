import { Box, Button, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { tokens } from '../tokens.js';
import { face } from './cards.js';

// While the socket heals (7.2) the surface behind the strip dims, so nobody reads a
// stale state as live and stray taps don't land mid-drop (they queue in the transport).
export const dimWhileReconnecting = {
  opacity: 0.5,
  filter: 'saturate(0.85)',
  pointerEvents: 'none',
  transition: 'opacity 0.3s',
} as const;

/**
 * The "Reconnecting…" strip across the top of a surface while the socket reconnects (7.2).
 * Rendered as an `<output>` (implicit role `status`, polite live region) so assistive tech
 * announces it and tests find it by role/text.
 */
export function ReconnectingStrip(): ReactNode {
  return (
    <Box
      component="output"
      sx={{
        display: 'block',
        textAlign: 'center',
        py: 1,
        px: 1.5,
        fontWeight: 700,
        fontSize: 17,
        color: tokens.color.ink,
        backgroundColor: tokens.color.action,
      }}
    >
      Reconnecting…
    </Box>
  );
}

// Take an element out of the visual flow but keep it for assistive tech — the
// standard clip-rect technique, used for each surface's single page `<h1>` (8.2 a11y).
const srOnly = {
  position: 'absolute',
  // Strings: `sx` reads a bare 1 as 100%, which would push the page wider than the screen.
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
} as const;

/** The one visually-hidden `<h1>` a surface owns, so every screen has exactly one
 * top-level heading without a giant title competing with the design (8.2 a11y). */
export function ScreenTitle({ children }: { children: ReactNode }): ReactNode {
  return (
    <Box component="h1" sx={srOnly}>
      {children}
    </Box>
  );
}

/** A surface's one polite live region (UX-2). It is always mounted — a region that mounts
 * together with its text is often not read — so a screen reader hears each new phase name
 * ("Now: Answering") as the text changes, without moving focus. Visually hidden. */
export function LiveRegion({ text }: { text: string | undefined }): ReactNode {
  return (
    <Box component="output" aria-live="polite" sx={srOnly}>
      {text}
    </Box>
  );
}

/**
 * The full-screen recover card (8.1, design option A): a dead-end error —
 * bad code, full room, closed room, failed host-rejoin — becomes a clear message
 * plus a way back, instead of an endless spinner. Rendered inside a `Phone`/`Board`.
 */
export function Recover({
  title,
  body,
  actionLabel,
  onAction,
}: { title: string; body: string; actionLabel: string; onAction: () => void }): ReactNode {
  return (
    <Box
      role="alert"
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 1.5,
        py: 4,
      }}
    >
      <Box
        aria-hidden
        sx={{
          ...face,
          width: 84,
          height: 116,
          mb: 1,
          display: 'grid',
          placeItems: 'center',
          fontFamily: tokens.font.display,
          fontWeight: 700,
          fontSize: 72,
          color: tokens.color.bad,
        }}
      >
        !
      </Box>
      <Typography variant="h2" sx={{ fontSize: 34, lineHeight: 1.05 }}>
        {title}
      </Typography>
      <Typography sx={{ color: tokens.color.onTableSoft, fontSize: 18, maxWidth: '30ch' }}>
        {body}
      </Typography>
      <Button variant="contained" size="large" sx={{ mt: 1 }} onClick={onAction}>
        {actionLabel}
      </Button>
    </Box>
  );
}

/** The player surface (8.2): full-viewport, not a fake phone. The mockup bezel is
 * retired from production — a real phone doesn't need a phone drawn inside it. It's a
 * fluid column capped at a comfortable reading width, centered, filling the viewport
 * height so the primary action stays thumb-reachable. The table ground
 * comes from the page behind it. */
export function Phone({
  children,
  reconnecting,
  announce,
}: { children: ReactNode; reconnecting?: boolean; announce?: string }): ReactNode {
  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 480,
        mx: 'auto',
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        color: tokens.color.onTable,
      }}
    >
      <ScreenTitle>Klatchr</ScreenTitle>
      <LiveRegion text={announce} />
      {reconnecting ? <ReconnectingStrip /> : null}
      <Box
        sx={{
          p: { xs: '18px 20px 24px', sm: '24px 24px 32px' },
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          flex: 1,
          ...(reconnecting ? dimWhileReconnecting : {}),
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
