import { Box, Button, Container, Typography } from '@mui/material';
import { type ReactNode, useState } from 'react';
import { Icon } from './components/icons.js';
import { panel } from './components/pieces.js';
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

// The landing's picture: a round of Guess Who Said It, one answer already revealed.
const SAMPLE = [
  { text: 'Soup is a drink', author: null },
  { text: 'Breakfast is overrated', author: 'Mira' },
  { text: 'Cold pizza is the better pizza', author: null },
] as const;

function Sample(): ReactNode {
  return (
    <Box
      aria-hidden
      sx={{
        ...column,
        flex: { md: '0 1 40%' },
        gap: { xs: 1.5, md: 2.5 },
        fontSize: { xs: 20, md: 'clamp(24px, 1.95vw, 38px)' },
        lineHeight: 1.2,
      }}
    >
      {SAMPLE.map(({ text, author }) => (
        <Box
          key={text}
          sx={{
            ...panel,
            overflow: 'hidden',
            // A quieter outline than a button's: this is a picture, not something to press.
            borderColor: author === null ? tokens.color.lineSoft : tokens.players[0],
          }}
        >
          <Box sx={{ p: '.65em .85em', fontWeight: 600 }}>{text}</Box>
          <Box
            sx={{
              py: '.4em',
              ...(author === null
                ? {
                    borderTop: `2px dashed ${tokens.color.lineSoft}`,
                    color: tokens.color.textSoft,
                    fontSize: '.8em',
                    px: '1.0625em',
                  }
                : {
                    backgroundColor: tokens.players[0],
                    color: tokens.color.ink,
                    fontWeight: 700,
                    px: '.85em',
                  }),
            }}
          >
            {author ?? 'Who wrote this?'}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function Landing({ onHost, onJoin }: { onHost: () => void; onJoin: () => void }): ReactNode {
  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: { xs: 'column-reverse', md: 'row-reverse' },
        alignItems: { xs: 'stretch', md: 'center' },
        justifyContent: { xs: 'center', md: 'space-between' },
        gap: { xs: 5, md: 10 },
      }}
    >
      <Sample />
      <Box sx={{ ...column, gap: 3 }}>
        <Typography
          variant="h1"
          sx={{ fontSize: { xs: 56, md: 'clamp(76px, 6vw, 116px)' }, lineHeight: 1 }}
        >
          Klatchr
        </Typography>
        <Typography
          sx={{
            fontSize: { xs: 20, md: 'clamp(23px, 1.75vw, 34px)' },
            lineHeight: 1.4,
            maxWidth: '32ch',
          }}
        >
          Party games for a room of colleagues. One shared screen, and everyone plays from their
          phone.
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5 }}>
          <Button
            variant="contained"
            size="large"
            onClick={onHost}
            startIcon={<Icon name="plus" />}
            sx={{ px: 3 }}
          >
            Host a room
          </Button>
          <Button
            variant="outlined"
            size="large"
            color="inherit"
            onClick={onJoin}
            startIcon={<Icon name="phone" />}
            sx={{ px: 3 }}
          >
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
        <Container
          maxWidth={screen.mode === 'landing' ? 'xl' : 'lg'}
          sx={{ ...column, py: { xs: 3, sm: 6 }, px: { md: 'clamp(48px, 6vw, 100px)' } }}
        >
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
