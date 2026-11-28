import { chromium } from 'playwright'; import path from 'node:path';
const b = await chromium.launch({ executablePath: process.env.CHROME });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto('file://' + path.resolve(process.argv[2]) + '?pdf'); await p.waitForFunction(() => window.deck?.ready); await p.waitForTimeout(800);
await p.emulateMedia({ media: 'print' });
for (const n of [2, 9, 16]) await p.screenshot({ path: `${process.argv[3]}/pdf-${n}.png`, clip: { x: 0, y: (n - 1) * 1080, width: 1920, height: 1080 }, fullPage: true });
await b.close();
