import puppeteer from 'puppeteer-core';
const base = process.argv[2] ?? 'https://mermaid-cookbook.github.io';
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000 });
await page.goto(base + '/', { waitUntil: 'networkidle2', timeout: 60000 });
await page.waitForSelector('.ex-fig svg', { timeout: 30000 });
await new Promise(r => setTimeout(r, 2500));
await page.evaluate(() => document.querySelector('.ex').click());
await page.waitForSelector('.panel.on', { timeout: 15000 });
await new Promise(r => setTimeout(r, 6000));
console.log(await page.evaluate(() => {
  const img = document.querySelector('.rel-draw img');
  const svg = document.querySelector('.panel-fig svg');
  const r = (e) => e ? e.getBoundingClientRect().toJSON() : null;
  return JSON.stringify({
    drawImg: r(img), drawNatural: img ? [img.naturalWidth, img.naturalHeight] : null,
    panelSvg: r(svg), panelSvgAttr: svg ? { w: svg.getAttribute('width'), h: svg.getAttribute('height'), style: svg.getAttribute('style') } : null,
  }, null, 1);
}));
await browser.close();
