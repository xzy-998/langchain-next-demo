/**
 * 项目校验与规范化：导入项目文件、从本地存储恢复以及切换版本时，
 * 按默认值补齐缺失字段、剔除未知字段与非法值，确保编辑器与运行时稳定。
 */

import { ANIMATION_PRESETS } from './animationPresets';
import { NODE_TYPE_LABELS, createNode, createPage, createProject, DEFAULT_TRANSITION } from './defaults';
import { createId } from './ids';
import { ICONS } from './icons';
import { DEFAULT_FONT, normalizeHex } from './palette';
import type {
  Action,
  AnimationClip,
  AnimationProps,
  Asset,
  CodeLanguage,
  Condition,
  EasingName,
  FillBlankItem,
  Interaction,
  InteractionEvent,
  Keyframe,
  MatchPair,
  NodeType,
  Page,
  PageBackground,
  PageTransition,
  Project,
  ProjectSettings,
  SceneNode,
  SortableItem,
  StepperStep,
  TransitionType,
  Variable,
} from './types';

export const SCHEMA_VERSION = 'pixi-lowcode/v1';

const NODE_TYPES: NodeType[] = [
  'text',
  'shape',
  'image',
  'icon',
  'button',
  'chart',
  'table',
  'progress',
  'hotspot',
  'flipCard',
  'quizChoice',
  'tabs',
  'timer',
  'effect',
  'group',
  'stepper',
  'slider',
  'codeBlock',
  'fillBlank',
  'sortable',
  'matching',
];

const EASING_KEYS: EasingName[] = [
  'linear',
  'easeInQuad',
  'easeOutQuad',
  'easeInOutQuad',
  'easeInCubic',
  'easeOutCubic',
  'easeInOutCubic',
  'easeInQuart',
  'easeOutQuart',
  'easeInOutQuart',
  'easeInBack',
  'easeOutBack',
  'easeInOutBack',
  'easeOutElastic',
  'easeOutBounce',
  'easeInOutSine',
];

const TRANSITION_TYPES: TransitionType[] = [
  'none',
  'fade',
  'slideLeft',
  'slideRight',
  'slideUp',
  'slideDown',
  'push',
  'zoom',
  'flip',
  'wipe',
  'circle',
  'blinds',
  'cube',
];

const CODE_LANGUAGES: CodeLanguage[] = [
  'plaintext',
  'javascript',
  'typescript',
  'python',
  'html',
  'css',
  'json',
  'bash',
  'sql',
];

const INTERACTION_EVENTS: InteractionEvent[] = [
  'click',
  'doubleClick',
  'hoverEnter',
  'hoverLeave',
  'pressDown',
  'pressUp',
  'pageEnter',
  'pageLeave',
  'keyDown',
  'backgroundClick',
];

const NODE_EVENTS: InteractionEvent[] = ['click', 'doubleClick', 'hoverEnter', 'hoverLeave', 'pressDown', 'pressUp'];
const PAGE_EVENTS: InteractionEvent[] = ['pageEnter', 'pageLeave', 'keyDown', 'backgroundClick'];

const ANIM_PROP_KEYS: (keyof AnimationProps)[] = [
  'x',
  'y',
  'scaleX',
  'scaleY',
  'rotation',
  'skewX',
  'skewY',
  'opacity',
  'blur',
  'brightness',
  'saturation',
  'hue',
  'progress',
  'countProgress',
  'wipe',
];

const PRESET_IDS = new Set(ANIMATION_PRESETS.map((preset) => preset.id));

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isOneOf<T extends string>(value: unknown, list: T[], fallback: T): T {
  return typeof value === 'string' && (list as string[]).includes(value) ? (value as T) : fallback;
}

function num(value: unknown, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function str(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

/** 读取字符串并截断到最大长度，非字符串时使用兜底值 */
function limitStr(value: unknown, fallback: string, max: number): string {
  const text = str(value, fallback);
  return text.length > max ? text.slice(0, max) : text;
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function stringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  return value.map((item) => (typeof item === 'string' ? item : String(item ?? '')));
}

function numberArray(value: unknown, fallback: number[]): number[] {
  if (!Array.isArray(value)) return fallback;
  return value.map((item, index) => num(item, fallback[index] ?? 0));
}

function hex(value: unknown, fallback: string): string {
  return normalizeHex(typeof value === 'string' ? value : '', fallback);
}

/** 按默认值结构过滤对象，只保留默认值中存在的字段并转换基础类型 */
function sanitizeByDefaults(defaultValue: unknown, raw: unknown): unknown {
  if (typeof defaultValue === 'string') return typeof raw === 'string' ? raw : defaultValue;
  if (typeof defaultValue === 'number') return num(raw, defaultValue);
  if (typeof defaultValue === 'boolean') return bool(raw, defaultValue);
  if (Array.isArray(defaultValue)) return Array.isArray(raw) ? raw : defaultValue;
  if (isPlainObject(defaultValue)) {
    if (!isPlainObject(raw)) return defaultValue;
    const result: Record<string, unknown> = {};
    for (const key of Object.keys(defaultValue)) {
      result[key] = sanitizeByDefaults(defaultValue[key], raw[key]);
    }
    return result;
  }
  return defaultValue;
}

function ensureId(raw: unknown, seen: Set<string>, prefix: string): string {
  let id = typeof raw === 'string' && raw.trim() ? raw.trim() : createId(prefix);
  while (seen.has(id)) id = createId(prefix);
  seen.add(id);
  return id;
}

/** 规范化单个动画属性值：仅保留允许的属性与有限数字 */
function normalizeAnimProps(raw: unknown): AnimationProps {
  const result: AnimationProps = {};
  if (!isPlainObject(raw)) return result;
  for (const key of ANIM_PROP_KEYS) {
    const value = raw[key];
    if (typeof value === 'number' && Number.isFinite(value)) {
      if (key === 'opacity' || key === 'progress' || key === 'countProgress' || key === 'wipe') {
        result[key] = clamp(value, 0, 1);
      } else if (key === 'scaleX' || key === 'scaleY' || key === 'brightness' || key === 'saturation') {
        result[key] = Math.max(0, value);
      } else if (key === 'blur') {
        result[key] = Math.max(0, value);
      } else {
        result[key] = value;
      }
    }
  }
  return result;
}

function normalizeKeyframes(raw: unknown, defaults: Keyframe[]): Keyframe[] {
  const list = Array.isArray(raw) ? raw : [];
  const frames: Keyframe[] = [];
  for (const item of list) {
    if (!isPlainObject(item)) continue;
    frames.push({
      time: clamp(num(item.time, 0), 0, 1),
      props: normalizeAnimProps(item.props),
    });
  }
  frames.sort((a, b) => a.time - b.time);
  if (frames.length === 0) {
    return defaults.map((frame) => ({ time: frame.time, props: { ...frame.props } }));
  }
  if (frames.length === 1) {
    frames.push({ time: 1, props: { ...frames[0].props } });
  }
  return frames;
}

/** 规范化动画片段列表，去重片段 ID 并校验触发、缓动与关键帧 */
export function normalizeAnimations(raw: unknown): AnimationClip[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const clips: AnimationClip[] = [];
  for (const item of raw) {
    if (!isPlainObject(item)) continue;
    const presetId = typeof item.presetId === 'string' && PRESET_IDS.has(item.presetId) ? item.presetId : undefined;
    const fallbackPreset = ANIMATION_PRESETS[0];
    const keyframes = normalizeKeyframes(item.keyframes, fallbackPreset.keyframes);
    const repeatRaw = Math.floor(num(item.repeat, 0));
    clips.push({
      id: ensureId(item.id, seen, 'a'),
      name: str(item.name, '动画'),
      ...(presetId ? { presetId } : {}),
      trigger: isOneOf(item.trigger, ['enter', 'click', 'hover', 'manual'] as const, 'enter'),
      startMode: isOneOf(item.startMode, ['delay', 'afterPrev', 'withPrev'] as const, 'delay'),
      delay: clamp(num(item.delay, 0), 0, 600000),
      duration: clamp(num(item.duration, 500), 16, 600000),
      easing: isOneOf(item.easing, EASING_KEYS, 'easeOutCubic'),
      repeat: repeatRaw < 0 ? -1 : clamp(repeatRaw, 0, 999),
      yoyo: bool(item.yoyo, false),
      enabled: bool(item.enabled, true),
      keyframes,
    });
  }
  return clips;
}

function normalizeCondition(raw: unknown): Condition | null {
  if (!isPlainObject(raw)) return null;
  const variable = str(raw.variable, '').trim();
  if (!variable) return null;
  return {
    variable,
    operator: isOneOf(raw.operator, ['eq', 'neq', 'gt', 'lt', 'gte', 'lte', 'truthy', 'falsy'] as const, 'eq'),
    value: str(raw.value, ''),
  };
}

/** 动作嵌套最大层数（顶层动作列表为第 0 层，分支子列表最多到第 4 层） */
const MAX_ACTION_DEPTH = 4;
/** 每层动作列表的最大数量 */
const MAX_ACTIONS_PER_LEVEL = 30;

/** 递归规范化动作列表；超过最大嵌套深度的动作会被丢弃 */
function normalizeActionList(raw: unknown, seen: Set<string>, depth: number): Action[] {
  if (!Array.isArray(raw) || depth > MAX_ACTION_DEPTH) return [];
  const actions: Action[] = [];
  for (const item of raw) {
    if (actions.length >= MAX_ACTIONS_PER_LEVEL) break;
    if (!isPlainObject(item)) continue;
    const type = str(item.type, '');
    const id = ensureId(item.id, seen, 'ac');
    switch (type) {
      case 'gotoPage':
        actions.push({
          id,
          type: 'gotoPage',
          mode: isOneOf(item.mode, ['next', 'prev', 'first', 'last', 'page'] as const, 'next'),
          pageId: str(item.pageId, ''),
        });
        break;
      case 'playAnimation':
        actions.push({
          id,
          type: 'playAnimation',
          nodeId: str(item.nodeId, ''),
          clipId: str(item.clipId, ''),
        });
        break;
      case 'stopAnimation':
        actions.push({
          id,
          type: 'stopAnimation',
          nodeId: str(item.nodeId, ''),
          clipId: str(item.clipId, ''),
          reset: bool(item.reset, true),
        });
        break;
      case 'show':
      case 'hide':
      case 'toggle':
        actions.push({
          id,
          type,
          nodeId: str(item.nodeId, ''),
          effect: isOneOf(item.effect, ['none', 'fade', 'rise', 'drop', 'slideLeft', 'slideRight', 'zoom', 'pop'] as const, 'fade'),
        });
        break;
      case 'setVariable':
        actions.push({
          id,
          type: 'setVariable',
          name: str(item.name, ''),
          op: isOneOf(item.op, ['set', 'add', 'toggle'] as const, 'set'),
          value: str(item.value, ''),
        });
        break;
      case 'playAudio':
        actions.push({
          id,
          type: 'playAudio',
          assetId: str(item.assetId, ''),
          loop: bool(item.loop, false),
        });
        break;
      case 'stopAudio':
        actions.push({ id, type: 'stopAudio' });
        break;
      case 'openUrl': {
        const url = sanitizeUrl(str(item.url, ''));
        actions.push({ id, type: 'openUrl', url, newWindow: bool(item.newWindow, true) });
        break;
      }
      case 'fullscreen':
        actions.push({ id, type: 'fullscreen', exit: bool(item.exit, false) });
        break;
      case 'restart':
        actions.push({ id, type: 'restart' });
        break;
      case 'resetPage':
        actions.push({ id, type: 'resetPage' });
        break;
      case 'wait':
        actions.push({
          id,
          type: 'wait',
          duration: clamp(Math.round(num(item.duration, 0)), 0, 60000),
        });
        break;
      case 'branch': {
        // 到达最大分支嵌套层数后丢弃更深层的分支动作
        if (depth >= MAX_ACTION_DEPTH) break;
        const condition = normalizeCondition(item.condition) ?? { variable: '', operator: 'falsy' as const, value: '' };
        actions.push({
          id,
          type: 'branch',
          condition,
          then: normalizeActionList(item.then, seen, depth + 1),
          else: normalizeActionList(item.else, seen, depth + 1),
        });
        break;
      }
      default:
        break;
    }
  }
  return actions;
}

/** 规范化交互动作列表，支持 wait 与最多 4 层嵌套的 branch，所有动作分配唯一 ID */
export function normalizeActions(raw: unknown): Action[] {
  return normalizeActionList(raw, new Set<string>(), 0);
}

/** 仅保留安全的外部链接协议，防止 javascript: 等可执行地址进入导出文件 */
export function sanitizeUrl(input: string): string {
  const value = String(input ?? '').trim();
  if (!value) return '';
  if (/^(https?:|mailto:|tel:)/i.test(value)) return value;
  if (/^(\/|\.\/|\.\.\/|#)/.test(value)) return value;
  return '';
}

/** 规范化交互配置；传入事件白名单以区分节点交互与页面交互 */
export function normalizeInteractions(raw: unknown, allowedEvents: InteractionEvent[]): Interaction[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: Interaction[] = [];
  for (const item of raw) {
    if (!isPlainObject(item)) continue;
    const event = isOneOf(item.event, allowedEvents, allowedEvents[0]);
    const actions = normalizeActions(item.actions);
    if (actions.length === 0) continue;
    result.push({
      id: ensureId(item.id, seen, 'i'),
      event,
      key: str(item.key, ''),
      actions,
      condition: normalizeCondition(item.condition),
      enabled: bool(item.enabled, true),
    });
  }
  return result;
}

function normalizeShadowAndFilters(clean: Record<string, unknown>, raw: Record<string, unknown>): void {
  const shadow = isPlainObject(clean.shadow) ? { ...clean.shadow } : {};
  const rawShadow = isPlainObject(raw.shadow) ? raw.shadow : {};
  shadow.enabled = bool(rawShadow.enabled, false);
  shadow.color = hex(rawShadow.color, '#0F172A');
  shadow.blur = clamp(num(rawShadow.blur, 18), 0, 120);
  shadow.offsetX = clamp(num(rawShadow.offsetX, 0), -200, 200);
  shadow.offsetY = clamp(num(rawShadow.offsetY, 8), -200, 200);
  shadow.opacity = clamp(num(rawShadow.opacity, 0.2), 0, 1);
  clean.shadow = shadow;

  const filters = isPlainObject(clean.filters) ? { ...clean.filters } : {};
  const rawFilters = isPlainObject(raw.filters) ? raw.filters : {};
  filters.blur = clamp(num(rawFilters.blur, 0), 0, 100);
  filters.brightness = clamp(num(rawFilters.brightness, 1), 0, 5);
  filters.saturation = clamp(num(rawFilters.saturation, 1), 0, 5);
  filters.hue = clamp(num(rawFilters.hue, 0), -360, 360);
  clean.filters = filters;
}

function normalizeFillOrStroke<T extends Record<string, unknown>>(defaults: T, raw: unknown): T {
  if (!isPlainObject(raw)) return defaults;
  const result = { ...defaults };
  for (const key of Object.keys(defaults)) {
    const def = defaults[key];
    const value = raw[key];
    if (typeof def === 'number') {
      (result as Record<string, unknown>)[key] = clamp(num(value, def), 0, key === 'angle' ? 360 : key === 'width' ? 200 : 1);
    } else if (typeof def === 'string') {
      if (key === 'color' || key === 'color2') {
        (result as Record<string, unknown>)[key] = hex(value, def);
      } else if (key === 'type') {
        (result as Record<string, unknown>)[key] = isOneOf(value, ['none', 'solid', 'linear'] as const, def);
      } else {
        (result as Record<string, unknown>)[key] = str(value, def);
      }
    } else if (typeof def === 'boolean') {
      (result as Record<string, unknown>)[key] = bool(value, def);
    }
  }
  return result;
}

/** 规范化单个节点：按类型默认值补全字段，修正枚举、数值范围、子节点与资源引用 */
export function normalizeNode(raw: unknown, seenIds: Set<string>): SceneNode | null {
  if (!isPlainObject(raw)) return null;
  const type = raw.type as NodeType;
  if (!NODE_TYPES.includes(type)) return null;
  const defaults = createNode(type) as unknown as Record<string, unknown>;
  const clean = sanitizeByDefaults(defaults, raw) as Record<string, unknown>;

  clean.type = type;
  clean.id = ensureId(raw.id, seenIds, 'n');
  clean.name = str(raw.name, NODE_TYPE_LABELS[type]).trim() || NODE_TYPE_LABELS[type];
  clean.x = num(raw.x, 0);
  clean.y = num(raw.y, 0);
  clean.width = clamp(num(raw.width, defaults.width as number), 1, 30000);
  clean.height = clamp(num(raw.height, defaults.height as number), 1, 30000);
  clean.rotation = clamp(num(raw.rotation, 0), -36000, 36000);
  clean.scaleX = clamp(num(raw.scaleX, 1), 0.01, 100);
  clean.scaleY = clamp(num(raw.scaleY, 1), 0.01, 100);
  clean.skewX = clamp(num(raw.skewX, 0), -89, 89);
  clean.skewY = clamp(num(raw.skewY, 0), -89, 89);
  clean.opacity = clamp(num(raw.opacity, 1), 0, 1);
  clean.visible = bool(raw.visible, true);
  clean.locked = bool(raw.locked, false);
  clean.blendMode = isOneOf(
    raw.blendMode,
    ['normal', 'multiply', 'screen', 'overlay', 'add', 'darken', 'lighten'] as const,
    'normal',
  );
  normalizeShadowAndFilters(clean, raw);
  clean.animations = normalizeAnimations(raw.animations);
  clean.interactions = normalizeInteractions(raw.interactions, NODE_EVENTS);

  switch (type) {
    case 'text': {
      const style = isPlainObject(clean.style) ? { ...clean.style } : {};
      const rawStyle = isPlainObject(raw.style) ? raw.style : {};
      style.color = hex(rawStyle.color, '#16211F');
      style.strokeColor = hex(rawStyle.strokeColor, '#FFFFFF');
      style.strokeWidth = clamp(num(rawStyle.strokeWidth, 0), 0, 40);
      style.fontSize = clamp(num(rawStyle.fontSize, 40), 6, 400);
      style.lineHeight = clamp(num(rawStyle.lineHeight, 1.4), 0.7, 4);
      style.letterSpacing = clamp(num(rawStyle.letterSpacing, 0), -20, 100);
      style.fontWeight = clamp(num(rawStyle.fontWeight, 600), 100, 900);
      style.align = isOneOf(rawStyle.align, ['left', 'center', 'right'] as const, 'left');
      style.valign = isOneOf(rawStyle.valign, ['top', 'middle', 'bottom'] as const, 'top');
      const defaultFont = isPlainObject(defaults.style) && typeof defaults.style.fontFamily === 'string' ? defaults.style.fontFamily : DEFAULT_FONT;
      style.fontFamily = str(rawStyle.fontFamily, defaultFont);
      style.wrap = bool(rawStyle.wrap, true);
      style.italic = bool(rawStyle.italic, false);
      clean.style = style;
      clean.padding = clamp(num(raw.padding, 4), 0, 200);
      clean.radius = clamp(num(raw.radius, 12), 0, 400);
      clean.background = normalizeFillOrStroke(defaults.background as Record<string, unknown>, raw.background) as never;
      if (isPlainObject(raw.counter)) {
        const counterDefaults = { from: 0, to: 100, decimals: 0, separator: true, prefix: '', suffix: '' };
        const counter = sanitizeByDefaults(counterDefaults, raw.counter) as Record<string, unknown>;
        counter.decimals = clamp(Math.round(num(counter.decimals, 0)), 0, 6);
        clean.counter = {
          from: num(counter.from, 0),
          to: num(counter.to, 100),
          decimals: counter.decimals as number,
          separator: bool(counter.separator, true),
          prefix: str(counter.prefix, ''),
          suffix: str(counter.suffix, ''),
        };
      } else {
        clean.counter = null;
      }
      break;
    }
    case 'shape': {
      clean.shape = isOneOf(
        raw.shape,
        ['rect', 'roundRect', 'ellipse', 'triangle', 'diamond', 'star', 'polygon', 'line', 'arrow', 'bubble', 'chevron'] as const,
        'rect',
      );
      clean.fill = normalizeFillOrStroke(defaults.fill as Record<string, unknown>, raw.fill) as never;
      clean.stroke = normalizeFillOrStroke(defaults.stroke as Record<string, unknown>, raw.stroke) as never;
      clean.radius = clamp(num(raw.radius, 0), 0, 2000);
      clean.sides = clamp(Math.round(num(raw.sides, 6)), 3, 12);
      clean.innerRadius = clamp(num(raw.innerRadius, 0.45), 0.1, 0.95);
      clean.arrowStart = bool(raw.arrowStart, false);
      clean.arrowEnd = bool(raw.arrowEnd, clean.shape === 'arrow');
      break;
    }
    case 'image': {
      clean.assetId = str(raw.assetId, '');
      clean.fit = isOneOf(raw.fit, ['contain', 'cover', 'fill'] as const, 'cover');
      clean.radius = clamp(num(raw.radius, 20), 0, 2000);
      clean.border = normalizeFillOrStroke(defaults.border as Record<string, unknown>, raw.border) as never;
      clean.alt = str(raw.alt, '').trim().slice(0, 200);
      break;
    }
    case 'icon': {
      const icon = str(raw.icon, 'sparkles');
      clean.icon = ICONS[icon] ? icon : 'sparkles';
      clean.color = hex(raw.color, '#1D5C54');
      clean.strokeWidth = clamp(num(raw.strokeWidth, 2), 0.5, 6);
      clean.background = normalizeFillOrStroke(defaults.background as Record<string, unknown>, raw.background) as never;
      clean.radius = clamp(num(raw.radius, 24), 0, 2000);
      break;
    }
    case 'button': {
      clean.label = str(raw.label, '按钮文字');
      const iconName = str(raw.icon, '');
      clean.icon = iconName && ICONS[iconName] ? iconName : '';
      clean.iconPosition = isOneOf(raw.iconPosition, ['left', 'right'] as const, 'left');
      clean.hoverEffect = isOneOf(raw.hoverEffect, ['none', 'lift', 'scale', 'glow'] as const, 'lift');
      const style = isPlainObject(clean.style) ? { ...clean.style } : {};
      const rawStyle = isPlainObject(raw.style) ? raw.style : {};
      style.background = hex(rawStyle.background, '#1D5C54');
      style.hoverBackground = hex(rawStyle.hoverBackground, '#26786D');
      style.textColor = hex(rawStyle.textColor, '#FFFFFF');
      style.borderColor = hex(rawStyle.borderColor, style.background as string);
      style.fontSize = clamp(num(rawStyle.fontSize, 22), 8, 160);
      style.fontWeight = clamp(num(rawStyle.fontWeight, 600), 100, 900);
      style.radius = clamp(num(rawStyle.radius, 14), 0, 500);
      style.borderWidth = clamp(num(rawStyle.borderWidth, 0), 0, 40);
      style.paddingX = clamp(num(rawStyle.paddingX, 22), 0, 200);
      clean.style = style;
      break;
    }
    case 'chart': {
      clean.chartType = isOneOf(raw.chartType, ['bar', 'hbar', 'line', 'area', 'pie', 'donut', 'radar', 'scatter'] as const, 'bar');
      clean.title = str(raw.title, '数据图表');
      clean.categories = stringArray(raw.categories, defaults.categories as string[]);
      const rawSeries = Array.isArray(raw.series) ? raw.series : [];
      const series: { name: string; values: number[]; color: string }[] = [];
      for (const item of rawSeries) {
        if (!isPlainObject(item)) continue;
        series.push({
          name: str(item.name, `系列 ${series.length + 1}`),
          values: numberArray(item.values, []),
          color: typeof item.color === 'string' && item.color.trim() ? normalizeHex(item.color, '') : '',
        });
      }
      clean.series = series.length > 0 ? series : (defaults.series as unknown[]);
      const options = isPlainObject(clean.options) ? { ...clean.options } : {};
      const rawOptions = isPlainObject(raw.options) ? raw.options : {};
      options.palette = stringArray(rawOptions.palette, (defaults.options as Record<string, unknown>).palette as string[]).map((c) => normalizeHex(c, '#1D5C54'));
      options.showLegend = bool(rawOptions.showLegend, true);
      options.showValues = bool(rawOptions.showValues, true);
      options.showGrid = bool(rawOptions.showGrid, true);
      options.showAxis = bool(rawOptions.showAxis, true);
      options.yMin = typeof rawOptions.yMin === 'number' && Number.isFinite(rawOptions.yMin) ? rawOptions.yMin : null;
      options.yMax = typeof rawOptions.yMax === 'number' && Number.isFinite(rawOptions.yMax) ? rawOptions.yMax : null;
      options.smooth = bool(rawOptions.smooth, true);
      options.radarShape = isOneOf(rawOptions.radarShape, ['polygon', 'circle'] as const, 'polygon');
      options.pointRadius = clamp(num(rawOptions.pointRadius, 5), 0, 40);
      options.valuePrefix = str(rawOptions.valuePrefix, '');
      options.valueSuffix = str(rawOptions.valueSuffix, '');
      options.fontSize = clamp(num(rawOptions.fontSize, 18), 8, 80);
      options.titleSize = clamp(num(rawOptions.titleSize, 24), 8, 120);
      options.titleColor = hex(rawOptions.titleColor, '#16211F');
      options.textColor = hex(rawOptions.textColor, '#5B6B67');
      options.axisColor = hex(rawOptions.axisColor, '#CBD7D3');
      options.gridColor = hex(rawOptions.gridColor, '#E5EDEA');
      options.barRadius = clamp(num(rawOptions.barRadius, 8), 0, 80);
      options.donutInner = clamp(num(rawOptions.donutInner, 0.58), 0.2, 0.85);
      options.background = rawOptions.background === '' || typeof rawOptions.background !== 'string' ? '' : normalizeHex(rawOptions.background, '');
      options.radius = clamp(num(rawOptions.radius, 24), 0, 500);
      options.padding = clamp(num(rawOptions.padding, 28), 0, 200);
      options.legendPosition = isOneOf(rawOptions.legendPosition, ['top', 'bottom'] as const, 'top');
      clean.options = options;
      break;
    }
    case 'table': {
      clean.columns = stringArray(raw.columns, defaults.columns as string[]);
      const rowsRaw = Array.isArray(raw.rows) ? raw.rows : [];
      clean.rows = rowsRaw.map((row) => (Array.isArray(row) ? row.map((cell) => String(cell ?? '')) : []));
      const weightsRaw = Array.isArray(raw.columnWeights) ? raw.columnWeights : [];
      clean.columnWeights = (clean.columns as string[]).map((_, index) => clamp(num(weightsRaw[index], 1), 0.2, 10));
      const style = isPlainObject(clean.style) ? { ...clean.style } : {};
      const rawStyle = isPlainObject(raw.style) ? raw.style : {};
      style.headerBg = hex(rawStyle.headerBg, '#1D5C54');
      style.headerColor = hex(rawStyle.headerColor, '#FFFFFF');
      style.rowBg = hex(rawStyle.rowBg, '#FFFFFF');
      style.altRowBg = hex(rawStyle.altRowBg, '#F3F7F5');
      style.borderColor = hex(rawStyle.borderColor, '#E2EAE7');
      style.textColor = hex(rawStyle.textColor, '#263532');
      style.borderWidth = clamp(num(rawStyle.borderWidth, 1), 0, 10);
      style.fontSize = clamp(num(rawStyle.fontSize, 18), 8, 64);
      style.headerFontSize = clamp(num(rawStyle.headerFontSize, 18), 8, 64);
      style.paddingX = clamp(num(rawStyle.paddingX, 18), 0, 100);
      style.rowHeight = clamp(num(rawStyle.rowHeight, 52), 24, 200);
      style.headerHeight = clamp(num(rawStyle.headerHeight, 54), 24, 200);
      style.radius = clamp(num(rawStyle.radius, 16), 0, 200);
      style.align = isOneOf(rawStyle.align, ['left', 'center', 'right'] as const, 'left');
      clean.style = style;
      break;
    }
    case 'progress': {
      clean.value = clamp(num(raw.value, 72), 0, 100);
      clean.orientation = isOneOf(raw.orientation, ['horizontal', 'vertical'] as const, 'horizontal');
      clean.trackColor = hex(raw.trackColor, '#E3EBE8');
      clean.fillColor = hex(raw.fillColor, '#1D5C54');
      clean.fillColor2 = hex(raw.fillColor2, '#5FD3C4');
      clean.radius = clamp(num(raw.radius, 14), 0, 100);
      clean.showLabel = bool(raw.showLabel, true);
      clean.labelColor = hex(raw.labelColor, '#16211F');
      clean.fontSize = clamp(num(raw.fontSize, 18), 8, 120);
      clean.labelPosition = isOneOf(raw.labelPosition, ['inside', 'right', 'top'] as const, 'right');
      break;
    }
    case 'hotspot': {
      clean.label = str(raw.label, '点击查看');
      clean.tip = str(raw.tip, '');
      clean.color = hex(raw.color, '#FF7A59');
      clean.labelColor = hex(raw.labelColor, '#16211F');
      clean.labelPosition = isOneOf(raw.labelPosition, ['right', 'left', 'top', 'bottom'] as const, 'right');
      clean.pulse = bool(raw.pulse, true);
      clean.tipWidth = clamp(num(raw.tipWidth, 280), 120, 800);
      break;
    }
    case 'flipCard': {
      const frontDefaults = defaults.front as Record<string, unknown>;
      const backDefaults = defaults.back as Record<string, unknown>;
      const front = normalizeFillOrStroke(frontDefaults, raw.front) as Record<string, string>;
      const back = normalizeFillOrStroke(backDefaults, raw.back) as Record<string, string>;
      front.background = hex(front.background, '#FFFFFF');
      front.color = hex(front.color, '#16211F');
      front.accent = hex(front.accent, '#1D5C54');
      back.background = hex(back.background, '#1D5C54');
      back.color = hex(back.color, '#FFFFFF');
      back.accent = hex(back.accent, '#F4B740');
      clean.front = front;
      clean.back = back;
      clean.radius = clamp(num(raw.radius, 22), 0, 500);
      clean.titleSize = clamp(num(raw.titleSize, 28), 8, 120);
      clean.bodySize = clamp(num(raw.bodySize, 18), 8, 80);
      clean.hint = str(raw.hint, '点击翻转');
      break;
    }
    case 'quizChoice': {
      clean.prefix = str(raw.prefix, '');
      clean.question = str(raw.question, '');
      const rawOptions = Array.isArray(raw.options) ? raw.options : [];
      const optionSeen = new Set<string>();
      const options = rawOptions
        .filter((item): item is Record<string, unknown> => isPlainObject(item))
        .map((item) => ({
          id: ensureId(item.id, optionSeen, 'opt'),
          text: str(item.text, ''),
          correct: bool(item.correct, false),
        }));
      clean.options = options.length > 0 ? options : (defaults.options as unknown[]);
      clean.multi = bool(raw.multi, false);
      clean.checkMode = isOneOf(raw.checkMode, ['instant', 'submit'] as const, 'instant');
      clean.explanation = str(raw.explanation, '');
      clean.correctText = str(raw.correctText, '回答正确！');
      clean.wrongText = str(raw.wrongText, '再想一想。');
      clean.variableName = str(raw.variableName, '').trim();
      const style = isPlainObject(clean.style) ? { ...clean.style } : {};
      const rawStyle = isPlainObject(raw.style) ? raw.style : {};
      style.questionColor = hex(rawStyle.questionColor, '#16211F');
      style.textColor = hex(rawStyle.textColor, '#263532');
      style.cardBg = hex(rawStyle.cardBg, '#FFFFFF');
      style.cardBorder = hex(rawStyle.cardBorder, '#DCE6E3');
      style.optionBg = hex(rawStyle.optionBg, '#F5F8F7');
      style.optionHoverBg = hex(rawStyle.optionHoverBg, '#EAF2EF');
      style.accent = hex(rawStyle.accent, '#1D5C54');
      style.correctColor = hex(rawStyle.correctColor, '#1F9D6B');
      style.wrongColor = hex(rawStyle.wrongColor, '#E05252');
      style.fontSize = clamp(num(rawStyle.fontSize, 20), 8, 80);
      style.questionSize = clamp(num(rawStyle.questionSize, 26), 8, 100);
      style.radius = clamp(num(rawStyle.radius, 14), 0, 200);
      clean.style = style;
      break;
    }
    case 'tabs': {
      const rawItems = Array.isArray(raw.items) ? raw.items : [];
      const itemsSeen = new Set<string>();
      const items = rawItems
        .filter((item): item is Record<string, unknown> => isPlainObject(item))
        .map((item) => {
          const iconName = str(item.icon, 'sparkles');
          return {
            id: ensureId(item.id, itemsSeen, 'tab'),
            label: str(item.label, '标签'),
            title: str(item.title, ''),
            body: str(item.body, ''),
            icon: ICONS[iconName] ? iconName : 'sparkles',
          };
        });
      clean.items = items.length > 0 ? items : (defaults.items as unknown[]);
      clean.activeIndex = clamp(Math.floor(num(raw.activeIndex, 0)), 0, (clean.items as unknown[]).length - 1);
      clean.layout = isOneOf(raw.layout, ['top', 'left'] as const, 'top');
      const style = isPlainObject(clean.style) ? { ...clean.style } : {};
      const rawStyle = isPlainObject(raw.style) ? raw.style : {};
      style.accent = hex(rawStyle.accent, '#1D5C54');
      style.cardBg = hex(rawStyle.cardBg, '#FFFFFF');
      style.cardBorder = hex(rawStyle.cardBorder, '#E1EAE7');
      style.tabBg = hex(rawStyle.tabBg, '#EFF4F2');
      style.activeTabColor = hex(rawStyle.activeTabColor, '#1D5C54');
      style.tabColor = hex(rawStyle.tabColor, '#5A6B67');
      style.titleColor = hex(rawStyle.titleColor, '#16211F');
      style.bodyColor = hex(rawStyle.bodyColor, '#4A5B57');
      style.tabRadius = clamp(num(rawStyle.tabRadius, 12), 0, 100);
      style.cardRadius = clamp(num(rawStyle.cardRadius, 20), 0, 200);
      style.fontSize = clamp(num(rawStyle.fontSize, 20), 8, 80);
      style.titleSize = clamp(num(rawStyle.titleSize, 26), 8, 100);
      style.tabSize = clamp(num(rawStyle.tabSize, 19), 8, 80);
      clean.style = style;
      break;
    }
    case 'timer': {
      clean.mode = isOneOf(raw.mode, ['countdown', 'stopwatch'] as const, 'countdown');
      clean.duration = clamp(num(raw.duration, 60), 1, 359999);
      clean.autoStart = bool(raw.autoStart, false);
      clean.showControls = bool(raw.showControls, true);
      clean.finishedText = str(raw.finishedText, '时间到！');
      const style = isPlainObject(clean.style) ? { ...clean.style } : {};
      const rawStyle = isPlainObject(raw.style) ? raw.style : {};
      style.color = hex(rawStyle.color, '#16211F');
      style.bg = hex(rawStyle.bg, '#FFFFFF');
      style.borderColor = hex(rawStyle.borderColor, '#DCE6E3');
      style.accent = hex(rawStyle.accent, '#1D5C54');
      style.fontSize = clamp(num(rawStyle.fontSize, 44), 10, 200);
      style.radius = clamp(num(rawStyle.radius, 20), 0, 300);
      clean.style = style;
      break;
    }
    case 'effect': {
      clean.kind = isOneOf(raw.kind, ['confetti', 'sparkles', 'snow', 'bubbles', 'fireflies'] as const, 'confetti');
      clean.colors = stringArray(raw.colors, ['#F4B740', '#FF7A59', '#5FD3C4', '#2457F5', '#FFFFFF']).map((c) => normalizeHex(c, '#F4B740'));
      clean.count = clamp(Math.round(num(raw.count, 70)), 4, 400);
      clean.speed = clamp(num(raw.speed, 1), 0.1, 5);
      clean.size = clamp(num(raw.size, 1), 0.2, 5);
      clean.loop = bool(raw.loop, false);
      clean.autoPlay = bool(raw.autoPlay, true);
      break;
    }
    case 'stepper': {
      const stepsSource = Array.isArray(raw.steps) ? raw.steps : (defaults.steps as unknown[]);
      const stepsSeen = new Set<string>();
      const steps: StepperStep[] = [];
      for (const item of stepsSource) {
        if (steps.length >= 20) break;
        if (!isPlainObject(item)) continue;
        const iconName = str(item.icon, 'target');
        steps.push({
          id: ensureId(item.id, stepsSeen, 'step'),
          title: limitStr(item.title, `步骤 ${steps.length + 1}`, 300),
          desc: limitStr(item.desc, '', 2000),
          icon: ICONS[iconName] ? iconName : 'target',
        });
      }
      clean.steps = steps;
      clean.orientation = isOneOf(raw.orientation, ['horizontal', 'vertical'] as const, 'horizontal');
      clean.activeIndex = steps.length > 0
        ? clamp(Math.floor(num(raw.activeIndex, defaults.activeIndex as number)), 0, steps.length - 1)
        : 0;
      clean.clickable = bool(raw.clickable, true);
      clean.variableName = str(raw.variableName, '').trim();
      const style = isPlainObject(clean.style) ? { ...clean.style } : {};
      const rawStyle = isPlainObject(raw.style) ? raw.style : {};
      style.accent = hex(rawStyle.accent, '#1D5C54');
      style.doneColor = hex(rawStyle.doneColor, '#1F9D6B');
      style.lineColor = hex(rawStyle.lineColor, '#CBD7D3');
      style.titleColor = hex(rawStyle.titleColor, '#16211F');
      style.descColor = hex(rawStyle.descColor, '#5B6B67');
      style.cardBg = hex(rawStyle.cardBg, '#FFFFFF');
      style.borderColor = hex(rawStyle.borderColor, '#DCE6E3');
      style.titleSize = clamp(num(rawStyle.titleSize, 20), 8, 120);
      style.descSize = clamp(num(rawStyle.descSize, 15), 8, 80);
      style.radius = clamp(num(rawStyle.radius, 16), 0, 200);
      clean.style = style;
      break;
    }
    case 'slider': {
      const rawMin = num(raw.min, 0);
      const rawMax = num(raw.max, 100);
      let min = Math.min(rawMin, rawMax);
      let max = Math.max(rawMin, rawMax);
      if (min === max) max = min + 1;
      clean.min = min;
      clean.max = max;
      const rawStep = num(raw.step, 1);
      clean.step = rawStep > 0 ? rawStep : 1;
      clean.value = clamp(num(raw.value, defaults.value as number), min, max);
      clean.label = limitStr(raw.label, '滑块', 300);
      clean.unit = limitStr(raw.unit, '', 50);
      clean.decimals = clamp(Math.round(num(raw.decimals, 0)), 0, 4);
      clean.showValue = bool(raw.showValue, true);
      clean.variableName = str(raw.variableName, '').trim();
      clean.syncFromVariable = bool(raw.syncFromVariable, false);
      clean.trackColor = hex(raw.trackColor, '#E3EBE8');
      clean.fillColor = hex(raw.fillColor, '#1D5C54');
      clean.thumbColor = hex(raw.thumbColor, '#F4B740');
      clean.textColor = hex(raw.textColor, '#16211F');
      clean.fontSize = clamp(num(raw.fontSize, 20), 8, 160);
      break;
    }
    case 'codeBlock': {
      clean.language = isOneOf(raw.language, CODE_LANGUAGES, 'plaintext');
      clean.filename = limitStr(raw.filename, '', 300);
      clean.code = limitStr(raw.code, '', 30000);
      clean.showHeader = bool(raw.showHeader, true);
      clean.showLineNumbers = bool(raw.showLineNumbers, true);
      clean.wrap = bool(raw.wrap, false);
      const highlightRaw = Array.isArray(raw.highlightLines) ? raw.highlightLines : [];
      const highlightSet = new Set<number>();
      for (const item of highlightRaw) {
        const line = num(item, 0);
        if (Number.isInteger(line) && line > 0) highlightSet.add(line);
      }
      clean.highlightLines = [...highlightSet].sort((a, b) => a - b).slice(0, 200);
      const style = isPlainObject(clean.style) ? { ...clean.style } : {};
      const rawStyle = isPlainObject(raw.style) ? raw.style : {};
      style.background = hex(rawStyle.background, '#0E1B1C');
      style.headerBg = hex(rawStyle.headerBg, '#172423');
      style.headerColor = hex(rawStyle.headerColor, '#B7F0E4');
      style.textColor = hex(rawStyle.textColor, '#E8F0EC');
      style.lineNumberColor = hex(rawStyle.lineNumberColor, '#5B6B67');
      style.accent = hex(rawStyle.accent, '#F4B740');
      style.fontSize = clamp(num(rawStyle.fontSize, 18), 8, 80);
      style.lineHeight = clamp(num(rawStyle.lineHeight, 1.6), 0.8, 4);
      style.radius = clamp(num(rawStyle.radius, 16), 0, 100);
      style.padding = clamp(num(rawStyle.padding, 20), 0, 200);
      clean.style = style;
      break;
    }
    case 'fillBlank': {
      clean.prefix = limitStr(raw.prefix, '', 300);
      clean.question = limitStr(raw.question, '', 2000);
      const blanksSource = Array.isArray(raw.blanks) ? raw.blanks : (defaults.blanks as unknown[]);
      const blanksSeen = new Set<string>();
      const blanks: FillBlankItem[] = [];
      for (const item of blanksSource) {
        if (blanks.length >= 12) break;
        if (!isPlainObject(item)) continue;
        const answersRaw = Array.isArray(item.answers) ? item.answers : [];
        const answerSeen = new Set<string>();
        const answers: string[] = [];
        for (const answer of answersRaw) {
          if (answers.length >= 8) break;
          if (typeof answer !== 'string') continue;
          const text = answer.trim().slice(0, 300);
          if (!text) continue;
          const key = text.toLowerCase();
          if (answerSeen.has(key)) continue;
          answerSeen.add(key);
          answers.push(text);
        }
        blanks.push({
          id: ensureId(item.id, blanksSeen, 'blank'),
          label: limitStr(item.label, `第 ${blanks.length + 1} 空`, 300),
          placeholder: limitStr(item.placeholder, '请输入答案', 300),
          answers,
          width: clamp(num(item.width, 140), 40, 1200),
        });
      }
      clean.blanks = blanks;
      clean.explanation = limitStr(raw.explanation, '', 2000);
      clean.correctText = limitStr(raw.correctText, '回答正确！', 300);
      clean.wrongText = limitStr(raw.wrongText, '再想一想。', 300);
      clean.variableName = str(raw.variableName, '').trim();
      const style = isPlainObject(clean.style) ? { ...clean.style } : {};
      const rawStyle = isPlainObject(raw.style) ? raw.style : {};
      style.questionColor = hex(rawStyle.questionColor, '#16211F');
      style.textColor = hex(rawStyle.textColor, '#263532');
      style.cardBg = hex(rawStyle.cardBg, '#FFFFFF');
      style.cardBorder = hex(rawStyle.cardBorder, '#DCE6E3');
      style.inputBg = hex(rawStyle.inputBg, '#F5F8F7');
      style.inputBorder = hex(rawStyle.inputBorder, '#CBD7D3');
      style.focusColor = hex(rawStyle.focusColor, '#1D5C54');
      style.accent = hex(rawStyle.accent, '#1D5C54');
      style.correctColor = hex(rawStyle.correctColor, '#1F9D6B');
      style.wrongColor = hex(rawStyle.wrongColor, '#E05252');
      style.fontSize = clamp(num(rawStyle.fontSize, 20), 8, 80);
      style.questionSize = clamp(num(rawStyle.questionSize, 26), 8, 100);
      style.radius = clamp(num(rawStyle.radius, 14), 0, 200);
      clean.style = style;
      break;
    }
    case 'sortable': {
      clean.prompt = limitStr(raw.prompt, '', 2000);
      const itemsSource = Array.isArray(raw.items) ? raw.items : (defaults.items as unknown[]);
      const itemsSeen = new Set<string>();
      const items: SortableItem[] = [];
      for (const item of itemsSource) {
        if (items.length >= 30) break;
        if (!isPlainObject(item)) continue;
        items.push({
          id: ensureId(item.id, itemsSeen, 'sort'),
          text: limitStr(item.text, '', 300),
        });
      }
      clean.items = items;
      const itemIdSet = new Set(items.map((item) => item.id));
      const orderRaw = Array.isArray(raw.correctOrder) ? raw.correctOrder : [];
      const orderSeen = new Set<string>();
      const correctOrder: string[] = [];
      for (const item of orderRaw) {
        if (typeof item !== 'string' || !itemIdSet.has(item) || orderSeen.has(item)) continue;
        orderSeen.add(item);
        correctOrder.push(item);
      }
      // 补全未在正确答案中出现的其余条目，保持 items 原顺序
      for (const item of items) {
        if (orderSeen.has(item.id)) continue;
        orderSeen.add(item.id);
        correctOrder.push(item.id);
      }
      clean.correctOrder = correctOrder;
      clean.orientation = isOneOf(raw.orientation, ['vertical', 'horizontal'] as const, 'vertical');
      clean.shuffle = bool(raw.shuffle, true);
      clean.variableName = str(raw.variableName, '').trim();
      clean.explanation = limitStr(raw.explanation, '', 2000);
      clean.correctText = limitStr(raw.correctText, '回答正确！', 300);
      clean.wrongText = limitStr(raw.wrongText, '再想一想。', 300);
      const style = isPlainObject(clean.style) ? { ...clean.style } : {};
      const rawStyle = isPlainObject(raw.style) ? raw.style : {};
      style.promptColor = hex(rawStyle.promptColor, '#16211F');
      style.itemBg = hex(rawStyle.itemBg, '#FFFFFF');
      style.itemBorder = hex(rawStyle.itemBorder, '#CBD7D3');
      style.itemTextColor = hex(rawStyle.itemTextColor, '#263532');
      style.activeBg = hex(rawStyle.activeBg, '#EAF2EF');
      style.activeBorder = hex(rawStyle.activeBorder, '#1D5C54');
      style.correctColor = hex(rawStyle.correctColor, '#1F9D6B');
      style.wrongColor = hex(rawStyle.wrongColor, '#E05252');
      style.accent = hex(rawStyle.accent, '#1D5C54');
      style.fontSize = clamp(num(rawStyle.fontSize, 20), 8, 120);
      style.radius = clamp(num(rawStyle.radius, 14), 0, 200);
      clean.style = style;
      break;
    }
    case 'matching': {
      clean.prompt = limitStr(raw.prompt, '', 2000);
      clean.leftTitle = limitStr(raw.leftTitle, '概念', 300);
      clean.rightTitle = limitStr(raw.rightTitle, '说明', 300);
      const pairsSource = Array.isArray(raw.pairs) ? raw.pairs : (defaults.pairs as unknown[]);
      const pairsSeen = new Set<string>();
      const pairs: MatchPair[] = [];
      for (const item of pairsSource) {
        if (pairs.length >= 30) break;
        if (!isPlainObject(item)) continue;
        pairs.push({
          id: ensureId(item.id, pairsSeen, 'pair'),
          left: limitStr(item.left, '', 300),
          right: limitStr(item.right, '', 300),
        });
      }
      clean.pairs = pairs;
      clean.shuffleRight = bool(raw.shuffleRight, true);
      clean.mode = isOneOf(raw.mode, ['click', 'drag'] as const, 'click');
      clean.variableName = str(raw.variableName, '').trim();
      clean.explanation = limitStr(raw.explanation, '', 2000);
      clean.correctText = limitStr(raw.correctText, '回答正确！', 300);
      clean.wrongText = limitStr(raw.wrongText, '再想一想。', 300);
      const style = isPlainObject(clean.style) ? { ...clean.style } : {};
      const rawStyle = isPlainObject(raw.style) ? raw.style : {};
      style.promptColor = hex(rawStyle.promptColor, '#16211F');
      style.textColor = hex(rawStyle.textColor, '#263532');
      style.cardBg = hex(rawStyle.cardBg, '#FFFFFF');
      style.cardBorder = hex(rawStyle.cardBorder, '#DCE6E3');
      style.activeColor = hex(rawStyle.activeColor, '#EAF2EF');
      style.correctColor = hex(rawStyle.correctColor, '#1F9D6B');
      style.wrongColor = hex(rawStyle.wrongColor, '#E05252');
      style.accent = hex(rawStyle.accent, '#1D5C54');
      style.fontSize = clamp(num(rawStyle.fontSize, 20), 8, 120);
      style.radius = clamp(num(rawStyle.radius, 14), 0, 200);
      clean.style = style;
      break;
    }
    case 'group': {
      const childrenRaw = Array.isArray(raw.children) ? raw.children : [];
      const children: SceneNode[] = [];
      for (const child of childrenRaw) {
        const normalized = normalizeNode(child, seenIds);
        if (normalized) children.push(normalized);
      }
      clean.children = children;
      break;
    }
    default:
      break;
  }

  return clean as unknown as SceneNode;
}

/** 规范化节点数组，跳过无法识别的节点并保证 ID 唯一 */
export function normalizeNodes(raw: unknown): SceneNode[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const nodes: SceneNode[] = [];
  for (const item of raw) {
    const node = normalizeNode(item, seen);
    if (node) nodes.push(node);
  }
  return nodes;
}

function normalizeTransition(raw: unknown, fallback: PageTransition): PageTransition {
  if (!isPlainObject(raw)) return { ...fallback };
  return {
    type: isOneOf(raw.type, TRANSITION_TYPES, fallback.type),
    duration: clamp(num(raw.duration, fallback.duration), 0, 10000),
    easing: isOneOf(raw.easing, EASING_KEYS, fallback.easing),
  };
}

function normalizeBackground(raw: unknown): PageBackground {
  const bg: PageBackground = {
    type: 'solid',
    color: '#F7F8F5',
    color2: '#E8F0EC',
    angle: 135,
    imageAssetId: '',
    imageFit: 'cover',
    overlayColor: '#0E1B1C',
    overlayOpacity: 0,
  };
  if (!isPlainObject(raw)) return bg;
  bg.type = isOneOf(raw.type, ['solid', 'gradient', 'image'] as const, 'solid');
  bg.color = hex(raw.color, '#F7F8F5');
  bg.color2 = hex(raw.color2, '#E8F0EC');
  bg.angle = clamp(num(raw.angle, 135), 0, 360);
  bg.imageAssetId = str(raw.imageAssetId, '');
  bg.imageFit = isOneOf(raw.imageFit, ['cover', 'contain'] as const, 'cover');
  bg.overlayColor = hex(raw.overlayColor, '#0E1B1C');
  bg.overlayOpacity = clamp(num(raw.overlayOpacity, 0), 0, 1);
  return bg;
}

function normalizeAssets(raw: unknown): Asset[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const assets: Asset[] = [];
  for (const item of raw) {
    if (!isPlainObject(item)) continue;
    const kind = item.kind === 'audio' ? 'audio' : item.kind === 'image' ? 'image' : null;
    if (!kind) continue;
    const dataUrl = str(item.dataUrl, '');
    const validPrefix = kind === 'image' ? /^data:image\/(png|jpe?g|webp|gif|svg\+xml|bmp);/i : /^data:audio\/(mpeg|mp3|wav|ogg|mp4|aac|webm|x-m4a);/i;
    if (!validPrefix.test(dataUrl)) continue;
    const mime = dataUrl.slice(5, dataUrl.indexOf(';') > 0 ? dataUrl.indexOf(';') : 40);
    const asset: Asset = {
      id: ensureId(item.id, seen, 'as'),
      name: str(item.name, kind === 'image' ? '图片' : '音频').trim() || '资源',
      kind,
      mime,
      dataUrl,
    };
    if (kind === 'image') {
      if (typeof item.width === 'number' && Number.isFinite(item.width) && item.width > 0) asset.width = item.width;
      if (typeof item.height === 'number' && Number.isFinite(item.height) && item.height > 0) asset.height = item.height;
    }
    if (typeof item.size === 'number' && Number.isFinite(item.size)) asset.size = item.size;
    assets.push(asset);
  }
  return assets;
}

function normalizeVariables(raw: unknown): Variable[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const names = new Set<string>();
  const variables: Variable[] = [];
  for (const item of raw) {
    if (!isPlainObject(item)) continue;
    const name = str(item.name, '').trim().replace(/[^\w\u4e00-\u9fa5-]/g, '');
    if (!name || names.has(name)) continue;
    names.add(name);
    variables.push({
      id: ensureId(item.id, seen, 'v'),
      name,
      initial: typeof item.initial === 'string' ? item.initial : String(item.initial ?? ''),
    });
  }
  return variables;
}

function normalizeSettings(raw: unknown): ProjectSettings {
  if (!isPlainObject(raw)) return { defaultTransition: { ...DEFAULT_TRANSITION } };
  return {
    defaultTransition: normalizeTransition(raw.defaultTransition, DEFAULT_TRANSITION),
  };
}

/** 规范化完整项目对象；要求输入至少包含页面数组，否则视为无效项目 */
export function normalizeProject(raw: unknown): Project {
  if (!isPlainObject(raw)) throw new Error('项目内容不是有效的对象');
  if (!Array.isArray(raw.pages)) throw new Error('项目文件缺少页面数据');
  const base = createProject('未命名项目');
  const assets = normalizeAssets(raw.assets);
  const imageIds = new Set(assets.filter((asset) => asset.kind === 'image').map((asset) => asset.id));
  const audioIds = new Set(assets.filter((asset) => asset.kind === 'audio').map((asset) => asset.id));
  const settings = normalizeSettings(raw.settings);

  const pageSeen = new Set<string>();
  const pages: Page[] = [];
  for (const item of raw.pages) {
    if (!isPlainObject(item)) continue;
    const page: Page = {
      id: ensureId(item.id, pageSeen, 'p'),
      name: str(item.name, `第 ${pages.length + 1} 页`).trim() || `第 ${pages.length + 1} 页`,
      background: normalizeBackground(item.background),
      nodes: normalizeNodes(item.nodes),
      transition: normalizeTransition(item.transition, settings.defaultTransition),
      interactions: normalizeInteractions(item.interactions, PAGE_EVENTS),
      notes: str(item.notes, ''),
      autoAdvanceSec: clamp(num(item.autoAdvanceSec, 0), 0, 3600),
      narration: null,
    };
    if (page.background.imageAssetId && !imageIds.has(page.background.imageAssetId)) {
      page.background.imageAssetId = '';
      if (page.background.type === 'image') page.background.type = 'solid';
    }
    if (isPlainObject(item.narration)) {
      const assetId = str(item.narration.assetId, '');
      if (assetId && audioIds.has(assetId)) {
        page.narration = {
          assetId,
          autoplay: bool(item.narration.autoplay, true),
          loop: bool(item.narration.loop, false),
        };
      }
    }
    pages.push(page);
  }
  if (pages.length === 0) pages.push(createPage('封面'));

  const now = new Date().toISOString();
  const width = clamp(Math.round(num(isPlainObject(raw.canvas) ? raw.canvas.width : undefined, base.canvas.width)), 320, 4096);
  const height = clamp(Math.round(num(isPlainObject(raw.canvas) ? raw.canvas.height : undefined, base.canvas.height)), 320, 4096);

  const project: Project = {
    schema: SCHEMA_VERSION,
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : base.id,
    name: str(raw.name, '未命名项目').trim() || '未命名项目',
    description: str(raw.description, ''),
    createdAt: typeof raw.createdAt === 'string' && !Number.isNaN(Date.parse(raw.createdAt)) ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'string' && !Number.isNaN(Date.parse(raw.updatedAt)) ? raw.updatedAt : now,
    canvas: { width, height },
    pages,
    assets,
    variables: normalizeVariables(raw.variables),
    settings,
    ...(typeof raw.templateId === 'string' && raw.templateId ? { templateId: raw.templateId } : {}),
  };
  return project;
}

/** 解析项目 JSON 文本，失败时抛出中文错误信息 */
export function parseProjectFile(text: string): Project {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('项目文件不是有效的 JSON 内容');
  }
  return normalizeProject(raw);
}
