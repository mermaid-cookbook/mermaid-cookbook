import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1400, height: 900 });
await pg.goto(process.argv[2], { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 6000));
await pg.evaluate(() => { const el = document.querySelector('.panel-body'); if (el) el.scrollTop = el.scrollHeight; });
await new Promise(r => setTimeout(r, 1500));
await pg.screenshot({ path: process.argv[3] ?? '.tmp/shots/scrolled.png' });
console.log(await pg.evaluate(() => JSON.stringify({
  relTop: document.querySelector('.panel-related')?.getBoundingClientRect().top,
  srcBottom: document.querySelector('.panel-src')?.getBoundingClientRect().bottom,
  angles: document.querySelectorAll('.rel-angle').length,
})));
await b.close();
