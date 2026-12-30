/**
 * 变量驱动视图绑定（纯函数）：
 * - 图表：标题 / 分类 / 系列名支持 {{ }} 插值；categoriesExpr 返回数组表达式；
 *   系列 expr + exprDomain 按采样点求值（循环变量 x 为横轴值），无 exprDomain 时 expr 按分类下标求值（x 从 0 起）；
 *   单图采样点总数不超过 200；表达式失败回退 0 / 原值。
 * - 进度条：valueExpr 表达式求值并钳制到 0..100。
 * - 表格 / 选择题 / 填空题 / 热点 / 排序 / 连线 / 步骤条 / 标签页 / 画板 / 游戏壳：文本字段 {{ }} 插值。
 * 播放器视图刷新与 pageRaster 预览共用同一份解析逻辑。
 */

import { evaluateExpression } from './expression';
import { interpolateText } from './templateText';
import type {
  ChartNode,
  ChartSeries,
  DrawBoardNode,
  FillBlankNode,
  GameShellNode,
  HotspotNode,
  MatchingNode,
  ProgressNode,
  QuizChoiceNode,
  SceneNode,
  SortableNode,
  StepperNode,
  TableNode,
  TabsNode,
} from './types';

/** 变量表类型：名称到字符串值 */
export type BindingVariables = Record<string, string>;

/** 单张图表全部系列的最大采样点总数 */
export const MAX_CHART_SAMPLE_POINTS = 200;

/** 对文本做 {{ }} 插值（变量缺失时使用默认值或空串） */
export function bindText(text: string, vars: BindingVariables): string {
  if (!text || !text.includes('{{')) return text ?? '';
  return interpolateText(text, vars);
}

/** 在变量表基础上附加上下文变量（如采样变量 x）后求值，返回数值结果；失败返回 null */
function evaluateNumber(expression: string, vars: BindingVariables, extra?: Record<string, string>): number | null {
  const scope: BindingVariables = extra ? { ...vars, ...extra } : vars;
  const result = evaluateExpression(expression, { variables: scope });
  if (!result.ok) return null;
  const value = result.number !== undefined ? result.number : Number(result.value);
  return Number.isFinite(value) ? value : null;
}

/** 解析图表分类：categoriesExpr 优先（JSON 数组或逗号分隔字符串），否则对 categories 逐项插值 */
export function resolveChartCategories(node: ChartNode, vars: BindingVariables): string[] {
  const expr = (node.categoriesExpr ?? '').trim();
  if (expr) {
    // 支持直接书写 JSON 数组字面量（如 ["甲","乙","丙"]）
    if (expr.startsWith('[')) {
      try {
        const parsed = JSON.parse(expr) as unknown;
        if (Array.isArray(parsed)) return parsed.map((item) => String(item ?? ''));
      } catch {
        // 非合法 JSON 时继续按表达式求值
      }
    }
    const result = evaluateExpression(expr, { variables: vars });
    if (result.ok) {
      const value = result.value.trim();
      if (value.startsWith('[')) {
        try {
          const parsed = JSON.parse(value) as unknown;
          if (Array.isArray(parsed)) return parsed.map((item) => String(item ?? ''));
        } catch {
          // JSON 解析失败时回退到逗号分隔
        }
      }
      if (value) return value.split(/[,，]/).map((item) => item.trim()).filter(Boolean);
    }
    return (node.categories ?? []).map((item) => bindText(item, vars));
  }
  return (node.categories ?? []).map((item) => bindText(item, vars));
}

/** 解析单个系列：按 expr + exprDomain 采样、无域按分类下标求值，或沿用静态数值 */
export function resolveChartSeries(
  series: ChartSeries,
  categories: string[],
  vars: BindingVariables,
  maxSamples: number,
): ChartSeries {
  const resolved: ChartSeries = {
    ...series,
    name: bindText(series.name, vars),
  };
  const expr = (series.expr ?? '').trim();
  if (!expr) return resolved;
  if (series.exprDomain) {
    const domain = series.exprDomain;
    const steps = Math.max(2, Math.min(Math.round(domain.steps || 10), maxSamples, 100));
    const min = Math.min(domain.min, domain.max);
    const max = Math.max(domain.min, domain.max);
    const values: number[] = [];
    for (let i = 0; i < steps; i += 1) {
      const x = steps === 1 ? min : min + ((max - min) * i) / (steps - 1);
      const value = evaluateNumber(expr, vars, { x: String(Number(x.toPrecision(10))) });
      values.push(value === null ? 0 : value);
    }
    resolved.values = values;
    return resolved;
  }
  // 无定义域：按分类下标求值（x = 0..n-1），分类为空时退化为单点 x = 0
  const count = Math.max(1, Math.min(categories.length > 0 ? categories.length : 1, maxSamples));
  const values: number[] = [];
  for (let i = 0; i < count; i += 1) {
    const value = evaluateNumber(expr, vars, { x: String(i) });
    values.push(value === null ? 0 : value);
  }
  resolved.values = values;
  return resolved;
}

/** 解析整张图表节点：返回浅拷贝副本，不修改原节点；采样点总数不超过 200 */
export function resolveChartNode(node: ChartNode, vars: BindingVariables): ChartNode {
  const categories = resolveChartCategories(node, vars);
  const seriesList = Array.isArray(node.series) ? node.series : [];
  const perSeriesLimit = Math.max(2, Math.floor(MAX_CHART_SAMPLE_POINTS / Math.max(1, seriesList.length)));
  const series = seriesList.map((item) => resolveChartSeries(item, categories, vars, perSeriesLimit));
  return {
    ...node,
    title: bindText(node.title, vars),
    categories,
    series,
  };
}

/** 解析进度条数值：valueExpr 优先，结果钳制到 0..100；表达式失败沿用静态 value */
export function resolveProgressValue(node: ProgressNode, vars: BindingVariables): number {
  const expr = (node.valueExpr ?? '').trim();
  if (expr) {
    const value = evaluateNumber(expr, vars);
    if (value !== null) return Math.max(0, Math.min(100, value));
  }
  const base = Number(node.value);
  return Number.isFinite(base) ? Math.max(0, Math.min(100, base)) : 0;
}

/** 解析表格节点：表头与单元格逐项 {{ }} 插值 */
export function resolveTableNode(node: TableNode, vars: BindingVariables): TableNode {
  return {
    ...node,
    columns: (node.columns ?? []).map((column) => bindText(column, vars)),
    rows: (node.rows ?? []).map((row) => row.map((cell) => bindText(cell, vars))),
  };
}

/** 解析选择题文本：题干、前缀、选项与解析插值 */
export function resolveQuizNode(node: QuizChoiceNode, vars: BindingVariables): QuizChoiceNode {
  return {
    ...node,
    prefix: bindText(node.prefix, vars),
    question: bindText(node.question, vars),
    explanation: bindText(node.explanation, vars),
    correctText: bindText(node.correctText, vars),
    wrongText: bindText(node.wrongText, vars),
    options: (node.options ?? []).map((option) => ({
      ...option,
      text: bindText(option.text, vars),
      ...(option.feedback !== undefined ? { feedback: bindText(option.feedback, vars) } : {}),
    })),
  };
}

/** 解析填空题文本：题干、前缀与空位标签插值 */
export function resolveFillBlankNode(node: FillBlankNode, vars: BindingVariables): FillBlankNode {
  return {
    ...node,
    prefix: bindText(node.prefix, vars),
    question: bindText(node.question, vars),
    explanation: bindText(node.explanation, vars),
    blanks: (node.blanks ?? []).map((blank) => ({ ...blank, label: bindText(blank.label, vars) })),
  };
}

/** 解析热点文本：标签与各处提示插值 */
export function resolveHotspotNode(node: HotspotNode, vars: BindingVariables): HotspotNode {
  return {
    ...node,
    label: bindText(node.label, vars),
    tip: bindText(node.tip, vars),
    ...(node.foundTip !== undefined ? { foundTip: bindText(node.foundTip, vars) } : {}),
    ...(node.wrongTip !== undefined ? { wrongTip: bindText(node.wrongTip, vars) } : {}),
  };
}

/** 解析排序 / 分类题文本：题干与条目插值 */
export function resolveSortableNode(node: SortableNode, vars: BindingVariables): SortableNode {
  return {
    ...node,
    prompt: bindText(node.prompt, vars),
    explanation: bindText(node.explanation, vars),
    items: (node.items ?? []).map((item) => ({ ...item, text: bindText(item.text, vars) })),
  };
}

/** 解析连线配对文本：题干、列标题与配对内容插值 */
export function resolveMatchingNode(node: MatchingNode, vars: BindingVariables): MatchingNode {
  return {
    ...node,
    prompt: bindText(node.prompt, vars),
    leftTitle: bindText(node.leftTitle, vars),
    rightTitle: bindText(node.rightTitle, vars),
    explanation: bindText(node.explanation, vars),
    pairs: (node.pairs ?? []).map((pair) => ({
      ...pair,
      left: bindText(pair.left, vars),
      right: bindText(pair.right, vars),
    })),
  };
}

/** 解析步骤条文本：步骤标题与说明插值 */
export function resolveStepperNode(node: StepperNode, vars: BindingVariables): StepperNode {
  return {
    ...node,
    steps: (node.steps ?? []).map((step) => ({
      ...step,
      title: bindText(step.title, vars),
      desc: bindText(step.desc, vars),
    })),
  };
}

/** 解析标签页文本：标签、标题与正文插值 */
export function resolveTabsNode(node: TabsNode, vars: BindingVariables): TabsNode {
  return {
    ...node,
    items: (node.items ?? []).map((item) => ({
      ...item,
      label: bindText(item.label, vars),
      title: bindText(item.title, vars),
      body: bindText(item.body, vars),
    })),
  };
}

/** 解析学生画板文本：标题与提示插值 */
export function resolveDrawBoardNode(node: DrawBoardNode, vars: BindingVariables): DrawBoardNode {
  return { ...node, title: bindText(node.title, vars), prompt: bindText(node.prompt, vars) };
}

/** 解析游戏壳文本：标题、提示与完成文案插值 */
export function resolveGameShellNode(node: GameShellNode, vars: BindingVariables): GameShellNode {
  return { ...node, title: bindText(node.title, vars), prompt: bindText(node.prompt, vars), doneText: bindText(node.doneText, vars) };
}

/** 按节点类型分发变量绑定解析；文本节点由视图自身插值，不在此处理 */
export function resolveNodeBindings(node: SceneNode, vars: BindingVariables): SceneNode {
  switch (node.type) {
    case 'chart':
      return resolveChartNode(node, vars);
    case 'table':
      return resolveTableNode(node, vars);
    case 'progress':
      return node as ProgressNode;
    case 'hotspot':
      return resolveHotspotNode(node, vars);
    case 'quizChoice':
      return resolveQuizNode(node, vars);
    case 'fillBlank':
      return resolveFillBlankNode(node, vars);
    case 'sortable':
      return resolveSortableNode(node, vars);
    case 'matching':
      return resolveMatchingNode(node, vars);
    case 'stepper':
      return resolveStepperNode(node, vars);
    case 'tabs':
      return resolveTabsNode(node, vars);
    case 'drawBoard':
      return resolveDrawBoardNode(node, vars);
    case 'gameShell':
      return resolveGameShellNode(node, vars);
    default:
      return node;
  }
}

/** 递归解析页面节点树（分组展开子节点），返回新数组；未绑定的节点保持原引用 */
export function resolveNodesBindings(nodes: SceneNode[], vars: BindingVariables): SceneNode[] {
  return nodes.map((node) => {
    if (node.type !== 'group') return resolveNodeBindings(node, vars);
    const shape = resolveNodeBindings(node, vars) as typeof node;
    return { ...shape, children: resolveNodesBindings(node.children, vars) };
  });
}
