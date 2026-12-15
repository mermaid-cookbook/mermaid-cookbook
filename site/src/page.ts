// 一页的上下文:哪种语言、哪个地址、另一个语言在哪儿。
//
// 英文无前缀,中文 /zh/ 前缀 —— canonical 与 hreflang 都从这儿派生,换挂载点只改 origin。
import { altPath, langMeta, type Lang } from './i18n.js';

export interface PageCtx {
  lang: Lang;
  /** 不含 /zh 前缀的路径 —— 两种语言共用同一段路径 */
  path: string;
  /** 站点根地址,如 https://mermaid-cookbook.github.io */
  origin: string;
}

export interface PageSlots {
  htmlLang: string;
  langKey: string;
  canonical: string;
  altCanonical: string;
  hreflang: string;
  altHreflang: string;
  ogLocale: string;
  ogLocaleAlt: string;
}

/** 这一页在浏览器里的路径(含 /zh 前缀) */
export function urlPath(ctx: PageCtx): string {
  return ctx.lang === 'zh' ? altPath(ctx.path, 'zh') : ctx.path;
}

/** 页内链接 —— 带上当前语言的前缀 */
export function link(ctx: PageCtx, path: string): string {
  return urlPath({ ...ctx, path });
}

export function pageSlots(ctx: PageCtx): PageSlots {
  const here = langMeta(ctx.lang);
  const there = langMeta(ctx.lang === 'zh' ? 'en' : 'zh');
  const herePath = urlPath(ctx);
  const therePath = altPath(herePath, ctx.lang === 'zh' ? 'en' : 'zh');
  return {
    htmlLang: here.htmlLang,
    langKey: ctx.lang,
    canonical: `${ctx.origin}${herePath}`,
    altCanonical: `${ctx.origin}${therePath}`,
    hreflang: here.htmlLang,
    altHreflang: there.htmlLang,
    ogLocale: here.ogLocale,
    ogLocaleAlt: there.ogLocale,
  };
}
