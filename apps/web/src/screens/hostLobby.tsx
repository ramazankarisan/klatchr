import { Box, Button, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { tv, tvType } from '../components/board.js';
import { Icon, type IconName } from '../components/icons.js';
import { PlayerTag, PlayerTile, nameLines, panel } from '../components/pieces.js';
import { BoardHowTo } from '../games/howTo.js';
import { type GameOption, gameCatalog } from '../games/registry.js';
import { tokens } from '../tokens.js';
import type { ViewFrame } from '../transport/types.js';

const gameIcon: Record<string, IconName> = { 'guess-who': 'speech', 'most-likely-to': 'people' };

/** One game: a button that picks it, and once picked how it plays and its own setup (`children`). */
function GameCard({
  game,
  picked,
  onSelect,
  children,
}: { game: GameOption; picked: boolean; onSelect: () => void; children: ReactNode }): ReactNode {
  return (
    <Box
      sx={{
        ...panel,
        ...(picked ? { boxShadow: `0 0 0 3px ${tokens.color.text}` } : {}),
        // Editing the questions takes the room of the how-to-play steps.
        '&:has([aria-expanded="true"]) section': { display: 'none' },
      }}
    >
      <Button
        fullWidth
        color="inherit"
        aria-pressed={picked}
        onClick={onSelect}
        sx={{
          flexDirection: 'column',
          alignItems: 'stretch',
          gap: 0.75,
          p: `${tv(10, 1.3, 26)} clamp(14px, 1.4vw, 26px)`,
          textAlign: 'left',
          fontWeight: 450,
          fontSize: tvType.body,
          lineHeight: 1.35,
          '&:hover': { backgroundColor: picked ? 'transparent' : tokens.color.control },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '.45em', fontSize: tvType.title }}>
          <Icon name={gameIcon[game.id] ?? 'play'} />
          <Typography variant="h3" sx={{ fontSize: 'inherit', lineHeight: 1.1 }}>
            {game.name}
          </Typography>
          <Box component="span" sx={{ fontSize: tvType.body, color: tokens.color.textSoft }}>
            {game.minPlayers} to {game.maxPlayers} players
          </Box>
          {picked ? (
            <Box
              component="span"
              sx={{
                ml: 'auto',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '.3em',
                fontSize: tvType.body,
                fontWeight: 650,
              }}
            >
              <Icon name="check" /> selected
            </Box>
          ) : null}
        </Box>
        {picked ? null : <span>{game.description}</span>}
      </Button>
      {picked ? (
        <Box sx={{ px: 'clamp(14px, 1.4vw, 26px)', pb: tv(10, 1.3, 26) }}>
          {game.howTo.length > 0 ? <BoardHowTo game={game} /> : null}
          {children}
        </Box>
      ) : null}
    </Box>
  );
}

/** The host's game choices (6.2): name, blurb, player range. The pick opens up. */
export function GamePicker({
  games,
  selectedId,
  onSelect,
  children,
}: {
  games: readonly GameOption[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** The picked game's setup. */
  children?: ReactNode;
}): ReactNode {
  return (
    <Box>
      <Typography variant="h2" sx={{ fontSize: tvType.title, lineHeight: 1.1, mb: tv(6, 0.9, 16) }}>
        Pick a game
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: tv(8, 1, 20) }}>
        {games.map((game) => (
          <GameCard
            key={game.id}
            game={game}
            picked={game.id === selectedId}
            onSelect={() => onSelect(game.id)}
          >
            {children}
          </GameCard>
        ))}
      </Box>
    </Box>
  );
}

// Up to this many players get a large card each in one row; past it, names in compact rows.
const LARGE_MAX = 6;
const PLACES = [0, 1, 2, 3, 4, 5] as const;

/** Who is in the room, along the foot of the lobby: a card each, with the free places in the first
 * row outlined, or compact name rows once the room outgrows that (reads at 50, plan-9 §F2).
 * Waiting players are dimmed. */
export function Roster({ frame }: { frame: ViewFrame }): ReactNode {
  // Cap comes from the picked game (8.2), never a hardcoded 50. Over the seat cap
  // it reads seats-vs-waiting (X2), not a nonsensical "15 of 12".
  const game = gameCatalog().find((g) => g.id === frame.selectedGameId);
  const n = frame.players.length;
  const count =
    n === 0
      ? 'Nobody here yet. Players join on their phones.'
      : game === undefined
        ? `${n} in the room`
        : n > game.maxPlayers
          ? `${game.maxPlayers} playing, ${n - game.maxPlayers} waiting`
          : `${n} of ${game.maxPlayers} in the room`;
  const large = n <= LARGE_MAX;
  return (
    <Box>
      <Typography variant="h2" sx={{ fontSize: tvType.body, lineHeight: 1.2, mb: tv(6, 0.9, 16) }}>
        {count}
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            sm: 'repeat(3, minmax(0, 1fr))',
            md: `repeat(${n > 12 ? 8 : 6}, minmax(0, 1fr))`,
          },
          gap: large ? 'clamp(10px, 1vw, 18px)' : 'clamp(6px, .6vw, 12px)',
        }}
      >
        {frame.players.map((p) => {
          const name = p.spectator ? `${p.nickname} (waiting)` : p.nickname;
          const dim = p.spectator ? { opacity: 0.65 } : {};
          return large ? (
            <Box key={p.id} sx={{ ...panel, ...place, ...dim }}>
              <PlayerTile id={p.id} players={frame.players} sx={{ fontSize: '1.6em' }} />
              <Box
                component="span"
                sx={{
                  ...nameLines,
                  fontWeight: 600,
                  // One line on a short laptop window, so the row stays above the bar.
                  '@media (max-height: 899px)': { WebkitLineClamp: 1 },
                }}
              >
                {name}
              </Box>
            </Box>
          ) : (
            <Box
              key={p.id}
              sx={{
                ...panel,
                display: 'flex',
                alignItems: 'center',
                p: '.35em .5em',
                fontSize: n > 12 ? tv(15, 1.15, 23) : tv(17, 1.35, 25),
                ...dim,
              }}
            >
              <PlayerTag
                id={p.id}
                players={frame.players}
                suffix={p.spectator ? ' (waiting)' : ''}
              />
            </Box>
          );
        })}
        {large
          ? PLACES.slice(n).map((i) => (
              <Box
                key={i}
                aria-hidden
                sx={{
                  ...place,
                  border: `2px dashed ${tokens.color.lineSoft}`,
                  borderRadius: panel.borderRadius,
                }}
              />
            ))
          : null}
      </Box>
    </Box>
  );
}

const place = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '.45em',
  minHeight: 'clamp(68px, min(13vw, 24vh - 75px), 187px)',
  p: '.6em',
  // Fills the height the window has spare: on a short laptop screen the whole row stays above the bar.
  fontSize: 'clamp(17px, min(2.2vw, 3.9vh - 11px), 32px)',
  lineHeight: 1.1,
  textAlign: 'center',
} as const;
