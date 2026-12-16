import puppeteer from 'puppeteer-core';
const base = process.argv[2] ?? 'http://localhost:8910';
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000 });
const errs = [];
page.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
page.on('pageerror', e => errs.push(String(e.stack ?? e)));
await page.goto(base + '/', { waitUntil: 'networkidle2', timeout: 45000 });
await page.waitForSelector('.ex-fig svg', { timeout: 30000 });
await new Promise(r => setTimeout(r, 2500));
await page.screenshot({ path: '.tmp/shots/home-new.png' });
const info = await page.evaluate(() => ({
  cards: document.querySelectorAll('.ex').length,
  svgs: document.querySelectorAll('.ex-fig svg').length,
  count: document.querySelector('#q-count')?.textContent,
  side: document.querySelectorAll('.side-item').length,
}));
console.log('首页', JSON.stringify(info), errs.length ? '⚠ ' + errs.slice(0,3).join(' | ').slice(0,300) : '');

// 搜索
await page.type('#q', 'sequence');
await new Promise(r => setTimeout(r, 800));
const searched = await page.evaluate(() => ({ count: document.querySelector('#q-count')?.textContent, visible: Array.from(document.querySelectorAll('.ex')).filter(c=>!c.hidden).length }));
console.log('搜 sequence →', JSON.stringify(searched));

// 点开一张卡
await page.evaluate(() => { document.querySelector('#clear').click(); });
await new Promise(r => setTimeout(r, 600));
await page.waitForFunction(() => document.querySelector('.ex .ex-fig svg'), { timeout: 30000 });
await page.evaluate(() => { document.querySelector('.ex').click(); });
await page.waitForSelector('.panel.on', { timeout: 10000 });
await page.waitForFunction(() => document.querySelector('.panel-fig svg'), { timeout: 30000 });
await page.screenshot({ path: '.tmp/shots/home-panel.png' });
const panel = await page.evaluate(() => ({
  title: document.querySelector('#p-title')?.textContent,
  svg: document.querySelectorAll('.panel-fig svg').length,
  src: (document.querySelector('.panel-src pre')?.textContent ?? '').slice(0, 40),
}));
console.log('面板', JSON.stringify(panel));
await browser.close();
