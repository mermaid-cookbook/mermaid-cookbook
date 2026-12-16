// 配色 → mermaid 的 themeVariables,以及站本身的 CSS 变量。
//
// 一套色板两处用:图的配色,和站的配色(强调色、chip、角标)。
// 换一套配色,图和站一起变 —— 这是「让人感觉不一样」最省事的做法。
export interface Duo {
  light: string;
  dark: string;
}

export interface Skin {
  family: string;
  label: { en: string; zh: string };
  series: Duo[];
  neutrals: {
    ink: Duo;
    text: Duo;
    muted: Duo;
    faint: Duo;
    grid: Duo;
    baseline: Duo;
    border: Duo;
    card: Duo;
    halo: Duo;
  };
}

export const PALETTE_KEY = 'x_palette';

declare global {
  interface Window {
    __SKINS?: Skin[];
  }
}

/** 页面里带进来的配色表(服务端内联,首帧前就把 CSS 变量铺好) */
export function allSkins(): Skin[] {
  return (typeof window !== 'undefined' && window.__SKINS) || [];
}

/** 当前配色(cookie 里) */
export function currentSkin(skins: Skin[]): Skin {
  let family = 'primer';
  try {
    const hit = document.cookie.split(';').map((p) => p.trim()).find((p) => p.startsWith(`${PALETTE_KEY}=`));
    if (hit) family = decodeURIComponent(hit.slice(PALETTE_KEY.length + 1));
  } catch {
    /* cookie 读不到就用默认 */
  }
  return skins.find((s) => s.family === family) ?? skins[0];
}

export function saveSkin(family: string): void {
  document.cookie = `${PALETTE_KEY}=${encodeURIComponent(family)};path=/;max-age=31536000;samesite=lax`;
}

/** 配色的这一面(浅底 / 深底) */
function side(skin: Skin, dark: boolean): (d: Duo) => string {
  return (d) => (dark ? d.dark : d.light);
}

/**
 * 一套配色 → mermaid 的 themeVariables。
 *
 * mermaid 的 `base` 主题把所有颜色都交给我们定 —— 不定的地方它会自己算,
 * 所以这里该给的都给全,不然一半颜色是它猜的,一眼就看出来不搭。
 */
export function mermaidTheme(skin: Skin, dark: boolean, hue = 0): Record<string, unknown> {
  const n = side(skin, dark);
  // 节点底色:系列色淡淡地铺在卡片色上 —— 全黑底 + 全黑描边,图看着还是灰的
  const card = n(skin.neutrals.card);
  const halo = n(skin.neutrals.halo);
  const tint = (hex: string, over: string, t: number): string => mix(hex, over, t);
  // 色相轮着换:整片 gallery 才不会是一片同色;
  // 再往卡片色上压一压:满饱和的框线太抢眼,压过之后是「柔和但有颜色」。
  const s = (i: number): string => {
    const raw = n(skin.series[((i + hue) % skin.series.length + skin.series.length) % skin.series.length]);
    return mix(raw, card, dark ? 0.34 : 0.26);
  };

  const vars: Record<string, unknown> = {
    background: n(skin.neutrals.halo),
    // mainBkg 也要带色:深色主题那条路会用 mainBkg 覆盖 nodeBkg
    mainBkg: tint(s(0), card, 0.16),
    secondBkg: n(skin.neutrals.halo),
    thirdBkg: n(skin.neutrals.grid),
    primaryColor: s(0),
    primaryTextColor: n(skin.neutrals.ink),
    primaryBorderColor: s(0),
    secondaryColor: s(1),
    secondaryTextColor: n(skin.neutrals.ink),
    secondaryBorderColor: s(1),
    tertiaryColor: s(2),
    tertiaryTextColor: n(skin.neutrals.ink),
    tertiaryBorderColor: s(2),
    lineColor: n(skin.neutrals.muted),
    arrowheadColor: n(skin.neutrals.muted),
    textColor: n(skin.neutrals.text),
    nodeBkg: tint(s(0), card, 0.16),
    nodeBorder: s(0),
    nodeTextColor: n(skin.neutrals.ink),
    clusterBkg: tint(s(2), halo, 0.12),
    clusterBorder: s(2),
    titleColor: n(skin.neutrals.ink),
    edgeLabelBackground: n(skin.neutrals.card),
    defaultLinkColor: n(skin.neutrals.muted),
    actorBkg: tint(s(1), card, 0.16),
    actorBorder: s(1),
    actorTextColor: n(skin.neutrals.ink),
    actorLineColor: n(skin.neutrals.muted),
    signalColor: n(skin.neutrals.muted),
    signalTextColor: n(skin.neutrals.text),
    labelBoxBkgColor: n(skin.neutrals.card),
    labelBoxBorderColor: n(skin.neutrals.border),
    labelBoxBkg: n(skin.neutrals.card),
    labelTextColor: n(skin.neutrals.text),
    noteBkgColor: s(3),
    noteBorderColor: s(3),
    noteTextColor: n(skin.neutrals.ink),
    gridColor: n(skin.neutrals.grid),
    todayLineColor: s(1),
    // 饼图 12 块 —— 拿系列色循环
    pie1: s(0), pie2: s(1), pie3: s(2), pie4: s(3), pie5: s(4), pie6: s(5),
    pie7: s(6), pie8: s(0), pie9: s(1), pie10: s(2), pie11: s(3), pie12: s(4),
    // git 图的 8 个分支
    git0: s(0), git1: s(1), git2: s(2), git3: s(3), git4: s(4), git5: s(5), git6: s(6), git7: s(0),
    // xy 图的系列色
    xyChart: {
      // mermaid 那边是 split(',') —— 得给字符串,给数组会炸
      plotColorPalette: skin.series.map((d) => n(d)).join(','),
      backgroundColor: n(skin.neutrals.halo),
      titleColor: n(skin.neutrals.ink),
      xAxisLabelColor: n(skin.neutrals.text),
      labelTextColor: n(skin.neutrals.text),
      xAxisLineColor: n(skin.neutrals.baseline),
      xAxisTitleColor: n(skin.neutrals.text),
      yAxisLineColor: n(skin.neutrals.baseline),
      yAxisLabelColor: n(skin.neutrals.text),
      yAxisTitleColor: n(skin.neutrals.text),
      legendTitleColor: n(skin.neutrals.text),
      legendTextColor: n(skin.neutrals.text),
      dataLabelColor: n(skin.neutrals.ink),
    },
    fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
  };
  return vars;
}

/** 把配色写进站的 CSS 变量 —— 强调色、chip、角标都跟着变 */
export function applySkinToCss(skin: Skin, dark: boolean): void {
  const n = side(skin, dark);
  const s = (i: number): string => n(skin.series[((i % skin.series.length) + skin.series.length) % skin.series.length]);
  const root = document.documentElement.style;
  root.setProperty('--accent', s(0));
  root.setProperty('--accent-ink', '#0a0c12');
  root.setProperty('--accent-soft', hexToRgba(s(0), dark ? 0.18 : 0.14));
  root.setProperty('--accent-2', s(1));
  root.setProperty('--accent-3', s(2));
  root.setProperty('--draw', s(3));
  root.setProperty('--draw-soft', hexToRgba(s(3), 0.16));
  root.setProperty('--skin-ink', n(skin.neutrals.ink));
  root.setProperty('--skin-muted', n(skin.neutrals.muted));
  root.setProperty('--skin-grid', n(skin.neutrals.grid));
}

/** 两个颜色按比例混 —— 铺底色用 */
function mix(a: string, b: string, t: number): string {
  const pa = parseHex(a);
  const pb = parseHex(b);
  const r = Math.round(pa[0] * t + pb[0] * (1 - t));
  const g = Math.round(pa[1] * t + pb[1] * (1 - t));
  const bl = Math.round(pa[2] * t + pb[2] * (1 - t));
  return `#${[r, g, bl].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
