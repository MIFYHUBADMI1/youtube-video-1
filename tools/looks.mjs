/**
 * Export the three looks as stills plus a 2x2 sheet, so they can be judged
 * without a browser: node tools/looks.mjs
 */

import fs from 'node:fs';
import { chromium } from 'playwright';

const OUT = 'out/looks';
const T = 5.4;
const NAMES = ['a-cinematic', 'b-kinetic', 'c-editorial'];

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto('http://localhost:12000/compare.html?render=1', { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready === true);

for (let i = 0; i < 3; i++) {
  await page.evaluate(({ i, t }) => {
    window.__setT(t);
    window.__setLook(i);
  }, { i, t: T });
  await page.screenshot({ path: `${OUT}/${NAMES[i]}.png` });
  console.log(`${OUT}/${NAMES[i]}.png`);
}

await browser.close();
