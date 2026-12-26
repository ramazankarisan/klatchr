import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { tvType } from '../../components/board.js';
import { PlayerTag, face, turnUp } from '../../components/cards.js';
import { tokens } from '../../tokens.js';
import type { PublicPlayer } from '../../transport/types.js';
import { ActedProgress } from '../progressChips.js';
import { BoardStack, Prompt, actedIds, gameHostView, seatedIds } from '../viewKit.js';
import { type GuessHostView, type RevealView, asHostView } from './frames.js';

/** One answer, face up, with an optional line at its foot. */
function AnswerCard({
  text,
  order,
  children,
}: { text: string; order: number; children?: ReactNode }): ReactNode {
  return (
    <Box
      component="li"
      sx={{
        ...face,
        ...turnUp(order),
        display: 'flex',
        flexDirection: 'column',
        justifyContent: children === undefined ? 'center' : 'space-between',
        gap: 'clamp(12px, 1.1vw, 20px)',
        minHeight: 'clamp(110px, 8.5vw, 170px)',
        p: 'clamp(16px, 1.5vw, 28px)',
      }}
    >
      <Box
        component="span"
        sx={{
          fontFamily: tokens.font.display,
          fontWeight: 700,
          fontSize: 'clamp(24px, 2.4vw, 46px)',
          lineHeight: 1.08,
          overflowWrap: 'anywhere',
        }}
      >
        {text}
      </Box>
      {children}
    </Box>
  );
}

/** Columns that deal `n` cards into full rows, or as near as it gets. */
function columnsFor(n: number): number {
  if (n <= 6) {
    return n === 4 ? 4 : 3;
  }
  return n <= 8 ? 4 : n <= 10 ? 5 : 6;
}

/** The answer cards as a labelled list, so "what is on a card" is queryable on its own,
 * apart from the progress places' names, which say who has acted, never who wrote what. */
function CardGrid({ columns, children }: { columns: number; children: ReactNode }): ReactNode {
  return (
    <Box
      component="ul"
      aria-label="Answer cards"
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(auto-fill, minmax(200px, 1fr))',
          md: `repeat(${columns}, minmax(0, 1fr))`,
        },
        gap: 'clamp(14px, 1.5vw, 28px)',
      }}
    >
      {children}
    </Box>
  );
}

function RevealCards({
  cards,
  players,
}: { cards: RevealView['cards']; players: readonly PublicPlayer[] }): ReactNode {
  return (
    <CardGrid columns={3}>
      {cards.map((card, i) => (
        <AnswerCard key={card.id} text={card.text} order={i}>
          <Box component="span" sx={{ fontSize: tvType.lead }}>
            <PlayerTag id={card.authorId} players={players} />
          </Box>
        </AnswerCard>
      ))}
    </CardGrid>
  );
}

function GuessBoard({
  v,
  players,
}: { v: GuessHostView; players: readonly PublicPlayer[] }): ReactNode {
  return (
    <BoardStack>
      <Prompt text={v.prompt} note="Guess who wrote each card, on your phone" compact />
      <CardGrid columns={columnsFor(v.cards.length)}>
        {v.cards.map((card, i) => (
          <AnswerCard key={card.id} text={card.text} order={i} />
        ))}
      </CardGrid>
      <ActedProgress
        ids={seatedIds(players)}
        done={actedIds(v.guessed)}
        verb="have guessed"
        players={players}
        small
      />
    </BoardStack>
  );
}

// The round's scores are not drawn here: the platform's one ranked standings table
// (this round + total, UX-1) sits beside the reveal on the SCORES screen.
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
  if (v.phase === 'guess') {
    return <GuessBoard v={v} players={players} />;
  }
  return (
    <BoardStack>
      <Prompt text={v.prompt} note="Who wrote what" compact />
      <RevealCards cards={v.cards} players={players} />
    </BoardStack>
  );
});
