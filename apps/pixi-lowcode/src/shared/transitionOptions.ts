/**
 * 页面切换过渡类型选项与语义默认参数：页面属性面板、项目设置与转场运行时共用，
 * 避免多处选项与默认时长不一致。
 */

import type { EasingName, PageTransition, TransitionType } from './types';

export const TRANSITION_OPTIONS: { value: TransitionType; label: string }[] = [
  { value: 'fade', label: '淡入淡出' },
  { value: 'slideLeft', label: '向左滑动' },
  { value: 'slideRight', label: '向右滑动' },
  { value: 'slideUp', label: '向上滑动' },
  { value: 'slideDown', label: '向下滑动' },
  { value: 'push', label: '推入' },
  { value: 'zoom', label: '缩放' },
  { value: 'flip', label: '翻转' },
  { value: 'wipe', label: '擦除' },
  { value: 'circle', label: '圆形展开' },
  { value: 'blinds', label: '百叶窗' },
  { value: 'cube', label: '立方翻转' },
  { value: 'none', label: '无过渡' },
  { value: 'chapter', label: '章节过场' },
];

export interface TransitionSpec {
  group: 'basic' | 'directional' | 'spatial' | 'mask' | 'chapter';
  /** 切换类型时带入的语义建议时长（毫秒）；运行时始终以页面存储的 duration 为准 */
  defaultDurationMs: number;
  /** 新页进入缓动：减速 */
  enterEasing: EasingName;
  /** 旧页退出缓动：加速 */
  exitEasing: EasingName;
  /** 旧页退出阶段占总时长的比例 0.25..0.4 */
  exitRatio: number;
}

/** 各类转场的语义默认值：编辑器切换类型时可自动带入，模板可显式覆盖 */
export const TRANSITION_SPECS: Record<TransitionType, TransitionSpec> = {
  none: { group: 'basic', defaultDurationMs: 0, enterEasing: 'linear', exitEasing: 'linear', exitRatio: 0.3 },
  fade: { group: 'basic', defaultDurationMs: 260, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.35 },
  slideLeft: { group: 'directional', defaultDurationMs: 300, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  slideRight: { group: 'directional', defaultDurationMs: 300, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  slideUp: { group: 'directional', defaultDurationMs: 300, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  slideDown: { group: 'directional', defaultDurationMs: 300, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  push: { group: 'directional', defaultDurationMs: 320, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  zoom: { group: 'spatial', defaultDurationMs: 380, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  flip: { group: 'spatial', defaultDurationMs: 360, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  cube: { group: 'spatial', defaultDurationMs: 400, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.32 },
  wipe: { group: 'mask', defaultDurationMs: 360, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  circle: { group: 'mask', defaultDurationMs: 360, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  blinds: { group: 'mask', defaultDurationMs: 360, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  chapter: { group: 'chapter', defaultDurationMs: 480, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.25 },
};

/** 读取页面转场实际使用的退出占比：显式 exitRatio 优先，否则取语义默认，钳制到 0.25..0.4 */
export function transitionExitRatio(transition: Pick<PageTransition, 'type' | 'exitRatio'>): number {
  const spec = TRANSITION_SPECS[transition.type] ?? TRANSITION_SPECS.fade;
  const raw = typeof transition.exitRatio === 'number' && Number.isFinite(transition.exitRatio) ? transition.exitRatio : spec.exitRatio;
  return Math.max(0.25, Math.min(0.4, raw));
}
