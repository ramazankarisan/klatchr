import { Box, Button, InputAdornment, TextField, Typography } from '@mui/material';
import { type ReactNode, useState } from 'react';
import { clearOfCode, tvType } from '../components/board.js';
import { Icon } from '../components/icons.js';
import { PlayerTag, PlayerTile, anyWords, nameLines, panel } from '../components/pieces.js';
import { nameOf } from '../players.js';
import { playerMark, tokens } from '../tokens.js';
import type { PublicPlayer } from '../transport/types.js';
import type { PlayerViewProps } from './viewProps.js';

/**
 * Shared primitives for game views. The platform hosts many games against one design system
 * (design.md), so the prompt/name-tag/tally pieces live here and every game's Host/Player view
 * composes them, with no per-game re-styling.
 */

/** The running game's name, shown on the board + phone so players always know what
 * they're playing (B3). Null before a game is picked. */
export function GameLabel({ name }: { name: string | undefined }): ReactNode {
  if (name === undefined) {
    return null;
  }
  return (
    <Typography component="span" sx={{ fontSize: { xs: 18, md: tvType.body }, fontWeight: 650 }}>
      {name}
    </Typography>
  );
}

/** The question at the top of a phone, with an optional line under it. */
export function PhonePrompt({ text, note }: { text: string; note?: ReactNode }): ReactNode {
  return (
    <Box>
      <Typography variant="h2" sx={{ fontSize: tokens.type.title, lineHeight: 1.15, ...anyWords }}>
        {text}
      </Typography>
      {note === undefined ? null : (
        <Typography
          sx={{
            color: tokens.color.textSoft,
            fontSize: tokens.type.body,
            mt: 0.75,
            textWrap: 'balance',
          }}
        >
          {note}
        </Typography>
      )}
    </Box>
  );
}

/** A big board prompt, with an optional line under it saying what the room is doing. It scales
 * with the viewport (8.2, UX-1) so it reads across a room, clamped so it never gets tiny on a
 * phone-mirrored board nor overflows a wide projector. `compact` once the answers or results
 * below it are what the room reads. */
export function Prompt({
  text,
  note,
  compact = false,
}: { text: string; note?: ReactNode; compact?: boolean }): ReactNode {
  return (
    <Box sx={clearOfCode}>
      <Typography
        variant="h2"
        sx={{
          fontSize: compact ? 'clamp(28px, 2.9vw, 56px)' : 'clamp(34px, 4.1vw, 78px)',
          lineHeight: 1.1,
          ...anyWords,
        }}
      >
        {text}
      </Typography>
      {note === undefined ? null : (
        <Typography
          sx={{
            fontSize: tvType.body,
            color: tokens.color.textSoft,
            mt: 'clamp(4px, .5vw, 10px)',
          }}
        >
          {note}
        </Typography>
      )}
    </Box>
  );
}

/** A board view's parts, stacked with board-scale space between them, down the whole board. */
export function BoardStack({ children }: { children: ReactNode }): ReactNode {
  return (
    <Box
      sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 'clamp(14px, 1.4vw, 30px)' }}
    >
      {children}
    </Box>
  );
}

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
      <Box component="span" sx={nameLines}>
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

/** A phone reveal screen: "Round done" with your own number large (a 0 stays small), then the
 * game's own breakdown (answers, a tally, …) as children. */
export function PlayerResults({
  value,
  unit,
  children,
}: { value: number; unit: string; children: ReactNode }): ReactNode {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
      <Box sx={{ ...panel, display: 'flex', alignItems: 'center', gap: 2.5, p: '16px 20px' }}>
        {value > 0 ? (
          <Box component="span" sx={{ fontWeight: 750, fontSize: 72, lineHeight: 1 }}>
            {value}
          </Box>
        ) : null}
        <Box>
          <Typography variant="h2" sx={{ fontSize: tokens.type.heading, lineHeight: 1.15 }}>
            Round done
          </Typography>
          <Typography sx={{ color: tokens.color.textSoft, fontSize: tokens.type.body }}>
            You got {value} {unit}
          </Typography>
        </Box>
      </Box>
      {children}
    </Box>
  );
}

/** Wrap a game's host view: narrow the opaque view by phase, render it, else nothing.
 * Keeps every game's `HostView` free of the same null-guard boilerplate. */
export function gameHostView<V>(
  narrow: (view: unknown) => V | null,
  render: (v: V, players: readonly PublicPlayer[]) => ReactNode,
): (props: { view: unknown; players: readonly PublicPlayer[] }) => ReactNode {
  return ({ view, players }) => {
    const v = narrow(view);
    return v === null ? null : render(v, players);
  };
}

/** The player-view counterpart to {@link gameHostView} — narrow, then render with
 * the full player props (players, youId, onEvent). */
export function gamePlayerView<V>(
  narrow: (view: unknown) => V | null,
  render: (v: V, props: PlayerViewProps) => ReactNode,
): (props: PlayerViewProps) => ReactNode {
  return (props) => {
    const v = narrow(props.view);
    return v === null ? null : render(v, props);
  };
}

type TallyRow = { playerId: string; points: number };

// Past this many rows a board tally splits into two columns, so a full room fits a TV.
const ONE_COLUMN_MAX = 10;

/** A ranked horizontal bar per player (votes), in the player's colour. The bar's outline is
 * every vote cast, so its fill is the share that went to them. */
export function TallyBars({
  rows,
  players,
  board = false,
}: {
  rows: readonly TallyRow[];
  players: readonly PublicPlayer[];
  /** Board scale, for the shared screen. */
  board?: boolean;
}): ReactNode {
  const ranked = [...rows].sort((a, b) => b.points - a.points);
  const total = Math.max(
    1,
    ranked.reduce((sum, r) => sum + r.points, 0),
  );
  const split = board && ranked.length > ONE_COLUMN_MAX;
  const half = split ? Math.ceil(ranked.length / 2) : ranked.length;
  const columns = split ? [ranked.slice(0, half), ranked.slice(half)] : [ranked];
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          md: `repeat(${columns.length}, minmax(0, 1fr))`,
        },
        gap: 'clamp(8px, .8vw, 16px) clamp(20px, 2.2vw, 44px)',
        fontSize: split ? 'clamp(17px, 1.3vw, 25px)' : board ? tvType.lead : 18,
      }}
    >
      {columns.map((column) => (
        <Box
          key={column[0]?.playerId ?? 'empty'}
          sx={{
            display: 'grid',
            gridTemplateColumns: board
              ? 'fit-content(42%) minmax(0, 1fr) auto'
              : 'fit-content(52%) minmax(0, 1fr) auto',
            alignContent: 'space-around',
            alignItems: 'center',
            gap: split
              ? 'clamp(3px, .25vw, 6px) clamp(12px, 1vw, 20px)'
              : board
                ? 'clamp(6px, .6vw, 14px) clamp(12px, 1.2vw, 24px)'
                : '10px 14px',
          }}
        >
          {column.map((r) => (
            <TallyBar key={r.playerId} row={r} total={total} players={players} />
          ))}
        </Box>
      ))}
    </Box>
  );
}

function TallyBar({
  row,
  total,
  players,
}: { row: TallyRow; total: number; players: readonly PublicPlayer[] }): ReactNode {
  return (
    <Box sx={{ display: 'contents' }}>
      <PlayerTag id={row.playerId} players={players} />
      <Box
        sx={{
          height: '1.6em',
          overflow: 'hidden',
          borderRadius: '.4em',
          // No votes, no bar: an empty outline would read as a field.
          ...(row.points > 0
            ? { border: `2px solid ${tokens.color.line}`, backgroundColor: tokens.color.panel }
            : {}),
        }}
      >
        <Box
          sx={{
            height: '100%',
            width: `${(row.points / total) * 100}%`,
            backgroundColor: playerMark(row.playerId, players).color,
          }}
        />
      </Box>
      <Box
        component="span"
        sx={{
          fontWeight: 600,
          fontVariantNumeric: 'tabular-nums',
          textAlign: 'right',
          whiteSpace: 'nowrap',
          ...(row.points > 0 ? {} : { color: tokens.color.textSoft, fontWeight: 450 }),
        }}
      >
        {row.points} {row.points === 1 ? 'vote' : 'votes'}
      </Box>
    </Box>
  );
}

/** The seated players' ids, in roster order — the ones a phase waits on (spectators who
 * joined mid-round are not). Shared by every game's host progress. */
export function seatedIds(players: readonly PublicPlayer[]): string[] {
  return players.filter((p) => !p.spectator).map((p) => p.id);
}

/** A host view's "who has acted" list, read defensively: the phase guard only checks the
 * discriminant, so an off-shape view (field missing or not a list) reads as nobody yet —
 * the board never throws on it. */
export function actedIds(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
}
