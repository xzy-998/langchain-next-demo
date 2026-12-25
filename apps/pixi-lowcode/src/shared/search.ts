/**
 * 项目文本搜索与批量替换工具。
 * 覆盖页面级字段（页面名称、备注）以及各类型节点中的可编辑文本字段，
 * 递归进入分组子节点；替换基于深拷贝，不直接修改传入的页面数组。
 */

import { nodeDisplayName } from './nodeLabel';
import type { Page, SceneNode } from './types';

/** 单条文本命中结果 */
export interface TextMatch {
  pageIndex: number;
  pageId: string;
  pageName: string;
  /** 页面级字段为空字符串 */
  nodeId: string;
  /** 页面级字段为页面名或“页面” */
  nodeName: string;
  /** 稳定定位字段路径，如 page.name、text、steps.0.title、rows.0.1 */
  field: string;
  /** 中文可读字段名 */
  fieldLabel: string;
  /** 该字段完整当前文本 */
  value: string;
  /** 命中附近摘要（约 28 字上下文，首尾用 … 省略） */
  preview: string;
  /** 命中在 value 中的起始索引 */
  start: number;
  /** 查询串长度 */
  length: number;
}

export interface SearchTextOptions {
  caseSensitive?: boolean;
}

export interface ReplaceTextOptions extends SearchTextOptions {
  /** 仅替换指定字段中起始位置为 start 的那一处命中（用于“替换当前”） */
  start?: number;
  /** 最多替换次数，默认全部替换 */
  limit?: number;
  /** 仅替换指定页面索引 */
  pageIndex?: number;
  /** 仅替换指定节点（空字符串匹配页面级字段） */
  nodeId?: string;
  /** 仅替换精确匹配的字段路径 */
  field?: string;
}

/** 命中摘要两侧各保留的上下文字符数（合计约 28 字） */
const PREVIEW_CONTEXT = 14;

/** 字段访问描述：统一搜索与替换时的读写入口 */
interface FieldAccessor {
  pageIndex: number;
  pageId: string;
  pageName: string;
  nodeId: string;
  nodeName: string;
  field: string;
  fieldLabel: string;
  getValue: () => string;
  setValue: (next: string) => void;
}

interface PageContext {
  pageIndex: number;
  pageId: string;
  pageName: string;
}

/** 收集页面级字段（页面名称与备注） */
function collectPageFields(page: Page, pageIndex: number, out: FieldAccessor[]): void {
  const pageName = page.name || '页面';
  const ctx: PageContext = { pageIndex, pageId: page.id, pageName: page.name };
  const nodeName = pageName;
  out.push({
    ...ctx,
    nodeId: '',
    nodeName,
    field: 'page.name',
    fieldLabel: '页面名称',
    getValue: () => page.name,
    setValue: (next) => {
      page.name = next;
    },
  });
  out.push({
    ...ctx,
    nodeId: '',
    nodeName,
    field: 'page.notes',
    fieldLabel: '页面备注',
    getValue: () => page.notes,
    setValue: (next) => {
      page.notes = next;
    },
  });
}

/** 往字段列表追加一个节点文本字段 */
function pushNodeField(
  out: FieldAccessor[],
  ctx: PageContext,
  node: SceneNode,
  field: string,
  fieldLabel: string,
  getValue: () => string,
  setValue: (next: string) => void,
): void {
  out.push({
    pageIndex: ctx.pageIndex,
    pageId: ctx.pageId,
    pageName: ctx.pageName,
    nodeId: node.id,
    nodeName: nodeDisplayName(node),
    field,
    fieldLabel,
    getValue,
    setValue,
  });
}

/** 按节点类型收集全部可搜索文本字段，分组则递归子节点 */
function collectNodeFields(node: SceneNode, ctx: PageContext, out: FieldAccessor[]): void {
  switch (node.type) {
    case 'text': {
      const target = node;
      pushNodeField(out, ctx, target, 'text', '正文', () => target.text, (next) => {
        target.text = next;
      });
      break;
    }
    case 'button': {
      const target = node;
      pushNodeField(out, ctx, target, 'label', '按钮文字', () => target.label, (next) => {
        target.label = next;
      });
      break;
    }
    case 'hotspot': {
      const target = node;
      pushNodeField(out, ctx, target, 'label', '热点标签', () => target.label, (next) => {
        target.label = next;
      });
      pushNodeField(out, ctx, target, 'tip', '提示内容', () => target.tip, (next) => {
        target.tip = next;
      });
      break;
    }
    case 'flipCard': {
      const target = node;
      pushNodeField(out, ctx, target, 'front.title', '正面标题', () => target.front.title, (next) => {
        target.front.title = next;
      });
      pushNodeField(out, ctx, target, 'front.body', '正面正文', () => target.front.body, (next) => {
        target.front.body = next;
      });
      pushNodeField(out, ctx, target, 'back.title', '背面标题', () => target.back.title, (next) => {
        target.back.title = next;
      });
      pushNodeField(out, ctx, target, 'back.body', '背面正文', () => target.back.body, (next) => {
        target.back.body = next;
      });
      pushNodeField(out, ctx, target, 'hint', '翻转提示', () => target.hint, (next) => {
        target.hint = next;
      });
      break;
    }
    case 'quizChoice': {
      const target = node;
      pushNodeField(out, ctx, target, 'prefix', '题目前缀', () => target.prefix, (next) => {
        target.prefix = next;
      });
      pushNodeField(out, ctx, target, 'question', '题目', () => target.question, (next) => {
        target.question = next;
      });
      target.options.forEach((option, index) => {
        pushNodeField(
          out,
          ctx,
          target,
          `options.${index}.text`,
          '选项文本',
          () => option.text,
          (next) => {
            option.text = next;
          },
        );
      });
      pushNodeField(out, ctx, target, 'explanation', '题目解析', () => target.explanation, (next) => {
        target.explanation = next;
      });
      pushNodeField(out, ctx, target, 'correctText', '正确提示', () => target.correctText, (next) => {
        target.correctText = next;
      });
      pushNodeField(out, ctx, target, 'wrongText', '错误提示', () => target.wrongText, (next) => {
        target.wrongText = next;
      });
      break;
    }
    case 'tabs': {
      const target = node;
      target.items.forEach((item, index) => {
        pushNodeField(out, ctx, target, `items.${index}.label`, '标签名称', () => item.label, (next) => {
          item.label = next;
        });
        pushNodeField(out, ctx, target, `items.${index}.title`, '标签标题', () => item.title, (next) => {
          item.title = next;
        });
        pushNodeField(out, ctx, target, `items.${index}.body`, '标签正文', () => item.body, (next) => {
          item.body = next;
        });
      });
      break;
    }
    case 'stepper': {
      const target = node;
      target.steps.forEach((step, index) => {
        pushNodeField(out, ctx, target, `steps.${index}.title`, '步骤标题', () => step.title, (next) => {
          step.title = next;
        });
        pushNodeField(out, ctx, target, `steps.${index}.desc`, '步骤说明', () => step.desc, (next) => {
          step.desc = next;
        });
      });
      break;
    }
    case 'slider': {
      const target = node;
      pushNodeField(out, ctx, target, 'label', '滑块标签', () => target.label, (next) => {
        target.label = next;
      });
      break;
    }
    case 'codeBlock': {
      const target = node;
      pushNodeField(out, ctx, target, 'filename', '文件名', () => target.filename, (next) => {
        target.filename = next;
      });
      pushNodeField(out, ctx, target, 'code', '代码', () => target.code, (next) => {
        target.code = next;
      });
      break;
    }
    case 'fillBlank': {
      const target = node;
      pushNodeField(out, ctx, target, 'prefix', '题目前缀', () => target.prefix, (next) => {
        target.prefix = next;
      });
      pushNodeField(out, ctx, target, 'question', '题目', () => target.question, (next) => {
        target.question = next;
      });
      target.blanks.forEach((blank, index) => {
        pushNodeField(
          out,
          ctx,
          target,
          `blanks.${index}.label`,
          '填空标签',
          () => blank.label,
          (next) => {
            blank.label = next;
          },
        );
        pushNodeField(
          out,
          ctx,
          target,
          `blanks.${index}.placeholder`,
          '填空占位提示',
          () => blank.placeholder,
          (next) => {
            blank.placeholder = next;
          },
        );
      });
      pushNodeField(out, ctx, target, 'explanation', '题目解析', () => target.explanation, (next) => {
        target.explanation = next;
      });
      pushNodeField(out, ctx, target, 'correctText', '正确提示', () => target.correctText, (next) => {
        target.correctText = next;
      });
      pushNodeField(out, ctx, target, 'wrongText', '错误提示', () => target.wrongText, (next) => {
        target.wrongText = next;
      });
      break;
    }
    case 'sortable': {
      const target = node;
      pushNodeField(out, ctx, target, 'prompt', '题目说明', () => target.prompt, (next) => {
        target.prompt = next;
      });
      target.items.forEach((item, index) => {
        pushNodeField(out, ctx, target, `items.${index}.text`, '条目文本', () => item.text, (next) => {
          item.text = next;
        });
      });
      pushNodeField(out, ctx, target, 'explanation', '题目解析', () => target.explanation, (next) => {
        target.explanation = next;
      });
      pushNodeField(out, ctx, target, 'correctText', '正确提示', () => target.correctText, (next) => {
        target.correctText = next;
      });
      pushNodeField(out, ctx, target, 'wrongText', '错误提示', () => target.wrongText, (next) => {
        target.wrongText = next;
      });
      break;
    }
    case 'matching': {
      const target = node;
      pushNodeField(out, ctx, target, 'prompt', '题目说明', () => target.prompt, (next) => {
        target.prompt = next;
      });
      pushNodeField(out, ctx, target, 'leftTitle', '左侧标题', () => target.leftTitle, (next) => {
        target.leftTitle = next;
      });
      pushNodeField(out, ctx, target, 'rightTitle', '右侧标题', () => target.rightTitle, (next) => {
        target.rightTitle = next;
      });
      target.pairs.forEach((pair, index) => {
        pushNodeField(out, ctx, target, `pairs.${index}.left`, '左侧文本', () => pair.left, (next) => {
          pair.left = next;
        });
        pushNodeField(out, ctx, target, `pairs.${index}.right`, '右侧文本', () => pair.right, (next) => {
          pair.right = next;
        });
      });
      pushNodeField(out, ctx, target, 'explanation', '题目解析', () => target.explanation, (next) => {
        target.explanation = next;
      });
      pushNodeField(out, ctx, target, 'correctText', '正确提示', () => target.correctText, (next) => {
        target.correctText = next;
      });
      pushNodeField(out, ctx, target, 'wrongText', '错误提示', () => target.wrongText, (next) => {
        target.wrongText = next;
      });
      break;
    }
    case 'chart': {
      const target = node;
      pushNodeField(out, ctx, target, 'title', '图表标题', () => target.title, (next) => {
        target.title = next;
      });
      target.categories.forEach((category, index) => {
        pushNodeField(out, ctx, target, `categories.${index}`, '分类名称', () => category, (next) => {
          target.categories[index] = next;
        });
      });
      target.series.forEach((series, index) => {
        pushNodeField(out, ctx, target, `series.${index}.name`, '系列名称', () => series.name, (next) => {
          series.name = next;
        });
      });
      break;
    }
    case 'table': {
      const target = node;
      target.columns.forEach((column, index) => {
        pushNodeField(out, ctx, target, `columns.${index}`, '列标题', () => column, (next) => {
          target.columns[index] = next;
        });
      });
      target.rows.forEach((row, rowIndex) => {
        row.forEach((cell, colIndex) => {
          pushNodeField(
            out,
            ctx,
            target,
            `rows.${rowIndex}.${colIndex}`,
            '表格单元格',
            () => cell,
            (next) => {
              row[colIndex] = next;
            },
          );
        });
      });
      break;
    }
    case 'timer': {
      const target = node;
      pushNodeField(out, ctx, target, 'finishedText', '结束提示', () => target.finishedText, (next) => {
        target.finishedText = next;
      });
      break;
    }
    case 'group': {
      for (const child of node.children) collectNodeFields(child, ctx, out);
      break;
    }
    default:
      // image / icon / shape / progress / effect 没有需要搜索的内容文本字段
      break;
  }
}

/** 收集整个页面数组中的全部文本字段描述 */
function collectAllFields(pages: Page[]): FieldAccessor[] {
  const out: FieldAccessor[] = [];
  pages.forEach((page, pageIndex) => {
    collectPageFields(page, pageIndex, out);
    const ctx: PageContext = { pageIndex, pageId: page.id, pageName: page.name };
    for (const node of page.nodes) collectNodeFields(node, ctx, out);
  });
  return out;
}

/** 查找查询串在文本中的所有出现位置（不重叠） */
function findOccurrences(value: string, query: string, caseSensitive: boolean): number[] {
  const positions: number[] = [];
  if (!value || !query) return positions;
  if (caseSensitive) {
    let from = 0;
    while (from <= value.length - query.length) {
      const index = value.indexOf(query, from);
      if (index === -1) break;
      positions.push(index);
      from = index + query.length;
    }
    return positions;
  }
  const lowerValue = value.toLocaleLowerCase();
  const lowerQuery = query.toLocaleLowerCase();
  if (!lowerQuery) return positions;
  let from = 0;
  while (from <= lowerValue.length - lowerQuery.length) {
    const index = lowerValue.indexOf(lowerQuery, from);
    if (index === -1) break;
    positions.push(index);
    from = index + lowerQuery.length;
  }
  return positions;
}

/** 生成命中附近的摘要文本，首尾超出时用省略号标记 */
function buildPreview(value: string, start: number, length: number): string {
  const from = Math.max(0, start - PREVIEW_CONTEXT);
  const to = Math.min(value.length, start + length + PREVIEW_CONTEXT);
  const head = from > 0 ? '…' : '';
  const tail = to < value.length ? '…' : '';
  return `${head}${value.slice(from, to)}${tail}`;
}

/** 深拷贝页面数组，确保替换不修改入参 */
function clonePages(pages: Page[]): Page[] {
  if (typeof structuredClone === 'function') return structuredClone(pages);
  return JSON.parse(JSON.stringify(pages)) as Page[];
}

/**
 * 在项目页面中搜索文本。
 * 查询串去除首尾空格后为空返回空数组；同一字段内多处命中各生成一条结果。
 */
export function searchProjectText(
  pages: Page[],
  query: string,
  options?: SearchTextOptions,
): TextMatch[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const caseSensitive = options?.caseSensitive === true;
  const results: TextMatch[] = [];
  for (const accessor of collectAllFields(pages)) {
    const value = accessor.getValue();
    if (!value) continue;
    const positions = findOccurrences(value, trimmed, caseSensitive);
    for (const start of positions) {
      results.push({
        pageIndex: accessor.pageIndex,
        pageId: accessor.pageId,
        pageName: accessor.pageName,
        nodeId: accessor.nodeId,
        nodeName: accessor.nodeName,
        field: accessor.field,
        fieldLabel: accessor.fieldLabel,
        value,
        preview: buildPreview(value, start, trimmed.length),
        start,
        length: trimmed.length,
      });
    }
  }
  return results;
}

/**
 * 批量替换项目页面中的文本。
 * 对 pages 做深拷贝后替换并返回新数组与替换次数；空查询原样返回原引用。
 */
export function replaceProjectText(
  pages: Page[],
  query: string,
  replacement: string,
  options?: ReplaceTextOptions,
): { pages: Page[]; count: number } {
  const trimmed = query.trim();
  if (!trimmed) return { pages, count: 0 };
  const caseSensitive = options?.caseSensitive === true;
  const rawLimit = options?.limit;
  const limit =
    rawLimit === undefined || Number.isNaN(rawLimit)
      ? Number.POSITIVE_INFINITY
      : Math.max(0, Math.floor(rawLimit));

  const cloned = clonePages(pages);
  let remaining = limit;
  let count = 0;

  for (const accessor of collectAllFields(cloned)) {
    if (remaining <= 0) break;
    if (options?.pageIndex !== undefined && accessor.pageIndex !== options.pageIndex) continue;
    if (options?.nodeId !== undefined && accessor.nodeId !== options.nodeId) continue;
    if (options?.field !== undefined && accessor.field !== options.field) continue;

    const value = accessor.getValue();
    if (!value) continue;
    let positions = findOccurrences(value, trimmed, caseSensitive);
    if (positions.length === 0) continue;
    // 指定 start 时只替换该位置的命中，避免“替换当前”总是改同一字段的第一处
    if (options?.start !== undefined) {
      if (!positions.includes(options.start)) continue;
      positions = [options.start];
    }
    if (positions.length > remaining) positions = positions.slice(0, remaining);

    // 从后往前按切片拼接，保证同一字段多次命中时前面的索引不被影响，
    // 同时替换文本按字面量写入，不解析 $& 等 String.replace 特殊语义。
    let next = value;
    for (let index = positions.length - 1; index >= 0; index -= 1) {
      const start = positions[index];
      next = `${next.slice(0, start)}${replacement}${next.slice(start + trimmed.length)}`;
    }
    accessor.setValue(next);
    count += positions.length;
    remaining -= positions.length;
  }

  return { pages: cloned, count };
}
