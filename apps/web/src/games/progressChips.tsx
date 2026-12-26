import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { tvType } from '../components/board.js';
import { CardBack } from '../components/cards.js';
import { nameOf } from '../players.js';
import { playerBack, tokens } from '../tokens.js';
import type { PublicPlayer } from '../transport/types.js';

/**
 * "Who has acted" on the shared board (MLT vote progress, Guess Who answer/guess progress):
 * `N of M <verb>`, then a place at the table per seated player. A face-down card has landed for
 * everyone who is done; an empty dashed place reads "thinking…". It shows only *who* has acted,
 * never *what* (the host view is the strictest redaction: no answer, guess or vote is here).
 */

/** Card size by how many must fit: a handful across the board, fifty in rows. The `small`
 * ones lie beside their names, to leave room for the answer cards. */
function placeSize(total: number, small: boolean): string {
  if (small) {
    return 'clamp(6px, .5vw, 10px)';
  }
  if (total > 14) {
    return 'clamp(9px, .8vw, 15px)';
  }
  return total > 8 ? 'clamp(12px, 1.1vw, 21px)' : 'clamp(16px, 1.75vw, 33px)';
}

function Place({
  id,
  done,
  size,
  small,
  players,
}: {
  id: string;
  done: boolean;
  size: string;
  small: boolean;
  players: readonly PublicPlayer[];
}): ReactNode {
  return (
    <Box
      component="li"
      sx={{
        display: 'flex',
        flexDirection: small ? 'row' : 'column',
        alignItems: 'center',
        gap: small ? 1.25 : 1,
        fontSize: size,
        minWidth: '5em',
      }}
    >
      {done ? (
        <CardBack back={playerBack(id, players)} />
      ) : (
        <Box
          component="span"
          sx={{
            width: '5em',
            height: '7em',
            borderRadius: '.6em',
            border: `2px dashed ${tokens.color.tableLine}`,
          }}
        />
      )}
      <Box
        component="span"
        sx={{
          fontSize: 'clamp(17px, 1.5vw, 26px)',
          lineHeight: 1.15,
          textAlign: small ? 'left' : 'center',
          maxWidth: '8em',
          overflowWrap: 'anywhere',
        }}
      >
        <Box component="span" sx={{ display: 'block', fontWeight: 700 }}>
          {nameOf(id, players)}
        </Box>
        {done ? null : (
          <Box component="span" sx={{ color: tokens.color.onTableSoft }}>
            thinking…
          </Box>
        )}
      </Box>
    </Box>
  );
}

/** Count and places derive from the same two lists, so they can never disagree. */
export function ActedProgress({
  ids,
  done,
  verb,
  players,
  small = false,
}: {
  /** Everyone expected to act: the seated players, in roster order. */
  ids: readonly string[];
  /** Who already has (from the host view). */
  done: readonly string[];
  verb: string;
  players: readonly PublicPlayer[];
  small?: boolean;
}): ReactNode {
  const count = ids.filter((id) => done.includes(id)).length;
  const size = placeSize(ids.length, small);
  return (
    <Box
      component="section"
      aria-label="Who has acted"
      sx={{ display: 'flex', flexDirection: 'column', gap: 'clamp(14px, 1.4vw, 26px)' }}
    >
      <Typography sx={{ fontWeight: 700, fontSize: tvType.lead }}>
        {`${count} of ${ids.length} ${verb}`}
      </Typography>
      <Box
        component="ul"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'clamp(14px, 1.7vw, 32px)',
          m: 0,
          p: 0,
          listStyle: 'none',
        }}
      >
        {ids.map((id) => (
          <Place
            key={id}
            id={id}
            done={done.includes(id)}
            size={size}
            small={small}
            players={players}
          />
        ))}
      </Box>
    </Box>
  );
}
