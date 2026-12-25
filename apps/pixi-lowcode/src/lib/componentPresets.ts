/**
 * 内置示例组件：给「我的组件」面板提供可直接插入的常用版式组合（指标卡、图文卡、章节标题条、流程条、金句卡）。
 * 每个示例都带有入场动画或可点击交互，插入时复用我的组件的实例化逻辑，自动生成新 ID 与坐标。
 */

import { createId } from '@/shared/ids';
import { SERIF_FONT } from '@/shared/palette';
import type { SceneNode, TextStyleProps } from '@/shared/types';
import { animate, btn, icon, shape, t } from '@/templates/helpers';
import type { SavedComponent } from './componentSnippets';

/** 内置示例组件：在已保存组件结构基础上附带一句用途说明 */
export interface BuiltinComponentPreset extends SavedComponent {
  description: string;
}

/** 固定的创建时间，保持示例组件展示与比较稳定 */
const PRESET_CREATED_AT = '2026-01-01T00:00:00.000Z';

/** 常用卡片投影 */
const cardShadow = { enabled: true, color: '#14532D', blur: 24, offsetX: 0, offsetY: 10, opacity: 0.1 };

/** 常见正文样式，减少每个示例的文字样式重复 */
function textStyle(fontSize: number, color: string, extra: Partial<TextStyleProps> = {}): Partial<TextStyleProps> {
  return { fontSize, fontWeight: 500, color, lineHeight: 1.5, ...extra };
}

/** 数据指标卡：白色圆角卡片 + 左侧强调条 + 滚动数字 + 环比标签 */
function buildKpiCard(): BuiltinComponentPreset {
  const card = shape('roundRect', {
    name: '指标卡底块', x: 0, y: 0, width: 380, height: 180, radius: 24,
    fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
    stroke: { color: '#DCE7E4', width: 1.5, opacity: 1 },
    shadow: cardShadow,
  });
  const accent = shape('roundRect', {
    name: '指标强调条', x: 0, y: 30, width: 8, height: 120, radius: 4,
    fill: { type: 'linear', color: '#1D5C54', color2: '#3FA391', angle: 180, opacity: 1 },
  });
  const label = t({ name: '指标名称', x: 34, y: 24, width: 260, height: 36, text: '本月活跃用户', style: textStyle(20, '#5B6B67') });
  const value = t({
    name: '指标数值', x: 32, y: 60, width: 300, height: 76, text: '128,400',
    style: textStyle(52, '#16211F', { fontWeight: 800, lineHeight: 1.15 }),
    counter: { from: 0, to: 128400, decimals: 0, separator: true, prefix: '', suffix: '' },
  });
  const trend = icon({ name: '增长图表图标', icon: 'chartLine', x: 316, y: 26, width: 36, height: 36, color: '#1D5C54', strokeWidth: 1.8 });
  const badge = shape('roundRect', {
    name: '环比标签底块', x: 34, y: 138, width: 136, height: 30, radius: 15,
    fill: { type: 'solid', color: '#E8F5EF', color2: '#E8F5EF', angle: 0, opacity: 1 },
  });
  const badgeText = t({ name: '环比数值', x: 34, y: 138, width: 136, height: 30, text: '+12.8% 环比', style: textStyle(16, '#1D5C54', { fontWeight: 600, align: 'center', valign: 'middle' }) });

  animate(card, 'riseIn', { existingEnterCount: 0, startMode: 'delay', delay: 0, duration: 480 });
  animate(accent, 'wipeIn', { duration: 420 });
  animate(label, 'fadeIn', { duration: 380 });
  animate(value, 'counterUp', { duration: 900 });
  animate(trend, 'zoomIn', { duration: 420 });
  animate(badge, 'fadeIn', { duration: 360 });
  animate(badgeText, 'fadeIn', { duration: 360 });

  return {
    id: 'builtin-kpi-card',
    name: '数据指标卡',
    description: '带环比标签与数字滚动动画的指标卡',
    createdAt: PRESET_CREATED_AT,
    width: 380,
    height: 180,
    nodes: [card, accent, trend, label, value, badge, badgeText],
  };
}

/** 图文信息卡：图标 + 标签 + 标题 + 正文，点击按钮可展开/收起补充说明 */
function buildInfoCard(): BuiltinComponentPreset {
  const card = shape('roundRect', {
    name: '信息卡底块', x: 0, y: 0, width: 440, height: 280, radius: 26,
    fill: { type: 'linear', color: '#FFFFFF', color2: '#F3F9F7', angle: 140, opacity: 1 },
    stroke: { color: '#E1EAE7', width: 1.5, opacity: 1 },
    shadow: cardShadow,
  });
  const iconBg = shape('roundRect', {
    name: '图标底块', x: 28, y: 28, width: 64, height: 64, radius: 18,
    fill: { type: 'solid', color: '#FDF3D9', color2: '#FDF3D9', angle: 0, opacity: 1 },
  });
  const bulb = icon({ name: '洞察图标', icon: 'lightbulb', x: 44, y: 44, width: 32, height: 32, color: '#B7791F', strokeWidth: 1.8 });
  const tag = t({ name: '卡片标签', x: 110, y: 30, width: 260, height: 26, text: 'INSIGHT 01', style: textStyle(16, '#B7791F', { fontWeight: 700, letterSpacing: 2 }) });
  const title = t({ name: '卡片标题', x: 110, y: 58, width: 300, height: 44, text: '关键洞察', style: textStyle(28, '#16211F', { fontWeight: 700 }) });
  const body = t({
    name: '卡片正文', x: 28, y: 112, width: 384, height: 84,
    text: '在这里写两句核心说明，\n帮助观众快速理解卡片重点。',
    style: textStyle(21, '#4A5A56', { lineHeight: 1.7 }),
  });
  const note = t({
    name: '补充说明（默认隐藏）', x: 196, y: 202, width: 220, height: 58,
    text: '补充说明：点击左侧按钮可显示或隐藏这段提示，可在属性面板中编辑文字。',
    style: textStyle(17, '#5B6B67', { lineHeight: 1.5 }),
  });
  note.visible = false;
  const toggleBtn = btn({
    name: '展开说明按钮', x: 28, y: 210, width: 148, height: 46, label: '展开说明', icon: 'chevronDown', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: '#1D5C54', hoverBackground: '#26786D', textColor: '#FFFFFF', fontSize: 18, fontWeight: 600, radius: 23, borderColor: '#1D5C54', paddingX: 18 },
  });
  toggleBtn.interactions.push({
    id: createId('i'),
    event: 'click',
    actions: [{ id: createId('ac'), type: 'toggle', nodeId: note.id, effect: 'fade' }],
    condition: null,
    enabled: true,
  });

  animate(card, 'riseIn', { existingEnterCount: 0, startMode: 'delay', delay: 0, duration: 480 });
  animate(iconBg, 'zoomIn', { duration: 420 });
  animate(bulb, 'zoomIn', { duration: 420 });
  animate(tag, 'fadeIn', { duration: 360 });
  animate(title, 'riseIn', { duration: 420 });
  animate(body, 'fadeIn', { duration: 420 });
  animate(toggleBtn, 'zoomIn', { duration: 380 });

  return {
    id: 'builtin-info-card',
    name: '图文信息卡',
    description: '含图标、标题、正文与可展开说明的互动卡片',
    createdAt: PRESET_CREATED_AT,
    width: 440,
    height: 280,
    nodes: [card, iconBg, bulb, tag, title, body, note, toggleBtn],
  };
}

/** 章节标题条：编号标签 + 主标题 + 副标题 + 装饰线 */
function buildSectionHeader(): BuiltinComponentPreset {
  const bar = shape('roundRect', {
    name: '标题装饰条', x: 0, y: 36, width: 10, height: 74, radius: 5,
    fill: { type: 'solid', color: '#F4B740', color2: '#F4B740', angle: 0, opacity: 1 },
  });
  const kicker = t({ name: '章节编号', x: 30, y: 18, width: 420, height: 32, text: 'PART 02 · 核心方案', style: textStyle(18, '#B7791F', { fontWeight: 700, letterSpacing: 3 }) });
  const title = t({ name: '章节标题', x: 28, y: 48, width: 720, height: 72, text: '章节标题写在这里', style: textStyle(50, '#16211F', { fontWeight: 800, lineHeight: 1.2 }) });
  const subtitle = t({ name: '章节副标题', x: 30, y: 120, width: 700, height: 30, text: '用一句话说明本章节的重点与价值', style: textStyle(20, '#5B6B67') });
  const decoLine = shape('roundRect', {
    name: '标题装饰线', x: 700, y: 42, width: 96, height: 4, radius: 2,
    fill: { type: 'solid', color: '#1D5C54', color2: '#1D5C54', angle: 0, opacity: 0.28 },
  });
  const star = icon({ name: '星形装饰图标', icon: 'star', x: 812, y: 22, width: 40, height: 40, color: '#F4B740', strokeWidth: 1.6 });

  animate(bar, 'wipeIn', { existingEnterCount: 0, startMode: 'delay', delay: 0, duration: 420 });
  animate(kicker, 'fadeIn', { duration: 380 });
  animate(title, 'riseIn', { duration: 460 });
  animate(subtitle, 'fadeIn', { duration: 420 });
  animate(decoLine, 'wipeIn', { duration: 420 });
  animate(star, 'zoomIn', { duration: 420 });

  return {
    id: 'builtin-section-header',
    name: '章节标题条',
    description: '带编号、主副标题与装饰线的章节页眉',
    createdAt: PRESET_CREATED_AT,
    width: 860,
    height: 150,
    nodes: [bar, decoLine, star, kicker, title, subtitle],
  };
}

/** 四步流程条：横向四张步骤卡片与连接箭头 */
function buildStepsStrip(): BuiltinComponentPreset {
  const steps = [
    { title: '明确问题', desc: '梳理现状与目标', color: '#1D5C54', bg: '#EAF2EF' },
    { title: '设计方案', desc: '比较路径与资源', color: '#B7791F', bg: '#FDF3D9' },
    { title: '执行验证', desc: '小步试点与反馈', color: '#C2452D', bg: '#FFF1EA' },
    { title: '复盘推广', desc: '沉淀方法再放大', color: '#3A4C8C', bg: '#EEF1FB' },
  ];
  const nodes: SceneNode[] = [];
  steps.forEach((step, index) => {
    const x = index * 280;
    const card = shape('roundRect', {
      name: `流程卡片 ${index + 1}`, x, y: 10, width: 240, height: 140, radius: 22,
      fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
      stroke: { color: '#E1EAE7', width: 1.5, opacity: 1 },
      shadow: cardShadow,
    });
    const badge = shape('roundRect', {
      name: `步骤编号底块 ${index + 1}`, x: x + 18, y: 34, width: 44, height: 44, radius: 12,
      fill: { type: 'solid', color: step.bg, color2: step.bg, angle: 0, opacity: 1 },
    });
    const no = t({ name: `步骤编号 ${index + 1}`, x: x + 18, y: 34, width: 44, height: 44, text: `0${index + 1}`, style: textStyle(20, step.color, { fontWeight: 800, align: 'center', valign: 'middle' }) });
    const title = t({ name: `步骤标题 ${index + 1}`, x: x + 76, y: 34, width: 150, height: 44, text: step.title, style: textStyle(24, '#16211F', { fontWeight: 700, valign: 'middle' }) });
    const desc = t({ name: `步骤说明 ${index + 1}`, x: x + 20, y: 94, width: 200, height: 40, text: step.desc, style: textStyle(18, '#5B6B67') });
    nodes.push(card, badge, no, title, desc);
    if (index < steps.length - 1) {
      nodes.push(icon({ name: `步骤箭头 ${index + 1}`, icon: 'arrowRight', x: x + 246, y: 66, width: 28, height: 28, color: '#9FB3AE', strokeWidth: 2 }));
    }
    animate(card, 'slideInLeft', { duration: 460 });
    animate(badge, 'zoomIn', { duration: 360 });
    animate(no, 'fadeIn', { duration: 300 });
    animate(title, 'fadeIn', { duration: 360 });
    animate(desc, 'fadeIn', { duration: 380 });
  });
  // 第一个动画片段使用延迟起始，避免依赖其他片段
  const firstClips = nodes[0].animations;
  if (firstClips.length > 0) {
    firstClips[0].startMode = 'delay';
    firstClips[0].delay = 0;
  }
  return {
    id: 'builtin-steps-strip',
    name: '四步流程条',
    description: '横向四步流程卡片，含编号、标题与说明',
    createdAt: PRESET_CREATED_AT,
    width: 1080,
    height: 150,
    nodes,
  };
}

/** 金句引用卡：深绿渐变卡片 + 装饰引号 + 金句 + 署名 */
function buildQuoteCard(): BuiltinComponentPreset {
  const card = shape('roundRect', {
    name: '金句卡底块', x: 0, y: 0, width: 760, height: 220, radius: 28,
    fill: { type: 'linear', color: '#143C36', color2: '#286E63', angle: 140, opacity: 1 },
    stroke: { color: '#3FA391', width: 1.5, opacity: 0.45 },
    shadow: { enabled: true, color: '#0F352F', blur: 26, offsetX: 0, offsetY: 12, opacity: 0.18 },
  });
  const mark = t({
    name: '引号装饰', x: 30, y: 4, width: 130, height: 110, text: '“',
    style: { ...textStyle(96, '#F4B740', { fontWeight: 800, fontFamily: SERIF_FONT, align: 'center', valign: 'middle' }), lineHeight: 1 },
    opacity: 0.5,
  });
  const quote = t({
    name: '金句正文', x: 108, y: 42, width: 600, height: 96,
    text: '把复杂的内容讲简单，\n把重要的观点讲动人。',
    style: textStyle(34, '#F7FAF8', { fontWeight: 700, lineHeight: 1.45, fontFamily: SERIF_FONT }),
  });
  const divider = shape('roundRect', {
    name: '署名分隔线', x: 112, y: 154, width: 64, height: 4, radius: 2,
    fill: { type: 'solid', color: '#F4B740', color2: '#F4B740', angle: 0, opacity: 1 },
  });
  const author = t({ name: '引用作者', x: 112, y: 168, width: 480, height: 34, text: '—— 引用作者 / 职位', style: textStyle(20, '#C9E4DC', { fontWeight: 600 }) });
  const sparkle = icon({ name: '星形装饰图标', icon: 'star', x: 680, y: 148, width: 40, height: 40, color: '#F4B740', strokeWidth: 1.6, opacity: 0.8 });

  animate(card, 'riseIn', { existingEnterCount: 0, startMode: 'delay', delay: 0, duration: 480 });
  animate(mark, 'fadeIn', { duration: 420 });
  animate(quote, 'riseIn', { duration: 460 });
  animate(divider, 'wipeIn', { duration: 380 });
  animate(author, 'fadeIn', { duration: 380 });
  animate(sparkle, 'zoomIn', { duration: 420 });

  return {
    id: 'builtin-quote-card',
    name: '金句引用卡',
    description: '深绿渐变金句卡，含装饰引号与署名',
    createdAt: PRESET_CREATED_AT,
    width: 760,
    height: 220,
    nodes: [card, mark, quote, divider, author, sparkle],
  };
}

/** 获取全部内置示例组件（每次返回新节点对象，避免插入后与面板展示数据共享引用） */
export function getBuiltinComponentPresets(): BuiltinComponentPreset[] {
  return [buildKpiCard(), buildInfoCard(), buildSectionHeader(), buildStepsStrip(), buildQuoteCard()];
}

/** 按 ID 查找内置示例组件 */
export function findBuiltinComponentPreset(id: string): BuiltinComponentPreset | undefined {
  return getBuiltinComponentPresets().find((item) => item.id === id);
}
