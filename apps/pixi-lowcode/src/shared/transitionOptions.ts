/**
 * 页面切换过渡类型选项：页面属性面板与项目设置共用，避免两处选项不一致。
 */

import type { TransitionType } from './types';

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
];
