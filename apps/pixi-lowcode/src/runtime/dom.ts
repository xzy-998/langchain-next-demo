/**
 * 运行时 DOM 查询辅助：统一按选择器取元素并在缺失时抛出明确错误。
 */

/** 在给定根节点下按选择器取出元素（强类型元素由调用方指定） */
export function qs<T extends Element>(root: ParentNode, selector: string): T {
  const el = root.querySelector(selector);
  if (!el) throw new Error(`缺少元素 ${selector}`);
  return el as T;
}
