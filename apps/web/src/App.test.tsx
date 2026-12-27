import { ThemeProvider } from '@mui/material/styles';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App.js';
import { theme } from './theme.js';

// No VITE_WS_URL in the test env → the factory hands each surface a mock transport.
function renderApp(): void {
  render(
    <ThemeProvider theme={theme}>
      <App />
    </ThemeProvider>,
  );
}

describe('App', () => {
  afterEach(() => sessionStorage.clear()); // a stored host session must not leak across tests

  it('resumes a stored host session on load, skipping the landing (8.1)', () => {
    sessionStorage.setItem('klatchr:host', JSON.stringify({ code: 'WXYZ', hostToken: 'htok' }));
    renderApp();
    // Straight onto the host board, not the "Host a room" landing.
    expect(screen.getByText('Pick a game')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /host a room/i })).toBeNull();
  });

  it('opens on the landing with host and join actions', () => {
    renderApp();
    expect(screen.getByRole('heading', { name: /klatchr/i })).toBeTruthy();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1); // one h1 (8.2 a11y)
    expect(screen.getByRole('button', { name: /host a room/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /join a room/i })).toBeTruthy();
  });

  it('joins from the landing into your own phone', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: /join a room/i }));
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1); // one h1 on the join form

    const code = screen.getByLabelText(/room code/i);
    await user.type(code, 'plum');
    await user.type(screen.getByLabelText(/your name/i), 'Priya');
    expect((code as HTMLInputElement).value).toBe('PLUM');

    await user.click(screen.getByRole('button', { name: /join the room/i }));
    expect(await screen.findByText(/you.?re in/i)).toBeTruthy(); // the player phone lobby
  });

  it('hosts a room and plays a full Guess Who round on the mock engine', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: /host a room/i }));

    // The lobby now shows a game picker; choose a game, then start.
    await user.click(await screen.findByRole('button', { name: /guess who said it/i }));
    await user.click(await screen.findByRole('button', { name: /start the round/i }));
    expect(await screen.findByText(/answered/i)).toBeTruthy();

    await user.click(await screen.findByRole('button', { name: /show the answers/i }));
    expect(await screen.findByText(/guess who wrote each answer/i)).toBeTruthy();

    await user.click(await screen.findByRole('button', { name: /reveal the authors/i }));
    expect(await screen.findByRole('table', { name: /standings/i })).toBeTruthy();
    expect(screen.queryByText('Who wrote this?')).toBeNull(); // every answer has its author
    expect(await screen.findByRole('button', { name: /new round/i })).toBeTruthy();
  });

  it('hosts a Most Likely To round on the mock engine', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: /host a room/i }));

    await user.click(await screen.findByRole('button', { name: /most likely to/i }));
    await user.click(await screen.findByRole('button', { name: /start the round/i }));
    expect(await screen.findByText(/\d+ of \d+ voted/i)).toBeTruthy(); // vote-progress board

    await user.click(await screen.findByRole('button', { name: /show the results/i }));
    expect(await screen.findByRole('button', { name: /new round/i })).toBeTruthy(); // results reached
  });
});
