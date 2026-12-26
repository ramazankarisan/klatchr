import { Box, Button, Container, Typography } from '@mui/material';
import { type ReactNode, useState } from 'react';
import { CardBack, face, turnUp } from './components/cards.js';
import { codeFromLocation, forgetJoinLink } from './joinLink.js';
import { HostScreen } from './screens/HostScreen.js';
import { PlayerScreen } from './screens/PlayerScreen.js';
import { JoinForm } from './screens/joinForm.js';
import { tokens } from './tokens.js';
import {
  clearHostSession,
  createHostTransport,
  createPlayerTransport,
  storedHostSession,
} from './transport/factory.js';
import type { Transport } from './transport/types.js';

type Screen =
  | { mode: 'landing' }
  | { mode: 'join'; linkedCode: string | null }
  | { mode: 'host'; transport: Transport }
  | { mode: 'player'; transport: Transport };

const column = { display: 'flex', flexDirection: 'column' } as const;

// The landing's picture: a hand of the players' card backs, fanned, with the K turned up.
const HAND = [-24, -8, 8, 24] as const;

function Hand(): ReactNode {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'relative',
        fontSize: { xs: 25, md: 44 },
        width: '13em',
        height: '10em',
        flex: '0 0 auto',
        alignSelf: 'center',
      }}
    >
      {HAND.map((angle, i) => {
        const place = {
          position: 'absolute',
          left: '4em',
          top: '1.4em',
          transformOrigin: '50% 135%',
          transform: `rotate(${angle}deg)`,
        } as const;
        return i < HAND.length - 1 ? (
          <CardBack
            key={angle}
            back={{ color: tokens.backs[i + 1] ?? tokens.backs[0], pattern: i }}
            sx={place}
          />
        ) : (
          <Box key={angle} sx={place}>
            <Box
              sx={{
                ...face,
                ...turnUp(0),
                width: '5em',
                height: '7em',
                borderRadius: '.6em',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <Box
                sx={{
                  fontFamily: tokens.font.display,
                  fontWeight: 700,
                  fontSize: '5em',
                  lineHeight: 1,
                }}
              >
                K
              </Box>
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

function Landing({ onHost, onJoin }: { onHost: () => void; onJoin: () => void }): ReactNode {
  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row-reverse' },
        alignItems: { xs: 'stretch', md: 'center' },
        justifyContent: { xs: 'center', md: 'space-between' },
        gap: { xs: 5, md: 6 },
      }}
    >
      <Hand />
      <Box sx={{ ...column, gap: 3 }}>
        <Typography variant="h1" sx={{ fontSize: { xs: 72, md: 128 }, lineHeight: 0.85 }}>
          Klatchr
        </Typography>
        <Typography sx={{ fontSize: { xs: 19, md: 24 }, lineHeight: 1.4, maxWidth: '32ch' }}>
          Party games for a room of colleagues. One shared screen, and everyone plays from their
          phone.
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5 }}>
          <Button variant="contained" size="large" onClick={onHost} sx={{ px: 3.5 }}>
            Host a room
          </Button>
          <Button variant="outlined" size="large" color="inherit" onClick={onJoin} sx={{ px: 3.5 }}>
            Join a room
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export function App(): ReactNode {
  // On load, resume a persisted host session (8.1) — a reloaded host re-attaches its
  // own room via `resumeHost` instead of dropping back to the landing.
  const [screen, setScreen] = useState<Screen>(() => {
    const resume = storedHostSession();
    if (resume !== null) {
      forgetJoinLink(); // the board wins; a /CODE in its address must not be read later
      return { mode: 'host', transport: createHostTransport('Host', resume) };
    }
    // UX-2: a /CODE (or ?code=) link opens the join form with the code filled in.
    const linkedCode = codeFromLocation(window.location);
    return linkedCode === null ? { mode: 'landing' } : { mode: 'join', linkedCode };
  });

  // Leaving a screen ends its link for good — no orphan socket left reconnecting (and
  // possibly re-joining a room code reused by strangers) behind the new screen.
  const leave = (next: Screen): void => {
    if (screen.mode === 'host' || screen.mode === 'player') {
      screen.transport.dispose();
    }
    setScreen(next);
  };

  const toLanding = (): void => {
    clearHostSession(); // a failed resume / closed room must not resume again
    forgetJoinLink();
    leave({ mode: 'landing' });
  };

  // Landing and join share one container; the host board and the
  // player surface own their own width and fill the viewport (8.2 — no `lg` cap that
  // shrank the board on a TV and pinned the player to a fake-phone column).
  if (screen.mode === 'landing' || screen.mode === 'join') {
    return (
      <Box sx={{ minHeight: '100dvh', display: 'flex' }}>
        <Container maxWidth="lg" sx={{ ...column, py: { xs: 3, sm: 6 } }}>
          {screen.mode === 'landing' ? (
            <Landing
              onHost={() => {
                forgetJoinLink();
                setScreen({ mode: 'host', transport: createHostTransport('Host') });
              }}
              onJoin={() => setScreen({ mode: 'join', linkedCode: null })}
            />
          ) : (
            <JoinForm
              linkedCode={screen.linkedCode}
              onJoin={(code, name) =>
                setScreen({ mode: 'player', transport: createPlayerTransport(code, name) })
              }
              onBack={() => {
                forgetJoinLink();
                setScreen({ mode: 'landing' });
              }}
            />
          )}
        </Container>
      </Box>
    );
  }

  return (
    <>
      {screen.mode === 'host' ? (
        <HostScreen transport={screen.transport} onExit={toLanding} />
      ) : (
        <PlayerScreen
          transport={screen.transport}
          onExit={() => leave({ mode: 'join', linkedCode: null })}
        />
      )}
    </>
  );
}
