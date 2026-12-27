import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { tv, tvType } from '../components/board.js';
import { Icon } from '../components/icons.js';
import { PlayerTile, fillIn, nameLine, nameLines, panel } from '../components/pieces.js';
import { srOnly } from '../components/surface.js';
import { nameOf } from '../players.js';
import { tokens } from '../tokens.js';
import type { PublicPlayer } from '../transport/types.js';

/**
 * "Who has acted" on the shared board (MLT vote progress, Guess Who answer/guess progress):
 * `N of M <verb>`, then an entry per seated player. Everyone who is done has their colour and
 * a tick; a dashed outline without colour means "thinking…". It shows only *who* has acted, never *what* (the
 * host view is the strictest redaction: no answer, guess or vote is here).
 */

interface EntryProps {
  /** One of many: "thinking…" is read out, not drawn; the dashed outline says it. */
  crowded: boolean;
  id: string;
  done: boolean;
  players: readonly PublicPlayer[];
}

/** Large: the lobby's player card, for phases with nothing else to show. Colour stays on the
 * tile, so the loudest moment is still the reveal. */
function LargeEntry({ id, done, crowded, players }: EntryProps): ReactNode {
  return (
    <Box
      component="li"
      sx={{
        ...panel,
        ...(done ? {} : waiting),
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '.35em',
        minWidth: 0,
        p: '.45em',
        textAlign: 'center',
        lineHeight: 1.1,
      }}
    >
      <PlayerTile
        id={id}
        players={players}
        sx={{ fontSize: crowded ? '1.05em' : '1.45em', ...(done ? fillIn : emptyTile) }}
      />
      <Box component="span" sx={{ ...nameLines, fontWeight: 650 }}>
        {nameOf(id, players)}
      </Box>
      {done ? (
        <Box
          component="span"
          sx={{ position: 'absolute', top: '.3em', right: '.35em', display: 'inline-flex' }}
        >
          <Icon name="check" />
        </Box>
      ) : (
        <Thinking hidden={crowded} />
      )}
    </Box>
  );
}

/** Someone the room still waits for: a dashed outline, and a tile without its colour. */
const waiting = { borderStyle: 'dashed', backgroundColor: 'transparent' } as const;
const emptyTile = {
  color: tokens.color.textSoft,
  backgroundColor: 'transparent',
  boxShadow: `inset 0 0 0 2px ${tokens.color.line}`,
} as const;

function Thinking({ hidden }: { hidden: boolean }): ReactNode {
  return (
    <Box
      component="span"
      sx={hidden ? srOnly : { fontSize: '.72em', color: tokens.color.textSoft }}
    >
      thinking…
    </Box>
  );
}

/** Compact: a tile beside the name, under the answers the room is reading. */
function CompactEntry({ id, done, players }: EntryProps): ReactNode {
  return (
    <Box
      component="li"
      sx={{
        ...panel,
        ...(done ? {} : waiting),
        display: 'flex',
        alignItems: 'center',
        gap: '.5em',
        minWidth: 0,
        p: '.35em .5em',
        lineHeight: 1.15,
      }}
    >
      <PlayerTile
        id={id}
        players={players}
        sx={{ fontSize: '.85em', ...(done ? {} : emptyTile) }}
      />
      <Box component="span" sx={{ ...nameLine, fontWeight: 650 }}>
        {nameOf(id, players)}
      </Box>
      {done ? (
        <Box component="span" sx={{ ml: 'auto', display: 'inline-flex', fontSize: '1.15em' }}>
          <Icon name="check" />
        </Box>
      ) : (
        <Thinking hidden />
      )}
    </Box>
  );
}

/** How many entries go in a row, so that each row is as full as it can be. */
function columnsFor(total: number, compact: boolean): number {
  if (compact || total > 10) {
    return total <= 6
      ? Math.max(total, 4)
      : total <= 8
        ? 8
        : total <= 12
          ? 6
          : total <= 24
            ? Math.max(6, Math.ceil(total / 3))
            : 10;
  }
  return total <= 4 ? Math.max(total, 3) : total <= 6 ? 3 : total <= 8 ? 4 : 5;
}

/** Count and entries derive from the same two lists, so they can never disagree. */
export function ActedProgress({
  ids,
  done,
  verb,
  players,
  compact = false,
}: {
  /** Everyone expected to act: the seated players, in roster order. */
  ids: readonly string[];
  /** Who already has (from the host view). */
  done: readonly string[];
  verb: string;
  players: readonly PublicPlayer[];
  compact?: boolean;
}): ReactNode {
  const count = ids.filter((id) => done.includes(id)).length;
  const columns = columnsFor(ids.length, compact);
  const Entry = compact ? CompactEntry : LargeEntry;
  return (
    <Box
      component="section"
      aria-label="Who has acted"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'clamp(10px, .9vw, 18px)',
        ...(compact ? { mt: 'auto' } : { flex: 1 }),
      }}
    >
      <Typography sx={{ fontWeight: 600, fontSize: compact ? tvType.body : tvType.title }}>
        {`${count} of ${ids.length} ${verb}`}
      </Typography>
      <Box
        component="ul"
        sx={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            md: `repeat(${columns}, minmax(0, 1fr))`,
          },
          gridAutoRows: compact ? 'auto' : 'minmax(clamp(72px, min(7vw, 11vh), 130px), 1fr)',
          maxHeight: compact ? 'none' : { md: `${Math.ceil(ids.length / columns) * 17}vw` },
          gap: compact ? 'clamp(8px, .75vw, 14px)' : 'clamp(10px, 1vw, 20px)',
          m: 0,
          p: 0,
          listStyle: 'none',
          fontSize: compact
            ? tv(18, 1.45, 28)
            : columns > 5
              ? 'clamp(18px, min(1.75vw, 2.6vh), 33px)'
              : 'clamp(20px, min(2.4vw, 3.5vh), 46px)',
        }}
      >
        {ids.map((id) => (
          <Entry
            key={id}
            id={id}
            done={done.includes(id)}
            crowded={ids.length > 6}
            players={players}
          />
        ))}
      </Box>
    </Box>
  );
}
