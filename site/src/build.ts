// 构建站点:把页面生成成静态 HTML。
//
// 一次跑,产出 dist/ —— Pages 从那儿发布。
// 两种语言是两个 URL(英文无前缀 / 中文 /zh/),所以每个页面渲染两遍。
import { mkdirSync, writeFileSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { landingPage } from './routes/landing.js';
import { galleryPage, gallerySelOf } from './routes/gallery.js';
import { editorPage } from './routes/editor.js';
import { docsPage } from './routes/docs.js';
import { contrastPage, gapsPage } from './routes/deep.js';
import { viewsPage, ssrPage, echartsPage } from './routes/views.js';
import { homePage } from './routes/home.js';
import { llmsText } from './routes/llms.js';
import { urlPath, type PageCtx } from './page.js';
import { altPath } from './i18n.js';
import { L, type Lang } from './i18n.js';
import { DIAGRAMS, EXAMPLES, SCENES } from './data.js';

const root = process.env.COOKBOOK_ROOT || process.cwd();
const dist = join(root, 'dist');

const ORIGIN = process.env.SITE_ORIGIN || 'https://mermaid-cookbook.github.io';
const LANGS: Lang[] = ['en', 'zh'];

/** 页面清单 —— 路径(不含语言前缀)与渲染方式 */
interface PageDef {
  path: string;
  render: (ctx: PageCtx) => string;
}

const pages: PageDef[] = [
  { path: '/', render: (ctx) => homePage(ctx) },
  { path: '/editor', render: (ctx) => editorPage(ctx, new URLSearchParams()) },
  { path: '/gallery', render: (ctx) => galleryPage(ctx, {}) },
  { path: '/gallery/contrast', render: (ctx) => contrastPage(ctx) },
  { path: '/gaps', render: (ctx) => gapsPage(ctx) },
  { path: '/docs', render: (ctx) => docsPage(ctx) },
  { path: '/views', render: (ctx) => viewsPage(ctx) },
  { path: '/ssr', render: (ctx) => ssrPage(ctx) },
  { path: '/echarts', render: (ctx) => echartsPage(ctx) },
  ...DIAGRAMS.map((d) => ({ path: `/gallery/${d.id}`, render: (ctx: PageCtx) => galleryPage(ctx, { kind: d.id }) })),
  ...SCENES.map((s) => ({ path: `/gallery/scene/${s.id}`, render: (ctx: PageCtx) => galleryPage(ctx, { scene: s.id }) })),
];

/** 写一个文件(自动建目录) */
function emit(rel: string, body: string): void {
  const file = join(dist, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, body);
}

let count = 0;
for (const page of pages) {
  for (const lang of LANGS) {
    const ctx: PageCtx = { lang, path: page.path, origin: ORIGIN };
    const html = page.render(ctx);
    const url = urlPath(ctx);
    emit(url === '/' ? 'index.html' : `${url.replace(/^\//, '')}/index.html`, html);
    count++;
  }
}

// 机器面:llms.txt 与数据
emit('llms.txt', llmsText());
for (const f of readdirSync(join(root, 'data'))) {
  if (!f.endsWith('.json')) continue;
  mkdirSync(join(dist, 'data'), { recursive: true });
  copyFileSync(join(root, 'data', f), join(dist, 'data', f));
}

// sitemap —— lastmod 用源文件的真实修改日,不用构建时钟
// (每次构建全站都变一遍 lastmod,等于训练爬虫忽略这个字段)
const srcMtime = statSync(join(root, 'data', 'examples.json')).mtime.toISOString().slice(0, 10);
const urls: string[] = [];
for (const page of pages) {
  for (const lang of LANGS) {
    const ctx: PageCtx = { lang, path: page.path, origin: ORIGIN };
    const u = urlPath(ctx);
    const altUrl = `${ORIGIN}${altPath(u, lang === 'zh' ? 'en' : 'zh')}`;
    urls.push(`  <url>
    <loc>${ORIGIN}${u === '/' ? '/' : u}</loc>
    <lastmod>${srcMtime}</lastmod>
    <xhtml:link rel="alternate" hreflang="${lang === 'zh' ? 'zh-CN' : 'en'}" href="${ORIGIN}${u === '/' ? '/' : u}"/>
    <xhtml:link rel="alternate" hreflang="${lang === 'zh' ? 'en' : 'zh-CN'}" href="${altUrl}"/>
  </url>`);
  }
}
emit('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>`);

// robots.txt —— llms.txt、SKILL.md、清单文件不要挡
// (挡了等于叫 agent 去取又不让取)
emit('robots.txt', `User-agent: *
Allow: /

Sitemap: ${ORIGIN}/sitemap.xml
`);

// 404
emit('404.html', `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>404</title>
<meta name="robots" content="noindex"><style>
body{background:#080808;color:#ededed;font:15px/1.6 -apple-system,BlinkMacSystemFont,Helvetica,Arial,sans-serif;padding:64px;margin:0}
a{color:#ededed}h1{font-size:20px;font-weight:600}p{color:#b0b0b0}
</style></head><body><h1>404</h1><p>That page is not in the cookbook.</p>
<p><a href="/">← The Mermaid Cookbook</a></p></body></html>`);

console.log(`生成 ${count} 个页面 → dist/`);
console.log(`  图种 ${DIAGRAMS.length} · 样例 ${EXAMPLES.length} · 场景 ${SCENES.length}`);
