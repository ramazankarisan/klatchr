import { Box, Button, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { tvType } from '../components/board.js';
import { CardBack, PlayerTag, face } from '../components/cards.js';
import { Icon } from '../components/icons.js';
import { type GameOption, gameCatalog } from '../games/registry.js';
import { playerBack, tokens } from '../tokens.js';
import type { ViewFrame } from '../transport/types.js';

/** The host's game choices (6.2): name, blurb, player range. The pick is the one that is a
 * card; the other stays an outline on the table. */
export function GamePicker({
  games,
  selectedId,
  onSelect,
}: {
  games: readonly GameOption[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}): ReactNode {
  return (
    <Box>
      <Typography
        variant="h2"
        sx={{ fontSize: tvType.title, lineHeight: 1, mb: 'clamp(14px, 1.3vw, 24px)' }}
      >
        Pick a game
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'clamp(12px, 1.1vw, 20px)' }}>
        {games.map((game) => {
          const sel = game.id === selectedId;
          return (
            <Button
              key={game.id}
              onClick={() => onSelect(game.id)}
              sx={{
                textAlign: 'left',
                alignItems: 'stretch',
                flexDirection: 'column',
                gap: 0.75,
                p: 'clamp(16px, 1.5vw, 28px)',
                fontWeight: 400,
                lineHeight: 1.35,
                color: tokens.color.onTable,
                borderRadius: `${tokens.radius.card}px`,
                border: `1.5px solid ${tokens.color.tableLine}`,
                '&:hover': { backgroundColor: tokens.color.tableDeep },
                ...(sel
                  ? { ...face, borderColor: 'transparent', '&:hover': { backgroundColor: '#fff' } }
                  : {}),
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  columnGap: 2,
                }}
              >
                <Typography variant="h3" sx={{ fontSize: tvType.title, lineHeight: 1.05 }}>
                  {game.name}
                </Typography>
                {sel ? (
                  <Box
                    component="span"
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.5,
                      fontWeight: 700,
                      fontSize: tvType.body,
                    }}
                  >
                    <Icon name="check" /> selected
                  </Box>
                ) : null}
              </Box>
              <Typography sx={{ fontSize: tvType.body, lineHeight: 1.35 }}>
                {game.description}
              </Typography>
              <Typography
                sx={{
                  fontSize: tvType.body,
                  color: sel ? tokens.color.inkSoft : tokens.color.onTableSoft,
                }}
              >
                {game.minPlayers}–{game.maxPlayers} players
              </Typography>
            </Button>
          );
        })}
      </Box>
    </Box>
  );
}

// Past this many players, whole cards no longer fit along the edge of the table.
const DEALT_MAX = 8;

const dealtSize = 'clamp(13px, 1.1vw, 22px)';

// The empty table shows this many places: the fewest any game can start with.
const EMPTY_PLACES = [0, 1, 2] as const;

/** Who is in the room, under the join code: a face-down card each, or name tags once the room
 * outgrows that (reads at 50, plan-9 §F2). Waiting players are dimmed. */
export function Roster({ frame }: { frame: ViewFrame }): ReactNode {
  // Cap comes from the picked game (8.2), never a hardcoded 50. Over the seat cap
  // it reads seats-vs-waiting (X2), not a nonsensical "15 / 12".
  const game = gameCatalog().find((g) => g.id === frame.selectedGameId);
  const n = frame.players.length;
  const count =
    n === 0
      ? 'Nobody here yet'
      : game === undefined
        ? `${n} in the room`
        : n > game.maxPlayers
          ? `${game.maxPlayers} playing · ${n - game.maxPlayers} waiting`
          : `${n} / ${game.maxPlayers} in the room`;
  const dealt = n <= DEALT_MAX;
  return (
    <Box>
      <Typography sx={{ fontSize: tvType.body, color: tokens.color.onTableSoft, mb: 1.5 }}>
        {count}
      </Typography>
      {n === 0 ? (
        <Box aria-hidden sx={{ display: 'flex', gap: 'clamp(14px, 1.7vw, 32px)' }}>
          {EMPTY_PLACES.map((i) => (
            <Box
              key={i}
              sx={{
                fontSize: dealtSize,
                width: '5em',
                height: '7em',
                borderRadius: '.6em',
                border: `2px dashed ${tokens.color.tableLine}`,
              }}
            />
          ))}
        </Box>
      ) : (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: dealt
              ? 'clamp(14px, 1.7vw, 32px)'
              : 'clamp(10px, 1vw, 18px) clamp(18px, 2vw, 36px)',
            fontSize: dealt ? 'clamp(18px, 1.5vw, 28px)' : 'clamp(17px, 1.35vw, 24px)',
          }}
        >
          {frame.players.map((p) =>
            dealt ? (
              <Box
                key={p.id}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 1,
                  maxWidth: '9em',
                  fontWeight: 700,
                  lineHeight: 1.15,
                  textAlign: 'center',
                  overflowWrap: 'anywhere',
                  opacity: p.spectator ? 0.6 : 1,
                }}
              >
                <CardBack back={playerBack(p.id, frame.players)} sx={{ fontSize: dealtSize }} />
                <span>{p.spectator ? `${p.nickname} · waiting` : p.nickname}</span>
              </Box>
            ) : (
              <Box key={p.id} sx={{ opacity: p.spectator ? 0.6 : 1 }}>
                <PlayerTag
                  id={p.id}
                  players={frame.players}
                  suffix={p.spectator ? ' · waiting' : ''}
                />
              </Box>
            ),
          )}
        </Box>
      )}
    </Box>
  );
}
