/**
 * 反馈配方表：把「答对 / 答错 / 连击 / 升级 / 徽章」等游戏事件映射为
 * 粒子、飘字、弹性、屏震、闪色、音效、HUD 与读屏播报的统一参数。
 * 纯数据 + 纯函数，运行时 FeedbackDirector 按此执行，设置面板按此做预览。
 */

import type { FeedbackIntensity, SfxCueId } from './types';

export type { FeedbackIntensity } from './types';

export type FeedbackEventType =
  | 'correct'
  | 'wrong'
  | 'hint'
  | 'reveal'
  | 'combo'
  | 'levelUp'
  | 'star'
  | 'badge'
  | 'pathComplete'
  | 'complete'
  | 'buttonPress'
  | 'pageEnter'
  | 'chapter'
  | 'timerTick'
  | 'timerEnd'
  | 'guide'
  | 'resultsOpen'
  | 'skip';

export interface FeedbackRecipe {
  event: FeedbackEventType;
  intensity: FeedbackIntensity;
  visual: {
    particles?: { kind: 'spark' | 'confetti' | 'ring'; count: number; spreadDeg: number; durationMs: number };
    floatText?: { risePx: number; durationMs: number; icon: 'check' | 'cross' | 'xp' | 'none' };
    elastic?: { scale: number; durationMs: number };
    shake?: { trauma: number; maxOffsetPx: number };
    flash?: { color: string; durationMs: number };
  };
  sound: { cue: SfxCueId | null; delayMs: number };
  hud: { xp?: boolean; combo?: boolean; progress?: boolean; toast?: 'combo' | 'levelUp' | 'badge' | 'path' | null };
  a11y: { announce: 'none' | 'milestone' | 'result'; throttleMs: number };
  calm: { particles: number; floatText: 'none' | 'static'; shake: 0 | number; elastic: 0 | number };
}

const INTENSITY_ORDER: FeedbackIntensity[] = ['light', 'medium', 'heavy'];
const PART_KINDS: ('spark' | 'confetti' | 'ring')[] = ['spark', 'confetti', 'ring'];
const FLOAT_ICONS: ('check' | 'cross' | 'xp' | 'none')[] = ['check', 'cross', 'xp', 'none'];
const ANNOUNCE_MODES: ('none' | 'milestone' | 'result')[] = ['none', 'milestone', 'result'];
const HUD_VARIANTS: FeedbackRecipe['hud'][] = [
  { xp: true, combo: true, progress: true, toast: null },
  { progress: true, combo: false, toast: null },
  { toast: null },
  { xp: true, combo: true, progress: true, toast: 'combo' },
  { xp: true, combo: true, progress: true, toast: 'levelUp' },
  { toast: 'badge' },
  { progress: true, toast: 'path' },
  { progress: true, toast: null },
];
type RecipeVisualRow = [
  [number, number, number] | 0,
  [number, number, number] | 0,
  [number, number] | 0,
  [number, number] | 0,
  [string, number] | 0,
];
type RecipeRow = [FeedbackEventType, number, RecipeVisualRow, SfxCueId | null, number, number, number];

/** 把紧凑元组还原为完整反馈配方（视觉子项按需挂载，默认节流与校准档位在此补齐） */
function decodeRecipe(row: RecipeRow): FeedbackRecipe {
  const [event, intensity, visualRow, cue, hud, announce, calm] = row;
  const visual: FeedbackRecipe['visual'] = {};
  const p = visualRow[0];
  if (p) visual.particles = { kind: PART_KINDS[p[0]], count: p[1], spreadDeg: 360, durationMs: p[2] };
  const f = visualRow[1];
  if (f) visual.floatText = { risePx: f[0], durationMs: f[1], icon: FLOAT_ICONS[f[2]] };
  const e = visualRow[2];
  if (e) visual.elastic = { scale: e[0], durationMs: e[1] };
  const s = visualRow[3];
  if (s) visual.shake = { trauma: s[0], maxOffsetPx: s[1] };
  const fl = visualRow[4];
  if (fl) visual.flash = { color: fl[0], durationMs: fl[1] };
  return {
    event,
    intensity: INTENSITY_ORDER[intensity],
    visual,
    sound: { cue, delayMs: 0 },
    hud: { ...HUD_VARIANTS[hud] },
    a11y: { announce: ANNOUNCE_MODES[announce], throttleMs: 400 },
    calm: { particles: 0, floatText: calm ? 'static' : 'none', shake: 0, elastic: 0 },
  };
}

export const FEEDBACK_RECIPES: Record<FeedbackEventType, FeedbackRecipe> = Object.fromEntries(
  (
    [
  ["correct", 1, [[0,16,600],[44,600,2],[1.14,210],[0.35,10],["#1F9D6B",100]], "correct", 0, 2, 1],
  ["wrong", 0, [0,[36,600,1],[0.94,180],0,["#E05252",120]], "wrong", 1, 2, 1],
  ["hint", 0, [0,0,0,0,0], "hint", 2, 2, 0],
  ["reveal", 1, [[2,10,600],0,0,0,0], "reveal", 7, 2, 0],
  ["combo", 1, [[0,16,600],[52,720,3],[1.14,210],[0.35,10],0], "combo3", 3, 1, 1],
  ["levelUp", 2, [[1,32,720],[60,900,3],[1.18,250],[0.5,18],0], "levelUp", 4, 1, 1],
  ["star", 1, [[0,16,600],0,[1.14,210],0,0], "star", 2, 0, 0],
  ["badge", 2, [[0,32,720],[60,900,3],[1.18,250],[0.5,18],0], "badge", 5, 1, 1],
  ["pathComplete", 1, [[0,16,600],[52,720,3],[1.14,210],0,0], "unlock", 6, 1, 1],
  ["complete", 2, [[1,48,1000],0,0,0,0], "complete", 2, 1, 0],
  ["buttonPress", 0, [0,0,[1.05,120],0,0], "click", 2, 0, 0],
  ["pageEnter", 0, [0,0,0,0,0], "transition", 2, 0, 0],
  ["chapter", 1, [0,0,0,0,0], "chapter", 2, 1, 0],
  ["timerTick", 0, [0,0,0,0,0], "timerTick", 2, 0, 0],
  ["timerEnd", 1, [0,0,0,0,0], "timerEnd", 2, 2, 0],
  ["guide", 0, [0,0,[1.06,140],0,0], "guide", 2, 2, 0],
  ["resultsOpen", 2, [[1,48,1000],0,0,0,0], "resultsOpen", 2, 2, 0],
  ["skip", 0, [0,0,0,0,0], "skip", 2, 0, 0],
    ] as RecipeRow[]
  ).map((row) => [row[0], decodeRecipe(row)]),
) as Record<FeedbackEventType, FeedbackRecipe>;


/** 复制配方，避免调用方修改共享常量 */
function cloneRecipe(recipe: FeedbackRecipe): FeedbackRecipe {
  const visual: FeedbackRecipe['visual'] = {};
  if (recipe.visual.particles) visual.particles = { ...recipe.visual.particles };
  if (recipe.visual.floatText) visual.floatText = { ...recipe.visual.floatText };
  if (recipe.visual.elastic) visual.elastic = { ...recipe.visual.elastic };
  if (recipe.visual.shake) visual.shake = { ...recipe.visual.shake };
  if (recipe.visual.flash) visual.flash = { ...recipe.visual.flash };
  return {
    event: recipe.event,
    intensity: recipe.intensity,
    visual,
    sound: { ...recipe.sound },
    hud: { ...recipe.hud },
    a11y: { ...recipe.a11y },
    calm: { ...recipe.calm },
  };
}


/** 整体升档 / 降档：轻档上限 8 粒子并去掉屏震，重档至少 32 粒子 */
function shiftRecipeIntensity(recipe: FeedbackRecipe, target: FeedbackIntensity): void {
  recipe.intensity = target;
  const p = recipe.visual.particles;
  if (p) {
    if (target === 'light') p.count = Math.min(p.count, 8);
    else if (target === 'medium') p.count = Math.max(6, Math.min(p.count, 16));
    else p.count = Math.max(p.count, 32);
  }
  if (target === 'light') {
    delete recipe.visual.shake;
    if (recipe.visual.elastic) {
      recipe.visual.elastic.scale = 1 + (recipe.visual.elastic.scale - 1) * 0.6;
    }
  }
  if (target === 'heavy' && recipe.visual.shake) {
    recipe.visual.shake.trauma = Math.max(recipe.visual.shake.trauma, 0.5);
  }
}

/**
 * 按事件与设置解析配方：应用 intensity 降档/升档、classroom.projectionMode（粒子 ×0.6、禁用屏震）；
 * feedback.enabled = false 时返回 null（不产生视觉反馈，仍由上层决定是否播放音效与更新 HUD）。
 */
export function resolveFeedbackRecipe(
  event: FeedbackEventType,
  opts: { intensity: 'auto' | 'light' | 'heavy'; projectionMode: boolean; enabled: boolean },
): FeedbackRecipe | null {
  if (!opts.enabled) return null;
  const base = FEEDBACK_RECIPES[event];
  if (!base) return null;
  const recipe = cloneRecipe(base);
  const baseIndex = INTENSITY_ORDER.indexOf(base.intensity);
  if (opts.intensity === 'light') {
    shiftRecipeIntensity(recipe, INTENSITY_ORDER[Math.max(0, baseIndex - 1)]);
  } else if (opts.intensity === 'heavy') {
    shiftRecipeIntensity(recipe, INTENSITY_ORDER[Math.min(INTENSITY_ORDER.length - 1, baseIndex + 1)]);
  }
  if (opts.projectionMode) {
    if (recipe.visual.particles) {
      recipe.visual.particles.count = Math.max(1, Math.round(recipe.visual.particles.count * 0.6));
    }
    delete recipe.visual.shake;
  }
  return recipe;
}

/** 连击事件按阈值选择具体 cue：3 → combo3，6 → combo6，9 → combo9 */
export function comboFeedbackCue(combo: number): { cue: SfxCueId; event: FeedbackEventType } {
  if (combo >= 9) return { cue: 'combo9', event: 'combo' };
  if (combo >= 6) return { cue: 'combo6', event: 'combo' };
  return { cue: 'combo3', event: 'combo' };
}

/** 连击档位差异：3 / 6 / 9 连击对应更强的粒子数、弹性、飘字与震屏（仅放大视觉，不改音效） */
export function comboRecipeFor(combo: number, opts: { intensity: 'auto' | 'light' | 'heavy'; projectionMode: boolean; enabled: boolean }): FeedbackRecipe | null {
  const recipe = resolveFeedbackRecipe('combo', opts);
  if (!recipe) return null;
  const tier = combo >= 9 ? 9 : combo >= 6 ? 6 : 3;
  if (tier === 6) {
    if (recipe.visual.particles) recipe.visual.particles.count = Math.round(recipe.visual.particles.count * 1.5);
    if (recipe.visual.shake) {
      recipe.visual.shake.trauma = 0.5;
      recipe.visual.shake.maxOffsetPx = 14;
    }
    recipe.sound.cue = 'combo6';
  } else if (tier === 9) {
    if (recipe.visual.particles) recipe.visual.particles.count = Math.round(recipe.visual.particles.count * 2);
    if (recipe.visual.shake) {
      recipe.visual.shake.trauma = 0.5;
      recipe.visual.shake.maxOffsetPx = 18;
    }
    if (recipe.visual.floatText) {
      recipe.visual.floatText.risePx = 60;
      recipe.visual.floatText.durationMs = 900;
    }
    if (recipe.visual.elastic) {
      recipe.visual.elastic.scale = 1.18;
      recipe.visual.elastic.durationMs = 250;
    }
    recipe.sound.cue = 'combo9';
  }
  return recipe;
}
