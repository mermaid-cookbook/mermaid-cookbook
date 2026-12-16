import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1400, height: 900 });
await pg.goto(process.argv[2], { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 6000));
console.log(await pg.evaluate(() => {
  const fig = document.querySelector('.panel-fig');
  const svg = fig?.querySelector('svg');
  const cs = fig ? getComputedStyle(fig) : null;
  return JSON.stringify({
    figRect: fig?.getBoundingClientRect().toJSON(),
    maxH: cs?.maxHeight, overflow: cs?.overflow, display: cs?.display,
    svgW: svg?.getAttribute('width'), svgH: svg?.getAttribute('height'),
    svgRect: svg?.getBoundingClientRect().toJSON(),
    bodyOverflow: getComputedStyle(document.querySelector('.panel-body')).overflow,
  }, null, 1);
}));
await b.close();
