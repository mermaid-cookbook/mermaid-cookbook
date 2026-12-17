// 把线上每一页都过一遍:控制台报错 + 截图,人眼看。
import puppeteer from 'puppeteer-core';
const base = process.argv[2] ?? 'https://mermaid-cookbook.github.io';
const PAGES = [
  ['home', '/'], ['home-zh', '/zh/'],
  ['gallery', '/gallery'], ['gallery-zh', '/zh/gallery'],
  ['kind', '/gallery/flowchart-v2'], ['kind-zh', '/zh/gallery/sequence'],
  ['scene', '/gallery/scene/ci-cd'],
  ['contrast', '/gallery/contrast'], ['gaps', '/gaps'],
  ['docs', '/docs'], ['views', '/views'], ['ssr', '/ssr'], ['echarts', '/echarts'],
  ['editor', '/editor'],
];
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] });
for (const [name, path] of PAGES) {
  const pg = await b.newPage();
  const errs = [];
  pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); });
  pg.on('pageerror', (e) => errs.push('PAGEERROR ' + String(e).slice(0, 160)));
  pg.on('response', (r) => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url().slice(0, 100)); });
  await pg.setViewport({ width: 1400, height: 900 });
  try {
    await pg.goto(base + path, { waitUntil: 'networkidle2', timeout: 60000 });
    await new Promise((r) => setTimeout(r, 9000));
    const info = await pg.evaluate(() => ({
      h1: document.querySelectorAll('h1').length,
      svgs: document.querySelectorAll('.ex-fig svg, .panel-fig svg, .ssr-fig img, .rel-angle-img img').length,
      empty: Array.from(document.querySelectorAll('.ex-fig')).filter((f) => !f.querySelector('svg')).length,
      title: document.title.slice(0, 60),
    }));
    await pg.screenshot({ path: `.tmp/shots/audit-${name}.png` });
    console.log(`✓ ${name.padEnd(12)} h1=${info.h1} 图=${info.svgs} 空卡=${info.empty} ${errs.length ? '⚠ ' + errs.slice(0, 2).join(' | ') : ''}`);
  } catch (e) {
    console.log(`✗ ${name}: ${String(e).split('\n')[0]} ${errs.slice(0, 1).join('')}`);
  }
  await pg.close();
}
await b.close();
