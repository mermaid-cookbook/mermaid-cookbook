// 案例库的数据形状。
//
// 这一层是整个站的唯一事实源:图种、样例、场景、对照案例、缺口清单都从这里派生,
// 页面只负责把它显示出来 —— 不在页面里另写一份事实。

export interface I18n {
  en: string;
  zh: string;
}

/** 一次需求,draw 比 mermaid 深到什么程度 */
export type Depth =
  /** draw 在这一族上明显更深:图元/布局/数据表达更细 */
  | 'deeper'
  /** 两者差不多,draw 只是渲染载体不同(但多一个 URL 可分享) */
  | 'same'
  /** draw 没有对应图种 —— 这是缺口 */
  | 'none';

/** 一个 mermaid 图种 */
export interface DiagramSpec {
  /** mermaid 的图种 id(flowchart-v2 / sequence / …) */
  id: string;
  /** 源码首关键字 —— 用户在编辑器里要敲的那个词 */
  keywords: string[];
  title: I18n;
  /** 这个图回答什么问题 —— 「什么时候用它」 */
  purpose: I18n;
  /** 归类,图库按它分组 */
  group: GroupId;
  /** x-cmd/draw 的对应物 */
  draw?: {
    /** draw 的端点(不含参数) */
    endpoint: string;
    /**
     * draw 怎么接住这个需求:
     *   source —— 同一份源码直接喂 /draw/mermaid?m= 就出图
     *   manual —— draw 有原生端点,但要换成它自己的参数写法(n=/e=/b=)
     *   none   —— draw 里没有对应的东西(这是缺口)
     */
    via: 'source' | 'manual' | 'none';
    /** draw 在这一族上多做了什么 */
    note: I18n;
    depth: Depth;
  };
}

export type GroupId = 'flow' | 'time' | 'data' | 'relation' | 'thinking';

export interface GroupSpec {
  id: GroupId;
  title: I18n;
  desc: I18n;
}

/** 一个样例 */
export interface Example {
  id: string;
  /** DiagramSpec.id */
  diagram: string;
  title: I18n;
  /** 这个例子在讲什么 —— 一句话说清场景 */
  intent: I18n;
  /** mermaid 源码 */
  src: string;
  /** 场景标签(连到 scenes.ts) */
  tags: string[];
}

/** 一个场景:「我要讲清 X」→ 该用哪种图 */
export interface SceneSpec {
  id: string;
  title: I18n;
  /** 想讲清什么 */
  want: I18n;
  /** 该用哪种图(DiagramSpec.id) */
  diagrams: string[];
  /** 相关的样例 id */
  examples: string[];
}

/** 一个深度场景对照:同一个需求,mermaid 与 draw 各做到哪一步 */
export interface Contrast {
  id: string;
  /** 需求本身 */
  requirement: I18n;
  /** mermaid 那一侧 */
  mermaid: {
    /** 源码 —— 留空表示 mermaid 没有对应图种 */
    src?: string;
    /** mermaid 做到哪一步 / 差在哪 */
    limit: I18n;
  };
  /** draw 那一侧 */
  draw: {
    /** draw 端点的完整 URL(带参数) */
    url: string;
    /** draw 怎么做到的 */
    how: I18n;
  };
  /** 判词:两种口径之一 —— 做不到 / 太通用 */
  verdict: I18n;
}
