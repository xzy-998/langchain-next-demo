/**
 * 项目、页面与各类节点的默认数据工厂。
 * 新建节点、空白项目以及导入文件时的字段补全都以这里的默认值为准。
 */

import { createId } from './ids';
import {
  CHART_PALETTE,
  DEFAULT_FONT,
  SERIF_FONT,
} from './palette';
import type {
  BaseNode,
  ChartNode,
  CodeBlockNode,
  DrawBoardNode,
  EffectNode,
  ExportOptions,
  FillBlankNode,
  FlipCardNode,
  GameSettings,
  GameShellNode,
  GroupNode,
  GuideCharacter,
  HotspotNode,
  IconNode,
  ImageNode,
  MatchingNode,
  NodeType,
  Page,
  PageBackground,
  PageTransition,
  Project,
  ProgressNode,
  QuizBehavior,
  QuizChoiceNode,
  SceneNode,
  ShapeKind,
  ShapeNode,
  SliderNode,
  SortableNode,
  StepperNode,
  TableNode,
  TabsNode,
  TextNode,
  TimerNode,
  ButtonNode,
} from './types';

/** 节点类型对应的中文默认名称 */
export const NODE_TYPE_LABELS: Record<NodeType, string> = {
  text: '文本',
  shape: '形状',
  image: '图片',
  icon: '图标',
  button: '按钮',
  chart: '数据图表',
  table: '数据表格',
  progress: '进度条',
  hotspot: '热点',
  flipCard: '翻转卡片',
  quizChoice: '选择题',
  tabs: '标签页',
  timer: '计时器',
  effect: '粒子特效',
  group: '分组',
  stepper: '步骤条',
  slider: '滑块',
  codeBlock: '代码块',
  fillBlank: '填空题',
  sortable: '拖拽排序',
  matching: '连线配对',
  drawBoard: '学生画板',
  gameShell: '游戏壳',
};

export const CANVAS_PRESETS: { id: string; label: string; width: number; height: number; hint: string }[] = [
  { id: 'hd', label: '16:9 演示', width: 1920, height: 1080, hint: '投影、网页分享' },
  { id: 'lite', label: '16:9 轻量', width: 1280, height: 720, hint: '在线嵌入、快速预览' },
  { id: 'classic', label: '4:3 课件', width: 1024, height: 768, hint: '教室投影、老式投影仪' },
  { id: 'portrait', label: '9:16 竖屏', width: 1080, height: 1920, hint: '手机端浏览、竖屏展板' },
];

export const DEFAULT_CANVAS = { width: 1920, height: 1080 };

export const DEFAULT_PAGE_BACKGROUND: PageBackground = {
  type: 'solid',
  color: '#F7F8F5',
  color2: '#E8F0EC',
  angle: 135,
  imageAssetId: '',
  imageFit: 'cover',
  overlayColor: '#0E1B1C',
  overlayOpacity: 0,
};

export const DEFAULT_TRANSITION: PageTransition = {
  type: 'fade',
  duration: 420,
  easing: 'easeInOutCubic',
};

/** 四类判题节点的默认行为配置：3 次尝试、无提示、答错自动提示、揭示答案、权重 1、计分、必答、可重试 */
export const DEFAULT_QUIZ_BEHAVIOR: QuizBehavior = {
  attempts: 3,
  hints: [],
  autoHintAfterWrong: true,
  revealAnswer: true,
  scoreWeight: 1,
  scored: true,
  timeLimitSec: 0,
  required: true,
  allowRetry: true,
};

/** 默认引导角色「小帧」：指南针表情、左侧、96 设计像素、琥珀强调色 */
export const DEFAULT_GUIDE_CHARACTER: GuideCharacter = {
  id: 'default',
  name: '小帧',
  title: '',
  avatarKind: 'emoji',
  avatar: '🧭',
  accent: '#F4B740',
  position: 'left',
  size: 96,
  expression: 'neutral',
};

/** 创建一份全新的游戏化默认设置（每次调用返回独立对象，避免共享引用被修改） */
export function createDefaultGameSettings(): GameSettings {
  return {
    enabled: false,
    version: 1,
    scoring: {
      basePoints: 100,
      attemptScores: [100, 70, 40, 0],
      hintPenalty: 0,
      maxAttempts: 3,
      defaultWeight: 1,
      defaultRequired: true,
      scoreMode: 'accuracy',
    },
    combo: {
      enabled: true,
      tiers: [
        { threshold: 3, multiplier: 1.5 },
        { threshold: 6, multiplier: 2 },
        { threshold: 9, multiplier: 3 },
      ],
      resetOnWrong: true,
      carryAcrossPages: true,
      xpMilestones: [
        { threshold: 3, xp: 8 },
        { threshold: 6, xp: 14 },
        { threshold: 9, xp: 20 },
      ],
      xpCapRatio: 0.2,
    },
    xp: {
      thresholds: [0, 60, 150, 280, 450, 660],
      targetRatio: 1.15,
      attemptFactors: [1, 0.7, 0.4, 0],
      perQuestionMin: 25,
      perQuestionMax: 200,
      completionBonus: 0,
      zeroAfterCompleted: true,
      roll: { baseSec: 0.35, perDecadeSec: 0.22, capSec: 1.8 },
    },
    stars: {
      enabled: true,
      requireAllRequired: true,
      twoStarAccuracy: 0.7,
      threeStarAccuracy: 0.85,
      threeStarNoHint: true,
    },
    badges: {
      enabled: true,
      items: [],
      toastMs: 2200,
      maxPerSession: 10,
    },
    hud: {
      enabled: true,
      position: 'top-left',
      showXp: true,
      showLevel: true,
      showScore: false,
      showCombo: true,
      showProgress: true,
      comboDisplay: 'chip',
      scale: 1,
      hideOnCover: true,
      hidePages: [],
      goalCard: {
        enabled: false,
        title: '',
        points: [],
        minutes: 0,
        rewardPreview: '',
      },
    },
    learningPath: {
      enabled: true,
      nodes: [],
      groupBy: 'chapter',
      showLabels: false,
    },
    results: {
      enabled: true,
      trigger: 'end',
      delayMs: 600,
      acts: [
        { id: 'report', enabled: true, durationMs: 2200 },
        { id: 'stars', enabled: true, durationMs: 1400 },
        { id: 'xp', enabled: true, durationMs: 1500 },
        { id: 'cta', enabled: true, durationMs: 900 },
      ],
      skippable: true,
      fullscreenCelebration: true,
      showScore: true,
      showAccuracy: true,
      showCombo: true,
      showTime: true,
      showWrongList: true,
      showBadges: true,
      autoOpenOnce: true,
      ctaText: '再挑战一次',
      ctaAction: 'restart',
      scrimAlpha: 0.82,
      reopenShortcut: 'r',
    },
    guide: {
      enabled: false,
      defaultCharacter: { ...DEFAULT_GUIDE_CHARACTER },
      characters: [],
      bubble: {
        background: '#FFFFFF',
        color: '#16211F',
        border: '#DCE6E3',
        radius: 18,
        maxWidth: 420,
        fontSize: 20,
      },
      typingSpeed: 28,
      skippable: true,
      hideOnPages: [],
    },
    sound: {
      enabled: true,
      volume: 0.6,
      mutedByDefault: false,
      throttleMs: 40,
      maxVoices: 12,
      music: { enabled: false, volume: 0.12 },
      cues: {},
      unlockOnFirstGesture: true,
      persistPreference: true,
    },
    feedback: {
      enabled: true,
      intensity: 'auto',
      particles: { enabled: true, maxActive: 200, scale: 1 },
      floatText: { enabled: true, maxActive: 12 },
      elasticScale: true,
      screenShake: { enabled: false, maxOffsetPx: 12, decayPerSec: 1.2 },
      flash: true,
      firstFeedbackBudgetMs: 100,
      soundBudgetMs: 70,
      visualBudgetMs: 85,
      throttleMs: 100,
      showFloatingXp: true,
    },
    motion: {
      level: 'auto',
      respectSystem: true,
    },
    classroom: {
      leaderboard: 'off',
      teamMode: false,
      teams: [],
      anonymousCode: false,
      accuracyFirst: true,
      timerByType: { conceptSec: 30, calcSec: 60, advancedSec: 0 },
      hostControls: true,
      projectionMode: false,
    },
    theme: {
      preset: 'classroom',
      accent: '#1D5C54',
      accent2: '#F4B740',
      surface: '#FFFFFF',
      text: '#16211F',
      radius: 14,
      hudStyle: 'pill',
      motionIntensity: 1,
    },
    perf: {
      enabled: true,
      windowFrames: 60,
      sampleEveryFrames: 30,
      degradeSustainMs: 2000,
      recoverSustainMs: 5000,
      tierChangeCooldownMs: 2000,
      avgDegradeMs: 14,
      p95DegradeMs: 16,
      avgRecoverMs: 11,
      initialTierRules: {
        maxHardwareConcurrency: 4,
        maxDeviceMemoryGb: 4,
        lowEndTier: 2,
        perfLowTier: 2,
        perfHighTier: 0,
      },
      tier1ResolutionScale: 0.85,
      tier2ResolutionScale: 0.7,
      tier3ResolutionScale: 0.7,
      tier2ParticleFactor: 0.6,
      tier3ParticleFactor: 0.35,
      tier2FloatTextFactor: 0.75,
      tier3FloatTextFactor: 0.5,
      tier3MaxFps: 30,
      filtersDisabledFromTier: 3,
      projectionParticleFactor: 0.6,
    },
    runMode: 'classic',
    session: {
      persist: false,
      studentId: '',
      reviewQueueMax: 12,
      reviewWrongThreshold: 1,
      adaptive: false,
      adaptiveLow: 0.8,
      adaptiveHigh: 0.85,
    },
    challenge: {
      boardSize: 3,
      teams: ['红队', '蓝队'],
      bossHpPerHit: 10,
      rewardCardStreak: 3,
      rewardCards: ['翻倍卡', '加时卡', '护盾卡'],
    },
  };
}

/** 空白项目的默认导出选项 */
export const DEFAULT_EXPORT_OPTIONS: ExportOptions = {
  title: '未命名演示',
  showControls: true,
  enableKeyboard: true,
  showProgress: true,
  loopPages: false,
  includeNotes: false,
};

export const DEFAULT_TEXT_COLOR = '#16211F';
export const DEFAULT_ACCENT = '#1D5C54';
export const DEFAULT_GOLD = '#F4B740';
export const DEFAULT_CORAL = '#FF7A59';

export type NodeOfType<K extends NodeType> = Extract<SceneNode, { type: K }>;

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends readonly unknown[] ? T[K] : T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export type OverrideOf<K extends NodeType> = DeepPartial<Omit<NodeOfType<K>, 'type'>>;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 只合并顶层普通对象（如 style、options、shadow、filters），数组与标量直接覆盖 */
function mergeOneLevel<T extends Record<string, unknown>>(base: T, overrides?: Record<string, unknown>): T {
  if (!overrides) return base;
  const result: Record<string, unknown> = { ...base };
  for (const key of Object.keys(overrides)) {
    const next = overrides[key];
    if (next === undefined) continue;
    const current = result[key];
    if (isPlainObject(current) && isPlainObject(next)) {
      result[key] = { ...current, ...next };
    } else {
      result[key] = next;
    }
  }
  return result as T;
}

function baseDefaults(type: NodeType): BaseNode {
  return {
    id: createId('n'),
    type,
    name: NODE_TYPE_LABELS[type],
    x: 0,
    y: 0,
    width: 240,
    height: 140,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    skewX: 0,
    skewY: 0,
    opacity: 1,
    visible: true,
    locked: false,
    blendMode: 'normal',
    shadow: {
      enabled: false,
      color: '#0F172A',
      blur: 18,
      offsetX: 0,
      offsetY: 8,
      opacity: 0.2,
    },
    filters: {
      blur: 0,
      brightness: 1,
      saturation: 1,
      hue: 0,
    },
    animations: [],
    interactions: [],
  };
}

/** 各类型节点特有的默认属性 */
function typeDefaults(type: NodeType): Record<string, unknown> {
  switch (type) {
    case 'text':
      return {
        name: '文本',
        width: 480,
        height: 84,
        text: '双击编辑文字',
        style: {
          fontFamily: DEFAULT_FONT,
          fontSize: 40,
          fontWeight: 600,
          italic: false,
          color: DEFAULT_TEXT_COLOR,
          align: 'left',
          valign: 'top',
          lineHeight: 1.4,
          letterSpacing: 0,
          wrap: true,
          strokeColor: '#FFFFFF',
          strokeWidth: 0,
        },
        padding: 4,
        background: { type: 'none', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
        radius: 12,
        counter: null,
      } satisfies Partial<TextNode>;
    case 'shape':
      return {
        name: '矩形',
        width: 260,
        height: 170,
        shape: 'rect',
        fill: { type: 'solid', color: DEFAULT_ACCENT, color2: '#5FD3C4', angle: 135, opacity: 1 },
        stroke: { color: DEFAULT_TEXT_COLOR, width: 0, opacity: 1 },
        radius: 0,
        sides: 6,
        innerRadius: 0.45,
        arrowStart: false,
        arrowEnd: false,
      } satisfies Partial<ShapeNode>;
    case 'image':
      return {
        name: '图片',
        width: 440,
        height: 300,
        assetId: '',
        fit: 'cover',
        radius: 20,
        border: { color: '#FFFFFF', width: 0, opacity: 1 },
        alt: '',
      } satisfies Partial<ImageNode>;
    case 'icon':
      return {
        name: '图标',
        width: 96,
        height: 96,
        icon: 'sparkles',
        color: DEFAULT_ACCENT,
        strokeWidth: 2,
        background: { type: 'none', color: DEFAULT_ACCENT, color2: '#5FD3C4', angle: 135, opacity: 1 },
        radius: 24,
      } satisfies Partial<IconNode>;
    case 'button':
      return {
        name: '按钮',
        width: 200,
        height: 60,
        label: '按钮文字',
        icon: '',
        iconPosition: 'left',
        style: {
          background: DEFAULT_ACCENT,
          hoverBackground: '#26786D',
          textColor: '#FFFFFF',
          fontSize: 22,
          fontWeight: 600,
          radius: 14,
          borderColor: DEFAULT_ACCENT,
          borderWidth: 0,
          paddingX: 22,
        },
        hoverEffect: 'lift',
      } satisfies Partial<ButtonNode>;
    case 'chart':
      return {
        name: '数据图表',
        width: 760,
        height: 440,
        chartType: 'bar',
        title: '数据图表',
        categories: ['一季度', '二季度', '三季度', '四季度'],
        series: [{ name: '系列一', values: [42, 58, 65, 86], color: '' }],
        options: {
          palette: [...CHART_PALETTE],
          showLegend: true,
          showValues: true,
          showGrid: true,
          showAxis: true,
          yMin: null,
          yMax: null,
          smooth: true,
          radarShape: 'polygon',
          pointRadius: 5,
          valuePrefix: '',
          valueSuffix: '',
          fontSize: 18,
          titleSize: 24,
          titleColor: DEFAULT_TEXT_COLOR,
          textColor: '#5B6B67',
          axisColor: '#CBD7D3',
          gridColor: '#E5EDEA',
          barRadius: 8,
          donutInner: 0.58,
          background: '',
          radius: 24,
          padding: 28,
          legendPosition: 'top',
        },
      } satisfies Partial<ChartNode>;
    case 'table':
      return {
        name: '数据表格',
        width: 780,
        height: 360,
        columns: ['指标', '年度目标', '实际完成', '达成情况'],
        rows: [
          ['新签客户', '120 家', '138 家', '115%'],
          ['续约率', '85%', '91%', '107%'],
          ['交付周期', '14 天', '9 天', '+36%'],
          ['客户满意度', '4.5 / 5', '4.8 / 5', '+7%'],
        ],
        columnWeights: [1.4, 1, 1, 0.9],
        style: {
          headerBg: DEFAULT_ACCENT,
          headerColor: '#FFFFFF',
          rowBg: '#FFFFFF',
          altRowBg: '#F3F7F5',
          borderColor: '#E2EAE7',
          borderWidth: 1,
          textColor: '#263532',
          fontSize: 18,
          headerFontSize: 18,
          paddingX: 18,
          rowHeight: 52,
          headerHeight: 54,
          radius: 16,
          align: 'left',
        },
      } satisfies Partial<TableNode>;
    case 'progress':
      return {
        name: '进度条',
        width: 480,
        height: 28,
        value: 72,
        orientation: 'horizontal',
        trackColor: '#E3EBE8',
        fillColor: DEFAULT_ACCENT,
        fillColor2: '#5FD3C4',
        radius: 14,
        showLabel: true,
        labelColor: DEFAULT_TEXT_COLOR,
        fontSize: 18,
        labelPosition: 'right',
      } satisfies Partial<ProgressNode>;
    case 'hotspot':
      return {
        name: '热点',
        width: 56,
        height: 56,
        label: '点击查看',
        tip: '在这里填写热点说明，点击热点即可弹出提示。',
        color: DEFAULT_CORAL,
        labelColor: DEFAULT_TEXT_COLOR,
        labelPosition: 'right',
        pulse: true,
        tipWidth: 280,
        mode: 'info',
        isTarget: true,
        variableName: '',
        foundTip: '',
        wrongTip: '',
        allFoundVariable: '',
      } satisfies Partial<HotspotNode>;
    case 'flipCard':
      return {
        name: '翻转卡片',
        width: 320,
        height: 220,
        front: {
          title: '核心概念',
          body: '点击卡片查看背面的解释内容',
          background: '#FFFFFF',
          color: DEFAULT_TEXT_COLOR,
          accent: DEFAULT_ACCENT,
        },
        back: {
          title: '解释说明',
          body: '在右侧属性面板中编辑卡片正面与背面的文字和配色',
          background: DEFAULT_ACCENT,
          color: '#FFFFFF',
          accent: DEFAULT_GOLD,
        },
        radius: 22,
        titleSize: 28,
        bodySize: 18,
        hint: '点击翻转',
      } satisfies Partial<FlipCardNode>;
    case 'quizChoice':
      return {
        name: '选择题',
        width: 780,
        height: 500,
        prefix: '随堂练习',
        question: '在这里输入题目，例如：下面哪一项是正确答案？',
        options: [
          { id: createId('opt'), text: '选项 A', correct: false },
          { id: createId('opt'), text: '选项 B', correct: true },
          { id: createId('opt'), text: '选项 C', correct: false },
          { id: createId('opt'), text: '选项 D', correct: false },
        ],
        multi: false,
        checkMode: 'instant',
        explanation: '在这里填写答案解析，说明正确选项的理由。',
        correctText: '回答正确！',
        wrongText: '再想一想，检查一下所选答案。',
        variableName: '',
        behavior: { ...DEFAULT_QUIZ_BEHAVIOR, hints: [] },
        style: {
          questionColor: DEFAULT_TEXT_COLOR,
          textColor: '#263532',
          cardBg: '#FFFFFF',
          cardBorder: '#DCE6E3',
          optionBg: '#F5F8F7',
          optionHoverBg: '#EAF2EF',
          accent: DEFAULT_ACCENT,
          correctColor: '#1F9D6B',
          wrongColor: '#E05252',
          fontSize: 20,
          questionSize: 26,
          radius: 14,
        },
      } satisfies Partial<QuizChoiceNode>;
    case 'tabs':
      return {
        name: '标签页',
        width: 820,
        height: 460,
        items: [
          {
            id: createId('tab'),
            label: '概览',
            title: '标签页标题',
            body: '在这里填写当前标签页的说明正文，点击上方标签可以切换不同内容。',
            icon: 'sparkles',
          },
          {
            id: createId('tab'),
            label: '能力',
            title: '第二页内容',
            body: '标签页适合展示并列的功能模块、方案对比或分步骤说明。',
            icon: 'target',
          },
          {
            id: createId('tab'),
            label: '总结',
            title: '总结',
            body: '在右侧属性面板里可以增删标签项并编辑各项的标题与正文。',
            icon: 'layers',
          },
        ],
        activeIndex: 0,
        layout: 'top',
        style: {
          accent: DEFAULT_ACCENT,
          cardBg: '#FFFFFF',
          cardBorder: '#E1EAE7',
          tabBg: '#EFF4F2',
          activeTabColor: DEFAULT_ACCENT,
          tabColor: '#5A6B67',
          titleColor: DEFAULT_TEXT_COLOR,
          bodyColor: '#4A5B57',
          tabRadius: 12,
          cardRadius: 20,
          fontSize: 20,
          titleSize: 26,
          tabSize: 19,
        },
      } satisfies Partial<TabsNode>;
    case 'timer':
      return {
        name: '计时器',
        width: 280,
        height: 140,
        mode: 'countdown',
        duration: 60,
        autoStart: false,
        showControls: true,
        finishedText: '时间到！',
        style: {
          color: DEFAULT_TEXT_COLOR,
          bg: '#FFFFFF',
          borderColor: '#DCE6E3',
          accent: DEFAULT_ACCENT,
          fontSize: 44,
          radius: 20,
        },
      } satisfies Partial<TimerNode>;
    case 'effect':
      return {
        name: '粒子特效',
        width: 640,
        height: 400,
        kind: 'confetti',
        colors: ['#F4B740', '#FF7A59', '#5FD3C4', '#2457F5', '#FFFFFF'],
        count: 70,
        speed: 1,
        size: 1,
        loop: false,
        autoPlay: true,
      } satisfies Partial<EffectNode>;
    case 'stepper':
      return {
        name: '步骤条',
        width: 1200,
        height: 200,
        orientation: 'horizontal',
        activeIndex: 1,
        clickable: true,
        variableName: '',
        steps: [
          { id: createId('step'), title: '需求分析', desc: '明确目标与受众，梳理核心内容', icon: 'target' },
          { id: createId('step'), title: '方案设计', desc: '规划页面结构与视觉风格', icon: 'layers' },
          { id: createId('step'), title: '内容制作', desc: '补充素材、图表与交互效果', icon: 'sparkles' },
          { id: createId('step'), title: '发布分享', desc: '导出独立页面，交付使用', icon: 'play' },
        ],
        style: {
          accent: DEFAULT_ACCENT,
          doneColor: '#1F9D6B',
          lineColor: '#CBD7D3',
          titleColor: DEFAULT_TEXT_COLOR,
          descColor: '#5B6B67',
          cardBg: '#FFFFFF',
          borderColor: '#DCE6E3',
          titleSize: 20,
          descSize: 15,
          radius: 16,
        },
      } satisfies Partial<StepperNode>;
    case 'slider':
      return {
        name: '滑块',
        width: 560,
        height: 120,
        label: '满意度评分',
        min: 0,
        max: 100,
        step: 1,
        value: 60,
        unit: '分',
        decimals: 0,
        showValue: true,
        variableName: '',
        syncFromVariable: false,
        trackColor: '#E3EBE8',
        fillColor: DEFAULT_ACCENT,
        thumbColor: DEFAULT_GOLD,
        textColor: DEFAULT_TEXT_COLOR,
        fontSize: 20,
      } satisfies Partial<SliderNode>;
    case 'codeBlock':
      return {
        name: '代码块',
        width: 860,
        height: 420,
        language: 'javascript',
        filename: 'example.js',
        code: [
          'function greet(name) {',
          '  return `Hello, ${name}!`;',
          '}',
          '',
          "console.log(greet('帧演'));",
        ].join('\n'),
        showHeader: true,
        showLineNumbers: true,
        wrap: false,
        highlightLines: [2],
        style: {
          background: '#0E1B1C',
          headerBg: '#172423',
          headerColor: '#B7F0E4',
          textColor: '#E8F0EC',
          lineNumberColor: '#5B6B67',
          accent: DEFAULT_GOLD,
          fontSize: 18,
          lineHeight: 1.6,
          radius: 16,
          padding: 20,
        },
      } satisfies Partial<CodeBlockNode>;
    case 'fillBlank':
      return {
        name: '填空题',
        width: 960,
        height: 520,
        prefix: '随堂练习',
        question: '在这里输入题干，用连续下划线标记需要填写的位置：______、______。',
        blanks: [
          { id: createId('blank'), label: '第 1 空', placeholder: '请输入答案', answers: ['答案一'], width: 140 },
          { id: createId('blank'), label: '第 2 空', placeholder: '请输入答案', answers: ['答案二'], width: 140 },
          { id: createId('blank'), label: '第 3 空', placeholder: '请输入答案', answers: ['答案三'], width: 140 },
        ],
        explanation: '在这里填写答案解析，说明每个空的判断依据。',
        correctText: '全部答对！',
        wrongText: '还有空没填对，再想一想。',
        variableName: '',
        wordBank: [],
        wordBankReuse: false,
        behavior: { ...DEFAULT_QUIZ_BEHAVIOR, hints: [] },
        style: {
          questionColor: DEFAULT_TEXT_COLOR,
          textColor: '#263532',
          cardBg: '#FFFFFF',
          cardBorder: '#DCE6E3',
          inputBg: '#F5F8F7',
          inputBorder: '#CBD7D3',
          focusColor: DEFAULT_ACCENT,
          accent: DEFAULT_ACCENT,
          correctColor: '#1F9D6B',
          wrongColor: '#E05252',
          fontSize: 20,
          questionSize: 26,
          radius: 14,
        },
      } satisfies Partial<FillBlankNode>;
    case 'sortable': {
      const items = [
        { id: createId('sort'), text: '明确目标' },
        { id: createId('sort'), text: '收集资料' },
        { id: createId('sort'), text: '制定方案' },
        { id: createId('sort'), text: '执行复盘' },
      ];
      return {
        name: '拖拽排序',
        width: 900,
        height: 520,
        prompt: '请按正确顺序排列以下步骤',
        items,
        correctOrder: items.map((item) => item.id),
        orientation: 'vertical',
        shuffle: true,
        variableName: '',
        explanation: '先明确目标，再收集资料，制定方案后执行并复盘。',
        correctText: '排序正确！',
        wrongText: '顺序还不对，再调整试试。',
        behavior: { ...DEFAULT_QUIZ_BEHAVIOR, hints: [] },
        mode: 'order',
        categories: [],
        instantCheck: true,
        style: {
          promptColor: DEFAULT_TEXT_COLOR,
          itemBg: '#FFFFFF',
          itemBorder: '#CBD7D3',
          itemTextColor: '#263532',
          activeBg: '#EAF2EF',
          activeBorder: DEFAULT_ACCENT,
          correctColor: '#1F9D6B',
          wrongColor: '#E05252',
          accent: DEFAULT_ACCENT,
          fontSize: 20,
          radius: 14,
        },
      } satisfies Partial<SortableNode>;
    }
    case 'matching':
      return {
        name: '连线配对',
        width: 960,
        height: 560,
        prompt: '将左侧概念与右侧说明配对',
        leftTitle: '概念',
        rightTitle: '说明',
        pairs: [
          { id: createId('pair'), left: '项目 A', right: '说明 A' },
          { id: createId('pair'), left: '项目 B', right: '说明 B' },
          { id: createId('pair'), left: '项目 C', right: '说明 C' },
          { id: createId('pair'), left: '项目 D', right: '说明 D' },
        ],
        shuffleRight: true,
        mode: 'click',
        variableName: '',
        explanation: '在这里填写配对解析，说明左右两侧的对应关系。',
        correctText: '配对全部正确！',
        wrongText: '有配对不正确，再检查一下。',
        behavior: { ...DEFAULT_QUIZ_BEHAVIOR, hints: [] },
        style: {
          promptColor: DEFAULT_TEXT_COLOR,
          textColor: '#263532',
          cardBg: '#FFFFFF',
          cardBorder: '#DCE6E3',
          activeColor: '#EAF2EF',
          correctColor: '#1F9D6B',
          wrongColor: '#E05252',
          accent: DEFAULT_ACCENT,
          fontSize: 20,
          radius: 14,
        },
      } satisfies Partial<MatchingNode>;
    case 'drawBoard':
      return {
        name: '学生画板',
        width: 760,
        height: 520,
        title: '画出你的思路',
        prompt: '在画板上写下步骤或画出示意图，完成后点击「完成」。',
        backgroundAssetId: '',
        backgroundOpacity: 1,
        variableName: '',
        doneText: '完成',
        allowUndo: true,
        allowEraser: true,
        allowReplay: true,
        style: {
          background: '#FFFFFF',
          border: '#CBD7D3',
          brushColors: ['#1D5C54', '#E05252', '#2563EB', '#D97706'],
          defaultBrush: '#1D5C54',
          brushSize: 6,
          radius: 16,
        },
      } satisfies Partial<DrawBoardNode>;
    case 'gameShell':
      return {
        name: '游戏壳',
        width: 960,
        height: 620,
        mode: 'whack',
        title: '快问快答挑战',
        prompt: '在限定时间内完成目标次数。',
        rounds: 6,
        roundSec: 0,
        pointsPerHit: 10,
        variableName: '',
        doneText: '挑战完成！',
        symbols: ['⭐', '🎯', '⚡', '🔥', '💡', '🎈'],
        style: {
          accent: DEFAULT_ACCENT,
          cardBg: '#FFFFFF',
          cardBorder: '#CBD7D3',
          textColor: '#263532',
          radius: 16,
        },
      } satisfies Partial<GameShellNode>;
    case 'group':
      return {
        name: '分组',
        width: 300,
        height: 200,
        children: [],
      } satisfies Partial<GroupNode>;
    default:
      return {};
  }
}

/** 创建指定类型节点，支持传入局部覆盖属性；嵌套配置对象采用一层浅合并 */
export function createNode<K extends NodeType>(type: K, overrides?: OverrideOf<K>): NodeOfType<K> {
  const base = baseDefaults(type);
  const defaults = typeDefaults(type);
  const merged = mergeOneLevel(
    { ...base, ...defaults } as Record<string, unknown>,
    overrides as Record<string, unknown> | undefined,
  );
  merged.type = type;
  if (typeof overrides?.id === 'string' && overrides.id) merged.id = overrides.id;
  if (!merged.id) merged.id = createId('n');
  return merged as unknown as NodeOfType<K>;
}

/** 按节点类型创建放置于指定位置、带默认尺寸的节点 */
export function createNodeAt<K extends NodeType>(type: K, x: number, y: number, overrides?: OverrideOf<K>): NodeOfType<K> {
  const defaults = typeDefaults(type);
  const width = overrides?.width ?? (defaults.width as number | undefined) ?? 240;
  const height = overrides?.height ?? (defaults.height as number | undefined) ?? 140;
  return createNode(type, {
    x: Math.round(x),
    y: Math.round(y),
    width,
    height,
    ...(overrides ?? {}),
  } as OverrideOf<K>);
}

/** 按形状类型生成带合适默认尺寸与圆角的形状节点 */
export function createShapeNode(kind: ShapeKind, x: number, y: number, overrides?: OverrideOf<'shape'>): ShapeNode {
  const presets: Record<ShapeKind, Partial<ShapeNode>> = {
    rect: { width: 260, height: 170, radius: 0, name: '矩形' },
    roundRect: { width: 260, height: 170, radius: 24, name: '圆角矩形' },
    ellipse: { width: 200, height: 200, name: '椭圆' },
    triangle: { width: 200, height: 180, name: '三角形' },
    diamond: { width: 200, height: 200, name: '菱形' },
    star: { width: 200, height: 200, sides: 5, innerRadius: 0.45, name: '星形', fill: { type: 'solid', color: DEFAULT_GOLD, color2: '#5FD3C4', angle: 135, opacity: 1 } as never },
    polygon: { width: 200, height: 200, sides: 6, name: '多边形' },
    line: { width: 300, height: 24, fill: { type: 'none', color: DEFAULT_ACCENT, color2: '#5FD3C4', angle: 135, opacity: 1 }, stroke: { color: DEFAULT_ACCENT, width: 6, opacity: 1 }, arrowStart: false, arrowEnd: false, name: '线条' },
    arrow: { width: 300, height: 24, fill: { type: 'none', color: DEFAULT_ACCENT, color2: '#5FD3C4', angle: 135, opacity: 1 }, stroke: { color: DEFAULT_ACCENT, width: 6, opacity: 1 }, arrowStart: false, arrowEnd: true, name: '箭头' },
    bubble: { width: 320, height: 170, radius: 24, name: '对话气泡' },
    chevron: { width: 180, height: 120, name: '燕尾形' },
  };
  const spec = presets[kind] ?? {};
  const styleOverrides: Record<string, unknown> = { ...spec };
  if (overrides) {
    for (const key of Object.keys(overrides)) {
      const value = (overrides as Record<string, unknown>)[key];
      const current = styleOverrides[key];
      if (key === 'fill' && isPlainObject(current) && isPlainObject(value)) {
        styleOverrides[key] = { ...current, ...value };
      } else if (key === 'stroke' && isPlainObject(current) && isPlainObject(value)) {
        styleOverrides[key] = { ...current, ...value };
      } else {
        styleOverrides[key] = value;
      }
    }
  }
  return createNode('shape', {
    x: Math.round(x),
    y: Math.round(y),
    shape: kind,
    ...(styleOverrides as OverrideOf<'shape'>),
  });
}

/** 创建页面对象 */
export function createPage(name = '第 1 页', background?: Partial<PageBackground>, transition?: Partial<PageTransition>): Page {
  return {
    id: createId('p'),
    name,
    background: { ...DEFAULT_PAGE_BACKGROUND, ...(background ?? {}) },
    nodes: [],
    transition: { ...DEFAULT_TRANSITION, ...(transition ?? {}) },
    interactions: [],
    notes: '',
    autoAdvanceSec: 0,
    narration: null,
  };
}

/** 创建空白项目 */
export function createProject(name = '未命名项目', options?: { width?: number; height?: number; templateId?: string }): Project {
  const now = new Date().toISOString();
  const width = options?.width ?? DEFAULT_CANVAS.width;
  const height = options?.height ?? DEFAULT_CANVAS.height;
  const scale = Math.max(0.3, Math.min(2.5, width / DEFAULT_CANVAS.width));
  const firstPage = createPage('封面');
  firstPage.nodes.push(
    createNode('text', {
      name: '标题',
      x: 140,
      y: 360,
      width: Math.min(1500, width - 280),
      height: 120,
      text: name,
      style: { fontSize: Math.round(72 * scale), fontWeight: 700, lineHeight: 1.25 },
    }),
    createNode('text', {
      name: '副标题',
      x: 140,
      y: 500,
      width: Math.min(1200, width - 280),
      height: 60,
      text: '在这里开始编排你的演示内容',
      style: { fontSize: Math.round(30 * scale), fontWeight: 400, color: '#5B6B67' },
    }),
    createShapeNode('rect', 140, 640, {
      name: '装饰短线',
      width: 96,
      height: 8,
      radius: 4,
      fill: { type: 'solid', color: DEFAULT_GOLD, color2: '#5FD3C4', angle: 0, opacity: 1 },
    }),
  );
  return {
    schema: 'pixi-lowcode/v1',
    id: createId('proj'),
    name,
    description: '',
    createdAt: now,
    updatedAt: now,
    canvas: { width, height },
    pages: [firstPage],
    assets: [],
    variables: [],
    settings: {
      defaultTransition: { ...DEFAULT_TRANSITION },
    },
    templateId: options?.templateId,
  };
}
