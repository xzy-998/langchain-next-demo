/**
 * 动画预设库：每个预设给出默认触发方式、时长、缓动与关键帧，
 * 添加预设后仍可在动画面板中修改全部参数与关键帧。
 */

import { createId } from './ids';
import type {
  AnimationClip,
  AnimationStartMode,
  AnimationTrigger,
  EasingName,
  Keyframe,
  NodeType,
} from './types';

export type PresetGroup = '入场' | '强调' | '悬停' | '退出' | '循环' | '特色';

export const PRESET_GROUPS: PresetGroup[] = ['入场', '强调', '悬停', '退出', '循环', '特色'];

export interface AnimationPreset {
  id: string;
  name: string;
  group: PresetGroup;
  description: string;
  icon: string;
  trigger: AnimationTrigger;
  duration: number;
  easing: EasingName;
  repeat?: number;
  yoyo?: boolean;
  keyframes: Keyframe[];
  /** 限定适用的节点类型；不设置表示所有节点可用 */
  appliesTo?: NodeType[];
  /** 文本计数预设：应用到文本节点时自动开启数字计数器 */
  requiresCounter?: boolean;
  /** 打字机预设：时长按文字长度自适应 */
  durationFromText?: boolean;
}

function kf(time: number, props: Keyframe['props']): Keyframe {
  return { time, props };
}

export const ANIMATION_PRESETS: AnimationPreset[] = [
  // ---------- 入场 ----------
  {
    id: 'fadeIn',
    name: '淡入',
    group: '入场',
    description: '透明度从 0 渐变到 1',
    icon: 'sparkles',
    trigger: 'enter',
    duration: 520,
    easing: 'easeOutCubic',
    keyframes: [kf(0, { opacity: 0 }), kf(1, { opacity: 1 })],
  },
  {
    id: 'riseIn',
    name: '上浮进入',
    group: '入场',
    description: '从下方轻轻上浮并淡入',
    icon: 'arrowUp',
    trigger: 'enter',
    duration: 560,
    easing: 'easeOutCubic',
    keyframes: [kf(0, { opacity: 0, y: 44 }), kf(1, { opacity: 1, y: 0 })],
  },
  {
    id: 'dropIn',
    name: '下浮进入',
    group: '入场',
    description: '从上方落下并淡入',
    icon: 'arrowDown',
    trigger: 'enter',
    duration: 560,
    easing: 'easeOutCubic',
    keyframes: [kf(0, { opacity: 0, y: -44 }), kf(1, { opacity: 1, y: 0 })],
  },
  {
    id: 'slideInLeft',
    name: '左滑进入',
    group: '入场',
    description: '从左侧滑入并淡入',
    icon: 'arrowRight',
    trigger: 'enter',
    duration: 560,
    easing: 'easeOutCubic',
    keyframes: [kf(0, { opacity: 0, x: -68 }), kf(1, { opacity: 1, x: 0 })],
  },
  {
    id: 'slideInRight',
    name: '右滑进入',
    group: '入场',
    description: '从右侧滑入并淡入',
    icon: 'arrowLeft',
    trigger: 'enter',
    duration: 560,
    easing: 'easeOutCubic',
    keyframes: [kf(0, { opacity: 0, x: 68 }), kf(1, { opacity: 1, x: 0 })],
  },
  {
    id: 'zoomIn',
    name: '放大进入',
    group: '入场',
    description: '由小变大并淡入',
    icon: 'zoomIn',
    trigger: 'enter',
    duration: 520,
    easing: 'easeOutCubic',
    keyframes: [kf(0, { opacity: 0, scaleX: 0.86, scaleY: 0.86 }), kf(1, { opacity: 1, scaleX: 1, scaleY: 1 })],
  },
  {
    id: 'zoomInBig',
    name: '缩小进入',
    group: '入场',
    description: '由大收拢到原始尺寸并淡入',
    icon: 'zoomOut',
    trigger: 'enter',
    duration: 520,
    easing: 'easeOutCubic',
    keyframes: [kf(0, { opacity: 0, scaleX: 1.14, scaleY: 1.14 }), kf(1, { opacity: 1, scaleX: 1, scaleY: 1 })],
  },
  {
    id: 'flipIn',
    name: '翻转进入',
    group: '入场',
    description: '沿竖直轴翻转展开',
    icon: 'rotate',
    trigger: 'enter',
    duration: 640,
    easing: 'easeOutCubic',
    keyframes: [kf(0, { opacity: 0, scaleX: 0 }), kf(1, { opacity: 1, scaleX: 1 })],
  },
  {
    id: 'rotateIn',
    name: '旋转进入',
    group: '入场',
    description: '带角度回正并放大淡入',
    icon: 'rotate',
    trigger: 'enter',
    duration: 620,
    easing: 'easeOutCubic',
    keyframes: [
      kf(0, { opacity: 0, rotation: -16, scaleX: 0.9, scaleY: 0.9 }),
      kf(1, { opacity: 1, rotation: 0, scaleX: 1, scaleY: 1 }),
    ],
  },
  {
    id: 'bounceIn',
    name: '弹跳进入',
    group: '入场',
    description: '落下后回弹两次落定',
    icon: 'zap',
    trigger: 'enter',
    duration: 880,
    easing: 'easeOutCubic',
    keyframes: [
      kf(0, { opacity: 0, y: 64 }),
      kf(0.5, { opacity: 1, y: 0 }),
      kf(0.72, { y: -18 }),
      kf(0.88, { y: 6 }),
      kf(1, { y: 0 }),
    ],
  },
  {
    id: 'blurIn',
    name: '模糊进入',
    group: '入场',
    description: '从模糊状态聚焦清晰',
    icon: 'eye',
    trigger: 'enter',
    duration: 640,
    easing: 'easeOutCubic',
    keyframes: [kf(0, { opacity: 0, blur: 16 }), kf(1, { opacity: 1, blur: 0 })],
  },
  {
    id: 'wave-rise',
    name: '波浪上浮',
    group: '入场',
    description: '自下而上浮起，同时左右轻摆并淡入',
    icon: 'arrowUp',
    trigger: 'enter',
    duration: 700,
    easing: 'easeOutCubic',
    keyframes: [
      kf(0, { opacity: 0, y: 48, rotation: -8 }),
      kf(0.45, { opacity: 1, y: -6, rotation: 4 }),
      kf(0.75, { y: 3, rotation: -2 }),
      kf(1, { opacity: 1, y: 0, rotation: 0 }),
    ],
  },
  {
    id: 'bounce-entrance',
    name: '弹跳登场',
    group: '入场',
    description: '从下方落下并连续回弹两次后落定',
    icon: 'zap',
    trigger: 'enter',
    duration: 900,
    easing: 'easeOutCubic',
    keyframes: [
      kf(0, { opacity: 0, y: 72 }),
      kf(0.4, { opacity: 1, y: 0 }),
      kf(0.58, { y: -26 }),
      kf(0.74, { y: 0 }),
      kf(0.86, { y: -10 }),
      kf(1, { y: 0 }),
    ],
  },

  // ---------- 强调 ----------
  {
    id: 'pulse',
    name: '脉冲',
    group: '强调',
    description: '放大后回到原状',
    icon: 'zap',
    trigger: 'click',
    duration: 480,
    easing: 'easeInOutCubic',
    keyframes: [kf(0, { scaleX: 1, scaleY: 1 }), kf(0.5, { scaleX: 1.08, scaleY: 1.08 }), kf(1, { scaleX: 1, scaleY: 1 })],
  },
  {
    id: 'shake',
    name: '左右摇晃',
    group: '强调',
    description: '左右快速摆动提醒注意',
    icon: 'refresh',
    trigger: 'click',
    duration: 540,
    easing: 'linear',
    keyframes: [
      kf(0, { x: 0 }),
      kf(0.15, { x: -12 }),
      kf(0.32, { x: 11 }),
      kf(0.5, { x: -8 }),
      kf(0.68, { x: 7 }),
      kf(0.84, { x: -4 }),
      kf(1, { x: 0 }),
    ],
  },
  {
    id: 'swing',
    name: '左右摆动',
    group: '强调',
    description: '围绕中心缓缓摆动',
    icon: 'rotate',
    trigger: 'click',
    duration: 640,
    easing: 'easeInOutSine',
    keyframes: [
      kf(0, { rotation: 0 }),
      kf(0.2, { rotation: 7 }),
      kf(0.42, { rotation: -6 }),
      kf(0.64, { rotation: 4 }),
      kf(0.84, { rotation: -3 }),
      kf(1, { rotation: 0 }),
    ],
  },
  {
    id: 'flash',
    name: '闪烁',
    group: '强调',
    description: '透明度快速起伏两次',
    icon: 'zap',
    trigger: 'click',
    duration: 600,
    easing: 'easeInOutQuad',
    keyframes: [
      kf(0, { opacity: 1 }),
      kf(0.25, { opacity: 0.2 }),
      kf(0.5, { opacity: 1 }),
      kf(0.75, { opacity: 0.2 }),
      kf(1, { opacity: 1 }),
    ],
  },
  {
    id: 'pop',
    name: '弹性放大',
    group: '强调',
    description: '快速放大再回弹落定',
    icon: 'star',
    trigger: 'click',
    duration: 560,
    easing: 'easeOutCubic',
    keyframes: [
      kf(0, { scaleX: 1, scaleY: 1 }),
      kf(0.35, { scaleX: 1.16, scaleY: 1.16 }),
      kf(0.6, { scaleX: 0.95, scaleY: 0.95 }),
      kf(0.82, { scaleX: 1.04, scaleY: 1.04 }),
      kf(1, { scaleX: 1, scaleY: 1 }),
    ],
  },
  {
    id: 'spin',
    name: '旋转一圈',
    group: '强调',
    description: '顺时针旋转 360 度',
    icon: 'refresh',
    trigger: 'click',
    duration: 800,
    easing: 'easeInOutCubic',
    keyframes: [kf(0, { rotation: 0 }), kf(1, { rotation: 360 })],
  },
  {
    id: 'rubber-band',
    name: '橡皮筋',
    group: '强调',
    description: '水平与垂直方向交错拉伸回弹',
    icon: 'refresh',
    trigger: 'click',
    duration: 720,
    easing: 'linear',
    keyframes: [
      kf(0, { scaleX: 1, scaleY: 1 }),
      kf(0.2, { scaleX: 1.25, scaleY: 0.75 }),
      kf(0.4, { scaleX: 0.85, scaleY: 1.15 }),
      kf(0.6, { scaleX: 1.12, scaleY: 0.9 }),
      kf(0.8, { scaleX: 0.96, scaleY: 1.04 }),
      kf(1, { scaleX: 1, scaleY: 1 }),
    ],
  },
  {
    id: 'heartbeat',
    name: '心跳',
    group: '强调',
    description: '连续两次放大脉冲后恢复原状',
    icon: 'heart',
    trigger: 'click',
    duration: 900,
    easing: 'easeInOutQuad',
    keyframes: [
      kf(0, { scaleX: 1, scaleY: 1 }),
      kf(0.16, { scaleX: 1.14, scaleY: 1.14 }),
      kf(0.32, { scaleX: 1, scaleY: 1 }),
      kf(0.48, { scaleX: 1.18, scaleY: 1.18 }),
      kf(0.68, { scaleX: 1, scaleY: 1 }),
      kf(1, { scaleX: 1, scaleY: 1 }),
    ],
  },

  // ---------- 悬停 ----------
  {
    id: 'hoverScale',
    name: '悬停放大',
    group: '悬停',
    description: '鼠标移入时略微放大，移出时恢复',
    icon: 'zoomIn',
    trigger: 'hover',
    duration: 200,
    easing: 'easeOutQuad',
    keyframes: [kf(0, { scaleX: 1, scaleY: 1 }), kf(1, { scaleX: 1.06, scaleY: 1.06 })],
  },
  {
    id: 'hoverLift',
    name: '悬停上浮',
    group: '悬停',
    description: '鼠标移入时轻微上移，移出时恢复',
    icon: 'arrowUp',
    trigger: 'hover',
    duration: 180,
    easing: 'easeOutQuad',
    keyframes: [kf(0, { y: 0 }), kf(1, { y: -8 })],
  },
  {
    id: 'hover-glow',
    name: '悬停发光',
    group: '悬停',
    description: '鼠标移入时提亮并柔和回落保持，移出时恢复',
    icon: 'sun',
    trigger: 'hover',
    duration: 260,
    easing: 'easeOutQuad',
    keyframes: [
      kf(0, { brightness: 1 }),
      kf(0.6, { brightness: 1.35 }),
      kf(1, { brightness: 1.22 }),
    ],
  },
  {
    id: 'hover-tilt',
    name: '悬停轻旋',
    group: '悬停',
    description: '鼠标移入时轻微旋转摆动，移出时恢复',
    icon: 'rotate',
    trigger: 'hover',
    duration: 240,
    easing: 'easeOutQuad',
    keyframes: [
      kf(0, { rotation: 0 }),
      kf(0.6, { rotation: 7 }),
      kf(1, { rotation: 4 }),
    ],
  },

  // ---------- 退出 ----------
  {
    id: 'fadeOut',
    name: '淡出',
    group: '退出',
    description: '透明度从 1 渐变到 0',
    icon: 'sparkles',
    trigger: 'manual',
    duration: 400,
    easing: 'easeInCubic',
    keyframes: [kf(0, { opacity: 1 }), kf(1, { opacity: 0 })],
  },
  {
    id: 'riseOut',
    name: '上移退出',
    group: '退出',
    description: '向上移动并淡出',
    icon: 'arrowUp',
    trigger: 'manual',
    duration: 450,
    easing: 'easeInCubic',
    keyframes: [kf(0, { opacity: 1, y: 0 }), kf(1, { opacity: 0, y: -48 })],
  },
  {
    id: 'dropOut',
    name: '下移退出',
    group: '退出',
    description: '向下移动并淡出',
    icon: 'arrowDown',
    trigger: 'manual',
    duration: 450,
    easing: 'easeInCubic',
    keyframes: [kf(0, { opacity: 1, y: 0 }), kf(1, { opacity: 0, y: 48 })],
  },
  {
    id: 'slideOutLeft',
    name: '左滑退出',
    group: '退出',
    description: '向左滑出并淡出',
    icon: 'arrowLeft',
    trigger: 'manual',
    duration: 450,
    easing: 'easeInCubic',
    keyframes: [kf(0, { opacity: 1, x: 0 }), kf(1, { opacity: 0, x: -72 })],
  },
  {
    id: 'slideOutRight',
    name: '右滑退出',
    group: '退出',
    description: '向右滑出并淡出',
    icon: 'arrowRight',
    trigger: 'manual',
    duration: 450,
    easing: 'easeInCubic',
    keyframes: [kf(0, { opacity: 1, x: 0 }), kf(1, { opacity: 0, x: 72 })],
  },
  {
    id: 'zoomOut',
    name: '缩小退出',
    group: '退出',
    description: '缩小并淡出',
    icon: 'zoomOut',
    trigger: 'manual',
    duration: 420,
    easing: 'easeInCubic',
    keyframes: [kf(0, { opacity: 1, scaleX: 1, scaleY: 1 }), kf(1, { opacity: 0, scaleX: 0.86, scaleY: 0.86 })],
  },
  {
    id: 'fold-out',
    name: '折叠退出',
    group: '退出',
    description: '垂直方向压扁并淡出',
    icon: 'layers',
    trigger: 'manual',
    duration: 420,
    easing: 'easeInCubic',
    keyframes: [
      kf(0, { opacity: 1, scaleY: 1 }),
      kf(0.6, { opacity: 0.85, scaleY: 0.55 }),
      kf(1, { opacity: 0, scaleY: 0.08 }),
    ],
  },
  {
    id: 'blur-out',
    name: '模糊退出',
    group: '退出',
    description: '逐渐模糊并淡出',
    icon: 'eyeOff',
    trigger: 'manual',
    duration: 400,
    easing: 'easeInCubic',
    keyframes: [kf(0, { opacity: 1, blur: 0 }), kf(1, { opacity: 0, blur: 18 })],
  },

  // ---------- 循环 ----------
  {
    id: 'float',
    name: '漂浮',
    group: '循环',
    description: '缓慢上下浮动，持续循环',
    icon: 'cloud',
    trigger: 'enter',
    duration: 2600,
    easing: 'easeInOutSine',
    repeat: -1,
    keyframes: [kf(0, { y: 0 }), kf(0.5, { y: -12 }), kf(1, { y: 0 })],
  },
  {
    id: 'breathe',
    name: '呼吸',
    group: '循环',
    description: '缓慢放大缩小，持续循环',
    icon: 'heart',
    trigger: 'enter',
    duration: 2200,
    easing: 'easeInOutSine',
    repeat: -1,
    keyframes: [kf(0, { scaleX: 1, scaleY: 1 }), kf(0.5, { scaleX: 1.04, scaleY: 1.04 }), kf(1, { scaleX: 1, scaleY: 1 })],
  },
  {
    id: 'spinLoop',
    name: '持续旋转',
    group: '循环',
    description: '匀速顺时针旋转，持续循环',
    icon: 'refresh',
    trigger: 'enter',
    duration: 7000,
    easing: 'linear',
    repeat: -1,
    keyframes: [kf(0, { rotation: 0 }), kf(1, { rotation: 360 })],
  },
  {
    id: 'pulseLoop',
    name: '脉冲循环',
    group: '循环',
    description: '缩放与透明度往返循环，适合强调装饰',
    icon: 'target',
    trigger: 'enter',
    duration: 900,
    easing: 'easeInOutSine',
    repeat: -1,
    yoyo: true,
    keyframes: [kf(0, { scaleX: 1, scaleY: 1, opacity: 1 }), kf(1, { scaleX: 1.14, scaleY: 1.14, opacity: 0.55 })],
  },
  {
    id: 'sway',
    name: '轻微摇摆',
    group: '循环',
    description: '左右微微摆动，持续循环',
    icon: 'rotate',
    trigger: 'enter',
    duration: 3600,
    easing: 'easeInOutSine',
    repeat: -1,
    keyframes: [kf(0, { rotation: 0 }), kf(0.25, { rotation: 3 }), kf(0.5, { rotation: 0 }), kf(0.75, { rotation: -3 }), kf(1, { rotation: 0 })],
  },
  {
    id: 'float-x',
    name: '水平漂浮',
    group: '循环',
    description: '左右缓慢来回漂浮，持续循环',
    icon: 'arrowRight',
    trigger: 'enter',
    duration: 3000,
    easing: 'easeInOutSine',
    repeat: -1,
    keyframes: [kf(0, { x: 0 }), kf(0.5, { x: 14 }), kf(1, { x: 0 })],
  },
  {
    id: 'glow-breathe',
    name: '呼吸光晕',
    group: '循环',
    description: '缓慢缩放并提亮，如呼吸般往复循环',
    icon: 'sun',
    trigger: 'enter',
    duration: 2600,
    easing: 'easeInOutSine',
    repeat: -1,
    keyframes: [
      kf(0, { scaleX: 1, scaleY: 1, brightness: 1 }),
      kf(0.5, { scaleX: 1.05, scaleY: 1.05, brightness: 1.3 }),
      kf(1, { scaleX: 1, scaleY: 1, brightness: 1 }),
    ],
  },

  // ---------- 特色 ----------
  {
    id: 'typewriter',
    name: '打字机',
    group: '特色',
    description: '文字逐字显现，适合台词与要点',
    icon: 'text',
    trigger: 'enter',
    duration: 1200,
    easing: 'linear',
    appliesTo: ['text'],
    durationFromText: true,
    keyframes: [kf(0, { progress: 0 }), kf(1, { progress: 1 })],
  },
  {
    id: 'counterUp',
    name: '数字滚动',
    group: '特色',
    description: '数字从起始值滚动到目标值',
    icon: 'target',
    trigger: 'enter',
    duration: 1600,
    easing: 'easeOutCubic',
    appliesTo: ['text'],
    requiresCounter: true,
    keyframes: [kf(0, { countProgress: 0 }), kf(1, { countProgress: 1 })],
  },
  {
    id: 'drawLine',
    name: '线条绘制',
    group: '特色',
    description: '线条或箭头从起点逐步绘制',
    icon: 'edit',
    trigger: 'enter',
    duration: 900,
    easing: 'easeInOutCubic',
    appliesTo: ['shape'],
    keyframes: [kf(0, { progress: 0 }), kf(1, { progress: 1 })],
  },
  {
    id: 'chartReveal',
    name: '图表展开',
    group: '特色',
    description: '柱形生长、折线绘出或扇形扫开',
    icon: 'chartBar',
    trigger: 'enter',
    duration: 1100,
    easing: 'easeOutCubic',
    appliesTo: ['chart'],
    keyframes: [kf(0, { progress: 0 }), kf(1, { progress: 1 })],
  },
  {
    id: 'barFill',
    name: '进度填充',
    group: '特色',
    description: '进度条从零填充到目标值',
    icon: 'chartLine',
    trigger: 'enter',
    duration: 1200,
    easing: 'easeOutCubic',
    appliesTo: ['progress'],
    keyframes: [kf(0, { progress: 0 }), kf(1, { progress: 1 })],
  },
  {
    id: 'wipeIn',
    name: '擦除显现',
    group: '特色',
    description: '从左向右裁剪显现，适合任意元素',
    icon: 'image',
    trigger: 'enter',
    duration: 760,
    easing: 'easeInOutCubic',
    keyframes: [kf(0, { wipe: 0 }), kf(1, { wipe: 1 })],
  },
  {
    id: 'skate-in',
    name: '滑板入场',
    group: '特色',
    description: '从左侧滑入并倾斜回正，顺势淡入',
    icon: 'rocket',
    trigger: 'enter',
    duration: 760,
    easing: 'easeOutCubic',
    keyframes: [
      kf(0, { opacity: 0, x: -96, rotation: -14 }),
      kf(0.55, { opacity: 1, x: 14, rotation: 4 }),
      kf(0.78, { x: -6, rotation: -2 }),
      kf(1, { opacity: 1, x: 0, rotation: 0 }),
    ],
  },
  {
    id: 'card-flip',
    name: '卡片翻出',
    group: '特色',
    description: '沿水平方向翻展开来，同时旋转与上下回弹',
    icon: 'layers',
    trigger: 'enter',
    duration: 720,
    easing: 'easeOutCubic',
    keyframes: [
      kf(0, { opacity: 0, scaleX: 0.05, rotation: -12, y: 18 }),
      kf(0.55, { opacity: 1, scaleX: 1.04, rotation: 4, y: -8 }),
      kf(0.78, { scaleX: 0.99, rotation: -2, y: 3 }),
      kf(1, { opacity: 1, scaleX: 1, rotation: 0, y: 0 }),
    ],
  },
];

const PRESET_MAP = new Map(ANIMATION_PRESETS.map((preset) => [preset.id, preset]));

/** 根据预设 ID 查找预设定义 */
export function getPreset(id: string): AnimationPreset | undefined {
  return PRESET_MAP.get(id);
}

/** 返回适用于指定节点类型的预设列表（通用预设 + 限定类型预设） */
export function presetsForNode(type: NodeType, shapeKind?: string): AnimationPreset[] {
  return ANIMATION_PRESETS.filter((preset) => {
    if (!preset.appliesTo) return true;
    if (preset.appliesTo.includes(type)) {
      if (preset.id === 'drawLine' && type === 'shape') {
        return shapeKind === 'line' || shapeKind === 'arrow';
      }
      return true;
    }
    return false;
  });
}

export interface CreateClipOptions {
  /** 当前页面已存在的入场动画数量，决定新片段是否自动接续上一个 */
  existingEnterCount?: number;
  /** 文本内容长度，用于计算打字机时长 */
  textLength?: number;
  trigger?: AnimationTrigger;
  startMode?: AnimationStartMode;
}

/** 由预设生成动画片段；入场动画默认接续前一个入场动画，留出 80ms 节奏间隔 */
export function createClipFromPreset(presetId: string, options: CreateClipOptions = {}): AnimationClip {
  const preset = getPreset(presetId) ?? ANIMATION_PRESETS[0];
  const existing = Math.max(0, options.existingEnterCount ?? 0);
  let trigger: AnimationTrigger = options.trigger ?? preset.trigger;
  if (preset.group === '入场') trigger = options.trigger ?? 'enter';
  if (preset.group === '循环') trigger = options.trigger ?? 'enter';

  let startMode: AnimationStartMode = options.startMode ?? 'delay';
  let delay = 0;
  if (trigger === 'enter' && options.startMode === undefined) {
    if (existing > 0) {
      startMode = 'afterPrev';
      delay = 80;
    } else {
      startMode = 'delay';
      delay = 0;
    }
  }

  let duration = preset.duration;
  if (preset.durationFromText && options.textLength && options.textLength > 0) {
    duration = Math.max(700, Math.min(5000, Math.round(options.textLength * 55)));
  }

  return {
    id: createId('a'),
    name: preset.name,
    presetId: preset.id,
    trigger,
    startMode,
    delay,
    duration,
    easing: preset.easing,
    repeat: preset.repeat ?? 0,
    yoyo: preset.yoyo ?? false,
    enabled: true,
    keyframes: preset.keyframes.map((frame) => ({
      time: frame.time,
      props: { ...frame.props },
    })),
  };
}

/** 创建自定义空白动画片段：默认从当前状态到轻微位移的示例关键帧 */
export function createBlankClip(): AnimationClip {
  return {
    id: createId('a'),
    name: '自定义动画',
    trigger: 'enter',
    startMode: 'delay',
    delay: 0,
    duration: 500,
    easing: 'easeOutCubic',
    repeat: 0,
    yoyo: false,
    enabled: true,
    keyframes: [
      { time: 0, props: { opacity: 0, y: 24 } },
      { time: 1, props: { opacity: 1, y: 0 } },
    ],
  };
}

/** 动画属性在面板与表格中展示的顺序、中文名称与建议输入步长 */
export const ANIMATABLE_PROPERTY_META: {
  key: keyof import('./types').AnimationProps;
  label: string;
  hint: string;
  step: number;
  neutral: number;
}[] = [
  { key: 'opacity', label: '不透明度', hint: '倍率，1 为原始透明度', step: 0.05, neutral: 1 },
  { key: 'x', label: '水平偏移', hint: '相对原位置的偏移像素', step: 4, neutral: 0 },
  { key: 'y', label: '垂直偏移', hint: '相对原位置的偏移像素', step: 4, neutral: 0 },
  { key: 'scaleX', label: '水平缩放', hint: '倍率，1 为原始宽度', step: 0.05, neutral: 1 },
  { key: 'scaleY', label: '垂直缩放', hint: '倍率，1 为原始高度', step: 0.05, neutral: 1 },
  { key: 'rotation', label: '旋转角度', hint: '相对原旋转的角度偏移', step: 3, neutral: 0 },
  { key: 'skewX', label: '水平斜切', hint: '角度偏移', step: 2, neutral: 0 },
  { key: 'skewY', label: '垂直斜切', hint: '角度偏移', step: 2, neutral: 0 },
  { key: 'blur', label: '模糊', hint: '叠加的模糊像素', step: 1, neutral: 0 },
  { key: 'brightness', label: '亮度', hint: '倍率，1 为原始亮度', step: 0.05, neutral: 1 },
  { key: 'saturation', label: '饱和度', hint: '倍率，1 为原始饱和度', step: 0.05, neutral: 1 },
  { key: 'hue', label: '色相偏移', hint: '角度偏移', step: 5, neutral: 0 },
  { key: 'progress', label: '展示进度', hint: '0~1，驱动打字、绘制、图表与进度条', step: 0.05, neutral: 1 },
  { key: 'countProgress', label: '计数进度', hint: '0~1，驱动数字滚动', step: 0.05, neutral: 1 },
  { key: 'wipe', label: '擦除显现', hint: '0~1，从左向右显现', step: 0.05, neutral: 1 },
];
