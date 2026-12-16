import puppeteer from 'puppeteer-core';
const url = process.argv[2];
const out = process.argv[3] ?? '.tmp/shots/one.png';
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1400, height: 900 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 6000));
await page.screenshot({ path: out });
console.log(await page.evaluate(() => JSON.stringify({
  panel: document.querySelector('#panel')?.classList.contains('on'),
  title: document.querySelector('#p-title')?.textContent,
  fig: document.querySelector('.panel-fig svg')?.getBoundingClientRect().toJSON(),
  body: document.querySelector('.panel-body')?.getBoundingClientRect().toJSON(),
})));
await browser.close();
