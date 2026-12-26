import { Box, Button, TextField, Typography } from '@mui/material';
import { type ReactNode, useState } from 'react';
import { CardBack, PlayerTag, face } from '../../components/cards.js';
import { Icon } from '../../components/icons.js';
import { nameOf } from '../../players.js';
import { type Back, playerBack, tokens } from '../../tokens.js';
import type { PublicPlayer } from '../../transport/types.js';
import { PhoneProgress } from '../phoneProgress.js';
import { NamePicker, PhonePrompt, PlayerResults, gamePlayerView } from '../viewKit.js';
import { type GuessPlayerView, type RevealView, asPlayerView } from './frames.js';

function CollectPhone({
  back,
  prompt,
  youSubmitted,
  youSkipped,
  submittedCount,
  total,
  onSubmit,
  onSkip,
}: {
  back: Back;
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
            {youSubmitted ? <CardBack back={back} sx={{ fontSize: 30 }} /> : null}
            <Typography sx={{ fontWeight: 700, fontSize: 21, textAlign: 'center' }}>
              {youSubmitted ? 'Your answer is in, face down.' : 'Skipped. You’ll still guess.'}
            </Typography>
          </Box>
          {/* UX-2: how far the room has got: a count, never who (the view has no ids). */}
          <PhoneProgress
            done={submittedCount}
            total={total}
            verb="answered"
            next="Look up at the big screen when the cards appear."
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
            sx={{ '& .MuiOutlinedInput-root': { fontSize: 21, lineHeight: 1.35, p: 2 } }}
          />
          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={trimmed === ''}
          >
            Send answer
          </Button>
          <Button variant="text" color="inherit" onClick={onSkip} sx={{ fontWeight: 600 }}>
            Skip, I’ll just guess this round
          </Button>
        </Box>
      )}
    </Box>
  );
}

/** One answer, face up on the phone, with what you can do or see about its author below. */
function AnswerCard({ text, children }: { text: string; children: ReactNode }): ReactNode {
  return (
    <Box sx={{ ...face, p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Typography
        sx={{
          fontFamily: tokens.font.display,
          fontWeight: 700,
          fontSize: 25,
          lineHeight: 1.1,
          overflowWrap: 'anywhere',
        }}
      >
        {text}
      </Typography>
      {children}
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
        note={`Who wrote each card? ${named} of ${guessable.length} named`}
      />
      {v.cards.map((card) => {
        if (card.id === v.yourCardId) {
          return (
            <AnswerCard key={card.id} text={card.text}>
              <Typography sx={{ color: tokens.color.inkSoft }}>Your card</Typography>
            </AnswerCard>
          );
        }
        const author = v.myGuesses[card.id];
        // The picker wins when open, so a placed guess can be re-opened and changed.
        return (
          <AnswerCard key={card.id} text={card.text}>
            {openCard === card.id ? (
              <NamePicker
                candidates={candidates}
                players={players}
                onPick={(a) => {
                  onGuess(card.id, a);
                  setOpenCard(null);
                }}
              />
            ) : author !== undefined ? (
              <Button
                onClick={() => setOpenCard(card.id)}
                sx={{
                  justifyContent: 'flex-start',
                  px: 1.5,
                  minHeight: 52,
                  fontSize: 17,
                  color: tokens.color.ink,
                  backgroundColor: tokens.color.action,
                  '&:hover': { backgroundColor: tokens.color.actionDeep },
                }}
              >
                <PlayerTag id={author} players={players} />
              </Button>
            ) : (
              <Button
                variant="outlined"
                color="inherit"
                onClick={() => setOpenCard(card.id)}
                sx={{ minHeight: 52, fontSize: 17 }}
              >
                Choose who wrote it
              </Button>
            )}
          </AnswerCard>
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
      <Typography sx={{ color: tokens.color.inkSoft }}>
        {own ? 'Your card' : 'You didn’t name this one'}
      </Typography>
    );
  }
  return (
    <Typography
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.75,
        fontWeight: 700,
        color: right ? tokens.color.good : tokens.color.bad,
      }}
    >
      <Icon name={right ? 'check' : 'cross'} />
      <span>You guessed {nameOf(guess, players)}</span>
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
        <Typography variant="h3" sx={{ fontSize: 24, lineHeight: 1.1 }}>
          {v.prompt}
        </Typography>
        {v.cards.map((card) => (
          <AnswerCard key={card.id} text={card.text}>
            <PlayerTag id={card.authorId} players={players} />
            <YourGuess
              own={card.authorId === youId}
              right={v.myGuesses?.[card.id] === card.authorId}
              guess={v.myGuesses?.[card.id]}
              players={players}
            />
          </AnswerCard>
        ))}
      </Box>
    </PlayerResults>
  );
}

export const PlayerView = gamePlayerView(asPlayerView, (v, { players, youId, onEvent }) => {
  if (v.phase === 'collect') {
    return (
      <CollectPhone
        back={playerBack(youId, players)}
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
