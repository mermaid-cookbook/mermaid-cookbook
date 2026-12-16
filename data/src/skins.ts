// 配色 —— 抄自 x-cmd/draw 的七套「皮肤」(macaron / wabi-sabi / primer / morandi /
// nordic / salmon / neon)。同一套色板既能喂给 draw 的图,也能喂给 mermaid。
//
// 为什么抄而不是调:draw 的皮肤不是公开导出(@x-cmd/draw 没开 styles 的出口),
// 而这套色板本身是好东西 —— 每一套都是认真调过的(明度阶梯、色相拉开)。
// scripts/check.mjs 会拿线上的 draw 渲染结果核对一遍,色板变了会报出来。
//
// duo 的第一个值是浅色底上的颜色,第二个是深色底上的。

export interface Duo {
  light: string;
  dark: string;
}

export interface Skin {
  family: string;
  label: { en: string; zh: string };
  /** 系列色 —— 图表里一块一块的那些颜色 */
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

const duo = (light: string, dark = light): Duo => ({ light, dark });

export const SKINS: Skin[] = [
  {
    family: 'neon',
    label: { en: 'Neon glow', zh: '霓虹荧光' },
    series: [duo('#FF2E88'), duo('#EFA500'), duo('#00D5E6'), duo('#8FE829'), duo('#9B5CFF')],
    neutrals: {
      ink: duo('#0B0F14', '#E6EDF3'),
      text: duo('#3A424D', '#B8C4CF'),
      muted: duo('#6E7B89', '#8B98A5'),
      faint: duo('#8B98A5', '#6E7B89'),
      grid: duo('#E8ECF0', '#1B2230'),
      baseline: duo('#D4DAE2', '#232B3A'),
      border: duo('#E4E9EF', '#1E2530'),
      card: duo('#FFFFFF', '#0A0C12'),
      halo: duo('#FFFFFF', '#111620'),
    },
  },
  {
    family: 'macaron',
    label: { en: 'Macaron candy', zh: '马卡龙糖果' },
    series: [duo('#D83B30'), duo('#34B373'), duo('#E8A471'), duo('#DE6092'), duo('#E6C621'), duo('#B094E0'), duo('#B4D8EF')],
    neutrals: {
      ink: duo('#4A4045', '#FAEEF2'),
      text: duo('#6B5F66', '#E8D5DC'),
      muted: duo('#8C7F84', '#BCA3AE'),
      faint: duo('#B6A9AE', '#93818B'),
      grid: duo('#F0E2E5', '#41333B'),
      baseline: duo('#E5D4D8', '#4E3F47'),
      border: duo('#EDDFE2', '#4A3B43'),
      card: duo('#FAF3EA', '#33262D'),
      halo: duo('#FAF3EA', '#3C2E36'),
    },
  },
  {
    family: 'wabi-sabi',
    label: { en: 'Wabi-sabi earth', zh: '侘寂土色' },
    series: [duo('#879A79', '#91A385'), duo('#587656', '#668863'), duo('#A1795E', '#AE8C75'), duo('#AB9A8C', '#B6A79A'), duo('#CBC1AE', '#CFC6B4')],
    neutrals: {
      ink: duo('#3B342E', '#EDE7DD'),
      text: duo('#5C5347', '#D8CFC2'),
      muted: duo('#7A7062', '#ABA08E'),
      faint: duo('#9C917F', '#857B6A'),
      grid: duo('#D8CFC0', '#3A342B'),
      baseline: duo('#C9BBA6', '#453E33'),
      border: duo('#DDD3C4', '#3E382F'),
      card: duo('#E8E0D5', '#2B241C'),
      halo: duo('#E8E0D5', '#332B22'),
    },
  },
  {
    family: 'primer',
    label: { en: 'GitHub Primer', zh: 'GitHub Primer' },
    series: [duo('#0969DA'), duo('#1A7F37'), duo('#BC4C00'), duo('#8250DF'), duo('#CF222E'), duo('#BF3989'), duo('#1B7C83'), duo('#9A6700')],
    neutrals: {
      ink: duo('#1F2328', '#E6EDF3'),
      text: duo('#59636E', '#B0B8C1'),
      muted: duo('#656D76', '#8C959F'),
      faint: duo('#8C959F', '#6E7681'),
      grid: duo('#D0D7DE', '#30363D'),
      baseline: duo('#AFB8C1', '#3D444D'),
      border: duo('#D0D7DE', '#262C36'),
      card: duo('#FFFFFF', '#0D1117'),
      halo: duo('#FFFFFF', '#161B22'),
    },
  },
  {
    family: 'morandi',
    label: { en: 'Morandi muted', zh: '莫兰迪灰调' },
    series: [duo('#938276', '#AA9C92'), duo('#A8B69A', '#BDC7B2'), duo('#C9C2BA', '#D7D1CC'), duo('#919CAC', '#A8B1BD'), duo('#D1C2CC', '#DCD0D8')],
    neutrals: {
      ink: duo('#3F3A38', '#E9E5E0'),
      text: duo('#5C5652', '#CFC9C3'),
      muted: duo('#8A817A', '#A69E96'),
      faint: duo('#A8A099', '#8A837B'),
      grid: duo('#E3DDD3', '#3A3631'),
      baseline: duo('#D6CFC5', '#46413B'),
      border: duo('#E8E2D9', '#3F3A35'),
      card: duo('#F5F2ED', '#2A2724'),
      halo: duo('#F5F2ED', '#332F2B'),
    },
  },
  {
    family: 'nordic',
    label: { en: 'Nordic cool', zh: '北欧冷调' },
    series: [duo('#6B91A8', '#85A4B7'), duo('#DBA08F', '#E2B9AC'), duo('#A6C2D2', '#C2D5DF'), duo('#96B57F', '#AFC89D'), duo('#D9C178', '#EAD08A'), duo('#8FACC2', '#ADBECD'), duo('#C25C3D', '#CE7D64')],
    neutrals: {
      ink: duo('#2E3A40', '#DFE8EC'),
      text: duo('#4E5E67', '#B9C7CE'),
      muted: duo('#6E8290', '#93A5B0'),
      faint: duo('#93A5B0', '#74848E'),
      grid: duo('#E8EDF0', '#313E48'),
      baseline: duo('#D5DEE3', '#3D4B55'),
      border: duo('#E2E9ED', '#2C3842'),
      card: duo('#F7F9FA', '#1F2A33'),
      halo: duo('#F7F9FA', '#263239'),
    },
  },
  {
    family: 'salmon',
    label: { en: 'Salmon finance', zh: '三文鱼金融报' },
    series: [duo('#80855C', '#ADAF86'), duo('#8F1D3E', '#C75B76'), duo('#0E93C9', '#5FAFD9'), duo('#F07F2E', '#F0A05E'), duo('#5A648B', '#8B96BE'), duo('#B48A9E', '#C9A6B2'), duo('#0F6E75', '#4E9CA3')],
    neutrals: {
      ink: duo('#33302E', '#EFE6D8'),
      text: duo('#524B44', '#CFC2B0'),
      muted: duo('#7A6E64', '#A99A88'),
      faint: duo('#9C8E80', '#8C7E6E'),
      grid: duo('#E6D8C8', '#3C332A'),
      baseline: duo('#D8C6B0', '#4A3F33'),
      border: duo('#EADCC8', '#453A2F'),
      card: duo('#FBEFE3', '#2A211B'),
      halo: duo('#FBEFE3', '#332921'),
    },
  },
];

export const DEFAULT_SKIN = 'neon';

export function skinOf(family: string): Skin {
  return SKINS.find((s) => s.family === family) ?? SKINS[0];
}
