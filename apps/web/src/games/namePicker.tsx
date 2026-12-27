import { Box, Button, InputAdornment, TextField, Typography } from '@mui/material';
import { type ReactNode, useState } from 'react';
import { Icon } from '../components/icons.js';
import { PlayerTile, nameLines, nameSize, panel } from '../components/pieces.js';
import { nameOf } from '../players.js';
import { tokens } from '../tokens.js';
import type { PublicPlayer } from '../transport/types.js';

/** A tappable name, a candidate in a picker; `selected` outlines it and ticks it. With `stacked`
 * the tile sits over the name, large; without, beside it, so a big room stays short to scroll. */
function NameChip({
  id,
  players,
  stacked,
  selected = false,
  onClick,
}: {
  id: string;
  players: readonly PublicPlayer[];
  stacked: boolean;
  selected?: boolean;
  onClick: () => void;
}): ReactNode {
  return (
    <Button
      onClick={onClick}
      color="inherit"
      aria-pressed={selected || undefined}
      sx={{
        ...panel,
        position: 'relative',
        flexDirection: stacked ? 'column' : 'row',
        justifyContent: stacked ? 'center' : 'flex-start',
        gap: 1,
        minHeight: 56,
        minWidth: 0,
        p: stacked ? '12px 6px 10px' : '6px 10px',
        fontSize: tokens.type.body,
        lineHeight: 1.15,
        textAlign: stacked ? 'center' : 'left',
        '&:hover': { backgroundColor: tokens.color.control },
        ...(selected
          ? { borderColor: tokens.color.text, boxShadow: `inset 0 0 0 2px ${tokens.color.text}` }
          : {}),
      }}
    >
      <PlayerTile id={id} players={players} sx={{ fontSize: stacked ? 24 : 18 }} />
      <Box component="span" sx={{ ...nameLines, fontSize: nameSize(nameOf(id, players)) }}>
        {nameOf(id, players)}
      </Box>
      {selected ? (
        <Box
          component="span"
          sx={{
            display: 'inline-flex',
            fontSize: tokens.type.heading,
            ...(stacked ? { position: 'absolute', top: 8, right: 8 } : { ml: 'auto' }),
          }}
        >
          <Icon name="check" />
        </Box>
      ) : null}
    </Button>
  );
}

// Up to this many names the picker shows large tiles; past it, compact rows.
const STACKED_MAX = 8;

/** A search field over the names; `selectedId` is outlined and ticked. One tap → onPick. */
export function NamePicker({
  candidates,
  players,
  selectedId,
  columns = 2,
  onPick,
}: {
  candidates: readonly string[];
  players: readonly PublicPlayer[];
  selectedId?: string | undefined;
  /** Tiles per row in a small room. */
  columns?: 2 | 3;
  onPick: (id: string) => void;
}): ReactNode {
  const [search, setSearch] = useState('');
  const q = search.trim().toLowerCase();
  const stacked = candidates.length <= STACKED_MAX;
  const shown = candidates.filter((id) => nameOf(id, players).toLowerCase().includes(q));
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <TextField
        label="Search names"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment
                position="start"
                sx={{ color: tokens.color.textSoft, fontSize: tokens.type.heading }}
              >
                <Icon name="search" />
              </InputAdornment>
            ),
          },
        }}
        // Quieter than the names it filters.
        sx={{
          '& .MuiOutlinedInput-root': { color: 'inherit', backgroundColor: tokens.color.well },
          '& .MuiOutlinedInput-input': { py: 1.25 },
        }}
      />
      {shown.length === 0 ? <Typography>No name matches “{search.trim()}”.</Typography> : null}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${stacked ? columns : 2}, minmax(0, 1fr))`,
          gap: 1,
        }}
      >
        {shown.map((id) => (
          <NameChip
            key={id}
            id={id}
            players={players}
            stacked={stacked}
            selected={id === selectedId}
            onClick={() => onPick(id)}
          />
        ))}
      </Box>
    </Box>
  );
}
