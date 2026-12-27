import { type Browser, type Page, expect, test } from '@playwright/test';

/**
 * The lobby's room code is random, and a W is nearly four times as wide as an I. These open real
 * lobbies whose code is rewritten on its way to the page, so the widest one is always tested.
 */
async function openLobby(browser: Browser, code: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.routeWebSocket(
    (url) => url.port === '8080',
    (ws) => {
      const server = ws.connectToServer();
      server.onMessage((m) => ws.send(String(m).replace(/"code":"[A-Z]{4}"/g, `"code":"${code}"`)));
    },
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Host a room' }).click();
  await expect(page.getByRole('img', { name: `room code ${code}` })).toBeVisible();
  return page;
}

/** The server allows ten rooms per address, and the other specs need theirs: give this one back. */
async function closeRoom(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Close room' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Close room' }).click();
  await expect(page.getByRole('button', { name: 'Host a room' })).toBeVisible();
}

// One after the other, so at most one of these rooms is open.
test.describe.configure({ mode: 'default' });

// Laptop windows with the browser's own bars taken off, a TV, and a phone mirroring the board.
const SIZES = [
  [1280, 640],
  [1288, 711],
  [1366, 768],
  [1440, 789],
  [1920, 1080],
  [820, 1180],
  [390, 844],
] as const;

for (const code of ['WWWW', 'SWSM', 'IIII']) {
  test(`the lobby's room code ${code} stays clear of the games beside it`, async ({ browser }) => {
    const page = await openLobby(browser, code);
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      const clear = await page.evaluate(() => {
        // The letters themselves: they can run out of a box that is itself in place.
        const letters = document.createRange();
        const code = document.querySelector('[aria-label^="room code"]');
        if (code === null) return false;
        letters.selectNodeContents(code);
        const box = letters.getBoundingClientRect();
        const games = [...document.querySelectorAll('h2')]
          .find((h) => h.textContent === 'Pick a game')
          ?.getBoundingClientRect();
        if (box.width === 0 || games === undefined) return false;
        const beside = games.top < code.getBoundingClientRect().bottom;
        return box.right <= (beside ? games.left : window.innerWidth);
      });
      expect(clear, `${code} at ${width}x${height}`).toBe(true);
    }
    await closeRoom(page);
  });
}

test('a question added on a laptop shows up above the bottom bar', async ({ browser }) => {
  const page = await openLobby(browser, 'WWWW');
  await page.setViewportSize({ width: 1288, height: 711 });
  await page.getByRole('button', { name: /guess who/i }).click();
  await page.getByRole('button', { name: /customize/i }).click();
  await page.getByRole('button', { name: 'Around the office' }).click();
  await page.getByLabel(/question of your own/i).fill('Who naps at lunch?');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByText('Who naps at lunch?')).toBeVisible();
  const [row, bar] = await Promise.all([
    page.getByText('Who naps at lunch?').boundingBox(),
    page.getByRole('button', { name: 'Start the round' }).boundingBox(),
  ]);
  expect((row?.y ?? 0) + (row?.height ?? 0)).toBeLessThan(bar?.y ?? 0);
  await expect(page.getByLabel(/question of your own/i)).toBeInViewport();
  await closeRoom(page);
});
