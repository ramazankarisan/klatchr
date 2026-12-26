import { ThemeProvider } from '@mui/material/styles';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { theme } from '../../theme.js';
import type { PublicPlayer } from '../../transport/types.js';
import { PlayerView } from './PlayerView.js';

const players: PublicPlayer[] = [
  { id: 'p1', nickname: 'You', spectator: false },
  { id: 'p2', nickname: 'Marcus', spectator: false },
  { id: 'p3', nickname: 'Lena', spectator: false },
];

function renderView(view: unknown): { onEvent: ReturnType<typeof vi.fn> } {
  const onEvent = vi.fn();
  render(
    <ThemeProvider theme={theme}>
      <PlayerView view={view} players={players} youId="p1" onEvent={onEvent} />
    </ThemeProvider>,
  );
  return { onEvent };
}

describe('collect', () => {
  const collect = {
    phase: 'collect',
    prompt: 'A hill you’ll die on?',
    youSubmitted: false,
    youSkipped: false,
    submittedCount: 0,
    total: 3,
  };

  it('submits the typed answer via Send answer', async () => {
    const user = userEvent.setup();
    const { onEvent } = renderView(collect);
    await user.type(screen.getByLabelText(/your answer/i), 'Tacos');
    await user.click(screen.getByRole('button', { name: /send answer/i }));
    expect(onEvent).toHaveBeenCalledWith({ type: 'submit', text: 'Tacos' });
  });

  it('disables the button until something is typed', () => {
    renderView(collect);
    expect(screen.getByRole('button', { name: /send answer/i }).hasAttribute('disabled')).toBe(
      true,
    );
  });

  it('shows a locked state once submitted', () => {
    renderView({ ...collect, youSubmitted: true });
    expect(screen.getByText(/your answer is in/i)).toBeTruthy();
    expect(screen.queryByLabelText(/your answer/i)).toBeNull();
  });

  it('UX-2 after submitting shows N of M answered as a polite status, naming nobody', () => {
    renderView({ ...collect, youSubmitted: true, submittedCount: 2, total: 3 });
    const status = screen.getByRole('status');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(within(status).getByText('2 of 3 answered')).toBeTruthy();
    const bar = within(status).getByRole('progressbar', { name: '2 of 3 answered' });
    expect(bar.getAttribute('aria-valuenow')).toBe('2');
    expect(bar.getAttribute('aria-valuemax')).toBe('3');
    expect(within(status).queryByText(/marcus|lena/i)).toBeNull(); // the view has no ids
  });

  it('UX-2 an off-shape count shows no progress rather than NaN', () => {
    renderView({ ...collect, youSkipped: true, submittedCount: 'two' });
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('F12/B4 skip sends a skip event (not a blank card) so the host sees it', async () => {
    const user = userEvent.setup();
    const { onEvent } = renderView(collect);
    await user.click(screen.getByRole('button', { name: /skip, i.ll just guess/i }));
    expect(onEvent).toHaveBeenCalledWith({ type: 'skip' }); // server-driven, host counts it
    expect(onEvent).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'submit' }));
  });

  it('B4 shows the locked skipped state from the frame (survives a reload)', () => {
    renderView({ ...collect, youSkipped: true });
    expect(screen.getByText(/skipped\. you.ll still guess/i)).toBeTruthy();
    expect(screen.queryByLabelText(/your answer/i)).toBeNull(); // form gone
  });
});

describe('guess', () => {
  const guess = {
    phase: 'guess',
    prompt: 'A hill you’ll die on?',
    cards: [
      { id: 'c0', text: 'Tabs, never spaces.' },
      { id: 'c1', text: 'Cereal is a soup.' },
    ],
    candidates: ['p1', 'p2', 'p3'],
    myGuesses: {},
    yourCardId: 'c1', // c1 is yours
  };

  it('marks your own card (by id) and never offers it for guessing', () => {
    renderView(guess);
    expect(screen.getByText(/your card/i)).toBeTruthy();
    expect(screen.getAllByRole('button', { name: /choose who wrote it/i })).toHaveLength(1); // only c0
  });

  it('F8 shows the prompt while guessing', () => {
    renderView(guess);
    expect(screen.getByText(/hill you.ll die on/i)).toBeTruthy(); // the question, on the phone
  });

  it('does not collide when another player answered the same text', () => {
    // c0 and c2 share text; only your own card (c0) is marked, the twin is guessable.
    renderView({
      ...guess,
      cards: [
        { id: 'c0', text: 'Pizza.' },
        { id: 'c2', text: 'Pizza.' },
      ],
      yourCardId: 'c0',
    });
    expect(screen.getAllByText(/your card/i)).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: /choose who wrote it/i })).toHaveLength(1);
  });

  it('opens the picker, excludes yourself, and guesses the chosen player', async () => {
    const user = userEvent.setup();
    const { onEvent } = renderView(guess);
    await user.click(screen.getByRole('button', { name: /choose who wrote it/i }));
    expect(screen.queryByRole('button', { name: /^You$/ })).toBeNull(); // p1 excluded
    await user.click(screen.getByRole('button', { name: /marcus/i }));
    expect(onEvent).toHaveBeenCalledWith({ type: 'guess', cardId: 'c0', author: 'p2' });
  });

  it('lets a placed guess be re-opened and changed', async () => {
    const user = userEvent.setup();
    const { onEvent } = renderView({ ...guess, myGuesses: { c0: 'p2' } });
    await user.click(screen.getByRole('button', { name: /marcus/i })); // the placed guess chip
    await user.click(screen.getByRole('button', { name: /lena/i })); // re-pick
    expect(onEvent).toHaveBeenCalledWith({ type: 'guess', cardId: 'c0', author: 'p3' });
  });
});

describe('reveal', () => {
  it('F9 shows the truth plus what you guessed per card, and marks your own', () => {
    renderView({
      phase: 'reveal',
      prompt: 'A hill you’ll die on?',
      cards: [
        { id: 'c0', text: 'Tabs.', authorId: 'p2' }, // you guessed Marcus → right
        { id: 'c1', text: 'Cereal soup.', authorId: 'p3' }, // you guessed Marcus → wrong
        { id: 'c2', text: 'Yours.', authorId: 'p1' }, // your own card
      ],
      scores: [{ playerId: 'p1', points: 1 }],
      myGuesses: { c0: 'p2', c1: 'p2' },
    });
    expect(screen.getAllByText(/you guessed marcus/i)).toHaveLength(2);
    expect(screen.getByText(/your card/i)).toBeTruthy();
    expect(screen.getByText('1')).toBeTruthy(); // the personal score headline
  });
});
