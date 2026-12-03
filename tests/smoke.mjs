// Smoke test: home screen + every game in games.json at phone and desktop sizes, plus offline loading.
// Usage: npm test   (screenshots land in tests/screens/)
import { chromium } from 'playwright';
import { readFile, mkdir } from 'node:fs/promises';
import { serve } from '../scripts/serve.mjs';

const PORT = 8766, BASE = `http://127.0.0.1:${PORT}/`;
const SIZES = { phone: [390, 844], phoneLandscape: [844, 390], desktop: [1280, 800] };
const games = JSON.parse(await readFile(new URL('../site/games.json', import.meta.url), 'utf8'));
await mkdir(new URL('./screens/', import.meta.url), { recursive: true });

const server = await serve(PORT);
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
let failures = 0;
const fail = (msg) => { failures++; console.error('✗ ' + msg); };

try {
  // Home screen + offline cache
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto(BASE);
  await page.waitForFunction(n => document.querySelectorAll('a.game').length === n, games.length, { timeout: 8000 })
    .catch(() => fail(`home screen did not show ${games.length} games`));
  await page.waitForFunction(() => document.getElementById('status').textContent.includes('Saved'), null, { timeout: 8000 })
    .catch(() => fail('service worker never reported "Saved for offline play"'));
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'tests/screens/home.png', fullPage: true });
  await ctx.setOffline(true);
  for (const g of games) {
    await page.goto(`${BASE}games/${g.folder}/`).catch(() => {});
    const title = await page.title();
    if (!title.toLowerCase().includes(g.title.toLowerCase().split(' ')[0])) fail(`${g.folder}: offline load showed "${title}"`);
  }
  if (errs.length) fail('home: ' + errs.join(' | '));
  console.log('✓ home screen + offline');
  await ctx.close();

  // Each game at each size: open, start, let it run, screenshot
  for (const g of games) for (const [name, [w, h]] of Object.entries(SIZES)) {
    const p = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
    const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`${BASE}games/${g.folder}/`);
    await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.screenshot({ path: `tests/screens/${g.folder}-${name}-menu.png` });
    const start = p.locator('#startBtn');
    await start.click();
    await p.waitForTimeout(3500);
    // a few taps/drags in the lower part of the screen
    for (let i = 0; i < 8; i++) { await p.mouse.move(w * (0.2 + 0.6 * Math.random()), h * (0.75 + 0.2 * Math.random())); await p.mouse.down(); await p.waitForTimeout(120); await p.mouse.up(); }
    await p.screenshot({ path: `tests/screens/${g.folder}-${name}-play.png` });
    if (errs.length) fail(`${g.folder} @ ${name}: ${errs.join(' | ')}`); else console.log(`✓ ${g.folder} @ ${name}`);
    await p.close();
  }
} finally {
  await browser.close(); server.close();
}
if (failures) { console.error(`\n${failures} problem(s)`); process.exit(1); }
console.log('\nAll good. Screenshots in tests/screens/');
