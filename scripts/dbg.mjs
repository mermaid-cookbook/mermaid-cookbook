import puppeteer from 'puppeteer-core';
const base = process.argv[2] ?? 'http://localhost:8929';
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000 });
await page.goto(base + '/', { waitUntil: 'networkidle2', timeout: 60000 });
await page.waitForSelector('.ex-fig svg', { timeout: 30000 });
await new Promise(r => setTimeout(r, 2500));
await page.evaluate(() => document.querySelector('.ex').click());
await page.waitForSelector('.panel.on', { timeout: 15000 });
await new Promise(r => setTimeout(r, 6000));
await page.screenshot({ path: '.tmp/shots/panel-fixed.png' });
console.log(await page.evaluate(() => JSON.stringify({
  angles: document.querySelectorAll('.rel-angle').length,
  relCards: document.querySelectorAll('.rel-card').length,
})));
await browser.close();
