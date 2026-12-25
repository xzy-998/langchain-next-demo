/**
 * 节点显示名称：优先使用用户自定义名称；对于沿用默认名称（如“文本”“图标”）的节点，
 * 按类型与内容补充摘要（如“文本 · 光合作用”），便于在图层、属性、时间线与查找结果中辨认。
 */

import { NODE_TYPE_LABELS } from './defaults';
import { formatCounterValue } from './format';
import { ICONS } from './icons';
import type { SceneNode } from './types';

/** 摘要最多保留的字符数，超出后补省略号 */
const EXCERPT_LIMIT = 12;

/** 压缩连续空白并按长度截断 */
function excerpt(value: string, limit = EXCERPT_LIMIT): string {
  const text = value.replace(/\s+/g, ' ').trim();
  if (!text) return '';
  return text.length > limit ? `${text.slice(0, limit)}…` : text;
}

/** 按节点类型提取最有辨识度的内容文本 */
function contentOf(node: SceneNode): string {
  switch (node.type) {
    case 'text': {
      const counterText = node.counter ? formatCounterValue(node.counter, 1) : '';
      return excerpt(counterText.trim() || node.text);
    }
    case 'button':
      return excerpt(node.label);
    case 'image':
      return excerpt(node.alt);
    case 'icon':
      return excerpt(ICONS[node.icon]?.label ?? node.icon);
    case 'hotspot':
      return excerpt(node.label);
    case 'chart':
      return excerpt(node.title);
    case 'table':
      return excerpt((node.columns ?? []).slice(0, 2).join(' / '));
    case 'flipCard':
      return excerpt(node.front?.title ?? '');
    case 'quizChoice':
      return excerpt(node.question);
    case 'tabs':
      return excerpt((node.items ?? []).map((item) => item.label || item.title).filter(Boolean).slice(0, 2).join(' / '));
    case 'codeBlock':
      return excerpt(node.filename);
    case 'fillBlank':
      return excerpt(node.question);
    case 'stepper':
      return excerpt((node.steps ?? [])[0]?.title ?? '');
    case 'slider':
      return excerpt(node.label);
    default:
      return '';
  }
}

/**
 * 返回节点用于界面展示的名称。
 * 自定义名称原样返回；默认名称或空名称时追加内容摘要，仍无内容时回退为节点类型名称。
 */
export function nodeDisplayName(node: SceneNode): string {
  const typeLabel = NODE_TYPE_LABELS[node.type] ?? '元素';
  const name = (node.name ?? '').trim();
  if (name && name !== typeLabel) return name;
  const detail = contentOf(node);
  if (detail) return `${typeLabel} · ${detail}`;
  return name || typeLabel;
}

/** 为新建文本节点生成建议名称：截取正文前若干个非空白字符，供模板与示例内容使用 */
export function suggestTextName(text: string): string {
  return excerpt(text, 10);
}
