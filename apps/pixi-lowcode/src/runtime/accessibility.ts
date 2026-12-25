/**
 * 播放器无障碍辅助：减少动效偏好检测与监听、当前页读屏播报文本组装。
 */

import { buildPageAccessibilitySummary, type PageAccessibilityOptions } from '@/shared/accessibleText';
import type { Page } from '@/shared/types';

/** 系统“减少动效”媒体查询 */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** 读取当前系统是否开启“减少动效”偏好 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  try {
    return window.matchMedia(REDUCED_MOTION_QUERY).matches;
  } catch {
    return false;
  }
}

/**
 * 监听系统“减少动效”偏好变化，返回取消监听的函数。
 * 优先使用 addEventListener，旧环境回退到 addListener。
 */
export function watchReducedMotion(listener: (reduced: boolean) => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => undefined;
  let query: MediaQueryList;
  try {
    query = window.matchMedia(REDUCED_MOTION_QUERY);
  } catch {
    return () => undefined;
  }
  const handler = (event: MediaQueryListEvent): void => listener(!!event.matches);
  if (typeof query.addEventListener === 'function') {
    query.addEventListener('change', handler);
    return () => {
      try {
        query.removeEventListener('change', handler);
      } catch {
        // 忽略取消监听失败
      }
    };
  }
  if (typeof query.addListener === 'function') {
    query.addListener(handler);
    return () => {
      try {
        query.removeListener(handler);
      } catch {
        // 忽略取消监听失败
      }
    };
  }
  return () => undefined;
}

export interface PageAnnouncement {
  /** 简短摘要（以页面名开头） */
  summary: string;
  /** 完整页面内容 */
  details: string;
  /** 页码 + 摘要，用于读屏实时状态区 */
  status: string;
  /** 详细内容，用于当前页面内容区域 */
  content: string;
}

/** 组装指定页面的读屏播报文本（含页码与当前变量求值后的内容） */
export function buildPageAnnouncement(
  page: Page,
  pageIndex: number,
  totalPages: number,
  variables: Record<string, string>,
  options?: PageAccessibilityOptions,
): PageAnnouncement {
  const { summary, details } = buildPageAccessibilitySummary(page, variables, options);
  const total = Math.max(1, totalPages);
  const current = Math.max(1, Math.min(total, pageIndex + 1));
  return {
    summary,
    details,
    status: `第 ${current} 页，共 ${total} 页：${summary}`,
    content: details,
  };
}
