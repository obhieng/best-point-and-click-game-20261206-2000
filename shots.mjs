// Screenshot driver: serves game/ locally, plays the real game by clicks,
// and captures 3 JPEGs into screenshots/. Run: node shots.mjs
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire('/home/hatch/workspace/9router/node_modules/');
const { chromium } = require('playwright-core');

const here = fileURLToPath(new URL('.', import.meta.url));
const root = join(here, 'game');
const shotsDir = join(here, 'screenshots');
const types = { '.html': 'text/html', '.js': 'text/javascript' };

const server = createServer((req, res) => {
  const path = req.url === '/' ? '/index.html' : decodeURIComponent(req.url.split('?')[0]);
  const file = join(root, path);
  if (!file.startsWith(root) || !existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(8901, r));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => console.log('PAGE ERROR:', e.message));
page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE ERROR:', m.text()); });
await page.goto('http://localhost:8901/index.html');
await sleep(1500);

async function state() { return page.evaluate(() => window.__game.state()); }
async function advanceDialogue() {
  // Click the dialogue bar to step to the next line.
  await page.mouse.click(640, 638);
  await sleep(250);
}
async function drainDialogue() {
  // Step through the queue until only the latest line is showing.
  for (let i = 0; i < 6; i++) {
    const s = await state();
    if (s.dialogue <= 1) break;
    await advanceDialogue();
  }
}
async function shot(name) {
  const file = join(shotsDir, name);
  await page.screenshot({ path: file, type: 'jpeg', quality: 82 });
  const bytes = statSync(file).size;
  console.log(name, bytes, 'bytes', bytes <= 262144 ? 'OK' : 'TOO BIG');
}

// Shot 1: opening — intro dialogue, key on the desk, Mira in the room.
console.log('state start:', JSON.stringify(await state()));
await shot('1-start.jpg');

// Take the brass key.
await page.mouse.click(506, 445);
await sleep(2200);
console.log('state after key:', JSON.stringify(await state()));
await advanceDialogue();

// Unlock the drawer with the key.
await page.mouse.click(630, 540);
await sleep(2200);
console.log('state after drawer:', JSON.stringify(await state()));
await advanceDialogue();

// Take the letter from the open drawer.
await page.mouse.click(630, 540);
await sleep(2200);
console.log('state after letter:', JSON.stringify(await state()));
await drainDialogue();

// Walk Mira to the window so the open drawer shows in the shot.
await page.mouse.click(230, 200);
await sleep(2600);
await drainDialogue();

// Shot 2: mid-game — inventory holds key + letter, dialogue showing.
await shot('2-play.jpg');

// Give the letter to Mira.
await page.mouse.click(920, 480);
await page.waitForFunction(() => window.__game.state().ended, null, { timeout: 15000 });
await sleep(400);
console.log('state after giving letter:', JSON.stringify(await state()));
await drainDialogue();

// Shot 3: ending — the light is ours again.
await shot('3-end.jpg');

await browser.close();
server.close();
console.log('done');
