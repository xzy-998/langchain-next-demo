/**
 * 页面无障碍文本摘要：提取页面内可见且对读屏有意义的文字（含模板插值后的动态文本），
 * 去重、整理为中文可读的摘要与详细内容，并限制长度供播放器读屏区域与实时播报使用。
 */

import { formatCounterValue } from './format';
import { interpolateText } from './templateText';
import type { Page, SceneNode } from './types';

/** 读取页面摘要时的运行时状态覆盖（显隐变化、题目反馈与标签页当前项） */
export interface PageAccessibilityOptions {
  /** 判断节点当前是否可见，用于反映播放中 show/hide 动作后的状态 */
  isVisible?: (node: SceneNode) => boolean;
  /** 按节点 ID 覆盖文本列表，用于题目判题反馈、标签页切换等视图内部状态 */
  nodeTexts?: Map<string, string[]>;
  /** 游戏状态摘要（≤60 字，如「Lv.3，320 经验，连击 3，已完成 4/6」），追加到摘要与详情末尾 */
  extraSummary?: string;
}

/** 游戏状态摘要最大长度（超出截断并补省略号） */
export const ACCESSIBLE_EXTRA_SUMMARY_LIMIT = 60;

/** 规范化游戏状态摘要：压缩空白并截断到 60 字以内 */
function normalizeExtraSummary(value: string | undefined): string {
  if (!value) return '';
  const text = String(value).replace(/\s+/g, ' ').trim();
  if (!text) return '';
  if (text.length <= ACCESSIBLE_EXTRA_SUMMARY_LIMIT) return text;
  return truncateText(text, ACCESSIBLE_EXTRA_SUMMARY_LIMIT);
}

export interface PageAccessibilitySummary {
  /** 简短摘要，约 400 字以内，适合状态区播报 */
  summary: string;
  /** 完整内容列表，约 1200 字以内，适合读屏浏览当前页面 */
  details: string;
}

/** 摘要与详情最大长度（按 JavaScript 字符串长度计，末尾截断时补省略号） */
export const ACCESSIBLE_SUMMARY_LIMIT = 400;
export const ACCESSIBLE_DETAILS_LIMIT = 1200;
/** 表格最多读取的表头数量，避免宽表挤占全部摘要 */
const MAX_TABLE_COLUMNS = 8;

/** 求值模板并压缩空白，保证单条读屏文本简洁 */
function readableText(value: unknown, variables: Record<string, string>): string {
  const raw = interpolateText(String(value ?? ''), variables);
  return raw.replace(/\s+/g, ' ').trim();
}

/** 按出现顺序加入去重后的文本列表 */
function pushText(list: string[], seen: Set<string>, text: string): void {
  if (!text || seen.has(text)) return;
  seen.add(text);
  list.push(text);
}

/** 按节点类型收集读屏文本；分组节点递归处理可见子节点 */
function collectNodeText(
  node: SceneNode,
  variables: Record<string, string>,
  list: string[],
  seen: Set<string>,
  options?: PageAccessibilityOptions,
): void {
  if (!node) return;
  const visible = options?.isVisible ? options.isVisible(node) : node.visible !== false;
  if (!visible) return;
  const add = (value: unknown): void => pushText(list, seen, readableText(value, variables));
  if (node.type !== 'group') {
    const override = options?.nodeTexts?.get(node.id);
    if (override) {
      for (const text of override) add(text);
      return;
    }
  }

  switch (node.type) {
    case 'text':
      // 计数器节点的展示内容由计数器配置决定，其余节点按模板插值求值
      if (node.counter) add(formatCounterValue(node.counter, 1));
      else add(node.text);
      break;
    case 'button':
      add(node.label);
      break;
    case 'image': {
      // 空 alt 视为装饰图片跳过；提供 alt 时始终加入摘要
      const alt = readableText(node.alt, variables);
      if (alt) pushText(list, seen, alt);
      break;
    }
    case 'hotspot':
      add(node.label);
      break;
    case 'quizChoice':
      add(node.question);
      for (const option of node.options ?? []) add(option.text);
      break;
    case 'flipCard':
      if (node.front) {
        add(node.front.title);
        add(node.front.body);
      }
      if (node.back) {
        add(node.back.title);
        add(node.back.body);
      }
      break;
    case 'table': {
      const headers = (node.columns ?? []).slice(0, MAX_TABLE_COLUMNS);
      for (const header of headers) add(header);
      break;
    }
    case 'chart':
      add(node.title);
      break;
    case 'stepper':
      for (const step of node.steps ?? []) add(step.title);
      break;
    case 'tabs': {
      const items = node.items ?? [];
      for (const item of items) {
        add(item.label || item.title);
      }
      const active = items[Math.max(0, Math.min(items.length - 1, node.activeIndex ?? 0))];
      if (active) {
        add(active.title);
        add(active.body);
      }
      break;
    }
    case 'fillBlank':
      add(node.question);
      break;
    case 'sortable':
      add(node.prompt);
      for (const item of node.items ?? []) add(item.text);
      break;
    case 'matching':
      add(node.prompt);
      for (const pair of node.pairs ?? []) {
        add(pair.left);
        add(pair.right);
      }
      break;
    case 'slider': {
      const label = readableText(node.label, variables);
      const unit = readableText(node.unit, variables);
      if (label) pushText(list, seen, unit ? `${label}：${node.value}${unit}` : `${label}：${node.value}`);
      break;
    }
    case 'group':
      for (const child of node.children ?? []) collectNodeText(child, variables, list, seen, options);
      break;
    default:
      break;
  }
}

/** 截断文本并保证结果长度不超过 limit */
function truncateText(text: string, limit: number): string {
  if (text.length <= limit) return text;
  const budget = Math.max(0, limit - 1);
  let output = '';
  for (const char of text) {
    if (output.length + char.length > budget) break;
    output += char;
  }
  return `${output}…`;
}

/**
 * 生成指定页面的无障碍摘要与详情。
 * 返回的 summary 以页面名开头（「页面名：内容…」），方便调用方在前后拼接页码信息。
 */
export function buildPageAccessibilitySummary(
  page: Page,
  variables: Record<string, string>,
  options?: PageAccessibilityOptions,
): PageAccessibilitySummary {
  const vars = variables ?? {};
  const pageName = readableText(page?.name, vars) || '未命名页面';
  const items: string[] = [];
  const seen = new Set<string>();
  for (const node of page?.nodes ?? []) collectNodeText(node, vars, items, seen, options);

  const content = items.join('；');
  const extra = normalizeExtraSummary(options?.extraSummary);
  const baseSummary = content ? `${pageName}：${content}` : `${pageName}：本页暂无可读文字内容`;
  // 游戏状态摘要以分号追加在原摘要末尾，占用原 400 字预算；未传时输出与旧结果逐字相同
  const summaryRaw = extra ? `${baseSummary}；${extra}` : baseSummary;
  const baseDetails = content
    ? `页面：${pageName}\n内容：${items.join('\n')}`
    : `页面：${pageName}\n本页暂无可读文字内容。`;
  const detailsRaw = extra ? `${baseDetails}\n游戏状态：${extra}` : baseDetails;
  return {
    summary: truncateText(summaryRaw, ACCESSIBLE_SUMMARY_LIMIT),
    details: truncateText(detailsRaw, ACCESSIBLE_DETAILS_LIMIT),
  };
}
