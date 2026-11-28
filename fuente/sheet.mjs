// node sheet.mjs dir  -> dir/hoja-N.png (2x2 per sheet)
import { chromium } from 'playwright';
import fs from 'node:fs'; import path from 'node:path';
const dir = path.resolve(process.argv[2]);
const imgs = fs.readdirSync(dir).filter(f => /^(s\d+|live-\d+)\.png$/.test(f)).sort();
const b = await chromium.launch({ executablePath: process.env.CHROME });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
for (let i = 0; i < imgs.length; i += 4) {
  const cells = imgs.slice(i, i + 4).map(f => `<div><img src="${f}"><span>${f}</span></div>`).join('');
  fs.writeFileSync(`${dir}/_sheet.html`, `<style>body{margin:0;display:grid;grid-template-columns:960px 960px;background:#333}div{position:relative;width:960px;height:540px}img{width:960px;height:540px;display:block}span{position:absolute;left:6px;top:4px;background:#ff0;color:#000;font:16px monospace;padding:1px 4px}</style>${cells}`); await p.goto(`file://${dir}/_sheet.html`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${dir}/hoja-${i / 4 + 1}.png` });
}
await b.close();
