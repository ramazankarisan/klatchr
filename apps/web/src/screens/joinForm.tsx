import { Box, Button, TextField, Typography } from '@mui/material';
import { type ReactNode, useState } from 'react';
import { Icon } from '../components/icons.js';
import { RoomCode, panel } from '../components/pieces.js';
import { forgetJoinLink } from '../joinLink.js';
import { tokens } from '../tokens.js';
import { storedNick } from '../transport/factory.js';

const column = { display: 'flex', flexDirection: 'column' } as const;

/** "Joining room CODE · Not this room?" (UX-2) — the code a link brought, with a way out. */
function LinkedRoom({ code, onClear }: { code: string; onClear: () => void }): ReactNode {
  return (
    <Box
      component="section"
      aria-label={`Joining room ${code}`}
      sx={{
        ...panel,
        p: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 1.5,
      }}
    >
      <Box sx={{ ...column, gap: 1 }}>
        <Typography sx={{ fontWeight: 600 }}>Joining room</Typography>
        <RoomCode code={code} size="form" />
      </Box>
      <Button
        variant="outlined"
        color="inherit"
        onClick={onClear}
        sx={{ fontSize: tokens.type.body }}
      >
        Not this room?
      </Button>
    </Box>
  );
}

/**
 * The phone's join form. A `/<CODE>` or `?code=` link (UX-2) arrives as `linkedCode`: the
 * code is filled in and shown large, focus starts on the name, and "Not this room?"
 * clears it back to a typed code. Back returns to the landing.
 */
export function JoinForm({
  linkedCode,
  onJoin,
  onBack,
}: {
  linkedCode: string | null;
  onJoin: (code: string, name: string) => void;
  onBack: () => void;
}): ReactNode {
  const [linked, setLinked] = useState(linkedCode);
  const [code, setCode] = useState(linkedCode ?? '');
  const [name, setName] = useState('');
  // F1: if this code has a saved session, a rejoin resumes it and keeps the old
  // name — say so rather than silently swallowing whatever they type now.
  const resuming = code.length === 4 ? storedNick(code) : null;
  return (
    <Box
      component="form"
      onSubmit={(e) => {
        e.preventDefault();
        forgetJoinLink();
        onJoin(code, name.trim());
      }}
      sx={{ ...column, gap: 3, width: '100%', maxWidth: 420, mx: 'auto' }}
    >
      <Button
        variant="outlined"
        color="inherit"
        onClick={onBack}
        startIcon={<Icon name="back" />}
        sx={{ alignSelf: 'flex-start', fontSize: tokens.type.body, px: 1.75 }}
      >
        Back
      </Button>
      <Typography variant="h2" component="h1" sx={{ fontSize: tokens.type.page, lineHeight: 1.1 }}>
        Join a room
      </Typography>
      {linked !== null ? (
        <LinkedRoom
          code={linked}
          onClear={() => {
            forgetJoinLink();
            setLinked(null);
            setCode(''); // the code field mounts now, and takes focus (autoFocus)
          }}
        />
      ) : (
        <TextField
          label="Room code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          autoFocus
          sx={{
            '& input': {
              fontWeight: 700,
              fontSize: 44,
              lineHeight: 1,
              height: 'auto',
              py: 1.25,
              letterSpacing: '.12em',
            },
          }}
          helperText="It’s on the big screen."
          slotProps={{
            htmlInput: {
              maxLength: 4,
              autoCapitalize: 'characters',
              autoComplete: 'off',
              autoCorrect: 'off',
              spellCheck: false,
              inputMode: 'text',
            },
          }}
        />
      )}
      <TextField
        label="Your name"
        placeholder="What should the room call you?"
        value={name}
        onChange={(e) => setName(e.target.value)}
        autoFocus={linked !== null}
        // The protocol bound: a pasted long name is trimmed here, not refused by the
        // server (which then caps it to 20 visible characters without splitting emoji).
        slotProps={{ htmlInput: { maxLength: 100, autoComplete: 'nickname' } }}
      />
      {resuming !== null ? (
        <Typography sx={{ color: tokens.color.textSoft }}>
          Resuming as{' '}
          <Box component="span" sx={{ fontWeight: 700, color: tokens.color.text }}>
            {resuming}
          </Box>
          . Your seat and score are saved.
        </Typography>
      ) : null}
      <Button
        type="submit"
        variant="contained"
        size="large"
        disabled={code.length < 4 || name.trim() === ''}
        endIcon={<Icon name="next" />}
      >
        Join the room
      </Button>
    </Box>
  );
}
