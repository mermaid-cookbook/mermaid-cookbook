import puppeteer from 'puppeteer-core';
const base = process.argv[2] ?? 'http://localhost:8924';
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000 });
// 浅色 + 换一套配色
await page.setCookie({ name: 'x_theme', value: 'light', domain: 'localhost', path: '/' });
await page.setCookie({ name: 'x_palette', value: 'macaron', domain: 'localhost', path: '/' });
await page.goto(base + '/', { waitUntil: 'networkidle2', timeout: 60000 });
await page.waitForSelector('.ex-fig svg', { timeout: 30000 });
await new Promise(r => setTimeout(r, 3000));
await page.screenshot({ path: '.tmp/shots/home-light.png' });
console.log(await page.evaluate(() => JSON.stringify({
  theme: document.documentElement.getAttribute('data-theme'),
  accent: getComputedStyle(document.documentElement).getPropertyValue('--accent'),
  nodeFill: document.querySelector('.ex-fig svg')?.querySelector('style')?.textContent?.match(/node rect[^}]*fill:(#[0-9A-Fa-f]{6})/)?.[1],
})));
await browser.close();
