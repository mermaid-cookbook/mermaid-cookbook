import puppeteer from 'puppeteer-core';
const base = process.argv[2] ?? 'http://localhost:8933';
const pages = [['home', '/'], ['kind', '/gallery/flowchart-v2']];
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] });
for (const [name, path] of pages) {
  for (const theme of ['dark', 'light']) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1400, height: 900 });
    await page.setCookie({ name: 'x_theme', value: theme, domain: 'localhost', path: '/' });
    await page.goto(base + path, { waitUntil: 'networkidle2', timeout: 60000 });
    await new Promise(r => setTimeout(r, 4500));
    await page.screenshot({ path: `.tmp/shots/v-${name}-${theme}.png` });
    await page.close();
  }
}
await browser.close();
console.log('ok');
