import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { tvType } from '../../components/board.js';
import { fillIn, inColor, nameLines, panel } from '../../components/pieces.js';
import { nameOf } from '../../players.js';
import { playerMark, tokens } from '../../tokens.js';
import type { PublicPlayer } from '../../transport/types.js';
import { ActedProgress } from '../progressChips.js';
import { BoardStack, Prompt, actedIds, gameHostView, seatedIds } from '../viewKit.js';
import { type GuessHostView, type RevealView, asHostView } from './frames.js';

const strip = {
  display: 'flex',
  alignItems: 'center',
  minHeight: '2.1em',
  px: 'clamp(14px, 1.7vw, 32px)',
} as const;

// Past this many characters an answer is set smaller, so it doesn't push the board off the screen.
const LONG_ANSWER = 80;

function answerSize(text: string, dense: boolean): string {
  if (text.length > LONG_ANSWER) {
    return dense ? 'clamp(17px, 1.25vw, 24px)' : 'clamp(20px, 1.7vw, 32px)';
  }
  return dense ? 'clamp(20px, 1.6vw, 31px)' : 'clamp(24px, 2.35vw, 45px)';
}

/** One answer, over the strip that belongs to its author: empty while the room guesses, the
 * author's own colour at the reveal. */
function AnswerPanel({
  text,
  dense,
  borderColor = tokens.color.line,
  children,
}: { text: string; dense: boolean; borderColor?: string; children: ReactNode }): ReactNode {
  return (
    <Box
      component="li"
      sx={{
        ...panel,
        borderColor,
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        overflow: 'hidden',
      }}
    >
      <Box
        component="span"
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          p: `clamp(10px, ${dense ? 0.7 : 1.4}vw, 28px) clamp(14px, 1.7vw, 32px)`,
          fontWeight: 600,
          fontSize: answerSize(text, dense),
          lineHeight: 1.18,
        }}
      >
        <Box component="span" sx={{ minWidth: 0, overflowWrap: 'anywhere', textWrap: 'pretty' }}>
          {text}
        </Box>
      </Box>
      {children}
    </Box>
  );
}

/** Columns that lay `n` answers into full rows, or as near as it gets. */
function columnsFor(n: number): number {
  return n <= 2 ? 2 : n === 4 ? 2 : n <= 6 || n === 9 ? 3 : 4;
}

/** The answers as a labelled list, so "what is on an answer" is queryable on its own, apart from
 * the progress entries' names, which say who has acted, never who wrote what. */
function AnswerGrid({
  count,
  dense,
  children,
}: { count: number; dense: boolean; children: ReactNode }): ReactNode {
  const columns = columnsFor(count);
  return (
    <Box
      component="ul"
      aria-label="Answers"
      sx={{
        flex: 1,
        listStyle: 'none',
        m: 0,
        p: 0,
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(auto-fill, minmax(230px, 1fr))',
          md: `repeat(${columns}, minmax(0, 1fr))`,
        },
        // Few answers share the height; they stop growing before they look empty.
        maxHeight: { md: `${Math.ceil(count / columns) * 24}vw` },
        gap: dense ? 'clamp(10px, .85vw, 18px)' : 'clamp(12px, 1.3vw, 26px)',
      }}
    >
      {children}
    </Box>
  );
}

// Past this many answers the board sets them smaller, so three rows fit a TV.
const ROOMY_MAX = 6;

const pointsOf = (v: RevealView, id: string): number =>
  v.scores.find((s) => s.playerId === id)?.points ?? 0;

/** What the author scored this round, at the end of their strip. Nothing for a 0: the round is
 * fun for them too. */
function RoundPoints({ points, short }: { points: number; short: boolean }): ReactNode {
  return points === 0 ? null : (
    <Box
      component="span"
      sx={{ ml: 'auto', pl: 1.5, whiteSpace: 'nowrap', fontWeight: 600, fontSize: '.55em' }}
    >
      {short ? `+${points}` : `${points} ${points === 1 ? 'point' : 'points'}`}
    </Box>
  );
}

function RevealBoard({
  v,
  players,
}: { v: RevealView; players: readonly PublicPlayer[] }): ReactNode {
  const dense = v.cards.length > ROOMY_MAX;
  return (
    <BoardStack>
      <Prompt text={v.prompt} compact />
      <AnswerGrid count={v.cards.length} dense={dense}>
        {v.cards.map((card) => (
          <AnswerPanel
            key={card.id}
            text={card.text}
            dense={dense}
            borderColor={playerMark(card.authorId, players).color}
          >
            <Box
              component="span"
              sx={{
                ...strip,
                ...inColor(card.authorId, players),
                ...fillIn,
                ...(dense ? { minHeight: '1.75em' } : {}),
                py: '.2em',
                fontWeight: 700,
                fontSize: dense ? 'clamp(21px, 1.75vw, 33px)' : 'clamp(30px, 3.3vw, 63px)',
                lineHeight: 1.1,
              }}
            >
              <Box component="span" sx={nameLines}>
                {nameOf(card.authorId, players)}
              </Box>
              <RoundPoints points={pointsOf(v, card.authorId)} short={dense} />
            </Box>
          </AnswerPanel>
        ))}
      </AnswerGrid>
    </BoardStack>
  );
}

function GuessBoard({
  v,
  players,
}: { v: GuessHostView; players: readonly PublicPlayer[] }): ReactNode {
  const dense = v.cards.length > ROOMY_MAX;
  return (
    <BoardStack>
      <Prompt text={v.prompt} note="Guess who wrote each answer, on your phone" compact />
      <AnswerGrid count={v.cards.length} dense={dense}>
        {v.cards.map((card) => (
          <AnswerPanel key={card.id} text={card.text} dense={dense}>
            <Box
              component="span"
              aria-hidden
              sx={{
                ...strip,
                minHeight: dense ? '1.75em' : '2.6em',
                borderTop: `2px dashed ${tokens.color.line}`,
                fontSize: tvType.body,
                color: tokens.color.textSoft,
              }}
            >
              Who wrote this?
            </Box>
          </AnswerPanel>
        ))}
      </AnswerGrid>
      <ActedProgress
        ids={seatedIds(players)}
        done={actedIds(v.guessed)}
        verb="have guessed"
        players={players}
        compact
      />
    </BoardStack>
  );
}

// The ranking is not drawn here: the platform's one standings table (UX-1) sits under the reveal on the SCORES screen.
export const HostView = gameHostView(asHostView, (v, players) => {
  if (v.phase === 'collect') {
    return (
      <BoardStack>
        <Prompt text={v.prompt} note="Write your answer on your phone" />
        <ActedProgress
          ids={seatedIds(players)}
          done={actedIds(v.submitted)}
          verb="answered"
          players={players}
        />
      </BoardStack>
    );
  }
  return v.phase === 'guess' ? (
    <GuessBoard v={v} players={players} />
  ) : (
    <RevealBoard v={v} players={players} />
  );
});
