// 双语:一份文案,两种语言。
//
// **英文无前缀,中文 /zh/ 前缀** —— 两种语言是两个 URL,不是同一个 URL 的两种渲染。
// 这么做是为了 hreflang 与 canonical 成对(爬虫能分清两门语言,而不是只看到一份)。
// 切换语言是一个普通链接,不是一个前端按钮。
export type Lang = 'en' | 'zh';

export const esc = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** 这门语言的 html lang 与 og locale */
export function langMeta(lang: Lang): { htmlLang: string; ogLocale: string; prefix: string } {
  return lang === 'zh'
    ? { htmlLang: 'zh-CN', ogLocale: 'zh_CN', prefix: '/zh' }
    : { htmlLang: 'en', ogLocale: 'en_US', prefix: '' };
}

/**
 * 同一个页面的另一种语言在哪儿 —— 路径去掉 /zh 前缀是英文版,加上是中文版。
 * 首页的中文版是 /zh/ 带斜杠(与 / 对称)。
 */
export function altPath(path: string, lang: Lang): string {
  const p = path.replace(/^\/zh/, '') || '/';
  if (lang !== 'zh') return p;
  return p === '/' ? '/zh/' : `/zh${p}`;
}

/**
 * 局部化器:把一门语言绑在一页上。
 * t() 与 raw() 都直接给当前语言的那一份 —— 每页只有一种语言。
 */
export class L {
  constructor(readonly lang: Lang) {}

  get isZh(): boolean {
    return this.lang === 'zh';
  }

  /** 一段文案 */
  t(en: string, zh: string): string {
    return this.lang === 'zh' ? zh : en;
  }

  /** 同 t() —— 留着是因为有些地方读起来更像 raw() */
  raw(en: string, zh: string): string {
    return this.lang === 'zh' ? zh : en;
  }
}
