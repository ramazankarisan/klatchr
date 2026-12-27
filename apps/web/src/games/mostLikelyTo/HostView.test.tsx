import { ThemeProvider } from '@mui/material/styles';
import { render, screen } from '@testing-library/react';
import { theme } from '../../theme.js';
import type { PublicPlayer } from '../../transport/types.js';
import { HostView } from './HostView.js';

const players: PublicPlayer[] = [
  { id: 'p1', nickname: 'Ada', spectator: false },
  { id: 'p2', nickname: 'Bo', spectator: false },
  { id: 'p3', nickname: 'Cy', spectator: false },
];

function renderHost(view: unknown): void {
  render(
    <ThemeProvider theme={theme}>
      <HostView view={view} players={players} />
    </ThemeProvider>,
  );
}

describe('vote board', () => {
  it('shows the count and who has voted — never a tally', () => {
    renderHost({
      phase: 'vote',
      prompt: 'Most likely to nap at their desk?',
      voted: ['p1', 'p2'],
      votedCount: 2,
      total: 3,
    });
    expect(screen.getByText(/2 of 3 voted/i)).toBeTruthy();
    expect(screen.getByText('Ada')).toBeTruthy(); // a voter's place, no target
    expect(screen.getAllByText('thinking…')).toHaveLength(1); // only Cy is still voting
  });
});

describe('vote board — off-shape view', () => {
  it('reads a missing voted list as nobody yet — never throws', () => {
    renderHost({ phase: 'vote', prompt: 'Most likely to nap?' });
    expect(screen.getByText('0 of 3 voted')).toBeTruthy();
  });
});

describe('results board', () => {
  it('spotlights the winner and ranks the tally', () => {
    renderHost({
      phase: 'results',
      prompt: 'Most likely to nap at their desk?',
      tally: [
        { playerId: 'p2', points: 3 },
        { playerId: 'p1', points: 1 },
        { playerId: 'p3', points: 0 },
      ],
    });
    expect(screen.getByText('Most likely')).toBeTruthy(); // the winner card (exact — not the prompt)
    expect(screen.getByText(/3 votes/i)).toBeTruthy(); // winner's count
  });

  it('F5 spotlights co-winners when the top vote is tied', () => {
    renderHost({
      phase: 'results',
      prompt: 'Most likely to nap at their desk?',
      tally: [
        { playerId: 'p1', points: 3 },
        { playerId: 'p2', points: 3 },
        { playerId: 'p3', points: 1 },
      ],
    });
    expect(screen.getAllByText('Most likely')).toHaveLength(2); // both tied leaders spotlighted
    // both names appear (spotlight + tally row); the loser is not spotlighted
    expect(screen.getAllByText('Ada').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Bo').length).toBeGreaterThan(0);
  });

  it('names a wide tie once, over all its winners', () => {
    const tied = ['p1', 'p2', 'p3', 'p4'].map((playerId) => ({ playerId, points: 1 }));
    renderHost({ phase: 'results', prompt: 'Most likely to nap?', tally: tied });
    expect(screen.getByText('Most likely: a tie of 4')).toBeTruthy();
    expect(screen.getAllByText('1 of 4 votes')).toHaveLength(4);
  });

  it('past eight tied winners, says the tie in one line over the bars', () => {
    const tied = Array.from({ length: 9 }, (_, i) => ({ playerId: `p${i}`, points: 1 }));
    renderHost({ phase: 'results', prompt: 'Most likely to nap?', tally: tied });
    expect(screen.getByText('Most likely: a tie of 9')).toBeTruthy();
    expect(screen.queryByText('1 of 9 votes')).toBeNull();
    expect(screen.getAllByText('1 vote')).toHaveLength(9);
  });
});
