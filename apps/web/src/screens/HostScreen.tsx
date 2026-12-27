import { Box, Button, Typography } from '@mui/material';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { Board, tv, tvType } from '../components/board.js';
import { ConfirmDialog, confirmDialogFor } from '../components/confirmDialog.js';
import { Icon, type IconName } from '../components/icons.js';
import { RoundStandings } from '../components/standings.js';
import { Recover } from '../components/surface.js';
import { gameCatalog, viewsFor } from '../games/registry.js';
import { GameLabel, Prompt } from '../games/viewKit.js';
import type { Action, Transport, ViewFrame } from '../transport/types.js';
import { useScreen } from '../useScreen.js';
import { CustomizeQuestions } from './customizeQuestions.js';
import { GamePicker, Roster } from './hostLobby.js';
import { RoundLabel, joinHost } from './hostParts.js';
import { phaseAnnouncement } from './phaseLabel.js';

/** The host's one control button, resolved for any game from the current frame. */
function hostControl(frame: ViewFrame): { label: string; actions: readonly Action[] } {
  const gameId = frame.selectedGameId;
  if (frame.phase === 'LOBBY') {
    // A game must be picked first (selectGame, from the picker), and the room
    // must meet its minimum — otherwise core rejects startGame with no feedback.
    const game = gameCatalog().find((g) => g.id === gameId);
    const ready = game !== undefined && frame.players.length >= game.minPlayers;
    return { label: 'Start the round', actions: ready ? [{ type: 'startGame' }] : [] };
  }
  if (frame.phase === 'IN_GAME') {
    // Mid-round: the game's own advance step (never terminal here — the terminal
    // phase flips the room to SCORES). Only IN_GAME, so an aborted SCORES (gameState
    // left mid-round) never surfaces a stale "Show the results" that the server rejects (B5).
    const step = gameId === null ? null : (viewsFor(gameId)?.hostStep(frame.gameView) ?? null);
    if (step !== null && step.advance !== null) {
      return { label: step.label, actions: [{ type: 'gameEvent', event: step.advance }] };
    }
  }
  // SCORES (natural finish or host abort): run it back with the same game.
  return { label: 'New round', actions: gameId === null ? [] : [{ type: 'startGame' }] };
}

/** Why "Start the round" is disabled in the lobby (8.2) — no game picked, or too few
 * players for the picked game — so the host isn't left tapping a dead button. Null when
 * ready, or not in the lobby (the control speaks for itself elsewhere). */
function startHint(frame: ViewFrame): string | null {
  if (frame.phase !== 'LOBBY') {
    return null;
  }
  const game = gameCatalog().find((g) => g.id === frame.selectedGameId);
  if (game === undefined) {
    return 'Pick a game to begin.';
  }
  const need = game.minPlayers - frame.players.length;
  return need > 0
    ? `Need ${need} more ${need === 1 ? 'player' : 'players'} (min ${game.minPlayers}).`
    : null;
}

/** The icon of the host's primary button. */
function controlIcon(phase: ViewFrame['phase'], advancing: boolean): IconName {
  return phase === 'LOBBY' ? 'play' : advancing ? 'eye' : 'next';
}

// Board-scale buttons (UX-1): the primary is filled, the rest outlined.
const bigButton = {
  fontSize: tvType.button,
  minHeight: tv(48, 3.9, 72),
  px: 'clamp(20px, 1.8vw, 36px)',
} as const;

export function HostScreen({
  transport,
  onExit,
}: { transport: Transport; onExit: () => void }): ReactNode {
  const { frame, reconnecting, recover } = useScreen(transport, onExit, 'Back to start');
  // "Change game" re-opens the picker at the game-over screen; forget it once we leave.
  const [picking, setPicking] = useState(false);
  // F7: a confirm dialog gates the destructive host actions (end / change / leave).
  const [confirm, setConfirm] = useState<'end' | 'change' | 'leave' | null>(null);
  // F3: the editor reports "open with an empty list" so Start can be blocked.
  const [customizeBlocked, setCustomizeBlocked] = useState(false);
  const onCustomizeBlocked = useCallback((blocked: boolean) => setCustomizeBlocked(blocked), []);
  const phase = frame?.phase;
  useEffect(() => {
    if (phase !== 'SCORES') {
      setPicking(false);
    }
  }, [phase]);

  // A dead room (failed resume, closed room) recovers to the landing instead of a
  // stuck "Opening the room…" board.
  if (recover !== null) {
    return (
      <Board code="····">
        <Recover {...recover} />
      </Board>
    );
  }

  if (frame === null) {
    return (
      <Board code="····" hint="Opening the room…" reconnecting={reconnecting}>
        {null}
      </Board>
    );
  }
  const views = viewsFor(frame.selectedGameId);
  const send = (action: Action): void => transport.send(action);
  const over = frame.phase === 'SCORES'; // the round finished — game-over screen
  // F4: a set is the session — once the questions are spent (round has reached roundsTotal)
  // the game is over: no "New round", just the standings and the exits.
  const exhausted = over && frame.roundsTotal > 0 && frame.round >= frame.roundsTotal;
  const showPicker = frame.phase === 'LOBBY' || picking || views === null;
  // While the picker is open (incl. "Change game" at SCORES) the primary control is
  // a lobby "Start the round" for the (re)picked game — not the old game's step (B5).
  const controlFrame = showPicker ? { ...frame, phase: 'LOBBY' as const } : frame;
  const control = hostControl(controlFrame);
  // The dedicated game-over screen (the set is spent and we're not re-picking) drops the
  // primary control entirely; opening the picker ("Change game") brings a re-pick Start back.
  const gameOver = exhausted && !showPicker;
  // F3: Start is blocked while Customize is open with an empty list; after a spent set the
  // picker prompts a re-pick to start a fresh session. The most specific hint wins.
  const hint = customizeBlocked
    ? 'Add a question, or press Done to use the built-in ones.'
    : exhausted && showPicker
      ? 'Pick a game to play again.'
      : startHint(controlFrame);
  const game = gameCatalog().find((g) => g.id === frame.selectedGameId);
  const confirmProps = confirmDialogFor(confirm, frame.code, {
    end: () => send({ type: 'endGame' }),
    change: () => setPicking(true),
    leave: () => {
      send({ type: 'leave' });
      onExit();
    },
  });
  const roundOver = over && !picking;
  // Ended by the host mid-round: the game view would still say "thinking…". As on the phones.
  const cutShort = roundOver && views !== null && views.hostStep(frame.gameView).advance !== null;
  const secondary = {
    variant: 'outlined',
    size: 'large',
    color: 'inherit',
    sx: bigButton,
  } as const;
  // The primary button always ends the bar, so it never moves between phases or hints.
  // Closing the room starts it, as far as the bar allows from the button pressed every round.
  const controls = (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 2,
        flexWrap: 'wrap',
      }}
    >
      <Box
        sx={{ mr: 'auto', display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 2 }}
      >
        <Button
          {...secondary}
          startIcon={<Icon name="cross" />}
          onClick={() => setConfirm('leave')}
        >
          Close room
        </Button>
        {showPicker ? null : <GameLabel name={game?.name} />}
        {frame.round > 0 ? (
          <RoundLabel
            round={frame.round}
            total={frame.roundsTotal}
            over={over}
            exhausted={exhausted}
          />
        ) : null}
        {hint !== null ? <Typography sx={{ fontSize: tvType.body }}>{hint}</Typography> : null}
      </Box>
      {roundOver ? (
        <Button
          {...secondary}
          startIcon={<Icon name="swap" />}
          onClick={() => setConfirm('change')}
        >
          Change game
        </Button>
      ) : null}
      {frame.phase === 'IN_GAME' ? (
        <Button {...secondary} startIcon={<Icon name="stop" />} onClick={() => setConfirm('end')}>
          End round
        </Button>
      ) : null}
      {gameOver ? null : (
        <Button
          variant="contained"
          size="large"
          sx={bigButton}
          startIcon={<Icon name={controlIcon(controlFrame.phase, frame.phase === 'IN_GAME')} />}
          disabled={control.actions.length === 0 || customizeBlocked || (exhausted && showPicker)}
          onClick={() => {
            for (const action of control.actions) {
              send(action);
            }
          }}
        >
          {control.label}
        </Button>
      )}
    </Box>
  );
  return (
    <Board
      code={frame.code}
      // Code-first only in the real lobby; in-game the code sits small in the corner.
      joinHost={joinHost()}
      codeFirst={frame.phase === 'LOBBY'}
      below={<Roster frame={frame} />}
      reconnecting={reconnecting}
      announce={phaseAnnouncement(frame)}
      foot={controls}
    >
      {showPicker ? (
        // Between games the room code stands at the top right: the full-width cards start under it.
        <Box sx={frame.phase === 'LOBBY' ? {} : { pt: { md: tv(34, 2.7, 56) } }}>
          <GamePicker
            games={gameCatalog()}
            selectedId={frame.selectedGameId}
            onSelect={(id) => send({ type: 'selectGame', gameId: id })}
          >
            {views?.packs !== undefined && frame.selectedGameId !== null ? (
              <CustomizeQuestions
                key={frame.selectedGameId}
                code={frame.code}
                gameId={frame.selectedGameId}
                packs={views.packs}
                onConfigure={(next) => send({ type: 'configureGame', config: { prompts: next } })}
                onBlockedChange={onCustomizeBlocked}
              />
            ) : null}
          </GamePicker>
          {frame.phase === 'LOBBY' ? null : (
            <Box sx={{ mt: tv(14, 2, 40) }}>
              <Roster frame={frame} />
            </Box>
          )}
        </Box>
      ) : (
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: cutShort ? 'flex-start' : 'space-between',
            gap: cutShort ? tv(24, 4, 80) : tv(12, 1.7, 34),
          }}
        >
          {cutShort ? (
            <Prompt text="Round over" note="The host ended the round." />
          ) : (
            <views.Host view={frame.gameView} players={frame.players} />
          )}
          {roundOver ? (
            <RoundStandings
              round={frame.scores}
              session={frame.sessionScores}
              players={frame.players}
              title={exhausted ? 'Final standings' : 'Standings so far'}
              final={exhausted}
            />
          ) : null}
        </Box>
      )}
      {confirmProps !== null ? (
        <ConfirmDialog
          open
          title={confirmProps.title}
          body={confirmProps.body}
          confirmLabel={confirmProps.confirmLabel}
          danger={confirmProps.danger}
          onConfirm={() => {
            setConfirm(null);
            confirmProps.action();
          }}
          onCancel={() => setConfirm(null)}
        />
      ) : null}
    </Board>
  );
}
