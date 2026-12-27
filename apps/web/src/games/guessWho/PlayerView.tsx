import { Box, Button, TextField, Typography } from '@mui/material';
import { type ReactNode, useState } from 'react';
import { Icon } from '../../components/icons.js';
import { PlayerTag, anyWords, fillIn, inColor, panel } from '../../components/pieces.js';
import { nameOf } from '../../players.js';
import { playerMark, tokens } from '../../tokens.js';
import type { PublicPlayer } from '../../transport/types.js';
import { NamePicker } from '../namePicker.js';
import { PhoneProgress } from '../phoneProgress.js';
import { PhonePrompt, PlayerResults, gamePlayerView } from '../viewKit.js';
import { type GuessPlayerView, type RevealView, asPlayerView } from './frames.js';

function CollectPhone({
  prompt,
  youSubmitted,
  youSkipped,
  submittedCount,
  total,
  onSubmit,
  onSkip,
}: {
  prompt: string;
  youSubmitted: boolean;
  youSkipped: boolean;
  submittedCount: number;
  total: number;
  onSubmit: (text: string) => void;
  onSkip: () => void;
}): ReactNode {
  const [text, setText] = useState('');
  const trimmed = text.trim();
  // B4: skip is now a real event the host sees — `youSkipped` comes from the frame,
  // not local state, so a reload keeps the skipped state and the host counts you done.
  const done = youSubmitted || youSkipped;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, flex: 1 }}>
      <PhonePrompt text={prompt} note="Nobody sees who wrote it until the reveal." />
      {done ? (
        <>
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2.5,
            }}
          >
            {youSubmitted ? (
              <Box
                component="span"
                sx={{
                  ...panel,
                  display: 'inline-flex',
                  p: 2.5,
                  borderRadius: '24px',
                  fontSize: 56,
                }}
              >
                <Icon name="check" />
              </Box>
            ) : null}
            <Typography
              sx={{ fontWeight: 650, fontSize: tokens.type.heading, textAlign: 'center' }}
            >
              {youSubmitted ? 'Your answer is in.' : 'Skipped. You’ll still guess.'}
            </Typography>
          </Box>
          {/* UX-2: how far the room has got: a count, never who (the view has no ids). */}
          <PhoneProgress
            done={submittedCount}
            total={total}
            verb="answered"
            next="Look up at the big screen when the answers appear."
          />
        </>
      ) : (
        <Box
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(trimmed);
          }}
          sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1 }}
        >
          <TextField
            label="Your answer"
            value={text}
            onChange={(e) => setText(e.target.value)}
            multiline
            minRows={5}
            sx={{
              '& .MuiOutlinedInput-root': { fontSize: tokens.type.lead, lineHeight: 1.35, p: 2 },
            }}
          />
          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={trimmed === ''}
            startIcon={<Icon name="send" />}
          >
            Send answer
          </Button>
          <Button
            variant="outlined"
            color="inherit"
            size="large"
            fullWidth
            onClick={onSkip}
            sx={{ backgroundColor: 'transparent' }}
          >
            Skip, I’ll just guess this round
          </Button>
        </Box>
      )}
    </Box>
  );
}

/** One answer on the phone, with what you can do or see about its author below. Its outline takes
 * the colour of whoever stands under it. */
function AnswerPanel({
  text,
  borderColor = tokens.color.line,
  foot,
  children,
}: {
  text: string;
  borderColor?: string;
  /** The author's strip, along the bottom edge. */
  foot?: ReactNode;
  children: ReactNode;
}): ReactNode {
  return (
    <Box sx={{ ...panel, borderColor, overflow: 'hidden' }}>
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Typography
          sx={{ fontWeight: 600, fontSize: tokens.type.heading, lineHeight: 1.2, ...anyWords }}
        >
          {text}
        </Typography>
        {children}
      </Box>
      {foot}
    </Box>
  );
}

function GuessPhone({
  v,
  players,
  youId,
  onGuess,
}: {
  v: GuessPlayerView;
  players: readonly PublicPlayer[];
  youId: string;
  onGuess: (cardId: string, author: string) => void;
}): ReactNode {
  const [openCard, setOpenCard] = useState<string | null>(null);
  const candidates = v.candidates.filter((id) => id !== youId);
  const guessable = v.cards.filter((card) => card.id !== v.yourCardId);
  const named = guessable.filter((card) => v.myGuesses[card.id] !== undefined).length;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
      {/* F8: keep the question in front of the guesser; it's otherwise only on the board. */}
      <PhonePrompt
        text={v.prompt}
        note={`Who wrote each answer? ${named} of ${guessable.length} named`}
      />
      {v.cards.map((card) => {
        if (card.id === v.yourCardId) {
          return (
            <AnswerPanel key={card.id} text={card.text}>
              <Typography sx={{ color: tokens.color.textSoft }}>Your answer</Typography>
            </AnswerPanel>
          );
        }
        const author = v.myGuesses[card.id];
        // The picker wins when open, so a placed guess can be re-opened and changed.
        return (
          <AnswerPanel
            key={card.id}
            text={card.text}
            borderColor={
              openCard === card.id
                ? tokens.color.text
                : author === undefined
                  ? tokens.color.line
                  : playerMark(author, players).color
            }
          >
            {openCard === card.id ? (
              <NamePicker
                candidates={candidates}
                players={players}
                columns={candidates.some((id) => nameOf(id, players).length > 8) ? 2 : 3}
                onPick={(a) => {
                  onGuess(card.id, a);
                  setOpenCard(null);
                }}
              />
            ) : author !== undefined ? (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 1.5,
                  fontSize: tokens.type.heading,
                }}
              >
                <PlayerTag id={author} players={players} />
                <Button
                  variant="outlined"
                  color="inherit"
                  startIcon={<Icon name="swap" />}
                  onClick={() => setOpenCard(card.id)}
                  aria-label={`Change your guess, ${nameOf(author, players)}`}
                  sx={{ flex: '0 0 auto', px: 2, fontSize: tokens.type.body }}
                >
                  Change
                </Button>
              </Box>
            ) : (
              <Button
                variant="outlined"
                color="inherit"
                startIcon={<Icon name="people" />}
                onClick={() => setOpenCard(card.id)}
                sx={{ minHeight: 56, fontSize: tokens.type.body }}
              >
                Choose a name
              </Button>
            )}
          </AnswerPanel>
        );
      })}
    </Box>
  );
}

/** F9: your own pick vs. the truth for one revealed card. */
function YourGuess({
  own,
  right,
  guess,
  players,
}: {
  own: boolean;
  right: boolean;
  guess: string | undefined;
  players: readonly PublicPlayer[];
}): ReactNode {
  if (own || guess === undefined) {
    return (
      <Typography sx={{ color: tokens.color.textSoft }}>
        {own ? 'Your answer' : 'You didn’t name this one'}
      </Typography>
    );
  }
  return (
    <Typography
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.75,
        fontSize: tokens.type.body,
        fontWeight: 600,
        color: right ? tokens.color.good : tokens.color.bad,
      }}
    >
      <Icon name={right ? 'check' : 'cross'} />
      <Box component="span" sx={anyWords}>
        You guessed {nameOf(guess, players)}
      </Box>
    </Typography>
  );
}

function RevealPhone({
  v,
  players,
  youId,
}: { v: RevealView; players: readonly PublicPlayer[]; youId: string }): ReactNode {
  const points = v.scores.find((s) => s.playerId === youId)?.points ?? 0;
  return (
    <PlayerResults value={points} unit="correct this round">
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Typography
          variant="h3"
          sx={{ fontSize: tokens.type.heading, lineHeight: 1.1, ...anyWords }}
        >
          {v.prompt}
        </Typography>
        {v.cards.map((card) => (
          <AnswerPanel
            key={card.id}
            text={card.text}
            borderColor={playerMark(card.authorId, players).color}
            foot={
              <Box
                sx={{
                  ...inColor(card.authorId, players),
                  ...fillIn,
                  p: '7px 16px',
                  fontWeight: 700,
                  fontSize: tokens.type.heading,
                  lineHeight: 1.2,
                  ...anyWords,
                }}
              >
                {nameOf(card.authorId, players)}
              </Box>
            }
          >
            <YourGuess
              own={card.authorId === youId}
              right={v.myGuesses?.[card.id] === card.authorId}
              guess={v.myGuesses?.[card.id]}
              players={players}
            />
          </AnswerPanel>
        ))}
      </Box>
    </PlayerResults>
  );
}

export const PlayerView = gamePlayerView(asPlayerView, (v, { players, youId, onEvent }) => {
  if (v.phase === 'collect') {
    return (
      <CollectPhone
        prompt={v.prompt}
        youSubmitted={v.youSubmitted}
        youSkipped={v.youSkipped}
        submittedCount={v.submittedCount}
        total={v.total}
        onSubmit={(text) => onEvent({ type: 'submit', text })}
        onSkip={() => onEvent({ type: 'skip' })}
      />
    );
  }
  if (v.phase === 'guess') {
    return (
      <GuessPhone
        v={v}
        players={players}
        youId={youId}
        onGuess={(cardId, author) => onEvent({ type: 'guess', cardId, author })}
      />
    );
  }
  return <RevealPhone v={v} players={players} youId={youId} />;
});
