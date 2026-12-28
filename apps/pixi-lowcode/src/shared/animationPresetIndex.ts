/**
 * 动画预设索引：仅包含预设编号清单与默认关键帧回退值。
 * 供导出运行时校验项目动画面板引用，避免把完整的预设元数据（名称、描述、图标）打入导出 HTML。
 */

import type { Keyframe } from './types';

/** 全部内置动画预设编号（与 animationPresets.ts 的 ANIMATION_PRESETS 保持同序一致） */
export const ANIMATION_PRESET_IDS: string[] = [
  'fadeIn',
  'riseIn',
  'dropIn',
  'slideInLeft',
  'slideInRight',
  'zoomIn',
  'zoomInBig',
  'flipIn',
  'rotateIn',
  'bounceIn',
  'blurIn',
  'wave-rise',
  'bounce-entrance',
  'pulse',
  'shake',
  'swing',
  'flash',
  'pop',
  'spin',
  'rubber-band',
  'heartbeat',
  'hoverScale',
  'hoverLift',
  'hover-glow',
  'hover-tilt',
  'fadeOut',
  'riseOut',
  'dropOut',
  'slideOutLeft',
  'slideOutRight',
  'zoomOut',
  'fold-out',
  'blur-out',
  'float',
  'breathe',
  'spinLoop',
  'pulseLoop',
  'sway',
  'float-x',
  'glow-breathe',
  'typewriter',
  'counterUp',
  'drawLine',
  'chartReveal',
  'barFill',
  'wipeIn',
  'skate-in',
  'card-flip',
];

/** 关键帧缺省时的回退值（与首个预设 fadeIn 的关键帧一致） */
export const FALLBACK_ANIMATION_KEYFRAMES: Keyframe[] = [
  { time: 0, props: { opacity: 0 } },
  { time: 1, props: { opacity: 1 } },
];
