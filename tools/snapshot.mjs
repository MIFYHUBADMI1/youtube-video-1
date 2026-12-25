/** PNG stills for review: node tools/snapshot.mjs 3 12 30.5 */

import fs from 'node:fs';
import { chromium } from 'playwright';

const times = process.argv.slice(2).map(Number).filter((n) => !Number.isNaN(n));
const outDir = '/tmp/frames';
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });

const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));

await page.goto('http://localhost:12000/?render=1', { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready === true, { timeout: 30000 });

for (const t of times) {
  await page.evaluate((tt) => window.__renderFrame(tt), t);
  const name = `t${t.toFixed(2).padStart(8, '0')}.png`;
  await page.screenshot({ path: `${outDir}/${name}` });
  console.log(`${outDir}/${name}`);
}

if (errors.length) {
  console.log('--- PAGE ERRORS ---');
  console.log([...new Set(errors)].join('\n'));
}
await browser.close();
