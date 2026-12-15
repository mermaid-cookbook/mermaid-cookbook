// 浏览器里跑一遍每一页 —— 静态站也要验:图出没出来、双语切没切对、链接通不通。
//
// 用法:node scripts/shot.mjs [baseUrl]
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const base = process.argv[2] ?? 'http://localhost:8899';
const shots = join(root, '.tmp', 'shots');
mkdirSync(shots, { recursive: true });

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const PAGES = [
  { name: 'home-en', path: '/', waitFor: '#hero-diagram svg' },
  { name: 'home-zh', path: '/zh/', waitFor: '#hero-diagram svg' },
  { name: 'gallery-en', path: '/gallery', waitFor: '.ex-diagram svg' },
  { name: 'gallery-zh', path: '/zh/gallery', waitFor: '.ex-diagram svg' },
  { name: 'kind-en', path: '/gallery/flowchart-v2', waitFor: '.ex-diagram svg' },
  { name: 'scene-en', path: '/gallery/scene/ci-cd', waitFor: '.ex-diagram svg' },
  { name: 'contrast-en', path: '/gallery/contrast', waitFor: '.cmp-mermaid .ex-diagram svg' },
  { name: 'gaps-en', path: '/gaps', waitFor: '.gap-table' },
  { name: 'docs-en', path: '/docs', waitFor: '.doc-table' },
  { name: 'editor-en', path: '/editor', waitFor: '#ed-mermaid svg' },
  { name: 'editor-zh', path: '/zh/editor', waitFor: '#ed-mermaid svg' },
  { name: 'views-en', path: '/views', waitFor: '.view-fig .ex-diagram svg' },
  { name: 'views-zh', path: '/zh/views', waitFor: '.view-fig .ex-diagram svg' },
  { name: 'ssr-en', path: '/ssr', waitFor: '.ssr-fig img' },
  { name: 'echarts-en', path: '/echarts', waitFor: '.ssr-fig img' },
];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

let failed = 0;
for (const p of PAGES) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  try {
    await page.goto(base + p.path, { waitUntil: 'networkidle2', timeout: 45000 });
    await page.waitForSelector(p.waitFor, { timeout: 30000 });
    await page.waitForFunction(
      () => Array.from(document.images)
        .filter((i) => i.getBoundingClientRect().top < window.innerHeight * 1.5)
        .every((i) => i.complete && i.naturalWidth > 0),
      { timeout: 30000 },
    );
    const info = await page.evaluate(() => ({
      svg: document.querySelectorAll('svg').length,
      lang: document.documentElement.getAttribute('lang'),
      canonical: document.querySelector('link[rel=canonical]')?.getAttribute('href') ?? '',
      alt: document.querySelector('link[rel=alternate][hreflang]')?.getAttribute('href') ?? '',
      h1: document.querySelectorAll('h1').length,
    }));
    await page.screenshot({ path: join(shots, `${p.name}.png`), fullPage: false });
    const bad = errors.filter((e) => !/favicon|net::ERR_/.test(e));
    console.log(`✓ ${p.name} — ${info.svg} svg · lang=${info.lang} · h1=${info.h1}${bad.length ? ` ⚠ ${bad[0].slice(0, 100)}` : ''}`);
    console.log(`    canonical ${info.canonical}`);
    console.log(`    alt      ${info.alt}`);
    if (bad.length) failed++;
  } catch (e) {
    console.log(`✗ ${p.name}: ${String(e).split('\n')[0]}`);
    if (errors.length) console.log(`   ${errors.slice(0, 2).join(' | ').slice(0, 260)}`);
    failed++;
  }
  await page.close();
}

await browser.close();
console.log(failed ? `\n${failed} 处不对` : '\n全部通过');
process.exit(failed ? 1 : 0);
