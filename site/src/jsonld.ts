// 结构化数据(JSON-LD)。
//
// 按页面类型分支:站点首页是 WebSite,图种页是 TechArticle + 面包屑。
// 爬虫靠它认「这是什么页、属于哪一块」。
import type { PageCtx } from './page.js';

export interface JsonLdInput {
  kind?: { title: { en: string; zh: string } };
  examples?: number;
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** 一个页面片段 */
export function jsonLd(ctx: PageCtx, input: JsonLdInput = {}): string {
  const base = ctx.origin;
  const url = `${base}${ctx.lang === 'zh' ? `/zh${ctx.path === '/' ? '/' : ctx.path}` : ctx.path}`;
  const crumbs: string[] = [ctx.lang === 'zh' ? 'Mermaid 菜谱' : 'The Mermaid Cookbook'];
  if (input.kind) crumbs.push(ctx.lang === 'zh' ? input.kind.title.zh : input.kind.title.en);

  const graph: unknown[] = [
    {
      '@type': 'TechArticle',
      headline: input.kind
        ? ctx.lang === 'zh'
          ? `Mermaid ${input.kind.title.zh} —— ${input.examples ?? 0} 个样例`
          : `Mermaid ${input.kind.title.en} — ${input.examples ?? 0} examples`
        : ctx.lang === 'zh'
          ? 'Mermaid 菜谱'
          : 'The Mermaid Cookbook',
      description: ctx.lang === 'zh' ? 'mermaid 的做法手册:37 种图、115 个跑得通的样例。' : 'The practice handbook for Mermaid: 37 diagram types, 115 working examples.',
      inLanguage: ctx.lang === 'zh' ? 'zh-CN' : 'en',
      url,
      isPartOf: { '@type': 'WebSite', name: 'The Mermaid Cookbook', url: base },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((name, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name,
        item: i === 0 ? base : url,
      })),
    },
  ];

  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
}
