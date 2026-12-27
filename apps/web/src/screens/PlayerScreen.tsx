import { Box, Typography } from '@mui/material';
import { type ReactNode, useCallback } from 'react';
import { PlayerTag, RoomCode } from '../components/pieces.js';
import { SessionStandings } from '../components/standings.js';
import { Phone, Recover } from '../components/surface.js';
import { gameCatalog, viewsFor } from '../games/registry.js';
import { GameLabel } from '../games/viewKit.js';
import { tokens } from '../tokens.js';
import { forgetPlayerSession } from '../transport/factory.js';
import type { Transport, ViewFrame } from '../transport/types.js';
import { useScreen } from '../useScreen.js';
import { phaseAnnouncement } from './phaseLabel.js';
import { PhoneLobby } from './phoneLobby.js';

/** The phone header: you (your tile and name; the wordmark in the waiting room, which shows you
 * larger below) and the room code. */
function Brand({ code, you }: { code: string; you?: ReactNode }): ReactNode {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        fontSize: tokens.type.lead,
      }}
    >
      {you ?? (
        <Typography variant="h3" component="p" sx={{ fontSize: tokens.type.heading }}>
          Klatchr
        </Typography>
      )}
      <RoomCode code={code} size="small" />
    </Box>
  );
}

/** A thin round-counter + your session rank on the phone (S6). */
function SessionLine({ frame, id }: { frame: ViewFrame; id: string }): ReactNode {
  if (frame.round < 1) {
    return null;
  }
  // Rank only among players still in the room (B6) — no ghost inflates "of N".
  const scores = frame.sessionScores.filter((s) => frame.players.some((p) => p.id === s.playerId));
  const mine = scores.find((s) => s.playerId === id)?.points ?? 0;
  const rank = 1 + scores.filter((s) => s.points > mine).length;
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        fontSize: tokens.type.body,
        color: tokens.color.textSoft,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <Box component="span">Round {frame.round}</Box>
      {scores.length > 0 ? (
        <Box component="span">
          Place {rank} of {scores.length} · {mine} {mine === 1 ? 'point' : 'points'}
        </Box>
      ) : null}
    </Box>
  );
}

function Centered({ title, body }: { title: string; body: string }): ReactNode {
  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 1,
      }}
    >
      <Typography variant="h2" sx={{ fontSize: tokens.type.title, lineHeight: 1.15 }}>
        {title}
      </Typography>
      <Typography sx={{ color: tokens.color.textSoft, fontSize: tokens.type.lead }}>
        {body}
      </Typography>
    </Box>
  );
}

/** This phone's own player id — the transport resolves it (host has none). */
function youId(frame: ViewFrame): string {
  return frame.viewer.role === 'player' ? frame.viewer.id : '';
}

export function PlayerScreen({
  transport,
  onExit,
}: { transport: Transport; onExit: () => void }): ReactNode {
  const { frame, reconnecting, live, recover } = useScreen(transport, onExit, 'Try another code');

  // One opaque seam: the game view builds its own event; the transport wraps it
  // in a `play`. Adding a game needs no new callback here.
  const onEvent = useCallback(
    (event: unknown) => {
      transport.send({ type: 'gameEvent', event });
    },
    [transport],
  );

  // A fatal error (bad code, full room, closed room) takes over the screen with a
  // way back — never the endless "Joining…" spinner. Non-fatal errors map to null.
  if (recover !== null) {
    return (
      <Phone>
        <Recover {...recover} />
      </Phone>
    );
  }

  if (frame === null) {
    return (
      <Phone reconnecting={reconnecting}>
        <Centered title="Joining…" body="Finding your seat." />
      </Phone>
    );
  }
  const id = youId(frame);
  const me = frame.players.find((p) => p.id === id);
  const views = viewsFor(frame.selectedGameId);
  const game = gameCatalog().find((g) => g.id === frame.selectedGameId);
  // Seat count comes from the running game (8.2), never a hardcoded 12.
  const seats = game?.maxPlayers;
  const play = (): ReactNode =>
    views === null ? null : (
      <views.Player view={frame.gameView} players={frame.players} youId={id} onEvent={onEvent} />
    );
  const announce = phaseAnnouncement(frame);
  // What is being played and where you stand, on one line. Nothing to say before a game is picked.
  const gameLine =
    game === undefined && frame.round < 1 ? null : (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          columnGap: 2,
          borderTop: `2px solid ${tokens.color.lineSoft}`,
          pt: 1.25,
        }}
      >
        <GameLabel name={game?.name} />
        <SessionLine frame={frame} id={id} />
      </Box>
    );
  const header = (
    <>
      <Brand code={frame.code} you={<PlayerTag id={id} players={frame.players} />} />
      {gameLine}
    </>
  );

  // B1: at SCORES the round is over. A natural finish left the game on reveal/results
  // (its terminal step) — keep showing it, that's your result. A host abort left it
  // mid-round, so show a "that's a wrap" instead of the stale form. Standings either way.
  if (frame.phase === 'SCORES') {
    const terminal = views !== null && views.hostStep(frame.gameView).advance === null;
    const anyScores = frame.sessionScores.some((s) =>
      frame.players.some((p) => p.id === s.playerId),
    );
    return (
      <Phone reconnecting={reconnecting} announce={announce}>
        {header}
        {terminal ? play() : <Centered title="Round over" body="The host ended the round." />}
        {anyScores ? (
          <SessionStandings
            scores={frame.sessionScores}
            players={frame.players}
            title="Standings"
          />
        ) : null}
      </Phone>
    );
  }
  if (frame.phase === 'LOBBY') {
    // The waiting room (UX-2): the header (code, and between rounds the game and
    // session line; "Next up" names the game before that), then its own top row: you and Leave room.
    return (
      <Phone reconnecting={reconnecting} announce={announce}>
        <Brand code={frame.code} />
        {frame.round < 1 ? null : gameLine}
        <PhoneLobby
          code={frame.code}
          youId={id}
          players={frame.players}
          game={game}
          onLeave={() => {
            // A deliberate leave gives the seat up: tell the room, then App disposes this
            // transport on the way back to the join form. Forget the resume secret only if
            // the leave really went out — on a link that is not live it is only queued, and
            // dispose drops it, so the seat lingers for the grace and the kept token can
            // still reclaim it.
            transport.send({ type: 'leave' });
            if (live) {
              forgetPlayerSession(frame.code);
            }
            onExit();
          }}
        />
      </Phone>
    );
  }
  return (
    <Phone reconnecting={reconnecting} announce={announce}>
      {header}
      {me?.spectator === true ? (
        <Centered
          title="You’re up next round"
          body={`This round is full${seats !== undefined ? ` (${seats} seats)` : ''}. You’ll join in when the host starts again.`}
        />
      ) : views === null ? (
        <Centered title="Waiting" body="The host is setting up." />
      ) : (
        play()
      )}
    </Phone>
  );
}
