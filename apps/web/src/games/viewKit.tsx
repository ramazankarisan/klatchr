import { Box, Button, TextField, Typography } from '@mui/material';
import { type ReactNode, useState } from 'react';
import { tvType } from '../components/board.js';
import { PlayerTag, face } from '../components/cards.js';
import { Icon } from '../components/icons.js';
import { nameOf } from '../players.js';
import { tokens } from '../tokens.js';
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
    <Typography component="span" sx={{ fontSize: { xs: 17, md: tvType.lead }, fontWeight: 700 }}>
      {name}
    </Typography>
  );
}

/** The question at the top of a phone, with an optional line under it. */
export function PhonePrompt({ text, note }: { text: string; note?: ReactNode }): ReactNode {
  return (
    <Box>
      <Typography variant="h2" sx={{ fontSize: 32, lineHeight: 1.05 }}>
        {text}
      </Typography>
      {note === undefined ? null : (
        <Typography sx={{ color: tokens.color.onTableSoft, fontSize: 17, mt: 1 }}>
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
    <Box>
      <Typography
        variant="h2"
        sx={{
          fontSize: compact ? 'clamp(30px, 3.3vw, 60px)' : 'clamp(38px, 5vw, 88px)',
          lineHeight: 1,
          maxWidth: compact ? '40ch' : '27ch',
        }}
      >
        {text}
      </Typography>
      {note === undefined ? null : (
        <Typography
          sx={{
            fontSize: tvType.lead,
            color: tokens.color.onTableSoft,
            mt: 'clamp(8px, .9vw, 16px)',
          }}
        >
          {note}
        </Typography>
      )}
    </Box>
  );
}

/** A board view's parts, stacked with board-scale space between them. */
export function BoardStack({ children }: { children: ReactNode }): ReactNode {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'clamp(20px, 2.1vw, 46px)' }}>
      {children}
    </Box>
  );
}

/** A tappable name, a candidate in a picker; `selected` fills it. Reads on the table and on a
 * card alike, since it takes its ink from the ground. */
function NameChip({
  id,
  players,
  selected = false,
  onClick,
}: {
  id: string;
  players: readonly PublicPlayer[];
  selected?: boolean;
  onClick: () => void;
}): ReactNode {
  return (
    <Button
      onClick={onClick}
      color="inherit"
      aria-pressed={selected || undefined}
      sx={{
        justifyContent: 'flex-start',
        minHeight: 52,
        px: 1.25,
        fontSize: 17,
        lineHeight: 1.15,
        textAlign: 'left',
        overflowWrap: 'anywhere',
        border: '1.5px solid color-mix(in srgb, currentColor 45%, transparent)',
        ...(selected
          ? {
              color: tokens.color.ink,
              backgroundColor: tokens.color.action,
              borderColor: tokens.color.action,
              '&:hover': { backgroundColor: tokens.color.action },
            }
          : {}),
      }}
    >
      <PlayerTag id={id} players={players} />
      {selected ? (
        <Box component="span" sx={{ ml: 'auto', pl: 0.5, display: 'inline-flex' }}>
          <Icon name="check" />
        </Box>
      ) : null}
    </Button>
  );
}

/** A search field over the names; `selectedId` fills its name. One tap → onPick. */
export function NamePicker({
  candidates,
  players,
  selectedId,
  onPick,
}: {
  candidates: readonly string[];
  players: readonly PublicPlayer[];
  selectedId?: string | undefined;
  onPick: (id: string) => void;
}): ReactNode {
  const [search, setSearch] = useState('');
  const q = search.trim().toLowerCase();
  const shown = candidates.filter((id) => nameOf(id, players).toLowerCase().includes(q));
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <TextField
        label="Search names"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        // Quieter than the names it filters: an outline in the ground's own ink.
        sx={{
          '& .MuiOutlinedInput-root': { color: 'inherit', backgroundColor: 'transparent' },
          '& .MuiOutlinedInput-input': { py: 1.25 },
          '& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline': {
            borderColor: 'color-mix(in srgb, currentColor 45%, transparent)',
          },
        }}
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
        {shown.map((id) => (
          <NameChip
            key={id}
            id={id}
            players={players}
            selected={id === selectedId}
            onClick={() => onPick(id)}
          />
        ))}
      </Box>
    </Box>
  );
}

/** A phone reveal screen: "Round done" with your own number on a card, then the
 * game's own breakdown (cards, a tally, …) as children. */
export function PlayerResults({
  value,
  unit,
  children,
}: { value: number; unit: string; children: ReactNode }): ReactNode {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
        <Box
          sx={{
            ...face,
            flex: '0 0 auto',
            minWidth: 84,
            height: 116,
            px: 1,
            display: 'grid',
            placeItems: 'center',
            fontFamily: tokens.font.display,
            fontWeight: 700,
            fontSize: 72,
            lineHeight: 1,
          }}
        >
          {value}
        </Box>
        <Box>
          <Typography variant="h2" sx={{ fontSize: 32, lineHeight: 1.05 }}>
            Round done
          </Typography>
          <Typography sx={{ color: tokens.color.onTableSoft, fontSize: 18, mt: 0.5 }}>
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

/** A ranked horizontal bar per player (votes/points); the leaders in the action blue. */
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
  const max = Math.max(1, ...ranked.map((r) => r.points));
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
        alignItems: 'start',
        gap: 'clamp(8px, .8vw, 16px) clamp(24px, 3vw, 60px)',
        fontSize: split ? tvType.body : board ? tvType.lead : 18,
      }}
    >
      {columns.map((column) => (
        <TallyColumn
          key={column[0]?.playerId ?? 'empty'}
          rows={column}
          max={max}
          players={players}
          board={board}
        />
      ))}
    </Box>
  );
}

function TallyColumn({
  rows,
  max,
  players,
  board,
}: {
  rows: readonly TallyRow[];
  max: number;
  players: readonly PublicPlayer[];
  board: boolean;
}): ReactNode {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'fit-content(45%) minmax(0, 1fr) auto',
        alignItems: 'center',
        gap: board ? 'clamp(8px, .8vw, 16px) clamp(16px, 1.6vw, 32px)' : '10px 16px',
      }}
    >
      {rows.map((r) => {
        const win = r.points === max; // all tied leaders (F5 co-winners); max is at least 1
        return (
          <Box key={r.playerId} sx={{ display: 'contents' }}>
            <Box component="span" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>
              {nameOf(r.playerId, players)}
            </Box>
            <Box
              sx={{
                height: '1.1em',
                minWidth: 2,
                width: `${(r.points / max) * 100}%`,
                borderRadius: '3px',
                backgroundColor: win ? tokens.color.action : tokens.color.tableLine,
              }}
            />
            <Box
              component="span"
              sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}
            >
              {r.points}
            </Box>
          </Box>
        );
      })}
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
