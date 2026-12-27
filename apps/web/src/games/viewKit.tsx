import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { clearOfCode, tv, tvType } from '../components/board.js';
import { PlayerTag, anyWords, panel } from '../components/pieces.js';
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
            ...anyWords,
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
          fontSize: compact ? tv(28, 2.9, 56) : tv(34, 4.1, 78),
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
            mt: tv(4, 0.5, 10),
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
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: tv(10, 1.4, 30) }}>
      {children}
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
          <Typography sx={{ fontSize: tokens.type.lead }}>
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
        fontSize: split ? tv(17, 1.3, 25) : board ? tvType.lead : 18,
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
