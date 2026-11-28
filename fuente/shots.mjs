// node shots.mjs dist/presentacion.html capturas [pdf]
import { chromium } from 'playwright';
import path from 'node:path';
const file = 'file://' + path.resolve(process.argv[2]), out = process.argv[3], wantPdf = process.argv[4] === 'pdf';
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const logs = []; page.on('console', m => m.type() !== 'log' && logs.push(m.type() + ': ' + m.text())); page.on('pageerror', e => logs.push('pageerror: ' + e.message));
// 1) end state of every slide
await page.goto(file); await page.waitForFunction(() => window.deck?.ready);
const N = await page.evaluate(() => deck.N);
for (let i = 0; i < N; i++) {
  await page.evaluate(i => deck.goto(i, true), i); await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/s${String(i + 1).padStart(2, '0')}.png` });
}
// 2) full forward pass with keyboard (fast)
await page.goto(file + '?fast'); await page.waitForFunction(() => window.deck?.ready);
let presses = 0;
while (presses < 400) {
  const [s, st] = await page.evaluate(() => [deck.slide, deck.step]);
  if (s === N - 1 && st === (await page.evaluate(() => deck.steps.at(-1))) - 1) break;
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(450); presses++;
}
// backwards a few
for (let k = 0; k < 6; k++) { await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(100); }
console.log('pasada completa:', presses, 'pulsaciones; final en', await page.evaluate(() => [deck.slide + 1, deck.step]));
// 3) live demo
await page.goto(file); await page.waitForFunction(() => window.deck?.ready);
const live = await page.evaluate(() => [...document.querySelectorAll('.slide')].findIndex(s => s.dataset.build === 'live'));
await page.evaluate(i => deck.goto(i, true), live);
for (const n of ['100', '21000']) {
  await page.click(`.slide.active [data-k="n"] [data-v="${n}"]`);
  const t0 = Date.now(); await page.click('.slide.active [data-act="run"]');
  await page.waitForFunction(() => !document.querySelector('.slide.active [data-act="run"]').disabled, null, { timeout: 60000 });
  console.log(`demo ${n} CRP:`, await page.textContent('.slide.active .acc'), `${Date.now() - t0} ms`);
  await page.screenshot({ path: `${out}/live-${n}.png` });
}
if (wantPdf) {
  await page.goto(file + '?pdf'); await page.waitForFunction(() => window.deck?.ready); await page.waitForTimeout(800);
  await page.pdf({ path: `${out}/presentacion.pdf`, width: '1920px', height: '1080px', printBackground: true });
  console.log('pdf ok');
}
await browser.close();
console.log(logs.length ? logs.join('\n') : 'sin errores de consola');
