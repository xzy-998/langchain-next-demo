/**
 * 内置模板：FlowPilot 快速上手：30 分钟落地第一个项目
 *
 * 模板定位：虚构 SaaS 产品「FlowPilot · 团队流程自动化协作平台」的新用户上手课程（功能演示 / 产品上手）。
 * 视觉：深色控制台底 #0B1B1F + 电光薄荷 #5FD3C4 + 纸白卡片，科技感与清晰步骤编号并存。
 * 与现有 FlowPilot 发布演示呼应，本模板聚焦「从注册到跑通第一个项目」的五步实操路径。
 *
 * 页面结构（共 10 页，全部数据与命令均为教学示例）：
 * 01 封面 — 控制台 / 任务看板 SVG 插画、五步速览、开始上手 / 提示音 / 全屏按钮与课程地图热点；
 * 02 5 分钟认识 FlowPilot — 四张 KPI 卡、折线图与柱状图、两张价值翻转卡与界面入口热点；
 * 03 界面导览 — 整页界面示意图 + 四个热点、四大模块标签页、动态聚焦文本与模块按钮；
 * 04 第 1 步：创建项目与导入任务 — 五步步骤条、命令行导入代码块、配置填空、限时计时器与提速三招；
 * 05 第 2 步：拆解任务与分配角色 — 任务优先级拖拽排序、角色权限连线配对、看板预览热点与视图切换；
 * 06 第 3 步：搭建自动化规则 — JSON 规则代码块、流程 SVG、触发→条件→动作排序、阈值滑块 + 分支、填空与随堂小测；
 * 07 第 4 步：查看数据看板 — 折线图 / 柱状图 / 环形图、指标表格、视图标签页、读图选择题与口径热点；
 * 08 第 5 步：发布与复盘 — 发布步骤条、iframe 嵌入代码块、进度条完成度、10 分钟复盘计时器、发布小测与热点；
 * 09 模板市场、集成与常见问题 — 集成工具配对、上线步骤排序、两张 FAQ 翻转卡、投票小测与提示音控制；
 * 10 课程总结与 30 分钟挑战 — 回顾填空、行动清单排序、挑战计时器与状态分支、彩带特效与重启 / 返回封面按钮。
 *
 * 使用到的新能力：全部 21 类节点、四种节点事件与页面事件、15 种交互动作、act.branch、act.wait、
 * 动态文本 {{变量}}、内嵌 3 张原创 SVG 与 4 段 WAV 提示音、10 种页面转场。
 */

import type { Asset, ButtonNode, GroupNode, Page, Project, SceneNode, TextNode } from '@/shared/types';
import { chimeAsset, svgAsset } from './assets';
import {
  act,
  add,
  animate,
  btn,
  chart,
  codeBlock,
  effect,
  fillBlank,
  flip,
  group,
  hotspot,
  icon,
  img,
  interact,
  makeProject,
  matching,
  page,
  progress,
  quiz,
  richNotes,
  shape,
  slider,
  sortable,
  stepper,
  t,
  table,
  tabs,
  timer,
  vars,
  when,
  applyTemplateGameFeel, badge, pathNode,
} from './helpers';

// ---------------------------------------------------------------- 配色与通用样式
/** FlowPilot 控制台配色：深色控制台 + 电光薄荷 + 纸白卡片 */
const C = {
  ink: '#0B1B1F',
  ink2: '#10262B',
  ink3: '#143239',
  ink4: '#1B4650',
  line: '#2A555B',
  mint: '#5FD3C4',
  mintLight: '#8FE8DC',
  mintDeep: '#1D5C54',
  mintDark: '#123B3A',
  mintSoft: '#E8F7F4',
  gold: '#F4B740',
  goldLight: '#FFD37A',
  goldDeep: '#A86A12',
  goldSoft: '#FFF6E2',
  coral: '#FF7A59',
  coralDeep: '#C2410C',
  coralSoft: '#FFF0EB',
  cream: '#EAF4F2',
  mutedDark: '#9CC2BC',
  mutedDeep: '#6F9893',
  paper: '#F4F7F5',
  paper2: '#E7EFEC',
  card: '#FFFFFF',
  inkText: '#16211F',
  body: '#3B4D4A',
  muted: '#5E7370',
  rule: '#D5E1DE',
  track: '#DCE7E4',
  ok: '#1F9D6B',
  okDeep: '#166534',
  okSoft: '#E6F6EF',
  danger: '#D9534F',
  dangerDeep: '#B42318',
  dangerSoft: '#FDECEA',
  mono: '"Cascadia Code", Consolas, "Courier New", monospace',
} as const;

/** 纸白卡片柔和投影 */
const cardShadow = { enabled: true, color: '#0B1B1F', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.1 };

/** 深色卡片投影 */
const darkShadow = { enabled: true, color: '#000000', blur: 32, offsetX: 0, offsetY: 14, opacity: 0.35 };

/**
 * 控制台网格背景：低透明度细线组成 8×5 网格，垫在页面最底层。
 * dark 为 true 时用于深色封面 / 总结页，否则用于浅色内容页。
 */
function gridOverlay(id: string, dark: boolean): SceneNode {
  const color = dark ? '#9FE8DD' : '#0B1B1F';
  const opacity = dark ? 0.07 : 0.04;
  const children: SceneNode[] = [];
  for (let i = 1; i < 8; i += 1) {
    children.push(
      shape('rect', {
        id: `${id}-v${i}`,
        name: `竖向网格线 ${i}`,
        x: i * 240 - 1,
        y: 0,
        width: 2,
        height: 1080,
        fill: { type: 'solid', color, opacity },
      }),
    );
  }
  for (let j = 1; j < 5; j += 1) {
    children.push(
      shape('rect', {
        id: `${id}-h${j}`,
        name: `横向网格线 ${j}`,
        x: 0,
        y: j * 216 - 1,
        width: 1920,
        height: 2,
        fill: { type: 'solid', color, opacity },
      }),
    );
  }
  return group(children, { id, name: dark ? '控制台网格背景（深色）' : '控制台网格背景', x: 0, y: 0, width: 1920, height: 1080 });
}

/** 页面栏目眉标 */
function kicker(id: string, text: string, dark = false): TextNode {
  return t({
    id,
    name: `栏目眉标 · ${text}`,
    x: 120,
    y: 70,
    width: 1300,
    height: 32,
    text,
    style: {
      fontSize: 20,
      fontWeight: 700,
      color: dark ? C.mint : C.mintDeep,
      letterSpacing: 4,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
}

/** 内容页统一主标题（52px 粗体，宽 1400 内单行） */
function pageTitle(id: string, text: string, width = 1400, dark = false): TextNode {
  return t({
    id,
    name: `页面标题 · ${text}`,
    x: 120,
    y: 104,
    width,
    height: 74,
    text,
    style: {
      fontSize: 52,
      fontWeight: 800,
      color: dark ? C.cream : C.inkText,
      lineHeight: 1.25,
      valign: 'middle',
      wrap: false,
    },
  });
}

/** 内容页导语 */
function leadText(id: string, text: string, width = 1500, dark = false): TextNode {
  return t({
    id,
    name: '页面导语',
    x: 122,
    y: 186,
    width,
    height: 30,
    text,
    style: {
      fontSize: 20,
      fontWeight: 400,
      color: dark ? '#C9E6E1' : C.body,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
}

/** 页面右上角页码 */
function pageNum(id: string, text: string, dark = false): TextNode {
  return t({
    id,
    name: `页码 ${text}`,
    x: 1620,
    y: 76,
    width: 180,
    height: 34,
    text,
    style: {
      fontSize: 22,
      fontWeight: 700,
      color: dark ? C.mutedDark : C.muted,
      align: 'right',
      valign: 'middle',
      letterSpacing: 2,
      wrap: false,
      lineHeight: 1.3,
    },
  });
}

type ButtonTone = 'mint' | 'gold' | 'coral' | 'dark' | 'ghost' | 'darkGhost';

/** 统一风格的动作按钮（圆角胶囊，hover 上浮） */
function actionBtn(input: {
  id: string;
  name: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  icon?: string;
  iconPosition?: 'left' | 'right';
  tone?: ButtonTone;
  fontSize?: number;
  hoverEffect?: ButtonNode['hoverEffect'];
}): ButtonNode {
  const height = input.height ?? 60;
  const tone = input.tone ?? 'dark';
  const palettes: Record<
    ButtonTone,
    { background: string; hoverBackground: string; textColor: string; borderColor: string; borderWidth: number }
  > = {
    mint: { background: C.mint, hoverBackground: '#7FE0D4', textColor: C.ink, borderColor: C.mint, borderWidth: 0 },
    gold: { background: C.gold, hoverBackground: '#FFCE6B', textColor: C.ink, borderColor: C.gold, borderWidth: 0 },
    coral: { background: C.coral, hoverBackground: '#FF9578', textColor: '#FFFFFF', borderColor: C.coral, borderWidth: 0 },
    dark: { background: C.ink, hoverBackground: C.ink4, textColor: C.cream, borderColor: C.ink, borderWidth: 0 },
    ghost: { background: C.card, hoverBackground: C.mintSoft, textColor: C.inkText, borderColor: C.mintDeep, borderWidth: 2 },
    darkGhost: { background: C.ink3, hoverBackground: C.ink4, textColor: C.cream, borderColor: '#3A6C72', borderWidth: 2 },
  };
  const palette = palettes[tone];
  return btn({
    id: input.id,
    name: input.name,
    x: input.x,
    y: input.y,
    width: input.width,
    height,
    label: input.label,
    icon: input.icon ?? '',
    iconPosition: input.iconPosition ?? 'left',
    hoverEffect: input.hoverEffect ?? 'lift',
    style: {
      ...palette,
      fontSize: input.fontSize ?? 23,
      fontWeight: 700,
      radius: Math.round(height / 2),
      paddingX: 22,
    },
  });
}

/** 为按钮挂上「按下缩放、松开复位」的手动片段与交互，增强按压反馈 */
function addPressFeedback(node: SceneNode): void {
  const clip = animate(node, 'pop', { trigger: 'manual', duration: 220 });
  interact(node, 'pressDown', [act.play(node.id, clip.id)]);
  interact(node, 'pressUp', [act.stop(node.id, clip.id, true)]);
}

/** 为节点挂上悬停显示 / 离开隐藏提示的交互 */
function withTip(node: SceneNode, tipId: string): void {
  interact(node, 'hoverEnter', [act.show(tipId, 'fade')]);
  interact(node, 'hoverLeave', [act.hide(tipId, 'fade')]);
}

/** 初始隐藏的快捷键 / 操作提示文本 */
function hintTip(
  id: string,
  name: string,
  text: string,
  x: number,
  y: number,
  width: number,
  height = 32,
  align: 'left' | 'center' | 'right' = 'left',
  dark = false,
): TextNode {
  return t({
    id,
    name,
    x,
    y,
    width,
    height,
    text,
    visible: false,
    style: {
      fontSize: 17,
      fontWeight: 600,
      color: dark ? C.mutedDark : C.muted,
      align,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
}

/** 内容页统一底部导航：上一页（act.prev）+ 下一页（act.next）+ 中间操作提示 */
function navNodes(prefix: string, hint: string, tipId: string): SceneNode[] {
  const prev = actionBtn({
    id: `${prefix}-prev`,
    name: '上一页按钮',
    label: '上一页',
    x: 120,
    y: 930,
    width: 196,
    height: 58,
    icon: 'arrowLeft',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 22,
  });
  interact(prev, 'click', [act.prev()]);
  const next = actionBtn({
    id: `${prefix}-next`,
    name: '下一页按钮',
    label: '下一页',
    x: 1512,
    y: 930,
    width: 288,
    height: 58,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'mint',
    fontSize: 24,
  });
  interact(next, 'click', [act.next()]);
  addPressFeedback(prev);
  addPressFeedback(next);
  withTip(prev, tipId);
  withTip(next, tipId);
  animate(next, 'hoverLift');
  const hintNode = t({
    id: `${prefix}-nav-hint`,
    name: '底部导航提示',
    x: 336,
    y: 944,
    width: 1156,
    height: 34,
    text: hint,
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  return [prev, next, hintNode];
}

/** 内容页统一页脚说明 */
function footerText(id: string, text: string, dark = false): TextNode {
  return t({
    id,
    name: '页脚说明',
    x: 120,
    y: 1008,
    width: 1680,
    height: 28,
    text,
    style: {
      fontSize: 16,
      fontWeight: 500,
      color: dark ? '#7F9C97' : C.muted,
      align: 'center',
      valign: 'middle',
      letterSpacing: 0.5,
      wrap: false,
      lineHeight: 1.3,
    },
  });
}

// ---------------------------------------------------------------- 内嵌原创素材（3 张 SVG + 4 段 WAV）
/** 控制台 / 任务看板主视觉 SVG（封面使用，900×420） */
const CONSOLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 420" width="900" height="420">
  <defs>
    <linearGradient id="fpqConsoleBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#14363D"/>
      <stop offset="1" stop-color="#0B1F24"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="900" height="420" rx="24" fill="url(#fpqConsoleBg)"/>
  <rect x="0" y="0" width="900" height="44" rx="24" fill="#15373F"/>
  <rect x="0" y="22" width="900" height="22" fill="#15373F"/>
  <circle cx="26" cy="22" r="5" fill="#FF7A59"/>
  <circle cx="46" cy="22" r="5" fill="#F4B740"/>
  <circle cx="66" cy="22" r="5" fill="#5FD3C4"/>
  <text x="92" y="27" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#EAF4F2">FlowPilot 控制台 · 任务看板</text>
  <rect x="706" y="10" width="168" height="24" rx="12" fill="#123B3A"/>
  <circle cx="722" cy="22" r="4" fill="#5FD3C4"/>
  <text x="734" y="27" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" font-weight="600" fill="#5FD3C4">Q3 上线项目 · 实时</text>
  <rect x="14" y="56" width="148" height="350" rx="14" fill="#10262B"/>
  <rect x="24" y="68" width="128" height="34" rx="10" fill="#1B4650"/>
  <circle cx="40" cy="85" r="4" fill="#5FD3C4"/>
  <text x="52" y="90" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" font-weight="700" fill="#EAF4F2">工作台</text>
  <circle cx="40" cy="123" r="4" fill="#5FD3C4"/>
  <text x="52" y="127" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" font-weight="700" fill="#5FD3C4">任务看板</text>
  <circle cx="40" cy="161" r="4" fill="#7FA9A2"/>
  <text x="52" y="165" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#9CC2BC">自动化</text>
  <circle cx="40" cy="199" r="4" fill="#7FA9A2"/>
  <text x="52" y="203" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#9CC2BC">报表</text>
  <circle cx="40" cy="237" r="4" fill="#7FA9A2"/>
  <text x="52" y="241" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#9CC2BC">成员</text>
  <rect x="24" y="316" width="128" height="68" rx="10" fill="#12303A"/>
  <text x="36" y="338" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" fill="#8FBDB7">本月已节省</text>
  <text x="36" y="366" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="22" font-weight="800" fill="#5FD3C4">26 小时</text>
  <text x="180" y="78" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#EAF4F2">任务看板 · Q3 上线项目</text>
  <text x="180" y="96" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10.5" fill="#9CC2BC">示例数据 · 共 12 个任务 · 自动化 3 条</text>
  <rect x="604" y="62" width="88" height="26" rx="13" fill="#123B3A"/>
  <text x="648" y="79" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10.5" font-weight="700" fill="#5FD3C4">完成 48</text>
  <rect x="700" y="62" width="84" height="26" rx="13" fill="#3A2420"/>
  <text x="742" y="79" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10.5" font-weight="700" fill="#FF9B80">逾期 2</text>
  <rect x="792" y="62" width="94" height="26" rx="13" fill="#3A3220"/>
  <text x="839" y="79" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10.5" font-weight="700" fill="#F4B740">触发 128</text>
  <rect x="180" y="110" width="224" height="238" rx="12" fill="#10262B" stroke="#234A52" stroke-width="1.5"/>
  <text x="196" y="134" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" font-weight="700" fill="#CFE7E3">待办 · 5</text>
  <rect x="192" y="146" width="200" height="40" rx="10" fill="#143239" stroke="#FF7A59" stroke-width="1.2"/>
  <circle cx="208" cy="166" r="4" fill="#FF7A59"/>
  <text x="220" y="170" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11.5" fill="#EAF4F2">修复支付回调超时</text>
  <rect x="192" y="194" width="200" height="40" rx="10" fill="#143239" stroke="#2A555B" stroke-width="1.2"/>
  <text x="208" y="218" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11.5" fill="#EAF4F2">权限矩阵评审</text>
  <rect x="192" y="242" width="200" height="40" rx="10" fill="#143239" stroke="#2A555B" stroke-width="1.2"/>
  <text x="208" y="266" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11.5" fill="#EAF4F2">报表字段补全</text>
  <rect x="414" y="110" width="224" height="238" rx="12" fill="#10262B" stroke="#234A52" stroke-width="1.5"/>
  <text x="430" y="134" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" font-weight="700" fill="#CFE7E3">进行中 · 4</text>
  <rect x="426" y="146" width="200" height="40" rx="10" fill="#143239" stroke="#F4B740" stroke-width="1.2"/>
  <circle cx="442" cy="166" r="4" fill="#F4B740"/>
  <text x="454" y="170" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11.5" fill="#EAF4F2">自动化规则联调</text>
  <rect x="426" y="194" width="200" height="40" rx="10" fill="#143239" stroke="#2A555B" stroke-width="1.2"/>
  <text x="442" y="218" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11.5" fill="#EAF4F2">邀请测试成员</text>
  <rect x="426" y="242" width="200" height="40" rx="10" fill="#143239" stroke="#2A555B" stroke-width="1.2"/>
  <text x="442" y="266" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11.5" fill="#EAF4F2">帮助文档更新</text>
  <rect x="648" y="110" width="238" height="238" rx="12" fill="#10262B" stroke="#234A52" stroke-width="1.5"/>
  <text x="664" y="134" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" font-weight="700" fill="#CFE7E3">已完成 · 3</text>
  <rect x="660" y="146" width="214" height="40" rx="10" fill="#143239" stroke="#5FD3C4" stroke-width="1.2"/>
  <circle cx="676" cy="166" r="4" fill="#5FD3C4"/>
  <text x="688" y="170" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11.5" fill="#EAF4F2">项目模板初始化</text>
  <rect x="660" y="194" width="214" height="40" rx="10" fill="#143239" stroke="#2A555B" stroke-width="1.2"/>
  <text x="676" y="218" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11.5" fill="#EAF4F2">CSV 任务导入</text>
  <rect x="660" y="242" width="214" height="40" rx="10" fill="#143239" stroke="#2A555B" stroke-width="1.2"/>
  <text x="676" y="266" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11.5" fill="#EAF4F2">看板视图配置</text>
  <rect x="180" y="362" width="440" height="44" rx="12" fill="#10262B" stroke="#2A555B" stroke-width="1.5"/>
  <circle cx="198" cy="384" r="4" fill="#5FD3C4"/>
  <text x="212" y="388" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#C9E6E1">自动化：任务 &gt; 4 小时未更新 → 通知值班人 → 创建确认子任务</text>
  <rect x="632" y="362" width="254" height="44" rx="12" fill="#10262B" stroke="#2A555B" stroke-width="1.5"/>
  <text x="648" y="380" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" font-weight="700" fill="#5FD3C4">本周完成 48 项</text>
  <text x="648" y="396" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" fill="#9CC2BC">较上周 +14% · 示例数据</text>
</svg>`;

/** 界面导览示意图 SVG（第 3 页使用，900×500） */
const UI_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 500" width="900" height="500">
  <defs>
    <linearGradient id="fpqUiBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#14363D"/>
      <stop offset="1" stop-color="#0B1F24"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="900" height="500" rx="22" fill="url(#fpqUiBg)" stroke="#2A555B" stroke-width="2"/>
  <rect x="0" y="0" width="900" height="44" rx="22" fill="#15373F"/>
  <rect x="0" y="22" width="900" height="22" fill="#15373F"/>
  <circle cx="26" cy="22" r="5" fill="#FF7A59"/>
  <circle cx="46" cy="22" r="5" fill="#F4B740"/>
  <circle cx="66" cy="22" r="5" fill="#5FD3C4"/>
  <text x="92" y="27" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#EAF4F2">FlowPilot 界面导览 · 任务看板</text>
  <rect x="732" y="10" width="142" height="24" rx="12" fill="#123B3A"/>
  <text x="803" y="26" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" font-weight="600" fill="#5FD3C4">教学示意界面</text>
  <rect x="16" y="56" width="150" height="428" rx="14" fill="#0B1F24"/>
  <text x="32" y="84" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" font-weight="700" fill="#6F9893" letter-spacing="1">项目导航</text>
  <text x="32" y="116" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#9CC2BC">工作台</text>
  <rect x="24" y="130" width="134" height="32" rx="10" fill="#1B4650"/>
  <circle cx="40" cy="146" r="4" fill="#5FD3C4"/>
  <text x="52" y="151" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" font-weight="700" fill="#EAF4F2">任务看板</text>
  <text x="32" y="190" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#9CC2BC">自动化</text>
  <text x="32" y="228" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#9CC2BC">报表</text>
  <text x="32" y="266" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#9CC2BC">成员</text>
  <text x="32" y="304" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#9CC2BC">团队设置</text>
  <rect x="28" y="392" width="126" height="76" rx="10" fill="#12303A"/>
  <text x="42" y="414" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" font-weight="700" fill="#EAF4F2">Q3 上线项目</text>
  <text x="42" y="434" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" fill="#8FBDB7">12 个任务 · 3 条规则</text>
  <text x="42" y="452" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" fill="#8FBDB7">4 位成员协作</text>
  <text x="186" y="80" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#EAF4F2">任务看板 · Q3 上线项目</text>
  <text x="186" y="98" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10.5" fill="#9CC2BC">拖拽卡片改状态 · 点击卡片查看详情 · 示例数据</text>
  <rect x="186" y="110" width="208" height="250" rx="12" fill="#0B1F24" stroke="#234A52" stroke-width="1.5"/>
  <text x="200" y="134" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" font-weight="700" fill="#CFE7E3">待办 · 5</text>
  <rect x="198" y="148" width="184" height="40" rx="10" fill="#143239" stroke="#FF7A59" stroke-width="1.2"/>
  <circle cx="212" cy="168" r="4" fill="#FF7A59"/>
  <text x="224" y="172" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#EAF4F2">修复支付回调超时</text>
  <rect x="198" y="194" width="184" height="40" rx="10" fill="#143239" stroke="#2A555B" stroke-width="1.2"/>
  <text x="212" y="218" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#EAF4F2">权限矩阵评审</text>
  <rect x="198" y="240" width="184" height="40" rx="10" fill="#143239" stroke="#2A555B" stroke-width="1.2"/>
  <text x="212" y="264" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#EAF4F2">报表字段补全</text>
  <rect x="410" y="110" width="208" height="250" rx="12" fill="#0B1F24" stroke="#234A52" stroke-width="1.5"/>
  <text x="424" y="134" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" font-weight="700" fill="#CFE7E3">进行中 · 4</text>
  <rect x="422" y="148" width="184" height="40" rx="10" fill="#143239" stroke="#F4B740" stroke-width="1.2"/>
  <circle cx="436" cy="168" r="4" fill="#F4B740"/>
  <text x="448" y="172" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#EAF4F2">自动化规则联调</text>
  <rect x="422" y="194" width="184" height="40" rx="10" fill="#143239" stroke="#2A555B" stroke-width="1.2"/>
  <text x="436" y="218" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#EAF4F2">邀请测试成员</text>
  <rect x="422" y="240" width="184" height="40" rx="10" fill="#143239" stroke="#2A555B" stroke-width="1.2"/>
  <text x="436" y="264" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#EAF4F2">帮助文档更新</text>
  <rect x="634" y="110" width="208" height="250" rx="12" fill="#0B1F24" stroke="#234A52" stroke-width="1.5"/>
  <text x="648" y="134" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" font-weight="700" fill="#CFE7E3">已完成 · 3</text>
  <rect x="646" y="148" width="184" height="40" rx="10" fill="#143239" stroke="#5FD3C4" stroke-width="1.2"/>
  <circle cx="660" cy="168" r="4" fill="#5FD3C4"/>
  <text x="672" y="172" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#EAF4F2">项目模板初始化</text>
  <rect x="646" y="194" width="184" height="40" rx="10" fill="#143239" stroke="#2A555B" stroke-width="1.2"/>
  <text x="660" y="218" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#EAF4F2">CSV 任务导入</text>
  <rect x="646" y="240" width="184" height="40" rx="10" fill="#143239" stroke="#2A555B" stroke-width="1.2"/>
  <text x="660" y="264" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#EAF4F2">看板视图配置</text>
  <rect x="186" y="378" width="300" height="96" rx="12" fill="#143239" stroke="#2A555B" stroke-width="1.5"/>
  <text x="202" y="400" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" font-weight="700" fill="#EAF4F2">自动化规则</text>
  <rect x="418" y="388" width="44" height="20" rx="10" fill="#1D5C54"/>
  <circle cx="450" cy="398" r="7" fill="#5FD3C4"/>
  <text x="202" y="424" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#C9E6E1">P0 任务 &gt; 4 小时未更新</text>
  <text x="202" y="444" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">→ 通知值班人 · 创建确认子任务</text>
  <rect x="502" y="378" width="340" height="96" rx="12" fill="#143239" stroke="#2A555B" stroke-width="1.5"/>
  <text x="518" y="400" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" font-weight="700" fill="#EAF4F2">报表缩略图 · 本周完成 48 项</text>
  <rect x="524" y="446" width="26" height="18" rx="4" fill="#1D5C54"/>
  <rect x="566" y="438" width="26" height="26" rx="4" fill="#2A7C72"/>
  <rect x="608" y="432" width="26" height="32" rx="4" fill="#3F9E92"/>
  <rect x="650" y="426" width="26" height="38" rx="4" fill="#5FD3C4"/>
  <rect x="692" y="420" width="26" height="44" rx="4" fill="#7FE0D4"/>
  <rect x="734" y="414" width="26" height="50" rx="4" fill="#F4B740"/>
  <text x="776" y="444" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="18" font-weight="800" fill="#5FD3C4">48</text>
  <text x="776" y="462" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" fill="#9CC2BC">项 / 周</text>
</svg>`;

/** 自动化流程图 SVG（第 6 页使用，900×260） */
const FLOW_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 260" width="900" height="260">
  <defs>
    <marker id="fpqFlowArrowMint" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill="#5FD3C4"/>
    </marker>
    <marker id="fpqFlowArrowGold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill="#F4B740"/>
    </marker>
    <marker id="fpqFlowArrowCoral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill="#FF7A59"/>
    </marker>
  </defs>
  <rect x="1" y="1" width="898" height="258" rx="20" fill="#10262B" stroke="#2A555B" stroke-width="2"/>
  <text x="28" y="32" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#EAF4F2" letter-spacing="0.6">自动化流程图 · 触发 → 条件 → 动作 → 日志</text>
  <circle cx="676" cy="27" r="4" fill="#5FD3C4"/>
  <text x="686" y="31" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" fill="#9CC2BC">正常流转</text>
  <circle cx="774" cy="27" r="4" fill="#F4B740"/>
  <text x="784" y="31" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" fill="#9CC2BC">条件判断</text>
  <circle cx="860" cy="27" r="4" fill="#FF7A59"/>
  <rect x="28" y="72" width="176" height="118" rx="14" fill="#143239" stroke="#2A555B" stroke-width="1.5"/>
  <rect x="44" y="88" width="30" height="4" rx="2" fill="#5FD3C4"/>
  <text x="188" y="94" text-anchor="end" font-family="'Cascadia Code',Consolas,monospace" font-size="11" font-weight="700" fill="#5FD3C4">01</text>
  <text x="44" y="120" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" font-weight="700" fill="#EAF4F2">触发</text>
  <text x="44" y="144" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">任务更新事件</text>
  <text x="44" y="162" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">每小时超时检查</text>
  <text x="44" y="180" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">手动运行</text>
  <path d="M206 131 H236" fill="none" stroke="#5FD3C4" stroke-width="2.5" marker-end="url(#fpqFlowArrowMint)"/>
  <rect x="244" y="72" width="200" height="118" rx="14" fill="#143239" stroke="#F4B740" stroke-width="1.5"/>
  <rect x="260" y="88" width="30" height="4" rx="2" fill="#F4B740"/>
  <text x="424" y="94" text-anchor="end" font-family="'Cascadia Code',Consolas,monospace" font-size="11" font-weight="700" fill="#F4B740">02</text>
  <text x="260" y="120" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" font-weight="700" fill="#EAF4F2">条件</text>
  <text x="260" y="144" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">优先级 = P0 ？</text>
  <text x="260" y="162" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">空闲时长 ≥ 4 小时 ？</text>
  <text x="260" y="180" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">满足 → 继续执行</text>
  <path d="M446 131 H476" fill="none" stroke="#F4B740" stroke-width="2.5" marker-end="url(#fpqFlowArrowGold)"/>
  <rect x="482" y="72" width="200" height="118" rx="14" fill="#143239" stroke="#2A555B" stroke-width="1.5"/>
  <rect x="498" y="88" width="30" height="4" rx="2" fill="#FF7A59"/>
  <text x="662" y="94" text-anchor="end" font-family="'Cascadia Code',Consolas,monospace" font-size="11" font-weight="700" fill="#FF7A59">03</text>
  <text x="498" y="120" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" font-weight="700" fill="#EAF4F2">动作</text>
  <text x="498" y="144" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">通知值班负责人</text>
  <text x="498" y="162" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">创建确认子任务</text>
  <text x="498" y="180" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">回写看板任务状态</text>
  <path d="M684 131 H710" fill="none" stroke="#5FD3C4" stroke-width="2.5" marker-end="url(#fpqFlowArrowMint)"/>
  <rect x="714" y="72" width="158" height="118" rx="14" fill="#143239" stroke="#5FD3C4" stroke-width="1.5"/>
  <rect x="730" y="88" width="30" height="4" rx="2" fill="#5FD3C4"/>
  <text x="856" y="94" text-anchor="end" font-family="'Cascadia Code',Consolas,monospace" font-size="11" font-weight="700" fill="#5FD3C4">04</text>
  <text x="730" y="120" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" font-weight="700" fill="#EAF4F2">日志</text>
  <text x="730" y="144" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">记录运行结果</text>
  <text x="730" y="162" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">失败自动重试</text>
  <text x="730" y="180" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">可随时停用</text>
  <path d="M344 190 V210 H474" fill="none" stroke="#FF7A59" stroke-width="2.2" stroke-dasharray="5 5" marker-end="url(#fpqFlowArrowCoral)"/>
  <text x="486" y="215" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" font-weight="700" fill="#FF9B80">超时升级分支：未处理超过阈值 → 通知组长并在看板置顶</text>
  <text x="28" y="248" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#6F9893">所有动作都会写入运行日志，支持按规则维度启停与回放（教学示例流程）。</text>
</svg>`;

/** 生成模板内嵌的 3 张 SVG 图示与 4 段 WAV 提示音素材 */
function buildFlowpilotAssets(): Asset[] {
  return [
    svgAsset({ id: 'fpq-asset-console', name: 'FlowPilot 控制台与任务看板示意.svg', svg: CONSOLE_SVG, width: 900, height: 420 }),
    svgAsset({ id: 'fpq-asset-ui', name: 'FlowPilot 界面导览示意.svg', svg: UI_SVG, width: 900, height: 500 }),
    svgAsset({ id: 'fpq-asset-flow', name: '自动化流程图解.svg', svg: FLOW_SVG, width: 900, height: 260 }),
    chimeAsset({ id: 'fpq-chime-click', name: '按钮点击提示音.wav', variant: 'click' }),
    chimeAsset({ id: 'fpq-chime-sparkle', name: '互动星光提示音.wav', variant: 'sparkle' }),
    chimeAsset({ id: 'fpq-chime-success', name: '通关成功提示音.wav', variant: 'success' }),
    chimeAsset({ id: 'fpq-chime-alert', name: '提醒警示音.wav', variant: 'alert' }),
  ];
}

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page(
    'fpq-page-cover',
    '封面',
    { type: 'gradient', color: C.ink, color2: C.ink2, angle: 140 },
    { type: 'fade', duration: 560, easing: 'easeOutCubic' },
  );

  const grid = gridOverlay('fpq-cv-grid', true);

  // 顶部品牌区
  const logo = icon({
    id: 'fpq-cv-logo',
    name: '品牌图标',
    x: 120,
    y: 70,
    width: 56,
    height: 56,
    icon: 'rocket',
    color: C.mint,
    strokeWidth: 2,
    background: { type: 'solid', color: C.mintDark },
    radius: 16,
  });
  const brand = t({
    id: 'fpq-cv-brand',
    name: '品牌名称',
    x: 192,
    y: 70,
    width: 420,
    height: 56,
    text: 'FlowPilot 上手学院',
    style: { fontSize: 34, fontWeight: 700, color: C.cream, valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const chip = t({
    id: 'fpq-cv-chip',
    name: '课程标记',
    x: 1280,
    y: 78,
    width: 320,
    height: 44,
    text: 'QUICKSTART · 30 MIN',
    background: { type: 'solid', color: C.mintDark },
    radius: 22,
    style: {
      fontFamily: C.mono,
      fontSize: 18,
      fontWeight: 600,
      color: C.mint,
      align: 'center',
      valign: 'middle',
      letterSpacing: 1.2,
      lineHeight: 1.2,
      wrap: false,
    },
  });
  const num = pageNum('fpq-cv-num', '01 / 10', true);

  // 左侧标题区
  const kick = t({
    id: 'fpq-cv-kicker',
    name: '封面眉标',
    x: 120,
    y: 224,
    width: 880,
    height: 40,
    text: 'FLOWPILOT · 新用户快速上手课程',
    style: { fontFamily: C.mono, fontSize: 23, fontWeight: 600, color: C.mint, lineHeight: 1.3, letterSpacing: 1 },
  });
  const title = t({
    id: 'fpq-cv-title',
    name: '封面主标题',
    x: 116,
    y: 268,
    width: 960,
    height: 136,
    text: 'FlowPilot 快速上手',
    style: { fontSize: 92, fontWeight: 800, color: C.cream, lineHeight: 1.12, valign: 'middle', wrap: false, letterSpacing: -1 },
  });
  const sub = t({
    id: 'fpq-cv-sub',
    name: '封面副标题',
    x: 120,
    y: 414,
    width: 920,
    height: 70,
    text: '30 分钟落地第一个项目',
    style: { fontSize: 50, fontWeight: 700, color: C.gold, lineHeight: 1.25, valign: 'middle', wrap: false },
  });
  const desc = t({
    id: 'fpq-cv-desc',
    name: '封面导语',
    x: 122,
    y: 504,
    width: 830,
    height: 134,
    text: '跟着 5 个步骤，把一堆散乱任务变成会自己流转的项目：创建项目、拆解任务、搭建自动化、查看数据看板、发布与复盘。零基础也能在一个番茄钟内跑通第一条规则，跟着页面提示一路点下去即可。',
    style: { fontSize: 25, fontWeight: 400, color: '#C9E6E1', lineHeight: 1.72, wrap: true },
  });
  const meta = t({
    id: 'fpq-cv-meta',
    name: '课程规格说明',
    x: 122,
    y: 650,
    width: 900,
    height: 32,
    text: '本课共 10 页 · 约 30 分钟 · 5 步上手路径 · 3 张原创示意图 · 4 段内嵌提示音，全部数据为教学示例',
    style: { fontSize: 18, fontWeight: 500, color: '#8FBDB7', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右侧主视觉：控制台 / 任务看板 SVG 插画
  const liveDot = shape('ellipse', {
    id: 'fpq-cv-live-dot',
    name: '实时指示点',
    x: 1092,
    y: 198,
    width: 14,
    height: 14,
    fill: { type: 'solid', color: C.mint },
  });
  const liveText = t({
    id: 'fpq-cv-live-text',
    name: '主视觉说明',
    x: 1116,
    y: 187,
    width: 400,
    height: 34,
    text: '控制台实景示意 · 示例数据',
    style: { fontSize: 17, fontWeight: 600, color: C.mint, valign: 'middle', letterSpacing: 1, wrap: false, lineHeight: 1.3 },
  });
  const consoleImg = img({
    id: 'fpq-cv-console',
    name: 'FlowPilot 控制台与任务看板示意图',
    x: 1080,
    y: 236,
    width: 720,
    height: 336,
    assetId: 'fpq-asset-console',
    fit: 'contain',
    radius: 22,
    alt: 'FlowPilot 控制台与任务看板示意图：左侧导航包含工作台、任务看板、自动化、报表与成员；右侧三列看板分别展示待办、进行中与已完成任务，底部标注自动化升级规则与本周完成 48 项。',
    border: { color: C.line, width: 2, opacity: 1 },
    shadow: darkShadow,
  });
  const mapHotspot = hotspot({
    id: 'fpq-cv-hotspot',
    name: '热点 · 课程地图',
    x: 1714,
    y: 506,
    width: 52,
    height: 52,
    label: '课程地图',
    tip: '本课共 10 页：第 2–3 页认识产品与界面，第 4–8 页按五步实操，第 9 页讲模板市场、集成与常见问题，第 10 页做 30 分钟挑战。全程约 30 分钟。',
    color: C.gold,
    labelColor: C.cream,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 340,
  });

  // 五步上手路径 chevron 速览
  const stepTitles = ['创建项目', '拆解任务', '搭建自动化', '查看数据看板', '发布与复盘'];
  const stepChildren: SceneNode[] = [];
  stepTitles.forEach((label, index) => {
    const x = index * 330;
    stepChildren.push(
      shape('chevron', {
        id: `fpq-cv-step-${index + 1}`,
        name: `五步速览 ${index + 1} ${label}`,
        x,
        y: 0,
        width: 356,
        height: 82,
        fill: { type: 'solid', color: index === 0 ? C.mintDeep : C.ink3 },
        stroke: { color: index === 0 ? C.mint : C.line, width: index === 0 ? 2 : 1.5 },
      }),
      t({
        id: `fpq-cv-step-${index + 1}-text`,
        name: `步骤 ${index + 1} 文字`,
        x: x + 34,
        y: 18,
        width: 290,
        height: 46,
        text: `0${index + 1}  ${label}`,
        style: {
          fontSize: 21,
          fontWeight: 800,
          color: index === 0 ? C.cream : C.cream,
          align: 'center',
          valign: 'middle',
          wrap: false,
          lineHeight: 1.3,
          letterSpacing: 0.5,
        },
      }),
    );
  });
  const stepsGroup = group(stepChildren, {
    id: 'fpq-cv-steps',
    name: '五步上手路径速览',
    x: 120,
    y: 700,
    width: 1680,
    height: 82,
  });
  const flowCaption = t({
    id: 'fpq-cv-flow-caption',
    name: '五步路径说明',
    x: 120,
    y: 794,
    width: 1400,
    height: 30,
    text: '五步一条龙：创建项目 → 拆解任务与分配角色 → 搭建自动化规则 → 查看数据看板 → 发布与复盘 · 示例数据全部内置，可在练习环境放心修改',
    style: { fontSize: 18, fontWeight: 500, color: C.mutedDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 主操作区
  const startBtn = actionBtn({
    id: 'fpq-cv-start',
    name: '开始上手按钮',
    label: '开始上手',
    x: 124,
    y: 884,
    width: 300,
    height: 74,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'mint',
    fontSize: 27,
  });
  interact(startBtn, 'click', [act.next()]);
  addPressFeedback(startBtn);
  withTip(startBtn, 'fpq-cv-cta-tip');

  const soundBtn = actionBtn({
    id: 'fpq-cv-sound',
    name: '提示音按钮',
    label: '提示音',
    x: 448,
    y: 884,
    width: 236,
    height: 74,
    icon: 'music',
    iconPosition: 'left',
    tone: 'darkGhost',
    fontSize: 23,
  });
  interact(soundBtn, 'click', [act.audio('fpq-chime-click', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('fpq-chime-sparkle', false)]);
  addPressFeedback(soundBtn);
  withTip(soundBtn, 'fpq-cv-quick-tip');

  const fullBtn = actionBtn({
    id: 'fpq-cv-full',
    name: '全屏演示按钮',
    label: '全屏演示',
    x: 708,
    y: 884,
    width: 236,
    height: 74,
    icon: 'monitor',
    iconPosition: 'left',
    tone: 'darkGhost',
    fontSize: 23,
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(fullBtn, 'doubleClick', [act.fullscreen(true)]);
  addPressFeedback(fullBtn);
  withTip(fullBtn, 'fpq-cv-quick-tip');

  const hint = t({
    id: 'fpq-cv-hint',
    name: '封面操作提示',
    x: 970,
    y: 902,
    width: 720,
    height: 36,
    text: '点击「开始上手」进入第 2 页 · 快捷键：F 全屏 / 1 直达 / H 提示',
    style: { fontSize: 18, fontWeight: 400, color: C.mutedDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const quickTip = t({
    id: 'fpq-cv-quick-tip',
    name: '课程地图与快捷键提示',
    x: 1000,
    y: 132,
    width: 800,
    height: 46,
    text: '课程地图：02 认识产品 · 03 界面导览 · 04–08 五步实操 · 09 生态答疑 · 10 挑战复盘',
    visible: false,
    background: { type: 'solid', color: C.ink3 },
    radius: 23,
    padding: 4,
    style: {
      fontSize: 17,
      fontWeight: 600,
      color: C.mint,
      align: 'center',
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
  const ctaTip = t({
    id: 'fpq-cv-cta-tip',
    name: '开始上手悬停提示',
    x: 124,
    y: 842,
    width: 900,
    height: 34,
    text: '点击进入第 2 页「5 分钟认识 FlowPilot」 · 按 1 也可直达 · 双击「提示音」试听星光音',
    visible: false,
    style: { fontSize: 17, fontWeight: 600, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const footer = footerText(
    'fpq-cv-footer',
    'FlowPilot 快速上手 · 新成员培训 / 客户成功交付 / 团队内部赋能 · 全部数据为教学示例 · 3 张示意 SVG 与 4 段提示音均为原创内嵌素材',
    true,
  );

  add(
    p,
    grid,
    logo,
    brand,
    chip,
    num,
    kick,
    title,
    sub,
    desc,
    meta,
    liveDot,
    liveText,
    consoleImg,
    mapHotspot,
    stepsGroup,
    flowCaption,
    startBtn,
    soundBtn,
    fullBtn,
    hint,
    ctaTip,
    quickTip,
    footer,
  );

  animate(logo, 'fadeIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(brand, 'fadeIn');
  animate(chip, 'fadeIn');
  animate(num, 'fadeIn');
  animate(kick, 'fadeIn');
  animate(title, 'riseIn');
  animate(sub, 'riseIn');
  animate(desc, 'fadeIn');
  animate(meta, 'fadeIn');
  animate(liveDot, 'pulseLoop', { startMode: 'withPrev', delay: 700 });
  animate(liveText, 'fadeIn');
  animate(consoleImg, 'zoomIn');
  animate(mapHotspot, 'fadeIn', { startMode: 'withPrev', delay: 260 });
  animate(stepsGroup, 'slideInLeft', { duration: 620 });
  animate(flowCaption, 'fadeIn');
  animate(startBtn, 'zoomIn', { startMode: 'withPrev', delay: 140 });
  animate(soundBtn, 'fadeIn');
  animate(fullBtn, 'fadeIn');
  animate(hint, 'fadeIn');
  animate(footer, 'fadeIn');

  interact(p, 'pageEnter', [act.wait(900), act.show('fpq-cv-quick-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fpq-page-overview')], { key: '1' });
  interact(p, 'keyDown', [act.show('fpq-cv-quick-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fpq-cv-quick-tip', 'fade'), act.hide('fpq-cv-cta-tip', 'fade')]);

  richNotes(p, {
    minutes: 2,
    opening: true,
    script:
      '欢迎来到《FlowPilot 快速上手：30 分钟落地第一个项目》。这门课面向第一次接触 FlowPilot 的新成员、客户成功同学和内部赋能团队，目标很直接：用一个番茄钟的时间，亲手跑通一个会自己流转的小项目。请看页面下方的五步路径：创建项目、拆解任务、搭建自动化、查看数据看板、发布与复盘；右侧就是 FlowPilot 控制台与任务看板的样子。全课共 10 页、约 30 分钟，所有数据、命令与规则都是教学示例，可以在练习环境里大胆点、大胆改。',
    goal: '让学员知道本课的学习目标、五步上手路径与交互方式，建立“30 分钟能跑通第一个项目”的信心。',
    points: [
      '课程主线是五步：创建项目与导入任务、拆解任务与分配角色、搭建自动化规则、查看数据看板、发布与复盘。',
      '五步路径依次落在第 4 页到第 8 页；第 2–3 页先认识产品与界面，第 9–10 页做生态补充与 30 分钟挑战。',
      '全课共 10 页、约 30 分钟；所有数据、命令和规则均为教学示例，练习时可以放心修改。',
      '操作方式：点击「开始上手」进入下一页，按 F 全屏，按 1 直达第 2 页，按 H 显示课程地图，点击空白处收起提示。',
      '「提示音」单击播放点击音、双击播放星光音；「全屏演示」单击进入全屏、双击退出全屏。',
    ],
    question: '如果只有 30 分钟，你觉得应该先做哪一步？为什么？',
    answer: '先创建项目并导入任务：没有项目与任务，后面的拆解、自动化和看板都没有数据可依托；导入任务之后每一步都有看得见的结果。',
    operation: '点击「开始上手」进入第 2 页；点击右侧「课程地图」热点查看 10 页路线；投影时点「全屏演示」或按 F；按 1 直接跳到第 2 页；单击或双击「提示音」试听两段音效；点击空白画布可收起顶部提示。',
    transition: '先别急着动手，我们用 5 分钟把 FlowPilot 是什么、能带来什么价值讲清楚。',
    board: '口诀：五步一条龙——建项目、拆任务、搭规则、看数据、做复盘。',
  });
  return p;
}

// ---------------------------------------------------------------- 02 5 分钟认识 FlowPilot
interface KpiInput {
  id: string;
  x: number;
  label: string;
  value: number;
  decimals: number;
  suffix: string;
  note: string;
  iconName: string;
  accent: string;
  tint: string;
}

/** KPI 指标卡：底板 + 图标 + 标签 + 数字滚动 + 口径说明 */
function kpiCard(input: KpiInput): { card: GroupNode; counter: TextNode } {
  const counter = t({
    id: `${input.id}-counter`,
    name: `${input.label}数值`,
    x: 20,
    y: 50,
    width: 368,
    height: 54,
    text: `${input.value}${input.suffix}`,
    counter: { from: 0, to: input.value, decimals: input.decimals, separator: false, prefix: '', suffix: input.suffix },
    style: { fontSize: 46, fontWeight: 800, color: input.accent, lineHeight: 1.2, valign: 'middle', wrap: false },
  });
  const children: SceneNode[] = [
    shape('roundRect', {
      id: `${input.id}-bg`,
      name: `${input.label}卡片底板`,
      x: 0,
      y: 0,
      width: 408,
      height: 132,
      radius: 22,
      fill: { type: 'solid', color: C.card },
      stroke: { color: C.rule, width: 2 },
      shadow: cardShadow,
    }),
    icon({
      id: `${input.id}-icon`,
      name: `${input.label}图标`,
      x: 20,
      y: 12,
      width: 36,
      height: 36,
      icon: input.iconName,
      color: input.accent,
      strokeWidth: 2.2,
      background: { type: 'solid', color: input.tint },
      radius: 11,
    }),
    t({
      id: `${input.id}-label`,
      name: `${input.label}标签`,
      x: 68,
      y: 12,
      width: 322,
      height: 36,
      text: input.label,
      style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    counter,
    t({
      id: `${input.id}-note`,
      name: `${input.label}口径说明`,
      x: 20,
      y: 106,
      width: 372,
      height: 22,
      text: input.note,
      style: { fontSize: 15, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ];
  const card = group(children, { id: input.id, name: `${input.label} KPI 卡`, x: input.x, y: 228, width: 408, height: 132 });
  return { card, counter };
}

function buildOverviewPage(): Page {
  const p = page(
    'fpq-page-overview',
    '5 分钟认识 FlowPilot',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'circle', duration: 560, easing: 'easeInOutCubic' },
  );

  const grid = gridOverlay('fpq-ov-grid', false);
  const kick = kicker('fpq-ov-kicker', '认识产品 · WHAT IS FLOWPILOT');
  const title = pageTitle('fpq-ov-title', '5 分钟认识 FlowPilot：把流程交给系统跑', 1140);
  const num = pageNum('fpq-ov-num', '02 / 10');
  const lead = leadText(
    'fpq-ov-lead',
    '一句话：FlowPilot 是团队的任务与流程自动化平台——任务自动流转、逾期提醒、数据汇总。数据均为教学示例。',
    1150,
  );
  const ovTip = hintTip(
    'fpq-ov-tip',
    '认识产品快捷键提示',
    'F 全屏 · 1 界面导览 · 2 第 1 步 · H 显示提示 · 点击空白收起',
    1280,
    186,
    520,
    30,
    'right',
  );

  // 四张 KPI 卡
  const kpis = [
    kpiCard({
      id: 'fpq-ov-kpi-time',
      x: 120,
      label: '平均上手时间',
      value: 18,
      decimals: 0,
      suffix: ' 分钟',
      note: '从注册到跑通第一条自动化（示例）',
      iconName: 'clock',
      accent: C.mintDeep,
      tint: C.mintSoft,
    }),
    kpiCard({
      id: 'fpq-ov-kpi-rules',
      x: 544,
      label: '内置自动化规则',
      value: 12,
      decimals: 0,
      suffix: ' 条',
      note: '示例项目内置规则数量',
      iconName: 'zap',
      accent: C.goldDeep,
      tint: C.goldSoft,
    }),
    kpiCard({
      id: 'fpq-ov-kpi-alert',
      x: 968,
      label: '逾期自动提醒率',
      value: 98,
      decimals: 0,
      suffix: '%',
      note: '超时任务按时升级的比例（示例）',
      iconName: 'bell',
      accent: C.coralDeep,
      tint: C.coralSoft,
    }),
    kpiCard({
      id: 'fpq-ov-kpi-save',
      x: 1392,
      label: '每周节省工时',
      value: 6.5,
      decimals: 1,
      suffix: ' 小时',
      note: '示例团队每周统计口径',
      iconName: 'sparkles',
      accent: C.mintDeep,
      tint: C.mintSoft,
    }),
  ];

  // 左：每日完成任务数折线图
  const lineChart = chart({
    id: 'fpq-ov-line',
    name: '新成员每日完成任务数折线图',
    x: 120,
    y: 376,
    width: 820,
    height: 300,
    chartType: 'line',
    title: '新成员每日完成任务数（示例数据 · 单位：项）',
    categories: ['第1天', '第2天', '第3天', '第4天', '第5天', '第6天', '第7天'],
    series: [{ name: '完成任务数', values: [6, 11, 17, 22, 28, 34, 41], color: C.mintDeep }],
    options: {
      palette: [C.mintDeep, C.gold, C.coral, '#2457F5'],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 48,
      smooth: true,
      pointRadius: 5,
      valuePrefix: '',
      valueSuffix: ' 项',
      fontSize: 15,
      titleSize: 20,
      titleColor: C.inkText,
      textColor: C.body,
      axisColor: '#BFD0CC',
      gridColor: '#E3EDEA',
      background: '#FFFFFF',
      radius: 22,
      padding: 18,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 右：三种学习方式上线用时对比柱状图
  const barChart = chart({
    id: 'fpq-ov-bar',
    name: '不同学习方式的首个项目上线用时柱状图',
    x: 964,
    y: 376,
    width: 836,
    height: 300,
    chartType: 'bar',
    title: '不同学习方式的首个项目上线用时（分钟 · 示例数据）',
    categories: ['看文档自学', '参加集中培训', '用 FlowPilot 模板'],
    series: [{ name: '上线用时', values: [95, 60, 18], color: C.coral }],
    options: {
      palette: [C.coral, C.gold, C.mint],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 110,
      smooth: false,
      pointRadius: 5,
      valuePrefix: '',
      valueSuffix: ' 分钟',
      fontSize: 15,
      titleSize: 20,
      titleColor: C.inkText,
      textColor: C.body,
      axisColor: '#BFD0CC',
      gridColor: '#E3EDEA',
      barRadius: 12,
      background: '#FFFFFF',
      radius: 22,
      padding: 18,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 两张价值翻转卡
  const valueFlip1 = flip({
    id: 'fpq-ov-flip-1',
    name: '价值一翻转卡 · 自动化盯进度',
    x: 120,
    y: 692,
    width: 400,
    height: 212,
    radius: 20,
    titleSize: 22,
    bodySize: 16,
    hint: '点击翻面看示例',
    front: {
      title: '价值一：自动化替你盯进度',
      body: '规则触发后自动通知与升级，不用每天追着同事问进度。',
      background: C.card,
      color: C.inkText,
      accent: C.mintDeep,
    },
    back: {
      title: '示例：超时自动升级',
      body: '任务超过 4 小时未更新 → 通知负责人并抄送组长 → 自动创建确认子任务。',
      background: C.mintDeep,
      color: C.cream,
      accent: C.goldLight,
    },
    shadow: cardShadow,
  });
  const valueFlip2 = flip({
    id: 'fpq-ov-flip-2',
    name: '价值二翻转卡 · 数据自动汇总',
    x: 540,
    y: 692,
    width: 400,
    height: 212,
    radius: 20,
    titleSize: 22,
    bodySize: 16,
    hint: '点击翻面看示例',
    front: {
      title: '价值二：数据自动汇总成看板',
      body: '完成率、逾期率与成员产出自动生成图表，周报不再手工拼表。',
      background: C.card,
      color: C.inkText,
      accent: C.goldDeep,
    },
    back: {
      title: '示例：每周一自动推送周报',
      body: '看板数据在周一 9:00 自动汇总为周报，推送到团队频道并留存快照。',
      background: C.ink,
      color: C.cream,
      accent: C.mint,
    },
    shadow: cardShadow,
  });

  // 右下：界面入口热点卡片
  const tourPanel = group(
    [
      shape('roundRect', {
        id: 'fpq-ov-tour-bg',
        name: '界面入口卡片底板',
        x: 0,
        y: 0,
        width: 836,
        height: 212,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'fpq-ov-tour-title',
        name: '界面入口标题',
        x: 24,
        y: 16,
        width: 520,
        height: 36,
        text: '界面速览 · 四个高频入口',
        style: { fontSize: 25, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'fpq-ov-tour-hint',
        name: '界面入口操作提示',
        x: 560,
        y: 20,
        width: 252,
        height: 28,
        text: '点击圆点查看用途',
        style: { fontSize: 16, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      hotspot({
        id: 'fpq-ov-hs-side',
        name: '热点 · 侧栏',
        x: 28,
        y: 88,
        width: 48,
        height: 48,
        label: '侧栏',
        tip: '侧栏：在工作台、任务看板、自动化、报表、成员之间一键切换；底部可切换项目与团队，常用入口支持固定。',
        color: C.mintDeep,
        labelColor: C.inkText,
        labelPosition: 'right',
        pulse: true,
        tipWidth: 300,
      }),
      hotspot({
        id: 'fpq-ov-hs-board',
        name: '热点 · 任务看板',
        x: 228,
        y: 88,
        width: 48,
        height: 48,
        label: '看板',
        tip: '任务看板：用待办 / 进行中 / 已完成三列看清任务流，拖拽卡片即可改状态，点击卡片修改负责人与截止日期。',
        color: C.mint,
        labelColor: C.inkText,
        labelPosition: 'right',
        pulse: true,
        tipWidth: 300,
      }),
      hotspot({
        id: 'fpq-ov-hs-auto',
        name: '热点 · 自动化',
        x: 428,
        y: 88,
        width: 48,
        height: 48,
        label: '自动化',
        tip: '自动化：用「触发 → 条件 → 动作」搭规则，例如 P0 任务超时自动通知与建单；可随时启停并查看运行日志。',
        color: C.gold,
        labelColor: C.inkText,
        labelPosition: 'right',
        pulse: true,
        tipWidth: 300,
      }),
      hotspot({
        id: 'fpq-ov-hs-report',
        name: '热点 · 报表',
        x: 628,
        y: 88,
        width: 48,
        height: 48,
        label: '报表',
        tip: '报表：自动汇总完成任务数、按时完成率与成员产出，支持按周 / 月切换视图，并可导出或定时推送。',
        color: C.coral,
        labelColor: C.inkText,
        labelPosition: 'right',
        pulse: true,
        tipWidth: 300,
      }),
      t({
        id: 'fpq-ov-tour-note',
        name: '界面入口补充说明',
        x: 24,
        y: 160,
        width: 788,
        height: 32,
        text: '了解四个入口后，下一页会用整页导览图逐个拆解：侧栏、任务看板、自动化与报表。',
        style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'fpq-ov-tour', name: '界面入口热点卡片', x: 964, y: 692, width: 836, height: 212 },
  );

  const nav = navNodes('fpq-ov', '认识产品 · 四张 KPI 卡、两张趋势图、两张价值翻转卡与四个入口热点均为教学示例，点击或按 1 继续。', 'fpq-ov-tip');
  const footer = footerText('fpq-ov-footer', '5 分钟认识 FlowPilot · 把重复沟通交给自动化规则，把时间留给真正重要的事 · 本页 KPI 与趋势图均为教学示例');

  // 动画：kicker 作为首个入场片段显式使用 delay
  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  kpis.forEach(({ card }, index) => {
    animate(card, 'riseIn', { startMode: 'withPrev', delay: index * 90 });
  });
  kpis.forEach(({ counter }) => {
    animate(counter, 'counterUp', { duration: 1400 });
  });
  animate(lineChart, 'chartReveal', { duration: 950 });
  animate(barChart, 'chartReveal', { duration: 950, startMode: 'withPrev', delay: 160 });
  animate(valueFlip1, 'riseIn', { startMode: 'withPrev', delay: 260 });
  animate(valueFlip2, 'riseIn', { startMode: 'withPrev', delay: 360 });
  animate(tourPanel, 'slideInRight', { duration: 560, startMode: 'withPrev', delay: 420 });
  animate(nav[0], 'fadeIn');
  animate(nav[1], 'fadeIn');
  animate(footer, 'fadeIn');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    ovTip,
    ...kpis.map(({ card }) => card),
    lineChart,
    barChart,
    valueFlip1,
    valueFlip2,
    tourPanel,
    ...nav,
    footer,
  );

  interact(p, 'pageEnter', [act.wait(700), act.show('fpq-ov-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fpq-page-tour')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fpq-page-step1')], { key: '2' });
  interact(p, 'keyDown', [act.show('fpq-ov-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fpq-ov-tip', 'fade')]);

  richNotes(p, {
    minutes: 3,
    script:
      '先用 3 分钟把 FlowPilot 是什么讲清楚。一句话概括：它是团队的任务与流程自动化平台，让任务自己流转、逾期自己提醒、数据自己汇总。看上方四张 KPI 卡（均为教学示例）：新成员平均 18 分钟就能跑通第一条自动化，示例项目内置 12 条规则，逾期提醒按时触达率 98%，团队每周节省 6.5 小时。左边折线图显示新成员每天完成任务数从 6 项涨到 41 项，说明上手速度在加快；右边柱状图对比三种学习方式，用模板只要 18 分钟，而看文档自学要 95 分钟。最后请学员翻一翻两张价值卡：一张讲自动化盯进度，一张讲数据自动汇总，再点四个热点认一下侧栏、看板、自动化与报表四个入口。',
    goal: '用一组 KPI 与两张对比图说明 FlowPilot 的价值，让学员说出四个高频入口分别是做什么的。',
    points: [
      'FlowPilot 的定位：团队的任务与流程自动化协作平台，核心是“任务自动流转、逾期自动提醒、数据自动汇总”。',
      '四张 KPI 卡（示例数据）：平均上手 18 分钟、内置 12 条规则、逾期提醒率 98%、每周节省 6.5 小时。',
      '折线图：新成员每日完成任务数从第 1 天 6 项增长到第 7 天 41 项，说明模板与自动化能明显缩短学习曲线。',
      '柱状图：看文档自学 95 分钟、集中培训 60 分钟、用模板只要 18 分钟——模板是新手最快路径。',
      '四个高频入口：侧栏负责切换模块，看板负责流转任务，自动化负责规则，报表负责数据复盘；点击热点可看详细用途。',
    ],
    question: '用模板上线只要 18 分钟，看文档自学却要 95 分钟，差距主要来自哪里？',
    answer: '模板预置了任务结构、字段和三条常用自动化规则，新成员不用从零设计流程，只要把本项目的任务导进去就能跑起来；自学需要自己摸索字段、状态和规则，试错时间更长。',
    operation: '依次点击四个热点查看入口说明；点击两张价值卡翻面看示例规则；观察四张 KPI 卡数字滚动；按 1 直接进入界面导览，按 2 跳到第 1 步；按 F 全屏，按 H 显示提示，点击空白画布收起提示。',
    transition: '知道了价值，下一步就把 FlowPilot 的界面拆开看：侧栏、看板、自动化、报表各在哪里。',
    board: '一句话价值：人只管拆任务和拍板，盯进度和做汇总交给 FlowPilot。',
  });
  return p;
}

// ---------------------------------------------------------------- 03 界面导览
function buildTourPage(): Page {
  const p = page(
    'fpq-page-tour',
    '界面导览',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideLeft', duration: 540, easing: 'easeOutCubic' },
  );

  const grid = gridOverlay('fpq-tour-grid', false);
  const kick = kicker('fpq-tour-kicker', '界面导览 · INTERFACE TOUR');
  const title = pageTitle('fpq-tour-title', '界面导览：四个模块，一屏看懂', 1140);
  const num = pageNum('fpq-tour-num', '03 / 10');
  const lead = leadText(
    'fpq-tour-lead',
    '左侧是任务看板示意：四个圆点标出侧栏、任务看板、自动化与报表；点击圆点看要点，再点右侧标签页展开。',
    1150,
  );
  const tourTip = hintTip(
    'fpq-tour-tip',
    '界面导览快捷键提示',
    'F 全屏 · 1 第 1 步 · H 显示提示 · 点击空白收起',
    1280,
    186,
    520,
    30,
    'right',
  );

  // 左侧：界面导览大图 + 四个热点
  const uiImg = img({
    id: 'fpq-tour-ui',
    name: 'FlowPilot 界面导览示意图',
    x: 120,
    y: 228,
    width: 940,
    height: 522,
    assetId: 'fpq-asset-ui',
    fit: 'contain',
    radius: 22,
    alt: 'FlowPilot 界面导览示意图：左侧项目导航侧栏含工作台、任务看板、自动化、报表、成员与团队设置；中间是三列任务看板；下方左侧是自动化规则卡片，右侧是报表缩略图与本周完成 48 项柱状条。',
    border: { color: C.line, width: 2, opacity: 1 },
    shadow: cardShadow,
  });
  const hsSide = hotspot({
    id: 'fpq-tour-hs-side',
    name: '热点 · 侧栏',
    x: 188,
    y: 482,
    width: 52,
    height: 52,
    label: '侧栏',
    tip: '侧栏：项目导航中心——工作台、任务看板、自动化、报表、成员与团队设置。底部可切换到其他项目，常用入口支持固定与拖拽排序。',
    color: C.gold,
    labelColor: C.cream,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 320,
  });
  const hsBoard = hotspot({
    id: 'fpq-tour-hs-board',
    name: '热点 · 任务看板',
    x: 600,
    y: 398,
    width: 52,
    height: 52,
    label: '任务看板',
    tip: '任务看板：待办 / 进行中 / 已完成三列展示任务流，拖拽卡片即可改状态；点击卡片查看负责人、截止日期与优先级，顶部可切换看板 / 列表 / 日历视图。',
    color: C.mint,
    labelColor: C.cream,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 340,
  });
  const hsAuto = hotspot({
    id: 'fpq-tour-hs-auto',
    name: '热点 · 自动化',
    x: 440,
    y: 646,
    width: 52,
    height: 52,
    label: '自动化',
    tip: '自动化：每条规则由「触发 → 条件 → 动作」组成；这里的示例规则是 P0 任务超过 4 小时未更新时通知值班人并创建确认子任务，可一键启停。',
    color: C.coral,
    labelColor: C.cream,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 340,
  });
  const hsReport = hotspot({
    id: 'fpq-tour-hs-report',
    name: '热点 · 报表',
    x: 790,
    y: 646,
    width: 52,
    height: 52,
    label: '报表',
    tip: '报表：自动汇总完成任务数、按时完成率、成员产出与任务来源；可按周 / 月切换，支持定时推送到团队频道与导出快照。',
    color: C.mintLight,
    labelColor: C.cream,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 320,
  });

  const caption = t({
    id: 'fpq-tour-caption',
    name: '界面导览图说明',
    x: 120,
    y: 764,
    width: 940,
    height: 30,
    text: '界面示意图：左侧为项目导航侧栏，中间为三列任务看板，下方为自动化规则条与报表缩略图（教学示意界面）。',
    style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const legend = t({
    id: 'fpq-tour-legend',
    name: '界面导览操作说明',
    x: 120,
    y: 800,
    width: 940,
    height: 28,
    text: '四个热点：侧栏 / 任务看板 / 自动化 / 报表——点击圆点查看职责说明；右侧标签页与下方按钮可联动讲解。',
    style: { fontSize: 16, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 提示音按钮与停止按钮
  const audioBtn = actionBtn({
    id: 'fpq-tour-audio',
    name: '界面导览试听提示音按钮',
    label: '试听提示音',
    x: 120,
    y: 848,
    width: 214,
    height: 46,
    icon: 'music',
    iconPosition: 'left',
    tone: 'dark',
    fontSize: 18,
  });
  interact(audioBtn, 'click', [act.audio('fpq-chime-sparkle', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('fpq-chime-success', false)]);
  addPressFeedback(audioBtn);
  withTip(audioBtn, 'fpq-tour-tip');

  const stopBtn = actionBtn({
    id: 'fpq-tour-stop',
    name: '界面导览停止提示音按钮',
    label: '停止',
    x: 350,
    y: 848,
    width: 170,
    height: 46,
    icon: 'stop',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 18,
  });
  interact(stopBtn, 'click', [act.stopAudio()]);
  addPressFeedback(stopBtn);
  withTip(stopBtn, 'fpq-tour-tip');

  const legendRight = t({
    id: 'fpq-tour-legend-right',
    name: '界面导览补充提示',
    x: 544,
    y: 856,
    width: 516,
    height: 32,
    text: '提示：单击播放星光音，双击播放成功音；右侧按钮可切换当前聚焦模块。',
    style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右侧：四大核心模块标签页
  const moduleTabs = tabs({
    id: 'fpq-tour-tabs',
    name: '四大核心模块标签页',
    x: 1100,
    y: 228,
    width: 700,
    height: 420,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'fpq-tour-tab-side',
        label: '侧栏',
        title: '侧栏 · 项目与模块的导航中心',
        body: '固定入口：工作台 / 任务看板 / 自动化 / 报表 / 成员。\n底部可切换项目与团队，常用入口支持固定与拖拽排序。\n快捷键 Ctrl+K 打开全局搜索，直接跳到任务或项目。',
        icon: 'grid',
      },
      {
        id: 'fpq-tour-tab-board',
        label: '任务看板',
        title: '任务看板 · 三列看清任务流',
        body: '待办 / 进行中 / 已完成三列，拖拽卡片即可改状态。\n卡片显示负责人、截止日期与优先级，点击卡片看详情。\n顶部可一键切换看板、列表与日历三种视图。',
        icon: 'layers',
      },
      {
        id: 'fpq-tour-tab-auto',
        label: '自动化',
        title: '自动化 · 用规则代替追问',
        body: '每条规则 = 触发 + 条件 + 动作，运行时自动写日志。\n例：P0 任务 4 小时未更新 → 通知值班人 → 创建子任务。\n规则可随时启停，支持试运行、失败重试与运行回放。',
        icon: 'zap',
      },
      {
        id: 'fpq-tour-tab-report',
        label: '报表',
        title: '报表 · 数据自动汇总',
        body: '自动统计完成任务数、按时完成率、成员产出与来源。\n支持按周 / 月切换，可设每周一 9:00 定时推送周报。\n示例数据仅用于教学，练习环境里可自由体验各种视图。',
        icon: 'chartBar',
      },
    ],
    style: {
      accent: C.mintDeep,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#E5EEEC',
      activeTabColor: C.mintDeep,
      tabColor: C.body,
      titleColor: C.inkText,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 20,
      fontSize: 18,
      titleSize: 24,
      tabSize: 18,
    },
    shadow: cardShadow,
  });

  // 动态聚焦文本 + 四个模块按钮
  const focusText = t({
    id: 'fpq-tour-focus',
    name: '当前聚焦模块（动态文本）',
    x: 1100,
    y: 664,
    width: 700,
    height: 44,
    text: '当前聚焦模块：{{fpq_focus_module}}',
    background: { type: 'solid', color: C.ink },
    radius: 22,
    padding: 4,
    style: {
      fontSize: 21,
      fontWeight: 700,
      color: C.mint,
      align: 'center',
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
      letterSpacing: 1,
    },
  });

  const moduleDefs = [
    { key: 'side', label: '侧栏', value: '侧栏', x: 1100, width: 162, iconName: 'grid' },
    { key: 'board', label: '任务看板', value: '任务看板', x: 1272, width: 162, iconName: 'layers' },
    { key: 'auto', label: '自动化', value: '自动化', x: 1444, width: 162, iconName: 'zap' },
    { key: 'report', label: '报表', value: '报表', x: 1616, width: 184, iconName: 'chartBar' },
  ];
  const moduleButtons = moduleDefs.map((item, index) => {
    const button = actionBtn({
      id: `fpq-tour-btn-${item.key}`,
      name: `聚焦${item.label}按钮`,
      label: item.label,
      x: item.x,
      y: 722,
      width: item.width,
      height: 46,
      icon: item.iconName,
      iconPosition: 'left',
      tone: index === 0 ? 'dark' : 'ghost',
      fontSize: 17,
    });
    interact(button, 'click', [act.setVar('fpq_focus_module', item.value)]);
    addPressFeedback(button);
    return button;
  });
  interact(moduleButtons[0], 'doubleClick', [act.audio('fpq-chime-click', false)]);
  interact(moduleButtons[1], 'hoverEnter', [act.show('fpq-tour-tip', 'fade')]);
  interact(moduleButtons[1], 'hoverLeave', [act.hide('fpq-tour-tip', 'fade')]);

  const btnHint = t({
    id: 'fpq-tour-btn-hint',
    name: '模块按钮说明',
    x: 1100,
    y: 778,
    width: 700,
    height: 26,
    text: '点击按钮切换「当前聚焦模块」，动态文本会同步变化（变量 fpq_focus_module）。',
    style: { fontSize: 15, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 三个速查小贴士
  const quickTips = [
    {
      id: 'fpq-tour-quick-1',
      x: 1100,
      text: '① 顶部搜索：Ctrl+K 搜任务与项目',
    },
    {
      id: 'fpq-tour-quick-2',
      x: 1336,
      text: '② 右侧详情：看板内改负责人和截止日',
    },
    {
      id: 'fpq-tour-quick-3',
      x: 1572,
      text: '③ 左下规则：随时启停，查看运行记录',
    },
  ].map((item, index) =>
    t({
      id: item.id,
      name: `速查贴士 ${index + 1}`,
      x: item.x,
      y: 812,
      width: index === 2 ? 228 : 226,
      height: 82,
      text: item.text,
      background: { type: 'solid', color: C.mintSoft },
      radius: 14,
      padding: 10,
      style: { fontSize: 15, fontWeight: 600, color: C.body, lineHeight: 1.55, valign: 'middle', wrap: true },
    }),
  );

  const nav = navNodes('fpq-tour', '界面导览 · 侧栏、任务看板、自动化与报表四个核心模块；图上四个圆点可点击查看要点，右侧标签页可展开细节。', 'fpq-tour-tip');
  const footer = footerText('fpq-tour-footer', '界面导览 · 示意图为教学示意，实际界面以当前版本为准 · 四个圆点与右侧标签页可反复点击查看');

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(uiImg, 'slideInLeft', { duration: 600 });
  animate(hsSide, 'fadeIn', { startMode: 'withPrev', delay: 220 });
  animate(hsBoard, 'fadeIn', { startMode: 'withPrev', delay: 300 });
  animate(hsAuto, 'fadeIn', { startMode: 'withPrev', delay: 380 });
  animate(hsReport, 'fadeIn', { startMode: 'withPrev', delay: 460 });
  animate(caption, 'fadeIn');
  animate(legend, 'fadeIn');
  animate(audioBtn, 'fadeIn');
  animate(stopBtn, 'fadeIn', { startMode: 'withPrev', delay: 60 });
  animate(legendRight, 'fadeIn');
  animate(moduleTabs, 'slideInRight', { duration: 600 });
  animate(focusText, 'fadeIn', { startMode: 'withPrev', delay: 180 });
  moduleButtons.forEach((button, index) => {
    animate(button, 'riseIn', { startMode: 'withPrev', delay: 240 + index * 70 });
  });
  animate(btnHint, 'fadeIn');
  quickTips.forEach((tip, index) => {
    animate(tip, 'fadeIn', { startMode: 'withPrev', delay: 120 + index * 70 });
  });
  animate(nav[0], 'fadeIn');
  animate(nav[1], 'fadeIn');
  animate(footer, 'fadeIn');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tourTip,
    uiImg,
    hsSide,
    hsBoard,
    hsAuto,
    hsReport,
    caption,
    legend,
    audioBtn,
    stopBtn,
    legendRight,
    moduleTabs,
    focusText,
    ...moduleButtons,
    btnHint,
    ...quickTips,
    ...nav,
    footer,
  );

  interact(p, 'pageEnter', [act.setVar('fpq_focus_module', '任务看板'), act.wait(700), act.show('fpq-tour-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fpq-page-step1')], { key: '1' });
  interact(p, 'keyDown', [act.show('fpq-tour-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fpq-tour-tip', 'fade')]);

  richNotes(p, {
    minutes: 3,
    script:
      '这一页对着界面示意图讲四个核心模块。请学员先点左侧图上四个圆点：侧栏是导航中心，固定了工作台、任务看板、自动化、报表与成员；任务看板用待办、进行中、已完成三列承接任务流，拖拽卡片就能改状态；自动化用“触发 → 条件 → 动作”搭规则，例如 P0 任务 4 小时未更新就通知值班人并创建确认子任务；报表把完成率、成员产出与任务来源自动汇总。右侧标签页可以逐块展开说明，下面四个按钮会切换「当前聚焦模块」，动态文本同步显示，演示变量与动态文本的配合。底部提示音按钮单击播放星光音、双击播放成功音，可随时停止。',
    goal: '能指着界面说出四个核心模块的位置与职责，并演示标签页切换、热点提示、动态文本与提示音按钮。',
    points: [
      '侧栏：导航中心，切换工作台、任务看板、自动化、报表与成员；Ctrl+K 可全局搜索任务与项目。',
      '任务看板：待办 / 进行中 / 已完成三列，拖拽卡片改状态，点击卡片看负责人、截止日期与优先级。',
      '自动化：触发 → 条件 → 动作；示例规则为 P0 任务 4 小时未更新时通知值班人并创建确认子任务，可随时启停。',
      '报表：自动汇总完成任务数、按时完成率、成员产出与任务来源，支持按周 / 月切换与定时推送。',
      '四个模块按钮会写入变量 fpq_focus_module，上方动态文本实时显示当前聚焦模块；热点圆点与标签页可配合讲解。',
    ],
    question: '如果任务状态在拖拽后没有同步到报表，应该先看哪个模块？',
    answer: '先看任务看板确认卡片状态是否真的改了；再看自动化模块的运行日志，确认是否有规则修改状态或失败重试；最后到报表确认统计口径与刷新时间。',
    operation: '点击左侧示意图四个热点圆点；切换右侧四个标签页；依次点击「侧栏」「任务看板」「自动化」「报表」按钮观察动态文本变化；单击「试听提示音」、双击试听成功音，点「停止」立即停止；按 1 进入第 1 步，按 F 全屏，按 H 显示提示，点击空白画布收起提示。',
    transition: '界面认清了，我们就动手做第 1 步：创建项目并导入任务。',
    board: '四个模块一句话：侧栏找入口，看板看进度，自动化代劳，报表看结果。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 第 1 步：创建项目与导入任务
function buildStep1Page(): Page {
  const p = page(
    'fpq-page-step1',
    '第 1 步：创建项目与导入任务',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideUp', duration: 540, easing: 'easeInOutCubic' },
  );

  const grid = gridOverlay('fpq-step1-grid', false);
  const kick = kicker('fpq-step1-kicker', '第 1 步 · STEP 01 / CREATE PROJECT');
  const title = pageTitle('fpq-step1-title', '第 1 步：创建项目，把任务一次导入', 1140);
  const num = pageNum('fpq-step1-num', '04 / 10');
  const current = t({
    id: 'fpq-step1-current',
    name: '当前步骤（动态文本）',
    x: 1280,
    y: 122,
    width: 520,
    height: 48,
    text: '当前步骤：第 {{fpq_step + 1}} 步 / 共 5 步',
    background: { type: 'solid', color: C.ink },
    radius: 24,
    padding: 4,
    style: {
      fontSize: 22,
      fontWeight: 700,
      color: C.mint,
      align: 'center',
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
      letterSpacing: 1,
    },
  });
  const lead = leadText(
    'fpq-step1-lead',
    '先建项目再导任务：可用模板一键创建，或用命令行与 API 导入 CSV。完成配置填空后，点计时器开始 5 分钟练习。',
    1140,
  );
  const step1Tip = hintTip(
    'fpq-step1-tip',
    '第 1 步快捷键提示',
    'F 全屏 · 1 第 2 步 · H 显示提示 · 点击空白收起',
    1280,
    186,
    520,
    30,
    'right',
  );

  // 五步步骤条
  const stepNames = [
    { title: '创建项目', desc: '用模板或命令行建项\n导入 CSV 任务', icon: 'folder' },
    { title: '拆解任务', desc: '按优先级拆分任务\n明确角色与权限', icon: 'list' },
    { title: '搭建自动化', desc: '配置触发、条件、动作\n调好超时阈值', icon: 'zap' },
    { title: '查看看板', desc: '读懂折线、柱状与环形图\n用指标验证成效', icon: 'chartBar' },
    { title: '发布复盘', desc: '检查清单后发布\n按三问做复盘', icon: 'rocket' },
  ];
  const stepNode = stepper({
    id: 'fpq-step1-stepper',
    name: '五步上手路径步骤条',
    x: 120,
    y: 224,
    width: 1680,
    height: 164,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'fpq_step',
    steps: stepNames.map((item, index) => ({
      id: `fpq-step1-step-${index + 1}`,
      title: item.title,
      desc: item.desc,
      icon: item.icon,
    })),
    style: {
      accent: C.mintDeep,
      doneColor: C.ok,
      lineColor: '#BFD0CC',
      titleColor: C.inkText,
      descColor: C.body,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 20,
      descSize: 15,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 左侧：命令行导入代码块
  const importCode = codeBlock({
    id: 'fpq-step1-code',
    name: '命令行导入任务代码块',
    x: 120,
    y: 404,
    width: 800,
    height: 356,
    language: 'bash',
    filename: '导入任务.sh',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [1, 2, 5, 8, 10],
    code: [
      '# 1) 用模板创建一个季度上线项目',
      'flowpilot init q3-launch --template "季度上线"',
      '',
      '# 2) 用 CSV 批量导入任务（按 owner 分配）',
      'flowpilot import tasks.csv \\',
      '  --project q3-launch \\',
      '  --assignee-by owner \\',
      '  --due-by due_date',
      '',
      '# 3) 导入后检查任务数量与列分组',
      'flowpilot status --project q3-launch',
    ].join('\n'),
    style: {
      background: C.ink,
      headerBg: '#15373F',
      headerColor: C.mint,
      textColor: '#E2F1EE',
      lineNumberColor: '#5F8B86',
      accent: C.gold,
      fontSize: 16,
      lineHeight: 1.5,
      radius: 18,
      padding: 16,
    },
    shadow: cardShadow,
  });

  // 右侧：配置填空
  const configBlank = fillBlank({
    id: 'fpq-step1-blank',
    name: '创建项目配置填空',
    x: 948,
    y: 404,
    width: 852,
    height: 356,
    prefix: '配置填空 · 第 1 题',
    question: '创建项目时补全两项配置：项目名称填写______，负责人填写______。',
    blanks: [
      { id: 'fpq-step1-blank-name', label: '① 项目名称：与命令里的 q3-launch 对应', placeholder: '填项目名称', answers: ['季度上线', '季度上线项目', 'q3-launch'], width: 200 },
      { id: 'fpq-step1-blank-owner', label: '② 负责人：跟进上线进度的角色', placeholder: '填角色名称', answers: ['项目经理', '项目负责人', '负责人'], width: 200 },
    ],
    explanation: '项目名称填「季度上线」（对应 --project q3-launch），负责人填「项目经理」；导入后到任务看板核对任务数量与列分组。',
    correctText: '配置填对了！可以开始导入任务。',
    wrongText: '还有空没填对，看看命令行里的项目名与角色。',
    variableName: 'fpq_config_blank',
    style: {
      questionColor: C.inkText,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: '#F1F7F5',
      inputBorder: '#BFD0CC',
      focusColor: C.mintDeep,
      accent: C.mintDeep,
      correctColor: C.ok,
      wrongColor: C.danger,
      fontSize: 19,
      questionSize: 22,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 左下：5 分钟倒计时
  const practiceTimer = timer({
    id: 'fpq-step1-timer',
    name: '5 分钟建项目倒计时',
    x: 120,
    y: 772,
    width: 360,
    height: 128,
    mode: 'countdown',
    duration: 300,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！先完成配置再继续',
    style: { color: C.inkText, bg: '#FFFFFF', borderColor: C.rule, accent: C.mintDeep, fontSize: 38, radius: 20 },
    shadow: { enabled: false, color: C.ink, blur: 0, offsetX: 0, offsetY: 0, opacity: 0 },
  });

  // 中下：限时练习说明卡
  const practiceCard = group(
    [
      shape('roundRect', {
        id: 'fpq-step1-practice-bg',
        name: '限时练习卡片底板',
        x: 0,
        y: 0,
        width: 400,
        height: 128,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'fpq-step1-practice-title',
        name: '限时练习标题',
        x: 22,
        y: 12,
        width: 356,
        height: 32,
        text: '5 分钟限时练习',
        style: { fontSize: 21, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'fpq-step1-practice-desc',
        name: '限时练习说明',
        x: 22,
        y: 48,
        width: 356,
        height: 72,
        text: '用 5 分钟创建项目并导入示例任务：先点左侧计时器 ▶ 开始，再照着命令行与填空走一遍；卡住时看右侧提速三招。',
        style: { fontSize: 16, fontWeight: 400, color: C.body, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'fpq-step1-practice', name: '限时练习说明卡片', x: 500, y: 772, width: 400, height: 128 },
  );

  // 右下：导入提速三招（可显示 / 隐藏）
  const tipsGroup = group(
    [
      shape('roundRect', {
        id: 'fpq-step1-tips-bg',
        name: '导入提速三招底板',
        x: 0,
        y: 0,
        width: 580,
        height: 128,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'fpq-step1-tips-title',
        name: '提速三招标题',
        x: 20,
        y: 10,
        width: 480,
        height: 32,
        text: '导入提速三招（可隐藏）',
        style: { fontSize: 20, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'fpq-step1-tips-1',
        name: '提速招数 1',
        x: 20,
        y: 46,
        width: 540,
        height: 24,
        text: '① CSV 模板列：标题 / 负责人 / 截止日期 / 优先级',
        style: { fontSize: 15, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
      t({
        id: 'fpq-step1-tips-2',
        name: '提速招数 2',
        x: 20,
        y: 70,
        width: 540,
        height: 24,
        text: '② 重复任务加 --dedupe 去重，避免重复建单',
        style: { fontSize: 15, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
      t({
        id: 'fpq-step1-tips-3',
        name: '提速招数 3',
        x: 20,
        y: 94,
        width: 540,
        height: 24,
        text: '③ 导入后到任务看板检查列分组与负责人',
        style: { fontSize: 15, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
    ],
    { id: 'fpq-step1-tips', name: '导入提速三招（可显隐）', x: 920, y: 772, width: 580, height: 128 },
  );

  // 最右：显隐切换与文档按钮
  const toggleBtn = actionBtn({
    id: 'fpq-step1-toggle',
    name: '显示隐藏提速三招按钮',
    label: '显示 / 隐藏三招',
    x: 1520,
    y: 772,
    width: 280,
    height: 58,
    icon: 'eye',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 19,
  });
  interact(toggleBtn, 'click', [act.toggle('fpq-step1-tips', 'fade')]);
  addPressFeedback(toggleBtn);
  withTip(toggleBtn, 'fpq-step1-tip');

  const docBtn = actionBtn({
    id: 'fpq-step1-doc',
    name: '打开导入文档按钮',
    label: '打开导入文档',
    x: 1520,
    y: 842,
    width: 280,
    height: 58,
    icon: 'arrowUpRight',
    iconPosition: 'left',
    tone: 'mint',
    fontSize: 19,
  });
  interact(docBtn, 'click', [act.url('https://flowpilot.example.com/docs/import', true)]);
  interact(docBtn, 'doubleClick', [act.audio('fpq-chime-click', false)]);
  addPressFeedback(docBtn);
  withTip(docBtn, 'fpq-step1-tip');

  const nav = navNodes('fpq-step1', '第 1 步 · 创建项目并导入任务：选模板或命令行导入 CSV，补全配置填空后点计时器开启 5 分钟限时练习。', 'fpq-step1-tip');
  const footer = footerText('fpq-step1-footer', '第 1 步：创建项目与导入任务 · 命令与模板列均为教学示例 · 先补全填空再开始计时练习，完成后点下一页继续');

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(current, 'fadeIn', { startMode: 'withPrev', delay: 120 });
  animate(lead, 'fadeIn');
  animate(stepNode, 'slideInLeft', { duration: 600 });
  animate(importCode, 'riseIn', { startMode: 'withPrev', delay: 140 });
  animate(configBlank, 'riseIn', { startMode: 'withPrev', delay: 220 });
  animate(practiceTimer, 'zoomIn');
  animate(practiceCard, 'riseIn', { startMode: 'withPrev', delay: 100 });
  animate(tipsGroup, 'riseIn', { startMode: 'withPrev', delay: 180 });
  animate(toggleBtn, 'fadeIn');
  animate(docBtn, 'fadeIn');
  animate(nav[0], 'fadeIn');
  animate(nav[1], 'fadeIn');
  animate(footer, 'fadeIn');

  add(
    p,
    grid,
    kick,
    title,
    num,
    current,
    lead,
    step1Tip,
    stepNode,
    importCode,
    configBlank,
    practiceTimer,
    practiceCard,
    tipsGroup,
    toggleBtn,
    docBtn,
    ...nav,
    footer,
  );

  interact(p, 'pageEnter', [act.setVar('fpq_step', '0'), act.wait(700), act.show('fpq-step1-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fpq-page-step2')], { key: '1' });
  interact(p, 'keyDown', [act.show('fpq-step1-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fpq-step1-tip', 'fade')]);

  richNotes(p, {
    minutes: 3,
    script:
      '进入第 1 步：创建项目与导入任务。上方步骤条是全程的五步地图，点击任意一步可以预览，右上角动态文本会同步显示当前是第几步。左边命令行演示三件事：用 flowpilot init 按「季度上线」模板建项目，用 flowpilot import 把 tasks.csv 批量导入并按 owner 分配负责人，最后用 flowpilot status 检查导入结果。请学员完成右侧两道配置填空：项目名称填「季度上线」，负责人填「项目经理」，填完点提交检查。然后点左下角计时器开始 5 分钟练习；遇到问题可以点「显示 / 隐藏三招」看导入技巧，或打开导入文档查模板列说明。',
    goal: '能独立完成“创建项目 → 导入任务 → 校验结果”三步，并正确填写项目名称与负责人两项配置。',
    points: [
      '步骤条是全程五步地图：创建项目 → 拆解任务 → 搭建自动化 → 查看看板 → 发布复盘，点击可切换并写入变量 fpq_step。',
      '命令一 flowpilot init：按「季度上线」模板创建项目 q3-launch，模板自带字段、三列看板与三条示例规则。',
      '命令二 flowpilot import：把 tasks.csv 按 owner 列分配负责人、按 due_date 列设置截止日期，重复任务可加 --dedupe 去重。',
      '命令三 flowpilot status：导入后核对任务数量与列分组；再到看板确认负责人与截止日期是否正确。',
      '配置填空两项：项目名称「季度上线」、负责人「项目经理」；计时器用于把练习控制在 5 分钟内。',
    ],
    question: '导入完成后，为什么还要跑一次 flowpilot status 再到看板核对？',
    answer: 'status 能快速确认导入的任务数量与字段映射有没有出错；看板能直观看到每列分组、负责人和截止日期是否符合预期，避免把错误数据带进后面的自动化规则。',
    operation: '点击步骤条任意步骤观察右上角动态文本；完成右侧两道配置填空并提交；点「显示 / 隐藏三招」演示显隐切换（变量与节点切换）；点「打开导入文档」体验跳转；点计时器 ▶ 开始 5 分钟倒计时；按 1 进入第 2 步，按 F 全屏，按 H 显示提示，点击空白收起。',
    transition: '项目建好、任务导进来之后，下一步是把任务拆清楚并分给合适的人。',
    board: '第 1 步口诀：init 建项目，import 导任务，status 做校验。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 第 2 步：拆解任务与分配角色
function buildStep2Page(): Page {
  const p = page(
    'fpq-page-step2',
    '第 2 步：拆解任务与分配角色',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'zoom', duration: 560, easing: 'easeInOutCubic' },
  );

  const grid = gridOverlay('fpq-step2-grid', false);
  const kick = kicker('fpq-step2-kicker', '第 2 步 · STEP 02 / BREAK DOWN & ASSIGN');
  const title = pageTitle('fpq-step2-title', '第 2 步：拆解任务，把对的人放到对的位置', 1400);
  const num = pageNum('fpq-step2-num', '05 / 10');
  const lead = leadText(
    'fpq-step2-lead',
    '先拆任务再排优先级：左侧拖动排序上线任务，右侧把角色与权限配对，下方看板预览与视图切换可随时演示。',
    1050,
  );
  const step2Tip = hintTip(
    'fpq-step2-tip',
    '第 2 步快捷键提示',
    'F 全屏 · 1 第 3 步 · 2 回第 1 步 · H 提示 · 点击空白收起',
    1180,
    186,
    620,
    30,
    'right',
  );

  // 左上：任务优先级拖拽排序
  const taskSort = sortable({
    id: 'fpq-step2-sort',
    name: 'Q3 上线任务优先级排序',
    x: 120,
    y: 228,
    width: 800,
    height: 400,
    prompt: '拖拽排序：按优先级从高到低排列 Q3 上线任务',
    items: [
      { id: 'fpq-step2-sort-1', text: '修复支付回调超时（阻塞上线）' },
      { id: 'fpq-step2-sort-2', text: '完成权限矩阵评审（阻塞开发）' },
      { id: 'fpq-step2-sort-3', text: '补全数据报表字段（影响验收）' },
      { id: 'fpq-step2-sort-4', text: '更新帮助中心截图（可并行）' },
    ],
    correctOrder: ['fpq-step2-sort-1', 'fpq-step2-sort-2', 'fpq-step2-sort-3', 'fpq-step2-sort-4'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'fpq_task_order',
    explanation: '先修阻塞上线的支付回调，再评审阻塞开发的权限矩阵，然后补报表字段，最后更新可并行的帮助截图。',
    correctText: '优先级排序正确！先处理阻塞上线与开发的任务。',
    wrongText: '顺序还不对：先处理阻塞上线与开发的，再处理影响验收与可并行的。',
    style: {
      promptColor: C.inkText,
      itemBg: C.card,
      itemBorder: '#BFD0CC',
      itemTextColor: C.inkText,
      activeBg: C.mintSoft,
      activeBorder: C.mintDeep,
      correctColor: C.ok,
      wrongColor: C.danger,
      accent: C.mintDeep,
      fontSize: 19,
      radius: 14,
    },
    shadow: cardShadow,
  });

  // 右上：角色与权限连线配对
  const roleMatch = matching({
    id: 'fpq-step2-match',
    name: '角色与权限连线配对',
    x: 948,
    y: 228,
    width: 852,
    height: 420,
    prompt: '连线配对：把角色与它拥有的权限对应起来',
    leftTitle: '角色',
    rightTitle: '权限',
    pairs: [
      { id: 'fpq-step2-pair-1', left: '项目负责人', right: '创建项目、分配任务与设置截止日期' },
      { id: 'fpq-step2-pair-2', left: '项目成员', right: '更新自己的任务状态与评论' },
      { id: 'fpq-step2-pair-3', left: '自动化管理员', right: '新建、启停与调试自动化规则' },
      { id: 'fpq-step2-pair-4', left: '访客', right: '只读查看看板与报表' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'fpq_role_match',
    explanation: '角色与权限一一对应：负责人管项目与分配，成员管自己的任务，自动化管理员管规则，访客只读。',
    correctText: '配对全部正确！权限边界清晰。',
    wrongText: '有配对不正确，再检查一下权限边界。',
    style: {
      promptColor: C.inkText,
      textColor: C.inkText,
      cardBg: C.card,
      cardBorder: C.rule,
      activeColor: C.mintSoft,
      correctColor: C.ok,
      wrongColor: C.danger,
      accent: C.mintDeep,
      fontSize: 18,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 左下：看板视图预览（三列任务状态 + WIP 限制热点）
  const boardColumns = [
    { key: 'todo', label: '待办', x: 24, tasks: ['修复支付回调超时', '权限矩阵评审'] },
    { key: 'doing', label: '进行中', x: 284, tasks: ['自动化规则联调', '邀请测试成员'] },
    { key: 'done', label: '已完成', x: 544, tasks: ['项目模板初始化', 'CSV 任务导入'] },
  ];
  const boardChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'fpq-step2-board-bg',
      name: '看板视图预览底板',
      x: 0,
      y: 0,
      width: 800,
      height: 250,
      radius: 22,
      fill: { type: 'solid', color: C.card },
      stroke: { color: C.rule, width: 2 },
      shadow: cardShadow,
    }),
    t({
      id: 'fpq-step2-board-title',
      name: '看板视图预览标题',
      x: 24,
      y: 12,
      width: 430,
      height: 36,
      text: '看板视图预览 · 三列任务状态',
      style: { fontSize: 22, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
    }),
    t({
      id: 'fpq-step2-board-sub',
      name: '看板视图预览提示',
      x: 470,
      y: 16,
      width: 190,
      height: 28,
      text: '示例任务 · 演示数据',
      style: { fontSize: 14, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ];
  boardColumns.forEach((col) => {
    boardChildren.push(
      shape('roundRect', {
        id: `fpq-step2-col-${col.key}-bg`,
        name: `${col.label}列底板`,
        x: col.x,
        y: 60,
        width: 232,
        height: 134,
        radius: 14,
        fill: { type: 'solid', color: '#F1F7F5' },
      }),
      t({
        id: `fpq-step2-col-${col.key}-label`,
        name: `${col.label}列标题`,
        x: col.x + 14,
        y: 66,
        width: 200,
        height: 28,
        text: `${col.label} · ${col.tasks.length}`,
        style: { fontSize: 16, fontWeight: 700, color: C.mintDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    );
    col.tasks.forEach((task, taskIndex) => {
      boardChildren.push(
        t({
          id: `fpq-step2-col-${col.key}-task-${taskIndex + 1}`,
          name: `${col.label}任务 ${taskIndex + 1}`,
          x: col.x + 14,
          y: 100 + taskIndex * 42,
          width: 204,
          height: 34,
          text: task,
          background: { type: 'solid', color: C.card },
          radius: 9,
          padding: 8,
          style: { fontSize: 14, fontWeight: 600, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      );
    });
  });
  boardChildren.push(
    t({
      id: 'fpq-step2-board-note',
      name: '看板视图说明',
      x: 24,
      y: 204,
      width: 760,
      height: 32,
      text: '看板按状态分列，适合每日站会逐列过任务；列表适合周末排期，日历适合发布前检查里程碑冲突。',
      style: { fontSize: 15, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
    }),
    hotspot({
      id: 'fpq-step2-hs-wip',
      name: '热点 · WIP 限制',
      x: 726,
      y: 12,
      width: 46,
      height: 46,
      label: 'WIP 限制',
      tip: 'WIP 限制：进行中的任务建议不超过 3 个；超出时先完成再开启新任务，避免多线并行导致延期。',
      color: C.coral,
      labelColor: C.inkText,
      labelPosition: 'left',
      pulse: true,
      tipWidth: 320,
    }),
  );
  const boardPreview = group(boardChildren, {
    id: 'fpq-step2-board',
    name: '看板视图预览（三列）',
    x: 120,
    y: 644,
    width: 800,
    height: 250,
  });

  // 右下：拆解三问翻转卡
  const breakdownFlip = flip({
    id: 'fpq-step2-flip',
    name: '拆解任务三问翻转卡',
    x: 948,
    y: 664,
    width: 380,
    height: 230,
    radius: 22,
    titleSize: 21,
    bodySize: 15,
    hint: '点击翻面看拆解三问',
    front: {
      title: '为什么先拆任务，再排优先级？',
      body: '任务颗粒度太大时优先级没有意义：先拆到 1 天内能完成，再决定先做哪一件。',
      background: C.card,
      color: C.inkText,
      accent: C.mintDeep,
    },
    back: {
      title: '拆解三问',
      body: '① 完成的标准是什么？\n② 谁负责、多久能完成？\n③ 被谁依赖、卡住会影响谁？',
      background: C.ink,
      color: C.cream,
      accent: C.mint,
    },
    shadow: cardShadow,
  });

  // 右下：视图切换动态文本与按钮
  const viewText = t({
    id: 'fpq-step2-view-text',
    name: '当前视图（动态文本）',
    x: 1360,
    y: 664,
    width: 440,
    height: 52,
    text: '当前视图：{{fpq_board_view}}',
    background: { type: 'solid', color: C.ink },
    radius: 24,
    padding: 4,
    style: {
      fontSize: 21,
      fontWeight: 700,
      color: C.mint,
      align: 'center',
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
      letterSpacing: 1,
    },
  });
  const viewDefs = [
    { key: 'board', label: '看板', value: '看板视图', x: 1360, width: 136, iconName: 'layers' },
    { key: 'list', label: '列表', value: '列表视图', x: 1508, width: 136, iconName: 'list' },
    { key: 'calendar', label: '日历', value: '日历视图', x: 1656, width: 144, iconName: 'calendar' },
  ];
  const viewButtons = viewDefs.map((item, index) => {
    const button = actionBtn({
      id: `fpq-step2-view-${item.key}`,
      name: `切换${item.label}视图按钮`,
      label: item.label,
      x: item.x,
      y: 728,
      width: item.width,
      height: 46,
      icon: item.iconName,
      iconPosition: 'left',
      tone: index === 0 ? 'dark' : 'ghost',
      fontSize: 17,
    });
    interact(button, 'click', [act.setVar('fpq_board_view', item.value)]);
    addPressFeedback(button);
    withTip(button, 'fpq-step2-tip');
    return button;
  });
  interact(viewButtons[2], 'doubleClick', [act.audio('fpq-chime-click', false)]);

  const viewHint = t({
    id: 'fpq-step2-view-hint',
    name: '视图切换说明',
    x: 1360,
    y: 782,
    width: 440,
    height: 28,
    text: '点击切换视图：看板看状态流，列表看排期，日历看截止日。',
    style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const viewNote = t({
    id: 'fpq-step2-view-note',
    name: '视图使用建议',
    x: 1360,
    y: 818,
    width: 440,
    height: 76,
    text: '提示：示例项目默认用看板视图；周会前切到列表核对排期，发布前切到日历检查里程碑冲突；切换后动态文本会同步显示当前视图。',
    background: { type: 'solid', color: C.card },
    radius: 16,
    padding: 10,
    style: { fontSize: 15, fontWeight: 500, color: C.body, lineHeight: 1.55, valign: 'middle', wrap: true },
  });

  const nav = navNodes('fpq-step2', '第 2 步 · 拖拽排序上线任务、配对角色权限、翻看拆解三问并切换看板视图，全部内容均为教学示例。', 'fpq-step2-tip');
  const footer = footerText('fpq-step2-footer', '第 2 步：拆解任务与分配角色 · 任务内容与权限矩阵为教学示例 · 排序与配对结果会写入变量，可随时重置重来');

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(taskSort, 'slideInLeft', { duration: 600 });
  animate(roleMatch, 'slideInRight', { duration: 600, startMode: 'withPrev', delay: 120 });
  animate(boardPreview, 'riseIn', { startMode: 'withPrev', delay: 240 });
  animate(breakdownFlip, 'riseIn', { startMode: 'withPrev', delay: 320 });
  animate(viewText, 'fadeIn', { startMode: 'withPrev', delay: 380 });
  viewButtons.forEach((button, index) => {
    animate(button, 'riseIn', { startMode: 'withPrev', delay: 440 + index * 70 });
  });
  animate(viewHint, 'fadeIn');
  animate(viewNote, 'fadeIn');
  animate(nav[0], 'fadeIn');
  animate(nav[1], 'fadeIn');
  animate(footer, 'fadeIn');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    step2Tip,
    taskSort,
    roleMatch,
    boardPreview,
    breakdownFlip,
    viewText,
    ...viewButtons,
    viewHint,
    viewNote,
    ...nav,
    footer,
  );

  interact(p, 'pageEnter', [act.setVar('fpq_board_view', '看板视图'), act.wait(700), act.show('fpq-step2-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fpq-page-step3')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fpq-page-step1')], { key: '2' });
  interact(p, 'keyDown', [act.show('fpq-step2-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fpq-step2-tip', 'fade')]);

  richNotes(p, {
    minutes: 3,
    script:
      '第 2 步做两件事：拆任务、分角色。先看左上角四张任务卡，请学员拖动排序：修复支付回调超时阻塞上线，必须放第一；权限矩阵评审阻塞开发，排第二；数据报表字段影响验收，排第三；帮助中心截图可以并行，放最后。右边是角色与权限的连线配对，请把项目负责人、项目成员、自动化管理员、访客和四条权限一一连起来，核心原则是“能改什么就只给什么权限”。下方看板预览展示三列任务状态，点右上角 WIP 限制热点，说明进行中任务最好不超过 3 个。最后用「看板 / 列表 / 日历」三个按钮切换视图，上方动态文本会同步显示当前视图。',
    goal: '能按优先级对上线任务排序，把四个角色与权限正确配对，并说清看板、列表、日历三种视图的适用场景。',
    points: [
      '优先级判断标准：先处理阻塞上线与阻塞开发的任务，再处理影响验收的任务，可并行的任务放最后。',
      '拆解三问：完成标准是什么、谁负责且多久能完成、被谁依赖以及卡住会影响谁；颗粒度控制在 1 天内可完成。',
      '角色权限配对：项目负责人管创建与分配，项目成员管自己的任务，自动化管理员管规则，访客只读——最小权限原则。',
      'WIP 限制：进行中任务建议不超过 3 个，超出时先完成再开启新任务，避免多线并行导致延期。',
      '看板看状态流、列表看排期、日历看截止日与里程碑；三个视图按钮会写入变量 fpq_board_view 并驱动动态文本。',
    ],
    question: '如果把“更新帮助中心截图”排在第一位，会带来什么影响？',
    answer: '它会占用本周最宝贵的时段，却既不阻塞上线也不阻塞开发；真正会卡住上线的支付回调与权限评审被推迟，整体发布节奏就会被打乱。',
    operation: '拖动左侧四张任务卡并点检查；在右侧依次连线四组角色与权限；点击看板预览右上角「WIP 限制」热点；点「看板 / 列表 / 日历」按钮观察动态文本变化；双击「日历」按钮可试听提示音；按 1 进入第 3 步，按 2 返回第 1 步，按 F 全屏，按 H 提示，点击空白收起。',
    transition: '任务分好了，接下来让系统替我们盯进度——进入第 3 步，搭建自动化规则。',
    board: '分配口诀：先拆小，再排急；给最小权限，留最大空间。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 第 3 步：搭建自动化规则
function buildStep3Page(): Page {
  const p = page(
    'fpq-page-step3',
    '第 3 步：搭建自动化规则',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'blinds', duration: 560, easing: 'easeInOutCubic' },
  );

  const grid = gridOverlay('fpq-step3-grid', false);
  const kick = kicker('fpq-step3-kicker', '第 3 步 · STEP 03 / AUTOMATION RULES');
  const title = pageTitle('fpq-step3-title', '第 3 步：搭自动化规则，让任务自己流转', 1000);
  const num = pageNum('fpq-step3-num', '06 / 10');
  const summary = t({
    id: 'fpq-step3-summary',
    name: '规则三要素速记',
    x: 1140,
    y: 108,
    width: 460,
    height: 64,
    text: '规则三要素：触发 → 条件 → 动作；先写清楚再动手，调阈值时留意条件分支与徽标切换。',
    background: { type: 'solid', color: C.mintSoft },
    radius: 16,
    padding: 10,
    style: { fontSize: 16, fontWeight: 600, color: C.mintDeep, lineHeight: 1.5, valign: 'middle', wrap: true },
  });
  const lead = leadText(
    'fpq-step3-lead',
    '规则 = 触发 + 条件 + 动作。左侧读 JSON，中间排序三要素并补全填空，右侧滑阈值看条件分支，最后做随堂小测。',
    1040,
  );
  const step3Tip = hintTip(
    'fpq-step3-tip',
    '第 3 步快捷键提示',
    'F 全屏 · 1 第 4 步 · 2 回第 2 步 · H 提示 · 点击空白收起',
    1180,
    186,
    620,
    30,
    'right',
  );

  // 左列：JSON 规则代码块 + 规则顺序排序
  const ruleCode = codeBlock({
    id: 'fpq-step3-code',
    name: 'P0 超时升级规则 JSON 代码块',
    x: 120,
    y: 228,
    width: 540,
    height: 316,
    language: 'json',
    filename: 'p0-escalation.json',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [2, 3, 5, 9, 10],
    code: [
      '{',
      '  "name": "P0 超时升级",',
      '  "trigger": { "type": "task.updated", "every": "hour" },',
      '  "conditions": [',
      '    { "field": "priority", "op": "eq", "value": "P0" },',
      '    { "field": "idleHours", "op": "gte", "value": 4 }',
      '  ],',
      '  "actions": [',
      '    { "type": "notify", "to": "on-call", "channel": "im" },',
      '    { "type": "createTask", "title": "确认进度" }',
      '  ]',
      '}',
    ].join('\n'),
    style: {
      background: C.ink,
      headerBg: '#15373F',
      headerColor: C.mint,
      textColor: '#E2F1EE',
      lineNumberColor: '#5F8B86',
      accent: C.gold,
      fontSize: 14,
      lineHeight: 1.32,
      radius: 18,
      padding: 12,
    },
    shadow: cardShadow,
  });
  const codeNote = t({
    id: 'fpq-step3-code-note',
    name: 'JSON 规则说明',
    x: 120,
    y: 550,
    width: 540,
    height: 44,
    text: 'JSON 三要素：trigger 负责触发、conditions 负责条件判断、actions 负责执行动作，支持多条件与多动作组合。',
    style: { fontSize: 14, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true },
  });

  const ruleSort = sortable({
    id: 'fpq-step3-sort',
    name: '自动化规则执行顺序排序',
    x: 120,
    y: 606,
    width: 540,
    height: 294,
    prompt: '拖拽排序：自动化规则的执行顺序',
    items: [
      { id: 'fpq-step3-sort-1', text: '触发：任务更新后每小时检查一次' },
      { id: 'fpq-step3-sort-2', text: '条件：优先级为 P0 且超过 4 小时未更新' },
      { id: 'fpq-step3-sort-3', text: '动作：通知值班负责人并创建确认子任务' },
    ],
    correctOrder: ['fpq-step3-sort-1', 'fpq-step3-sort-2', 'fpq-step3-sort-3'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'fpq_auto_order',
    explanation: '先由触发事件启动，再判断条件，最后执行动作。',
    correctText: '顺序正确！触发 → 条件 → 动作。',
    wrongText: '顺序不对：规则先触发，再判断，最后才执行动作。',
    style: {
      promptColor: C.inkText,
      itemBg: C.card,
      itemBorder: '#BFD0CC',
      itemTextColor: C.inkText,
      activeBg: C.mintSoft,
      activeBorder: C.mintDeep,
      correctColor: C.ok,
      wrongColor: C.danger,
      accent: C.mintDeep,
      fontSize: 17,
      radius: 14,
    },
    shadow: cardShadow,
  });

  // 中列上：阈值滑块 + 动态文本 + 条件分支
  const evalBtn = actionBtn({
    id: 'fpq-step3-eval',
    name: '评估阈值等级按钮',
    label: '评估等级',
    x: 22,
    y: 206,
    width: 180,
    height: 44,
    icon: 'shield',
    iconPosition: 'left',
    tone: 'dark',
    fontSize: 17,
  });
  interact(evalBtn, 'click', [
    act.wait(140),
    act.branch(
      when('fpq_threshold', 'lte', '4'),
      [
        act.setVar('fpq_auto_level', '严格'),
        act.show('fpq-step3-badge-tight', 'pop'),
        act.hide('fpq-step3-badge-loose', 'fade'),
        act.audio('fpq-chime-alert', false),
      ],
      [
        act.setVar('fpq_auto_level', '宽松'),
        act.show('fpq-step3-badge-loose', 'pop'),
        act.hide('fpq-step3-badge-tight', 'fade'),
        act.audio('fpq-chime-sparkle', false),
      ],
    ),
  ]);
  addPressFeedback(evalBtn);
  withTip(evalBtn, 'fpq-step3-tip');

  const resetBtn = actionBtn({
    id: 'fpq-step3-reset',
    name: '重置阈值为 4 小时按钮',
    label: '重置为 4 小时',
    x: 212,
    y: 206,
    width: 190,
    height: 44,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 16,
  });
  interact(resetBtn, 'click', [
    act.setVar('fpq_threshold', '4'),
    act.setVar('fpq_auto_level', '待评估'),
    act.hide('fpq-step3-badge-tight', 'fade'),
    act.hide('fpq-step3-badge-loose', 'fade'),
    act.audio('fpq-chime-click', false),
  ]);
  addPressFeedback(resetBtn);
  withTip(resetBtn, 'fpq-step3-tip');

  const thresholdCard = group(
    [
      shape('roundRect', {
        id: 'fpq-step3-threshold-bg',
        name: '阈值设置卡片底板',
        x: 0,
        y: 0,
        width: 540,
        height: 284,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'fpq-step3-threshold-title',
        name: '阈值卡片标题',
        x: 22,
        y: 12,
        width: 496,
        height: 34,
        text: '触发阈值：任务多久没更新就升级？',
        style: { fontSize: 20, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'fpq-step3-threshold-sub',
        name: '阈值卡片说明',
        x: 22,
        y: 46,
        width: 496,
        height: 24,
        text: '拖动滑块调 1–24 小时，点「评估等级」看条件分支如何给出结论。',
        style: { fontSize: 14, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      slider({
        id: 'fpq-step3-slider',
        name: '超时升级阈值滑块',
        x: 22,
        y: 78,
        width: 496,
        height: 80,
        label: '超时阈值',
        min: 1,
        max: 24,
        step: 1,
        value: 4,
        unit: ' 小时',
        decimals: 0,
        showValue: true,
        variableName: 'fpq_threshold',
        syncFromVariable: true,
        trackColor: C.track,
        fillColor: C.mintDeep,
        thumbColor: C.gold,
        textColor: C.inkText,
        fontSize: 17,
      }),
      t({
        id: 'fpq-step3-threshold-text',
        name: '阈值动态文本',
        x: 22,
        y: 162,
        width: 330,
        height: 40,
        text: '超过 {{fpq_threshold}} 小时未更新 → 自动升级',
        background: { type: 'solid', color: C.mintSoft },
        radius: 12,
        padding: 6,
        style: { fontSize: 15, fontWeight: 600, color: C.mintDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fpq-step3-badge-tight',
        name: '严格模式徽章（初始隐藏）',
        x: 368,
        y: 162,
        width: 150,
        height: 40,
        text: '严格模式 · ≤4 小时',
        visible: false,
        background: { type: 'solid', color: C.okSoft },
        radius: 12,
        padding: 4,
        style: { fontSize: 14, fontWeight: 700, color: C.okDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fpq-step3-badge-loose',
        name: '宽松模式徽章（初始隐藏）',
        x: 368,
        y: 162,
        width: 150,
        height: 40,
        text: '宽松模式 · >4 小时',
        visible: false,
        background: { type: 'solid', color: C.goldSoft },
        radius: 12,
        padding: 4,
        style: { fontSize: 14, fontWeight: 700, color: C.goldDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      evalBtn,
      resetBtn,
      t({
        id: 'fpq-step3-eval-note',
        name: '评估规则说明',
        x: 22,
        y: 254,
        width: 496,
        height: 22,
        text: '评估规则：≤4 小时为严格模式、>4 小时为宽松模式；重置会写回 4 并收起徽章。',
        style: { fontSize: 13, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'fpq-step3-threshold', name: '触发阈值设置卡片', x: 680, y: 228, width: 540, height: 284 },
  );

  // 中列下：规则三要素填空
  const ruleBlank = fillBlank({
    id: 'fpq-step3-blank',
    name: '自动化规则三要素填空',
    x: 680,
    y: 526,
    width: 540,
    height: 374,
    prefix: '规则填空 · 第 2 题',
    question: '补全：先由______触发，条件通过后再执行______。',
    blanks: [
      { id: 'fpq-step3-blank-1', label: '① 启动规则的事件', placeholder: '填两个字', answers: ['触发', '触发事件', '触发器'], width: 160 },
      { id: 'fpq-step3-blank-2', label: '② 条件通过后执行的操作', placeholder: '填两个字', answers: ['动作', '执行动作', '自动化动作'], width: 160 },
    ],
    explanation: '触发负责启动规则，条件决定是否继续，动作完成通知与建单。',
    correctText: '三要素补全了！触发、条件、动作缺一不可。',
    wrongText: '还有空没填对：想想规则从哪里开始、最后做什么。',
    variableName: 'fpq_auto_blank',
    style: {
      questionColor: C.inkText,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: '#F1F7F5',
      inputBorder: '#BFD0CC',
      focusColor: C.mintDeep,
      accent: C.mintDeep,
      correctColor: C.ok,
      wrongColor: C.danger,
      fontSize: 19,
      questionSize: 19,
      radius: 20,
    },
    shadow: cardShadow,
  });

  // 右列上：随堂小测
  const autoQuiz = quiz({
    id: 'fpq-step3-quiz',
    name: '自动化规则随堂小测',
    x: 1240,
    y: 228,
    width: 560,
    height: 456,
    prefix: '随堂小测',
    question: 'P0 超时 4 小时，第一条规则该做什么？',
    options: [
      { id: 'fpq-step3-quiz-a', text: '只在群里发一条提醒消息', correct: false },
      { id: 'fpq-step3-quiz-b', text: '通知值班负责人并创建确认子任务', correct: true },
      { id: 'fpq-step3-quiz-c', text: '自动把任务标记为已完成', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    explanation: '先通知值班负责人保证时效，再创建子任务把处理落到人；不要自动关任务，也别把 P0 拖到例会。',
    correctText: '答对了！先通知再建单，时效与责任都到位。',
    wrongText: '再想想：P0 需要有人立刻接手，而不是被自动关掉。',
    variableName: 'fpq_quiz_auto',
    style: {
      questionColor: C.inkText,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F5F8F7',
      optionHoverBg: C.mintSoft,
      accent: C.mintDeep,
      correctColor: C.ok,
      wrongColor: C.danger,
      fontSize: 18,
      questionSize: 24,
      radius: 20,
    },
    shadow: cardShadow,
  });

  // 右列下：自动化流程图 SVG 与说明
  const flowImg = img({
    id: 'fpq-step3-flow',
    name: '自动化流程图解',
    x: 1240,
    y: 698,
    width: 560,
    height: 160,
    assetId: 'fpq-asset-flow',
    fit: 'contain',
    radius: 16,
    alt: '自动化流程图解：触发（任务更新事件、每小时超时检查）经过条件判断（优先级 P0、空闲时长 ≥4 小时）后执行动作（通知值班负责人、创建确认子任务、回写看板），全过程写入运行日志，并有一条超时升级分支通知组长。',
    border: { color: C.line, width: 2, opacity: 1 },
    shadow: cardShadow,
  });
  const flowNote = t({
    id: 'fpq-step3-flow-note',
    name: '流程图说明',
    x: 1240,
    y: 864,
    width: 560,
    height: 28,
    text: '流程图：触发 → 条件 → 动作 → 日志，超时自动升级并置顶。',
    style: { fontSize: 15, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const nav = navNodes('fpq-step3', '第 3 步 · 触发 → 条件 → 动作：读规则、排三要素、补全填空，再滑阈值看条件分支，规则与阈值均为教学示例。', 'fpq-step3-tip');
  const footer = footerText('fpq-step3-footer', '第 3 步：搭建自动化规则 · JSON 规则与阈值分级为教学示例 · 拖动阈值观察条件分支与徽标变化，可点重置恢复');

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(summary, 'fadeIn', { startMode: 'withPrev', delay: 120 });
  animate(lead, 'fadeIn');
  animate(ruleCode, 'riseIn', { startMode: 'withPrev', delay: 100 });
  animate(codeNote, 'fadeIn');
  animate(ruleSort, 'slideInLeft', { startMode: 'withPrev', delay: 160 });
  animate(thresholdCard, 'riseIn', { startMode: 'withPrev', delay: 220 });
  animate(ruleBlank, 'riseIn', { startMode: 'withPrev', delay: 300 });
  animate(autoQuiz, 'slideInRight', { startMode: 'withPrev', delay: 260 });
  animate(flowImg, 'riseIn', { startMode: 'withPrev', delay: 360 });
  animate(flowNote, 'fadeIn');
  animate(nav[0], 'fadeIn');
  animate(nav[1], 'fadeIn');
  animate(footer, 'fadeIn');

  add(
    p,
    grid,
    kick,
    title,
    num,
    summary,
    lead,
    step3Tip,
    ruleCode,
    codeNote,
    ruleSort,
    thresholdCard,
    ruleBlank,
    autoQuiz,
    flowImg,
    flowNote,
    ...nav,
    footer,
  );

  interact(p, 'pageEnter', [
    act.setVar('fpq_threshold', '4'),
    act.setVar('fpq_auto_level', '待评估'),
    act.wait(700),
    act.show('fpq-step3-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fpq-page-step4')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fpq-page-step2')], { key: '2' });
  interact(p, 'keyDown', [act.show('fpq-step3-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fpq-step3-tip', 'fade')]);

  richNotes(p, {
    minutes: 3,
    script:
      '第 3 步是整门课的核心：搭自动化规则。一条规则只有三件事——触发、条件、动作。左边 JSON 里，trigger 是每小时检查一次任务更新，conditions 判断“优先级是 P0 且空闲超过 4 小时”，actions 是通知值班负责人并创建确认子任务。请学员先完成中间的拖拽排序：触发 → 条件 → 动作，顺序错规则不会生效；再补全下面填空。然后滑动阈值滑块：阈值调到 4 小时以内点「评估等级」，会走严格模式分支并响警示音；调到 5 小时以上再点，会走宽松模式分支并响星光音——这就是条件分支的实际效果。最后完成右侧小测：P0 超时应该通知值班人并建单，而不是自动关任务。',
    goal: '能读懂并写出“触发 + 条件 + 动作”的规则结构，用滑块与条件分支演示阈值变化，并独立完成规则小测。',
    points: [
      '规则三要素：trigger 触发（任务更新、定时检查、手动运行）、conditions 条件（字段 + 比较符 + 阈值）、actions 动作（通知、建单、回写）。',
      '执行顺序固定为触发 → 条件 → 动作；顺序错乱或条件写反，规则就不会按预期生效。',
      '阈值滑块写入变量 fpq_threshold，动态文本同步显示；点「评估等级」用 branch 判断 ≤4 小时为严格模式、>4 小时为宽松模式。',
      'P0 超时第一条规则：通知值班负责人并创建确认子任务，保证时效与责任落地；不要自动关闭任务，也不要拖到例会。',
      '流程图与 JSON 对应：所有动作都会写入运行日志，支持失败自动重试与超时升级分支。',
    ],
    question: '如果把阈值从 4 小时调到 8 小时，会发生什么变化？',
    answer: '点「评估等级」会从严格模式分支切到宽松模式分支：任务空闲超过 8 小时才触发升级，提醒更少但风险暴露更慢；P0 任务建议保持 4 小时以内的严格阈值。',
    operation: '拖动左侧规则三要素卡片并检查；滑动中间阈值滑块后点「评估等级」分别体验严格 / 宽松两个分支；点「重置为 4 小时」清空徽章；完成中间规则填空与右侧小测；按 1 进入第 4 步，按 2 返回第 2 步，按 F 全屏，按 H 提示，点击空白收起。',
    transition: '规则搭好了，怎么知道它真的省了时间？进入第 4 步，用数据看板验证成效。',
    board: '规则口诀：触发定起点，条件画边界，动作落到人。',
  });
  return p;
}

// ---------------------------------------------------------------- 07 第 4 步：查看数据看板
function buildStep4Page(): Page {
  const p = page(
    'fpq-page-step4',
    '第 4 步：查看数据看板',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'cube', duration: 560, easing: 'easeInOutCubic' },
  );

  const grid = gridOverlay('fpq-step4-grid', false);
  const kick = kicker('fpq-step4-kicker', '第 4 步 · STEP 04 / DATA DASHBOARD');
  const title = pageTitle('fpq-step4-title', '第 4 步：用数据看板验证自动化成效', 960);
  const num = pageNum('fpq-step4-num', '07 / 10');
  const summary = t({
    id: 'fpq-step4-summary',
    name: '看板三看速记',
    x: 1080,
    y: 108,
    width: 480,
    height: 64,
    text: '看板三看：看趋势用折线，看对比用柱状，看结构用环形；先读指标表口径，再带学员下结论。',
    background: { type: 'solid', color: C.mintSoft },
    radius: 16,
    padding: 10,
    style: { fontSize: 16, fontWeight: 600, color: C.mintDeep, lineHeight: 1.5, valign: 'middle', wrap: true },
  });
  const lead = leadText(
    'fpq-step4-lead',
    '自动化有没有省时间，用数据说话：上方折线看趋势、柱状看成员、环形看来源，下方表格与标签页补齐口径。',
    1040,
  );
  const step4Tip = hintTip(
    'fpq-step4-tip',
    '第 4 步快捷键提示',
    'F 全屏 · 1 第 5 步 · 2 回第 3 步 · H 提示 · 点击空白收起',
    1180,
    186,
    620,
    30,
    'right',
  );

  // 第一行：折线图 + 柱状图 + 环形图
  const trendLine = chart({
    id: 'fpq-step4-line',
    name: '每周完成任务数折线图',
    x: 120,
    y: 228,
    width: 740,
    height: 230,
    chartType: 'line',
    title: '每周完成任务数（示例数据 · 项）',
    categories: ['第1周', '第2周', '第3周', '第4周'],
    series: [{ name: '完成任务数', values: [24, 31, 39, 48], color: C.mintDeep }],
    options: {
      palette: [C.mintDeep, C.gold, C.coral],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 60,
      smooth: true,
      pointRadius: 5,
      valuePrefix: '',
      valueSuffix: '',
      fontSize: 14,
      titleSize: 18,
      titleColor: C.inkText,
      textColor: C.body,
      axisColor: '#BFD0CC',
      gridColor: '#E3EDEA',
      background: '#FFFFFF',
      radius: 20,
      padding: 16,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const memberBar = chart({
    id: 'fpq-step4-bar',
    name: '成员本周完成任务柱状图',
    x: 880,
    y: 228,
    width: 480,
    height: 230,
    chartType: 'bar',
    title: '成员本周完成任务（项 · 示例）',
    categories: ['小林', '阿哲', '小周', '安安'],
    series: [{ name: '完成任务数', values: [12, 9, 7, 5], color: C.gold }],
    options: {
      palette: [C.gold, C.mintDeep, C.coral],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 16,
      smooth: false,
      pointRadius: 5,
      valuePrefix: '',
      valueSuffix: '',
      fontSize: 14,
      titleSize: 18,
      titleColor: C.inkText,
      textColor: C.body,
      axisColor: '#BFD0CC',
      gridColor: '#E3EDEA',
      barRadius: 8,
      background: '#FFFFFF',
      radius: 20,
      padding: 14,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const sourceDonut = chart({
    id: 'fpq-step4-donut',
    name: '任务来源占比环形图',
    x: 1380,
    y: 228,
    width: 420,
    height: 230,
    chartType: 'donut',
    title: '任务来源占比（%）',
    categories: ['手动创建', '模板复用', '自动化生成'],
    series: [{ name: '占比', values: [46, 34, 20], color: C.mint }],
    options: {
      palette: [C.mint, C.gold, C.coral],
      showLegend: true,
      showValues: true,
      showGrid: false,
      showAxis: false,
      yMin: null,
      yMax: null,
      smooth: false,
      pointRadius: 5,
      valuePrefix: '',
      valueSuffix: '%',
      fontSize: 13,
      titleSize: 18,
      titleColor: C.inkText,
      textColor: C.body,
      background: '#FFFFFF',
      radius: 20,
      padding: 14,
      legendPosition: 'top',
      donutInner: 0.58,
    },
    shadow: cardShadow,
  });

  const insight = t({
    id: 'fpq-step4-insight',
    name: '读图顺序说明',
    x: 120,
    y: 462,
    width: 1680,
    height: 26,
    text: '读图顺序：先看折线趋势，再看柱状对比，最后看环形占比与指标表口径；全部数字为示例数据，仅用于教学。',
    style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 第二行左：指标表格
  const metricTable = table({
    id: 'fpq-step4-table',
    name: '本周关键指标表',
    x: 120,
    y: 492,
    width: 740,
    height: 408,
    columns: ['指标', '本周', '上周', '变化'],
    rows: [
      ['按时完成率', '92%', '78%', '+14pt'],
      ['平均处理时长', '3.4 小时', '6.1 小时', '-44%'],
      ['逾期任务数', '2 个', '9 个', '-78%'],
      ['自动化触发次数', '128 次', '64 次', '+100%'],
      ['成员人均产出', '8.3 项', '5.5 项', '+51%'],
    ],
    columnWeights: [1.5, 1, 1, 0.9],
    style: {
      headerBg: C.ink,
      headerColor: C.cream,
      rowBg: C.card,
      altRowBg: '#F1F7F5',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: C.inkText,
      fontSize: 19,
      headerFontSize: 19,
      paddingX: 16,
      rowHeight: 56,
      headerHeight: 48,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  // 第二行中：读图选择题
  const chartQuiz = quiz({
    id: 'fpq-step4-quiz',
    name: '读图选择题',
    x: 880,
    y: 492,
    width: 560,
    height: 408,
    prefix: '',
    question: '读图：第 4 周比第 1 周多完成多少项？',
    options: [
      { id: 'fpq-step4-quiz-a', text: '18 项', correct: false },
      { id: 'fpq-step4-quiz-b', text: '24 项', correct: true },
      { id: 'fpq-step4-quiz-c', text: '30 项', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    explanation: '第 4 周完成 48 项，第 1 周完成 24 项，48 − 24 = 24 项，增长 100%。',
    correctText: '读图正确！第 4 周 48 项、第 1 周 24 项。',
    wrongText: '再看一眼折线两端：第 4 周 48 项、第 1 周 24 项。',
    variableName: 'fpq_quiz_chart',
    style: {
      questionColor: C.inkText,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F5F8F7',
      optionHoverBg: C.mintSoft,
      accent: C.mintDeep,
      correctColor: C.ok,
      wrongColor: C.danger,
      fontSize: 18,
      questionSize: 24,
      radius: 20,
    },
    shadow: cardShadow,
  });

  // 第二行右：视图切换标签页
  const viewTabs = tabs({
    id: 'fpq-step4-tabs',
    name: '看板视图切换标签页',
    x: 1456,
    y: 492,
    width: 344,
    height: 408,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'fpq-step4-tab-overview',
        label: '概览',
        title: '本周概览',
        body: '按时完成率 92%，比上周提升 14 个百分点；逾期任务从 9 个降到 2 个。',
        icon: 'chartPie',
      },
      {
        id: 'fpq-step4-tab-member',
        label: '成员',
        title: '成员产出',
        body: '小林 12 项、阿哲 9 项、小周 7 项、安安 5 项；人均 8.3 项，较上周 +51%。',
        icon: 'users',
      },
      {
        id: 'fpq-step4-tab-trend',
        label: '趋势',
        title: '四周趋势',
        body: '第 1 周到第 4 周完成数 24 → 31 → 39 → 48 项，连续四周保持增长。',
        icon: 'chartLine',
      },
      {
        id: 'fpq-step4-tab-source',
        label: '来源',
        title: '任务来源',
        body: '手动创建 46%、模板复用 34%、自动化生成 20%；模板与自动化占比在上升。',
        icon: 'layers',
      },
    ],
    style: {
      accent: C.mintDeep,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#E5EEEC',
      activeTabColor: C.mintDeep,
      tabColor: C.body,
      titleColor: C.inkText,
      bodyColor: C.body,
      tabRadius: 10,
      cardRadius: 20,
      fontSize: 16,
      titleSize: 21,
      tabSize: 16,
    },
    shadow: cardShadow,
  });

  // 环形图上的口径热点
  const dataHotspot = hotspot({
    id: 'fpq-step4-hs',
    name: '热点 · 数据口径',
    x: 1730,
    y: 400,
    width: 46,
    height: 46,
    label: '数据口径',
    tip: '数据口径：本周指周一至周日；按时完成率 = 截止日前完成任务数 ÷ 当周应完成任务数；同比变化单位为百分点（pt）。',
    color: C.coral,
    labelColor: C.inkText,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });

  const nav = navNodes('fpq-step4', '第 4 步 · 折线、柱状、环形三张图表，加指标表、标签页与读图小测，所有数据均为教学示例数据。', 'fpq-step4-tip');
  const footer = footerText('fpq-step4-footer', '第 4 步：查看数据看板 · 折线 / 柱状 / 环形三张图表与指标表均为示例数据 · 读图口径以指标表说明为准');

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(summary, 'fadeIn', { startMode: 'withPrev', delay: 120 });
  animate(lead, 'fadeIn');
  animate(trendLine, 'chartReveal', { duration: 900, startMode: 'withPrev', delay: 100 });
  animate(memberBar, 'chartReveal', { duration: 900, startMode: 'withPrev', delay: 180 });
  animate(sourceDonut, 'chartReveal', { duration: 900, startMode: 'withPrev', delay: 260 });
  animate(insight, 'fadeIn');
  animate(metricTable, 'slideInLeft', { startMode: 'withPrev', delay: 160 });
  animate(chartQuiz, 'riseIn', { startMode: 'withPrev', delay: 240 });
  animate(viewTabs, 'slideInRight', { startMode: 'withPrev', delay: 320 });
  animate(dataHotspot, 'fadeIn', { startMode: 'withPrev', delay: 420 });
  animate(nav[0], 'fadeIn');
  animate(nav[1], 'fadeIn');
  animate(footer, 'fadeIn');

  add(
    p,
    grid,
    kick,
    title,
    num,
    summary,
    lead,
    step4Tip,
    trendLine,
    memberBar,
    sourceDonut,
    insight,
    metricTable,
    chartQuiz,
    viewTabs,
    dataHotspot,
    ...nav,
    footer,
  );

  interact(p, 'pageEnter', [act.wait(700), act.show('fpq-step4-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fpq-page-step5')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fpq-page-step3')], { key: '2' });
  interact(p, 'keyDown', [act.show('fpq-step4-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fpq-step4-tip', 'fade')]);

  richNotes(p, {
    minutes: 3,
    script:
      '第 4 步教大家用数据看板验证自动化成效。先看左上折线图：每周完成任务数从第 1 周 24 项涨到第 4 周 48 项，翻了一倍；再看中间柱状图，小林 12 项、阿哲 9 项、小周 7 项、安安 5 项，看的是成员对比；右上环形图显示任务来源：手动创建 46%、模板复用 34%、自动化生成 20%，说明模板与自动化正在接管重复工作。下方指标表把本周与上周放在一起看：按时完成率 92%（+14pt）、平均处理时长 3.4 小时（-44%）、逾期任务 2 个（-78%）、自动化触发 128 次。请学员完成读图小测：第 4 周比第 1 周多 24 项，然后切换右侧概览 / 成员 / 趋势 / 来源四个标签页，最后点环形图上的「数据口径」热点确认统计规则。',
    goal: '能从折线、柱状、环形三张图表和指标表中读出趋势、对比与结构，并正确回答读图题、说清统计口径。',
    points: [
      '折线图看趋势：第 1 周到第 4 周完成数 24 → 31 → 39 → 48 项，第 4 周比第 1 周多 24 项、增长 100%。',
      '柱状图看对比：小林 12 项、阿哲 9 项、小周 7 项、安安 5 项，人均 8.3 项。',
      '环形图看结构：手动创建 46%、模板复用 34%、自动化生成 20%，模板与自动化占比在上升。',
      '指标表看变化：按时完成率 92%（+14pt）、平均处理时长 -44%、逾期任务 -78%、自动化触发 128 次、人均产出 +51%。',
      '读图顺序与口径：先趋势、再对比、后结构；本周为周一至周日，完成率以截止日前完成数除以当周应完成数，全部为示例数据。',
    ],
    question: '自动化触发次数从 64 次涨到 128 次，是好事还是坏事？应该看哪个指标一起判断？',
    answer: '要看它是否带来结果改善：结合按时完成率 92%（+14pt）、逾期任务 -78% 与平均处理时长 -44% 一起看，触发次数增加且结果变好，说明规则在有效分流；若触发飙升但逾期未降，则要检查规则是否重复通知。',
    operation: '点击环形图右上角「数据口径」热点；完成中间读图选择题；依次点击右侧概览 / 成员 / 趋势 / 来源四个标签页；引导学员对照下方指标表逐行念出本周与上周变化；按 1 进入第 5 步，按 2 返回第 3 步，按 F 全屏，按 H 提示，点击空白收起。',
    transition: '数据变好了，下一步就是把成果发布出去，并用复盘把经验留下来。',
    board: '读图口诀：折线看趋势，柱状看对比，环形看结构，表格看变化。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 第 5 步：发布与复盘
function buildStep5Page(): Page {
  const p = page(
    'fpq-page-step5',
    '第 5 步：发布与复盘',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'flip', duration: 560, easing: 'easeInOutCubic' },
  );

  const grid = gridOverlay('fpq-step5-grid', false);
  const kick = kicker('fpq-step5-kicker', '第 5 步 · STEP 05 / SHIP & REVIEW');
  const title = pageTitle('fpq-step5-title', '第 5 步：发布与复盘，让成果被看见', 940);
  const num = pageNum('fpq-step5-num', '08 / 10');
  const summary = t({
    id: 'fpq-step5-summary',
    name: '发布前三问速记',
    x: 1080,
    y: 108,
    width: 480,
    height: 64,
    text: '发布前三问：权限对吗？链接安全吗？相关人都知道吗？三项确认全勾选才会点亮可发布提示。',
    background: { type: 'solid', color: C.mintSoft },
    radius: 16,
    padding: 10,
    style: { fontSize: 16, fontWeight: 600, color: C.mintDeep, lineHeight: 1.5, valign: 'middle', wrap: true },
  });
  const lead = leadText(
    'fpq-step5-lead',
    '发布不是点一下按钮：先过 3 项确认，再选嵌入或分享链接，通知成员，最后用 10 分钟复盘三问把经验留下。',
    1040,
  );
  const step5Tip = hintTip(
    'fpq-step5-tip',
    '第 5 步快捷键提示',
    'F 全屏 · 1 第 9 页 · 2 回第 4 步 · H 提示 · 点击空白收起',
    1180,
    186,
    620,
    30,
    'right',
  );

  // 顶部：发布步骤条
  const publishSteps = [
    { title: '检查清单', desc: '权限、链接、通知逐项确认', icon: 'check' },
    { title: '选择发布方式', desc: '嵌入 iframe 或生成分享链接', icon: 'share' },
    { title: '通知成员', desc: '把看板与规则同步给团队', icon: 'bell' },
    { title: '复盘迭代', desc: '用 10 分钟三问做复盘', icon: 'refresh' },
  ];
  const publishStepper = stepper({
    id: 'fpq-step5-stepper',
    name: '发布与复盘四步步骤条',
    x: 120,
    y: 224,
    width: 1150,
    height: 160,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'fpq_publish_step',
    steps: publishSteps.map((item, index) => ({
      id: `fpq-step5-step-${index + 1}`,
      title: item.title,
      desc: item.desc,
      icon: item.icon,
    })),
    style: {
      accent: C.mintDeep,
      doneColor: C.ok,
      lineColor: '#BFD0CC',
      titleColor: C.inkText,
      descColor: C.body,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 19,
      descSize: 14,
      radius: 14,
    },
    shadow: cardShadow,
  });

  // 顶部右：发布清单进度卡片（动态计数 + 三条进度条）
  const prog1 = progress({
    id: 'fpq-step5-prog-1',
    name: '访问权限完成度',
    x: 136,
    y: 56,
    width: 300,
    height: 18,
    value: 100,
    orientation: 'horizontal',
    trackColor: C.track,
    fillColor: C.mintDeep,
    fillColor2: C.mint,
    radius: 9,
    showLabel: true,
    labelColor: C.inkText,
    fontSize: 14,
    labelPosition: 'right',
  });
  const prog2 = progress({
    id: 'fpq-step5-prog-2',
    name: '分享链接完成度',
    x: 136,
    y: 92,
    width: 300,
    height: 18,
    value: 100,
    orientation: 'horizontal',
    trackColor: C.track,
    fillColor: C.mintDeep,
    fillColor2: C.mint,
    radius: 9,
    showLabel: true,
    labelColor: C.inkText,
    fontSize: 14,
    labelPosition: 'right',
  });
  const prog3 = progress({
    id: 'fpq-step5-prog-3',
    name: '成员通知完成度',
    x: 136,
    y: 128,
    width: 300,
    height: 18,
    value: 60,
    orientation: 'horizontal',
    trackColor: C.track,
    fillColor: C.goldDeep,
    fillColor2: C.gold,
    radius: 9,
    showLabel: true,
    labelColor: C.inkText,
    fontSize: 14,
    labelPosition: 'right',
  });
  const progressCard = group(
    [
      shape('roundRect', {
        id: 'fpq-step5-progress-bg',
        name: '发布清单完成度底板',
        x: 0,
        y: 0,
        width: 510,
        height: 160,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'fpq-step5-progress-title',
        name: '发布清单完成度（动态文本）',
        x: 20,
        y: 10,
        width: 470,
        height: 30,
        text: '发布清单完成度 · 已确认 {{fpq_publish_checks}} / 3 项',
        style: { fontSize: 17, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'fpq-step5-prog-label-1',
        name: '访问权限标签',
        x: 20,
        y: 50,
        width: 110,
        height: 24,
        text: '① 访问权限',
        style: { fontSize: 15, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fpq-step5-prog-label-2',
        name: '分享链接标签',
        x: 20,
        y: 86,
        width: 110,
        height: 24,
        text: '② 分享链接',
        style: { fontSize: 15, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fpq-step5-prog-label-3',
        name: '成员通知标签',
        x: 20,
        y: 122,
        width: 110,
        height: 24,
        text: '③ 成员通知',
        style: { fontSize: 15, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      prog1,
      prog2,
      prog3,
    ],
    { id: 'fpq-step5-progress', name: '发布清单完成度卡片', x: 1290, y: 224, width: 510, height: 160 },
  );

  // 左中：发布嵌入代码块
  const embedCode = codeBlock({
    id: 'fpq-step5-code',
    name: 'iframe 嵌入看板代码块',
    x: 120,
    y: 398,
    width: 780,
    height: 230,
    language: 'html',
    filename: '嵌入看板.html',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [2, 3, 4],
    code: [
      '<!-- 把看板嵌入团队门户或知识库 -->',
      '<iframe',
      '  src="https://flowpilot.example.com/embed/board/q3-launch"',
      '  title="Q3 上线项目看板"',
      '  width="100%" height="640"',
      '  loading="lazy" allowfullscreen></iframe>',
    ].join('\n'),
    style: {
      background: C.ink,
      headerBg: '#15373F',
      headerColor: C.mint,
      textColor: '#E2F1EE',
      lineNumberColor: '#5F8B86',
      accent: C.gold,
      fontSize: 15,
      lineHeight: 1.45,
      radius: 18,
      padding: 14,
    },
    shadow: cardShadow,
  });

  // 左下：10 分钟复盘计时器 + 提示音按钮 + 状态徽章
  const reviewTimer = timer({
    id: 'fpq-step5-timer',
    name: '10 分钟复盘计时器',
    x: 120,
    y: 642,
    width: 340,
    height: 140,
    mode: 'countdown',
    duration: 600,
    autoStart: false,
    showControls: true,
    finishedText: '复盘时间到！按三问轮流发言',
    style: { color: C.inkText, bg: '#FFFFFF', borderColor: C.rule, accent: C.mintDeep, fontSize: 42, radius: 20 },
    shadow: { enabled: false, color: C.ink, blur: 0, offsetX: 0, offsetY: 0, opacity: 0 },
  });

  const audioBtn = actionBtn({
    id: 'fpq-step5-audio',
    name: '复盘提示音按钮',
    label: '提示音',
    x: 120,
    y: 792,
    width: 160,
    height: 46,
    icon: 'music',
    iconPosition: 'left',
    tone: 'dark',
    fontSize: 17,
  });
  interact(audioBtn, 'click', [act.audio('fpq-chime-sparkle', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('fpq-chime-success', false)]);
  addPressFeedback(audioBtn);
  withTip(audioBtn, 'fpq-step5-tip');

  const stopBtn = actionBtn({
    id: 'fpq-step5-stop',
    name: '复盘停止提示音按钮',
    label: '停止',
    x: 296,
    y: 792,
    width: 140,
    height: 46,
    icon: 'stop',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 17,
  });
  interact(stopBtn, 'click', [act.stopAudio()]);
  addPressFeedback(stopBtn);
  withTip(stopBtn, 'fpq-step5-tip');

  const readyBadge = t({
    id: 'fpq-step5-ready',
    name: '可以发布徽章（初始隐藏）',
    x: 120,
    y: 848,
    width: 340,
    height: 44,
    text: '全部确认 · 可以发布！',
    visible: false,
    background: { type: 'solid', color: C.okSoft },
    radius: 14,
    padding: 4,
    style: { fontSize: 17, fontWeight: 700, color: C.okDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const moreTip = t({
    id: 'fpq-step5-more',
    name: '继续确认提示（初始隐藏）',
    x: 120,
    y: 848,
    width: 340,
    height: 44,
    text: '已确认 {{fpq_publish_checks}} 项，继续点「全部确认」',
    visible: false,
    background: { type: 'solid', color: C.goldSoft },
    radius: 14,
    padding: 4,
    style: { fontSize: 15, fontWeight: 700, color: C.goldDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 左中下：发布要点与热点卡片
  const confirmBtn = actionBtn({
    id: 'fpq-step5-confirm',
    name: '全部确认发布检查按钮',
    label: '全部确认 +1',
    x: 22,
    y: 202,
    width: 188,
    height: 44,
    icon: 'check',
    iconPosition: 'left',
    tone: 'mint',
    fontSize: 16,
  });
  interact(confirmBtn, 'click', [
    act.branch(
      when('fpq_publish_checks', 'lt', '3'),
      [
        act.addVar('fpq_publish_checks', '1'),
        act.audio('fpq-chime-click', false),
        act.branch(
          when('fpq_publish_checks', 'gte', '3'),
          [
            act.show('fpq-step5-ready', 'pop'),
            act.hide('fpq-step5-more', 'fade'),
            act.setVar('fpq_publish_step', '3'),
            act.audio('fpq-chime-success', false),
          ],
          [act.show('fpq-step5-more', 'rise'), act.hide('fpq-step5-ready', 'fade')],
        ),
      ],
      [act.show('fpq-step5-ready', 'pop'), act.hide('fpq-step5-more', 'fade')],
    ),
  ]);
  interact(confirmBtn, 'doubleClick', [act.audio('fpq-chime-sparkle', false)]);
  addPressFeedback(confirmBtn);
  withTip(confirmBtn, 'fpq-step5-tip');

  const resetChecksBtn = actionBtn({
    id: 'fpq-step5-reset',
    name: '重置发布检查按钮',
    label: '重置检查',
    x: 222,
    y: 202,
    width: 176,
    height: 44,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 16,
  });
  interact(resetChecksBtn, 'click', [
    act.setVar('fpq_publish_checks', '0'),
    act.setVar('fpq_publish_step', '0'),
    act.hide('fpq-step5-ready', 'fade'),
    act.hide('fpq-step5-more', 'fade'),
    act.audio('fpq-chime-click', false),
  ]);
  addPressFeedback(resetChecksBtn);
  withTip(resetChecksBtn, 'fpq-step5-tip');

  const pointsCard = group(
    [
      shape('roundRect', {
        id: 'fpq-step5-points-bg',
        name: '发布要点卡片底板',
        x: 0,
        y: 0,
        width: 420,
        height: 258,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'fpq-step5-points-title',
        name: '发布要点标题',
        x: 22,
        y: 12,
        width: 376,
        height: 34,
        text: '发布要点 · 两个热点',
        style: { fontSize: 21, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'fpq-step5-points-desc',
        name: '发布要点说明',
        x: 22,
        y: 46,
        width: 376,
        height: 44,
        text: '先点圆点看「分享链接权限」与「复盘三问」，再点「全部确认 +1」累计 3 次完成检查。',
        style: { fontSize: 14, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true },
      }),
      hotspot({
        id: 'fpq-step5-hs-link',
        name: '热点 · 分享链接权限',
        x: 26,
        y: 92,
        width: 48,
        height: 48,
        label: '分享链接权限',
        tip: '分享链接权限：对外只发只读链接并设置访问密码与有效期；内部链接按项目成员范围开放编辑；发布前核对敏感字段是否已隐藏。',
        color: C.mintDeep,
        labelColor: C.inkText,
        labelPosition: 'right',
        pulse: true,
        tipWidth: 320,
      }),
      hotspot({
        id: 'fpq-step5-hs-review',
        name: '热点 · 复盘三问',
        x: 26,
        y: 146,
        width: 48,
        height: 48,
        label: '复盘三问',
        tip: '复盘三问：① 哪条自动化最省时间？② 哪个环节还卡？③ 下周先改哪一条规则？10 分钟内轮流回答并记成行动项。',
        color: C.gold,
        labelColor: C.inkText,
        labelPosition: 'right',
        pulse: true,
        tipWidth: 320,
      }),
      confirmBtn,
      resetChecksBtn,
    ],
    { id: 'fpq-step5-points', name: '发布要点与热点卡片', x: 480, y: 642, width: 420, height: 258 },
  );

  // 右侧：发布前小测
  const publishQuiz = quiz({
    id: 'fpq-step5-quiz',
    name: '发布方式小测',
    x: 920,
    y: 398,
    width: 880,
    height: 456,
    prefix: '发布前小测',
    question: '看板要发给外部客户查看，应该怎么发布？',
    options: [
      { id: 'fpq-step5-quiz-a', text: '直接发内部链接，并把权限设为所有人可编辑', correct: false },
      { id: 'fpq-step5-quiz-b', text: '生成只读分享链接，设置访问密码与有效期', correct: true },
      { id: 'fpq-step5-quiz-c', text: '截图发到群里，等反馈后再手动更新', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    explanation: '对外只发只读链接并设置密码与有效期；内部链接按项目成员开放编辑；截图会脱离数据源，很快过期。',
    correctText: '发布方式正确！只读 + 密码 + 有效期。',
    wrongText: '再想想：外部客户只能看不能改，链接也要可控。',
    variableName: 'fpq_quiz_publish',
    style: {
      questionColor: C.inkText,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F5F8F7',
      optionHoverBg: C.mintSoft,
      accent: C.mintDeep,
      correctColor: C.ok,
      wrongColor: C.danger,
      fontSize: 19,
      questionSize: 24,
      radius: 20,
    },
    shadow: cardShadow,
  });
  const quizNote = t({
    id: 'fpq-step5-quiz-note',
    name: '发布后动作说明',
    x: 920,
    y: 864,
    width: 880,
    height: 30,
    text: '发布后 24 小时内：把分享链接与复盘结论同步到项目频道，并归档到知识库，方便下次复用。',
    style: { fontSize: 16, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const nav = navNodes('fpq-step5', '第 5 步 · 过 3 项发布确认、选嵌入或分享链接、通知成员，再用 10 分钟复盘三问沉淀经验，流程均为教学示例。', 'fpq-step5-tip');
  const footer = footerText('fpq-step5-footer', '第 5 步：发布与复盘 · 嵌入代码、分享策略与复盘三问为教学示例 · 发布确认全部勾选后会点亮可发布提示');

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(summary, 'fadeIn', { startMode: 'withPrev', delay: 120 });
  animate(lead, 'fadeIn');
  animate(publishStepper, 'slideInLeft', { duration: 600, startMode: 'withPrev', delay: 100 });
  animate(progressCard, 'riseIn', { startMode: 'withPrev', delay: 200 });
  animate(prog1, 'barFill', { duration: 700, startMode: 'withPrev', delay: 160 });
  animate(prog2, 'barFill', { duration: 700, startMode: 'withPrev', delay: 240 });
  animate(prog3, 'barFill', { duration: 700, startMode: 'withPrev', delay: 320 });
  animate(embedCode, 'riseIn', { startMode: 'withPrev', delay: 280 });
  animate(reviewTimer, 'zoomIn', { startMode: 'withPrev', delay: 340 });
  animate(audioBtn, 'fadeIn');
  animate(stopBtn, 'fadeIn', { startMode: 'withPrev', delay: 60 });
  animate(pointsCard, 'riseIn', { startMode: 'withPrev', delay: 400 });
  animate(publishQuiz, 'slideInRight', { startMode: 'withPrev', delay: 320 });
  animate(quizNote, 'fadeIn');
  animate(nav[0], 'fadeIn');
  animate(nav[1], 'fadeIn');
  animate(footer, 'fadeIn');

  add(
    p,
    grid,
    kick,
    title,
    num,
    summary,
    lead,
    step5Tip,
    publishStepper,
    progressCard,
    embedCode,
    reviewTimer,
    audioBtn,
    stopBtn,
    readyBadge,
    moreTip,
    pointsCard,
    publishQuiz,
    quizNote,
    ...nav,
    footer,
  );

  interact(p, 'pageEnter', [
    act.setVar('fpq_publish_checks', '0'),
    act.setVar('fpq_publish_step', '0'),
    act.wait(700),
    act.show('fpq-step5-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fpq-page-eco')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fpq-page-step4')], { key: '2' });
  interact(p, 'keyDown', [act.show('fpq-step5-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fpq-step5-tip', 'fade')]);

  richNotes(p, {
    minutes: 3,
    script:
      '第 5 步：发布与复盘。上方步骤条把发布拆成四步——检查清单、选择发布方式、通知成员、复盘迭代。先看右上进度卡：已确认数量从 0 开始，点卡片里的「全部确认 +1」，累计 3 次才会出现“可以发布”徽章；第 3 次确认时还会响成功提示音。左边代码块给出 iframe 嵌入方式，把 src 换成自己的看板地址就能嵌进团队门户。再点两个热点：对外分享只发只读链接并设密码与有效期；复盘用 10 分钟三问——哪条自动化最省时间、哪个环节还卡、下周先改哪条规则。右下小测请学员选出对外客户的正确发布方式：只读 + 密码 + 有效期。复盘计时器可以点开当堂练习。',
    goal: '掌握发布前 3 项确认、iframe 嵌入与对外分享的安全做法，并能组织一次 10 分钟复盘。',
    points: [
      '发布清单三项确认：访问权限、分享链接、成员通知；累计确认 3 次后出现「可以发布」徽章（add 变量 + 条件分支）。',
      '嵌入方式：复制 iframe 代码，把 src 换成本项目看板地址，设置宽度与高度即可嵌入门户或知识库。',
      '对外分享只发只读链接，并设置访问密码与有效期；内部链接按项目成员范围开放编辑，敏感字段发布前隐藏。',
      '复盘用 10 分钟三问：哪条自动化最省时间、哪个环节还卡、下周先改哪条规则；结论要写成行动项。',
      '发布后 24 小时内把链接与复盘结论同步到项目频道并归档知识库，让下一位同学可以直接复用。',
    ],
    question: '如果客户要求“可以直接改看板上的任务”，能不能把对外分享链接设成可编辑？',
    answer: '不建议。对外链接应保持只读；客户需要修改时，为其开通项目成员账号并分配任务编辑权限，这样改动可追踪、可审计，也不会泄漏其他项目的数据。',
    operation: '连续点击「全部确认 +1」三次，观察动态计数、进度卡与「可以发布」徽章；点「重置检查」复零；点击两个热点查看分享链接权限与复盘三问；点「提示音」或双击试听成功音，点「停止」立即停止；点计时器开始 10 分钟复盘倒计时；完成右侧发布小测；按 1 进入第 9 页，按 2 返回第 4 步，按 F 全屏，按 H 提示，点击空白收起。',
    transition: '项目发布完，我们再把视野放大：模板市场、常用集成与常见问题，帮你少走弯路。',
    board: '发布口诀：三确认再发布，对外只读加密码，复盘三问记行动。',
  });
  return p;
}

// ---------------------------------------------------------------- 09 模板市场、集成与常见问题
function buildEcoPage(): Page {
  const p = page(
    'fpq-page-eco',
    '模板市场、集成与常见问题',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideRight', duration: 540, easing: 'easeOutCubic' },
  );

  const grid = gridOverlay('fpq-eco-grid', false);
  const kick = kicker('fpq-eco-kicker', '生态与答疑 · TEMPLATES, INTEGRATIONS & FAQ');
  const title = pageTitle('fpq-eco-title', '模板市场、集成与常见问题：少走弯路', 940);
  const num = pageNum('fpq-eco-num', '09 / 10');
  const summary = t({
    id: 'fpq-eco-summary',
    name: '模板市场速记',
    x: 1080,
    y: 108,
    width: 480,
    height: 64,
    text: '不会写规则？先从模板市场挑一条现成的改一改；复制后删掉用不上的规则，再小步试运行验证。',
    background: { type: 'solid', color: C.mintSoft },
    radius: 16,
    padding: 10,
    style: { fontSize: 16, fontWeight: 600, color: C.mintDeep, lineHeight: 1.5, valign: 'middle', wrap: true },
  });
  const lead = leadText(
    'fpq-eco-lead',
    '五步跑通后，把 FlowPilot 接进日常工具：左侧配对集成并排好上线步骤，中间看 FAQ 与模板市场，右侧投票。',
    1040,
  );
  const ecoTip = hintTip(
    'fpq-eco-tip',
    '生态与答疑快捷键提示',
    'F 全屏 · 1 第 10 页 · 2 回第 5 步 · H 提示 · 点击空白收起',
    1180,
    186,
    620,
    30,
    'right',
  );

  // 左列上：集成工具连线配对
  const integrationMatch = matching({
    id: 'fpq-eco-match',
    name: '集成工具与典型用法连线配对',
    x: 120,
    y: 228,
    width: 520,
    height: 360,
    prompt: '连线配对：把集成工具与它的典型用法对应起来',
    leftTitle: '集成工具',
    rightTitle: '典型用法',
    pairs: [
      { id: 'fpq-eco-pair-1', left: 'Slack', right: '任务变动即时推送' },
      { id: 'fpq-eco-pair-2', left: 'GitHub', right: 'PR 自动流转状态' },
      { id: 'fpq-eco-pair-3', left: '企业微信', right: '审批卡片与待办' },
      { id: 'fpq-eco-pair-4', left: 'Google 日历', right: '截止日同步日程' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'fpq_int_match',
    explanation: '四组集成覆盖通知、代码流转、审批待办与日程同步。',
    correctText: '配对全部正确！集成选型心里有数了。',
    wrongText: '有配对不正确，再想想每个工具最擅长的场景。',
    style: {
      promptColor: C.inkText,
      textColor: C.inkText,
      cardBg: C.card,
      cardBorder: C.rule,
      activeColor: C.mintSoft,
      correctColor: C.ok,
      wrongColor: C.danger,
      accent: C.mintDeep,
      fontSize: 17,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 左列下：集成上线步骤拖拽排序
  const launchSort = sortable({
    id: 'fpq-eco-sort',
    name: '集成上线步骤拖拽排序',
    x: 120,
    y: 604,
    width: 520,
    height: 296,
    prompt: '拖拽排序：把集成上线步骤排成正确顺序',
    items: [
      { id: 'fpq-eco-sort-1', text: '连接并授权集成账号' },
      { id: 'fpq-eco-sort-2', text: '配置触发条件并试运行' },
      { id: 'fpq-eco-sort-3', text: '正式启用并通知成员' },
    ],
    correctOrder: ['fpq-eco-sort-1', 'fpq-eco-sort-2', 'fpq-eco-sort-3'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'fpq_launch_order',
    explanation: '先连接授权，再配置并试运行，最后正式启用并通知成员。',
    correctText: '上线步骤排对了！先授权、再试跑、后启用。',
    wrongText: '顺序还不对：先连接授权，再配置试运行，最后才正式启用。',
    style: {
      promptColor: C.inkText,
      itemBg: C.card,
      itemBorder: '#BFD0CC',
      itemTextColor: C.inkText,
      activeBg: C.mintSoft,
      activeBorder: C.mintDeep,
      correctColor: C.ok,
      wrongColor: C.danger,
      accent: C.mintDeep,
      fontSize: 17,
      radius: 14,
    },
    shadow: cardShadow,
  });

  // 左列下：提示音与音效开关卡片（位于右列底部）
  const ecoAudioBtn = actionBtn({
    id: 'fpq-eco-audio',
    name: '生态页提示音按钮',
    label: '提示音',
    x: 20,
    y: 118,
    width: 170,
    height: 44,
    icon: 'music',
    iconPosition: 'left',
    tone: 'dark',
    fontSize: 16,
  });
  interact(ecoAudioBtn, 'click', [act.audio('fpq-chime-sparkle', false)]);
  interact(ecoAudioBtn, 'doubleClick', [act.audio('fpq-chime-success', false)]);
  addPressFeedback(ecoAudioBtn);
  withTip(ecoAudioBtn, 'fpq-eco-tip');

  const ecoStopBtn = actionBtn({
    id: 'fpq-eco-stop',
    name: '生态页停止提示音按钮',
    label: '停止',
    x: 202,
    y: 118,
    width: 140,
    height: 44,
    icon: 'stop',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 16,
  });
  interact(ecoStopBtn, 'click', [act.stopAudio()]);
  addPressFeedback(ecoStopBtn);
  withTip(ecoStopBtn, 'fpq-eco-tip');

  const ecoToggleBtn = actionBtn({
    id: 'fpq-eco-toggle',
    name: '音效开关按钮',
    label: '音效开关',
    x: 354,
    y: 118,
    width: 226,
    height: 44,
    icon: 'zap',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 16,
  });
  interact(ecoToggleBtn, 'click', [act.toggleVar('fpq_sound_on'), act.audio('fpq-chime-click', false)]);
  addPressFeedback(ecoToggleBtn);
  withTip(ecoToggleBtn, 'fpq-eco-tip');

  const ecoAudioCard = group(
    [
      shape('roundRect', {
        id: 'fpq-eco-audio-bg',
        name: '提示音卡片底板',
        x: 0,
        y: 0,
        width: 600,
        height: 200,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'fpq-eco-audio-title',
        name: '提示音卡片标题',
        x: 20,
        y: 8,
        width: 560,
        height: 30,
        text: '提示音与音效开关',
        style: { fontSize: 20, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'fpq-eco-audio-desc',
        name: '提示音按钮说明',
        x: 20,
        y: 40,
        width: 560,
        height: 44,
        text: '单击「提示音」试听星光音，双击试听成功音；「音效开关」用 toggle 变量记录状态，动态文本会同步显示。',
        style: { fontSize: 15, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true },
      }),
      t({
        id: 'fpq-eco-sound-text',
        name: '音效标记（动态文本）',
        x: 20,
        y: 86,
        width: 560,
        height: 28,
        text: '音效标记：{{fpq_sound_on}}（true 为开，false 为关）',
        style: { fontSize: 16, fontWeight: 700, color: C.mintDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ecoAudioBtn,
      ecoStopBtn,
      ecoToggleBtn,
      t({
        id: 'fpq-eco-audio-hint',
        name: '音效开关补充说明',
        x: 20,
        y: 168,
        width: 560,
        height: 24,
        text: '提示：再次点击「音效开关」会把标记从 true 切回 false。',
        style: { fontSize: 13, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'fpq-eco-audio-card', name: '提示音与音效开关卡片', x: 1200, y: 700, width: 600, height: 200 },
  );

  // 中列上：两张常见问题翻转卡
  const faqFlip1 = flip({
    id: 'fpq-eco-flip-1',
    name: 'FAQ 翻转卡 · 规则没触发',
    x: 660,
    y: 228,
    width: 520,
    height: 210,
    radius: 20,
    titleSize: 21,
    bodySize: 15,
    hint: '点击翻面看排查步骤',
    front: {
      title: 'FAQ：自动化规则没有触发？',
      body: '先别改规则：按“三查”顺序定位——是否启用、条件字段是否有值、运行日志报了什么。',
      background: C.card,
      color: C.inkText,
      accent: C.mintDeep,
    },
    back: {
      title: '定位三步：先看日志',
      body: '① 规则是否启用；② 条件字段（优先级 / 时长）是否有值；③ 运行日志最近一次结果与重试记录。',
      background: C.ink,
      color: C.cream,
      accent: C.mint,
    },
    shadow: cardShadow,
  });
  const faqFlip2 = flip({
    id: 'fpq-eco-flip-2',
    name: 'FAQ 翻转卡 · 历史任务导入',
    x: 660,
    y: 454,
    width: 520,
    height: 210,
    radius: 20,
    titleSize: 21,
    bodySize: 15,
    hint: '点击翻面看导入步骤',
    front: {
      title: 'FAQ：历史任务如何批量导入？',
      body: '在「项目设置 → 导入任务」上传 CSV，按模板列填写即可。',
      background: C.card,
      color: C.inkText,
      accent: C.goldDeep,
    },
    back: {
      title: '导入四列与去重',
      body: '标题 / 负责人 / 截止日期 / 优先级；重复任务勾选去重，导入后到看板核对列分组与负责人。',
      background: C.mintDeep,
      color: C.cream,
      accent: C.goldLight,
    },
    shadow: cardShadow,
  });

  // 中列下：模板市场挑选指南
  const marketCard = group(
    [
      shape('roundRect', {
        id: 'fpq-eco-market-bg',
        name: '模板市场指南底板',
        x: 0,
        y: 0,
        width: 520,
        height: 220,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'fpq-eco-market-title',
        name: '模板市场指南标题',
        x: 20,
        y: 12,
        width: 480,
        height: 32,
        text: '模板市场怎么挑？',
        style: { fontSize: 20, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'fpq-eco-market-t1',
        name: '模板挑选要点 1',
        x: 20,
        y: 48,
        width: 480,
        height: 28,
        text: '① 看阶段：上线、复盘、入驻、活动各有模板，先选与当前阶段匹配的。',
        style: { fontSize: 15, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fpq-eco-market-t2',
        name: '模板挑选要点 2',
        x: 20,
        y: 80,
        width: 480,
        height: 28,
        text: '② 看字段：任务字段、负责人维度与截止日期是否够用，不够可再补充。',
        style: { fontSize: 15, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fpq-eco-market-t3',
        name: '模板挑选要点 3',
        x: 20,
        y: 112,
        width: 480,
        height: 28,
        text: '③ 看规则：模板预置的触发、条件、动作是否贴合流程，先试运行再启用。',
        style: { fontSize: 15, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fpq-eco-market-t4',
        name: '模板市场小技巧',
        x: 20,
        y: 148,
        width: 480,
        height: 58,
        text: '小技巧：复制模板后先删掉用不上的规则，让第一条自动化保持简单；跑通后再逐步增加，比一次搭 5 条更容易成功。',
        style: { fontSize: 14, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'fpq-eco-market', name: '模板市场挑选指南卡片', x: 660, y: 680, width: 520, height: 220 },
  );

  // 右列上：投票小测
  const ecoQuiz = quiz({
    id: 'fpq-eco-quiz',
    name: '集成投票小测',
    x: 1200,
    y: 228,
    width: 600,
    height: 470,
    prefix: '投票小测',
    question: '如果只能先接入一个集成，你选哪个？',
    options: [
      { id: 'fpq-eco-quiz-a', text: '企业微信 / 飞书通知', correct: true },
      { id: 'fpq-eco-quiz-b', text: 'GitHub 代码流转', correct: false },
      { id: 'fpq-eco-quiz-c', text: 'Google 日历同步', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    explanation: '教学示例投票：推荐先接 IM 通知，因为任务变动第一时间触达人；代码流转与日程同步可按团队习惯再补。',
    correctText: '好选择！先接 IM 通知覆盖最广。',
    wrongText: '也可以；不过示例推荐先接 IM 通知，触达最快。',
    variableName: 'fpq_poll_tool',
    style: {
      questionColor: C.inkText,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F5F8F7',
      optionHoverBg: C.mintSoft,
      accent: C.mintDeep,
      correctColor: C.ok,
      wrongColor: C.danger,
      fontSize: 18,
      questionSize: 24,
      radius: 20,
    },
    shadow: cardShadow,
  });

  // 右列下：提示音与音效开关卡片定位见上方 ecoAudioCard（x1200 y700）

  const nav = navNodes('fpq-eco', '生态与答疑 · 配对集成工具、排好上线步骤、翻看 FAQ 与模板市场、投票选集成，工具名称与用法均为教学示例。', 'fpq-eco-tip');
  const footer = footerText('fpq-eco-footer', '模板市场、集成与常见问题 · 工具名称与用法说明仅用于教学示例 · 配对、上线步骤排序与投票均可重置后重做');

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(summary, 'fadeIn', { startMode: 'withPrev', delay: 120 });
  animate(lead, 'fadeIn');
  animate(integrationMatch, 'slideInLeft', { duration: 600, startMode: 'withPrev', delay: 100 });
  animate(launchSort, 'riseIn', { startMode: 'withPrev', delay: 200 });
  animate(faqFlip1, 'riseIn', { startMode: 'withPrev', delay: 160 });
  animate(faqFlip2, 'riseIn', { startMode: 'withPrev', delay: 260 });
  animate(marketCard, 'riseIn', { startMode: 'withPrev', delay: 340 });
  animate(ecoQuiz, 'slideInRight', { startMode: 'withPrev', delay: 220 });
  animate(ecoAudioCard, 'riseIn', { startMode: 'withPrev', delay: 340 });
  animate(nav[0], 'fadeIn');
  animate(nav[1], 'fadeIn');
  animate(footer, 'fadeIn');

  add(
    p,
    grid,
    kick,
    title,
    num,
    summary,
    lead,
    ecoTip,
    integrationMatch,
    launchSort,
    faqFlip1,
    faqFlip2,
    marketCard,
    ecoQuiz,
    ecoAudioCard,
    ...nav,
    footer,
  );

  interact(p, 'pageEnter', [act.setVar('fpq_sound_on', 'false'), act.wait(700), act.show('fpq-eco-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fpq-page-summary')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fpq-page-step5')], { key: '2' });
  interact(p, 'keyDown', [act.show('fpq-eco-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fpq-eco-tip', 'fade')]);

  richNotes(p, {
    minutes: 3,
    script:
      '五步跑通之后，这一页帮大家少走弯路。先看左上集成配对：Slack 负责任务变动即时推送，GitHub 负责 PR 自动流转状态，企业微信负责审批卡片与待办，Google 日历负责把截止日同步到日程；请学员先连完四组配对。配对下方是集成上线步骤排序：先连接并授权账号，再配置触发条件并试运行，最后正式启用并通知成员，顺序不能反。中间两张翻转卡是最高频的两个问题：规则没触发，不要急着改规则，先按“三查”看日志——是否启用、条件字段是否有值、最近一次运行结果；历史任务导入则在项目设置里上传 CSV，按四列填写并去重。下面模板市场三看：看阶段、看字段、看规则，复制后先删掉用不上的规则。最后请大家在右侧投票：如果只能先接一个集成，你选哪个？示例推荐先接 IM 通知，触达最快。右下角可以试听提示音、停止，并用音效开关演示 toggle 变量。',
    goal: '能完成集成工具与用途的配对、排对集成上线步骤，掌握规则不触发的排查顺序与历史任务导入方法，并能按三看原则挑选模板。',
    points: [
      '四组集成配对：Slack 推送任务变动、GitHub 流转 PR 状态、企业微信发审批卡片与待办、Google 日历同步截止日。',
      '集成上线三步：连接并授权账号 → 配置触发条件并试运行 → 正式启用并通知成员；顺序反了容易把测试消息发给全员。',
      '规则没触发先“三查”：规则是否启用、条件字段是否有值、运行日志最近一次执行与重试记录，再决定改规则。',
      '历史任务导入：项目设置 → 导入任务上传 CSV，四列分别是标题、负责人、截止日期、优先级，重复任务勾选去重。',
      '挑模板三看：看阶段、看字段、看规则；复制后先删掉用不上的规则，第一条自动化越简单越容易跑通。',
    ],
    question: '团队反馈“规则没触发”，你会按什么顺序排查？最快能排除哪两种常见原因？',
    answer: '按三查顺序：先看规则是否启用，再看触发与条件字段是否有值（优先级、空闲时长），最后看运行日志最近一次结果与重试记录；最快能排除“规则被停用”和“条件字段为空导致永远不满足”这两类原因。',
    operation: '完成左侧四组集成工具配对，再把集成上线步骤按连接授权 → 配置试运行 → 正式启用排序；翻转中间两张 FAQ 卡片核对排查与导入步骤；点右侧投票小测体验变量写入；点右下角「提示音」单击 / 双击试听，点「停止」停止，点「音效开关」观察动态文本在 true / false 间切换；按 1 进入课程总结，按 2 返回第 5 步，按 F 全屏，按 H 提示，点击空白收起。',
    transition: '最后 4 分钟，我们把五步串成行动清单，并一起完成 30 分钟挑战。',
    board: '排查口诀：先看开关，再看字段，最后看日志。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 课程总结与 30 分钟挑战
function buildSummaryPage(): Page {
  const p = page(
    'fpq-page-summary',
    '课程总结与 30 分钟挑战',
    { type: 'gradient', color: C.ink, color2: C.ink2, angle: 140 },
    { type: 'fade', duration: 560, easing: 'easeOutCubic' },
  );

  const grid = gridOverlay('fpq-sum-grid', true);

  // 彩带粒子特效应位于内容下层
  const confetti = effect({
    id: 'fpq-sum-effect',
    name: '通关彩带特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.mint, C.gold, C.coral, '#7AA7FF', '#FFFFFF'],
    count: 90,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: true,
  });

  const kick = kicker('fpq-sum-kicker', '课程总结 · 30 分钟挑战', true);
  const title = pageTitle('fpq-sum-title', '把 30 分钟变成你的第一个自动化项目', 960, true);
  const num = pageNum('fpq-sum-num', '10 / 10', true);
  const summary = t({
    id: 'fpq-sum-summary',
    name: '挑战目标速记',
    x: 1080,
    y: 108,
    width: 480,
    height: 64,
    text: '30 分钟挑战目标：用一个真实小项目走完五步，完成后领取通关提示音并分享你的看板链接。',
    background: { type: 'solid', color: C.ink3 },
    radius: 16,
    padding: 10,
    style: { fontSize: 16, fontWeight: 600, color: C.mint, lineHeight: 1.5, valign: 'middle', wrap: true },
  });
  const lead = leadText(
    'fpq-sum-lead',
    '五步回顾后开始 30 分钟挑战：用真实小项目走完五步，完成后领取通关提示音。',
    960,
    true,
  );
  const sumTip = hintTip(
    'fpq-sum-tip',
    '总结页快捷键提示',
    'F 全屏 · 1 返回封面 · R 重置本页 · H 提示 · 点击空白收起',
    1100,
    186,
    700,
    30,
    'right',
    true,
  );

  // 左列上：五步法回顾填空
  const recapBlank = fillBlank({
    id: 'fpq-sum-blank',
    name: '五步法结课回顾填空',
    x: 120,
    y: 228,
    width: 800,
    height: 374,
    prefix: '结课回顾 · 填空',
    question: '回顾五步法：先创建项目并导入任务，再拆解任务与______，然后搭建自动化规则，最后查看看板并______。',
    blanks: [
      { id: 'fpq-sum-blank-1', label: '① 拆解任务之后要做什么？', placeholder: '填四个字', answers: ['分配角色', '角色分工', '分派角色'], width: 170 },
      { id: 'fpq-sum-blank-2', label: '② 查看看板之后要做什么？', placeholder: '填四个字', answers: ['发布复盘', '发布与复盘', '发布并复盘'], width: 170 },
    ],
    explanation: '拆解任务后要分配角色与权限；查看看板后要发布并复盘，五步才算闭环。',
    correctText: '五步法回顾正确！可以开始挑战了。',
    wrongText: '还有空没填对：想想拆解之后、看板之后分别做什么。',
    variableName: 'fpq_recap_blank',
    style: {
      questionColor: C.cream,
      textColor: '#C9E6E1',
      cardBg: C.ink3,
      cardBorder: C.line,
      inputBg: '#0E2A30',
      inputBorder: '#3A6C72',
      focusColor: C.mint,
      accent: C.mint,
      correctColor: '#4ADE80',
      wrongColor: '#FF9B80',
      fontSize: 19,
      questionSize: 20,
      radius: 20,
    },
    shadow: darkShadow,
  });

  // 左列下：行动清单排序
  const actionSort = sortable({
    id: 'fpq-sum-sort',
    name: '挑战后行动清单排序',
    x: 120,
    y: 614,
    width: 800,
    height: 286,
    prompt: '拖拽排序：把 30 分钟挑战后的行动清单按时间排好',
    items: [
      { id: 'fpq-sum-sort-1', text: '今天：用模板创建第一个项目并导入 10 条任务' },
      { id: 'fpq-sum-sort-2', text: '本周：搭好 3 条自动化规则并观察运行日志' },
      { id: 'fpq-sum-sort-3', text: '本月：把周报与复盘搬进数据看板' },
    ],
    correctOrder: ['fpq-sum-sort-1', 'fpq-sum-sort-2', 'fpq-sum-sort-3'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'fpq_action_order',
    explanation: '先今天、再本周、后本月，由小到大逐步养成习惯。',
    correctText: '行动清单排好了！从今天开始。',
    wrongText: '顺序不对：先今天，再本周，最后本月。',
    style: {
      promptColor: C.cream,
      itemBg: C.ink3,
      itemBorder: C.line,
      itemTextColor: C.cream,
      activeBg: '#1B4650',
      activeBorder: C.mint,
      correctColor: '#4ADE80',
      wrongColor: '#FF9B80',
      accent: C.mint,
      fontSize: 17,
      radius: 14,
    },
    shadow: darkShadow,
  });

  // 中列：30 分钟挑战计时器、状态与按钮
  const challengeTimer = timer({
    id: 'fpq-sum-timer',
    name: '30 分钟挑战计时器',
    x: 944,
    y: 228,
    width: 400,
    height: 176,
    mode: 'countdown',
    duration: 1800,
    autoStart: false,
    showControls: true,
    finishedText: '30 分钟到！提交你的挑战成果',
    style: { color: C.cream, bg: C.ink3, borderColor: C.line, accent: C.mint, fontSize: 46, radius: 20 },
    shadow: { enabled: false, color: C.ink, blur: 0, offsetX: 0, offsetY: 0, opacity: 0 },
  });

  const statusText = t({
    id: 'fpq-sum-status',
    name: '挑战状态（动态文本）',
    x: 944,
    y: 420,
    width: 400,
    height: 56,
    text: '挑战状态：{{fpq_challenge}}',
    background: { type: 'solid', color: C.ink3 },
    radius: 18,
    padding: 4,
    style: {
      fontSize: 21,
      fontWeight: 700,
      color: C.mint,
      align: 'center',
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
      letterSpacing: 1,
    },
  });

  const challengeBtn = actionBtn({
    id: 'fpq-sum-challenge',
    name: '开始 30 分钟挑战按钮',
    label: '开始 30 分钟挑战',
    x: 944,
    y: 488,
    width: 400,
    height: 56,
    icon: 'play',
    iconPosition: 'left',
    tone: 'mint',
    fontSize: 22,
  });
  interact(challengeBtn, 'click', [
    act.setVar('fpq_challenge', '进行中'),
    act.hide('fpq-sum-badge', 'fade'),
    act.hide('fpq-sum-warn', 'fade'),
    act.audio('fpq-chime-sparkle', false),
  ]);
  addPressFeedback(challengeBtn);
  withTip(challengeBtn, 'fpq-sum-tip');

  const doneBtn = actionBtn({
    id: 'fpq-sum-done',
    name: '完成挑战领取提示音按钮',
    label: '完成挑战 · 领取提示音',
    x: 944,
    y: 556,
    width: 400,
    height: 56,
    icon: 'trophy',
    iconPosition: 'left',
    tone: 'gold',
    fontSize: 21,
  });
  interact(doneBtn, 'click', [
    act.wait(160),
    act.branch(
      when('fpq_challenge', 'eq', '进行中'),
      [
        act.setVar('fpq_challenge', '已完成'),
        act.show('fpq-sum-badge', 'pop'),
        act.hide('fpq-sum-warn', 'fade'),
        act.audio('fpq-chime-success', false),
      ],
      [
        act.show('fpq-sum-warn', 'rise'),
        act.hide('fpq-sum-badge', 'fade'),
        act.audio('fpq-chime-alert', false),
      ],
    ),
  ]);
  addPressFeedback(doneBtn);
  withTip(doneBtn, 'fpq-sum-tip');

  const warnTip = t({
    id: 'fpq-sum-warn',
    name: '未开始挑战提示（初始隐藏）',
    x: 944,
    y: 622,
    width: 400,
    height: 40,
    text: '先点「开始 30 分钟挑战」再提交',
    visible: false,
    background: { type: 'solid', color: '#3A2420' },
    radius: 14,
    padding: 4,
    style: { fontSize: 16, fontWeight: 700, color: '#FF9B80', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const doneBadge = t({
    id: 'fpq-sum-badge',
    name: '通关徽章（初始隐藏）',
    x: 944,
    y: 622,
    width: 400,
    height: 40,
    text: '通关！挑战已完成，项目已上线',
    visible: false,
    background: { type: 'solid', color: C.okSoft },
    radius: 14,
    padding: 4,
    style: { fontSize: 17, fontWeight: 700, color: C.okDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const resetChallengeBtn = actionBtn({
    id: 'fpq-sum-reset-challenge',
    name: '重置挑战状态并重建本页按钮',
    label: '重置挑战状态并重建本页',
    x: 944,
    y: 676,
    width: 400,
    height: 46,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'darkGhost',
    fontSize: 17,
  });
  interact(resetChallengeBtn, 'click', [
    act.setVar('fpq_challenge', '待开始'),
    act.hide('fpq-sum-warn', 'fade'),
    act.hide('fpq-sum-badge', 'fade'),
    act.audio('fpq-chime-click', false),
    act.wait(140),
    act.resetPage(),
  ]);
  addPressFeedback(resetChallengeBtn);
  withTip(resetChallengeBtn, 'fpq-sum-tip');

  const timerTip = t({
    id: 'fpq-sum-timer-tip',
    name: '挑战计时说明',
    x: 944,
    y: 734,
    width: 400,
    height: 46,
    text: '挑战计时 30 分钟：到点前提交你的第一条自动化规则与看板截图。',
    style: { fontSize: 15, fontWeight: 500, color: '#C9E6E1', lineHeight: 1.5, wrap: true },
  });

  const audioBtn = actionBtn({
    id: 'fpq-sum-audio',
    name: '总结页提示音按钮',
    label: '提示音',
    x: 944,
    y: 800,
    width: 194,
    height: 46,
    icon: 'music',
    iconPosition: 'left',
    tone: 'darkGhost',
    fontSize: 17,
  });
  interact(audioBtn, 'click', [act.audio('fpq-chime-sparkle', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('fpq-chime-success', false)]);
  addPressFeedback(audioBtn);
  withTip(audioBtn, 'fpq-sum-tip');

  const stopBtn = actionBtn({
    id: 'fpq-sum-stop',
    name: '总结页停止音频按钮',
    label: '停止音频',
    x: 1152,
    y: 800,
    width: 192,
    height: 46,
    icon: 'stop',
    iconPosition: 'left',
    tone: 'darkGhost',
    fontSize: 17,
  });
  interact(stopBtn, 'click', [act.stopAudio()]);
  addPressFeedback(stopBtn);
  withTip(stopBtn, 'fpq-sum-tip');

  const keyHint = t({
    id: 'fpq-sum-hint',
    name: '总结页快捷键说明',
    x: 944,
    y: 860,
    width: 400,
    height: 32,
    text: '按 R 重置本页 · 按 F 全屏 · 按 1 返回封面',
    style: { fontSize: 15, fontWeight: 500, color: C.mutedDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右列上：五步路径回顾卡
  const stepRows = [
    '创建项目并导入任务：init → import → status',
    '拆解任务并分配角色：优先级排序 + 权限配对',
    '搭建自动化规则：触发 → 条件 → 动作',
    '查看数据看板：折线、柱状、环形与指标表',
    '发布与复盘：三项确认 + iframe + 复盘三问',
  ];
  const stepsChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'fpq-sum-steps-bg',
      name: '五步路径回顾底板',
      x: 0,
      y: 0,
      width: 432,
      height: 392,
      radius: 22,
      fill: { type: 'solid', color: C.ink3 },
      stroke: { color: C.line, width: 2 },
      shadow: darkShadow,
    }),
    t({
      id: 'fpq-sum-steps-title',
      name: '五步路径回顾标题',
      x: 22,
      y: 12,
      width: 388,
      height: 34,
      text: '五步上手路径 · 回顾',
      style: { fontSize: 21, fontWeight: 700, color: C.cream, valign: 'middle', wrap: false, lineHeight: 1.25 },
    }),
  ];
  stepRows.forEach((row, index) => {
    const y = 56 + index * 58;
    stepsChildren.push(
      t({
        id: `fpq-sum-step-${index + 1}-num`,
        name: `步骤 ${index + 1} 编号`,
        x: 22,
        y,
        width: 44,
        height: 32,
        text: `0${index + 1}`,
        style: { fontFamily: C.mono, fontSize: 18, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: `fpq-sum-step-${index + 1}-text`,
        name: `步骤 ${index + 1} 回顾文字`,
        x: 70,
        y: y - 2,
        width: 344,
        height: 44,
        text: row,
        style: { fontSize: 15, fontWeight: 500, color: '#C9E6E1', lineHeight: 1.45, wrap: true },
      }),
    );
  });
  stepsChildren.push(
    t({
      id: 'fpq-sum-steps-note',
      name: '五步回顾补充说明',
      x: 22,
      y: 334,
      width: 388,
      height: 48,
      text: '每完成一步，就在看板上把对应任务卡移到「已完成」，五步走完即项目上线。',
      style: { fontSize: 14, fontWeight: 500, color: C.mutedDark, lineHeight: 1.5, wrap: true },
    }),
  );
  const stepsCard = group(stepsChildren, {
    id: 'fpq-sum-steps',
    name: '五步上手路径回顾卡片',
    x: 1368,
    y: 228,
    width: 432,
    height: 392,
  });

  // 右列下：后续操作卡
  const restartBtn = actionBtn({
    id: 'fpq-sum-restart',
    name: '重新学习按钮',
    label: '重新学习（回到第 1 页）',
    x: 22,
    y: 58,
    width: 388,
    height: 50,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'mint',
    fontSize: 17,
  });
  interact(restartBtn, 'click', [act.restart()]);
  addPressFeedback(restartBtn);
  withTip(restartBtn, 'fpq-sum-tip');

  const coverBtn = actionBtn({
    id: 'fpq-sum-cover',
    name: '返回封面按钮',
    label: '返回封面',
    x: 22,
    y: 116,
    width: 388,
    height: 50,
    icon: 'home',
    iconPosition: 'left',
    tone: 'darkGhost',
    fontSize: 17,
  });
  interact(coverBtn, 'click', [act.first()]);
  addPressFeedback(coverBtn);
  withTip(coverBtn, 'fpq-sum-tip');

  const fullBtn = actionBtn({
    id: 'fpq-sum-full',
    name: '全屏展示按钮',
    label: '全屏展示 / 双击退出',
    x: 22,
    y: 174,
    width: 388,
    height: 50,
    icon: 'monitor',
    iconPosition: 'left',
    tone: 'darkGhost',
    fontSize: 17,
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(fullBtn, 'doubleClick', [act.fullscreen(true)]);
  addPressFeedback(fullBtn);
  withTip(fullBtn, 'fpq-sum-tip');

  const actionsCard = group(
    [
      shape('roundRect', {
        id: 'fpq-sum-actions-bg',
        name: '后续操作卡片底板',
        x: 0,
        y: 0,
        width: 432,
        height: 264,
        radius: 22,
        fill: { type: 'solid', color: C.ink3 },
        stroke: { color: C.line, width: 2 },
        shadow: darkShadow,
      }),
      t({
        id: 'fpq-sum-actions-title',
        name: '后续操作标题',
        x: 22,
        y: 12,
        width: 388,
        height: 34,
        text: '接下来做什么',
        style: { fontSize: 20, fontWeight: 700, color: C.cream, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      restartBtn,
      coverBtn,
      fullBtn,
      t({
        id: 'fpq-sum-actions-hint',
        name: '后续操作快捷键提示',
        x: 22,
        y: 230,
        width: 388,
        height: 26,
        text: '按 F 全屏 · 按 1 返回封面 · 按 R 重置本页',
        style: { fontSize: 14, fontWeight: 500, color: C.mutedDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'fpq-sum-actions', name: '后续操作卡片', x: 1368, y: 636, width: 432, height: 264 },
  );

  const footer = footerText(
    'fpq-sum-footer',
    'FlowPilot 快速上手 · 30 分钟挑战 · 完成挑战后可在团队频道分享你的看板链接（示例） · 按 R 可重置本页重新挑战',
    true,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(summary, 'fadeIn', { startMode: 'withPrev', delay: 120 });
  animate(lead, 'fadeIn');
  animate(recapBlank, 'riseIn', { startMode: 'withPrev', delay: 120 });
  animate(actionSort, 'slideInLeft', { startMode: 'withPrev', delay: 220 });
  animate(challengeTimer, 'zoomIn', { startMode: 'withPrev', delay: 140 });
  animate(statusText, 'fadeIn');
  animate(challengeBtn, 'riseIn', { startMode: 'withPrev', delay: 100 });
  animate(doneBtn, 'riseIn', { startMode: 'withPrev', delay: 170 });
  animate(resetChallengeBtn, 'fadeIn');
  animate(timerTip, 'fadeIn');
  animate(audioBtn, 'fadeIn');
  animate(stopBtn, 'fadeIn', { startMode: 'withPrev', delay: 60 });
  animate(keyHint, 'fadeIn');
  animate(stepsCard, 'slideInRight', { startMode: 'withPrev', delay: 200 });
  animate(actionsCard, 'riseIn', { startMode: 'withPrev', delay: 300 });
  animate(footer, 'fadeIn');

  add(
    p,
    grid,
    confetti,
    kick,
    title,
    num,
    summary,
    lead,
    sumTip,
    recapBlank,
    actionSort,
    challengeTimer,
    statusText,
    challengeBtn,
    doneBtn,
    warnTip,
    doneBadge,
    resetChallengeBtn,
    timerTip,
    audioBtn,
    stopBtn,
    keyHint,
    stepsCard,
    actionsCard,
    footer,
  );

  interact(p, 'pageEnter', [act.setVar('fpq_challenge', '待开始'), act.wait(700), act.show('fpq-sum-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.first()], { key: '1' });
  interact(p, 'keyDown', [act.setVar('fpq_challenge', '待开始'), act.hide('fpq-sum-warn', 'fade'), act.hide('fpq-sum-badge', 'fade'), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.show('fpq-sum-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [
    act.hide('fpq-sum-tip', 'fade'),
    act.hide('fpq-sum-warn', 'fade'),
    act.hide('fpq-sum-badge', 'fade'),
  ]);

  richNotes(p, {
    minutes: 4,
    script:
      '最后用 4 分钟做课程总结与挑战。先带学员看右上的五步回顾：创建项目并导入任务、拆解任务并分配角色、搭建自动化规则、查看数据看板、发布与复盘——每一步都能在上一页找到对应的操作。左侧两道结课填空请学员补全：拆解之后是分配角色，看板之后是发布复盘，五步才算闭环；下面行动清单按今天、本周、本月排好，把课上练习变成真实习惯。然后开始 30 分钟挑战：点中间「开始 30 分钟挑战」，状态会变成“进行中”，计时器开始倒计时，彩带也会庆祝一下；用一个真实小项目走完五步后点「完成挑战 · 领取提示音」，会写入“已完成”并播放通关提示音。如果没开始就点完成，会提示先开始。最后可以用「重新学习」回第 1 页、用「返回封面」或按 1 回到封面，也可以全屏展示与停止音频。',
    goal: '用五步回顾与 30 分钟挑战把知识变成行动，并熟悉重新学习、返回封面、全屏与停止音频等课堂控制。',
    points: [
      '五步闭环：创建项目并导入任务 → 拆解任务并分配角色 → 搭建自动化规则 → 查看数据看板 → 发布与复盘。',
      '结课填空：拆解之后要分配角色与权限；看板之后要发布与复盘；行动清单按今天、本周、本月排序。',
      '30 分钟挑战：点「开始 30 分钟挑战」状态变“进行中”并开始倒计时；未开始就点完成会提示先开始，并响警示音。',
      '完成后写入 fpq_challenge = 已完成，弹出通关徽章并播放成功提示音；「重置挑战状态」会清空变量并重建本页。',
      '课堂控制：重新学习（restart）、返回封面（first）、全屏展示（单击进入 / 双击退出）、停止音频、点击空白收起提示。',
    ],
    question: '如果 30 分钟到了还没做完，应该先交付哪一部分？',
    answer: '优先交付一条真正在跑的自动化规则和一个可看的看板：先把 P0 超时升级规则跑通、把任务导入让看板有数据，再补发布与复盘；宁可一条规则稳定运行，也不要五步都做一半。',
    operation: '完成左侧结课填空与行动清单排序；点「开始 30 分钟挑战」再点「完成挑战 · 领取提示音」体验条件分支与成功音；不开始直接点完成可看警示提示；点「重置挑战状态并重建本页」或按 R 重置；点「重新学习」「返回封面」「全屏展示」；点「提示音」/ 双击听星光与成功音，点「停止音频」停止；按 F 全屏、按 1 返回封面、按 H 显示提示、点击空白画布收起提示。',
    transition: '课程到这里结束。带着这份行动清单，今天就去创建你的第一个 FlowPilot 项目吧。',
    board: '结课口诀：建项目、拆任务、搭规则、看数据、做复盘——30 分钟，跑通第一个项目。',
  });
  return p;
}

// __PAGE_BUILDERS__

/** 创建「FlowPilot 快速上手：30 分钟落地第一个项目」内置模板项目 */
export function createFlowpilotQuickstartTemplate(): Project {
  const project = makeProject({
    name: 'FlowPilot 快速上手：30 分钟落地第一个项目',
    description:
      '面向 FlowPilot 新用户的产品上手与培训演示模板：深色控制台底配电光薄荷与纸白卡片，按“创建项目 → 拆解任务 → 搭建自动化 → 查看数据看板 → 发布与复盘”五步路径展开，共 10 页，覆盖全部 21 类节点、四种节点事件与页面事件、15 种交互动作、动态文本、条件分支与内嵌 SVG / WAV 素材；全部数据与规则均为教学示例。',
    templateId: 'flowpilot-quickstart',
    pages: [
      buildCoverPage(),
      buildOverviewPage(),
      buildTourPage(),
      buildStep1Page(),
      buildStep2Page(),
      buildStep3Page(),
      buildStep4Page(),
      buildStep5Page(),
      buildEcoPage(),
      buildSummaryPage(),
    ],
    variables: vars(
      ['fpq_step', '0'],
      ['fpq_focus_module', '任务看板'],
      ['fpq_board_view', '看板视图'],
      ['fpq_config_blank', ''],
      ['fpq_task_order', ''],
      ['fpq_role_match', ''],
      ['fpq_threshold', '4'],
      ['fpq_auto_level', '待评估'],
      ['fpq_auto_order', ''],
      ['fpq_auto_blank', ''],
      ['fpq_quiz_auto', ''],
      ['fpq_quiz_chart', ''],
      ['fpq_publish_step', '0'],
      ['fpq_publish_checks', '0'],
      ['fpq_quiz_publish', ''],
      ['fpq_int_match', ''],
      ['fpq_launch_order', ''],
      ['fpq_poll_tool', ''],
      ['fpq_sound_on', 'false'],
      ['fpq_recap_blank', ''],
      ['fpq_action_order', ''],
      ['fpq_challenge', '待开始'],
    ),
    assets: buildFlowpilotAssets(),
  });

  // 游戏化后处理：FlowPilot 30 分钟上线训练营玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'classroom',
    badges: [
      badge('badge-fpq-intern', '实习工程师', '连续 2 题首次作答正确', 'cpu', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-fpq-project', '建项目', '3 题以上首答正确率 80%', 'folder', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('badge-fpq-split', '拆任务', '2 题无提示全对', 'list', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('badge-fpq-rule', '规则引擎', '累计表现分达到 500', 'settings', { kind: 'scoreAtLeast', points: 500 }),
      badge('badge-fpq-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-fpq-board', '看板取证', '经验等级达到 Lv.3', 'chartBar', { kind: 'levelAtLeast', level: 3 }),
      badge('badge-fpq-launch', '上线徽章', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-fpq-1', '快速认识', 'fpq-page-overview'),
      pathNode('lp-fpq-2', '界面导览', 'fpq-page-tour'),
      pathNode('lp-fpq-3', '创建项目', 'fpq-page-step1'),
      pathNode('lp-fpq-4', '拆解任务', 'fpq-page-step2'),
      pathNode('lp-fpq-5', '规则引擎', 'fpq-page-step3'),
      pathNode('lp-fpq-6', '数据看板', 'fpq-page-step4'),
      pathNode('lp-fpq-7', '发布复盘', 'fpq-page-step5'),
    ],
    chapters: {
      'fpq-page-overview': { index: '01', total: '05', title: '简报导览', subtitle: '5 分钟认识 FlowPilot' },
      'fpq-page-step1': { index: '02', total: '05', title: '任务舱 01', subtitle: '创建项目与导入任务' },
      'fpq-page-step2': { index: '03', total: '05', title: '任务舱 02', subtitle: '拆解任务与分配角色' },
      'fpq-page-step3': { index: '04', total: '05', title: '任务舱 03', subtitle: '搭建自动化规则' },
      'fpq-page-summary': { index: '05', total: '05', title: '终局挑战', subtitle: '30 分钟挑战与总结' },
    },
    transitions: {
      'fpq-page-tour': 'slideLeft',
      'fpq-page-step4': 'zoom',
      'fpq-page-step5': 'flip',
      'fpq-page-eco': 'blinds',
    },
    practice: ['fpq-eco-quiz'],
    goalCard: {
      title: '目标：30 分钟上线首个项目',
      points: ['走完五步上手路径', '搭出一条自动化规则', '通过 30 分钟挑战'],
      minutes: 30,
      rewardPreview: '首个项目上线徽章',
    },
    hook: { text: '30 分钟上线第一个项目，从哪一步开始？', x: 1180, y: 606, width: 620, height: 64 },
  });
  return project;
}
