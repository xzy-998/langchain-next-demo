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

type CompactPreset = [
  string,
  string,
  number,
  string,
  string,
  number,
  number,
  number,
  [number, Record<string, number>][],
  Partial<AnimationPreset>?,
];

const PRESET_EASINGS: EasingName[] = ["easeOutCubic","easeInOutCubic","linear","easeInOutSine","easeInOutQuad","easeOutQuad","easeInCubic"];
const PRESET_TRIGGERS: AnimationTrigger[] = ["enter","click","hover","manual"];
const PRESET_PROP_KEYS: Record<string, string> = {"o":"opacity","x":"x","y":"y","sx":"scaleX","sy":"scaleY","r":"rotation","b":"blur","br":"brightness","p":"progress","c":"countProgress","w":"wipe"};

/** 把紧凑元组还原为完整预设对象（键与关键帧属性名在解码时展开） */
function decodePreset(row: CompactPreset): AnimationPreset {
  const [id, name, group, description, icon, trigger, duration, easing, frames, extra] = row;
  const preset: AnimationPreset = {
    id,
    name,
    group: PRESET_GROUPS[group],
    description,
    icon,
    trigger: PRESET_TRIGGERS[trigger],
    duration,
    easing: PRESET_EASINGS[easing],
    keyframes: frames.map((frame) => {
      const source = frame[1];
      const props: Record<string, number> = {};
      for (const key in source) props[PRESET_PROP_KEYS[key]] = source[key];
      return { time: frame[0], props: props as Keyframe['props'] };
    }),
  };
  if (extra) Object.assign(preset, extra);
  return preset;
}

const COMPACT_PRESETS: CompactPreset[] = [
  ["fadeIn", "淡入", 0, "透明度从 0 渐变到 1", "sparkles", 0, 520, 0, [[0,{"o":0}],[1,{"o":1}]]],
  ["riseIn", "上浮进入", 0, "从下方轻轻上浮并淡入", "arrowUp", 0, 560, 0, [[0,{"o":0,"y":44}],[1,{"o":1,"y":0}]]],
  ["dropIn", "下浮进入", 0, "从上方落下并淡入", "arrowDown", 0, 560, 0, [[0,{"o":0,"y":-44}],[1,{"o":1,"y":0}]]],
  ["slideInLeft", "左滑进入", 0, "从左侧滑入并淡入", "arrowRight", 0, 560, 0, [[0,{"o":0,"x":-68}],[1,{"o":1,"x":0}]]],
  ["slideInRight", "右滑进入", 0, "从右侧滑入并淡入", "arrowLeft", 0, 560, 0, [[0,{"o":0,"x":68}],[1,{"o":1,"x":0}]]],
  ["zoomIn", "放大进入", 0, "由小变大并淡入", "zoomIn", 0, 520, 0, [[0,{"o":0,"sx":0.86,"sy":0.86}],[1,{"o":1,"sx":1,"sy":1}]]],
  ["zoomInBig", "缩小进入", 0, "由大收拢到原始尺寸并淡入", "zoomOut", 0, 520, 0, [[0,{"o":0,"sx":1.14,"sy":1.14}],[1,{"o":1,"sx":1,"sy":1}]]],
  ["flipIn", "翻转进入", 0, "沿竖直轴翻转展开", "rotate", 0, 640, 0, [[0,{"o":0,"sx":0}],[1,{"o":1,"sx":1}]]],
  ["rotateIn", "旋转进入", 0, "带角度回正并放大淡入", "rotate", 0, 620, 0, [[0,{"o":0,"r":-16,"sx":0.9,"sy":0.9}],[1,{"o":1,"r":0,"sx":1,"sy":1}]]],
  ["bounceIn", "弹跳进入", 0, "落下后回弹两次落定", "zap", 0, 880, 0, [[0,{"o":0,"y":64}],[0.5,{"o":1,"y":0}],[0.72,{"y":-18}],[0.88,{"y":6}],[1,{"y":0}]]],
  ["blurIn", "模糊进入", 0, "从模糊状态聚焦清晰", "eye", 0, 640, 0, [[0,{"o":0,"b":16}],[1,{"o":1,"b":0}]]],
  ["wave-rise", "波浪上浮", 0, "自下而上浮起，同时左右轻摆并淡入", "arrowUp", 0, 700, 0, [[0,{"o":0,"y":48,"r":-8}],[0.45,{"o":1,"y":-6,"r":4}],[0.75,{"y":3,"r":-2}],[1,{"o":1,"y":0,"r":0}]]],
  ["bounce-entrance", "弹跳登场", 0, "从下方落下并连续回弹两次后落定", "zap", 0, 900, 0, [[0,{"o":0,"y":72}],[0.4,{"o":1,"y":0}],[0.58,{"y":-26}],[0.74,{"y":0}],[0.86,{"y":-10}],[1,{"y":0}]]],
  ["pulse", "脉冲", 1, "放大后回到原状", "zap", 1, 480, 1, [[0,{"sx":1,"sy":1}],[0.5,{"sx":1.08,"sy":1.08}],[1,{"sx":1,"sy":1}]]],
  ["shake", "左右摇晃", 1, "左右快速摆动提醒注意", "refresh", 1, 540, 2, [[0,{"x":0}],[0.15,{"x":-12}],[0.32,{"x":11}],[0.5,{"x":-8}],[0.68,{"x":7}],[0.84,{"x":-4}],[1,{"x":0}]]],
  ["swing", "左右摆动", 1, "围绕中心缓缓摆动", "rotate", 1, 640, 3, [[0,{"r":0}],[0.2,{"r":7}],[0.42,{"r":-6}],[0.64,{"r":4}],[0.84,{"r":-3}],[1,{"r":0}]]],
  ["flash", "闪烁", 1, "透明度快速起伏两次", "zap", 1, 600, 4, [[0,{"o":1}],[0.25,{"o":0.2}],[0.5,{"o":1}],[0.75,{"o":0.2}],[1,{"o":1}]]],
  ["pop", "弹性放大", 1, "快速放大再回弹落定", "star", 1, 560, 0, [[0,{"sx":1,"sy":1}],[0.35,{"sx":1.16,"sy":1.16}],[0.6,{"sx":0.95,"sy":0.95}],[0.82,{"sx":1.04,"sy":1.04}],[1,{"sx":1,"sy":1}]]],
  ["spin", "旋转一圈", 1, "顺时针旋转 360 度", "refresh", 1, 800, 1, [[0,{"r":0}],[1,{"r":360}]]],
  ["rubber-band", "橡皮筋", 1, "水平与垂直方向交错拉伸回弹", "refresh", 1, 720, 2, [[0,{"sx":1,"sy":1}],[0.2,{"sx":1.25,"sy":0.75}],[0.4,{"sx":0.85,"sy":1.15}],[0.6,{"sx":1.12,"sy":0.9}],[0.8,{"sx":0.96,"sy":1.04}],[1,{"sx":1,"sy":1}]]],
  ["heartbeat", "心跳", 1, "连续两次放大脉冲后恢复原状", "heart", 1, 900, 4, [[0,{"sx":1,"sy":1}],[0.16,{"sx":1.14,"sy":1.14}],[0.32,{"sx":1,"sy":1}],[0.48,{"sx":1.18,"sy":1.18}],[0.68,{"sx":1,"sy":1}],[1,{"sx":1,"sy":1}]]],
  ["hoverScale", "悬停放大", 2, "鼠标移入时略微放大，移出时恢复", "zoomIn", 2, 200, 5, [[0,{"sx":1,"sy":1}],[1,{"sx":1.06,"sy":1.06}]]],
  ["hoverLift", "悬停上浮", 2, "鼠标移入时轻微上移，移出时恢复", "arrowUp", 2, 180, 5, [[0,{"y":0}],[1,{"y":-8}]]],
  ["hover-glow", "悬停发光", 2, "鼠标移入时提亮并柔和回落保持，移出时恢复", "sun", 2, 260, 5, [[0,{"br":1}],[0.6,{"br":1.35}],[1,{"br":1.22}]]],
  ["hover-tilt", "悬停轻旋", 2, "鼠标移入时轻微旋转摆动，移出时恢复", "rotate", 2, 240, 5, [[0,{"r":0}],[0.6,{"r":7}],[1,{"r":4}]]],
  ["fadeOut", "淡出", 3, "透明度从 1 渐变到 0", "sparkles", 3, 400, 6, [[0,{"o":1}],[1,{"o":0}]]],
  ["riseOut", "上移退出", 3, "向上移动并淡出", "arrowUp", 3, 450, 6, [[0,{"o":1,"y":0}],[1,{"o":0,"y":-48}]]],
  ["dropOut", "下移退出", 3, "向下移动并淡出", "arrowDown", 3, 450, 6, [[0,{"o":1,"y":0}],[1,{"o":0,"y":48}]]],
  ["slideOutLeft", "左滑退出", 3, "向左滑出并淡出", "arrowLeft", 3, 450, 6, [[0,{"o":1,"x":0}],[1,{"o":0,"x":-72}]]],
  ["slideOutRight", "右滑退出", 3, "向右滑出并淡出", "arrowRight", 3, 450, 6, [[0,{"o":1,"x":0}],[1,{"o":0,"x":72}]]],
  ["zoomOut", "缩小退出", 3, "缩小并淡出", "zoomOut", 3, 420, 6, [[0,{"o":1,"sx":1,"sy":1}],[1,{"o":0,"sx":0.86,"sy":0.86}]]],
  ["fold-out", "折叠退出", 3, "垂直方向压扁并淡出", "layers", 3, 420, 6, [[0,{"o":1,"sy":1}],[0.6,{"o":0.85,"sy":0.55}],[1,{"o":0,"sy":0.08}]]],
  ["blur-out", "模糊退出", 3, "逐渐模糊并淡出", "eyeOff", 3, 400, 6, [[0,{"o":1,"b":0}],[1,{"o":0,"b":18}]]],
  ["float", "漂浮", 4, "缓慢上下浮动，持续循环", "cloud", 0, 2600, 3, [[0,{"y":0}],[0.5,{"y":-12}],[1,{"y":0}]], {"repeat":-1}],
  ["breathe", "呼吸", 4, "缓慢放大缩小，持续循环", "heart", 0, 2200, 3, [[0,{"sx":1,"sy":1}],[0.5,{"sx":1.04,"sy":1.04}],[1,{"sx":1,"sy":1}]], {"repeat":-1}],
  ["spinLoop", "持续旋转", 4, "匀速顺时针旋转，持续循环", "refresh", 0, 7000, 2, [[0,{"r":0}],[1,{"r":360}]], {"repeat":-1}],
  ["pulseLoop", "脉冲循环", 4, "缩放与透明度往返循环，适合强调装饰", "target", 0, 900, 3, [[0,{"sx":1,"sy":1,"o":1}],[1,{"sx":1.14,"sy":1.14,"o":0.55}]], {"repeat":-1,"yoyo":true}],
  ["sway", "轻微摇摆", 4, "左右微微摆动，持续循环", "rotate", 0, 3600, 3, [[0,{"r":0}],[0.25,{"r":3}],[0.5,{"r":0}],[0.75,{"r":-3}],[1,{"r":0}]], {"repeat":-1}],
  ["float-x", "水平漂浮", 4, "左右缓慢来回漂浮，持续循环", "arrowRight", 0, 3000, 3, [[0,{"x":0}],[0.5,{"x":14}],[1,{"x":0}]], {"repeat":-1}],
  ["glow-breathe", "呼吸光晕", 4, "缓慢缩放并提亮，如呼吸般往复循环", "sun", 0, 2600, 3, [[0,{"sx":1,"sy":1,"br":1}],[0.5,{"sx":1.05,"sy":1.05,"br":1.3}],[1,{"sx":1,"sy":1,"br":1}]], {"repeat":-1}],
  ["typewriter", "打字机", 5, "文字逐字显现，适合台词与要点", "text", 0, 1200, 2, [[0,{"p":0}],[1,{"p":1}]], {"appliesTo":["text"],"durationFromText":true}],
  ["counterUp", "数字滚动", 5, "数字从起始值滚动到目标值", "target", 0, 1600, 0, [[0,{"c":0}],[1,{"c":1}]], {"appliesTo":["text"],"requiresCounter":true}],
  ["drawLine", "线条绘制", 5, "线条或箭头从起点逐步绘制", "edit", 0, 900, 1, [[0,{"p":0}],[1,{"p":1}]], {"appliesTo":["shape"]}],
  ["chartReveal", "图表展开", 5, "柱形生长、折线绘出或扇形扫开", "chartBar", 0, 1100, 0, [[0,{"p":0}],[1,{"p":1}]], {"appliesTo":["chart"]}],
  ["barFill", "进度填充", 5, "进度条从零填充到目标值", "chartLine", 0, 1200, 0, [[0,{"p":0}],[1,{"p":1}]], {"appliesTo":["progress"]}],
  ["wipeIn", "擦除显现", 5, "从左向右裁剪显现，适合任意元素", "image", 0, 760, 1, [[0,{"w":0}],[1,{"w":1}]]],
  ["skate-in", "滑板入场", 5, "从左侧滑入并倾斜回正，顺势淡入", "rocket", 0, 760, 0, [[0,{"o":0,"x":-96,"r":-14}],[0.55,{"o":1,"x":14,"r":4}],[0.78,{"x":-6,"r":-2}],[1,{"o":1,"x":0,"r":0}]]],
  ["card-flip", "卡片翻出", 5, "沿水平方向翻展开来，同时旋转与上下回弹", "layers", 0, 720, 0, [[0,{"o":0,"sx":0.05,"r":-12,"y":18}],[0.55,{"o":1,"sx":1.04,"r":4,"y":-8}],[0.78,{"sx":0.99,"r":-2,"y":3}],[1,{"o":1,"sx":1,"r":0,"y":0}]]],
];

export const ANIMATION_PRESETS: AnimationPreset[] = COMPACT_PRESETS.map(decodePreset);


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
