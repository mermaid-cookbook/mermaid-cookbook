// views/*.html 骨架的填充器:把 {{name}} 槽位替换为调用方拼好的字符串。
// 零逻辑(无 if/无循环)—— 模板只有"命名的洞",数据循环与条件全部留在 TS 侧,
// 因此这一个 replace 就是模板引擎的全部。
export function fill(tpl: string, slots: Record<string, string>): string {
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, k: string) => slots[k] ?? '');
}
