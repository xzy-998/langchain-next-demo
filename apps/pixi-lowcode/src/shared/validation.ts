/**
 * 项目校验与规范化：导入项目文件、从本地存储恢复以及切换版本时，
 * 按默认值补齐缺失字段、剔除未知字段与非法值，确保编辑器与运行时稳定。
 */

import { flattenNodes } from './animation';
import { ANIMATION_PRESET_IDS, FALLBACK_ANIMATION_KEYFRAMES } from './animationPresetIndex';
import { compileBeatSchedule } from './choreography';
import {
  DEFAULT_GUIDE_CHARACTER,
  DEFAULT_QUIZ_BEHAVIOR,
  DEFAULT_TRANSITION,
  NODE_TYPE_LABELS,
  createDefaultGameSettings,
  createNode,
  createPage,
  createProject,
} from './defaults';
import { createId } from './ids';
import { ICONS } from './icons';
import { DEFAULT_FONT, normalizeHex } from './palette';
import { SFX_CUE_IDS } from './sfxPresets';
import { isTemplateSfxPresetId } from './templateSfx';
import type {
  Action,
  AnimationClip,
  AnimationProps,
  Asset,
  BadgeCriterion,
  BadgeDefinition,
  ChallengeSettings,
  ChapterCard,
  ChartSeries,
  CheckpointConfig,
  CodeLanguage,
  Condition,
  EasingName,
  FillBlankItem,
  GameHook,
  GameSettings,
  GateConfig,
  GuideCharacter,
  GuideConfig,
  GuideStep,
  GuideTrigger,
  Interaction,
  InteractionEvent,
  Keyframe,
  MatchPair,
  NodeType,
  OutcomeSlot,
  PacingConfig,
  Page,
  PageArchetype,
  PageBackground,
  PageBeat,
  PageTransition,
  PerfTier,
  PollConfig,
  Project,
  ProjectSettings,
  QuizBehavior,
  QuizOption,
  ResultsActId,
  RevealMaskConfig,
  RevealSequenceConfig,
  RunMode,
  ScenarioConfig,
  SceneNode,
  ScoreMode,
  SectionConfig,
  SessionSettings,
  SortableCategory,
  SortableItem,
  StepperStep,
  TransitionType,
  Variable,
  VoteRoundConfig,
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
  'drawBoard',
  'gameShell',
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
  'chapter',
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
  'variableChange',
];

const NODE_EVENTS: InteractionEvent[] = ['click', 'doubleClick', 'hoverEnter', 'hoverLeave', 'pressDown', 'pressUp'];
const PAGE_EVENTS: InteractionEvent[] = ['pageEnter', 'pageLeave', 'keyDown', 'backgroundClick', 'variableChange'];
const PAGE_ARCHETYPES: PageArchetype[] = ['hook', 'predict', 'explore', 'manipulate', 'explain', 'branch', 'challenge', 'review'];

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

const PRESET_IDS = new Set(ANIMATION_PRESET_IDS);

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
    const keyframes = normalizeKeyframes(item.keyframes, FALLBACK_ANIMATION_KEYFRAMES);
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
  const expression = str(raw.expression, '').trim().slice(0, 240);
  if (!variable && !expression) return null;
  const condition: Condition = {
    variable,
    operator: isOneOf(raw.operator, ['eq', 'neq', 'gt', 'lt', 'gte', 'lte', 'truthy', 'falsy'] as const, 'eq'),
    value: str(raw.value, ''),
  };
  if (expression) condition.expression = expression;
  return condition;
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
      case 'toggle': {
        const showAction: Action = {
          id,
          type,
          nodeId: str(item.nodeId, ''),
          effect: isOneOf(item.effect, ['none', 'fade', 'rise', 'drop', 'slideLeft', 'slideRight', 'zoom', 'pop'] as const, 'fade'),
        };
        if (bool(item.modal, false)) showAction.modal = true;
        actions.push(showAction);
        break;
      }
      case 'setVariable':
        actions.push({
          id,
          type: 'setVariable',
          name: str(item.name, ''),
          op: isOneOf(item.op, ['set', 'add', 'toggle', 'eval'] as const, 'set'),
          value: str(item.value, ''),
        });
        break;
      case 'reportOutcome': {
        const outcome: Action = {
          id,
          type: 'reportOutcome',
          result: isOneOf(item.result, ['correct', 'wrong', 'reveal'] as const, 'correct'),
          source: isOneOf(item.source, ['game', 'exploration', 'question'] as const, 'game'),
          scoreWeight: clamp(num(item.scoreWeight, 1), 0.25, 2),
        };
        const nodeId = str(item.nodeId, '').trim();
        const slotId = str(item.slotId, '').trim();
        const label = str(item.label, '').trim();
        if (nodeId) outcome.nodeId = nodeId.slice(0, 80);
        if (slotId) outcome.slotId = slotId.slice(0, 80);
        if (label) outcome.label = limitStr(label, '', 60);
        actions.push(outcome);
        break;
      }
      case 'resetScenario': {
        const resetVars: string[] = [];
        if (Array.isArray(item.resetVars)) {
          for (const name of item.resetVars) {
            if (resetVars.length >= 20) break;
            if (typeof name !== 'string') continue;
            const clean = name.trim();
            if (clean && !resetVars.includes(clean)) resetVars.push(clean);
          }
        }
        actions.push({ id, type: 'resetScenario', ...(resetVars.length > 0 ? { resetVars } : {}) });
        break;
      }
      case 'setState':
        actions.push({
          id,
          type: 'setState',
          nodeId: str(item.nodeId, '').trim(),
          state: limitStr(str(item.state, '').trim(), '', 40),
        });
        break;
      case 'showSummary': {
        const sectionId = str(item.sectionId, '').trim();
        actions.push({ id, type: 'showSummary', ...(sectionId ? { sectionId } : {}) });
        break;
      }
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
    const elseActions = normalizeActions(item.elseActions);
    if (actions.length === 0 && elseActions.length === 0) continue;
    const interaction: Interaction = {
      id: ensureId(item.id, seen, 'i'),
      event,
      key: str(item.key, ''),
      actions,
      condition: normalizeCondition(item.condition),
      enabled: bool(item.enabled, true),
    };
    // 变量监听：仅页面级 variableChange 使用，留空表示监听任意变量
    if (event === 'variableChange') {
      const watch = str(item.watch, '').trim().slice(0, 60);
      if (watch) interaction.watch = watch;
    }
    if (elseActions.length > 0) interaction.elseActions = elseActions;
    result.push(interaction);
  }
  return result;
}

// ---------------- 游戏化配置规范化（§6.2）：全部幂等，缺省时与旧项目零差异 ----------------

/** 规范化判题行为：尝试次数 1..3、提示最多 3 条每条 ≤60 字、权重 0.25..2 等 */
export function normalizeQuizBehavior(raw: unknown): QuizBehavior {
  const src = isPlainObject(raw) ? raw : {};
  const hints: string[] = [];
  if (Array.isArray(src.hints)) {
    for (const item of src.hints) {
      if (hints.length >= 3) break;
      if (typeof item !== 'string') continue;
      const text = item.trim();
      if (!text) continue;
      hints.push(text.length > 60 ? text.slice(0, 60) : text);
    }
  }
  const behavior: QuizBehavior = {
    attempts: clamp(Math.round(num(src.attempts, DEFAULT_QUIZ_BEHAVIOR.attempts)), 1, 3),
    hints,
    autoHintAfterWrong: bool(src.autoHintAfterWrong, DEFAULT_QUIZ_BEHAVIOR.autoHintAfterWrong),
    revealAnswer: bool(src.revealAnswer, DEFAULT_QUIZ_BEHAVIOR.revealAnswer),
    scoreWeight: clamp(num(src.scoreWeight, DEFAULT_QUIZ_BEHAVIOR.scoreWeight), 0.25, 2),
    scored: bool(src.scored, DEFAULT_QUIZ_BEHAVIOR.scored),
    timeLimitSec: clamp(Math.round(num(src.timeLimitSec, DEFAULT_QUIZ_BEHAVIOR.timeLimitSec)), 0, 600),
    required: bool(src.required, DEFAULT_QUIZ_BEHAVIOR.required),
    allowRetry: bool(src.allowRetry, DEFAULT_QUIZ_BEHAVIOR.allowRetry),
  };
  if (typeof src.hintPenalty === 'number' && Number.isFinite(src.hintPenalty)) {
    behavior.hintPenalty = clamp(src.hintPenalty, 0, 0.5);
  }
  if (typeof src.correctText === 'string' && src.correctText.trim()) {
    behavior.correctText = limitStr(src.correctText.trim(), '', 300);
  }
  if (typeof src.wrongText === 'string' && src.wrongText.trim()) {
    behavior.wrongText = limitStr(src.wrongText.trim(), '', 300);
  }
  if (typeof src.explanation === 'string' && src.explanation.trim()) {
    behavior.explanation = limitStr(src.explanation.trim(), '', 2000);
  }
  // 作答模式：仅非默认值写入，保持旧项目序列化不变
  if (src.mode === 'opinion' || src.mode === 'predict') {
    behavior.mode = src.mode;
  }
  if (typeof src.thinkSec === 'number' && Number.isFinite(src.thinkSec)) {
    const thinkSec = clamp(Math.round(src.thinkSec), 0, 120);
    // 思考窗不得超过作答限时（限时为 0 时不限制）
    const limit = behavior.timeLimitSec > 0 ? Math.min(thinkSec, behavior.timeLimitSec) : thinkSec;
    if (limit > 0) behavior.thinkSec = limit;
  }
  if (Array.isArray(src.hintKinds)) {
    const kinds: ('orient' | 'step' | 'example')[] = [];
    for (const item of src.hintKinds) {
      if (kinds.length >= 3) break;
      if ((item === 'orient' || item === 'step' || item === 'example') && !kinds.includes(item)) kinds.push(item);
    }
    if (kinds.length > 0) behavior.hintKinds = kinds;
  }
  if (typeof src.hintCooldownMs === 'number' && Number.isFinite(src.hintCooldownMs)) {
    const cooldown = clamp(Math.round(src.hintCooldownMs), 0, 30000);
    if (cooldown > 0 && cooldown !== 3000) behavior.hintCooldownMs = cooldown;
  }
  const reviewPageId = str(src.reviewPageId, '').trim();
  if (reviewPageId) behavior.reviewPageId = reviewPageId.slice(0, 80);
  const wrongCauseTag = str(src.wrongCauseTag, '').trim();
  if (wrongCauseTag) behavior.wrongCauseTag = limitStr(wrongCauseTag, '', 30);
  if (bool(src.partialCredit, false)) behavior.partialCredit = true;
  if (src.revealMode === 'afterSubmit' || src.revealMode === 'end') behavior.revealMode = src.revealMode;
  return behavior;
}

/** 规范化渐进揭示序列；非对象或未启用时返回 undefined（不附加字段） */
export function normalizeRevealSequence(raw: unknown): RevealSequenceConfig | undefined {
  if (!isPlainObject(raw)) return undefined;
  const ids: string[] = [];
  if (Array.isArray(raw.nodeIds)) {
    for (const id of raw.nodeIds) {
      if (ids.length >= 20) break;
      if (typeof id !== 'string') continue;
      const clean = id.trim();
      if (clean && !ids.includes(clean)) ids.push(clean);
    }
  }
  const seq: RevealSequenceConfig = {
    enabled: bool(raw.enabled, false),
    nodeIds: ids,
    mode: isOneOf(raw.mode, ['showThenInteract', 'showOnly', 'interactOnly'] as const, 'showThenInteract'),
  };
  if (typeof raw.effect === 'string') {
    const effect = isOneOf(
      raw.effect,
      ['none', 'fade', 'rise', 'drop', 'slideLeft', 'slideRight', 'zoom', 'pop'] as const,
      'fade',
    );
    if (effect !== 'fade') seq.effect = effect;
  }
  if (typeof raw.showCounter === 'boolean') seq.showCounter = raw.showCounter;
  return seq;
}

/** 规范化继续门禁；缺省或 none 时返回 undefined 保持旧项目不变 */
export function normalizeGate(raw: unknown): GateConfig | undefined {
  if (!isPlainObject(raw)) return undefined;
  const mode = isOneOf(raw.mode, ['none', 'above', 'allAbove', 'explicit', 'score'] as const, 'none');
  if (mode === 'none') return undefined;
  const gate: GateConfig = { mode };
  if (Array.isArray(raw.nodeIds)) {
    const ids: string[] = [];
    for (const id of raw.nodeIds) {
      if (ids.length >= 20) break;
      if (typeof id !== 'string') continue;
      const clean = id.trim();
      if (clean && !ids.includes(clean)) ids.push(clean);
    }
    if (ids.length > 0) gate.nodeIds = ids;
    else if (mode === 'explicit') gate.nodeIds = [];
  }
  if (typeof raw.minScore === 'number' && Number.isFinite(raw.minScore)) {
    gate.minScore = clamp(Math.round(raw.minScore), 0, 100);
  }
  const hint = str(raw.hint, '').trim();
  if (hint) gate.hint = limitStr(hint, '', 120);
  return gate;
}

/** 规范化自动暂停检查点列表；空数组返回 undefined */
export function normalizeCheckpoints(raw: unknown): CheckpointConfig[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const seen = new Set<string>();
  const list: CheckpointConfig[] = [];
  for (const item of raw) {
    if (list.length >= 8) break;
    if (!isPlainObject(item)) continue;
    const cp: CheckpointConfig = {
      id: ensureId(item.id, seen, 'cp'),
      pauseMode: isOneOf(item.pauseMode, ['hard', 'soft', 'optional'] as const, 'soft'),
    };
    if (typeof item.atMs === 'number' && Number.isFinite(item.atMs)) cp.atMs = clamp(Math.round(item.atMs), 0, 3600000);
    const afterClip = str(item.afterClip, '').trim();
    if (afterClip) cp.afterClip = afterClip.slice(0, 80);
    if (typeof item.preCueMs === 'number' && Number.isFinite(item.preCueMs)) cp.preCueMs = clamp(Math.round(item.preCueMs), 0, 10000);
    if (typeof item.retries === 'number' && Number.isFinite(item.retries)) cp.retries = clamp(Math.round(item.retries), 0, 3);
    const reviewPageId = str(item.reviewPageId, '').trim();
    if (reviewPageId) cp.reviewPageId = reviewPageId.slice(0, 80);
    const nodeId = str(item.nodeId, '').trim();
    if (nodeId) cp.nodeId = nodeId.slice(0, 80);
    list.push(cp);
  }
  return list.length > 0 ? list : undefined;
}

/** 规范化页面节奏编排；空对象返回 undefined */
export function normalizePacing(raw: unknown): PacingConfig | undefined {
  if (!isPlainObject(raw)) return undefined;
  const pacing: PacingConfig = {};
  const phase = str(raw.phase, '').trim();
  if (phase) pacing.phase = limitStr(phase, '', 20);
  if (typeof raw.estMinutes === 'number' && Number.isFinite(raw.estMinutes)) {
    const est = clamp(Math.round(raw.estMinutes * 10) / 10, 0.5, 120);
    if (est > 0) pacing.estMinutes = est;
  }
  const primaryNodeId = str(raw.primaryNodeId, '').trim();
  if (primaryNodeId) pacing.primaryNodeId = primaryNodeId.slice(0, 80);
  return Object.keys(pacing).length > 0 ? pacing : undefined;
}

/** 规范化玩法结果槽位；空数组返回 undefined */
export function normalizeOutcomeSlots(raw: unknown): OutcomeSlot[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const seen = new Set<string>();
  const slots: OutcomeSlot[] = [];
  for (const item of raw) {
    if (slots.length >= 20) break;
    if (!isPlainObject(item)) continue;
    const slot: OutcomeSlot = {
      id: ensureId(item.id, seen, 'slot'),
      title: limitStr(str(item.title, '').trim() || '玩法任务', '玩法任务', 40),
    };
    const answer = str(item.answer, '').trim();
    if (answer) slot.answer = limitStr(answer, '', 200);
    const explanation = str(item.explanation, '').trim();
    if (explanation) slot.explanation = limitStr(explanation, '', 600);
    if (typeof item.scoreWeight === 'number' && Number.isFinite(item.scoreWeight)) {
      slot.scoreWeight = clamp(item.scoreWeight, 0.25, 2);
    }
    if (bool(item.required, false)) slot.required = true;
    if (typeof item.targetCount === 'number' && Number.isFinite(item.targetCount)) {
      const target = clamp(Math.round(item.targetCount), 1, 50);
      if (target > 1) slot.targetCount = target;
    }
    slots.push(slot);
  }
  return slots.length > 0 ? slots : undefined;
}

/** 规范化两轮投票配置；空对象返回 undefined */
export function normalizeVoteRound(raw: unknown): VoteRoundConfig | undefined {
  if (!isPlainObject(raw)) return undefined;
  const varPrefix = str(raw.varPrefix, '').trim().replace(/[^\w\u4e00-\u9fa5-]/g, '').slice(0, 40);
  if (!varPrefix) return undefined;
  const round: VoteRoundConfig = { varPrefix };
  if (raw.round === 1 || raw.round === 2) round.round = raw.round;
  if (typeof raw.discussionSec === 'number' && Number.isFinite(raw.discussionSec)) {
    round.discussionSec = clamp(Math.round(raw.discussionSec), 0, 600);
  }
  return round;
}

/** 规范化分支情景页配置；非对象返回 undefined */
export function normalizeScenario(raw: unknown): ScenarioConfig | undefined {
  if (!isPlainObject(raw)) return undefined;
  const role = isOneOf(raw.role, ['scene', 'decision', 'ending'] as const, 'scene');
  const scenario: ScenarioConfig = { role };
  const endingId = str(raw.endingId, '').trim();
  if (endingId) scenario.endingId = endingId.slice(0, 60);
  const endingTitle = str(raw.endingTitle, '').trim();
  if (endingTitle) scenario.endingTitle = limitStr(endingTitle, '', 60);
  const tier = str(raw.endingTier, '');
  if (tier === 'best' || tier === 'ok' || tier === 'worst') scenario.endingTier = tier;
  const replayToPageId = str(raw.replayToPageId, '').trim();
  if (replayToPageId) scenario.replayToPageId = replayToPageId.slice(0, 80);
  return scenario;
}

/** 规范化段末小结分组配置；非对象返回 undefined */
export function normalizeSection(raw: unknown): SectionConfig | undefined {
  if (!isPlainObject(raw)) return undefined;
  const id = str(raw.id, '').trim().slice(0, 60);
  const title = str(raw.title, '').trim();
  if (!id && !title) return undefined;
  const section: SectionConfig = { id: id || 'section', title: limitStr(title || '本段小结', '本段小结', 40) };
  if (Array.isArray(raw.points)) {
    const points: string[] = [];
    for (const point of raw.points) {
      if (points.length >= 6) break;
      if (typeof point !== 'string') continue;
      const text = point.trim();
      if (text) points.push(limitStr(text, '', 120));
    }
    if (points.length > 0) section.points = points;
  }
  if (bool(raw.summary, false)) section.summary = true;
  return section;
}

/** 规范化页面多动画按拍编排配置；非对象时返回 undefined 表示不附加该字段 */
export function normalizePageBeat(raw: unknown): PageBeat | undefined {
  if (!isPlainObject(raw)) return undefined;
  const beat: PageBeat = {
    enabled: bool(raw.enabled, false),
    staggerMs: clamp(Math.round(num(raw.staggerMs, 50)), 30, 80),
    firstScreenBudgetMs: clamp(Math.round(num(raw.firstScreenBudgetMs, 800)), 300, 2000),
    exitAcceleration: clamp(num(raw.exitAcceleration, 0.65), 0.6, 0.75),
  };
  if (raw.maxStaggerItems !== undefined) {
    beat.maxStaggerItems = clamp(Math.round(num(raw.maxStaggerItems, 6)), 2, 12);
  }
  if (raw.segmentMinMs !== undefined) {
    beat.segmentMinMs = clamp(Math.round(num(raw.segmentMinMs, 100)), 60, 200);
  }
  if (raw.segmentMaxMs !== undefined) {
    beat.segmentMaxMs = clamp(Math.round(num(raw.segmentMaxMs, 450)), 250, 800);
  }
  if (Array.isArray(raw.heroNodeIds)) {
    const ids = raw.heroNodeIds.filter((id): id is string => typeof id === 'string' && !!id).slice(0, 12);
    if (ids.length > 0) beat.heroNodeIds = ids;
  }
  return beat;
}

/** 规范化章节过场卡：序号 ≤4 字符、标题 ≤12 字、副标题 ≤24 字、额外停留 0..2000ms */
export function normalizeChapterCard(raw: unknown): ChapterCard | undefined {
  if (!isPlainObject(raw)) return undefined;
  return {
    enabled: bool(raw.enabled, true),
    index: limitStr(str(raw.index, '').trim(), '', 4),
    total: limitStr(str(raw.total, '').trim(), '', 4),
    title: limitStr(str(raw.title, '').trim(), '', 12),
    subtitle: limitStr(str(raw.subtitle, '').trim(), '', 24),
    holdMs: clamp(Math.round(num(raw.holdMs, 600)), 0, 2000),
  };
}

/** 规范化引导角色：名称 ≤8 字、称号 ≤12 字、尺寸 48..200 设计像素 */
export function normalizeGuideCharacter(raw: unknown, fallback: GuideCharacter, idFallback = 'default'): GuideCharacter {
  const src = isPlainObject(raw) ? raw : {};
  const name = str(src.name, fallback.name).trim();
  return {
    id: typeof src.id === 'string' && src.id.trim() ? src.id.trim().slice(0, 40) : idFallback,
    name: limitStr(name || fallback.name, fallback.name, 8),
    title: limitStr(str(src.title, fallback.title).trim(), fallback.title, 12),
    avatarKind: isOneOf(src.avatarKind, ['emoji', 'icon', 'image'] as const, fallback.avatarKind),
    avatar: limitStr(str(src.avatar, fallback.avatar), fallback.avatar, 120),
    accent: hex(src.accent, fallback.accent),
    position: isOneOf(src.position, ['left', 'right', 'top', 'bottom'] as const, fallback.position),
    size: clamp(Math.round(num(src.size, fallback.size)), 48, 200),
    expression: isOneOf(src.expression, ['neutral', 'happy', 'thinking', 'cheer'] as const, fallback.expression),
  };
}

/** 规范化引导步骤触发器：仅保留对应类型需要的字段 */
function normalizeGuideTrigger(raw: unknown): GuideTrigger {
  if (!isPlainObject(raw)) return { kind: 'pageEnter' };
  const kind = isOneOf(raw.kind, ['pageEnter', 'click', 'afterMs', 'afterAnswer', 'manual'] as const, 'pageEnter');
  switch (kind) {
    case 'click': {
      const trigger: GuideTrigger = { kind: 'click' };
      if (typeof raw.nodeId === 'string' && raw.nodeId) trigger.nodeId = raw.nodeId;
      if (typeof raw.key === 'string' && raw.key) trigger.key = raw.key;
      return trigger;
    }
    case 'afterMs':
      return { kind: 'afterMs', ms: clamp(Math.round(num(raw.ms, 1000)), 0, 60000) };
    case 'afterAnswer':
      return { kind: 'afterAnswer', correct: bool(raw.correct, true) };
    case 'manual':
      return { kind: 'manual' };
    case 'pageEnter':
    default:
      return { kind: 'pageEnter' };
  }
}

/** 规范化单条引导步骤：文本 ≤54 字、自动推进 0..8000ms；空文本步骤丢弃 */
function normalizeGuideStep(raw: unknown, seen: Set<string>): GuideStep | null {
  if (!isPlainObject(raw)) return null;
  const text = limitStr(str(raw.text, '').trim(), '', 54);
  if (!text) return null;
  const step: GuideStep = {
    id: ensureId(raw.id, seen, 'gs'),
    trigger: normalizeGuideTrigger(raw.trigger),
    text,
    emotion: isOneOf(raw.emotion, ['neutral', 'happy', 'thinking', 'cheer'] as const, 'neutral'),
    autoAdvanceMs: clamp(Math.round(num(raw.autoAdvanceMs, 0)), 0, 8000),
    skippable: bool(raw.skippable, true),
    once: bool(raw.once, false),
  };
  if (typeof raw.anchorNodeId === 'string' && raw.anchorNodeId) step.anchorNodeId = raw.anchorNodeId;
  return step;
}

/** 规范化页面级引导配置：每页最多 8 步；非对象时返回 undefined 表示不附加该字段 */
export function normalizeGuideConfig(raw: unknown): GuideConfig | undefined {
  if (!isPlainObject(raw)) return undefined;
  const seen = new Set<string>();
  const steps: GuideStep[] = [];
  if (Array.isArray(raw.steps)) {
    for (const item of raw.steps) {
      if (steps.length >= 8) break;
      const step = normalizeGuideStep(item, seen);
      if (step) steps.push(step);
    }
  }
  return {
    enabled: bool(raw.enabled, true),
    characterId: str(raw.characterId, 'default').trim() || 'default',
    steps,
    bubbleSide: isOneOf(raw.bubbleSide, ['auto', 'left', 'right', 'top', 'bottom'] as const, 'auto'),
    yOffset: clamp(num(raw.yOffset, 0), -400, 400),
  };
}

/** 规范化页面级游戏化钩子：复用动作与条件规范化，每条最多 30 个动作 */
export function normalizeGameHooks(raw: unknown): GameHook[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const hooks: GameHook[] = [];
  for (const item of raw) {
    if (hooks.length >= 20) break;
    if (!isPlainObject(item)) continue;
    const actions = normalizeActions(item.actions);
    if (actions.length === 0) continue;
    hooks.push({
      id: ensureId(item.id, seen, 'gh'),
      event: isOneOf(item.event, ['correct', 'wrong', 'levelUp', 'sessionEnd', 'pathComplete'] as const, 'correct'),
      enabled: bool(item.enabled, true),
      condition: normalizeCondition(item.condition),
      actions,
    });
  }
  return hooks;
}

function tierValue(value: unknown, fallback: PerfTier): PerfTier {
  return value === 0 || value === 1 || value === 2 || value === 3 ? value : fallback;
}

/** 规范化徽章条件；结构不完整时返回 null 由调用方丢弃该徽章 */
function normalizeBadgeCriterion(raw: unknown): BadgeCriterion | null {
  if (!isPlainObject(raw)) return null;
  const kind = str(raw.kind, '');
  switch (kind) {
    case 'completeAll':
      return { kind: 'completeAll' };
    case 'firstTryAccuracy': {
      const criterion: BadgeCriterion = { kind: 'firstTryAccuracy', min: clamp(num(raw.min, 0.8), 0, 1) };
      if (raw.minQuestions !== undefined) {
        criterion.minQuestions = clamp(Math.round(num(raw.minQuestions, 1)), 1, 999);
      }
      return criterion;
    }
    case 'firstTryStreak':
      return { kind: 'firstTryStreak', count: clamp(Math.round(num(raw.count, 3)), 1, 999) };
    case 'comboPeak':
      return { kind: 'comboPeak', count: clamp(Math.round(num(raw.count, 3)), 2, 99) };
    case 'noHintPerfect': {
      const criterion: BadgeCriterion = { kind: 'noHintPerfect' };
      if (raw.minQuestions !== undefined) {
        criterion.minQuestions = clamp(Math.round(num(raw.minQuestions, 1)), 1, 999);
      }
      return criterion;
    }
    case 'retryRecovery':
      return { kind: 'retryRecovery', count: clamp(Math.round(num(raw.count, 1)), 1, 99) };
    case 'scoreAtLeast':
      return { kind: 'scoreAtLeast', points: clamp(Math.round(num(raw.points, 100)), 0, 100000) };
    case 'hintFreeChapter': {
      const chapterId = str(raw.chapterId, '').trim();
      return chapterId ? { kind: 'hintFreeChapter', chapterId } : null;
    }
    case 'levelAtLeast':
      return { kind: 'levelAtLeast', level: clamp(Math.round(num(raw.level, 2)), 1, 20) };
    default:
      return null;
  }
}

/** 规范化完整游戏化设置：缺省字段按 createDefaultGameSettings 补齐，全部数值钳制到约定范围 */
export function normalizeGameSettings(raw: unknown): GameSettings {
  const d = createDefaultGameSettings();
  const src = isPlainObject(raw) ? raw : {};

  // —— 计分 ——
  const scoringSrc = isPlainObject(src.scoring) ? src.scoring : {};
  let attemptScores: number[] = [];
  if (Array.isArray(scoringSrc.attemptScores)) {
    attemptScores = scoringSrc.attemptScores
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
      .slice(0, 4)
      .map((v) => clamp(v, 0, 100));
  }
  if (attemptScores.length < 2) attemptScores = [...d.scoring.attemptScores];
  attemptScores.sort((a, b) => b - a);
  const scoring = {
    basePoints: clamp(Math.round(num(scoringSrc.basePoints, d.scoring.basePoints) / 5) * 5, 10, 1000),
    attemptScores,
    hintPenalty: Math.round(clamp(num(scoringSrc.hintPenalty, d.scoring.hintPenalty), 0, 0.5) * 1000) / 1000,
    maxAttempts: clamp(Math.round(num(scoringSrc.maxAttempts, d.scoring.maxAttempts)), 1, 3),
    defaultWeight: clamp(num(scoringSrc.defaultWeight, d.scoring.defaultWeight), 0.25, 2),
    defaultRequired: bool(scoringSrc.defaultRequired, d.scoring.defaultRequired),
    scoreMode: isOneOf(scoringSrc.scoreMode, ['accuracy', 'speed', 'confidence'] as const, 'accuracy' as ScoreMode),
  };

  // —— 连击 ——
  const comboSrc = isPlainObject(src.combo) ? src.combo : {};
  let tiers: { threshold: number; multiplier: number }[] = [];
  if (Array.isArray(comboSrc.tiers)) {
    const seenThresholds = new Set<number>();
    for (const item of comboSrc.tiers) {
      if (tiers.length >= 6) break;
      if (!isPlainObject(item)) continue;
      const threshold = clamp(Math.round(num(item.threshold, 3)), 2, 99);
      if (seenThresholds.has(threshold)) continue;
      seenThresholds.add(threshold);
      tiers.push({ threshold, multiplier: clamp(num(item.multiplier, 1), 1, 5) });
    }
    tiers.sort((a, b) => a.threshold - b.threshold);
  } else {
    tiers = d.combo.tiers.map((item) => ({ ...item }));
  }
  let xpMilestones: { threshold: number; xp: number }[] = [];
  if (Array.isArray(comboSrc.xpMilestones)) {
    const seenMilestones = new Set<number>();
    for (const item of comboSrc.xpMilestones) {
      if (xpMilestones.length >= 6) break;
      if (!isPlainObject(item)) continue;
      const threshold = clamp(Math.round(num(item.threshold, 3)), 1, 99);
      if (seenMilestones.has(threshold)) continue;
      seenMilestones.add(threshold);
      xpMilestones.push({ threshold, xp: clamp(Math.round(num(item.xp, 0)), 0, 200) });
    }
    xpMilestones.sort((a, b) => a.threshold - b.threshold);
  } else {
    xpMilestones = d.combo.xpMilestones.map((item) => ({ ...item }));
  }
  const combo = {
    enabled: bool(comboSrc.enabled, d.combo.enabled),
    tiers,
    resetOnWrong: bool(comboSrc.resetOnWrong, d.combo.resetOnWrong),
    carryAcrossPages: bool(comboSrc.carryAcrossPages, d.combo.carryAcrossPages),
    xpMilestones,
    xpCapRatio: clamp(num(comboSrc.xpCapRatio, d.combo.xpCapRatio), 0, 0.5),
  };

  // —— 经验 ——
  const xpSrc = isPlainObject(src.xp) ? src.xp : {};
  let thresholds: number[] = [];
  if (Array.isArray(xpSrc.thresholds)) {
    const sorted = xpSrc.thresholds
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
      .map((v) => Math.max(0, Math.round(v)))
      .sort((a, b) => a - b)
      .slice(0, 8);
    thresholds = [0];
    for (const value of sorted) {
      if (value > thresholds[thresholds.length - 1]) thresholds.push(value);
    }
  }
  if (thresholds.length < 2 || thresholds[thresholds.length - 1] <= 0) {
    thresholds = [...d.xp.thresholds];
  }
  let attemptFactors: number[] = [];
  if (Array.isArray(xpSrc.attemptFactors)) {
    attemptFactors = xpSrc.attemptFactors
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
      .slice(0, 4)
      .map((v) => clamp(v, 0, 1));
  }
  if (attemptFactors.length < 2) attemptFactors = [...d.xp.attemptFactors];
  attemptFactors.sort((a, b) => b - a);
  const xpMin = clamp(Math.round(num(xpSrc.perQuestionMin, d.xp.perQuestionMin)), 5, 100);
  const xpMax = clamp(Math.round(num(xpSrc.perQuestionMax, d.xp.perQuestionMax)), 25, 500);
  const rollSrc = isPlainObject(xpSrc.roll) ? xpSrc.roll : {};
  const xp = {
    thresholds,
    targetRatio: clamp(num(xpSrc.targetRatio, d.xp.targetRatio), 1.1, 1.25),
    attemptFactors,
    perQuestionMin: xpMin,
    perQuestionMax: Math.max(xpMin, xpMax),
    completionBonus: clamp(Math.round(num(xpSrc.completionBonus, d.xp.completionBonus)), 0, 100),
    zeroAfterCompleted: bool(xpSrc.zeroAfterCompleted, d.xp.zeroAfterCompleted),
    roll: {
      baseSec: clamp(num(rollSrc.baseSec, d.xp.roll.baseSec), 0, 3),
      perDecadeSec: clamp(num(rollSrc.perDecadeSec, d.xp.roll.perDecadeSec), 0, 1),
      capSec: clamp(num(rollSrc.capSec, d.xp.roll.capSec), 0.1, 5),
    },
  };

  // —— 星级 ——
  const starsSrc = isPlainObject(src.stars) ? src.stars : {};
  const twoStar = clamp(num(starsSrc.twoStarAccuracy, d.stars.twoStarAccuracy), 0.5, 0.95);
  const stars = {
    enabled: bool(starsSrc.enabled, d.stars.enabled),
    requireAllRequired: bool(starsSrc.requireAllRequired, d.stars.requireAllRequired),
    twoStarAccuracy: twoStar,
    threeStarAccuracy: Math.max(twoStar, clamp(num(starsSrc.threeStarAccuracy, d.stars.threeStarAccuracy), 0.7, 1)),
    threeStarNoHint: bool(starsSrc.threeStarNoHint, d.stars.threeStarNoHint),
  };

  // —— 徽章 ——
  const badgesSrc = isPlainObject(src.badges) ? src.badges : {};
  const badgeSeen = new Set<string>();
  const badgeItems: BadgeDefinition[] = [];
  if (Array.isArray(badgesSrc.items)) {
    for (const item of badgesSrc.items) {
      if (badgeItems.length >= 10) break;
      if (!isPlainObject(item)) continue;
      const criterion = normalizeBadgeCriterion(item.criterion);
      if (!criterion) continue;
      const id = ensureId(item.id, badgeSeen, 'b');
      const nameRaw = str(item.name, '').trim();
      const iconName = str(item.icon, '');
      const badge: BadgeDefinition = {
        id,
        name: limitStr(nameRaw || '徽章', '徽章', 8),
        description: limitStr(str(item.description, '').trim(), '', 24),
        icon: ICONS[iconName] ? iconName : 'sparkles',
        criterion,
      };
      if (bool(item.hidden, false)) badge.hidden = true;
      badgeItems.push(badge);
    }
  }
  const badges = {
    enabled: bool(badgesSrc.enabled, d.badges.enabled),
    items: badgeItems,
    toastMs: clamp(Math.round(num(badgesSrc.toastMs, d.badges.toastMs)), 1200, 4000),
    maxPerSession: clamp(Math.round(num(badgesSrc.maxPerSession, d.badges.maxPerSession)), 1, 20),
  };

  // —— HUD ——
  const hudSrc = isPlainObject(src.hud) ? src.hud : {};
  const goalSrc = isPlainObject(hudSrc.goalCard) ? hudSrc.goalCard : {};
  const goalPoints: string[] = [];
  if (Array.isArray(goalSrc.points)) {
    for (const item of goalSrc.points) {
      if (goalPoints.length >= 3) break;
      if (typeof item !== 'string') continue;
      const text = limitStr(item.trim(), '', 30);
      if (text) goalPoints.push(text);
    }
  }
  const hud = {
    enabled: bool(hudSrc.enabled, d.hud.enabled),
    position: isOneOf(hudSrc.position, ['top-left', 'top-center', 'top-right'] as const, d.hud.position),
    showXp: bool(hudSrc.showXp, d.hud.showXp),
    showLevel: bool(hudSrc.showLevel, d.hud.showLevel),
    showScore: bool(hudSrc.showScore, d.hud.showScore),
    showCombo: bool(hudSrc.showCombo, d.hud.showCombo),
    showProgress: bool(hudSrc.showProgress, d.hud.showProgress),
    comboDisplay: isOneOf(hudSrc.comboDisplay, ['chip', 'flame'] as const, d.hud.comboDisplay),
    scale: clamp(num(hudSrc.scale, d.hud.scale), 0.75, 1.5),
    hideOnCover: bool(hudSrc.hideOnCover, d.hud.hideOnCover),
    hidePages: stringArray(hudSrc.hidePages, []).filter((id) => id.length > 0),
    goalCard: {
      enabled: bool(goalSrc.enabled, d.hud.goalCard.enabled),
      title: limitStr(str(goalSrc.title, '').trim(), '', 30),
      points: goalPoints,
      minutes: clamp(Math.round(num(goalSrc.minutes, 0)), 0, 600),
      rewardPreview: limitStr(str(goalSrc.rewardPreview, '').trim(), '', 40),
    },
  };

  // —— 学习路径 ——
  const pathSrc = isPlainObject(src.learningPath) ? src.learningPath : {};
  const pathSeen = new Set<string>();
  const pathNodes: { id: string; label: string; pageId: string; required: boolean }[] = [];
  if (Array.isArray(pathSrc.nodes)) {
    for (const item of pathSrc.nodes) {
      if (pathNodes.length >= 7) break;
      if (!isPlainObject(item)) continue;
      pathNodes.push({
        id: ensureId(item.id, pathSeen, 'lp'),
        label: limitStr(str(item.label, '').trim(), '', 6),
        pageId: str(item.pageId, ''),
        required: bool(item.required, true),
      });
    }
  }
  const learningPath = {
    enabled: bool(pathSrc.enabled, d.learningPath.enabled),
    nodes: pathNodes,
    groupBy: isOneOf(pathSrc.groupBy, ['chapter', 'none'] as const, d.learningPath.groupBy),
    showLabels: bool(pathSrc.showLabels, d.learningPath.showLabels),
  };

  // —— 结算 ——
  const resultsSrc = isPlainObject(src.results) ? src.results : {};
  const ACT_IDS: ResultsActId[] = ['report', 'stars', 'xp', 'cta'];
  const rawActs = Array.isArray(resultsSrc.acts) ? resultsSrc.acts : [];
  const acts = ACT_IDS.map((id) => {
    const def = d.results.acts.find((item) => item.id === id)!;
    const found = rawActs.find((item): item is Record<string, unknown> => isPlainObject(item) && item.id === id);
    return {
      id,
      enabled: bool(found?.enabled, def.enabled),
      durationMs: clamp(Math.round(num(found?.durationMs, def.durationMs)), 120, 4000),
    };
  });
  const results: GameSettings['results'] = {
    enabled: bool(resultsSrc.enabled, d.results.enabled),
    trigger: isOneOf(resultsSrc.trigger, ['end', 'page', 'manual'] as const, d.results.trigger),
    delayMs: clamp(Math.round(num(resultsSrc.delayMs, d.results.delayMs)), 0, 3000),
    acts,
    skippable: bool(resultsSrc.skippable, d.results.skippable),
    fullscreenCelebration: bool(resultsSrc.fullscreenCelebration, d.results.fullscreenCelebration),
    showScore: bool(resultsSrc.showScore, d.results.showScore),
    showAccuracy: bool(resultsSrc.showAccuracy, d.results.showAccuracy),
    showCombo: bool(resultsSrc.showCombo, d.results.showCombo),
    showTime: bool(resultsSrc.showTime, d.results.showTime),
    showWrongList: bool(resultsSrc.showWrongList, d.results.showWrongList),
    showBadges: bool(resultsSrc.showBadges, d.results.showBadges),
    autoOpenOnce: bool(resultsSrc.autoOpenOnce, d.results.autoOpenOnce),
    ctaText: limitStr(str(resultsSrc.ctaText, d.results.ctaText).trim() || d.results.ctaText, d.results.ctaText, 12),
    ctaAction: isOneOf(resultsSrc.ctaAction, ['restart', 'nextPage', 'none'] as const, d.results.ctaAction),
    scrimAlpha: clamp(num(resultsSrc.scrimAlpha, d.results.scrimAlpha), 0.5, 0.95),
    reopenShortcut: limitStr(str(resultsSrc.reopenShortcut, d.results.reopenShortcut).trim().toLowerCase() || d.results.reopenShortcut, d.results.reopenShortcut, 1),
  };
  if (typeof resultsSrc.pageId === 'string' && resultsSrc.pageId) results.pageId = resultsSrc.pageId;

  // —— 引导 ——
  const guideSrc = isPlainObject(src.guide) ? src.guide : {};
  const guideChars: GuideCharacter[] = [];
  const charSeen = new Set<string>();
  if (Array.isArray(guideSrc.characters)) {
    for (const item of guideSrc.characters) {
      if (guideChars.length >= 4) break;
      if (!isPlainObject(item)) continue;
      const character = normalizeGuideCharacter(item, d.guide.defaultCharacter, 'guide');
      if (charSeen.has(character.id)) continue;
      charSeen.add(character.id);
      guideChars.push(character);
    }
  }
  const bubbleSrc = isPlainObject(guideSrc.bubble) ? guideSrc.bubble : {};
  const guide = {
    enabled: bool(guideSrc.enabled, d.guide.enabled),
    defaultCharacter: normalizeGuideCharacter(guideSrc.defaultCharacter, DEFAULT_GUIDE_CHARACTER, 'default'),
    characters: guideChars,
    bubble: {
      background: hex(bubbleSrc.background, d.guide.bubble.background),
      color: hex(bubbleSrc.color, d.guide.bubble.color),
      border: hex(bubbleSrc.border, d.guide.bubble.border),
      radius: clamp(Math.round(num(bubbleSrc.radius, d.guide.bubble.radius)), 8, 32),
      maxWidth: clamp(Math.round(num(bubbleSrc.maxWidth, d.guide.bubble.maxWidth)), 240, 720),
      fontSize: clamp(Math.round(num(bubbleSrc.fontSize, d.guide.bubble.fontSize)), 14, 32),
    },
    typingSpeed: clamp(num(guideSrc.typingSpeed, d.guide.typingSpeed), 0, 60),
    skippable: bool(guideSrc.skippable, d.guide.skippable),
    hideOnPages: stringArray(guideSrc.hideOnPages, []).filter((id) => id.length > 0),
  };

  // —— 声音 ——
  const soundSrc = isPlainObject(src.sound) ? src.sound : {};
  const musicSrc = isPlainObject(soundSrc.music) ? soundSrc.music : {};
  const cues: GameSettings['sound']['cues'] = {};
  if (isPlainObject(soundSrc.cues)) {
    for (const cue of SFX_CUE_IDS) {
      const item = soundSrc.cues[cue];
      if (!isPlainObject(item)) continue;
      const override: { enabled?: boolean; gain?: number; pitchSemitones?: number } = {};
      if (typeof item.enabled === 'boolean') override.enabled = item.enabled;
      if (typeof item.gain === 'number' && Number.isFinite(item.gain)) override.gain = clamp(item.gain, 0, 2);
      if (typeof item.pitchSemitones === 'number' && Number.isFinite(item.pitchSemitones)) {
        override.pitchSemitones = clamp(item.pitchSemitones, -24, 24);
      }
      if (Object.keys(override).length > 0) cues[cue] = override;
    }
  }
  const soundPreset = isTemplateSfxPresetId(soundSrc.preset) ? soundSrc.preset : undefined;
  const sound = {
    enabled: bool(soundSrc.enabled, d.sound.enabled),
    volume: clamp(num(soundSrc.volume, d.sound.volume), 0, 1),
    mutedByDefault: bool(soundSrc.mutedByDefault, d.sound.mutedByDefault),
    throttleMs: clamp(Math.round(num(soundSrc.throttleMs, d.sound.throttleMs)), 0, 120),
    maxVoices: clamp(Math.round(num(soundSrc.maxVoices, d.sound.maxVoices)), 4, 16),
    music: {
      enabled: bool(musicSrc.enabled, d.sound.music.enabled),
      volume: clamp(num(musicSrc.volume, d.sound.music.volume), 0, 0.5),
    },
    cues,
    ...(soundPreset ? { preset: soundPreset } : {}),
    unlockOnFirstGesture: bool(soundSrc.unlockOnFirstGesture, d.sound.unlockOnFirstGesture),
    persistPreference: bool(soundSrc.persistPreference, d.sound.persistPreference),
  };

  // —— 反馈 ——
  const feedbackSrc = isPlainObject(src.feedback) ? src.feedback : {};
  const particlesSrc = isPlainObject(feedbackSrc.particles) ? feedbackSrc.particles : {};
  const floatSrc = isPlainObject(feedbackSrc.floatText) ? feedbackSrc.floatText : {};
  const shakeSrc = isPlainObject(feedbackSrc.screenShake) ? feedbackSrc.screenShake : {};
  const feedback = {
    enabled: bool(feedbackSrc.enabled, d.feedback.enabled),
    intensity: isOneOf(feedbackSrc.intensity, ['auto', 'light', 'heavy'] as const, d.feedback.intensity),
    particles: {
      enabled: bool(particlesSrc.enabled, d.feedback.particles.enabled),
      maxActive: clamp(Math.round(num(particlesSrc.maxActive, d.feedback.particles.maxActive)), 0, 400),
      scale: clamp(num(particlesSrc.scale, d.feedback.particles.scale), 0.25, 2),
    },
    floatText: {
      enabled: bool(floatSrc.enabled, d.feedback.floatText.enabled),
      maxActive: clamp(Math.round(num(floatSrc.maxActive, d.feedback.floatText.maxActive)), 0, 16),
    },
    elasticScale: bool(feedbackSrc.elasticScale, d.feedback.elasticScale),
    screenShake: {
      enabled: bool(shakeSrc.enabled, d.feedback.screenShake.enabled),
      maxOffsetPx: clamp(Math.round(num(shakeSrc.maxOffsetPx, d.feedback.screenShake.maxOffsetPx)), 4, 18),
      decayPerSec: clamp(num(shakeSrc.decayPerSec, d.feedback.screenShake.decayPerSec), 0.2, 5),
    },
    flash: bool(feedbackSrc.flash, d.feedback.flash),
    firstFeedbackBudgetMs: clamp(Math.round(num(feedbackSrc.firstFeedbackBudgetMs, d.feedback.firstFeedbackBudgetMs)), 60, 200),
    soundBudgetMs: clamp(Math.round(num(feedbackSrc.soundBudgetMs, d.feedback.soundBudgetMs)), 30, 120),
    visualBudgetMs: clamp(Math.round(num(feedbackSrc.visualBudgetMs, d.feedback.visualBudgetMs)), 30, 120),
    throttleMs: clamp(Math.round(num(feedbackSrc.throttleMs, d.feedback.throttleMs)), 50, 300),
    showFloatingXp: bool(feedbackSrc.showFloatingXp, d.feedback.showFloatingXp),
  };

  // —— 动效档位 ——
  const motionSrc = isPlainObject(src.motion) ? src.motion : {};
  const motion = {
    level: isOneOf(motionSrc.level, ['auto', 'full', 'calm', 'off'] as const, d.motion.level),
    respectSystem: bool(motionSrc.respectSystem, d.motion.respectSystem),
  };

  // —— 课堂 ——
  const classroomSrc = isPlainObject(src.classroom) ? src.classroom : {};
  const teams: { id: string; name: string }[] = [];
  const teamSeen = new Set<string>();
  if (Array.isArray(classroomSrc.teams)) {
    for (const item of classroomSrc.teams) {
      if (teams.length >= 6) break;
      if (!isPlainObject(item)) continue;
      teams.push({
        id: ensureId(item.id, teamSeen, 'team'),
        name: limitStr(str(item.name, '').trim() || '小组', '小组', 8),
      });
    }
  }
  const timerSrc = isPlainObject(classroomSrc.timerByType) ? classroomSrc.timerByType : {};
  const classroom = {
    leaderboard: isOneOf(classroomSrc.leaderboard, ['off', 'top3', 'top5', 'selfOnly'] as const, d.classroom.leaderboard),
    teamMode: bool(classroomSrc.teamMode, d.classroom.teamMode),
    teams,
    anonymousCode: bool(classroomSrc.anonymousCode, d.classroom.anonymousCode),
    accuracyFirst: bool(classroomSrc.accuracyFirst, d.classroom.accuracyFirst),
    timerByType: {
      conceptSec: clamp(Math.round(num(timerSrc.conceptSec, d.classroom.timerByType.conceptSec)), 0, 600),
      calcSec: clamp(Math.round(num(timerSrc.calcSec, d.classroom.timerByType.calcSec)), 0, 600),
      advancedSec: clamp(Math.round(num(timerSrc.advancedSec, d.classroom.timerByType.advancedSec)), 0, 600),
    },
    hostControls: bool(classroomSrc.hostControls, d.classroom.hostControls),
    projectionMode: bool(classroomSrc.projectionMode, d.classroom.projectionMode),
  };

  // —— 主题 ——
  const themeSrc = isPlainObject(src.theme) ? src.theme : {};
  const theme = {
    preset: isOneOf(themeSrc.preset, ['classroom', 'playful', 'calm', 'contrast', 'tech', 'custom'] as const, d.theme.preset),
    accent: hex(themeSrc.accent, d.theme.accent),
    accent2: hex(themeSrc.accent2, d.theme.accent2),
    surface: hex(themeSrc.surface, d.theme.surface),
    text: hex(themeSrc.text, d.theme.text),
    radius: clamp(Math.round(num(themeSrc.radius, d.theme.radius)), 0, 40),
    hudStyle: isOneOf(themeSrc.hudStyle, ['pill', 'card', 'minimal'] as const, d.theme.hudStyle),
    motionIntensity: clamp(num(themeSrc.motionIntensity, d.theme.motionIntensity), 0, 1.25),
  };

  // —— 性能 ——
  const perfSrc = isPlainObject(src.perf) ? src.perf : {};
  const ruleSrc = isPlainObject(perfSrc.initialTierRules) ? perfSrc.initialTierRules : {};
  const perf = {
    enabled: bool(perfSrc.enabled, d.perf.enabled),
    windowFrames: clamp(Math.round(num(perfSrc.windowFrames, d.perf.windowFrames)), 10, 240),
    sampleEveryFrames: clamp(Math.round(num(perfSrc.sampleEveryFrames, d.perf.sampleEveryFrames)), 5, 120),
    degradeSustainMs: clamp(Math.round(num(perfSrc.degradeSustainMs, d.perf.degradeSustainMs)), 200, 20000),
    recoverSustainMs: clamp(Math.round(num(perfSrc.recoverSustainMs, d.perf.recoverSustainMs)), 500, 30000),
    tierChangeCooldownMs: clamp(Math.round(num(perfSrc.tierChangeCooldownMs, d.perf.tierChangeCooldownMs)), 0, 10000),
    avgDegradeMs: clamp(num(perfSrc.avgDegradeMs, d.perf.avgDegradeMs), 4, 50),
    p95DegradeMs: clamp(num(perfSrc.p95DegradeMs, d.perf.p95DegradeMs), 4, 60),
    avgRecoverMs: clamp(num(perfSrc.avgRecoverMs, d.perf.avgRecoverMs), 2, 40),
    initialTierRules: {
      maxHardwareConcurrency: clamp(Math.round(num(ruleSrc.maxHardwareConcurrency, d.perf.initialTierRules.maxHardwareConcurrency)), 1, 64),
      maxDeviceMemoryGb: clamp(num(ruleSrc.maxDeviceMemoryGb, d.perf.initialTierRules.maxDeviceMemoryGb), 0.5, 64),
      lowEndTier: tierValue(ruleSrc.lowEndTier, d.perf.initialTierRules.lowEndTier),
      perfLowTier: tierValue(ruleSrc.perfLowTier, d.perf.initialTierRules.perfLowTier),
      perfHighTier: tierValue(ruleSrc.perfHighTier, d.perf.initialTierRules.perfHighTier),
    },
    tier1ResolutionScale: clamp(num(perfSrc.tier1ResolutionScale, d.perf.tier1ResolutionScale), 0.3, 1),
    tier2ResolutionScale: clamp(num(perfSrc.tier2ResolutionScale, d.perf.tier2ResolutionScale), 0.3, 1),
    tier3ResolutionScale: clamp(num(perfSrc.tier3ResolutionScale, d.perf.tier3ResolutionScale), 0.3, 1),
    tier2ParticleFactor: clamp(num(perfSrc.tier2ParticleFactor, d.perf.tier2ParticleFactor), 0.05, 1),
    tier3ParticleFactor: clamp(num(perfSrc.tier3ParticleFactor, d.perf.tier3ParticleFactor), 0.05, 1),
    tier2FloatTextFactor: clamp(num(perfSrc.tier2FloatTextFactor, d.perf.tier2FloatTextFactor), 0.05, 1),
    tier3FloatTextFactor: clamp(num(perfSrc.tier3FloatTextFactor, d.perf.tier3FloatTextFactor), 0.05, 1),
    tier3MaxFps: clamp(Math.round(num(perfSrc.tier3MaxFps, d.perf.tier3MaxFps)), 1, 120),
    filtersDisabledFromTier: tierValue(perfSrc.filtersDisabledFromTier, d.perf.filtersDisabledFromTier),
    projectionParticleFactor: clamp(num(perfSrc.projectionParticleFactor, d.perf.projectionParticleFactor), 0.1, 1),
  };

  // —— 运行模式、会话续存与挑战关 ——
  const sessionSrc = isPlainObject(src.session) ? src.session : {};
  const adaptiveLowRaw = clamp(num(sessionSrc.adaptiveLow, d.session?.adaptiveLow ?? 0.8), 0.5, 0.95);
  const session: SessionSettings = {
    persist: bool(sessionSrc.persist, d.session?.persist ?? false),
    studentId: limitStr(str(sessionSrc.studentId, '').trim(), '', 40),
    reviewQueueMax: clamp(Math.round(num(sessionSrc.reviewQueueMax, d.session?.reviewQueueMax ?? 12)), 1, 50),
    reviewWrongThreshold: clamp(Math.round(num(sessionSrc.reviewWrongThreshold, d.session?.reviewWrongThreshold ?? 1)), 1, 5),
    adaptive: bool(sessionSrc.adaptive, d.session?.adaptive ?? false),
    adaptiveLow: adaptiveLowRaw,
    adaptiveHigh: Math.max(adaptiveLowRaw + 0.02, clamp(num(sessionSrc.adaptiveHigh, d.session?.adaptiveHigh ?? 0.85), 0.55, 0.98)),
  };
  const challengeSrc = isPlainObject(src.challenge) ? src.challenge : {};
  const teamsRaw = Array.isArray(challengeSrc.teams) ? challengeSrc.teams : (d.challenge?.teams ?? ['红队', '蓝队']);
  const challengeTeams: string[] = [];
  for (const team of teamsRaw) {
    if (challengeTeams.length >= 4) break;
    if (typeof team !== 'string') continue;
    const name = team.trim().slice(0, 8);
    if (name) challengeTeams.push(name);
  }
  const cardsRaw = Array.isArray(challengeSrc.rewardCards) ? challengeSrc.rewardCards : (d.challenge?.rewardCards ?? []);
  const rewardCards: string[] = [];
  for (const card of cardsRaw) {
    if (rewardCards.length >= 6) break;
    if (typeof card !== 'string') continue;
    const name = card.trim().slice(0, 12);
    if (name) rewardCards.push(name);
  }
  const challenge: ChallengeSettings = {
    boardSize: challengeSrc.boardSize === 4 ? 4 : 3,
    teams: challengeTeams.length >= 2 ? challengeTeams : ['红队', '蓝队'],
    bossHpPerHit: clamp(Math.round(num(challengeSrc.bossHpPerHit, d.challenge?.bossHpPerHit ?? 10)), 1, 100),
    rewardCardStreak: clamp(Math.round(num(challengeSrc.rewardCardStreak, d.challenge?.rewardCardStreak ?? 3)), 0, 20),
    rewardCards: rewardCards.length > 0 ? rewardCards : (d.challenge?.rewardCards ?? ['翻倍卡', '加时卡', '护盾卡']),
  };

  return {
    enabled: bool(src.enabled, d.enabled),
    version: 1,
    scoring,
    combo,
    xp,
    stars,
    badges,
    hud,
    learningPath,
    results,
    guide,
    sound,
    feedback,
    motion,
    classroom,
    theme,
    perf,
    runMode: isOneOf(src.runMode, ['paced', 'classic', 'team', 'test', 'practice'] as const, 'classic' as RunMode),
    session,
    challenge,
  };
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
  // 节点级蒙层刮擦：仅原数据显式存在对象时附加并规范化
  if (isPlainObject(raw.revealMask)) {
    const mask: RevealMaskConfig = {
      enabled: bool(raw.revealMask.enabled, true),
      color: hex(raw.revealMask.color, '#334155'),
      brushSize: clamp(Math.round(num(raw.revealMask.brushSize, 72)), 40, 120),
      threshold: Math.round(clamp(num(raw.revealMask.threshold, 0.85), 0.5, 0.95) * 100) / 100,
      label: limitStr(str(raw.revealMask.label, '').trim() || '刮开查看', '刮开查看', 40),
    };
    const maskVar = str(raw.revealMask.variableName, '').trim().replace(/[^\w\u4e00-\u9fa5-]/g, '').slice(0, 40);
    if (maskVar) mask.variableName = maskVar;
    clean.revealMask = mask;
  }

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
      if (raw.skin === 'enamel' || raw.skin === 'brass' || raw.skin === 'brass-outline') {
        clean.skin = raw.skin;
      }
      break;
    }
    case 'chart': {
      clean.chartType = isOneOf(raw.chartType, ['bar', 'hbar', 'line', 'area', 'pie', 'donut', 'radar', 'scatter'] as const, 'bar');
      clean.title = str(raw.title, '数据图表');
      clean.categories = stringArray(raw.categories, defaults.categories as string[]);
      const categoriesExpr = str(raw.categoriesExpr, '').trim();
      if (categoriesExpr) clean.categoriesExpr = limitStr(categoriesExpr, '', 240);
      const rawSeries = Array.isArray(raw.series) ? raw.series : [];
      const series: ChartSeries[] = [];
      for (const item of rawSeries) {
        if (!isPlainObject(item)) continue;
        if (series.length >= 12) break;
        const entry: ChartSeries = {
          name: str(item.name, `系列 ${series.length + 1}`),
          values: numberArray(item.values, []),
          color: typeof item.color === 'string' && item.color.trim() ? normalizeHex(item.color, '') : '',
        };
        const expr = str(item.expr, '').trim();
        if (expr) entry.expr = limitStr(expr, '', 240);
        if (isPlainObject(item.exprDomain)) {
          const dMin = num(item.exprDomain.min, 0);
          const dMax = num(item.exprDomain.max, 100);
          entry.exprDomain = {
            min: Math.min(dMin, dMax),
            max: Math.max(dMin, dMax),
            steps: clamp(Math.round(num(item.exprDomain.steps, 10)), 2, 100),
          };
        }
        series.push(entry);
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
      const valueExpr = str(raw.valueExpr, '').trim();
      if (valueExpr) clean.valueExpr = limitStr(valueExpr, '', 240);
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
      // 探索模式：find 为「找一找」，目标点计入页面发现进度，干扰项只给提示
      clean.mode = isOneOf(raw.mode, ['info', 'find'] as const, 'info');
      clean.isTarget = bool(raw.isTarget, true);
      clean.variableName = str(raw.variableName, '').trim();
      clean.foundTip = limitStr(raw.foundTip, '', 300);
      clean.wrongTip = limitStr(raw.wrongTip, '', 300);
      clean.allFoundVariable = str(raw.allFoundVariable, '').trim();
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
      // 判题行为：旧项目缺省补齐默认值，显式配置按白名单与范围规范化
      clean.behavior = normalizeQuizBehavior(raw.behavior);
      const rawOptions = Array.isArray(raw.options) ? raw.options : [];
      const optionSeen = new Set<string>();
      const options: QuizOption[] = rawOptions
        .filter((item): item is Record<string, unknown> => isPlainObject(item))
        .map((item) => {
          const option: QuizOption = {
            id: ensureId(item.id, optionSeen, 'opt'),
            text: str(item.text, ''),
            correct: bool(item.correct, false),
          };
          const feedback = str(item.feedback, '').trim();
          if (feedback) option.feedback = limitStr(feedback, '', 200);
          const misconception = str(item.misconception, '').trim();
          if (misconception) option.misconception = limitStr(misconception, '', 200);
          const nextPageId = str(item.nextPageId, '').trim();
          if (nextPageId) option.nextPageId = nextPageId.slice(0, 80);
          return option;
        });
      clean.options = options.length > 0 ? options : (defaults.options as unknown[]);
      // 投票聚合配置（选项投票题型）
      if (isPlainObject(raw.poll)) {
        const pollSrc = raw.poll;
        const poll: PollConfig = {
          source: isOneOf(pollSrc.source, ['live', 'preset', 'self'] as const, 'live'),
          anonymous: bool(pollSrc.anonymous, true),
          revealMode: isOneOf(pollSrc.revealMode, ['afterSubmit', 'always'] as const, 'afterSubmit'),
          resetOnEnter: bool(pollSrc.resetOnEnter, true),
        };
        if (Array.isArray(pollSrc.counts)) {
          poll.counts = pollSrc.counts.slice(0, 8).map((v) => clamp(Math.round(num(v, 0)), 0, 99999));
        }
        clean.poll = poll;
      }
      // 结构化自解释模式：选项是理由而不是答案
      if (bool(raw.reason, false)) clean.reason = true;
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
      // 目标区间：两项同时存在且下限 < 上限时启用，超界自动裁回滑块范围
      if (typeof raw.targetMin === 'number' && Number.isFinite(raw.targetMin) && typeof raw.targetMax === 'number' && Number.isFinite(raw.targetMax)) {
        const low = clamp(Math.min(raw.targetMin, raw.targetMax), min, max);
        const high = clamp(Math.max(raw.targetMin, raw.targetMax), min, max);
        if (high > low) {
          clean.targetMin = low;
          clean.targetMax = high;
          clean.targetLabel = limitStr(raw.targetLabel, '目标区间', 30);
        }
      }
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
      // 判题行为：旧项目缺省补齐默认值，显式配置按白名单与范围规范化
      clean.behavior = normalizeQuizBehavior(raw.behavior);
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
      // 词库：非空时启用词卡填空，最多 24 张词卡、每张不超过 30 字（保留重复词以便多次使用）
      const bankRaw = Array.isArray(raw.wordBank) ? raw.wordBank : [];
      const wordBank: string[] = [];
      for (const word of bankRaw) {
        if (wordBank.length >= 24) break;
        if (typeof word !== 'string') continue;
        const text = word.slice(0, 30).trim();
        if (text) wordBank.push(text);
      }
      clean.wordBank = wordBank;
      clean.wordBankReuse = bool(raw.wordBankReuse, false);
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
      // 判题行为：旧项目缺省补齐默认值，显式配置按白名单与范围规范化
      clean.behavior = normalizeQuizBehavior(raw.behavior);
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
      // 玩法模式：classify 为拖拽分类，需至少 2 个分类，未归属条目自动并回第 1 类
      clean.mode = isOneOf(raw.mode, ['order', 'classify'] as const, 'order');
      clean.instantCheck = bool(raw.instantCheck, true);
      const rawCats = Array.isArray(raw.categories) ? raw.categories : [];
      const catSeen = new Set<string>();
      const categories: SortableCategory[] = [];
      for (const cat of rawCats) {
        if (categories.length >= 4) break;
        if (!isPlainObject(cat)) continue;
        const accepts: string[] = [];
        const acceptRaw = Array.isArray(cat.accepts) ? cat.accepts : [];
        for (const id of acceptRaw) {
          if (typeof id !== 'string' || !itemIdSet.has(id) || accepts.includes(id)) continue;
          if (categories.some((existing) => existing.accepts.includes(id))) continue;
          accepts.push(id);
        }
        const label = limitStr(cat.label, '', 30).trim() || `分类 ${categories.length + 1}`;
        const colorRaw = typeof cat.color === 'string' ? normalizeHex(cat.color, '') : '';
        const entry: SortableCategory = {
          id: ensureId(cat.id, catSeen, 'cat'),
          label,
          accepts,
        };
        if (colorRaw) entry.color = colorRaw;
        categories.push(entry);
      }
      let classifyMode = clean.mode === 'classify' && categories.length >= 2;
      if (classifyMode) {
        for (const item of items) {
          if (categories.some((entry) => entry.accepts.includes(item.id))) continue;
          categories[0].accepts.push(item.id);
        }
      }
      clean.mode = classifyMode ? 'classify' : 'order';
      clean.categories = classifyMode ? categories : [];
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
      // 判题行为：旧项目缺省补齐默认值，显式配置按白名单与范围规范化
      clean.behavior = normalizeQuizBehavior(raw.behavior);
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
    case 'drawBoard': {
      clean.title = limitStr(raw.title, '画出你的思路', 120);
      clean.prompt = limitStr(raw.prompt, '', 600);
      clean.backgroundAssetId = str(raw.backgroundAssetId, '').trim();
      clean.backgroundOpacity = clamp(num(raw.backgroundOpacity, 1), 0, 1);
      clean.variableName = str(raw.variableName, '').trim();
      clean.doneText = limitStr(raw.doneText, '完成', 20).trim() || '完成';
      clean.allowUndo = bool(raw.allowUndo, true);
      clean.allowEraser = bool(raw.allowEraser, true);
      clean.allowReplay = bool(raw.allowReplay, true);
      const style = isPlainObject(clean.style) ? { ...clean.style } : {};
      const rawStyle = isPlainObject(raw.style) ? raw.style : {};
      style.background = hex(rawStyle.background, '#FFFFFF');
      style.border = hex(rawStyle.border, '#CBD7D3');
      const colors: string[] = [];
      if (Array.isArray(rawStyle.brushColors)) {
        for (const color of rawStyle.brushColors) {
          if (colors.length >= 6) break;
          const cleanColor = normalizeHex(typeof color === 'string' ? color : '', '');
          if (cleanColor && !colors.includes(cleanColor)) colors.push(cleanColor);
        }
      }
      const brushColors: string[] = colors.length > 0 ? colors : ['#1D5C54', '#E05252', '#2563EB', '#D97706'];
      style.brushColors = brushColors;
      let defaultBrush = hex(rawStyle.defaultBrush, brushColors[0]);
      if (!brushColors.includes(defaultBrush)) defaultBrush = brushColors[0];
      style.defaultBrush = defaultBrush;
      style.brushSize = clamp(Math.round(num(rawStyle.brushSize, 6)), 1, 60);
      style.radius = clamp(num(rawStyle.radius, 16), 0, 200);
      clean.style = style;
      break;
    }
    case 'gameShell': {
      clean.mode = isOneOf(raw.mode, ['whack', 'memory', 'sequence'] as const, 'whack');
      clean.title = limitStr(raw.title, '挑战', 120);
      clean.prompt = limitStr(raw.prompt, '', 600);
      clean.rounds = clamp(Math.round(num(raw.rounds, 6)), 3, 12);
      clean.roundSec = clamp(Math.round(num(raw.roundSec, 0)), 0, 300);
      clean.pointsPerHit = clamp(Math.round(num(raw.pointsPerHit, 10)), 0, 200);
      clean.variableName = str(raw.variableName, '').trim();
      clean.doneText = limitStr(raw.doneText, '挑战完成！', 120);
      const symbolRaw = Array.isArray(raw.symbols) ? raw.symbols : (defaults.symbols as unknown[]);
      const symbols: string[] = [];
      for (const symbol of symbolRaw) {
        if (symbols.length >= 12) break;
        if (typeof symbol !== 'string') continue;
        const text = symbol.trim().slice(0, 4);
        if (text && !symbols.includes(text)) symbols.push(text);
      }
      clean.symbols = symbols.length >= 3 ? symbols : ['⭐', '🎯', '⚡', '🔥', '💡', '🎈'];
      const style = isPlainObject(clean.style) ? { ...clean.style } : {};
      const rawStyle = isPlainObject(raw.style) ? raw.style : {};
      style.accent = hex(rawStyle.accent, '#1D5C54');
      style.cardBg = hex(rawStyle.cardBg, '#FFFFFF');
      style.cardBorder = hex(rawStyle.cardBorder, '#CBD7D3');
      style.textColor = hex(rawStyle.textColor, '#263532');
      style.radius = clamp(num(rawStyle.radius, 16), 0, 200);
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
  const result: PageTransition = {
    type: isOneOf(raw.type, TRANSITION_TYPES, fallback.type),
    duration: clamp(num(raw.duration, fallback.duration), 0, 10000),
    easing: isOneOf(raw.easing, EASING_KEYS, fallback.easing),
  };
  // 退出占比仅在原数据显式存在且为数字时写入，避免改变旧项目的序列化结果
  if (typeof raw.exitRatio === 'number' && Number.isFinite(raw.exitRatio)) {
    result.exitRatio = clamp(raw.exitRatio, 0.25, 0.4);
  }
  return result;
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
  const settings: ProjectSettings = {
    defaultTransition: normalizeTransition(raw.defaultTransition, DEFAULT_TRANSITION),
  };
  // 仅当原数据显式带 game 字段时才附加游戏化配置，旧项目保持原样
  if (Object.prototype.hasOwnProperty.call(raw, 'game')) {
    settings.game = normalizeGameSettings(raw.game);
  }
  return settings;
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
    // 页面级扩展字段：原数据显式存在时才附加并规范化
    const beat = normalizePageBeat(item.beat);
    if (beat) page.beat = beat;
    const guideConfig = normalizeGuideConfig(item.guide);
    if (guideConfig) page.guide = guideConfig;
    const chapter = normalizeChapterCard(item.chapter);
    if (chapter) page.chapter = chapter;
    const gameHooks = normalizeGameHooks(item.gameHooks);
    if (gameHooks.length > 0) page.gameHooks = gameHooks;
    // 互动编排扩展字段：原数据显式存在时才附加并规范化，旧项目输出零差异
    if (isOneOf(item.role, PAGE_ARCHETYPES, '') !== '') {
      page.role = item.role as PageArchetype;
    }
    if (typeof item.estMinutes === 'number' && Number.isFinite(item.estMinutes)) {
      const est = clamp(Math.round(item.estMinutes * 10) / 10, 0.5, 120);
      if (est > 0) page.estMinutes = est;
    }
    const gate = normalizeGate(item.gate);
    if (gate) page.gate = gate;
    const checkpoints = normalizeCheckpoints(item.checkpoints);
    if (checkpoints) page.checkpoints = checkpoints;
    const pacing = normalizePacing(item.pacing);
    if (pacing) page.pacing = pacing;
    const revealSequence = normalizeRevealSequence(item.revealSequence);
    if (revealSequence) page.revealSequence = revealSequence;
    const outcomeSlots = normalizeOutcomeSlots(item.outcomeSlots);
    if (outcomeSlots) page.outcomeSlots = outcomeSlots;
    const voteRound = normalizeVoteRound(item.voteRound);
    if (voteRound) page.voteRound = voteRound;
    const scenario = normalizeScenario(item.scenario);
    if (scenario) page.scenario = scenario;
    const section = normalizeSection(item.section);
    if (section) page.section = section;
    // 画板底图引用校验：资源不存在时清空
    const checkBoardAssets = (list: SceneNode[]): void => {
      for (const node of list) {
        if (node.type === 'drawBoard' && node.backgroundAssetId && !imageIds.has(node.backgroundAssetId)) {
          node.backgroundAssetId = '';
        } else if (node.type === 'group') {
          checkBoardAssets(node.children);
        }
      }
    };
    checkBoardAssets(page.nodes);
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

/** 游戏化配置校验问题：field 为定位路径（供界面高亮/跳转），message 为中文提示 */
export interface GameValidationIssue {
  level: 'warn' | 'error';
  field: string;
  message: string;
}

/** 四类可计分判题节点类型集合 */
const SCORABLE_QUESTION_TYPES: ReadonlySet<NodeType> = new Set<NodeType>(['quizChoice', 'fillBlank', 'sortable', 'matching']);

/**
 * 校验游戏化设置、页面节奏/转场、题型答题行为、徽章与学习路径配置：
 * 纯函数，不修改项目；warn 表示可继续使用但影响体验或性能预算，error 表示引用或唯一性损坏。
 */
export function validateGameSettings(project: Project): GameValidationIssue[] {
  const issues: GameValidationIssue[] = [];
  const push = (level: GameValidationIssue['level'], field: string, message: string): void => {
    issues.push({ level, field, message });
  };
  const pages = Array.isArray(project?.pages) ? project.pages : [];
  const game = project?.settings?.game;
  const pageIdSet = new Set(pages.map((page) => page.id));
  let scorableCount = 0;

  pages.forEach((page, pageIndex) => {
    const label = `第 ${pageIndex + 1} 页「${page.name}」`;
    const pageField = `pages.${page.id}`;
    // 转场：非 none / 非章节页的常规转场不应超过 600ms
    const transition = page.transition;
    if (transition && transition.type !== 'none' && transition.type !== 'chapter' && transition.duration > 600) {
      push('warn', `${pageField}.transition.duration`, `${label}的转场时长 ${transition.duration}ms 超过 600ms，建议缩短以免拖慢节奏`);
    }
    // 节奏编排：首屏预算高于建议值，或实际首屏仍超出预算
    const beat = page.beat;
    if (beat && beat.enabled) {
      if (beat.firstScreenBudgetMs > 800) {
        push('warn', `${pageField}.beat.firstScreenBudgetMs`, `${label}的首屏预算 ${beat.firstScreenBudgetMs}ms 超过 800ms，低端设备首屏等待会偏长`);
      }
      const timeline = compileBeatSchedule(page.nodes, beat, { reducedMotion: false });
      if (timeline.tracks.length > 0 && timeline.firstScreenMs > beat.firstScreenBudgetMs + 0.5) {
        push(
          'warn',
          `${pageField}.beat.firstScreenBudgetMs`,
          `${label}首屏实际需要 ${Math.round(timeline.firstScreenMs)}ms，超出预算 ${beat.firstScreenBudgetMs}ms`,
        );
      }
    }
    const nodes = flattenNodes(page.nodes ?? []);
    // 每页无限循环动画不超过 3 个，避免 ticker 常亮耗电
    const infiniteClips = nodes.reduce(
      (sum, node) => sum + node.animations.filter((clip) => clip.enabled && clip.repeat === -1).length,
      0,
    );
    if (infiniteClips > 3) {
      push('warn', `${pageField}.nodes`, `${label}有 ${infiniteClips} 个无限循环动画，超过每页 3 个上限，建议改为有限次重复`);
    }
    // 题型答题行为：计分节点统计、提示数量/长度与范围告警
    for (const node of nodes) {
      if (!SCORABLE_QUESTION_TYPES.has(node.type)) continue;
      const behavior = (node as { behavior?: QuizBehavior }).behavior;
      if (!behavior) {
        scorableCount += 1;
        continue;
      }
      if (behavior.scored !== false) scorableCount += 1;
      const nodeField = `${pageField}.nodes.${node.id}.behavior`;
      const hints = Array.isArray(behavior.hints) ? behavior.hints : [];
      if (hints.length > 3) {
        push('warn', `${nodeField}.hints`, `${label}的「${node.name}」提示有 ${hints.length} 条，超过 3 条上限`);
      }
      hints.forEach((hint, index) => {
        if (hint.length > 60) {
          push('warn', `${nodeField}.hints`, `${label}的「${node.name}」第 ${index + 1} 条提示 ${hint.length} 字，超过 60 字上限`);
        }
      });
      if (!Number.isFinite(behavior.attempts) || behavior.attempts < 1 || behavior.attempts > 3) {
        push('warn', `${nodeField}.attempts`, `${label}的「${node.name}」尝试次数需在 1–3 之间`);
      }
      if (!Number.isFinite(behavior.scoreWeight) || behavior.scoreWeight < 0.25 || behavior.scoreWeight > 2) {
        push('warn', `${nodeField}.scoreWeight`, `${label}的「${node.name}」分值权重需在 0.25–2 之间`);
      }
      if (!Number.isFinite(behavior.timeLimitSec) || behavior.timeLimitSec < 0 || behavior.timeLimitSec > 600) {
        push('warn', `${nodeField}.timeLimitSec`, `${label}的「${node.name}」限时需在 0–600 秒之间`);
      }
      // 思考窗不得超过作答限时
      if (behavior.thinkSec && behavior.timeLimitSec > 0 && behavior.thinkSec > behavior.timeLimitSec) {
        push('warn', `${nodeField}.thinkSec`, `${label}的「${node.name}」思考窗 ${behavior.thinkSec} 秒超过作答限时 ${behavior.timeLimitSec} 秒`);
      }
      // 回看讲解页必须存在
      if (behavior.reviewPageId && !pageIdSet.has(behavior.reviewPageId)) {
        push('error', `${nodeField}.reviewPageId`, `${label}的「${node.name}」回看页不存在`);
      }
    }
    // 选择题扩展校验：投票 / 自解释 / 预置票数
    for (const node of nodes) {
      if (node.type !== 'quizChoice') continue;
      const nodeField = `${pageField}.nodes.${node.id}`;
      if (node.reason) {
        if (node.options.length < 2) {
          push('warn', `${nodeField}.options`, `${label}的「${node.name}」自解释题至少需要 2 个理由选项`);
        }
        if (node.options.some((option) => !option.misconception && !option.feedback)) {
          push('warn', `${nodeField}.options`, `${label}的「${node.name}」自解释题建议每个理由补充误区说明`);
        }
      }
      if (node.poll && node.poll.source === 'preset' && node.poll.counts && node.poll.counts.length !== node.options.length) {
        push('warn', `${nodeField}.poll.counts`, `${label}的「${node.name}」预置票数（${node.poll.counts.length}）与选项数量（${node.options.length}）不一致`);
      }
    }
    // 继续门禁：节点引用存在、score 模式需启用游戏化
    if (page.gate) {
      const gate = page.gate;
      const pageNodeIds = new Set(nodes.map((node) => node.id));
      for (const id of gate.nodeIds ?? []) {
        if (!pageNodeIds.has(id)) push('error', `${pageField}.gate.nodeIds`, `${label}的继续门禁引用了不存在的节点 ${id}`);
      }
      if (gate.mode === 'explicit' && (!gate.nodeIds || gate.nodeIds.length === 0)) {
        push('warn', `${pageField}.gate.nodeIds`, `${label}的继续门禁为「指定节点」，但没有选择任何节点`);
      }
      if (gate.mode === 'score' && !(game && game.enabled)) {
        push('error', `${pageField}.gate.mode`, `${label}的继续门禁使用「正确率」模式，但游戏化未启用，将在运行时回退为「全部作答」`);
      }
      if (gate.mode === 'score' && gate.minScore !== undefined && (gate.minScore < 0 || gate.minScore > 100)) {
        push('warn', `${pageField}.gate.minScore`, `${label}的正确率门槛需在 0–100 之间`);
      }
    }
    // 渐进揭示：节点必须存在、建议不超过 12 项
    if (page.revealSequence && page.revealSequence.enabled) {
      const seq = page.revealSequence;
      const pageNodeIds = new Set(nodes.map((node) => node.id));
      if (seq.nodeIds.length === 0) push('warn', `${pageField}.revealSequence.nodeIds`, `${label}已启用渐进揭示但未选择节点`);
      if (seq.nodeIds.length > 12) push('warn', `${pageField}.revealSequence.nodeIds`, `${label}的渐进揭示有 ${seq.nodeIds.length} 项，建议不超过 12 项`);
      for (const id of seq.nodeIds) {
        if (!pageNodeIds.has(id)) push('error', `${pageField}.revealSequence.nodeIds`, `${label}的渐进揭示引用了不存在的节点 ${id}`);
      }
    }
    // 玩法结果槽位：ID 唯一、必做槽位需有上报、引用存在
    if (page.outcomeSlots && page.outcomeSlots.length > 0) {
      const slotIds = new Set<string>();
      const reportedSlotIds = new Set<string>();
      const reportedLabels = new Set<string>();
      const reportedNodeIds = new Set<string>();
      const scanActions = (actions: Action[]): void => {
        for (const action of actions) {
          if (action.type === 'reportOutcome') {
            if (action.slotId) reportedSlotIds.add(action.slotId);
            if (action.label) reportedLabels.add(action.label);
            if (action.nodeId) reportedNodeIds.add(action.nodeId);
          } else if (action.type === 'branch') {
            scanActions(action.then);
            scanActions(action.else);
          }
        }
      };
      for (const interaction of page.interactions) {
        scanActions(interaction.actions);
        if (interaction.elseActions) scanActions(interaction.elseActions);
      }
      for (const node of nodes) {
        for (const interaction of node.interactions) {
          scanActions(interaction.actions);
          if (interaction.elseActions) scanActions(interaction.elseActions);
        }
      }
      const pageNodeIds = new Set(nodes.map((node) => node.id));
      page.outcomeSlots.forEach((slot, index) => {
        if (slotIds.has(slot.id)) push('error', `${pageField}.outcomeSlots.${index}.id`, `${label}的槽位 ID「${slot.id}」重复`);
        slotIds.add(slot.id);
        const used = reportedSlotIds.has(slot.id) || reportedLabels.has(slot.title);
        if (slot.required && !used) push('warn', `${pageField}.outcomeSlots.${index}`, `${label}的必做槽位「${slot.title}」没有任何上报动作`);
      });
      for (const id of reportedSlotIds) {
        if (!slotIds.has(id)) push('error', `${pageField}.outcomeSlots`, `${label}的 reportOutcome 引用了未声明的槽位 ${id}`);
      }
      for (const id of reportedNodeIds) {
        if (!pageNodeIds.has(id)) push('error', `${pageField}.outcomeSlots`, `${label}的 reportOutcome 引用了不存在的节点 ${id}`);
      }
    }
    // 自动暂停检查点：触发方式、绑定节点与复习页存在
    if (page.checkpoints && page.checkpoints.length > 0) {
      const pageNodeIds = new Set(nodes.map((node) => node.id));
      page.checkpoints.forEach((cp, index) => {
        if (cp.atMs === undefined && !cp.afterClip) {
          push('warn', `${pageField}.checkpoints.${index}`, `${label}的检查点需设置触发时间或入场片段`);
        }
        if (cp.nodeId && !pageNodeIds.has(cp.nodeId)) {
          push('error', `${pageField}.checkpoints.${index}.nodeId`, `${label}的检查点绑定的题目节点不存在`);
        }
        if (cp.reviewPageId && !pageIdSet.has(cp.reviewPageId)) {
          push('error', `${pageField}.checkpoints.${index}.reviewPageId`, `${label}的检查点复习页不存在`);
        }
      });
    }
    // 分支情景与段末小结
    if (page.scenario) {
      if (page.scenario.replayToPageId && !pageIdSet.has(page.scenario.replayToPageId)) {
        push('error', `${pageField}.scenario.replayToPageId`, `${label}的情景重走目标页不存在`);
      }
      if (page.scenario.role === 'ending' && !page.scenario.endingId) {
        push('warn', `${pageField}.scenario.endingId`, `${label}是结局页但没有设置结局 ID`);
      }
    }
    if (page.section && page.section.summary && (page.section.points?.length ?? 0) === 0) {
      push('warn', `${pageField}.section.points`, `${label}的段末小结没有要点，建议补充 2–4 条`);
    }
  });

  if (!game) return issues;
  // 已启用游戏化却没有任何可计分题，HUD 的分数与进度不会增长
  if (game.enabled && scorableCount === 0) {
    push('warn', 'game.enabled', '已启用游戏化，但项目里没有可计分的答题节点（选择题、填空题、排序题或连线题）');
  }
  // 徽章：建议 5–10 枚，ID 唯一、名称/描述/图标合法
  if (game.badges.enabled) {
    const items = game.badges.items ?? [];
    if (items.length < 5 || items.length > 10) {
      push('warn', 'game.badges.items', `徽章数量为 ${items.length} 枚，建议 5–10 枚以保持收集节奏`);
    }
    const seen = new Set<string>();
    items.forEach((badge, index) => {
      if (seen.has(badge.id)) {
        push('error', `game.badges.items.${index}.id`, `第 ${index + 1} 枚徽章「${badge.name || badge.id}」的 ID 与其他徽章重复`);
      }
      seen.add(badge.id);
      if (!badge.name || badge.name.length > 8) {
        push('warn', `game.badges.items.${index}.name`, `第 ${index + 1} 枚徽章名称需为 1–8 个字`);
      }
      if (badge.description.length > 24) {
        push('warn', `game.badges.items.${index}.description`, `徽章「${badge.name}」的描述 ${badge.description.length} 字，建议不超过 24 字`);
      }
      if (!Object.prototype.hasOwnProperty.call(ICONS, badge.icon)) {
        push('warn', `game.badges.items.${index}.icon`, `徽章「${badge.name}」的图标「${badge.icon}」不在内置图标中`);
      }
    });
  }
  // 学习路径：建议 5–7 个节点，标签 ≤6 字，关联页面必须存在
  if (game.learningPath.enabled) {
    const nodes = game.learningPath.nodes ?? [];
    if (nodes.length < 5 || nodes.length > 7) {
      push('warn', 'game.learningPath.nodes', `学习路径节点数量为 ${nodes.length} 个，建议 5–7 个`);
    }
    const pageIds = new Set(pages.map((page) => page.id));
    const seen = new Set<string>();
    nodes.forEach((node, index) => {
      if (seen.has(node.id)) {
        push('error', `game.learningPath.nodes.${index}.id`, `第 ${index + 1} 个路径节点的 ID 与其他节点重复`);
      }
      seen.add(node.id);
      if (!node.label || node.label.length > 6) {
        push('warn', `game.learningPath.nodes.${index}.label`, `第 ${index + 1} 个路径节点的标签需为 1–6 个字`);
      }
      if (!pageIds.has(node.pageId)) {
        push('error', `game.learningPath.nodes.${index}.pageId`, `路径节点「${node.label || index + 1}」关联的页面不存在`);
      }
    });
  }
  // 反馈上限：粒子 ≤200、飘字 ≤12
  if (game.feedback.particles.maxActive > 200) {
    push('warn', 'game.feedback.particles.maxActive', `活跃粒子上限 ${game.feedback.particles.maxActive} 超过 200，运行时会被钳制到 200`);
  }
  if (game.feedback.floatText.maxActive > 12) {
    push('warn', 'game.feedback.floatText.maxActive', `飘字上限 ${game.feedback.floatText.maxActive} 超过 12，运行时会被钳制到 12`);
  }
  // 开场目标卡：要点不超过 3 条
  const goalCard = game.hud.goalCard;
  if (goalCard.enabled && (goalCard.points?.length ?? 0) > 3) {
    push('warn', 'game.hud.goalCard.points', `开场目标卡要点有 ${goalCard.points.length} 条，超过 3 条，建议精简到 3 条以内`);
  }
  return issues;
}
