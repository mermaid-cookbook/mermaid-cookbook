import puppeteer from 'puppeteer-core';
const base = process.argv[2] ?? 'https://mermaid-cookbook.github.io';
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
page.on('console', m => console.log('CONSOLE', m.type(), m.text().slice(0, 250)));
page.on('pageerror', e => console.log('PAGEERROR', String(e.stack ?? e).slice(0, 400)));
page.on('response', r => { if (r.status() >= 400) console.log('HTTP', r.status(), r.url().slice(0, 160)); });
await page.goto(base + '/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4000));
console.log('before click:', await page.evaluate(() => JSON.stringify({
  svgs: document.querySelectorAll('.ex-fig svg').length,
  panelHidden: document.querySelector('#panel')?.hasAttribute('hidden'),
})));
await page.evaluate(() => document.querySelector('.ex').click());
await new Promise(r => setTimeout(r, 5000));
console.log('after click:', await page.evaluate(() => JSON.stringify({
  panelHidden: document.querySelector('#panel')?.hasAttribute('hidden'),
  panelOn: document.querySelector('#panel')?.classList.contains('on'),
  title: document.querySelector('#p-title')?.textContent,
  fig: document.querySelector('#p-fig')?.innerHTML?.slice(0, 120),
})));
await browser.close();
