/**
 * Screenshot the redesign stage at given timestamps, for inspecting frames
 * without a full render.
 *
 *   node tools/shoot-dom.mjs 5 18 170 361
 */

import fs from 'node:fs';
import { chromium } from 'playwright';

const times = process.argv.slice(2).map(Number);
const outDir = '/tmp/rd';
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  args: ['--force-color-profile=srgb', '--hide-scrollbars'],
});
const page = await browser.newPage({
  viewport: { width: 1920, height: 1080 },
  deviceScaleFactor: 1,
});

const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

await page.goto('http://localhost:12000/redesign.html', { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });

for (const t of times) {
  await page.evaluate((tt) => window.setTime(tt), t);
  const name = `${outDir}/f_${String(Math.round(t)).padStart(4, '0')}.png`;
  await page.screenshot({ path: name });
  console.log('shot', name);
}

if (errors.length) console.log(`ERRORS:\n${[...new Set(errors)].join('\n')}`);
await browser.close();
