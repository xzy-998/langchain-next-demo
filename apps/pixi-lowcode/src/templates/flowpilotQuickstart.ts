/**
 * 内置模板：FlowPilot 快速上手：30 分钟落地第一个项目
 *
 * 模板定位：虚构 SaaS 产品「FlowPilot · 团队流程自动化协作平台」的新用户上手课程（功能演示 / 产品上手）。
 * 视觉：深色控制台底 #0B1B1F + 电光薄荷 #5FD3C4 + 纸白卡片，科技感与清晰步骤编号并存。
 * 与现有 FlowPilot 发布演示呼应，本模板聚焦「从注册到跑通第一个项目」的五步实操路径。
 *
 * 页面结构（共 30 页，全部数据与命令均为教学示例）：
 * 01 封面 — 控制台 / 任务看板 SVG 插画、五步速览、开始上手 / 提示音 / 全屏按钮与课程地图热点；
 * 02 5 分钟认识 FlowPilot — 四张 KPI 卡、折线图与柱状图、两张价值翻转卡与界面入口热点；
 * 03 界面导览 — 整页界面示意图 + 四个热点、四大模块标签页、动态聚焦文本与模块按钮；
 * 04 第 1 步：创建项目与导入任务 — 五步步骤条、命令行导入代码块、配置填空、限时计时器与提速三招；
 * 05 第 2 步：拆解任务与分配角色 — 任务优先级拖拽排序、角色权限连线配对、看板预览热点与视图切换；
 * 06 第 3 步：搭建自动化规则 — JSON 规则代码块、流程 SVG、触发→条件→动作排序、阈值滑块 + 分支、填空与随堂小测；
 * 07 第 4 步：查看数据看板 — 折线图 / 柱状图 / 环形图、指标表格、视图标签页、读图选择题与口径热点；
 * 08 第 5 步：发布与复盘 — 发布步骤条、iframe 嵌入代码块、进度条完成度、10 分钟复盘计时器、发布小测与热点；
 * 09 模板市场、集成与常见问题 — 集成工具配对、上线步骤排序、两张 FAQ 翻转卡、投票小测与提示音控制；
 * 第 5 章 玩法工坊（10 章节页 + 11–16）— 规则触发打地鼠、快捷键记忆翻牌、控制台寻宝、超时升级流程排序、90 秒术语配对、大促前分支选择；
 * 第 6 章 行业实战（17 章节页 + 18–22）— 电商订单全链路、商业汇报 ROI 计算器、教育教务自动化、制造 90 秒限时搭建、财务分级审批；
 * 第 7 章 高手进阶（23 章节页 + 24–29）— 模板 DIY、排错挑战、集成地图、安全合规、催周报规则拼装、投票与 30 天计划；
 * 30 课程总结与 30 分钟挑战 — 回顾填空、行动清单排序、挑战计时器与状态分支、彩带特效与重启 / 返回封面按钮。
 *
 * 使用到的新能力：全部 21 类节点、四种节点事件与页面事件、15 种交互动作、act.branch、act.wait、
 * 动态文本 {{变量}}、内嵌 3 张原创 SVG 与 4 段 WAV 提示音、12 种页面转场、8 个章节过场卡、6 个闯关玩法与多个行业案例。
 */

import type { Action, AnimationClip, Asset, ButtonNode, GroupNode, Page, Project, SceneNode, TextNode } from '@/shared/types';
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
    '30 分钟启程',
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
  const num = pageNum('fpq-cv-num', '01 / 30', true);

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
    text: '本课共 30 页 · 约 70 分钟 · 5 步上手 + 6 关游戏 + 8 个行业实战 + 7 个进阶专题 · 数据为教学示例',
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
    tip: '本课共 30 页：第 2–3 页认识产品与界面，第 4–8 页按五步实操，第 9 页讲模板市场与集成，第 10–29 页是玩法工坊、行业实战与高手进阶，第 30 页做 30 分钟挑战。全程约 70 分钟。',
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
    text: '课程地图：02–03 导览 · 04–08 五步实操 · 09 生态答疑 · 10–29 玩法与实战 · 30 挑战复盘',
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
      '欢迎来到《FlowPilot 快速上手：30 分钟落地第一个项目》。这门课面向第一次接触 FlowPilot 的新成员、客户成功同学和内部赋能团队，目标很直接：用一个番茄钟的时间，亲手跑通一个会自己流转的小项目。请看页面下方的五步路径：创建项目、拆解任务、搭建自动化、查看数据看板、发布与复盘；右侧就是 FlowPilot 控制台与任务看板的样子。全课共 30 页、约 70 分钟，所有数据、命令与规则都是教学示例，可以在练习环境里大胆点、大胆改。',
    goal: '让学员知道本课的学习目标、五步上手路径与交互方式，建立“30 分钟能跑通第一个项目”的信心。',
    points: [
      '课程主线是五步：创建项目与导入任务、拆解任务与分配角色、搭建自动化规则、查看数据看板、发布与复盘。',
      '五步路径依次落在第 4 页到第 8 页；第 2–3 页先认识产品与界面，第 9 页做生态补充，第 10–29 页是玩法工坊、行业实战与高手进阶，第 30 页做 30 分钟挑战。',
      '全课共 30 页、约 70 分钟；所有数据、命令和规则均为教学示例，练习时可以放心修改。',
      '操作方式：点击「开始上手」进入下一页，按 F 全屏，按 1 直达第 2 页，按 H 显示课程地图，点击空白处收起提示。',
      '「提示音」单击播放点击音、双击播放星光音；「全屏演示」单击进入全屏、双击退出全屏。',
    ],
    question: '如果只有 30 分钟，你觉得应该先做哪一步？为什么？',
    answer: '先创建项目并导入任务：没有项目与任务，后面的拆解、自动化和看板都没有数据可依托；导入任务之后每一步都有看得见的结果。',
    operation: '点击「开始上手」进入第 2 页；点击右侧「课程地图」热点查看 30 页路线；投影时点「全屏演示」或按 F；按 1 直接跳到第 2 页；单击或双击「提示音」试听两段音效；点击空白画布可收起顶部提示。',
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
  const num = pageNum('fpq-ov-num', '02 / 30');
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
  const num = pageNum('fpq-tour-num', '03 / 30');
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
  const num = pageNum('fpq-step1-num', '04 / 30');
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
  const num = pageNum('fpq-step2-num', '05 / 30');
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
    correctText: '四组配对全对！权限边界清晰。',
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
  const num = pageNum('fpq-step3-num', '06 / 30');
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
  const num = pageNum('fpq-step4-num', '07 / 30');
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
  const num = pageNum('fpq-step5-num', '08 / 30');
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
  const num = pageNum('fpq-eco-num', '09 / 30');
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
    'F 全屏 · 1 第 30 页 · 2 回第 5 步 · H 提示 · 点击空白收起',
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
    correctText: '四组配对全对！集成选型心里有数了。',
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
  const num = pageNum('fpq-sum-num', '30 / 30', true);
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

// ================================================================ 扩展章节公共组件（第 10–29 页）

/** 扩展内容页：浅色内容页骨架（转场由 applyTemplateGameFeel 统一按语义覆盖） */
function extContentPage(id: string, name: string): Page {
  return page(
    id,
    name,
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
}

/** 扩展章节页：深色控制台页骨架（章节卡由 applyTemplateGameFeel 统一写入） */
function extChapterPage(id: string, name: string): Page {
  return page(
    id,
    name,
    { type: 'gradient', color: C.ink, color2: C.ink2, angle: 140 },
    { type: 'fade', duration: 260, easing: 'easeOutCubic' },
  );
}

/** 判题组件统一浅色卡片样式 */
const extQuizStyle = {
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
  questionSize: 23,
  radius: 20,
};

/** 填空组件统一浅色卡片样式 */
const extBlankStyle = {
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
  questionSize: 20,
  radius: 20,
};

/** 扩展页内容卡片：图标 + 标题 + 多行正文（可切换深色） */
function extCard(input: {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  body: string;
  icon: string;
  accent: string;
  tint: string;
  titleSize?: number;
  bodySize?: number;
  dark?: boolean;
}): GroupNode {
  const dark = input.dark ?? false;
  return group(
    [
      shape('roundRect', {
        id: `${input.id}-bg`,
        name: `${input.title}卡片底板`,
        x: 0,
        y: 0,
        width: input.width,
        height: input.height,
        radius: 20,
        fill: { type: 'solid', color: dark ? C.ink3 : C.card },
        stroke: { color: dark ? C.line : C.rule, width: 2 },
        shadow: dark ? darkShadow : cardShadow,
      }),
      icon({
        id: `${input.id}-icon`,
        name: '卡片图标',
        x: 20,
        y: 18,
        width: 44,
        height: 44,
        icon: input.icon,
        color: input.accent,
        strokeWidth: 2,
        background: { type: 'solid', color: input.tint },
        radius: 12,
      }),
      t({
        id: `${input.id}-title`,
        name: '卡片标题',
        x: 76,
        y: 16,
        width: input.width - 96,
        height: 48,
        text: input.title,
        style: {
          fontSize: input.titleSize ?? 22,
          fontWeight: 700,
          color: dark ? C.cream : C.inkText,
          valign: 'middle',
          wrap: false,
          lineHeight: 1.25,
        },
      }),
      t({
        id: `${input.id}-body`,
        name: '卡片正文',
        x: 20,
        y: 72,
        width: input.width - 40,
        height: input.height - 84,
        text: input.body,
        style: {
          fontSize: input.bodySize ?? 17,
          fontWeight: 400,
          color: dark ? '#C9E6E1' : C.body,
          lineHeight: 1.55,
          wrap: true,
        },
      }),
    ],
    { id: input.id, name: `${input.title}卡片`, x: input.x, y: input.y, width: input.width, height: input.height },
  );
}

/** 扩展页成功横幅（初始隐藏，由交互 show 弹出） */
function extBanner(input: {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  body: string;
  icon?: string;
  tone?: 'ok' | 'gold';
  dark?: boolean;
}): GroupNode {
  const ok = (input.tone ?? 'ok') === 'ok';
  const dark = input.dark ?? false;
  const bg = ok ? (dark ? C.mintDark : C.okSoft) : dark ? '#3A3220' : C.goldSoft;
  const border = ok ? C.ok : C.gold;
  const accent = ok ? (dark ? C.mint : C.okDeep) : dark ? C.goldLight : C.goldDeep;
  const bodyColor = dark ? '#C9E6E1' : C.inkText;
  return group(
    [
      shape('roundRect', {
        id: `${input.id}-bg`,
        name: '横幅底板',
        x: 0,
        y: 0,
        width: input.width,
        height: input.height,
        radius: 22,
        fill: { type: 'solid', color: bg },
        stroke: { color: border, width: 3 },
        shadow: cardShadow,
      }),
      icon({
        id: `${input.id}-icon`,
        name: '横幅图标',
        x: 24,
        y: Math.round((input.height - 56) / 2),
        width: 56,
        height: 56,
        icon: input.icon ?? 'trophy',
        color: accent,
        strokeWidth: 2,
      }),
      t({
        id: `${input.id}-title`,
        name: '横幅标题',
        x: 96,
        y: 14,
        width: input.width - 120,
        height: 42,
        text: input.title,
        style: { fontSize: 26, fontWeight: 800, color: accent, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: `${input.id}-body`,
        name: '横幅说明',
        x: 96,
        y: 56,
        width: input.width - 120,
        height: input.height - 66,
        text: input.body,
        style: { fontSize: 17, fontWeight: 500, color: bodyColor, lineHeight: 1.5, wrap: true },
      }),
    ],
    {
      id: input.id,
      name: `成功横幅 · ${input.title}`,
      x: input.x,
      y: input.y,
      width: input.width,
      height: input.height,
      visible: false,
    },
  );
}

/** 扩展页小标签（圆角胶囊） */
function extTag(
  id: string,
  name: string,
  text: string,
  x: number,
  y: number,
  width: number,
  tone: 'mint' | 'gold' | 'coral' | 'dark' = 'mint',
  height = 42,
): TextNode {
  const palettes = {
    mint: { bg: C.mintSoft, color: C.mintDeep },
    gold: { bg: C.goldSoft, color: C.goldDeep },
    coral: { bg: C.coralSoft, color: C.coralDeep },
    dark: { bg: C.ink3, color: C.mint },
  };
  const palette = palettes[tone];
  return t({
    id,
    name,
    x,
    y,
    width,
    height,
    text,
    background: { type: 'solid', color: palette.bg },
    radius: Math.round(height / 2),
    padding: 4,
    style: {
      fontSize: 16,
      fontWeight: 700,
      color: palette.color,
      align: 'center',
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
}

/** 扩展页手动摇晃片段：点错 / 超限时的反馈动画 */
function extShakeClip(node: SceneNode, name = '摇晃提醒'): AnimationClip {
  return animate(node, 'shake', { trigger: 'manual', duration: 480, name });
}

/** 扩展页通用页面级快捷键与提示交互（F 全屏 / 1 下一页 / 2 上一页 / H 提示 / 点击空白收起） */
function extPageKeys(p: Page, tipId: string): void {
  interact(p, 'pageEnter', [act.wait(700), act.show(tipId, 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.next()], { key: '1' });
  interact(p, 'keyDown', [act.prev()], { key: '2' });
  interact(p, 'keyDown', [act.show(tipId, 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide(tipId, 'fade')]);
}

// ---------------------------------------------------------------- 11 章节 05 · 玩法工坊
function buildCh5Page(): Page {
  const p = extChapterPage('fpq-page-ch5', '第 5 章 · 玩法工坊');

  const grid = gridOverlay('ext11-grid', true);
  const kick = t({
    id: 'ext11-kicker',
    name: '章节眉标',
    x: 120,
    y: 78,
    width: 900,
    height: 34,
    text: 'CHAPTER 05 / 08 · 玩法工坊',
    style: {
      fontFamily: C.mono,
      fontSize: 22,
      fontWeight: 600,
      color: C.mint,
      letterSpacing: 2,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
  const num = pageNum('ext11-num', '10 / 30', true);
  const bigNum = t({
    id: 'ext11-big',
    name: '章节序号 05',
    x: 112,
    y: 120,
    width: 500,
    height: 240,
    text: '05',
    opacity: 0.22,
    style: {
      fontFamily: C.mono,
      fontSize: 200,
      fontWeight: 800,
      color: C.mint,
      lineHeight: 1,
      valign: 'middle',
      wrap: false,
      letterSpacing: -6,
    },
  });
  const title = t({
    id: 'ext11-title',
    name: '章节标题',
    x: 118,
    y: 390,
    width: 760,
    height: 124,
    text: '玩法工坊',
    style: { fontSize: 96, fontWeight: 800, color: C.cream, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const subtitle = t({
    id: 'ext11-subtitle',
    name: '章节副标题',
    x: 122,
    y: 530,
    width: 820,
    height: 46,
    text: '6 个闯关小游戏，把五步练成肌肉记忆',
    style: { fontSize: 30, fontWeight: 700, color: C.gold, lineHeight: 1.3, valign: 'middle', wrap: false },
  });
  const desc = t({
    id: 'ext11-desc',
    name: '章节导语',
    x: 122,
    y: 598,
    width: 780,
    height: 120,
    text: '先玩再学：触发敲敲算练规则计数、快捷键翻牌记效率技巧、热点寻宝认全界面入口……每个小游戏都即时计分、可以重来，通关后再回主线继续。',
    style: { fontSize: 20, fontWeight: 400, color: '#C9E6E1', lineHeight: 1.65, wrap: true },
  });
  const chips = [
    extTag('ext11-chip-1', '标签 · 6 个闯关', '6 个闯关小游戏', 122, 744, 220, 'dark'),
    extTag('ext11-chip-2', '标签 · 即时反馈', '即时计分反馈', 360, 744, 200, 'dark'),
    extTag('ext11-chip-3', '标签 · 随时重来', '随时可重来', 578, 744, 180, 'dark'),
  ];

  // 右侧：6 个闯关小游戏速览卡（2 列 × 3 行）
  const gameDefs = [
    { title: '触发敲敲算', body: '按算式答案敲对地鼠数量', icon: 'target', accent: C.mint, tint: C.mintDark },
    { title: '快捷键翻牌', body: '翻面记住 6 个高频快捷键', icon: 'keyboard', accent: C.gold, tint: '#3A3220' },
    { title: '控制台寻宝', body: '找出藏在界面里的 5 个入口', icon: 'search', accent: C.mintLight, tint: C.mintDark },
    { title: '流程步骤排序', body: '拖拽排好超时升级五步', icon: 'layers', accent: C.goldLight, tint: '#3A3220' },
    { title: '术语限时配对', body: '90 秒连对 5 个自动化术语', icon: 'link', accent: '#FF9B80', tint: '#3A2420' },
    { title: '场景分支选择', body: '两幕情境，走出你的结局', icon: 'flag', accent: '#9FB6FF', tint: '#1F2E4A' },
  ];
  const games = gameDefs.map((def, i) =>
    extCard({
      id: `ext11-game-${i + 1}`,
      x: 1000 + (i % 2) * 410,
      y: 176 + Math.floor(i / 2) * 160,
      width: 390,
      height: 144,
      title: def.title,
      body: def.body,
      icon: def.icon,
      accent: def.accent,
      tint: def.tint,
      titleSize: 21,
      bodySize: 15,
      dark: true,
    }),
  );

  const startBtn = actionBtn({
    id: 'ext11-start',
    name: '开始第 1 关按钮',
    label: '开始第 1 关 · 打地鼠',
    x: 1000,
    y: 700,
    width: 440,
    height: 68,
    icon: 'play',
    iconPosition: 'left',
    tone: 'mint',
    fontSize: 25,
  });
  interact(startBtn, 'click', [act.audio('fpq-chime-click', false), act.goto('fpq-page-whack')]);
  addPressFeedback(startBtn);
  withTip(startBtn, 'ext11-tip');

  const skipBtn = actionBtn({
    id: 'ext11-skip',
    name: '跳过本章按钮',
    label: '跳过 · 看行业实战',
    x: 1460,
    y: 700,
    width: 340,
    height: 68,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'darkGhost',
    fontSize: 21,
  });
  interact(skipBtn, 'click', [act.audio('fpq-chime-click', false), act.goto('fpq-page-ch6')]);
  addPressFeedback(skipBtn);
  withTip(skipBtn, 'ext11-tip');

  const mapHotspot = hotspot({
    id: 'ext11-hotspot',
    name: '热点 · 玩法说明',
    x: 1744,
    y: 782,
    width: 48,
    height: 48,
    label: '玩法说明',
    tip: '6 个闯关都和前面五步呼应：打地鼠练规则计数、翻牌记快捷键、寻宝认界面、排序理流程、配对记术语、分支练决策；每个小游戏都能重来，不计入必答题。',
    color: C.gold,
    labelColor: C.cream,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 340,
  });
  const tip = hintTip(
    'ext11-tip',
    '玩法工坊快捷键提示',
    'F 全屏 · 1 下一关 · 2 上一页 · H 提示 · 点击空白收起',
    1100,
    128,
    700,
    30,
    'right',
    true,
  );
  const nav = navNodes('ext11', '玩法工坊 · 点「开始第 1 关 · 打地鼠」进入第 11 页；也可以按 1 直接进入下一关。', 'ext11-tip');
  const footer = footerText('ext11-footer', '第 5 章 · 玩法工坊 · 6 个闯关小游戏均为课堂互动练习 · 题目与数据为教学示例', true);

  add(
    p,
    grid,
    kick,
    num,
    bigNum,
    title,
    subtitle,
    desc,
    ...chips,
    ...games,
    startBtn,
    skipBtn,
    mapHotspot,
    tip,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(num, 'fadeIn');
  animate(bigNum, 'zoomIn', { duration: 640 });
  animate(title, 'riseIn');
  animate(subtitle, 'fadeIn');
  animate(desc, 'fadeIn');
  animate(bigNum, 'float', { startMode: 'delay', delay: 720 });
  chips.forEach((chip, i) => animate(chip, 'riseIn', { startMode: 'delay', delay: 300 + i * 70 }));
  games.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 360 + i * 70 }));
  animate(startBtn, 'zoomIn', { startMode: 'delay', delay: 780 });
  animate(skipBtn, 'fadeIn', { startMode: 'delay', delay: 840 });
  animate(mapHotspot, 'fadeIn', { startMode: 'delay', delay: 840 });
  animate(tip, 'fadeIn', { startMode: 'delay', delay: 880 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 920 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 940 });

  extPageKeys(p, 'ext11-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 5 章「玩法工坊」。前面五步已经带大家把项目跑通了，接下来用 6 个小游戏把知识练成肌肉记忆：第 11 页触发敲敲算，把算式答案敲成地鼠数量；第 12 页快捷键翻牌，翻面记住 F、H、R 等高频键位；第 13 页控制台寻宝，在控制台示意图上找齐 5 个入口；第 14 页拖拽排序，把超时升级流程按触发→条件→动作排好；第 15 页 90 秒术语配对；第 16 页两幕场景分支选择。每个小游戏都即时反馈、可以重来，答错也不扣必答题分数。现在点「开始第 1 关 · 打地鼠」，或者按 1 直接进入；如果想先看行业应用，也可以点「跳过 · 看行业实战」。',
    goal: '用 6 个闯关小游戏把五步主线中的操作与概念练熟，并让学员知道每个游戏练的是哪一块知识。',
    points: [
      '本章 6 个闯关：触发敲敲算、快捷键翻牌、控制台寻宝、流程步骤排序、术语限时配对、场景分支选择。',
      '小游戏都是课堂互动练习：即时计分、可以重来，不与必答计分题冲突。',
      '每个小游戏都对应前面学到的一块内容：规则计数、快捷键、界面入口、流程顺序、术语、决策判断。',
      '操作入口：点「开始第 1 关 · 打地鼠」进入第 11 页，或点「跳过 · 看行业实战」直接去第 17 页。',
    ],
    question: '这 6 个游戏里，哪一个最能帮你记住「触发 → 条件 → 动作」？',
    answer: '流程步骤排序和触发敲敲算都可以：排序直接要求把触发、条件、动作按顺序摆好；打地鼠则用「规则每小时触发几次」的算式，把规则频率与计数联系起来。',
    operation:
      '点「开始第 1 关 · 打地鼠」进入第 11 页；点「跳过 · 看行业实战」直达第 17 页；点击右下「玩法说明」热点查看 6 个游戏的说明；按 1 进入下一关、按 2 返回上一页、按 F 全屏、按 H 显示提示、点击空白收起提示。',
    transition: '先玩第一关：规则触发打地鼠，算对答案再敲地鼠。',
    board: '本章口诀：玩着练，错了重来，通关再走。',
  });
  return p;
}

// ---------------------------------------------------------------- 12 玩法 · 触发敲敲算
function buildWhackPage(): Page {
  const p = extContentPage('fpq-page-whack', '玩法闯关 · 规则触发打地鼠');

  const grid = gridOverlay('ext12-grid', false);
  const kick = kicker('ext12-kicker', '玩法闯关 · WHACK & COUNT');
  const title = pageTitle('ext12-title', '规则触发打地鼠：一小时触发几次？', 1200);
  const num = pageNum('ext12-num', '11 / 30');
  const lead = leadText('ext12-lead', '规则 A 每小时触发 2 次，规则 B 每小时触发 4 次。算出几次触发，就敲几只地鼠——敲满 6 只通关！', 1100);
  const tip = hintTip(
    'ext12-tip',
    '打地鼠快捷键提示',
    'F 全屏 · R 重置计数 · H 提示 · 点击空白收起',
    1240,
    186,
    560,
    30,
    'right',
  );

  // 左侧：题面与计数面板
  const badge = t({
    id: 'ext12-badge',
    name: '玩法标签',
    x: 28,
    y: 22,
    width: 280,
    height: 42,
    text: '闯关 01 · 算一算再敲',
    background: { type: 'solid', color: C.mintSoft },
    radius: 21,
    padding: 4,
    style: { fontSize: 17, fontWeight: 700, color: C.mintDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const step1 = t({
    id: 'ext12-step-1',
    name: '条件一 · 规则 A',
    x: 28,
    y: 84,
    width: 500,
    height: 44,
    text: '① 规则 A：每小时触发 2 次',
    style: { fontSize: 23, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const step2 = t({
    id: 'ext12-step-2',
    name: '条件二 · 规则 B',
    x: 28,
    y: 134,
    width: 500,
    height: 44,
    text: '② 规则 B：每小时触发 4 次',
    style: { fontSize: 23, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const ask = t({
    id: 'ext12-ask',
    name: '问题',
    x: 28,
    y: 190,
    width: 500,
    height: 72,
    text: '问：两条规则一小时共触发几次？算出几次触发，就敲几只地鼠。',
    style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
  });
  const counter = t({
    id: 'ext12-counter',
    name: '已敲击计数（动态文本）',
    x: 28,
    y: 272,
    width: 500,
    height: 80,
    text: '已敲击 {{fpq_whack_hits}} / 6 只',
    background: { type: 'solid', color: C.mintSoft },
    radius: 18,
    padding: 4,
    style: { fontSize: 34, fontWeight: 800, color: C.mintDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const state = t({
    id: 'ext12-state',
    name: '通关状态（动态文本）',
    x: 28,
    y: 360,
    width: 500,
    height: 40,
    text: "{{fpq_whack_hits == '6' ? '达标！6 次触发全敲中' : '继续敲，次数别敲多'}}",
    style: { fontSize: 20, fontWeight: 600, color: C.coralDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const resetBtn = actionBtn({
    id: 'ext12-reset',
    name: '重新开始按钮',
    label: '重新开始',
    x: 28,
    y: 424,
    width: 240,
    height: 56,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'dark',
    fontSize: 21,
  });
  const tipBtn = actionBtn({
    id: 'ext12-tipbtn',
    name: '看计算提示按钮',
    label: '看计算提示',
    x: 288,
    y: 424,
    width: 240,
    height: 56,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 20,
  });
  const tipCard = t({
    id: 'ext12-tipcard',
    name: '计算提示（初始隐藏）',
    x: 28,
    y: 496,
    width: 500,
    height: 112,
    visible: false,
    text: '提示：2 + 4 = 6。每小时 2 次 + 4 次 = 6 次，答案是 6，就敲 6 只地鼠。',
    background: { type: 'solid', color: C.goldSoft },
    radius: 16,
    padding: 12,
    style: { fontSize: 17, fontWeight: 600, color: '#6B4A1D', lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const panelNote = t({
    id: 'ext12-note',
    name: '面板底部说明',
    x: 28,
    y: 614,
    width: 500,
    height: 32,
    text: '敲中的地鼠会缩回洞里，左侧计数同步 +1；点「重新开始」或按 R 可清零。',
    style: { fontSize: 14, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const panelBg = shape('roundRect', {
    id: 'ext12-panel-bg',
    name: '题面面板底板',
    x: 0,
    y: 0,
    width: 560,
    height: 660,
    radius: 24,
    fill: { type: 'solid', color: C.card },
    stroke: { color: C.rule, width: 2 },
    shadow: cardShadow,
  });
  const panel = group([panelBg, badge, step1, step2, ask, counter, state, resetBtn, tipBtn, tipCard, panelNote], {
    id: 'ext12-panel',
    name: '题面与计数面板',
    x: 120,
    y: 228,
    width: 560,
    height: 660,
  });

  // 右侧：3×3 地鼠场地
  const boardBg = shape('roundRect', {
    id: 'ext12-board-bg',
    name: '地鼠场地底板',
    x: 720,
    y: 228,
    width: 1080,
    height: 660,
    radius: 28,
    fill: { type: 'linear', color: '#EAF7F4', color2: '#CFEAE4', angle: 160, opacity: 1 },
    stroke: { color: '#A9D8CF', width: 2 },
    shadow: cardShadow,
  });
  const boardStatus = t({
    id: 'ext12-board-status',
    name: '场地顶部计数（动态文本）',
    x: 760,
    y: 242,
    width: 940,
    height: 46,
    text: '已敲击 {{fpq_whack_hits}} / 6 只 · 敲满 6 只即通关',
    style: { fontSize: 26, fontWeight: 800, color: C.mintDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const boardDeco = icon({
    id: 'ext12-board-deco',
    name: '场地装饰图标',
    x: 1712,
    y: 244,
    width: 56,
    height: 56,
    icon: 'target',
    color: '#8AC9BE',
    strokeWidth: 1.8,
  });

  const molePositions = [
    { x: 780, y: 340 },
    { x: 1180, y: 340 },
    { x: 1580, y: 340 },
    { x: 780, y: 510 },
    { x: 1180, y: 510 },
    { x: 1580, y: 510 },
    { x: 780, y: 680 },
    { x: 1180, y: 680 },
    { x: 1580, y: 680 },
  ];
  const moundLayer: SceneNode[] = [];
  const moleButtons: ButtonNode[] = [];
  molePositions.forEach((pos, i) => {
    const n = i + 1;
    moundLayer.push(
      shape('ellipse', {
        id: `ext12-mound-${n}`,
        name: `地洞 ${n}`,
        x: pos.x + 10,
        y: pos.y + 70,
        width: 180,
        height: 58,
        fill: { type: 'solid', color: '#B4DDD5' },
        stroke: { color: '#7FBFB5', width: 2 },
      }),
    );
    const mole = btn({
      id: `ext12-mole-${n}`,
      name: `地鼠 ${n}`,
      x: pos.x,
      y: pos.y,
      width: 200,
      height: 104,
      label: '地鼠',
      icon: 'target',
      iconPosition: 'left',
      hoverEffect: 'scale',
      style: {
        background: C.mintDeep,
        hoverBackground: '#2A7C72',
        textColor: C.cream,
        fontSize: 24,
        fontWeight: 700,
        radius: 44,
        borderColor: C.mint,
        borderWidth: 3,
        paddingX: 16,
      },
    });
    moleButtons.push(mole);
  });

  const boardHint = t({
    id: 'ext12-board-hint',
    name: '场地底部说明',
    x: 760,
    y: 820,
    width: 1000,
    height: 34,
    text: '点击任意地鼠敲击 · 敲满 6 只出现通关横幅 · 按 R 一键重置',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const winBanner = extBanner({
    id: 'ext12-win',
    x: 780,
    y: 404,
    width: 960,
    height: 152,
    title: '通关成功！6 只地鼠敲满啦',
    body: '2 + 4 = 6：规则 A 每小时 2 次、规则 B 每小时 4 次，一小时共触发 6 次。触发次数 = 各规则频率之和。',
    icon: 'trophy',
  });
  const spark = effect({
    id: 'ext12-spark',
    name: '敲击星光特效',
    x: 720,
    y: 228,
    width: 1080,
    height: 660,
    kind: 'sparkles',
    colors: [C.mint, C.gold, '#FFFFFF'],
    count: 14,
    speed: 1.1,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const confetti = effect({
    id: 'ext12-confetti',
    name: '通关彩带特效',
    x: 720,
    y: 228,
    width: 1080,
    height: 660,
    kind: 'confetti',
    colors: [C.mint, C.gold, C.coral, '#7AA7FF', '#FFFFFF'],
    count: 44,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  // 每只地鼠：点击 → 计数 +1 并缩回洞中；敲满 6 只 → 通关横幅 + 彩带；已达标后再点则摇晃提醒
  moleButtons.forEach((mole) => {
    const shake = extShakeClip(mole, '敲多提醒');
    interact(mole, 'click', [
      act.audio('fpq-chime-click', false),
      act.branch(
        when('fpq_whack_hits', 'lt', '6'),
        [
          act.addVar('fpq_whack_hits', '1'),
          act.hide(mole.id, 'pop'),
          act.show('ext12-spark', 'none'),
          act.branch(
            when('fpq_whack_hits', 'gte', '6'),
            [act.show('ext12-win', 'pop'), act.show('ext12-confetti', 'none'), act.audio('fpq-chime-success', false)],
            [],
          ),
        ],
        [act.play(mole.id, shake.id)],
      ),
    ]);
  });

  const resetWhack = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('fpq-chime-click', false)] : []),
    act.setVar('fpq_whack_hits', '0'),
    act.hide('ext12-win', 'none'),
    act.hide('ext12-spark', 'none'),
    act.hide('ext12-confetti', 'none'),
    act.hide('ext12-tipcard', 'none'),
    ...moleButtons.map((mole) => act.show(mole.id, 'none')),
  ];
  interact(resetBtn, 'click', resetWhack(true));
  addPressFeedback(resetBtn);
  withTip(resetBtn, 'ext12-tip');
  interact(tipBtn, 'click', [act.audio('fpq-chime-click', false), act.toggle('ext12-tipcard', 'rise')]);
  addPressFeedback(tipBtn);
  withTip(tipBtn, 'ext12-tip');

  const nav = navNodes('ext12', '打地鼠闯关 · 先在左侧算一算，再敲地鼠；敲满 6 只通关，可点「重新开始」或按 R 重来。', 'ext12-tip');
  const footer = footerText('ext12-footer', '玩法闯关 · 规则触发打地鼠 · 2 + 4 = 6（教学示例）· 重来请点「重新开始」或按 R');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    panel,
    boardBg,
    boardStatus,
    boardDeco,
    ...moundLayer,
    ...moleButtons,
    boardHint,
    winBanner,
    spark,
    confetti,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  animate(panel, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 560 });
  animate(boardBg, 'zoomIn', { startMode: 'delay', delay: 260, duration: 560 });
  animate(boardStatus, 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(boardDeco, 'sway', { startMode: 'delay', delay: 380 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 620 });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 660 });
  moleButtons.forEach((mole, i) => animate(mole, 'pop', { startMode: 'delay', delay: 500 + i * 36, duration: 460 }));
  animate(boardHint, 'fadeIn', { startMode: 'delay', delay: 880 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 920 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 940 });

  interact(p, 'pageEnter', resetWhack(false));
  interact(p, 'keyDown', resetWhack(true), { key: 'r' });
  extPageKeys(p, 'ext12-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '来玩「规则触发打地鼠」。先读题：规则 A 每小时触发 2 次，规则 B 每小时触发 4 次，问两条规则一小时一共触发几次。请学员先自己算：2 + 4 = 6，每小时 2 次 + 4 次 = 6 次。答案是 6，就去右边敲 6 只地鼠。每敲一只，左侧「已敲击 x / 6 只」和场地顶部的计数会一起加 1，敲中的地鼠缩回洞里；敲满 6 只出现通关横幅，并撒下彩带。如果算不清楚，先点「看计算提示」；想重来，点「重新开始」或按 R，计数清零、9 只地鼠全部回洞。敲多了再点只会摇晃提醒，不会扣分。通过这道题记住：多条规则的触发次数要相加。',
    goal: '能根据各规则的触发频率算出总触发次数，并用打地鼠游戏巩固「先算后敲」的习惯。',
    points: [
      '题面：规则 A 每小时 2 次、规则 B 每小时 4 次；一小时总触发次数 = 2 + 4 = 6 次。',
      '操作：答案是几就敲几只地鼠；左侧计数与场地顶部计数实时同步，敲满 6 只通关。',
      '通关反馈：出现通关横幅、彩带与通关提示音；已达标后再点地鼠只摇晃提醒，不再计数。',
      '重置方式：点「重新开始」或按 R，计数归零、地鼠全部回洞；「看计算提示」可展开或收起计算过程。',
    ],
    question: '如果再加一条规则 C，每小时触发 3 次，一小时总共触发几次？该敲几只地鼠？',
    answer: '2 + 4 + 3 = 9 次。触发次数 = 各规则频率之和，需要敲 9 只地鼠；这道题的地鼠一共正好 9 只，想一想为什么恰好是 3×3。',
    operation:
      '依次点击右侧地鼠，观察左侧「已敲击 x / 6 只」与顶部计数同步更新；点「看计算提示」展开或收起算式；点「重新开始」或按 R 清空计数并让地鼠全部回洞；按 F 切换全屏、按 H 显示提示、点击空白收起提示；按 1 进入下一关，按 2 返回章节页。',
    transition: '算对了触发次数，下一关换个方式练：把常用快捷键翻出来记牢。',
    board: '规则计数口诀：频率相加，先算后敲。',
  });
  return p;
}

// ---------------------------------------------------------------- 13 玩法 · 快捷键记忆翻牌
function buildFlipPage(): Page {
  const p = extContentPage('fpq-page-flip', '玩法闯关 · 快捷键记忆翻牌');

  const grid = gridOverlay('ext13-grid', false);
  const kick = kicker('ext13-kicker', '玩法闯关 · SHORTCUT MEMORY FLIP');
  const title = pageTitle('ext13-title', '快捷键记忆翻牌：翻一翻就记住', 1200);
  const num = pageNum('ext13-num', '12 / 30');
  const lead = leadText('ext13-lead', '先看正面猜一猜按键的作用，再点卡片翻面核对答案；6 张全部翻完，做一道小测检验记忆。', 1150);
  const tip = hintTip(
    'ext13-tip',
    '翻牌快捷键提示',
    'F 全屏 · 1 下一关 · 2 上一页 · H 提示 · 点击空白收起',
    1260,
    186,
    540,
    30,
    'right',
  );

  const flipDefs = [
    { key: 'F', hint: '按它会怎样？', backTitle: '全屏演示', backBody: '按 F 进入 / 退出全屏演示，投影上课时最常用。' },
    { key: 'H', hint: '按它会怎样？', backTitle: '显示 / 收起提示', backBody: '按 H 弹出本页快捷键与操作提示，点击空白处收起。' },
    { key: 'R', hint: '按它会怎样？', backTitle: '重置本页', backBody: '按 R 把当前页恢复到初始状态，例如清空打地鼠计数。' },
    { key: 'N', hint: '按它会怎样？', backTitle: '新建任务', backBody: '在任务看板按 N 快速新建一张任务卡片，并填写标题。' },
    { key: '/', hint: '按它会怎样？', backTitle: '全局搜索', backBody: '按 / 或 Ctrl+K 打开全局搜索，直达任务、项目与成员。' },
    { key: '1', hint: '在课件里按它？', backTitle: '下一页 / 直达', backBody: '在课件里按 1 进入下一页，按 2 返回上一页。' },
  ];
  const flipCards = flipDefs.map((def, i) =>
    flip({
      id: `ext13-flip-${i + 1}`,
      name: `快捷键翻牌 · ${def.key}`,
      x: 120 + (i % 3) * 350,
      y: 232 + Math.floor(i / 3) * 280,
      width: 330,
      height: 260,
      radius: 20,
      titleSize: 32,
      bodySize: 16,
      hint: '点击翻面',
      front: { title: def.key, body: def.hint, background: C.card, color: C.inkText, accent: C.mintDeep },
      back: { title: def.backTitle, body: def.backBody, background: C.mintDeep, color: C.cream, accent: C.goldLight },
      shadow: cardShadow,
    }),
  );

  const shortcutQuiz = quiz({
    id: 'ext13-quiz',
    name: '快捷键记忆小测',
    x: 1200,
    y: 232,
    width: 600,
    height: 460,
    prefix: '记忆小测',
    question: '在课件里按 H，会发生什么？',
    options: [
      { id: 'ext13-quiz-a', text: '显示 / 收起本页操作提示', correct: true },
      { id: 'ext13-quiz-b', text: '直接返回封面', correct: false },
      { id: 'ext13-quiz-c', text: '重置当前页面', correct: false },
      { id: 'ext13-quiz-d', text: '退出全屏演示', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    explanation: 'H 来自 Help：按 H 弹出提示。F 是全屏、R 是重置本页、1 是下一页。',
    correctText: '答对了！H 就是 Help，和提示有关。',
    wrongText: '再想想：H 来自 Help，和提示有关。',
    variableName: 'fpq_flip_quiz',
    style: extQuizStyle,
    shadow: cardShadow,
  });

  const hintCard = extCard({
    id: 'ext13-memory',
    x: 1200,
    y: 708,
    width: 600,
    height: 160,
    title: '记忆口诀',
    body: 'F 全屏、H 提示、R 重置、N 新建任务、/ 搜索、1 下一页；先记动作再记键位，用一次就记住。',
    icon: 'lightbulb',
    accent: C.goldDeep,
    tint: C.goldSoft,
    titleSize: 21,
    bodySize: 16,
  });

  const resetBtn = actionBtn({
    id: 'ext13-reset',
    name: '重置翻牌按钮',
    label: '重置翻牌 · 再记一遍',
    x: 120,
    y: 800,
    width: 330,
    height: 56,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'dark',
    fontSize: 21,
  });
  interact(resetBtn, 'click', [act.audio('fpq-chime-click', false), act.resetPage()]);
  addPressFeedback(resetBtn);
  withTip(resetBtn, 'ext13-tip');

  const resetNote = t({
    id: 'ext13-note',
    name: '翻牌说明',
    x: 470,
    y: 804,
    width: 680,
    height: 48,
    text: '点击卡片翻面看答案；点「重置翻牌 · 再记一遍」让 6 张卡片回到正面重新记。',
    style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', wrap: true, lineHeight: 1.4 },
  });

  const nav = navNodes('ext13', '快捷键翻牌 · 6 张卡片翻完再做小测；点「重置翻牌」或按 R 可把卡片全部翻回正面。', 'ext13-tip');
  const footer = footerText('ext13-footer', '玩法闯关 · 快捷键记忆翻牌 · 快捷键为 FlowPilot 教学示例，可在练习环境逐一验证');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    ...flipCards,
    shortcutQuiz,
    hintCard,
    resetBtn,
    resetNote,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  flipCards.forEach((card, i) => animate(card, 'flipIn', { startMode: 'delay', delay: 240 + i * 70, duration: 560 }));
  animate(shortcutQuiz, 'slideInRight', { startMode: 'delay', delay: 300, duration: 560 });
  animate(hintCard, 'riseIn', { startMode: 'delay', delay: 520 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 600 });
  animate(resetNote, 'fadeIn', { startMode: 'delay', delay: 640 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 700 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 720 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 740 });

  extPageKeys(p, 'ext13-tip');
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是「快捷键记忆翻牌」。先别急着翻：看正面的大字母或符号，先在脑子里猜一猜它是做什么的，再点卡片翻面核对——F 是全屏演示，H 是显示或收起当前页提示，R 是重置本页，N 是新建任务，/ 或 Ctrl+K 是全局搜索，1 是下一页、2 是上一页。请学员逐张翻完 6 张卡片，边翻边读背面的一句话；然后完成右侧「记忆小测」：在课件里按 H 会发生什么？正确选项是「显示 / 收起本页操作提示」。如果记混了，点左下「重置翻牌 · 再记一遍」或按 R，卡片会全部翻回正面重新记。记住：先记动作，再记键位，用一次就忘不了。',
    goal: '能说出 6 个高频快捷键的作用，并独立完成快捷键记忆小测。',
    points: [
      'F 全屏 / 退出全屏；H 显示 / 收起本页提示；R 重置本页；N 新建任务；/ 或 Ctrl+K 全局搜索；1 下一页、2 上一页。',
      '记忆方法：先记「动作」再记「键位」；翻牌时先猜后翻，回忆一次比看一遍记得更牢。',
      '小测答案：H 对应「显示 / 收起本页操作提示」，来自 Help 的首字母。',
      '「重置翻牌 · 再记一遍」或按 R 会把 6 张卡片全部翻回正面，可以反复练习。',
    ],
    question: '如果要给「撤销」或「保存」也设计快捷键，你会怎么选键位？为什么？',
    answer: '参考通用习惯：撤销用 Ctrl+Z、保存用 Ctrl+S，和主流软件一致，用户不用重新学；课程快捷键尽量选单键且与动作英文首字母相关（如 H=Help、N=New、R=Reset）。',
    operation:
      '依次点击 6 张卡片翻面查看答案；完成右侧「快捷键记忆小测」；点「重置翻牌 · 再记一遍」或按 R 把卡片翻回正面；按 F 全屏、按 H 显示提示、点击空白收起提示；按 1 进入下一关，按 2 返回上一页。',
    transition: '快捷键记住了，下一关到界面里找宝贝：5 个功能入口藏在控制台示意图里。',
    board: '快捷键口诀：F 全屏、H 帮忙、R 重置、N 新建、/ 搜索、1 下一页。',
  });
  return p;
}

// ---------------------------------------------------------------- 14 玩法 · 控制台寻宝
function buildHuntPage(): Page {
  const p = extContentPage('fpq-page-hunt', '玩法闯关 · 控制台寻宝');

  const grid = gridOverlay('ext14-grid', false);
  const kick = kicker('ext14-kicker', '玩法闯关 · HOTSPOT HUNT');
  const title = pageTitle('ext14-title', '控制台寻宝：找齐 5 个功能入口', 1200);
  const num = pageNum('ext14-num', '13 / 30');
  const lead = leadText('ext14-lead', '控制台示意图里藏着 5 个闪烁的线索点：逐个点开收集，右侧清单会打勾，集齐 5 个即为通关。', 1150);
  const tip = hintTip(
    'ext14-tip',
    '寻宝快捷键提示',
    'F 全屏 · R 重置寻宝 · H 提示 · 点击空白收起',
    1260,
    186,
    540,
    30,
    'right',
  );

  const consoleImg = img({
    id: 'ext14-console',
    name: 'FlowPilot 控制台寻宝示意图',
    x: 120,
    y: 232,
    width: 1050,
    height: 490,
    assetId: 'fpq-asset-console',
    fit: 'contain',
    radius: 22,
    alt: 'FlowPilot 控制台示意图：左侧为侧栏导航，中间是待办、进行中、已完成三列任务看板，底部是自动化规则与本周完成统计；图上分布着 5 个可点击的寻宝线索点。',
    border: { color: C.line, width: 2, opacity: 1 },
    shadow: cardShadow,
  });

  const hunts = [
    {
      x: 166,
      y: 402,
      color: C.mintDeep,
      name: '侧栏导航',
      tip: '侧栏导航：工作台 / 任务看板 / 自动化 / 报表 / 成员五个模块入口都在这里，底部可切换项目与团队。',
    },
    {
      x: 366,
      y: 400,
      color: C.mint,
      name: '待办卡片',
      tip: '待办卡片：卡片上显示负责人、截止日期与优先级，点击卡片可查看详情并拖拽改状态。',
    },
    {
      x: 520,
      y: 658,
      color: C.gold,
      name: '自动化规则',
      tip: '自动化规则：底部这条「任务 > 4 小时未更新 → 通知值班人 → 创建确认子任务」就是一条自动化规则。',
    },
    {
      x: 900,
      y: 364,
      color: C.coral,
      name: '已完成列',
      tip: '已完成列：把卡片拖到这里即视为完成；列标题旁显示已完成数量。',
    },
    {
      x: 944,
      y: 658,
      color: C.goldLight,
      name: '本周统计',
      tip: '本周统计：自动汇总本周完成 48 项、较上周 +14%，可直接导出或定时推送为周报。',
    },
  ];
  const hotspotsNodes: SceneNode[] = [];
  hunts.forEach((item, i) => {
    const n = i + 1;
    hotspotsNodes.push(
      hotspot({
        id: `ext14-hs-${n}`,
        name: `寻宝线索 ${n} · ${item.name}`,
        x: item.x,
        y: item.y,
        width: 48,
        height: 48,
        label: `线索 ${n}`,
        tip: item.tip,
        color: item.color,
        labelColor: C.inkText,
        labelPosition: 'right',
        pulse: true,
        tipWidth: 300,
      }),
    );
  });

  // 右侧：寻宝进度 + 清单
  const counterCard = group(
    [
      shape('roundRect', {
        id: 'ext14-counter-bg',
        name: '寻宝进度底板',
        x: 0,
        y: 0,
        width: 600,
        height: 128,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'ext14-counter-title',
        name: '寻宝进度标题',
        x: 24,
        y: 12,
        width: 420,
        height: 32,
        text: '寻宝进度 · 点击线索收集入口',
        style: { fontSize: 20, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'ext14-counter-text',
        name: '已找到计数（动态文本）',
        x: 24,
        y: 52,
        width: 552,
        height: 64,
        text: '已找到 {{fpq_hunt_found}} / 5 个入口',
        background: { type: 'solid', color: C.mintSoft },
        radius: 14,
        padding: 4,
        style: { fontSize: 28, fontWeight: 800, color: C.mintDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ext14-counter', name: '寻宝进度卡片', x: 1200, y: 232, width: 600, height: 128 },
  );

  const listChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'ext14-list-bg',
      name: '寻宝清单底板',
      x: 0,
      y: 0,
      width: 600,
      height: 300,
      radius: 22,
      fill: { type: 'solid', color: C.card },
      stroke: { color: C.rule, width: 2 },
      shadow: cardShadow,
    }),
    t({
      id: 'ext14-list-title',
      name: '寻宝清单标题',
      x: 24,
      y: 10,
      width: 420,
      height: 32,
      text: '五个功能入口',
      style: { fontSize: 20, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
    }),
  ];
  hunts.forEach((item, i) => {
    const n = i + 1;
    const y = 52 + i * 48;
    listChildren.push(
      t({
        id: `ext14-slot-${n}`,
        name: `待发现槽位 ${n}`,
        x: 24,
        y,
        width: 552,
        height: 40,
        text: `？ 待发现 · 入口线索 ${n}`,
        background: { type: 'solid', color: '#F1F7F5' },
        radius: 10,
        padding: 8,
        style: { fontSize: 18, fontWeight: 600, color: C.muted, align: 'left', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: `ext14-hit-${n}`,
        name: `已找到槽位 ${n}`,
        x: 24,
        y,
        width: 552,
        height: 40,
        visible: false,
        text: `✓ 已找到 · ${item.name}`,
        background: { type: 'solid', color: C.okSoft },
        radius: 10,
        padding: 8,
        style: { fontSize: 18, fontWeight: 700, color: C.okDeep, align: 'left', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    );
  });
  const listCard = group(listChildren, {
    id: 'ext14-list',
    name: '寻宝清单卡片',
    x: 1200,
    y: 374,
    width: 600,
    height: 300,
  });

  const winBanner = extBanner({
    id: 'ext14-win',
    x: 1200,
    y: 688,
    width: 600,
    height: 130,
    title: '寻宝通关！5 个入口全部找到',
    body: '侧栏导航、任务卡片、自动化规则、已完成列、本周统计——这就是任务看板的五个高频入口。',
    icon: 'trophy',
  });

  const resetBtn = actionBtn({
    id: 'ext14-reset',
    name: '重新开始寻宝按钮',
    label: '重新开始寻宝',
    x: 1200,
    y: 836,
    width: 280,
    height: 56,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'dark',
    fontSize: 20,
  });
  const hintBtn = actionBtn({
    id: 'ext14-hintbtn',
    name: '寻宝提示按钮',
    label: '寻宝提示',
    x: 1516,
    y: 836,
    width: 284,
    height: 56,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 20,
  });
  const hintCard = t({
    id: 'ext14-hintcard',
    name: '寻宝提示（初始隐藏）',
    x: 120,
    y: 738,
    width: 1050,
    height: 92,
    visible: false,
    text: '寻宝提示：侧栏在界面最左；待办卡片在左上方；自动化规则在底部中间；已完成列在右上；本周统计在右下角。点中线索会弹出说明并点亮右侧清单。',
    background: { type: 'solid', color: C.goldSoft },
    radius: 16,
    padding: 12,
    style: { fontSize: 18, fontWeight: 600, color: '#6B4A1D', lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const leftNote = t({
    id: 'ext14-note',
    name: '寻宝说明',
    x: 120,
    y: 846,
    width: 1050,
    height: 40,
    text: '点中线索后右侧清单会打勾并播放星光音；集齐 5 个出现通关横幅与彩带，点「重新开始寻宝」或按 R 可全部重置。',
    style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const spark = effect({
    id: 'ext14-spark',
    name: '寻宝星光特效',
    x: 120,
    y: 232,
    width: 1050,
    height: 490,
    kind: 'sparkles',
    colors: [C.mint, C.gold, C.coral],
    count: 14,
    speed: 1.1,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const confetti = effect({
    id: 'ext14-confetti',
    name: '寻宝通关彩带',
    x: 120,
    y: 232,
    width: 1050,
    height: 490,
    kind: 'confetti',
    colors: [C.mint, C.gold, C.coral, '#7AA7FF', '#FFFFFF'],
    count: 44,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const resetHunt = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('fpq-chime-click', false)] : []),
    act.setVar('fpq_hunt_found', '0'),
    act.hide('ext14-win', 'none'),
    act.hide('ext14-spark', 'none'),
    act.hide('ext14-confetti', 'none'),
    act.hide('ext14-hintcard', 'none'),
    ...hunts.flatMap((_, i) => [
      act.show(`ext14-hs-${i + 1}`, 'none'),
      act.show(`ext14-slot-${i + 1}`, 'none'),
      act.hide(`ext14-hit-${i + 1}`, 'none'),
    ]),
  ];
  // 为每个热点挂上收集交互（热点自身点击仍会弹出说明气泡）
  hotspotsNodes.forEach((node, i) => {
    const n = i + 1;
    interact(node, 'click', [
      act.audio('fpq-chime-sparkle', false),
      act.addVar('fpq_hunt_found', '1'),
      act.hide(`ext14-hs-${n}`, 'pop'),
      act.hide(`ext14-slot-${n}`, 'fade'),
      act.show(`ext14-hit-${n}`, 'pop'),
      act.show('ext14-spark', 'none'),
      act.branch(
        when('fpq_hunt_found', 'gte', '5'),
        [act.show('ext14-win', 'pop'), act.show('ext14-confetti', 'none'), act.audio('fpq-chime-success', false)],
        [],
      ),
    ]);
  });
  interact(resetBtn, 'click', resetHunt(true));
  addPressFeedback(resetBtn);
  withTip(resetBtn, 'ext14-tip');
  interact(hintBtn, 'click', [act.audio('fpq-chime-click', false), act.toggle('ext14-hintcard', 'rise')]);
  addPressFeedback(hintBtn);
  withTip(hintBtn, 'ext14-tip');

  const nav = navNodes('ext14', '热点寻宝 · 点图上的 5 个线索收集入口，集齐即可通关；点「重新开始寻宝」或按 R 重置。', 'ext14-tip');
  const footer = footerText('ext14-footer', '玩法闯关 · 控制台寻宝 · 控制台示意图为原创内嵌 SVG，界面与数据为教学示例');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    consoleImg,
    ...hotspotsNodes,
    counterCard,
    listCard,
    winBanner,
    resetBtn,
    hintBtn,
    hintCard,
    leftNote,
    spark,
    confetti,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  animate(consoleImg, 'zoomIn', { startMode: 'delay', delay: 240, duration: 600 });
  hotspotsNodes.forEach((node, i) => animate(node, 'fadeIn', { startMode: 'delay', delay: 420 + i * 70 }));
  animate(counterCard, 'riseIn', { startMode: 'delay', delay: 300 });
  animate(listCard, 'slideInRight', { startMode: 'delay', delay: 340, duration: 560 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 600 });
  animate(hintBtn, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(leftNote, 'fadeIn', { startMode: 'delay', delay: 660 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 680 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 700 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 720 });

  interact(p, 'pageEnter', resetHunt(false));
  interact(p, 'keyDown', resetHunt(true), { key: 'r' });
  extPageKeys(p, 'ext14-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是「控制台寻宝」。不用翻页，直接看中间这张控制台示意图：上面藏着 5 个闪烁的线索点，请你找出侧栏导航、待办卡片、自动化规则、已完成列、本周统计这 5 个入口。点中一个线索，会弹出说明气泡，同时右侧「寻宝清单」对应的槽位打勾、顶部「已找到 x / 5 个入口」加 1，还会响一声星光音。5 个全部找到，就出现通关横幅和彩带。卡住的话点「寻宝提示」，会把大致位置告诉你；想重来点「重新开始寻宝」或按 R。找完之后请学员用一句话复述：这 5 个入口分别在哪个位置、管什么。',
    goal: '能不看笔记在控制台示意图上指出侧栏、任务卡片、自动化规则、已完成列与本周统计 5 个入口。',
    points: [
      '5 个寻宝目标：侧栏导航（最左）、待办卡片（左上）、自动化规则（底部中间）、已完成列（右上）、本周统计（右下）。',
      '点击线索会同时完成三件事：弹出说明、点亮右侧清单、已找到计数 +1。',
      '集齐 5 个入口出现通关横幅与彩带；点「寻宝提示」可展开位置提示，点「重新开始寻宝」或按 R 可重置。',
      '每个入口的作用：侧栏管切换、卡片管任务、规则管自动流转、已完成列管验收、本周统计管复盘。',
    ],
    question: '如果新人只允许记住 3 个入口，你会推荐哪 3 个？为什么？',
    answer: '推荐任务看板、自动化规则与报表：看板用来跟进任务，自动化规则用来代替重复提醒，报表用来看成效与复盘；侧栏和统计随用随点即可。',
    operation:
      '依次点击图上的 5 个线索（线索 1~5），观察右侧清单打勾与「已找到 x / 5」变化；点「寻宝提示」展开位置提示；点「重新开始寻宝」或按 R 重置寻宝；按 F 全屏、按 H 显示提示、点击空白收起提示；按 1 进入下一关，按 2 返回上一页。',
    transition: '入口都认识了，下一关把它们的顺序排出来：超时自动升级规则的五步搭建。',
    board: '寻宝口诀：左看侧栏、上看卡片、下看规则、右看统计。',
  });
  return p;
}

// ---------------------------------------------------------------- 15 互动练习 · 搭建超时升级流程
function buildBuildPage(): Page {
  const p = extContentPage('fpq-page-build', '练习 · 搭建超时升级流程');

  const grid = gridOverlay('ext15-grid', false);
  const kick = kicker('ext15-kicker', '互动练习 · DRAG TO BUILD');
  const title = pageTitle('ext15-title', '搭建超时升级规则：把 5 步顺序排对', 1250);
  const num = pageNum('ext15-num', '14 / 30');
  const lead = leadText('ext15-lead', '拖拽左侧 5 张步骤卡，按「触发 → 条件 → 动作」排好顺序；排错会提示，排对即可通关。', 1150);
  const tip = hintTip(
    'ext15-tip',
    '流程排序快捷键提示',
    'F 全屏 · 1 下一关 · 2 上一页 · H 提示 · 点击空白收起',
    1260,
    186,
    540,
    30,
    'right',
  );

  const buildSort = sortable({
    id: 'ext15-sort',
    name: '超时自动升级流程排序',
    x: 120,
    y: 232,
    width: 820,
    height: 540,
    prompt: '拖拽排序：把「超时自动升级」规则按执行顺序排好（触发 → 条件 → 动作）',
    items: [
      { id: 'ext15-sort-1', text: '触发：每小时检查一次「进行中」任务' },
      { id: 'ext15-sort-2', text: '条件：优先级为 P0 且超过 4 小时未更新' },
      { id: 'ext15-sort-3', text: '动作：通知值班负责人' },
      { id: 'ext15-sort-4', text: '动作：创建「确认处理」子任务' },
      { id: 'ext15-sort-5', text: '动作：回写看板状态并写入运行日志' },
    ],
    correctOrder: ['ext15-sort-1', 'ext15-sort-2', 'ext15-sort-3', 'ext15-sort-4', 'ext15-sort-5'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'fpq_build_order',
    explanation: '先用「每小时检查」触发，再用「P0 且超过 4 小时」判断条件，通过后依次通知负责人、创建子任务、回写状态并写入日志。',
    correctText: '排序正确！超时升级规则已经搭好了。',
    wrongText: '顺序还不对：先找「谁启动规则」，再找「什么条件才继续」，最后才是具体动作。',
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

  const leftNote = t({
    id: 'ext15-note',
    name: '排序说明',
    x: 120,
    y: 790,
    width: 820,
    height: 64,
    text: '排序小窍门：先问「谁启动了规则」，再问「通过什么判断」，最后才是「具体做什么」。把卡片拖到正确位置后松手即可判定。',
    style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
  });

  const whyCard = extCard({
    id: 'ext15-why',
    x: 980,
    y: 232,
    width: 820,
    height: 184,
    title: '为什么顺序不能乱？',
    body: '顺序错了规则不会生效：先判断后触发，事件还没来；先建单后通知，负责人不明；不写日志，出了问题查不到。',
    icon: 'info',
    accent: C.coralDeep,
    tint: C.coralSoft,
    titleSize: 22,
    bodySize: 16,
  });

  const tipsCard = t({
    id: 'ext15-tips',
    name: '排序技巧（初始隐藏）',
    x: 980,
    y: 432,
    width: 820,
    height: 220,
    visible: false,
    text: '① 先找起点：哪个事件会「启动」规则（每小时检查任务）。\n② 再找边界：什么条件下才继续（优先级 P0 且超过 4 小时）。\n③ 最后排动作：先通知到人，再创建子任务，最后回写状态并留痕写日志。',
    background: { type: 'solid', color: C.goldSoft },
    radius: 20,
    padding: 16,
    style: { fontSize: 19, fontWeight: 600, color: '#6B4A1D', lineHeight: 1.7, wrap: true, valign: 'middle' },
  });

  const tipsBtn = actionBtn({
    id: 'ext15-tipsbtn',
    name: '看排序技巧按钮',
    label: '看排序技巧',
    x: 980,
    y: 668,
    width: 280,
    height: 56,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'gold',
    fontSize: 21,
  });
  interact(tipsBtn, 'click', [act.audio('fpq-chime-click', false), act.toggle('ext15-tips', 'rise')]);
  addPressFeedback(tipsBtn);
  withTip(tipsBtn, 'ext15-tip');

  const formulaText = t({
    id: 'ext15-formula',
    name: '规则三要素口诀',
    x: 1284,
    y: 676,
    width: 516,
    height: 40,
    text: '规则三要素：触发定起点、条件画边界、动作落到人。',
    style: { fontSize: 19, fontWeight: 700, color: C.mintDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const pitfallHotspot = hotspot({
    id: 'ext15-hotspot',
    name: '热点 · 常见坑',
    x: 1744,
    y: 856,
    width: 48,
    height: 48,
    label: '常见坑',
    tip: '常见坑：把条件写成动作、把通知写在触发前、忘记写运行日志。排完读一遍：每小时检查 → P0 且 4 小时 → 通知 → 建单 → 回写并写日志。',
    color: C.coral,
    labelColor: C.inkText,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });

  const rightNote = t({
    id: 'ext15-rightnote',
    name: '右侧补充说明',
    x: 980,
    y: 790,
    width: 740,
    height: 64,
    text: '拖拽排序与「看排序技巧」都会即时反馈；后面第 21 页的限时搭建会把这三类卡片再练一次。',
    style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
  });

  const nav = navNodes('ext15', '流程排序 · 把 5 张步骤卡按执行顺序排好；点「看排序技巧」可展开三步法提示。', 'ext15-tip');
  const footer = footerText('ext15-footer', '互动练习 · 超时自动升级流程排序 · 规则内容与阈值为教学示例');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    buildSort,
    leftNote,
    whyCard,
    tipsCard,
    tipsBtn,
    formulaText,
    pitfallHotspot,
    rightNote,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  animate(buildSort, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 560 });
  animate(whyCard, 'riseIn', { startMode: 'delay', delay: 300 });
  animate(tipsBtn, 'riseIn', { startMode: 'delay', delay: 380 });
  animate(formulaText, 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(pitfallHotspot, 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(leftNote, 'fadeIn', { startMode: 'delay', delay: 500 });
  animate(rightNote, 'fadeIn', { startMode: 'delay', delay: 540 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 580 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 620 });

  extPageKeys(p, 'ext15-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是流程排序练习：把「超时自动升级」这条规则拆成了 5 张步骤卡，顺序被打乱了，请你拖拽排好。先找起点：哪一步会启动规则？是「每小时检查一次进行中的任务」；再找边界：什么条件才继续？是「优先级 P0 且超过 4 小时未更新」；最后排动作：先通知值班负责人，再创建确认处理子任务，最后回写看板状态并写入运行日志。排好松手，正确会给出绿色提示和解析；排错会告诉你错在哪里，可以再调。卡住时点「看排序技巧」展开三步法，或者看右下「常见坑」热点。请学员记住口诀：触发定起点、条件画边界、动作落到人。',
    goal: '能把一条真实规则拆成触发、条件、动作，并按正确顺序完成拖拽排序。',
    points: [
      '正确顺序：每小时检查进行中任务（触发）→ P0 且超过 4 小时（条件）→ 通知负责人 → 创建确认子任务 → 回写状态并写日志（动作）。',
      '排序方法：先找触发（谁启动），再找条件（什么边界），最后排动作（先通知到人、再建单、最后留痕）。',
      '常见错误：把条件写成动作、先建单后通知、忘记写运行日志。',
      '「看排序技巧」可展开三步法提示，右下角「常见坑」热点有更详细的避坑说明。',
    ],
    question: '为什么「创建确认子任务」要放在「通知值班负责人」之后？',
    answer: '先通知到人，负责人知道发生了什么，才能接手并处理刚建出来的子任务；如果先建单再通知，通知里无法说明子任务编号，负责人也容易漏看新任务。',
    operation:
      '拖拽 5 张步骤卡完成排序并查看判定结果；点「看排序技巧」展开或收起三步法提示；点击右下「常见坑」热点查看避坑说明；按 F 全屏、按 H 显示提示、点击空白收起提示；按 1 进入下一关，按 2 返回上一页。',
    transition: '流程会排了，术语也要说得准：下一关用 90 秒把 5 组术语连对。',
    board: '排序口诀：先触发、再条件、后动作；先通知、再建单、后留痕。',
  });
  return p;
}

// ---------------------------------------------------------------- 16 互动练习 · 自动化术语限时配对
function buildMatchPage(): Page {
  const p = extContentPage('fpq-page-match', '练习 · 自动化术语限时配对');

  const grid = gridOverlay('ext16-grid', false);
  const kick = kicker('ext16-kicker', '互动练习 · MATCH & BEAT THE CLOCK');
  const title = pageTitle('ext16-title', '自动化术语限时配对：90 秒连对 5 组', 1300);
  const num = pageNum('ext16-num', '15 / 30');
  const lead = leadText('ext16-lead', '先点左侧术语，再点右侧含义完成配对；点计时器 ▶ 开始 90 秒倒计时，看看能否在时间到之前全部连对。', 1150);
  const tip = hintTip(
    'ext16-tip',
    '术语配对快捷键提示',
    'F 全屏 · 1 下一关 · 2 上一页 · H 提示 · 点击空白收起',
    1260,
    186,
    540,
    30,
    'right',
  );

  const termMatch = matching({
    id: 'ext16-match',
    name: '自动化术语连线配对',
    x: 120,
    y: 232,
    width: 1020,
    height: 580,
    prompt: '连线配对：把自动化术语和它的含义对应起来',
    leftTitle: '术语',
    rightTitle: '含义',
    pairs: [
      { id: 'ext16-pair-1', left: '触发器', right: '启动规则的事件或时间点' },
      { id: 'ext16-pair-2', left: '条件', right: '判断字段是否达到阈值的规则' },
      { id: 'ext16-pair-3', left: '动作', right: '条件通过后自动执行的操作' },
      { id: 'ext16-pair-4', left: '运行日志', right: '记录每次执行结果与耗时的记录' },
      { id: 'ext16-pair-5', left: '试运行', right: '不改动真实数据的规则演练模式' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'fpq_term_match',
    explanation: '触发器启动规则，条件决定是否继续，动作负责执行，运行日志留下记录，试运行可以安全演练。',
    correctText: '5 组术语连线全对！这些术语已经掌握了。',
    wrongText: '有配对不对：先找「启动」「判断」「执行」这些关键词，再检查剩下的。',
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

  const matchNote = t({
    id: 'ext16-note',
    name: '配对说明',
    x: 120,
    y: 824,
    width: 1020,
    height: 44,
    text: '配对完成后会即时提示对错并给出解析；卡住可以先看右侧两张速记卡。',
    style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const clock = timer({
    id: 'ext16-timer',
    name: '90 秒术语配对倒计时',
    x: 1180,
    y: 232,
    width: 620,
    height: 150,
    mode: 'countdown',
    duration: 90,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！再读一遍术语说明',
    style: { color: C.inkText, bg: '#FFFFFF', borderColor: C.rule, accent: C.mintDeep, fontSize: 42, radius: 20 },
    shadow: { enabled: false, color: C.ink, blur: 0, offsetX: 0, offsetY: 0, opacity: 0 },
  });

  const formulaCard = extCard({
    id: 'ext16-formula',
    x: 1180,
    y: 402,
    width: 620,
    height: 220,
    title: '规则三要素速记',
    body: '规则 = 触发 + 条件 + 动作：触发决定「什么时候看」，条件决定「要不要做」，动作决定「做什么」。',
    icon: 'zap',
    accent: C.mintDeep,
    tint: C.mintSoft,
    titleSize: 21,
    bodySize: 17,
  });

  const dryRunCard = extCard({
    id: 'ext16-dryrun',
    x: 1180,
    y: 642,
    width: 620,
    height: 176,
    title: '什么时候用试运行？',
    body: '新规则先试运行，确认日志里触发、条件、动作都符合预期，再开启正式运行，避免误发通知。',
    icon: 'play',
    accent: C.goldDeep,
    tint: C.goldSoft,
    titleSize: 21,
    bodySize: 16,
  });

  const termHotspot = hotspot({
    id: 'ext16-hotspot',
    name: '热点 · 术语小贴士',
    x: 1744,
    y: 850,
    width: 46,
    height: 46,
    label: '术语小贴士',
    tip: '「幂等」指同一条规则重复执行多次，结果保持一致：例如「创建子任务」前先查重，避免重复建单。',
    color: C.coral,
    labelColor: C.inkText,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext16', '术语配对 · 90 秒内把 5 组术语连对；配对规则与耗时均为教学示例。', 'ext16-tip');
  const footer = footerText('ext16-footer', '互动练习 · 自动化术语限时配对 · 术语解释面向零基础学员 · 90 秒为建议用时');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    termMatch,
    matchNote,
    clock,
    formulaCard,
    dryRunCard,
    termHotspot,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  animate(termMatch, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 560 });
  animate(clock, 'riseIn', { startMode: 'delay', delay: 300 });
  animate(formulaCard, 'slideInRight', { startMode: 'delay', delay: 360, duration: 560 });
  animate(dryRunCard, 'riseIn', { startMode: 'delay', delay: 440 });
  animate(termHotspot, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(matchNote, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 640 });

  extPageKeys(p, 'ext16-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页做「自动化术语限时配对」。先点计时器的播放键，给自己 90 秒挑战。左边是 5 个术语：触发器、条件、动作、运行日志、试运行；右边是打乱顺序的含义。配对时先找最有把握的：触发器 = 启动规则的事件或时间点，条件 = 判断字段是否达到阈值的规则，动作 = 条件通过后自动执行的操作，运行日志 = 记录每次执行结果与耗时的记录，试运行 = 不改动真实数据的规则演练模式。每连一对系统会即时判断对错；全对会给出成功提示。时间到了也没关系，可以重置计时再练一遍。右下角「术语小贴士」还会补充一个概念「幂等」：同一条规则重复执行多次，结果保持不变。',
    goal: '能准确说出触发器、条件、动作、运行日志、试运行 5 个术语的含义，并在 90 秒内完成配对。',
    points: [
      '触发器 = 启动规则的事件或时间点；条件 = 判断字段是否达到阈值的规则；动作 = 条件通过后执行的操作。',
      '运行日志 = 记录每次执行结果与耗时，是排错与审计的依据；试运行 = 不改动真实数据的演练模式。',
      '配对技巧：先找「启动」「判断」「执行」「记录」「演练」这些关键词，再排除剩下的。',
      '「幂等」：同一条规则重复执行多次结果一致，创建类动作前应先查重。',
    ],
    question: '「试运行」和「正式运行」最大的区别是什么？',
    answer: '试运行只走流程并生成日志，不改动真实数据、不发真实通知；正式运行会真正执行通知、建单等动作。新规则先试运行，确认日志无误再正式开启。',
    operation:
      '点击计时器 ▶ 开始 90 秒倒计时；依次点击左侧术语与右侧含义完成 5 组配对；查看即时对错提示与解析；点击右下「术语小贴士」热点了解「幂等」；按 F 全屏、按 H 显示提示、点击空白收起提示；按 1 进入下一关，按 2 返回上一页。',
    transition: '术语都对齐了，下一关进入情境：大促前的分支选择，看看你的决策能得几分。',
    board: '术语口诀：触发启动、条件把关、动作执行、日志留痕、试运行演练。',
  });
  return p;
}

// ---------------------------------------------------------------- 17 玩法 · 场景分支选择挑战
function buildBranchPage(): Page {
  const p = extContentPage('fpq-page-branch', '玩法闯关 · 大促前的分支选择');

  const grid = gridOverlay('ext17-grid', false);
  const kick = kicker('ext17-kicker', '玩法闯关 · CHOOSE YOUR BRANCH');
  const title = pageTitle('ext17-title', '大促前的分支选择：每一步都算数', 1200);
  const num = pageNum('ext17-num', '16 / 30');
  const lead = leadText('ext17-lead', '你是 Q3 上线项目的值班负责人：周五下班前规则连续报警。两幕情境、每次三选一，选对 +1 分。', 1150);
  const tip = hintTip(
    'ext17-tip',
    '分支挑战快捷键提示',
    'F 全屏 · R 重新挑战 · H 提示 · 点击空白收起',
    1260,
    186,
    540,
    30,
    'right',
  );

  const optionStyle = (tone: 'mint' | 'gold' | 'dark') => {
    const palettes = {
      mint: { background: C.mintSoft, hoverBackground: '#D3EFE9', textColor: C.mintDeep, borderColor: C.mintDeep, borderWidth: 2 },
      gold: { background: C.goldSoft, hoverBackground: '#FFEBC2', textColor: C.goldDeep, borderColor: C.gold, borderWidth: 2 },
      dark: { background: C.card, hoverBackground: '#EEF5F3', textColor: C.inkText, borderColor: C.rule, borderWidth: 2 },
    };
    return {
      ...palettes[tone],
      fontSize: 21,
      fontWeight: 700,
      radius: 18,
      paddingX: 22,
    };
  };

  // 第 1 幕
  const r1Badge = extTag('ext17-r1-badge', '第 1 幕标签', '第 1 幕 · 周五 17:20', 28, 22, 250, 'mint', 40);
  const r1Title = t({
    id: 'ext17-r1-title',
    name: '第 1 幕标题',
    x: 28,
    y: 74,
    width: 944,
    height: 52,
    text: '规则突然连续报警：「P0 任务 4 小时未更新」',
    style: { fontSize: 27, fontWeight: 800, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const r1Desc = t({
    id: 'ext17-r1-desc',
    name: '第 1 幕情境',
    x: 28,
    y: 132,
    width: 944,
    height: 78,
    text: '系统已经通知值班人并创建了确认子任务，群里开始有人问「是不是规则坏了」。你的第一步是？',
    style: { fontSize: 19, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true },
  });
  const r1a = btn({
    id: 'ext17-r1-a',
    name: '第 1 幕选项 A',
    x: 28,
    y: 230,
    width: 944,
    height: 70,
    label: 'A. 先关掉规则，免得继续刷屏',
    icon: 'stop',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: optionStyle('dark'),
  });
  const r1b = btn({
    id: 'ext17-r1-b',
    name: '第 1 幕选项 B',
    x: 28,
    y: 316,
    width: 944,
    height: 70,
    label: 'B. 打开任务卡，核对是否真的 4 小时没更新',
    icon: 'search',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: optionStyle('mint'),
  });
  const r1c = btn({
    id: 'ext17-r1-c',
    name: '第 1 幕选项 C',
    x: 28,
    y: 402,
    width: 944,
    height: 70,
    label: 'C. 在群里 @所有人，让大家自己看',
    icon: 'users',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: optionStyle('gold'),
  });
  const r1Note = t({
    id: 'ext17-r1-note',
    name: '第 1 幕提示',
    x: 28,
    y: 510,
    width: 944,
    height: 60,
    text: '选好后看右侧「决策记录」：会给出本幕反馈、当前得分，并自动进入下一幕。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true },
  });
  const r1Group = group(
    [
      shape('roundRect', {
        id: 'ext17-r1-bg',
        name: '第 1 幕底板',
        x: 0,
        y: 0,
        width: 1000,
        height: 620,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      r1Badge,
      r1Title,
      r1Desc,
      r1a,
      r1b,
      r1c,
      r1Note,
    ],
    { id: 'ext17-r1', name: '第 1 幕情境卡', x: 120, y: 232, width: 1000, height: 620 },
  );

  // 第 2 幕
  const r2Badge = extTag('ext17-r2-badge', '第 2 幕标签', '第 2 幕 · 客户追问', 28, 22, 220, 'gold', 40);
  const r2Title = t({
    id: 'ext17-r2-title',
    name: '第 2 幕标题',
    x: 28,
    y: 74,
    width: 944,
    height: 52,
    text: '客户在群里问：「我的任务怎么被升级了？」',
    style: { fontSize: 27, fontWeight: 800, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const r2Desc = t({
    id: 'ext17-r2-desc',
    name: '第 2 幕情境',
    x: 28,
    y: 132,
    width: 944,
    height: 78,
    text: '你刚核对完任务卡：任务确实卡在「等待外部审批」超过 4 小时。接下来怎么做？',
    style: { fontSize: 19, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true },
  });
  const r2a = btn({
    id: 'ext17-r2-a',
    name: '第 2 幕选项 A',
    x: 28,
    y: 230,
    width: 944,
    height: 70,
    label: 'A. 假装没看到，等对方自己发现',
    icon: 'eyeOff',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: optionStyle('dark'),
  });
  const r2b = btn({
    id: 'ext17-r2-b',
    name: '第 2 幕选项 B',
    x: 28,
    y: 316,
    width: 944,
    height: 70,
    label: 'B. 在任务卡评论区同步原因，并说明自动化下一步',
    icon: 'message',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: optionStyle('mint'),
  });
  const r2c = btn({
    id: 'ext17-r2-c',
    name: '第 2 幕选项 C',
    x: 28,
    y: 402,
    width: 944,
    height: 70,
    label: 'C. 直接关掉规则，并撤回已建的子任务',
    icon: 'trash',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: optionStyle('gold'),
  });
  const r2Note = t({
    id: 'ext17-r2-note',
    name: '第 2 幕提示',
    x: 28,
    y: 510,
    width: 944,
    height: 60,
    text: '这一幕选完就进入结局：两幕全对是完美结局，对一幕是稳健结局，错两幕会给出复盘建议。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true },
  });
  const r2Group = group(
    [
      shape('roundRect', {
        id: 'ext17-r2-bg',
        name: '第 2 幕底板',
        x: 0,
        y: 0,
        width: 1000,
        height: 620,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      r2Badge,
      r2Title,
      r2Desc,
      r2a,
      r2b,
      r2c,
      r2Note,
    ],
    { id: 'ext17-r2', name: '第 2 幕情境卡', x: 120, y: 232, width: 1000, height: 620, visible: false },
  );

  // 结局
  const endTitle = t({
    id: 'ext17-end-title',
    name: '结局标题（动态文本）',
    x: 28,
    y: 60,
    width: 944,
    height: 70,
    text: "{{fpq_branch_score == '2' ? '完美结局 · 两幕全对！' : fpq_branch_score == '1' ? '稳健结局 · 对了一幕' : '待复盘结局 · 两幕都选偏了'}}",
    style: { fontSize: 38, fontWeight: 800, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
  });
  const endDetail = t({
    id: 'ext17-end-detail',
    name: '结局解析（动态文本）',
    x: 28,
    y: 144,
    width: 944,
    height: 150,
    text: "{{fpq_branch_score == '2' ? '先核实、再同步：自动化负责提醒，人负责判断。先看任务卡有没有真的超时，再把原因同步到评论区，警报就变成了协作信号。' : fpq_branch_score == '1' ? '有一幕选偏了。记住两条：先核实再处理（别一上来就关规则）；用事实沟通（在任务卡评论区同步原因）。' : '两幕都没选到关键点。自动化报警时先别关规则，打开任务卡核实；确认后把原因同步到评论区，让自动化真正帮到人。'}}",
    style: { fontSize: 20, fontWeight: 500, color: C.body, lineHeight: 1.65, wrap: true },
  });
  const winBanner = extBanner({
    id: 'ext17-win',
    x: 28,
    y: 320,
    width: 944,
    height: 140,
    title: '完美通关！两幕都是最优选择',
    body: '先核实任务卡，再在评论区同步原因：自动化负责提醒，人负责判断——这就是人机协作的正确姿势。',
    icon: 'trophy',
  });
  const restartBtn = actionBtn({
    id: 'ext17-restart',
    name: '重新挑战按钮',
    label: '重新挑战两幕',
    x: 28,
    y: 510,
    width: 300,
    height: 60,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'dark',
    fontSize: 22,
  });
  const endNote = t({
    id: 'ext17-end-note',
    name: '结局操作提示',
    x: 350,
    y: 518,
    width: 630,
    height: 44,
    text: '点「重新挑战两幕」清零得分并回到第 1 幕；按 R 也可以重新开始。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const endGroup = group(
    [
      shape('roundRect', {
        id: 'ext17-end-bg',
        name: '结局底板',
        x: 0,
        y: 0,
        width: 1000,
        height: 620,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      extTag('ext17-end-badge', '结局标签', '两幕结局 · 分支评定', 28, 14, 250, 'gold', 38),
      endTitle,
      endDetail,
      winBanner,
      restartBtn,
      endNote,
    ],
    { id: 'ext17-end', name: '结局卡', x: 120, y: 232, width: 1000, height: 620, visible: false },
  );

  // 右侧：决策记录
  const roundText = t({
    id: 'ext17-round',
    name: '当前进度（动态文本）',
    x: 28,
    y: 76,
    width: 584,
    height: 64,
    text: "当前进度：{{fpq_branch_round == '1' ? '第 1 幕 / 共 2 幕' : fpq_branch_round == '2' ? '第 2 幕 / 共 2 幕' : '已通关 · 共 2 幕'}}",
    background: { type: 'solid', color: C.mintSoft },
    radius: 14,
    padding: 4,
    style: { fontSize: 22, fontWeight: 800, color: C.mintDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const scoreText = t({
    id: 'ext17-score',
    name: '决策得分（动态文本）',
    x: 28,
    y: 156,
    width: 584,
    height: 64,
    text: '决策得分：{{fpq_branch_score}} / 2',
    background: { type: 'solid', color: C.goldSoft },
    radius: 14,
    padding: 4,
    style: { fontSize: 22, fontWeight: 800, color: C.goldDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const feedbackLabel = t({
    id: 'ext17-fb-label',
    name: '最新反馈标题',
    x: 28,
    y: 238,
    width: 584,
    height: 30,
    text: '最新反馈',
    style: { fontSize: 16, fontWeight: 700, color: C.muted, valign: 'middle', wrap: false, letterSpacing: 1, lineHeight: 1.3 },
  });
  const feedbackText = t({
    id: 'ext17-feedback',
    name: '最新反馈（动态文本）',
    x: 28,
    y: 272,
    width: 584,
    height: 148,
    text: '{{fpq_branch_feedback}}',
    background: { type: 'solid', color: '#F1F7F5' },
    radius: 16,
    padding: 12,
    style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true, valign: 'middle' },
  });
  const ruleText = t({
    id: 'ext17-rule',
    name: '评分规则',
    x: 28,
    y: 442,
    width: 584,
    height: 150,
    text: '评分规则：\n· 每幕三选一，选对 +1 分，选错不扣分。\n· 两幕全对 = 完美结局；对 1 幕 = 稳健结局。\n· 选错后可以点「重新挑战两幕」或按 R 再来。',
    style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.65, wrap: true },
  });
  const recordHotspot = hotspot({
    id: 'ext17-hotspot',
    name: '热点 · 决策提示',
    x: 556,
    y: 14,
    width: 48,
    height: 48,
    label: '决策提示',
    tip: '提示：遇到报警先核实事实，再同步信息；关规则、撤回动作前先确认原因，避免误伤真正的问题。',
    color: C.gold,
    labelColor: C.inkText,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const recordCard = group(
    [
      shape('roundRect', {
        id: 'ext17-record-bg',
        name: '决策记录底板',
        x: 0,
        y: 0,
        width: 640,
        height: 620,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'ext17-record-title',
        name: '决策记录标题',
        x: 28,
        y: 18,
        width: 420,
        height: 42,
        text: '决策记录',
        style: { fontSize: 25, fontWeight: 800, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      roundText,
      scoreText,
      feedbackLabel,
      feedbackText,
      ruleText,
      recordHotspot,
    ],
    { id: 'ext17-record', name: '决策记录卡片', x: 1160, y: 232, width: 640, height: 620 },
  );

  const confetti = effect({
    id: 'ext17-confetti',
    name: '完美结局彩带',
    x: 120,
    y: 232,
    width: 1000,
    height: 620,
    kind: 'confetti',
    colors: [C.mint, C.gold, C.coral, '#7AA7FF', '#FFFFFF'],
    count: 44,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const fbPopClip = animate(feedbackText, 'pop', { trigger: 'manual', duration: 360, name: '反馈弹跳' });
  const restartActions = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('fpq-chime-click', false)] : []),
    act.setVar('fpq_branch_round', '1'),
    act.setVar('fpq_branch_score', '0'),
    act.setVar('fpq_branch_feedback', '等待第 1 幕选择'),
    act.hide('ext17-r2', 'none'),
    act.hide('ext17-end', 'none'),
    act.hide('ext17-win', 'none'),
    act.hide('ext17-confetti', 'none'),
    act.show('ext17-r1', 'none'),
  ];

  const r1Options: { node: ButtonNode; correct: boolean; feedback: string }[] = [
    { node: r1a, correct: false, feedback: '选了 A：直接关规则会让真正超时的 P0 任务失去提醒，风险更大。' },
    { node: r1b, correct: true, feedback: '选了 B：先打开任务卡核实事实，判断是误报还是真超时——这是值班人的第一反应。' },
    { node: r1c, correct: false, feedback: '选了 C：在群里 @所有人只会把问题抛出去，没有解决任何事，还打扰了所有人。' },
  ];
  r1Options.forEach((item) => {
    interact(item.node, 'click', [
      act.setVar('fpq_branch_feedback', item.feedback),
      ...(item.correct ? [act.addVar('fpq_branch_score', '1')] : []),
      act.play('ext17-feedback', fbPopClip.id),
      act.setVar('fpq_branch_round', '2'),
      act.hide('ext17-r1', 'fade'),
      act.show('ext17-r2', 'zoom'),
      act.audio(item.correct ? 'fpq-chime-sparkle' : 'fpq-chime-click', false),
    ]);
    addPressFeedback(item.node);
  });

  const r2Options: { node: ButtonNode; correct: boolean; feedback: string }[] = [
    { node: r2a, correct: false, feedback: '选了 A：装作没看到，客户会自己发现并失去信任；自动化替你提醒了，沟通要跟上。' },
    { node: r2b, correct: true, feedback: '选了 B：在任务卡评论区同步原因与自动化下一步，信息透明，客户也能理解为什么被升级。' },
    { node: r2c, correct: false, feedback: '选了 C：撤回子任务会让已经暴露的风险重新失控，下次报警仍会重复发生。' },
  ];
  r2Options.forEach((item) => {
    interact(item.node, 'click', [
      act.setVar('fpq_branch_feedback', item.feedback),
      ...(item.correct ? [act.addVar('fpq_branch_score', '1')] : []),
      act.play('ext17-feedback', fbPopClip.id),
      act.setVar('fpq_branch_round', '3'),
      act.hide('ext17-r2', 'fade'),
      act.show('ext17-end', 'pop'),
      act.branch(
        when('fpq_branch_score', 'gte', '2'),
        [act.show('ext17-win', 'pop'), act.show('ext17-confetti', 'none'), act.audio('fpq-chime-success', false)],
        [act.audio('fpq-chime-alert', false)],
      ),
    ]);
    addPressFeedback(item.node);
  });

  interact(restartBtn, 'click', restartActions(true));
  addPressFeedback(restartBtn);
  withTip(restartBtn, 'ext17-tip');

  const nav = navNodes('ext17', '分支选择挑战 · 两幕三选一，选对 +1 分；看清右侧反馈与得分，可点「重新挑战两幕」或按 R 重来。', 'ext17-tip');
  const footer = footerText('ext17-footer', '玩法闯关 · 大促前的分支选择 · 两幕情境均为教学示例 · 决策得分不计入必答题');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    r1Group,
    r2Group,
    endGroup,
    recordCard,
    confetti,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  animate(r1Group, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 560 });
  animate(recordCard, 'slideInRight', { startMode: 'delay', delay: 300, duration: 560 });
  animate(recordHotspot, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 640 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 660 });

  interact(p, 'pageEnter', restartActions(false));
  interact(p, 'keyDown', restartActions(true), { key: 'r' });
  extPageKeys(p, 'ext17-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是「大促前的分支选择」，你是 Q3 上线项目的值班负责人。第 1 幕：周五 17:20，规则突然连续报警「P0 任务 4 小时未更新」，群里有人问是不是规则坏了。三个选项：A 关掉规则、B 打开任务卡核实是否真的超时、C 在群里 @所有人。正确做法是 B——先核实事实，再决定怎么处理；关规则会让真正超时的任务失去提醒。第 2 幕：客户追问「我的任务怎么被升级了」，此时正确的做法是 B——在任务卡评论区同步原因与自动化下一步，信息透明。每次选择右侧「决策记录」都会更新得分与反馈。两幕全对是完美结局，会出现通关横幅和彩带；选错可以点「重新挑战两幕」或按 R 重来。',
    goal: '能在自动化报警的情境中做出「先核实、再同步」的正确决策，并理解每个选项的后果。',
    points: [
      '第 1 幕最优选择 B：先打开任务卡核实是否真的 4 小时未更新；直接关规则会失去提醒，群内 @所有人解决不了问题。',
      '第 2 幕最优选择 B：在任务卡评论区同步原因与自动化下一步，让客户理解为什么被升级。',
      '右侧「决策记录」实时显示当前进度、得分与最新反馈；两幕全对触发完美结局横幅与彩带。',
      '选错不扣分，点「重新挑战两幕」或按 R 可清零得分重新开始。',
    ],
    question: '如果核实后发现任务确实超时，但负责人已经下班，你会怎么处理？',
    answer: '先按规则通知值班负责人或升级到组长，在任务卡评论区写明已升级与原因；必要时由自己先确认子任务范围，避免风险过夜。自动化的价值是及时提醒，人的价值是判断与兜底。',
    operation:
      '在第 1 幕点击 A / B / C 之一，观察右侧得分与反馈变化并自动进入第 2 幕；在第 2 幕再次选择，查看结局与彩带；点「重新挑战两幕」或按 R 重新开始；点击右下「决策提示」热点；按 F 全屏、按 H 显示提示、点击空白收起提示；按 1 进入下一章，按 2 返回上一页。',
    transition: '玩过、练过了，下一章换个视角：看看各行各业的团队是怎么用 FlowPilot 的。',
    board: '决策口诀：先核实、再同步；关规则前先问一句为什么。',
  });
  return p;
}

// ---------------------------------------------------------------- 18 章节 06 · 行业实战
function buildCh6Page(): Page {
  const p = extChapterPage('fpq-page-ch6', '第 6 章 · 行业实战');

  const grid = gridOverlay('ext18-grid', true);
  const kick = t({
    id: 'ext18-kicker',
    name: '章节眉标',
    x: 120,
    y: 70,
    width: 900,
    height: 34,
    text: 'CHAPTER 06 / 08 · 行业实战',
    style: {
      fontFamily: C.mono,
      fontSize: 22,
      fontWeight: 600,
      color: C.mint,
      letterSpacing: 2,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
  const num = pageNum('ext18-num', '17 / 30', true);
  const bigNum = t({
    id: 'ext18-big',
    name: '章节序号 06',
    x: 112,
    y: 112,
    width: 290,
    height: 200,
    text: '06',
    opacity: 0.22,
    style: {
      fontFamily: C.mono,
      fontSize: 170,
      fontWeight: 800,
      color: C.mint,
      lineHeight: 1,
      valign: 'middle',
      wrap: false,
      letterSpacing: -6,
    },
  });
  const title = t({
    id: 'ext18-title',
    name: '章节标题',
    x: 400,
    y: 122,
    width: 700,
    height: 110,
    text: '行业实战',
    style: { fontSize: 84, fontWeight: 800, color: C.cream, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const subtitle = t({
    id: 'ext18-subtitle',
    name: '章节副标题',
    x: 404,
    y: 244,
    width: 900,
    height: 44,
    text: '8 个行业，同一套自动化方法',
    style: { fontSize: 30, fontWeight: 700, color: C.gold, lineHeight: 1.3, valign: 'middle', wrap: false },
  });
  const desc = t({
    id: 'ext18-desc',
    name: '章节导语',
    x: 404,
    y: 300,
    width: 1080,
    height: 50,
    text: '从电商大促到制造质检、财务报销与教务续费：场景不同，「触发 → 条件 → 动作」的搭法完全一样。',
    style: { fontSize: 20, fontWeight: 400, color: '#C9E6E1', lineHeight: 1.5, wrap: false },
  });

  const industryDefs = [
    { title: '电商订单', body: '付款超时提醒 · 发货升级 · 售后分单', icon: 'tag', accent: C.mint, tint: C.mintDark },
    { title: '教育培训', body: '报名登记 · 排课提醒 · 续费预警', icon: 'graduationCap', accent: C.gold, tint: '#3A3220' },
    { title: '智能制造', body: '质检异常 · 设备巡检 · 停线通知', icon: 'cpu', accent: C.mintLight, tint: C.mintDark },
    { title: '财务报销', body: '分级审批 · 发票查验 · 打款归档', icon: 'briefcase', accent: C.goldLight, tint: '#3A3220' },
    { title: '医疗健康', body: '预约提醒 · 随访计划 · 排班调度', icon: 'heart', accent: '#FF9B80', tint: '#3A2420' },
    { title: '人力资源', body: '入职办理 · 试用期提醒 · 面试安排', icon: 'users', accent: '#9FB6FF', tint: '#1F2E4A' },
    { title: '研发交付', body: '需求流转 · 提测提醒 · 发布复盘', icon: 'monitor', accent: C.mintLight, tint: C.mintDark },
    { title: '市场活动', body: '线索分配 · 活动邀约 · 效果复盘', icon: 'send', accent: C.goldLight, tint: '#3A3220' },
  ];
  const industryCards = industryDefs.map((def, i) =>
    extCard({
      id: `ext18-ind-${i + 1}`,
      x: 120 + (i % 4) * 420,
      y: 448 + Math.floor(i / 4) * 170,
      width: 380,
      height: 150,
      title: def.title,
      body: def.body,
      icon: def.icon,
      accent: def.accent,
      tint: def.tint,
      titleSize: 22,
      bodySize: 15,
      dark: true,
    }),
  );

  const startBtn = actionBtn({
    id: 'ext18-start',
    name: '进入电商实战按钮',
    label: '进入电商实战 →',
    x: 120,
    y: 800,
    width: 420,
    height: 64,
    icon: 'play',
    iconPosition: 'left',
    tone: 'mint',
    fontSize: 24,
  });
  interact(startBtn, 'click', [act.audio('fpq-chime-click', false), act.goto('fpq-page-ecom')]);
  addPressFeedback(startBtn);
  withTip(startBtn, 'ext18-tip');

  const mapHotspot = hotspot({
    id: 'ext18-hotspot',
    name: '热点 · 行业地图',
    x: 1712,
    y: 808,
    width: 48,
    height: 48,
    label: '行业地图',
    tip: '同一套「触发 → 条件 → 动作」方法：电商保履约、教育抓续费、制造盯质检、财务管审批；接下来先看电商，再看教育、制造与财务的完整案例。',
    color: C.gold,
    labelColor: C.cream,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 330,
  });
  const tip = hintTip(
    'ext18-tip',
    '行业实战快捷键提示',
    'F 全屏 · 1 下一关 · 2 上一页 · H 提示 · 点击空白收起',
    1100,
    186,
    700,
    30,
    'right',
    true,
  );
  const nav = navNodes('ext18', '行业实战 · 点「进入电商实战 →」查看第一个行业案例；也可以按 1 直接进入下一页。', 'ext18-tip');
  const footer = footerText('ext18-footer', '第 6 章 · 行业实战 · 8 个行业场景与规则均为教学示例 · 同一套触发 → 条件 → 动作方法', true);

  add(
    p,
    grid,
    kick,
    num,
    bigNum,
    title,
    subtitle,
    desc,
    ...industryCards,
    startBtn,
    mapHotspot,
    tip,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(num, 'fadeIn');
  animate(bigNum, 'zoomIn', { duration: 620 });
  animate(title, 'riseIn');
  animate(subtitle, 'fadeIn');
  animate(desc, 'fadeIn');
  animate(bigNum, 'float', { startMode: 'delay', delay: 760 });
  industryCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 340 + i * 60 }));
  animate(startBtn, 'zoomIn', { startMode: 'delay', delay: 840 });
  animate(mapHotspot, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(tip, 'fadeIn', { startMode: 'delay', delay: 880 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 920 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 940 });

  extPageKeys(p, 'ext18-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 6 章「行业实战」。前面玩的游戏和五步都指向同一套方法：触发 → 条件 → 动作。这一章我们看它在 8 个行业里怎么用：电商订单管付款超时、发货升级与售后分单；教育培训管报名、排课、作业提醒与续费预警；智能制造盯质检异常与设备巡检；财务报销做分级审批；还有医疗健康、人力资源、研发交付、市场活动。请学员先扫一眼 8 张行业卡，想一个自己身边的场景；然后点「进入电商实战 →」，或者按 1 进入第 18 页。这一章会深入讲电商、教育、制造、财务四个案例，每个案例都带一道练习或互动。',
    goal: '知道同一套自动化方法可以迁移到不同行业，并能说出至少 3 个行业的具体场景。',
    points: [
      '8 个行业：电商订单、教育培训、智能制造、财务报销、医疗健康、人力资源、研发交付、市场活动。',
      '共同方法：不管哪个行业，规则都是「触发 → 条件 → 动作」，只是触发事件、条件字段和动作内容不同。',
      '接下来几页重点案例：电商（第 18 页）、教育（第 20 页）、制造（第 21 页）、财务（第 22 页）。',
      '操作：点「进入电商实战 →」看第一个案例，或按 1 进入下一页；点右下「行业地图」热点看各行业要点。',
    ],
    question: '除了这 8 个行业，你所在的团队最想自动化的一件重复性工作是什么？',
    answer: '开放回答。判断标准：这件事是否「反复发生、有固定判断条件、有明确后续动作」；三条都满足，就适合用一条「触发 → 条件 → 动作」规则来接管。',
    operation:
      '浏览 8 张行业卡片并想一个身边场景；点「进入电商实战 →」进入第 18 页，或按 1 进入下一页；点击右下「行业地图」热点；按 F 全屏、按 H 显示提示、点击空白收起提示；按 2 返回上一页。',
    transition: '先从最熟悉的大促电商开始：一张订单会触发哪些自动化规则？',
    board: '迁移口诀：场景变，方法不变——触发、条件、动作。',
  });
  return p;
}

// ---------------------------------------------------------------- 19 电商 · 订单全链路自动化
function buildEcomPage(): Page {
  const p = extContentPage('fpq-page-ecom', '电商：订单全链路自动化');

  const grid = gridOverlay('ext19-grid', false);
  const kick = kicker('ext19-kicker', '行业实战 · 电商 E-COMMERCE');
  const title = pageTitle('ext19-title', '电商：一张订单的自动化全链路', 1250);
  const num = pageNum('ext19-num', '18 / 30');
  const lead = leadText('ext19-lead', '大促期间订单暴涨，用规则把「下单 → 付款 → 发货 → 签收 → 售后」串成自动流转，退货与漏单都少一半。', 1150);
  const tip = hintTip(
    'ext19-tip',
    '电商案例快捷键提示',
    'F 全屏 · 1 下一关 · 2 上一页 · H 提示 · 点击空白收起',
    1260,
    186,
    540,
    30,
    'right',
  );

  const stageDefs = [
    { title: '① 下单', sub: '自动建单并打渠道标签' },
    { title: '② 付款', sub: '超时未付自动提醒与关单' },
    { title: '③ 发货', sub: '超时未发自动升级主管' },
    { title: '④ 签收', sub: '签收后自动邀评与发券' },
    { title: '⑤ 售后', sub: '按问题类型自动分单' },
  ];
  const stageChips = stageDefs.map((stage, i) =>
    group(
      [
        shape('roundRect', {
          id: `ext19-stage-${i + 1}-bg`,
          name: `${stage.title}阶段底板`,
          x: 0,
          y: 0,
          width: 300,
          height: 92,
          radius: 18,
          fill: { type: 'solid', color: C.card },
          stroke: { color: C.rule, width: 2 },
          shadow: cardShadow,
        }),
        t({
          id: `ext19-stage-${i + 1}-title`,
          name: '阶段名称',
          x: 18,
          y: 10,
          width: 264,
          height: 34,
          text: stage.title,
          style: { fontSize: 22, fontWeight: 800, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
        }),
        t({
          id: `ext19-stage-${i + 1}-sub`,
          name: '阶段规则',
          x: 18,
          y: 46,
          width: 264,
          height: 34,
          text: stage.sub,
          style: { fontSize: 15, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ],
      { id: `ext19-stage-${i + 1}`, name: `${stage.title}自动化阶段`, x: 120 + i * 330, y: 232, width: 300, height: 92 },
    ),
  );

  const ecomTabs = tabs({
    id: 'ext19-tabs',
    name: '电商四类自动规则标签页',
    x: 120,
    y: 344,
    width: 840,
    height: 340,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'ext19-tab-pay',
        label: '付款超时',
        title: '付款超时提醒 · 保住库存',
        body: '下单后 15 分钟未付款 → 自动推送提醒；\n30 分钟仍未付款 → 释放库存并关闭订单。\n大促期间优先上线这条，避免库存被无效订单占住。',
        icon: 'clock',
      },
      {
        id: 'ext19-tab-ship',
        label: '发货升级',
        title: '发货超时升级 · 守住时效',
        body: '付款后 24 小时未发货 → 提醒仓库；\n48 小时仍未发货 → 升级主管，并给客户发送补偿券。\n每一步都写入运行日志，便于复盘。',
        icon: 'send',
      },
      {
        id: 'ext19-tab-review',
        label: '签收邀评',
        title: '签收自动邀评 · 攒口碑',
        body: '签收后 2 小时 → 推送评价邀请；\n好评自动引导入会员群，差评自动转客服跟进。\n避免对刚签收的客户过早打扰。',
        icon: 'star',
      },
      {
        id: 'ext19-tab-after',
        label: '售后分单',
        title: '售后自动分单 · 提时效',
        body: '按「质量问题 / 物流问题 / 其他」打标签，\n自动分配给对应客服组并设置 SLA 时限。\n超时未响应自动升级组长（教学示例）。',
        icon: 'message',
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
      fontSize: 17,
      titleSize: 22,
      tabSize: 17,
    },
    shadow: cardShadow,
  });

  const ecomQuiz = quiz({
    id: 'ext19-quiz',
    name: '电商大促规则选择题',
    x: 1000,
    y: 344,
    width: 800,
    height: 340,
    prefix: '随堂小测',
    question: '大促夜订单暴涨，哪条规则最该优先上线？',
    options: [
      { id: 'ext19-quiz-a', text: '付款超时提醒与自动关单', correct: true },
      { id: 'ext19-quiz-b', text: '签收后自动邀评', correct: false },
      { id: 'ext19-quiz-c', text: '月度复盘报表', correct: false },
      { id: 'ext19-quiz-d', text: '成员生日祝福', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    explanation: '大促最怕库存被未付款订单占住：先上「付款超时提醒 → 自动关单释放库存」，再补发货升级与售后分单。',
    correctText: '答对了！大促先保库存与履约。',
    wrongText: '再想想：大促夜里最占用资源的是「下了单却不付款」。',
    variableName: 'fpq_ecom_quiz',
    style: extQuizStyle,
    shadow: cardShadow,
  });

  const kpiDefs = [
    {
      title: '超时未付：-32%',
      body: '付款超时提醒上线后，超时未付订单预计减少 32%（示例）。',
      icon: 'clock',
      accent: C.mintDeep,
      tint: C.mintSoft,
    },
    {
      title: '售后响应：2 小时 → 10 分钟',
      body: '按类型自动分单后，平均首次响应时间大幅缩短（示例）。',
      icon: 'message',
      accent: C.coralDeep,
      tint: C.coralSoft,
    },
    {
      title: '好评率：+6 个百分点',
      body: '签收后 2 小时自动邀评，好评率提升 6 个百分点（示例）。',
      icon: 'star',
      accent: C.goldDeep,
      tint: C.goldSoft,
    },
  ];
  const kpiCards = kpiDefs.map((def, i) =>
    extCard({
      id: `ext19-kpi-${i + 1}`,
      x: 120 + i * 410,
      y: 704,
      width: 380,
      height: 172,
      title: def.title,
      body: def.body,
      icon: def.icon,
      accent: def.accent,
      tint: def.tint,
      titleSize: 20,
      bodySize: 15,
    }),
  );

  const simStatus = t({
    id: 'ext19-sim-status',
    name: '大促模拟状态（动态文本）',
    x: 18,
    y: 48,
    width: 344,
    height: 54,
    text: "{{fpq_ecom_sim == '1' ? '已自动处理 128 张订单 · 0 漏单' : '点击按钮模拟一次大促运行'}}",
    style: { fontSize: 15, fontWeight: 600, color: C.mintDeep, lineHeight: 1.4, wrap: true, valign: 'middle' },
  });
  const simBtn = actionBtn({
    id: 'ext19-sim',
    name: '模拟大促运行按钮',
    label: '模拟大促运行',
    x: 18,
    y: 108,
    width: 344,
    height: 50,
    icon: 'play',
    iconPosition: 'left',
    tone: 'coral',
    fontSize: 19,
  });
  interact(simBtn, 'click', [
    act.branch(
      when('fpq_ecom_sim', 'eq', '0'),
      [act.setVar('fpq_ecom_sim', '1'), act.show('ext19-spark', 'none'), act.audio('fpq-chime-sparkle', false)],
      [act.setVar('fpq_ecom_sim', '0'), act.hide('ext19-spark', 'none'), act.audio('fpq-chime-click', false)],
    ),
  ]);
  addPressFeedback(simBtn);
  withTip(simBtn, 'ext19-tip');
  const simCard = group(
    [
      shape('roundRect', {
        id: 'ext19-sim-bg',
        name: '大促模拟卡片底板',
        x: 0,
        y: 0,
        width: 380,
        height: 172,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'ext19-sim-title',
        name: '大促模拟标题',
        x: 18,
        y: 10,
        width: 344,
        height: 34,
        text: '大促模拟 · 运行 / 重置',
        style: { fontSize: 20, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      simStatus,
      simBtn,
    ],
    { id: 'ext19-simcard', name: '大促模拟卡片', x: 1350, y: 704, width: 380, height: 172 },
  );

  const spark = effect({
    id: 'ext19-spark',
    name: '大促模拟星光特效',
    x: 120,
    y: 232,
    width: 1610,
    height: 644,
    kind: 'sparkles',
    colors: [C.mint, C.gold, C.coral],
    count: 18,
    speed: 1.1,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const nav = navNodes('ext19', '电商案例 · 先看 5 个订单阶段，再切换 4 个规则标签页，完成右侧小测并点「模拟大促运行」。', 'ext19-tip');
  const footer = footerText('ext19-footer', '行业实战 · 电商订单全链路自动化 · 所有指标与规则均为教学示例，非真实经营数据');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    ...stageChips,
    ecomTabs,
    ecomQuiz,
    ...kpiCards,
    simCard,
    spark,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  stageChips.forEach((chip, i) => animate(chip, 'riseIn', { startMode: 'delay', delay: 220 + i * 60 }));
  animate(ecomTabs, 'slideInLeft', { startMode: 'delay', delay: 420, duration: 560 });
  animate(ecomQuiz, 'slideInRight', { startMode: 'delay', delay: 460, duration: 560 });
  kpiCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 520 + i * 60 }));
  animate(simCard, 'riseIn', { startMode: 'delay', delay: 660 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 720 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 740 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 760 });

  extPageKeys(p, 'ext19-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页看电商行业。一张订单从下单到售后要经过 5 个阶段：下单自动建单并打渠道标签、付款超时提醒与关单、发货超时升级主管、签收后自动邀评、售后按问题类型分单。请学员点一点中间的 4 个标签页：付款超时、发货升级、签收邀评、售后分单，每个标签都写着触发条件与动作。然后做右侧小测：大促夜订单暴涨，最该优先上线哪条规则？答案是「付款超时提醒与自动关单」——先把被占用的库存释放出来，再补其他规则。下方三张指标卡是示例效果：超时未付 -32%、售后响应 2 小时 → 10 分钟、好评率 +6 个百分点。最后点「模拟大促运行」，看看动态文本从「点击按钮」变成「已自动处理 128 张订单」，再点一次可重置。',
    goal: '能说出电商订单 5 个阶段各配什么规则，并理解大促优先上线付款超时规则的原因。',
    points: [
      '订单 5 阶段：下单 → 付款 → 发货 → 签收 → 售后，每个阶段都能挂规则。',
      '四条高频规则：付款超时提醒与关单、发货超时升级、签收自动邀评、售后自动分单。',
      '大促优先上线「付款超时提醒与自动关单」：先释放被未付款订单占住的库存，再优化其他环节。',
      '「模拟大促运行」可切换运行 / 重置：运行后显示「已自动处理 128 张订单 · 0 漏单」并放星光特效。',
    ],
    question: '为什么「签收后自动邀评」不建议在签收当天立刻发送？',
    answer: '客户刚签收还没实际使用，太早邀评容易得到负面评价；等到签收后 2 小时或次日再邀评，体验更好、真实好评率更高。',
    operation:
      '点击中间 4 个标签页查看四条规则；完成右侧电商小测；点「模拟大促运行」查看动态文本与星光特效，再点一次重置；按 F 全屏、按 H 显示提示、点击空白收起提示；按 1 进入下一关，按 2 返回上一页。',
    transition: '电商看的是效率，下一页看老板最关心的问题：自动化到底值多少钱？',
    board: '电商口诀：保库存（付款超时）、守时效（发货升级）、攒口碑（签收邀评）、提响应（售后分单）。',
  });
  return p;
}

// ---------------------------------------------------------------- 20 商业汇报 · 自动化 ROI 计算器
function buildRoiPage(): Page {
  const p = extContentPage('fpq-page-roi', '商业汇报 · 自动化 ROI 计算器');

  const grid = gridOverlay('ext20-grid', false);
  const kick = kicker('ext20-kicker', '商业汇报 · ROI CALCULATOR');
  const title = pageTitle('ext20-title', '商业汇报：自动化 ROI 一算就清楚', 1250);
  const num = pageNum('ext20-num', '19 / 30');
  const lead = leadText('ext20-lead', '拖动两个滑块：团队每月上线多少条规则、每条规则每次替人省多少分钟，实时算出每周节省工时与年化价值。', 1150);
  const tip = hintTip(
    'ext20-tip',
    'ROI 快捷键提示',
    'F 全屏 · 1 下一关 · 2 上一页 · H 提示 · 点击空白收起',
    1260,
    186,
    540,
    30,
    'right',
  );

  const resetBtn = actionBtn({
    id: 'ext20-reset',
    name: '重置示例按钮',
    label: '重置示例',
    x: 28,
    y: 548,
    width: 220,
    height: 52,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 19,
  });
  interact(resetBtn, 'click', [
    act.audio('fpq-chime-click', false),
    act.setVar('fpq_roi_rules', '4'),
    act.setVar('fpq_roi_min', '6'),
  ]);
  addPressFeedback(resetBtn);
  withTip(resetBtn, 'ext20-tip');

  const calcHotspot = hotspot({
    id: 'ext20-hotspot',
    name: '热点 · 口径说明',
    x: 790,
    y: 544,
    width: 48,
    height: 48,
    label: '口径说明',
    tip: '口径说明：每条规则每周运行 20 次、按 80 元/小时折算，均为教学示例；实际汇报请替换为你团队的真实数据。',
    color: C.gold,
    labelColor: C.inkText,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  const calcCard = group(
    [
      shape('roundRect', {
        id: 'ext20-calc-bg',
        name: 'ROI 计算器底板',
        x: 0,
        y: 0,
        width: 860,
        height: 620,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'ext20-calc-title',
        name: '计算器标题',
        x: 28,
        y: 14,
        width: 804,
        height: 40,
        text: 'ROI 计算器 · 两个滑块实时算',
        style: { fontSize: 24, fontWeight: 800, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'ext20-calc-sub',
        name: '计算口径说明',
        x: 28,
        y: 54,
        width: 804,
        height: 28,
        text: '假设：每条规则每周自动运行 20 次，按 80 元/小时折算人力成本（示例口径）',
        style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      slider({
        id: 'ext20-slider-rules',
        name: '每月上线规则数滑块',
        x: 28,
        y: 92,
        width: 804,
        height: 84,
        label: '每月上线规则数',
        min: 1,
        max: 10,
        step: 1,
        value: 4,
        unit: ' 条',
        decimals: 0,
        showValue: true,
        variableName: 'fpq_roi_rules',
        syncFromVariable: true,
        trackColor: C.track,
        fillColor: C.mintDeep,
        thumbColor: C.gold,
        textColor: C.inkText,
        fontSize: 18,
      }),
      slider({
        id: 'ext20-slider-min',
        name: '每条规则每次节省分钟滑块',
        x: 28,
        y: 184,
        width: 804,
        height: 84,
        label: '每条规则每次节省',
        min: 1,
        max: 30,
        step: 1,
        value: 6,
        unit: ' 分钟',
        decimals: 0,
        showValue: true,
        variableName: 'fpq_roi_min',
        syncFromVariable: true,
        trackColor: C.track,
        fillColor: C.mintDeep,
        thumbColor: C.coral,
        textColor: C.inkText,
        fontSize: 18,
      }),
      t({
        id: 'ext20-formula-1',
        name: '每周节省公式（动态文本）',
        x: 28,
        y: 282,
        width: 804,
        height: 70,
        text: '每周节省：{{fpq_roi_rules}} 条 × 20 次 × {{fpq_roi_min}} 分钟 = {{fpq_roi_rules * 20 * fpq_roi_min}} 分钟',
        background: { type: 'solid', color: C.mintSoft },
        radius: 14,
        padding: 4,
        style: { fontSize: 19, fontWeight: 700, color: C.mintDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext20-formula-2',
        name: '折合小时与年化（动态文本）',
        x: 28,
        y: 364,
        width: 804,
        height: 70,
        text: '折合 {{round(fpq_roi_rules * 20 * fpq_roi_min / 60, 1)}} 小时 / 周 · 年化 {{round(fpq_roi_rules * 20 * fpq_roi_min * 52 / 60)}} 小时',
        background: { type: 'solid', color: C.goldSoft },
        radius: 14,
        padding: 4,
        style: { fontSize: 19, fontWeight: 700, color: C.goldDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext20-result',
        name: '年化金额结论（动态文本）',
        x: 28,
        y: 446,
        width: 804,
        height: 84,
        text: '按 80 元 / 小时折算，每年约省 {{round(fpq_roi_rules * 20 * fpq_roi_min * 52 / 60 * 80)}} 元',
        background: { type: 'solid', color: C.ink },
        radius: 16,
        padding: 4,
        style: { fontSize: 25, fontWeight: 800, color: C.mint, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      resetBtn,
      t({
        id: 'ext20-reset-note',
        name: '重置说明',
        x: 270,
        y: 554,
        width: 400,
        height: 40,
        text: '拖动滑块即可实时重算；点「重置示例」恢复 4 条 / 6 分钟。',
        style: { fontSize: 14, fontWeight: 500, color: C.muted, valign: 'middle', wrap: true, lineHeight: 1.35 },
      }),
      calcHotspot,
    ],
    { id: 'ext20-calc', name: 'ROI 计算器卡片', x: 120, y: 232, width: 860, height: 620 },
  );

  const roiChart = chart({
    id: 'ext20-chart',
    name: '不同规则数量的每周节省工时柱状图',
    x: 1010,
    y: 232,
    width: 790,
    height: 330,
    chartType: 'bar',
    title: '不同规则数量的每周节省工时（示例：每条每次 6 分钟）',
    categories: ['1 条', '4 条', '8 条'],
    series: [{ name: '每周节省', values: [2, 8, 16], color: C.mintDeep }],
    options: {
      palette: [C.mintDeep, C.gold, C.coral],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 20,
      smooth: false,
      pointRadius: 5,
      valuePrefix: '',
      valueSuffix: ' 小时',
      fontSize: 15,
      titleSize: 18,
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

  const talkCard = extCard({
    id: 'ext20-talk',
    x: 1010,
    y: 582,
    width: 790,
    height: 270,
    title: '向老板汇报的三句话',
    body: '① 现状：每周重复操作 N 次，占用 X 小时；\n② 方案：本月上线 4 条规则，覆盖提醒、分单与汇总；\n③ 收益：每周省 8 小时、年化约 330 小时，约 2.6 万元。\n汇报时只讲结论与口径，细节放进附录。',
    icon: 'briefcase',
    accent: C.mintDeep,
    tint: C.mintSoft,
    titleSize: 22,
    bodySize: 17,
  });

  const talkHotspot = hotspot({
    id: 'ext20-talk-hotspot',
    name: '热点 · 汇报技巧',
    x: 1720,
    y: 596,
    width: 48,
    height: 48,
    label: '汇报技巧',
    tip: '汇报技巧：先给结论（省多少小时 / 多少钱），再给口径（每周 20 次、80 元/小时），最后给下一步计划——别一开始就念公式。',
    color: C.coral,
    labelColor: C.inkText,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext20', 'ROI 计算器 · 拖两个滑块看每周节省与年化金额实时变化；点「重置示例」恢复 4 条 / 6 分钟。', 'ext20-tip');
  const footer = footerText('ext20-footer', '商业汇报 · 自动化 ROI 计算器 · 20 次/周与 80 元/小时均为教学示例口径，请替换为团队真实数据');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    calcCard,
    roiChart,
    talkCard,
    talkHotspot,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  animate(calcCard, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 560 });
  animate(roiChart, 'chartReveal', { startMode: 'delay', delay: 320, duration: 900 });
  animate(talkCard, 'riseIn', { startMode: 'delay', delay: 420 });
  animate(talkHotspot, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 640 });

  interact(p, 'pageEnter', [act.setVar('fpq_roi_rules', '4'), act.setVar('fpq_roi_min', '6')]);
  extPageKeys(p, 'ext20-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是「商业汇报：自动化 ROI 计算器」，也是你向老板汇报自动化价值时最常用的一页。左边有两个滑块：每月上线规则数和每条规则每次节省的分钟数。示例口径是每条规则每周运行 20 次、按 80 元/小时折算。请学员拖动滑块试试：4 条规则、每条每次省 6 分钟，每周节省 4 × 20 × 6 = 480 分钟，折合 8 小时，年化 416 小时，按 80 元/小时约 3.3 万元。点「重置示例」回到 4 条 / 6 分钟。右边柱状图对比 1 条、4 条、8 条规则对应的每周节省工时；下面「向老板汇报的三句话」给出汇报模板：先说现状，再说方案，最后说收益。讲的时候记住：先结论、再口径，别一上来就念公式。',
    goal: '能用「规则数 × 每周运行次数 × 单次节省时间」估算自动化 ROI，并用三句话完成一次商业汇报。',
    points: [
      'ROI 公式：每周节省分钟 = 规则数 × 每周运行次数 × 单次节省分钟；再 ÷ 60 得到小时，× 52 得到年化。',
      '示例口径：每周运行 20 次、80 元/小时；4 条规则、每次 6 分钟 → 每周 480 分钟 = 8 小时，年化约 416 小时、约 3.3 万元。',
      '两个滑块分别是 fpq_roi_rules 与 fpq_roi_min，所有公式与结论都是动态文本，拖动即实时重算。',
      '汇报三句话：① 现状（重复次数与耗时）② 方案（上线几条规则、覆盖什么）③ 收益（省多少小时、多少钱）。',
    ],
    question: '如果把「每条规则每次节省」从 6 分钟改成 15 分钟，4 条规则每周能省多少小时？',
    answer: '4 × 20 × 15 = 1200 分钟 = 20 小时 / 周，年化 1040 小时；如果 80 元/小时，约 8.3 万元。可以拖动滑块验证这组数字。',
    operation:
      '拖动左侧两个滑块，观察三条动态文本与公式实时变化；点「重置示例」或刷新本页恢复 4 条 / 6 分钟；点击「口径说明」与「汇报技巧」两个热点；按 F 全屏、按 H 显示提示、点击空白收起提示；按 1 进入下一关，按 2 返回上一页。',
    transition: '报表算清了，换个行业：看教育培训机构怎么用规则留住学员。',
    board: '汇报口诀：先结论、再口径、后计划。',
  });
  return p;
}

// ---------------------------------------------------------------- 21 教育 · 从报名到续费的教务自动化
function buildEduPage(): Page {
  const p = extContentPage('fpq-page-edu', '教育：从报名到续费的教务自动化');

  const grid = gridOverlay('ext21-grid', false);
  const kick = kicker('ext21-kicker', '行业实战 · 教育培训 EDUCATION');
  const title = pageTitle('ext21-title', '教育：从报名到续费的教务自动化', 1250);
  const num = pageNum('ext21-num', '20 / 30');
  const lead = leadText('ext21-lead', '培训机构最怕「报了名没人跟」：用 4 条规则把报名、排课、作业提醒与续费预警串起来。', 1150);
  const tip = hintTip(
    'ext21-tip',
    '教育案例快捷键提示',
    'F 全屏 · 1 下一关 · 2 上一页 · H 提示 · 点击空白收起',
    1260,
    186,
    540,
    30,
    'right',
  );

  const eduTabs = tabs({
    id: 'ext21-tabs',
    name: '教务四环节自动化标签页',
    x: 120,
    y: 232,
    width: 900,
    height: 400,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'ext21-tab-signup',
        label: '报名登记',
        title: '报名登记 · 信息一次录入',
        body: '表单提交后自动创建学员卡片，并按渠道打标签；\n按课程顾问分配跟进人，24 小时内未联系自动提醒；\n所有报名数据汇总到看板，招生进度随时可查。',
        icon: 'edit',
      },
      {
        id: 'ext21-tab-schedule',
        label: '排课提醒',
        title: '排课提醒 · 到场率提上来',
        body: '开课前 24 小时与 2 小时各提醒一次（家长 + 学员）；\n缺勤自动标记并通知家长，同时推送补课可选时段；\n调课、请假走审批，审批通过自动同步新课表。',
        icon: 'calendar',
      },
      {
        id: 'ext21-tab-homework',
        label: '作业跟进',
        title: '作业跟进 · 学习效果看得见',
        body: '作业截止后 24 小时未提交 → 自动提醒学员；\n连续两次未交 → 升级给班主任并安排电话回访；\n每周自动生成学习报告，推送给家长。',
        icon: 'book',
      },
      {
        id: 'ext21-tab-renew',
        label: '续费预警',
        title: '续费预警 · 不让人悄悄流失',
        body: '课时剩余 ≤ 3 次 → 自动生成续费提醒并分配给课程顾问；\n7 天未跟进 → 升级给校区主管并记录原因；\n续费成功后自动创建新合同与排课计划（教学示例）。',
        icon: 'heart',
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
      fontSize: 17,
      titleSize: 22,
      tabSize: 17,
    },
    shadow: cardShadow,
  });

  const eduQuiz = quiz({
    id: 'ext21-quiz',
    name: '教务续费情景选择题',
    x: 1040,
    y: 232,
    width: 760,
    height: 400,
    prefix: '情景小测',
    question: '学员课时只剩 2 次时，最该自动触发哪一步？',
    options: [
      { id: 'ext21-quiz-a', text: '生成续费提醒并分配给课程顾问', correct: true },
      { id: 'ext21-quiz-b', text: '直接把学员移出班级', correct: false },
      { id: 'ext21-quiz-c', text: '立即停用全部自动化规则', correct: false },
      { id: 'ext21-quiz-d', text: '只在群里发一条公告', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    explanation: '课时剩 3 次以内就该预警：自动生成续费提醒并指派课程顾问，7 天未跟进再升级主管，避免学员悄悄流失。',
    correctText: '答对了！续费预警要「早提醒、有人跟」。',
    wrongText: '再想想：续费最怕「没人跟」，规则应该把任务派到人。',
    variableName: 'fpq_edu_quiz',
    style: extQuizStyle,
    shadow: cardShadow,
  });

  const eduStepper = stepper({
    id: 'ext21-stepper',
    name: '教务四环节步骤条',
    x: 120,
    y: 660,
    width: 1680,
    height: 140,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'fpq_edu_stage',
    steps: [
      { id: 'ext21-step-1', title: '报名登记', desc: '建学员卡 · 打渠道标签\n分配课程顾问', icon: 'edit' },
      { id: 'ext21-step-2', title: '排课提醒', desc: '开课前两次提醒\n缺勤自动标记', icon: 'calendar' },
      { id: 'ext21-step-3', title: '作业跟进', desc: '未交作业提醒\n连续未交接班主任', icon: 'book' },
      { id: 'ext21-step-4', title: '续费预警', desc: '课时 ≤ 3 次预警\n7 天未跟进升级', icon: 'heart' },
    ],
    style: {
      accent: C.mintDeep,
      doneColor: C.ok,
      lineColor: '#BFD0CC',
      titleColor: C.inkText,
      descColor: C.body,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 20,
      descSize: 14,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const stageText = t({
    id: 'ext21-stage-text',
    name: '当前环节（动态文本）',
    x: 120,
    y: 816,
    width: 1440,
    height: 44,
    text: "当前环节：{{fpq_edu_stage == '0' ? '① 报名登记 · 信息一次录入' : fpq_edu_stage == '1' ? '② 排课提醒 · 到场率提上来' : fpq_edu_stage == '2' ? '③ 作业跟进 · 学习效果看得见' : '④ 续费预警 · 不让人悄悄流失'}}",
    background: { type: 'solid', color: C.mintSoft },
    radius: 22,
    padding: 4,
    style: { fontSize: 19, fontWeight: 700, color: C.mintDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const parentHotspot = hotspot({
    id: 'ext21-hotspot',
    name: '热点 · 家长体验',
    x: 1612,
    y: 816,
    width: 44,
    height: 44,
    label: '家长体验',
    tip: '家长体验：每条提醒都配一句「如需改期请回复 1」，把单向通知变成双向沟通；提醒频率控制在每周不超过 3 次，避免打扰。',
    color: C.coral,
    labelColor: C.inkText,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext21', '教育案例 · 切换 4 个教务环节标签页，点步骤条看当前环节，再完成右侧情景小测。', 'ext21-tip');
  const footer = footerText('ext21-footer', '行业实战 · 教育培训教务自动化 · 提醒频率与续费规则均为教学示例，请按机构制度调整');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    eduTabs,
    eduQuiz,
    eduStepper,
    stageText,
    parentHotspot,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  animate(eduTabs, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 560 });
  animate(eduQuiz, 'slideInRight', { startMode: 'delay', delay: 300, duration: 560 });
  animate(eduStepper, 'riseIn', { startMode: 'delay', delay: 400 });
  animate(stageText, 'fadeIn', { startMode: 'delay', delay: 480 });
  animate(parentHotspot, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 580 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 600 });

  extPageKeys(p, 'ext21-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页看教育培训行业。培训机构最怕「报了名没人跟」，所以用 4 条规则把教务串起来：报名登记，表单提交后自动建学员卡、打渠道标签并分配课程顾问；排课提醒，开课前 24 小时和 2 小时各提醒一次，缺勤自动标记并通知家长；作业跟进，截止后 24 小时未交自动提醒，连续两次未交升级给班主任；续费预警，课时剩余 3 次以内自动生成续费提醒并派给顾问，7 天未跟进升级主管。请学员切换 4 个标签页，再点下面的步骤条（报名登记 → 排课提醒 → 作业跟进 → 续费预警），看到「当前环节」跟着变。最后完成小测：课时只剩 2 次时，最该自动触发的是「生成续费提醒并分配给课程顾问」——提醒要早，更要有人跟。',
    goal: '能说出教务 4 个环节分别配哪条规则，并理解续费预警要「早提醒、有人跟、可升级」。',
    points: [
      '教务四环节：报名登记 → 排课提醒 → 作业跟进 → 续费预警，每一步都能挂规则。',
      '排课提醒：开课前 24 小时与 2 小时各一次；缺勤自动标记并通知家长。',
      '续费预警：课时 ≤ 3 次自动生成提醒并指派顾问，7 天未跟进升级主管。',
      '步骤条可点击切换，动态文本显示当前环节；右下「家长体验」热点提醒控制提醒频率、留出口。',
    ],
    question: '如果家长投诉「提醒太多」，你会怎么改规则？',
    answer: '合并重复提醒（同一节课只提醒一次）、只在关键节点提醒（开课前 24 小时 / 2 小时）、加「回复 1 改期」的出口，并设置每周提醒上限（如 3 次）；在提醒内容里写明原因，减少打扰感。',
    operation:
      '切换 4 个教务环节标签页查看规则；点击底部步骤条切换「当前环节」，观察动态文本变化；完成右侧情景小测；点击右下「家长体验」热点；按 F 全屏、按 H 显示提示、点击空白收起提示；按 1 进入下一关，按 2 返回上一页。',
    transition: '教育看的是续费与口碑，下一页去工厂：90 秒限时搭建一条产线质检规则。',
    board: '教务口诀：报名有人接、上课有人提、作业有人追、续费有人跟。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 制造 · 90 秒限时搭建质检规则
function buildMfgPage(): Page {
  const p = extContentPage('fpq-page-mfg', '制造 · 90 秒限时搭建质检规则');

  const grid = gridOverlay('ext22-grid', false);
  const kick = kicker('ext22-kicker', '行业实战 · 智能制造 MANUFACTURING');
  const title = pageTitle('ext22-title', '制造：90 秒限时搭建产线质检规则', 1300);
  const num = pageNum('ext22-num', '21 / 30');
  const lead = leadText('ext22-lead', '产线质检发现异常：同一工位连续 3 件不良。倒计时 90 秒，按顺序点齐「触发 → 条件 → 动作」三张卡片。', 1150);
  const tip = hintTip(
    'ext22-tip',
    '限时搭建快捷键提示',
    'F 全屏 · R 重新搭建 · H 提示 · 点击空白收起',
    1260,
    186,
    540,
    30,
    'right',
  );

  const buildTimer = timer({
    id: 'ext22-timer',
    name: '90 秒限时搭建倒计时',
    x: 120,
    y: 232,
    width: 400,
    height: 150,
    mode: 'countdown',
    duration: 90,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！点「重新搭建」再来一次',
    style: { color: C.inkText, bg: '#FFFFFF', borderColor: C.rule, accent: C.coral, fontSize: 42, radius: 20 },
    shadow: { enabled: false, color: C.ink, blur: 0, offsetX: 0, offsetY: 0, opacity: 0 },
  });

  const progressText = t({
    id: 'ext22-progress',
    name: '搭建进度（动态文本）',
    x: 22,
    y: 52,
    width: 356,
    height: 64,
    text: '已搭建 {{fpq_mfg_step}} / 3 步',
    background: { type: 'solid', color: C.mintSoft },
    radius: 14,
    padding: 4,
    style: { fontSize: 28, fontWeight: 800, color: C.mintDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const msgText = t({
    id: 'ext22-msg',
    name: '搭建提示（动态文本）',
    x: 22,
    y: 126,
    width: 356,
    height: 76,
    text: '{{fpq_mfg_msg}}',
    style: { fontSize: 16, fontWeight: 600, color: C.body, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const resetBtn = actionBtn({
    id: 'ext22-reset',
    name: '重新搭建按钮',
    label: '重新搭建',
    x: 120,
    y: 642,
    width: 190,
    height: 52,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'dark',
    fontSize: 19,
  });
  const hintBtn = actionBtn({
    id: 'ext22-hintbtn',
    name: '看搭建提示按钮',
    label: '看搭建提示',
    x: 330,
    y: 642,
    width: 190,
    height: 52,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 18,
  });

  const statusCard = group(
    [
      shape('roundRect', {
        id: 'ext22-status-bg',
        name: '搭建进度卡片底板',
        x: 0,
        y: 0,
        width: 400,
        height: 224,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'ext22-status-title',
        name: '搭建进度标题',
        x: 22,
        y: 12,
        width: 356,
        height: 34,
        text: '限时搭建 · 质检异常规则',
        style: { fontSize: 20, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      progressText,
      msgText,
    ],
    { id: 'ext22-status', name: '搭建进度卡片', x: 120, y: 398, width: 400, height: 224 },
  );

  const tipCard = t({
    id: 'ext22-tipcard',
    name: '搭建提示（初始隐藏）',
    x: 120,
    y: 706,
    width: 400,
    height: 124,
    visible: false,
    text: '口诀：先选「触发」（什么事件启动规则），再选「条件」（达到什么标准才算异常），最后选「动作」（通知谁、做什么）。',
    background: { type: 'solid', color: C.goldSoft },
    radius: 16,
    padding: 12,
    style: { fontSize: 16, fontWeight: 600, color: '#6B4A1D', lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const leftNote = t({
    id: 'ext22-leftnote',
    name: '左栏说明',
    x: 120,
    y: 846,
    width: 400,
    height: 44,
    text: '点错会摇晃并提示当前该选哪一类；按 R 可重新搭建。',
    style: { fontSize: 14, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右侧：3 张待选卡片（顺序打乱：动作 / 触发 / 条件）
  const mfgCards: {
    key: 'action' | 'trigger' | 'condition';
    x: number;
    label: string;
    icon: string;
    tone: ButtonTone;
    desc: string;
    check: string;
    button: ButtonNode;
  }[] = [
    {
      key: 'action',
      x: 560,
      label: '动作 · 通知主管停线',
      icon: 'bell',
      tone: 'coral',
      desc: '通知质检主管并暂停产线，等待复核处理。',
      check: '✓ 已选 · 动作',
      button: undefined as unknown as ButtonNode,
    },
    {
      key: 'trigger',
      x: 960,
      label: '触发 · 质检异常事件',
      icon: 'warning',
      tone: 'mint',
      desc: '当同一工位连续出现 3 件不良品时启动规则。',
      check: '✓ 已选 · 触发',
      button: undefined as unknown as ButtonNode,
    },
    {
      key: 'condition',
      x: 1360,
      label: '条件 · 不合格率 > 2%',
      icon: 'target',
      tone: 'gold',
      desc: '判断同批次不合格率是否超过 2% 阈值。',
      check: '✓ 已选 · 条件',
      button: undefined as unknown as ButtonNode,
    },
  ];
  mfgCards.forEach((card) => {
    card.button = actionBtn({
      id: `ext22-card-${card.key}`,
      name: `待选卡片 · ${card.label}`,
      label: card.label,
      x: card.x,
      y: 232,
      width: 380,
      height: 104,
      icon: card.icon,
      iconPosition: 'left',
      tone: card.tone,
      fontSize: 21,
    });
  });
  const appendCardNodes: SceneNode[] = [];
  mfgCards.forEach((card) => {
    appendCardNodes.push(
      card.button,
      t({
        id: `ext22-check-${card.key}`,
        name: `已选徽章 · ${card.key}`,
        x: card.x + 40,
        y: 264,
        width: 300,
        height: 40,
        visible: false,
        text: card.check,
        background: { type: 'solid', color: C.okSoft },
        radius: 12,
        padding: 4,
        style: { fontSize: 20, fontWeight: 800, color: C.okDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: `ext22-desc-${card.key}`,
        name: `卡片说明 · ${card.key}`,
        x: card.x,
        y: 346,
        width: 380,
        height: 72,
        text: card.desc,
        style: { fontSize: 15, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
      }),
    );
  });

  const rulePreview = t({
    id: 'ext22-preview',
    name: '规则预览（动态文本）',
    x: 560,
    y: 444,
    width: 1180,
    height: 64,
    text: "规则预览：{{fpq_mfg_step == '0' ? '等待选择第 1 步…' : fpq_mfg_step == '1' ? '触发已选 → 等待条件…' : fpq_mfg_step == '2' ? '触发 → 条件已选 → 等待动作…' : '触发 → 条件 → 动作 · 搭建完成！'}}",
    background: { type: 'solid', color: C.ink },
    radius: 16,
    padding: 4,
    style: { fontSize: 20, fontWeight: 700, color: C.mint, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const winBanner = extBanner({
    id: 'ext22-win',
    x: 560,
    y: 534,
    width: 1180,
    height: 150,
    title: '搭建成功！产线质检规则已上线',
    body: '触发：同一工位连续 3 件不良 → 条件：同批次不合格率 > 2% → 动作：通知质检主管并暂停产线等待复核。',
    icon: 'trophy',
  });

  const rightNote = t({
    id: 'ext22-rightnote',
    name: '右侧说明',
    x: 560,
    y: 708,
    width: 1180,
    height: 60,
    text: '正确顺序：触发（质检异常事件）→ 条件（不合格率 > 2%）→ 动作（通知主管停线）。先点计时器 ▶ 开始 90 秒倒计时，点错会被摇晃并重置提示。',
    style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
  });

  const lineHotspot = hotspot({
    id: 'ext22-hotspot',
    name: '热点 · 产线小知识',
    x: 1714,
    y: 804,
    width: 48,
    height: 48,
    label: '产线小知识',
    tip: '质检规则要点：触发要选「事件」而不是「时间」；条件用百分比阈值；动作要先通知人再停线，避免误停整条产线。',
    color: C.gold,
    labelColor: C.inkText,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });

  const spark = effect({
    id: 'ext22-spark',
    name: '搭建步骤星光特效',
    x: 560,
    y: 232,
    width: 1180,
    height: 300,
    kind: 'sparkles',
    colors: [C.mint, C.gold, C.coral],
    count: 14,
    speed: 1.1,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const confetti = effect({
    id: 'ext22-confetti',
    name: '搭建成功彩带',
    x: 560,
    y: 232,
    width: 1180,
    height: 480,
    kind: 'confetti',
    colors: [C.mint, C.gold, C.coral, '#7AA7FF', '#FFFFFF'],
    count: 44,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  // 三张卡片：只有按 触发 → 条件 → 动作 的顺序点击才会推进；点错摇晃提醒并更新提示
  mfgCards.forEach((card) => {
    const shake = extShakeClip(card.button, '顺序提醒');
    const expected = card.key === 'trigger' ? '0' : card.key === 'condition' ? '1' : '2';
    const okMsg =
      card.key === 'trigger'
        ? '触发已选对！接下来选「条件」：达到什么标准才算异常。'
        : card.key === 'condition'
          ? '条件已选对！最后选「动作」：异常发生后通知谁、做什么。'
          : '搭建完成！触发 → 条件 → 动作，质检规则已经上线。';
    const wrongMsg =
      card.key === 'trigger'
        ? '顺序不对：先选「触发」——什么事件启动了这条规则？'
        : card.key === 'condition'
          ? '顺序不对：先选「触发」，再选「条件」——先确认事件已经发生。'
          : '顺序不对：动作要放在最后——先触发、再判断条件，最后才动作。';
    interact(card.button, 'click', [
      act.audio('fpq-chime-click', false),
      act.branch(
        when('fpq_mfg_step', 'eq', expected),
        [
          act.addVar('fpq_mfg_step', '1'),
          act.setVar('fpq_mfg_msg', okMsg),
          act.hide(card.button.id, 'pop'),
          act.show(`ext22-check-${card.key}`, 'pop'),
          act.show('ext22-spark', 'none'),
          act.branch(
            when('fpq_mfg_step', 'gte', '3'),
            [act.show('ext22-win', 'pop'), act.show('ext22-confetti', 'none'), act.audio('fpq-chime-success', false)],
            [],
          ),
        ],
        [act.play(card.button.id, shake.id), act.setVar('fpq_mfg_msg', wrongMsg)],
      ),
    ]);
    addPressFeedback(card.button);
    withTip(card.button, 'ext22-tip');
  });

  const resetBuild = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('fpq-chime-click', false)] : []),
    act.setVar('fpq_mfg_step', '0'),
    act.setVar('fpq_mfg_msg', '按顺序点击三张卡片：触发 → 条件 → 动作'),
    act.hide('ext22-win', 'none'),
    act.hide('ext22-spark', 'none'),
    act.hide('ext22-confetti', 'none'),
    act.hide('ext22-tipcard', 'none'),
    ...mfgCards.flatMap((card) => [act.show(card.button.id, 'none'), act.hide(`ext22-check-${card.key}`, 'none')]),
  ];
  interact(resetBtn, 'click', resetBuild(true));
  addPressFeedback(resetBtn);
  withTip(resetBtn, 'ext22-tip');
  interact(hintBtn, 'click', [act.audio('fpq-chime-click', false), act.toggle('ext22-tipcard', 'rise')]);
  addPressFeedback(hintBtn);
  withTip(hintBtn, 'ext22-tip');

  const nav = navNodes('ext22', '限时搭建 · 点计时器开始 90 秒，再按「触发 → 条件 → 动作」顺序点三张卡片；点「重新搭建」或按 R 重来。', 'ext22-tip');
  const footer = footerText('ext22-footer', '行业实战 · 制造产线质检规则限时搭建 · 90 秒为建议用时，规则内容为教学示例');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    buildTimer,
    statusCard,
    resetBtn,
    hintBtn,
    tipCard,
    leftNote,
    ...appendCardNodes,
    rulePreview,
    winBanner,
    rightNote,
    lineHotspot,
    spark,
    confetti,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  animate(buildTimer, 'riseIn', { startMode: 'delay', delay: 240 });
  animate(statusCard, 'slideInLeft', { startMode: 'delay', delay: 280, duration: 560 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 380 });
  animate(hintBtn, 'riseIn', { startMode: 'delay', delay: 420 });
  mfgCards.forEach((card, i) => animate(card.button, 'pop', { startMode: 'delay', delay: 340 + i * 70, duration: 460 }));
  animate(rulePreview, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(rightNote, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(lineHotspot, 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(leftNote, 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 660 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 680 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 700 });

  interact(p, 'pageEnter', resetBuild(false));
  interact(p, 'keyDown', resetBuild(true), { key: 'r' });
  extPageKeys(p, 'ext22-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是限时搭建挑战：产线质检发现「同一工位连续 3 件不良」，请你在 90 秒内搭好一条质检规则。先点左侧计时器 ▶ 开始倒计时，再在右侧三张卡片里按顺序点：第 1 步选「触发 · 质检异常事件」（事件发生了才开始判断）；第 2 步选「条件 · 不合格率 > 2%」（达到阈值才算异常）；第 3 步选「动作 · 通知主管停线」（通知到人再停线复核）。点对了按钮会变成绿色「已选」徽章，规则预览跟着更新；点错了卡片会摇晃，提示你该选哪一类，不会扣时间。三步全对就出现成功横幅和彩带。超时了也没关系，点「重新搭建」或按 R 可以清空重来。',
    goal: '能在 90 秒内按「触发 → 条件 → 动作」顺序完成一条质检规则的搭建，并解释每一步的作用。',
    points: [
      '正确顺序：触发（同一工位连续 3 件不良事件）→ 条件（同批次不合格率 > 2%）→ 动作（通知质检主管并暂停产线）。',
      '点对一张卡片：按钮隐藏并显示「已选」徽章、规则预览更新、放星光特效；三张全对触发成功横幅与彩带。',
      '点错卡片：卡片摇晃并更新提示（如「先选触发，再选条件」），不扣时间，可以继续尝试。',
      '「重新搭建」或按 R 会清空进度、恢复三张卡片；「看搭建提示」可展开三步口诀。',
    ],
    question: '为什么质检规则里「停线」这个动作要放在通知之后？',
    answer: '先通知到人，由人确认异常是否真实、判断停线范围，再执行停线；如果直接停线，可能是传感器误报导致整条产线白白停顿，损失更大。',
    operation:
      '点计时器 ▶ 开始 90 秒倒计时；按「触发 → 条件 → 动作」顺序点击右侧三张卡片，观察进度、规则预览与徽章变化；故意点错一张看摇晃与提示；三步完成后查看成功横幅与彩带；点「重新搭建」或按 R 重来；按 F 全屏、按 H 显示提示、点击空白收起提示；按 1 进入下一关，按 2 返回上一页。',
    transition: '制造看的是质量与节拍，下一页回到办公室：财务报销怎么按金额分级审批？',
    board: '搭建口诀：触发选事件、条件设阈值、动作通知人。',
  });
  return p;
}

// ---------------------------------------------------------------- 23 财务 · 费用报销分级审批
function buildFinPage(): Page {
  const p = extContentPage('fpq-page-fin', '财务 · 费用报销分级审批');

  const grid = gridOverlay('ext23-grid', false);
  const kick = kicker('ext23-kicker', '行业实战 · 财务与行政 FINANCE');
  const title = pageTitle('ext23-title', '财务：费用报销的分级审批自动化', 1300);
  const num = pageNum('ext23-num', '22 / 30');
  const lead = leadText('ext23-lead', '拖动金额滑块，看看报销单会自动走哪一条审批链；超过权限的金额，规则会自动升级到更高层级。', 1150);
  const tip = hintTip(
    'ext23-tip',
    '财务案例快捷键提示',
    'F 全屏 · 1 下一关 · 2 上一页 · H 提示 · 点击空白收起',
    1260,
    186,
    540,
    30,
    'right',
  );

  const submitBtn = actionBtn({
    id: 'ext23-submit',
    name: '提交审批按钮',
    label: '提交审批',
    x: 24,
    y: 458,
    width: 340,
    height: 50,
    icon: 'send',
    iconPosition: 'left',
    tone: 'mint',
    fontSize: 21,
  });
  interact(submitBtn, 'click', [
    act.audio('fpq-chime-click', false),
    act.branch(
      when('fpq_fin_amt', 'lte', '500'),
      [
        act.setVar('fpq_fin_status', '已通过 · 财务自动打款（≤500 元）'),
        act.show('ext23-badge-ok', 'pop'),
        act.hide('ext23-badge-mid', 'fade'),
        act.hide('ext23-badge-hi', 'fade'),
        act.audio('fpq-chime-success', false),
      ],
      [
        act.branch(
          when('fpq_fin_amt', 'lte', '2000'),
          [
            act.setVar('fpq_fin_status', '部门总监审批中（501–2000 元）'),
            act.show('ext23-badge-mid', 'pop'),
            act.hide('ext23-badge-ok', 'fade'),
            act.hide('ext23-badge-hi', 'fade'),
            act.audio('fpq-chime-sparkle', false),
          ],
          [
            act.setVar('fpq_fin_status', '需总经理会签（>2000 元）'),
            act.show('ext23-badge-hi', 'pop'),
            act.hide('ext23-badge-ok', 'fade'),
            act.hide('ext23-badge-mid', 'fade'),
            act.audio('fpq-chime-alert', false),
          ],
        ),
      ],
    ),
  ]);
  addPressFeedback(submitBtn);
  withTip(submitBtn, 'ext23-tip');

  const resetBtn = actionBtn({
    id: 'ext23-reset',
    name: '重置审批状态按钮',
    label: '重置状态',
    x: 392,
    y: 458,
    width: 340,
    height: 50,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 20,
  });
  interact(resetBtn, 'click', [
    act.audio('fpq-chime-click', false),
    act.setVar('fpq_fin_status', '未提交'),
    act.hide('ext23-badge-ok', 'fade'),
    act.hide('ext23-badge-mid', 'fade'),
    act.hide('ext23-badge-hi', 'fade'),
  ]);
  addPressFeedback(resetBtn);
  withTip(resetBtn, 'ext23-tip');

  const finCard = group(
    [
      shape('roundRect', {
        id: 'ext23-calc-bg',
        name: '报销计算卡片底板',
        x: 0,
        y: 0,
        width: 780,
        height: 520,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'ext23-calc-title',
        name: '报销计算标题',
        x: 24,
        y: 14,
        width: 732,
        height: 38,
        text: '报销单金额 · 拖动看审批链',
        style: { fontSize: 23, fontWeight: 800, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      slider({
        id: 'ext23-slider',
        name: '报销金额滑块',
        x: 24,
        y: 60,
        width: 732,
        height: 84,
        label: '报销金额',
        min: 100,
        max: 5000,
        step: 100,
        value: 1200,
        unit: ' 元',
        decimals: 0,
        showValue: true,
        variableName: 'fpq_fin_amt',
        syncFromVariable: true,
        trackColor: C.track,
        fillColor: C.mintDeep,
        thumbColor: C.gold,
        textColor: C.inkText,
        fontSize: 18,
      }),
      t({
        id: 'ext23-level',
        name: '审批级别（动态文本）',
        x: 24,
        y: 156,
        width: 732,
        height: 54,
        text: '{{fpq_fin_amt <= 500 ? "一级审批 · 小额快速通道" : fpq_fin_amt <= 2000 ? "二级审批 · 部门负责人把关" : "三级审批 · 高管会签"}}',
        background: { type: 'solid', color: C.mintSoft },
        radius: 14,
        padding: 4,
        style: { fontSize: 21, fontWeight: 800, color: C.mintDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext23-chain',
        name: '审批链（动态文本）',
        x: 24,
        y: 222,
        width: 732,
        height: 112,
        text: '审批链：{{fpq_fin_amt <= 500 ? "直属主管 → 财务初审 → 打款" : fpq_fin_amt <= 2000 ? "直属主管 → 部门总监 → 财务复核 → 打款" : "直属主管 → 部门总监 → 财务总监 → 总经理 → 打款"}}',
        background: { type: 'solid', color: '#F1F7F5' },
        radius: 14,
        padding: 10,
        style: { fontSize: 18, fontWeight: 600, color: C.body, align: 'left', valign: 'middle', wrap: true, lineHeight: 1.55 },
      }),
      t({
        id: 'ext23-status',
        name: '审批状态（动态文本）',
        x: 24,
        y: 340,
        width: 732,
        height: 52,
        text: '审批状态：{{fpq_fin_status}}',
        background: { type: 'solid', color: C.goldSoft },
        radius: 14,
        padding: 4,
        style: { fontSize: 19, fontWeight: 700, color: C.goldDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext23-badge-ok',
        name: '快速通道徽章（初始隐藏）',
        x: 24,
        y: 398,
        width: 732,
        height: 44,
        visible: false,
        text: '✓ 已通过：≤ 500 元小额快速通道，财务自动打款',
        background: { type: 'solid', color: C.okSoft },
        radius: 12,
        padding: 4,
        style: { fontSize: 17, fontWeight: 700, color: C.okDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext23-badge-mid',
        name: '二级审批徽章（初始隐藏）',
        x: 24,
        y: 398,
        width: 732,
        height: 44,
        visible: false,
        text: '⏳ 审批中：501–2000 元，由部门总监审批',
        background: { type: 'solid', color: C.goldSoft },
        radius: 12,
        padding: 4,
        style: { fontSize: 17, fontWeight: 700, color: C.goldDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext23-badge-hi',
        name: '三级会签徽章（初始隐藏）',
        x: 24,
        y: 398,
        width: 732,
        height: 44,
        visible: false,
        text: '⚠ 需会签：超过 2000 元，需财务总监与总经理审批',
        background: { type: 'solid', color: C.coralSoft },
        radius: 12,
        padding: 4,
        style: { fontSize: 17, fontWeight: 700, color: C.coralDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      submitBtn,
      resetBtn,
    ],
    { id: 'ext23-calc', name: '报销审批计算卡片', x: 120, y: 232, width: 780, height: 520 },
  );

  const finStepper = stepper({
    id: 'ext23-stepper',
    name: '报销单旅程步骤条',
    x: 920,
    y: 232,
    width: 880,
    height: 150,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'fpq_fin_stage',
    steps: [
      { id: 'ext23-step-1', title: '提交报销', desc: '上传发票与事由', icon: 'upload' },
      { id: 'ext23-step-2', title: '规则判定', desc: '按金额匹配审批链', icon: 'zap' },
      { id: 'ext23-step-3', title: '分级审批', desc: '对应层级签字通过', icon: 'check' },
      { id: 'ext23-step-4', title: '打款归档', desc: '打款并归档留痕', icon: 'briefcase' },
    ],
    style: {
      accent: C.mintDeep,
      doneColor: C.ok,
      lineColor: '#BFD0CC',
      titleColor: C.inkText,
      descColor: C.body,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 18,
      descSize: 13,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const finTable = table({
    id: 'ext23-table',
    name: '报销分级审批矩阵表',
    x: 920,
    y: 400,
    width: 880,
    height: 268,
    columns: ['金额区间', '审批链', '目标时效'],
    rows: [
      ['≤ 500 元', '直属主管 → 财务初审 → 打款', '1 个工作日'],
      ['501–2000 元', '直属主管 → 部门总监 → 财务复核 → 打款', '3 个工作日'],
      ['> 2000 元', '直属主管 → 部门总监 → 财务总监 → 总经理 → 打款', '5 个工作日'],
    ],
    columnWeights: [1.1, 3.2, 1.1],
    style: {
      headerBg: C.ink,
      headerColor: C.cream,
      rowBg: C.card,
      altRowBg: '#F1F7F5',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: C.inkText,
      fontSize: 15,
      headerFontSize: 17,
      paddingX: 14,
      rowHeight: 60,
      headerHeight: 46,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const redlineCard = extCard({
    id: 'ext23-redline',
    x: 920,
    y: 684,
    width: 880,
    height: 168,
    title: '财务自动化三条红线',
    body: '金额阈值可审计 · 审批留痕不可删改 · 敏感信息脱敏处理',
    icon: 'shield',
    accent: C.coralDeep,
    tint: C.coralSoft,
    titleSize: 21,
    bodySize: 17,
  });

  const invoiceHotspot = hotspot({
    id: 'ext23-hotspot',
    name: '热点 · 发票查验',
    x: 1732,
    y: 700,
    width: 44,
    height: 44,
    label: '发票查验',
    tip: '发票查验：上传发票后自动查重与验真，异常发票自动挂起并提醒财务复核，避免重复报销。',
    color: C.coral,
    labelColor: C.inkText,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext23', '财务案例 · 拖动金额滑块看审批链变化，点「提交审批」看自动分流，再点步骤条看报销单旅程。', 'ext23-tip');
  const footer = footerText('ext23-footer', '行业实战 · 财务费用报销分级审批 · 金额区间与时效为教学示例，请以公司财务制度为准');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    finCard,
    finStepper,
    finTable,
    redlineCard,
    invoiceHotspot,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  animate(finCard, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 560 });
  animate(finStepper, 'riseIn', { startMode: 'delay', delay: 300 });
  animate(finTable, 'riseIn', { startMode: 'delay', delay: 380 });
  animate(redlineCard, 'riseIn', { startMode: 'delay', delay: 460 });
  animate(invoiceHotspot, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(submitBtn, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 600 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 640 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 660 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 680 });

  interact(p, 'pageEnter', [
    act.setVar('fpq_fin_amt', '1200'),
    act.setVar('fpq_fin_status', '未提交'),
    act.hide('ext23-badge-ok', 'none'),
    act.hide('ext23-badge-mid', 'none'),
    act.hide('ext23-badge-hi', 'none'),
  ]);
  extPageKeys(p, 'ext23-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页看财务费用报销。先拖动左侧「报销金额」滑块：500 元以内走一级审批——直属主管、财务初审、打款；501 到 2000 元走二级审批——加部门总监与财务复核；超过 2000 元走三级审批——还要财务总监与总经理会签。审批级别与审批链两条动态文本会跟着金额实时变化。然后点「提交审批」：金额 ≤500 元会显示「已通过 · 财务自动打款」，501–2000 元显示「部门总监审批中」，超过 2000 元显示「需总经理会签」，并响不同的提示音。点「重置状态」可以回到未提交。右上是报销单旅程四步：提交报销 → 规则判定 → 分级审批 → 打款归档；下面表格是审批矩阵；右下提示财务自动化的三条红线：金额阈值可审计、审批留痕不可删改、敏感信息脱敏。',
    goal: '能根据金额说出对应的审批链，并理解分级审批规则在财务场景中的三条合规红线。',
    points: [
      '三档分级：≤500 元一级（主管 → 财务初审 → 打款）；501–2000 元二级（加部门总监 → 财务复核）；>2000 元三级（加财务总监 → 总经理会签）。',
      '拖动滑块时，审批级别与审批链两条动态文本实时变化；「提交审批」用条件分支给出三种不同状态徽章与提示音。',
      '「重置状态」清空徽章并回到未提交；步骤条可点击查看报销单旅程四步。',
      '财务自动化三条红线：金额阈值可审计、审批留痕不可删改、敏感信息脱敏处理。',
    ],
    question: '为什么报销金额的阈值不能写死在规则里，而要能从后台配置？',
    answer: '公司的报销制度会调整（比如预算收紧或放开），阈值应该由财务在后台配置并留下变更记录；写死在规则里每次调整都要改规则、无法审计，还容易改错。',
    operation:
      '拖动报销金额滑块分别在 500 元以内、1000 元、3000 元附近停下，观察审批级别与审批链；点「提交审批」看状态与徽章变化，点「重置状态」清空；点击步骤条查看报销单四步；点击「发票查验」热点；按 F 全屏、按 H 显示提示、点击空白收起提示；按 1 进入下一章，按 2 返回上一页。',
    transition: '四个行业案例看完了，最后一章：把 FlowPilot 用成团队习惯的高手进阶。',
    board: '财务口诀：金额定层级，审批留痕迹，敏感必脱敏。',
  });
  return p;
}

// ---------------------------------------------------------------- 24 章节 07 · 高手进阶
function buildCh7Page(): Page {
  const p = extChapterPage('fpq-page-ch7', '第 7 章 · 高手进阶');

  const grid = gridOverlay('ext24-grid', true);
  const kick = t({
    id: 'ext24-kicker',
    name: '章节眉标',
    x: 120,
    y: 70,
    width: 900,
    height: 34,
    text: 'CHAPTER 07 / 08 · 高手进阶',
    style: {
      fontFamily: C.mono,
      fontSize: 22,
      fontWeight: 600,
      color: C.mint,
      letterSpacing: 2,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
  const num = pageNum('ext24-num', '23 / 30', true);
  const bigNum = t({
    id: 'ext24-big',
    name: '章节序号 07',
    x: 1300,
    y: 100,
    width: 500,
    height: 200,
    text: '07',
    opacity: 0.22,
    style: {
      fontFamily: C.mono,
      fontSize: 170,
      fontWeight: 800,
      color: C.mint,
      align: 'right',
      lineHeight: 1,
      valign: 'middle',
      wrap: false,
      letterSpacing: -6,
    },
  });
  const title = t({
    id: 'ext24-title',
    name: '章节标题',
    x: 118,
    y: 128,
    width: 800,
    height: 110,
    text: '高手进阶',
    style: { fontSize: 88, fontWeight: 800, color: C.cream, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const subtitle = t({
    id: 'ext24-subtitle',
    name: '章节副标题',
    x: 122,
    y: 254,
    width: 900,
    height: 44,
    text: '把 FlowPilot 用成团队习惯',
    style: { fontSize: 30, fontWeight: 700, color: C.gold, lineHeight: 1.3, valign: 'middle', wrap: false },
  });
  const desc = t({
    id: 'ext24-desc',
    name: '章节导语',
    x: 122,
    y: 310,
    width: 760,
    height: 96,
    text: '会搭规则只是开始：把模板变成自己的、把排错变成习惯、把集成与安全做扎实，自动化才能长期跑下去。',
    style: { fontSize: 20, fontWeight: 400, color: '#C9E6E1', lineHeight: 1.6, wrap: true },
  });

  const topicDefs = [
    { no: '01', title: '模板 DIY', sub: '三步定制团队专属流程 · 第 24 页', icon: 'layers' },
    { no: '02', title: '排错挑战', sub: '读懂运行日志，找出规则不触发的原因 · 第 25 页', icon: 'search' },
    { no: '03', title: '集成地图', sub: '连上 IM、研发、数据与文档工具 · 第 26 页', icon: 'cloud' },
    { no: '04', title: '安全合规 & 复盘投票', sub: '红线清单、规则拼装与 30 天计划 · 第 27–29 页', icon: 'shield' },
  ];
  const topicRows = topicDefs.map((topic, i) =>
    group(
      [
        shape('roundRect', {
          id: `ext24-topic-${i + 1}-bg`,
          name: `${topic.title}条目底板`,
          x: 0,
          y: 0,
          width: 760,
          height: 96,
          radius: 18,
          fill: { type: 'solid', color: C.ink3 },
          stroke: { color: C.line, width: 2 },
        }),
        t({
          id: `ext24-topic-${i + 1}-no`,
          name: '条目标号',
          x: 22,
          y: 24,
          width: 60,
          height: 48,
          text: topic.no,
          style: {
            fontFamily: C.mono,
            fontSize: 30,
            fontWeight: 800,
            color: C.mint,
            valign: 'middle',
            wrap: false,
            lineHeight: 1.2,
          },
        }),
        icon({
          id: `ext24-topic-${i + 1}-icon`,
          name: '条目标标',
          x: 88,
          y: 26,
          width: 44,
          height: 44,
          icon: topic.icon,
          color: C.gold,
          strokeWidth: 2,
        }),
        t({
          id: `ext24-topic-${i + 1}-title`,
          name: '条目标题',
          x: 148,
          y: 12,
          width: 590,
          height: 40,
          text: topic.title,
          style: { fontSize: 24, fontWeight: 800, color: C.cream, valign: 'middle', wrap: false, lineHeight: 1.25 },
        }),
        t({
          id: `ext24-topic-${i + 1}-sub`,
          name: '条目说明',
          x: 148,
          y: 50,
          width: 590,
          height: 32,
          text: topic.sub,
          style: { fontSize: 16, fontWeight: 500, color: '#A9CFC9', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ],
      { id: `ext24-topic-${i + 1}`, name: `${topic.title}进阶条目`, x: 120, y: 446 + i * 110, width: 760, height: 96 },
    ),
  );

  const questionCard = group(
    [
      shape('roundRect', {
        id: 'ext24-quiz-bg',
        name: '进阶三问卡片底板',
        x: 0,
        y: 0,
        width: 760,
        height: 290,
        radius: 22,
        fill: { type: 'solid', color: C.ink3 },
        stroke: { color: C.line, width: 2 },
        shadow: darkShadow,
      }),
      t({
        id: 'ext24-quiz-title',
        name: '进阶三问标题',
        x: 26,
        y: 16,
        width: 700,
        height: 40,
        text: '进入本章前，先想三个问题',
        style: { fontSize: 24, fontWeight: 800, color: C.cream, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'ext24-quiz-q1',
        name: '问题一',
        x: 26,
        y: 72,
        width: 708,
        height: 56,
        text: '① 现有模板能不能改成我们团队自己的字段与流程？',
        style: { fontSize: 20, fontWeight: 600, color: C.mint, lineHeight: 1.4, wrap: true, valign: 'middle' },
      }),
      t({
        id: 'ext24-quiz-q2',
        name: '问题二',
        x: 26,
        y: 136,
        width: 708,
        height: 56,
        text: '② 规则没有触发，怎么从日志里定位卡在哪一段？',
        style: { fontSize: 20, fontWeight: 600, color: C.mint, lineHeight: 1.4, wrap: true, valign: 'middle' },
      }),
      t({
        id: 'ext24-quiz-q3',
        name: '问题三',
        x: 26,
        y: 200,
        width: 708,
        height: 56,
        text: '③ 把 FlowPilot 连上其他工具前，要先确认什么？',
        style: { fontSize: 20, fontWeight: 600, color: C.mint, lineHeight: 1.4, wrap: true, valign: 'middle' },
      }),
    ],
    { id: 'ext24-quiz', name: '进阶三问卡片', x: 960, y: 446, width: 760, height: 290 },
  );

  const startBtn = actionBtn({
    id: 'ext24-start',
    name: '进入高手进阶按钮',
    label: '进入高手进阶 →',
    x: 960,
    y: 768,
    width: 420,
    height: 64,
    icon: 'play',
    iconPosition: 'left',
    tone: 'mint',
    fontSize: 24,
  });
  interact(startBtn, 'click', [act.audio('fpq-chime-click', false), act.goto('fpq-page-template')]);
  addPressFeedback(startBtn);
  withTip(startBtn, 'ext24-tip');

  const routeHotspot = hotspot({
    id: 'ext24-hotspot',
    name: '热点 · 进阶路线',
    x: 1712,
    y: 776,
    width: 48,
    height: 48,
    label: '进阶路线',
    tip: '进阶路线：先把模板改成团队自己的（24 页），再练排错（25 页），然后看集成地图（26 页），再过一遍安全合规（27 页）、拼装一条规则（28 页）并投一票（29 页），第 30 页做结课挑战。',
    color: C.gold,
    labelColor: C.cream,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 330,
  });
  const tip = hintTip(
    'ext24-tip',
    '高手进阶快捷键提示',
    'F 全屏 · 1 下一关 · 2 上一页 · H 提示 · 点击空白收起',
    1100,
    186,
    700,
    30,
    'right',
    true,
  );
  const nav = navNodes('ext24', '高手进阶 · 点「进入高手进阶 →」从模板 DIY 开始；也可以按 1 直接进入下一页。', 'ext24-tip');
  const footer = footerText('ext24-footer', '第 7 章 · 高手进阶 · 模板 DIY、排错、集成与安全合规 · 本章为团队效率与协作方法', true);

  add(
    p,
    grid,
    kick,
    num,
    bigNum,
    title,
    subtitle,
    desc,
    ...topicRows,
    questionCard,
    startBtn,
    routeHotspot,
    tip,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(num, 'fadeIn');
  animate(bigNum, 'zoomIn', { duration: 620 });
  animate(title, 'riseIn');
  animate(subtitle, 'fadeIn');
  animate(desc, 'fadeIn');
  animate(bigNum, 'float', { startMode: 'delay', delay: 760 });
  topicRows.forEach((row, i) => animate(row, 'slideInLeft', { startMode: 'delay', delay: 280 + i * 70, duration: 520 }));
  animate(questionCard, 'slideInRight', { startMode: 'delay', delay: 360, duration: 560 });
  animate(startBtn, 'zoomIn', { startMode: 'delay', delay: 800 });
  animate(routeHotspot, 'fadeIn', { startMode: 'delay', delay: 820 });
  animate(tip, 'fadeIn', { startMode: 'delay', delay: 840 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 880 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900 });

  extPageKeys(p, 'ext24-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '进入最后一章「高手进阶」。前面你学会了五步上手、玩法闯关，也看了四个行业案例；这一章讲怎么把 FlowPilot 用成团队习惯。左边四件事：01 模板 DIY——把现成模板改成团队自己的字段与流程；02 排错挑战——规则没触发时，怎么从运行日志里定位卡在触发、条件还是动作；03 集成地图——把 IM、研发、数据与文档工具连起来；04 安全合规与复盘投票——上线前的红线清单，以及你最想先自动化的流程投票。右边三个问题可以先想一想，学到后面自然会答。点「进入高手进阶 →」或者按 1 进入第 24 页。',
    goal: '了解高手进阶的四个主题，带着「怎么把模板变成团队自己的」「怎么排错」「集成前确认什么」三个问题进入本章。',
    points: [
      '本章四件事：模板 DIY（24 页）、排错挑战（25 页）、集成地图（26 页）、安全合规与复盘投票（27–29 页，含第 28 页规则拼装演练）。',
      '模板 DIY 三步：选模板 → 改字段 → 设规则并试运行；18 分钟就能上线一个专属流程。',
      '排错核心看运行日志的三段：触发是否 fired、条件是否 matched、动作是否为空。',
      '集成前确认三件事：地址与令牌、触发时机、失败重试；安全合规守住四条红线。',
    ],
    question: '在「模板 DIY、排错、集成、安全」四件事里，你团队现在最缺的是哪一件？',
    answer: '开放回答。常见情况：新团队先用模板 DIY 快速上线；跑了一段时间后规则多了，排错与日志最缺；要连外部工具时先看集成与安全；建议按团队现状排优先级。',
    operation:
      '浏览左侧 4 个进阶条目与右侧「进阶三问」；点「进入高手进阶 →」进入第 24 页，或按 1 进入下一页；点击右下「进阶路线」热点；按 F 全屏、按 H 显示提示、点击空白收起提示；按 2 返回上一页。',
    transition: '先从最实用的一步开始：三步把通用模板改成团队专属流程。',
    board: '进阶口诀：改模板、会排错、连工具、守红线。',
  });
  return p;
}

// ---------------------------------------------------------------- 25 模板 DIY · 三步定制专属流程
function buildTemplatePage(): Page {
  const p = extContentPage('fpq-page-template', '模板 DIY · 三步定制专属流程');

  const grid = gridOverlay('ext25-grid', false);
  const kick = kicker('ext25-kicker', '高手进阶 · TEMPLATE DIY');
  const title = pageTitle('ext25-title', '模板 DIY：三步做出团队专属流程', 1300);
  const num = pageNum('ext25-num', '24 / 30');
  const lead = leadText('ext25-lead', '别从零开始：选模板、改字段、设规则，三步把通用模板变成贴合自己团队的项目，18 分钟就能上线。', 1150);
  const tip = hintTip(
    'ext25-tip',
    '模板 DIY 快捷键提示',
    'F 全屏 · 1 下一关 · 2 上一页 · H 提示 · 点击空白收起',
    1260,
    186,
    540,
    30,
    'right',
  );

  const diyTabs = tabs({
    id: 'ext25-tabs',
    name: '模板 DIY 三步标签页',
    x: 120,
    y: 232,
    width: 900,
    height: 420,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'ext25-tab-pick',
        label: '选模板',
        title: '第 1 步 · 选择最接近的模板',
        body: '从模板市场挑一个最接近的流程（如「季度上线」「内容排期」）；\n复制到自己的项目空间，先不改任何字段，直接试运行一遍；\n看一遍默认任务结构与三条示例规则，知道它怎么跑。',
        icon: 'layers',
      },
      {
        id: 'ext25-tab-field',
        label: '改字段',
        title: '第 2 步 · 改字段，对齐团队习惯',
        body: '把状态列改成团队常用叫法（待办 / 进行中 / 待验收 / 已完成）；\n修改负责人、优先级、截止日期等字段选项；\n保留 1–2 个示例任务，方便新成员对照着用。',
        icon: 'settings',
      },
      {
        id: 'ext25-tab-rule',
        label: '设规则',
        title: '第 3 步 · 按需设规则并试运行',
        body: '先只开 1–2 条最关键规则（如超时升级、周报汇总）；\n用试运行核对日志：触发、条件、动作是否符合预期；\n稳定运行一周后再加新规则，避免一次改太多。',
        icon: 'zap',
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
      fontSize: 17,
      titleSize: 22,
      tabSize: 17,
    },
    shadow: cardShadow,
  });

  const tplBlank = fillBlank({
    id: 'ext25-blank',
    name: '模板 DIY 三步填空',
    x: 1040,
    y: 232,
    width: 760,
    height: 400,
    prefix: 'DIY 填空',
    question: '补全三步 DIY：先选一个现成______，再修改任务______，最后配置自动化______。',
    blanks: [
      { id: 'ext25-blank-1', label: '① 第一步选什么？', placeholder: '填两个字', answers: ['模板', '流程模板'], width: 160 },
      { id: 'ext25-blank-2', label: '② 第二步改什么？', placeholder: '填两个字', answers: ['字段', '任务字段'], width: 160 },
      { id: 'ext25-blank-3', label: '③ 第三步配什么？', placeholder: '填两个字', answers: ['规则', '自动化规则'], width: 160 },
    ],
    explanation: '先选模板打底，再改字段对齐团队，最后配置规则并试运行，三步走完就能上线专属流程。',
    correctText: '三步 DIY 补全了！可以开始改自己的模板了。',
    wrongText: '还有空没填对：想想先选什么、再改什么、最后配什么。',
    variableName: 'fpq_tpl_blank',
    style: extBlankStyle,
    shadow: cardShadow,
  });

  const diyCard = extCard({
    id: 'ext25-diy',
    x: 1040,
    y: 650,
    width: 760,
    height: 200,
    title: 'DIY 口诀',
    body: '模板打底 → 字段对齐 → 规则收口。\n先复制、再小改、最后试运行；每加一条规则都写清「触发 → 条件 → 动作」。',
    icon: 'lightbulb',
    accent: C.goldDeep,
    tint: C.goldSoft,
    titleSize: 22,
    bodySize: 17,
  });

  const whenHotspot = hotspot({
    id: 'ext25-hotspot',
    name: '热点 · 何时自建模板',
    x: 1738,
    y: 858,
    width: 44,
    height: 44,
    label: '何时自建模板',
    tip: '当团队有 3 个以上相似项目、且字段与流程长期稳定时，再把 DIY 的结果保存成团队模板，供其他项目一键复制。',
    color: C.coral,
    labelColor: C.inkText,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  const diySteps = [
    { big: '2 分钟', label: '选模板 · 复制一个最接近的流程', accent: C.mintDeep, tint: C.mintSoft },
    { big: '5 分钟', label: '改字段 · 对齐团队叫法', accent: C.goldDeep, tint: C.goldSoft },
    { big: '10 分钟', label: '设规则 · 1–2 条关键规则 + 试运行', accent: C.coralDeep, tint: C.coralSoft },
  ];
  const diyStepCards = diySteps.map((step, i) =>
    group(
      [
        shape('roundRect', {
          id: `ext25-time-${i + 1}-bg`,
          name: `${step.big}用时卡片底板`,
          x: 0,
          y: 0,
          width: 280,
          height: 150,
          radius: 20,
          fill: { type: 'solid', color: C.card },
          stroke: { color: C.rule, width: 2 },
          shadow: cardShadow,
        }),
        t({
          id: `ext25-time-${i + 1}-big`,
          name: '用时数字',
          x: 18,
          y: 14,
          width: 244,
          height: 56,
          text: step.big,
          style: { fontSize: 34, fontWeight: 800, color: step.accent, valign: 'middle', wrap: false, lineHeight: 1.2 },
        }),
        t({
          id: `ext25-time-${i + 1}-label`,
          name: '用时说明',
          x: 18,
          y: 78,
          width: 244,
          height: 58,
          text: step.label,
          style: { fontSize: 15, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true },
        }),
      ],
      { id: `ext25-time-${i + 1}`, name: `${step.big}卡片`, x: 120 + i * 300, y: 672, width: 280, height: 150 },
    ),
  );

  const totalNote = t({
    id: 'ext25-totalnote',
    name: '三步合计说明',
    x: 120,
    y: 838,
    width: 900,
    height: 40,
    text: '三步合计约 18 分钟：2 分钟选模板 + 5 分钟改字段 + 10 分钟设规则（示例用时）。',
    style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const nav = navNodes('ext25', '模板 DIY · 切换 3 个标签页看三步做法，完成右侧填空，再看下方用时卡片。', 'ext25-tip');
  const footer = footerText('ext25-footer', '高手进阶 · 模板 DIY 三步定制专属流程 · 用时与示例流程为教学说明');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    diyTabs,
    tplBlank,
    diyCard,
    whenHotspot,
    ...diyStepCards,
    totalNote,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  animate(diyTabs, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 560 });
  animate(tplBlank, 'slideInRight', { startMode: 'delay', delay: 300, duration: 560 });
  animate(diyCard, 'riseIn', { startMode: 'delay', delay: 420 });
  animate(whenHotspot, 'fadeIn', { startMode: 'delay', delay: 500 });
  diyStepCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 360 + i * 70 }));
  animate(totalNote, 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 640 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 660 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 680 });

  extPageKeys(p, 'ext25-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页讲「模板 DIY」：不用从零搭，三步把现成模板变成团队专属流程。第 1 步「选模板」：从模板市场挑一个最接近的流程，复制到自己的项目空间，先别改任何东西，直接试运行看一遍默认结构与规则；第 2 步「改字段」：把状态列改成团队常用叫法，调整负责人、优先级、截止日期等字段选项，保留 1–2 个示例任务方便新成员对照；第 3 步「设规则」：先只开 1–2 条最关键规则，用试运行核对日志里的触发、条件、动作，稳定运行一周后再加新规则。请学员切换 3 个标签页，并完成右侧填空：模板、字段、规则；最后看点下面的用时卡：2 分钟选模板、5 分钟改字段、10 分钟设规则，合计约 18 分钟。',
    goal: '能说出模板 DIY 三步「选模板 → 改字段 → 设规则」的具体做法，并完成三步填空。',
    points: [
      '第 1 步选模板：挑最接近的流程，复制后先试运行，读懂默认任务结构与示例规则。',
      '第 2 步改字段：状态列与字段选项改成团队常用叫法，保留 1–2 个示例任务。',
      '第 3 步设规则：先开 1–2 条最关键规则，用试运行核对日志，稳定后再扩展。',
      '用时参考：2 分钟 + 5 分钟 + 10 分钟 ≈ 18 分钟；当团队有 3 个以上相似项目时再考虑保存成团队模板。',
    ],
    question: '为什么第 1 步建议「先别改任何字段，直接试运行一遍」？',
    answer: '先看默认模板怎么跑，才知道每个字段和规则的作用；一上来就大改，容易把原本能跑通的规则改坏，也分不清是模板问题还是自己的修改问题。',
    operation:
      '切换 3 个 DIY 标签页查看三步做法；完成右侧「DIY 填空」三道空；点击右下「何时自建模板」热点；观察下方三张用时卡片；按 F 全屏、按 H 显示提示、点击空白收起提示；按 1 进入下一关，按 2 返回上一页。',
    transition: '模板改好了，规则却不触发怎么办？下一关练排错：读懂运行日志。',
    board: 'DIY 口诀：模板打底、字段对齐、规则收口。',
  });
  return p;
}

// ---------------------------------------------------------------- 26 排错挑战 · 规则为什么不触发
function buildDebugPage(): Page {
  const p = extContentPage('fpq-page-debug', '排错挑战 · 规则为什么不触发');

  const grid = gridOverlay('ext26-grid', false);
  const kick = kicker('ext26-kicker', '高手进阶 · DEBUG CHALLENGE');
  const title = pageTitle('ext26-title', '排错挑战：规则为什么不触发？', 1250);
  const num = pageNum('ext26-num', '25 / 30');
  const lead = leadText('ext26-lead', '一条 P0 超时升级规则「没动静」。别急着重写，先读运行日志：触发、条件、动作三段逐段核对。', 1150);
  const tip = hintTip(
    'ext26-tip',
    '排错挑战快捷键提示',
    'F 全屏 · 1 下一关 · 2 上一页 · H 提示 · 点击空白收起',
    1260,
    186,
    540,
    30,
    'right',
  );

  const debugLog = codeBlock({
    id: 'ext26-log',
    name: 'P0 超时升级规则运行日志',
    x: 120,
    y: 232,
    width: 760,
    height: 380,
    language: 'json',
    filename: '运行日志.json',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [4, 6, 7, 8, 9],
    code: [
      '{',
      '  "rule": "P0 超时升级",',
      '  "runAt": "2026-07-14 10:00",',
      '  "trigger": { "fired": true, "event": "每小时检查", "task": "T-1024" },',
      '  "condition": {',
      '    "priority": "P0",',
      '    "idleHours": 2,',
      '    "threshold": 4,',
      '    "matched": false',
      '  },',
      '  "actions": [],',
      '  "durationMs": 12',
      '}',
    ].join('\n'),
    style: {
      background: C.ink,
      headerBg: '#15373F',
      headerColor: C.mint,
      textColor: '#E2F1EE',
      lineNumberColor: '#5F8B86',
      accent: C.gold,
      fontSize: 16,
      lineHeight: 1.55,
      radius: 18,
      padding: 16,
    },
    shadow: cardShadow,
  });

  const stepDefs = [
    { key: 'trigger', label: '① 看触发', text: '触发段：fired = true —— 规则确实被每小时检查触发了，问题不在触发。' },
    {
      key: 'condition',
      label: '② 看条件',
      text: '条件段：idleHours = 2 小于 threshold = 4，matched = false —— 任务只空闲 2 小时，没到 4 小时阈值，条件未命中。',
    },
    { key: 'action', label: '③ 看动作', text: '动作段：actions 为空是因为前面条件没通过；规则本身配置的动作是「通知负责人 + 创建子任务」。' },
  ];
  const stepButtons: ButtonNode[] = [];
  const stepTexts: TextNode[] = [];
  stepDefs.forEach((step) => {
    const button = actionBtn({
      id: `ext26-step-${step.key}`,
      name: `排查按钮 · ${step.label}`,
      label: step.label,
      x: 24 + stepButtons.length * 244,
      y: 56,
      width: 224,
      height: 52,
      icon: 'search',
      iconPosition: 'left',
      tone: 'ghost',
      fontSize: 18,
    });
    const text = t({
      id: `ext26-step-text-${step.key}`,
      name: `排查说明 · ${step.key}`,
      x: 24,
      y: 124,
      width: 712,
      height: 100,
      visible: false,
      text: step.text,
      background: { type: 'solid', color: C.mintSoft },
      radius: 14,
      padding: 12,
      style: { fontSize: 17, fontWeight: 600, color: C.mintDeep, lineHeight: 1.55, wrap: true, valign: 'middle' },
    });
    stepButtons.push(button);
    stepTexts.push(text);
  });
  stepButtons.forEach((button, i) => {
    interact(button, 'click', [
      act.audio('fpq-chime-click', false),
      ...stepTexts.map((text, j) => (i === j ? act.show(text.id, 'rise') : act.hide(text.id, 'fade'))),
    ]);
    addPressFeedback(button);
    withTip(button, 'ext26-tip');
  });

  const stepsCard = group(
    [
      shape('roundRect', {
        id: 'ext26-steps-bg',
        name: '排查三步卡片底板',
        x: 0,
        y: 0,
        width: 760,
        height: 240,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'ext26-steps-title',
        name: '排查三步标题',
        x: 24,
        y: 12,
        width: 712,
        height: 34,
        text: '排查三步 · 点按钮逐段核对日志',
        style: { fontSize: 21, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      ...stepButtons,
      ...stepTexts,
    ],
    { id: 'ext26-steps', name: '排查三步卡片', x: 120, y: 632, width: 760, height: 240 },
  );

  const debugQuiz = quiz({
    id: 'ext26-quiz',
    name: '规则不触发排错选择题',
    x: 920,
    y: 232,
    width: 880,
    height: 460,
    prefix: '排错小测',
    question: '日志显示 trigger.fired = true、condition.matched = false。最可能的原因是？',
    options: [
      { id: 'ext26-quiz-a', text: '触发器没有配置，规则根本没启动', correct: false },
      { id: 'ext26-quiz-b', text: '任务空闲 2 小时，没达到 4 小时阈值', correct: true },
      { id: 'ext26-quiz-c', text: '动作列表为空，所以没有通知', correct: false },
      { id: 'ext26-quiz-d', text: '运行日志功能被关闭了', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    explanation: 'trigger.fired = true 说明触发正常；condition.idleHours = 2 小于 threshold = 4，条件未命中，所以 actions 为空。不是动作缺失，也不是触发器故障。',
    correctText: '答对了！先看触发是否 fired，再看条件是否 matched。',
    wrongText: '再看日志：fired = true 说明触发没问题，问题出在 condition 里的数字。',
    variableName: 'fpq_debug_quiz',
    style: extQuizStyle,
    shadow: cardShadow,
  });

  const debugCard = extCard({
    id: 'ext26-mnemonic',
    x: 920,
    y: 716,
    width: 880,
    height: 170,
    title: '排错口诀',
    body: '先看触发 fired，再看条件 matched，最后看动作 actions —— 三段逐段核对，别一上来就重写规则。',
    icon: 'search',
    accent: C.mintDeep,
    tint: C.mintSoft,
    titleSize: 21,
    bodySize: 16,
  });

  const trapHotspot = hotspot({
    id: 'ext26-hotspot',
    name: '热点 · 日志小贴士',
    x: 1732,
    y: 724,
    width: 44,
    height: 44,
    label: '日志小贴士',
    tip: '日志字段小贴士：fired 表示触发了没有，matched 表示条件命中没有；actions 为空通常是条件没通过，而不是动作配置丢失。',
    color: C.coral,
    labelColor: C.inkText,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });

  const nav = navNodes('ext26', '排错挑战 · 先读日志，再点「排查三步」逐段核对，最后完成右侧小测。', 'ext26-tip');
  const footer = footerText('ext26-footer', '高手进阶 · 排错挑战 · 运行日志为教学示例，真实字段名以运行环境为准');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    debugLog,
    stepsCard,
    debugQuiz,
    debugCard,
    trapHotspot,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  animate(debugLog, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 560 });
  animate(stepsCard, 'riseIn', { startMode: 'delay', delay: 320 });
  animate(debugQuiz, 'slideInRight', { startMode: 'delay', delay: 280, duration: 560 });
  animate(debugCard, 'riseIn', { startMode: 'delay', delay: 440 });
  animate(trapHotspot, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(stepButtons[0], 'riseIn', { startMode: 'delay', delay: 480 });
  animate(stepButtons[1], 'riseIn', { startMode: 'delay', delay: 520 });
  animate(stepButtons[2], 'riseIn', { startMode: 'delay', delay: 560 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 640 });

  extPageKeys(p, 'ext26-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页练排错：一条 P0 超时升级规则「没动静」，日志里写着「条件未命中」。先别急着重写，按顺序读日志：trigger.fired = true，说明规则确实被每小时检查触发了，问题不在触发；condition 里 priority 是 P0，但 idleHours = 2、threshold = 4、matched = false——任务只空闲 2 小时，没到 4 小时阈值，条件没通过，所以 actions 是空的。这不是动作配置丢失，也不是触发器故障。请学员点左侧三个按钮「看触发 / 看条件 / 看动作」，逐段核对；然后完成右侧小测：最可能的原因是「任务空闲 2 小时，没达到 4 小时阈值」。记住排错口诀：先 fired、再 matched、最后 actions。',
    goal: '能读懂运行日志的触发、条件、动作三段，并准确定位规则不触发的原因。',
    points: [
      '日志三段：trigger（fired 是否触发）、condition（字段是否达到阈值、matched 是否命中）、actions（命中后执行了什么）。',
      '本题原因：idleHours = 2 < threshold = 4，条件未命中 → actions 为空，并非触发器故障或动作丢失。',
      '三个排查按钮可逐段查看解释；右侧小测的正确答案是「任务空闲 2 小时，没达到 4 小时阈值」。',
      '排错顺序：先确认 fired，再看 matched，最后看 actions，避免一上来就重写规则。',
    ],
    question: '如果日志里 fired = false，你会先检查什么？',
    answer: '先检查触发器：事件是否真的发生（如任务确实更新过）、定时检查是否被停用、规则是否处于启用状态；fired = false 时不用去看条件和动作。',
    operation:
      '阅读左侧 JSON 日志的高亮行；依次点击「① 看触发」「② 看条件」「③ 看动作」查看逐段解释；完成右侧排错小测；点击「日志小贴士」热点；按 F 全屏、按 H 显示提示、点击空白收起提示；按 1 进入下一关，按 2 返回上一页。',
    transition: '规则排错会了，下一页把视野放大：看看怎么让 FlowPilot 连上你的其他工具。',
    board: '排错口诀：先 fired、再 matched、后 actions。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 集成地图 · 让 FlowPilot 连上你的工具
function buildIntegratePage(): Page {
  const p = extContentPage('fpq-page-integrate', '高手进阶 · 集成地图');

  const grid = gridOverlay('ext27-grid', false);
  const kick = kicker('ext27-kicker', '高手进阶 · INTEGRATION MAP');
  const title = pageTitle('ext27-title', '集成地图：让 FlowPilot 连上你的工具', 1300);
  const num = pageNum('ext27-num', '26 / 30');
  const lead = leadText('ext27-lead', 'FlowPilot 不替代你的工具，而是把它们连起来：点击热点看四类常见集成，点「测试连接」体验一次模拟联调。', 1150);
  const tip = hintTip(
    'ext27-tip',
    '集成地图快捷键提示',
    'F 全屏 · 1 下一关 · 2 上一页 · H 提示 · 点击空白收起',
    1260,
    186,
    540,
    30,
    'right',
  );

  const satDefs = [
    {
      id: 'ext27-sat-im',
      x: 40,
      y: 40,
      title: '即时消息 IM',
      sub: '群机器人 · 审批卡片',
      icon: 'message',
      accent: C.mint,
      tip: '即时消息：把规则通知发到对应群聊或频道；审批卡片可以直接在群里点「通过 / 驳回」，结果自动回写任务卡。',
    },
    {
      id: 'ext27-sat-dev',
      x: 670,
      y: 40,
      title: '代码与研发',
      sub: '代码托管 · CI 通知',
      icon: 'monitor',
      accent: C.gold,
      tip: '代码与研发：PR 合并或流水线失败时自动创建任务；提测通过后自动把看板卡片推进到「待验收」。',
    },
    {
      id: 'ext27-sat-data',
      x: 40,
      y: 400,
      title: '数据与报表',
      sub: '表格 · 数据仓库',
      icon: 'chartBar',
      accent: C.goldLight,
      tip: '数据与报表：定时把看板指标写入数据仓库或在线表格，周报模板自动填数并推送给订阅人。',
    },
    {
      id: 'ext27-sat-doc',
      x: 670,
      y: 400,
      title: '文档与存储',
      sub: '云文档 · 网盘',
      icon: 'folder',
      accent: C.mintLight,
      tip: '文档与存储：任务完成后自动把交付物归档到指定文件夹，按项目 / 日期建子目录，并回写链接到任务卡。',
    },
  ];
  const satellites = satDefs.map((sat) =>
    group(
      [
        shape('roundRect', {
          id: `${sat.id}-bg`,
          name: `${sat.title}集成卡片底板`,
          x: 0,
          y: 0,
          width: 250,
          height: 120,
          radius: 18,
          fill: { type: 'solid', color: C.ink3 },
          stroke: { color: C.line, width: 2 },
        }),
        icon({
          id: `${sat.id}-icon`,
          name: '集成图标',
          x: 16,
          y: 14,
          width: 36,
          height: 36,
          icon: sat.icon,
          color: sat.accent,
          strokeWidth: 2,
        }),
        t({
          id: `${sat.id}-title`,
          name: '集成名称',
          x: 62,
          y: 12,
          width: 176,
          height: 38,
          text: sat.title,
          style: { fontSize: 20, fontWeight: 800, color: C.cream, valign: 'middle', wrap: false, lineHeight: 1.25 },
        }),
        t({
          id: `${sat.id}-sub`,
          name: '集成说明',
          x: 16,
          y: 62,
          width: 218,
          height: 32,
          text: sat.sub,
          style: { fontSize: 15, fontWeight: 500, color: '#9CC2BC', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        hotspot({
          id: `${sat.id}-hs`,
          name: `热点 · ${sat.title}`,
          x: 206,
          y: 10,
          width: 36,
          height: 36,
          label: '',
          tip: sat.tip,
          color: sat.accent,
          labelColor: C.cream,
          labelPosition: 'left',
          pulse: true,
          tipWidth: 300,
        }),
      ],
      { id: sat.id, name: `${sat.title}集成卡片`, x: 120 + sat.x, y: 232 + sat.y, width: 250, height: 120 },
    ),
  );

  const hubEllipse = shape('ellipse', {
    id: 'ext27-hub-bg',
    name: 'FlowPilot 中心圆',
    x: 510,
    y: 392,
    width: 180,
    height: 180,
    fill: { type: 'linear', color: C.mintDeep, color2: C.mintDark, angle: 140, opacity: 1 },
    stroke: { color: C.mint, width: 3 },
    shadow: darkShadow,
  });
  const hubIcon = icon({
    id: 'ext27-hub-icon',
    name: 'FlowPilot 中心图标',
    x: 570,
    y: 432,
    width: 60,
    height: 60,
    icon: 'rocket',
    color: C.mint,
    strokeWidth: 2.2,
  });
  const hubText = t({
    id: 'ext27-hub-text',
    name: 'FlowPilot 中心文字',
    x: 500,
    y: 500,
    width: 200,
    height: 40,
    text: 'FlowPilot',
    style: { fontSize: 26, fontWeight: 800, color: C.cream, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 },
  });
  const hubNote = t({
    id: 'ext27-hub-note',
    name: '中心说明',
    x: 430,
    y: 590,
    width: 340,
    height: 30,
    text: '规则引擎 · 任务看板 · 运行日志',
    style: { fontSize: 15, fontWeight: 600, color: C.mutedDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const diagramBg = shape('roundRect', {
    id: 'ext27-diagram-bg',
    name: '集成地图底板',
    x: 120,
    y: 232,
    width: 960,
    height: 560,
    radius: 24,
    fill: { type: 'linear', color: C.ink, color2: C.ink2, angle: 140, opacity: 1 },
    stroke: { color: C.line, width: 2 },
    shadow: darkShadow,
  });

  const statusText = t({
    id: 'ext27-status',
    name: '连接状态（动态文本）',
    x: 24,
    y: 110,
    width: 632,
    height: 64,
    text: '连接状态：{{fpq_integ_status}}',
    background: { type: 'solid', color: C.mintSoft },
    radius: 14,
    padding: 4,
    style: { fontSize: 24, fontWeight: 800, color: C.mintDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const testBtn = actionBtn({
    id: 'ext27-test',
    name: '测试连接按钮',
    label: '测试连接',
    x: 24,
    y: 190,
    width: 300,
    height: 56,
    icon: 'link',
    iconPosition: 'left',
    tone: 'mint',
    fontSize: 21,
  });
  interact(testBtn, 'click', [
    act.audio('fpq-chime-click', false),
    act.setVar('fpq_integ_status', '测试中…'),
    act.hide('ext27-ok', 'fade'),
    act.hide('ext27-spark', 'none'),
    act.wait(1100),
    act.branch(
      when('fpq_integ_status', 'eq', '测试中…'),
      [
        act.setVar('fpq_integ_status', '已连接 · 延迟 120ms'),
        act.show('ext27-ok', 'pop'),
        act.show('ext27-spark', 'none'),
        act.audio('fpq-chime-success', false),
      ],
      [],
    ),
  ]);
  addPressFeedback(testBtn);
  withTip(testBtn, 'ext27-tip');
  const resetTestBtn = actionBtn({
    id: 'ext27-reset',
    name: '重置连接状态按钮',
    label: '重置状态',
    x: 340,
    y: 190,
    width: 300,
    height: 56,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 19,
  });
  interact(resetTestBtn, 'click', [
    act.audio('fpq-chime-click', false),
    act.setVar('fpq_integ_status', '待测试'),
    act.hide('ext27-ok', 'fade'),
    act.hide('ext27-spark', 'none'),
  ]);
  addPressFeedback(resetTestBtn);
  withTip(resetTestBtn, 'ext27-tip');

  const okBadge = t({
    id: 'ext27-ok',
    name: '连接成功徽章（初始隐藏）',
    x: 24,
    y: 254,
    width: 632,
    height: 40,
    visible: false,
    text: '✓ 连接成功：模拟 IM 群机器人握手完成，已写入运行日志',
    background: { type: 'solid', color: C.okSoft },
    radius: 12,
    padding: 4,
    style: { fontSize: 17, fontWeight: 700, color: C.okDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const testCard = group(
    [
      shape('roundRect', {
        id: 'ext27-test-bg',
        name: '连接测试卡片底板',
        x: 0,
        y: 0,
        width: 680,
        height: 300,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'ext27-test-title',
        name: '连接测试标题',
        x: 24,
        y: 14,
        width: 632,
        height: 38,
        text: '连接测试 · 模拟 IM 群机器人',
        style: { fontSize: 23, fontWeight: 800, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'ext27-test-desc',
        name: '连接测试说明',
        x: 24,
        y: 56,
        width: 632,
        height: 44,
        text: '点击「测试连接」模拟一次握手：先显示「测试中…」，约 1 秒后返回结果；中途点「重置状态」可取消等待。',
        style: { fontSize: 15, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true },
      }),
      statusText,
      testBtn,
      resetTestBtn,
      okBadge,
    ],
    { id: 'ext27-testcard', name: '连接测试卡片', x: 1120, y: 232, width: 680, height: 300 },
  );

  const integTabs = tabs({
    id: 'ext27-tabs',
    name: '四类集成标签页',
    x: 1120,
    y: 552,
    width: 680,
    height: 330,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'ext27-tab-im',
        label: 'IM 机器人',
        title: 'IM 群机器人 · 把提醒送到群里',
        body: '在群聊里加一个机器人，把规则通知发到对应频道；\n审批卡片可以直接在群里点「通过 / 驳回」。',
        icon: 'message',
      },
      {
        id: 'ext27-tab-dev',
        label: '代码与 CI',
        title: '代码托管与 CI · 提测自动流转',
        body: 'PR 合并或流水线失败时自动创建任务；\n提测通过后自动把看板卡片推进到「待验收」。',
        icon: 'monitor',
      },
      {
        id: 'ext27-tab-data',
        label: '数据仓库',
        title: '数据仓库与表格 · 数据自动汇总',
        body: '定时把看板指标写入数据仓库或在线表格；\n周报模板自动填数，并推送给订阅人。',
        icon: 'database',
      },
      {
        id: 'ext27-tab-doc',
        label: '云文档',
        title: '云文档与网盘 · 附件自动归档',
        body: '任务完成后自动把交付物归档到指定文件夹；\n按项目 / 日期建子目录，并回写链接到任务卡。',
        icon: 'folder',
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
      fontSize: 16,
      titleSize: 21,
      tabSize: 16,
    },
    shadow: cardShadow,
  });

  const spark = effect({
    id: 'ext27-spark',
    name: '连接成功星光特效',
    x: 1120,
    y: 232,
    width: 680,
    height: 300,
    kind: 'sparkles',
    colors: [C.mint, C.gold, C.coral],
    count: 14,
    speed: 1.1,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const nav = navNodes('ext27', '集成地图 · 点图上 4 个「详情」热点看四类集成，点「测试连接」体验模拟联调，再切换下方标签页。', 'ext27-tip');
  const footer = footerText('ext27-footer', '高手进阶 · 集成地图与连接测试 · 连接过程为本地模拟演示，不会访问任何外部服务');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    diagramBg,
    ...satellites,
    hubEllipse,
    hubIcon,
    hubText,
    hubNote,
    testCard,
    integTabs,
    spark,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  animate(diagramBg, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 560 });
  animate(hubEllipse, 'zoomIn', { startMode: 'delay', delay: 400 });
  animate(hubIcon, 'pop', { startMode: 'delay', delay: 480 });
  animate(hubText, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(hubNote, 'fadeIn', { startMode: 'delay', delay: 540 });
  satellites.forEach((sat, i) => animate(sat, 'riseIn', { startMode: 'delay', delay: 440 + i * 70 }));
  animate(testCard, 'slideInRight', { startMode: 'delay', delay: 320, duration: 560 });
  animate(integTabs, 'riseIn', { startMode: 'delay', delay: 440 });
  animate(testBtn, 'riseIn', { startMode: 'delay', delay: 520 });
  animate(resetTestBtn, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 640 });

  interact(p, 'pageEnter', [
    act.setVar('fpq_integ_status', '待测试'),
    act.hide('ext27-ok', 'none'),
    act.hide('ext27-spark', 'none'),
  ]);
  extPageKeys(p, 'ext27-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是「集成地图」。FlowPilot 不替代你的工具，而是把工具连起来。看左边的图：中间是 FlowPilot 的规则引擎、任务看板与运行日志，四周连四类常见集成——即时消息（IM 群机器人、审批卡片）、代码与研发（代码托管、CI 通知）、数据与报表（表格、数据仓库）、文档与存储（云文档、网盘）。点每个卡片上的「详情」热点可以看到具体用法。右边「连接测试」模拟一次 IM 群机器人的握手：点「测试连接」先显示「测试中…」，约 1 秒后变成「已连接 · 延迟 120ms」并出现成功徽章；中途点「重置状态」可以取消。下面四个标签页分别介绍四类集成的典型用法，请学员切换看看。',
    goal: '能说出四类常见集成各自连什么、解决什么问题，并理解连接测试「先握手、再确认」的流程。',
    points: [
      '四类集成：即时消息 IM（群机器人、审批卡片）、代码与研发（代码托管、CI）、数据与报表（表格、数据仓库）、文档与存储（云文档、网盘）。',
      '每个集成卡片右上都有「详情」热点，点击查看该类集成的具体用法。',
      '连接测试：点「测试连接」→ 显示「测试中…」→ 等待约 1 秒 → 「已连接 · 延迟 120ms」+ 成功徽章 + 星光特效；中途点「重置状态」可取消。',
      '集成前先确认三件事：地址与访问令牌、触发时机、失败后的重试与告警。',
    ],
    question: '为什么「连接测试」要先握手再真正发通知？',
    answer: '先握手能确认地址、令牌与权限都正确，并且不打扰真实用户；等连接测试通过后再启用规则，可以避免规则一上线就往群里发错误消息。',
    operation:
      '点击图上 4 个「详情」热点查看四类集成；点「测试连接」观察状态从「测试中…」变为「已连接 · 延迟 120ms」；点「重置状态」恢复「待测试」；切换下方 4 个集成标签页；按 F 全屏、按 H 显示提示、点击空白收起提示；按 1 进入下一关，按 2 返回上一页。',
    transition: '工具连上了，最后一道关是安全与合规：自动化不能踩哪些红线？',
    board: '集成口诀：先握手、再放开；先试运行、再发通知。',
  });
  return p;
}

// ---------------------------------------------------------------- 28 安全与合规 · 自动化不能踩的红线
function buildSecurityPage(): Page {
  const p = extContentPage('fpq-page-security', '高手进阶 · 安全与合规');

  const grid = gridOverlay('ext28-grid', false);
  const kick = kicker('ext28-kicker', '高手进阶 · SECURITY & COMPLIANCE');
  const title = pageTitle('ext28-title', '安全与合规：自动化不能踩的红线', 1300);
  const num = pageNum('ext28-num', '27 / 30');
  const lead = leadText('ext28-lead', '自动化越省事，越要守住边界：权限最小化、数据脱敏、操作可追溯、失败有兜底。翻一翻四张风险卡，再完成合规自查。', 1150);
  const tip = hintTip(
    'ext28-tip',
    '安全合规快捷键提示',
    'F 全屏 · R 重新自查 · H 提示 · 点击空白收起',
    1260,
    186,
    540,
    30,
    'right',
  );

  const riskDefs = [
    {
      front: '权限最小化',
      frontBody: '自动化账号该给多大权限？',
      back: '只给规则用到的权限',
      backBody: '能读任务、能发通知就够了，不要给删除项目或修改成员的权限。',
      accent: C.mintDeep,
    },
    {
      front: '数据脱敏',
      frontBody: '规则里能不能写客户手机号？',
      back: '不写真实个人信息',
      backBody: '用 @负责人 或字段引用代替；日志里手机号、身份证号一律脱敏。',
      accent: C.goldDeep,
    },
    {
      front: '审计留痕',
      frontBody: '规则改动了什么，怎么查？',
      back: '每次运行都写日志',
      backBody: '记录谁改的、何时改、改了哪些字段；日志按制度保留，不可随意删除。',
      accent: C.coralDeep,
    },
    {
      front: '失败兜底',
      frontBody: '自动化出错会怎样？',
      back: '重试 + 告警 + 人工确认',
      backBody: '设置重试次数与失败告警；涉及删除、打款等关键动作必须加人工确认。',
      accent: C.mintDeep,
    },
  ];
  const riskCards = riskDefs.map((risk, i) =>
    flip({
      id: `ext28-risk-${i + 1}`,
      name: `风险卡 · ${risk.front}`,
      x: 120 + (i % 2) * 440,
      y: 232 + Math.floor(i / 2) * 260,
      width: 420,
      height: 240,
      radius: 20,
      titleSize: 28,
      bodySize: 16,
      hint: '点击翻面看红线',
      front: { title: risk.front, body: risk.frontBody, background: C.card, color: C.inkText, accent: risk.accent },
      back: { title: risk.back, body: risk.backBody, background: C.ink, color: C.cream, accent: C.mintLight },
      shadow: cardShadow,
    }),
  );

  const riskStrip = group(
    [
      shape('roundRect', {
        id: 'ext28-strip-bg',
        name: '高风险动作提示条底板',
        x: 0,
        y: 0,
        width: 860,
        height: 104,
        radius: 18,
        fill: { type: 'solid', color: C.coralSoft },
        stroke: { color: C.coral, width: 2 },
      }),
      icon({
        id: 'ext28-strip-icon',
        name: '警示图标',
        x: 18,
        y: 28,
        width: 48,
        height: 48,
        icon: 'warning',
        color: C.coralDeep,
        strokeWidth: 2,
      }),
      t({
        id: 'ext28-strip-text',
        name: '高风险动作清单',
        x: 82,
        y: 14,
        width: 760,
        height: 78,
        text: '高风险动作，必须加人工确认：批量删除 · 资金划转 · 外发客户数据 · 修改成员权限。关键动作先「提醒人」，由人按下确认键再执行。',
        style: { fontSize: 18, fontWeight: 700, color: C.coralDeep, lineHeight: 1.5, wrap: true, valign: 'middle' },
      }),
    ],
    { id: 'ext28-strip', name: '高风险动作提示条', x: 120, y: 752, width: 860, height: 104 },
  );

  const checkDefs = [
    { key: 'perm', label: '确认 1：自动化账号只授予规则用到的最小权限', done: '✓ 已确认 · 最小权限' },
    { key: 'mask', label: '确认 2：规则与日志中不出现未脱敏的个人信息', done: '✓ 已确认 · 数据脱敏' },
    { key: 'audit', label: '确认 3：每次运行都有日志，关键动作有人工确认', done: '✓ 已确认 · 审计与兜底' },
  ];
  const checkButtons: ButtonNode[] = [];
  const checkBadges: TextNode[] = [];
  checkDefs.forEach((def, i) => {
    checkButtons.push(
      actionBtn({
        id: `ext28-check-${def.key}`,
        name: `自查按钮 · ${def.key}`,
        label: def.label,
        x: 24,
        y: 94 + i * 66,
        width: 752,
        height: 56,
        icon: 'check',
        iconPosition: 'left',
        tone: 'ghost',
        fontSize: 18,
      }),
    );
    checkBadges.push(
      t({
        id: `ext28-done-${def.key}`,
        name: `自查确认徽章 · ${def.key}`,
        x: 24,
        y: 94 + i * 66,
        width: 752,
        height: 56,
        visible: false,
        text: def.done,
        background: { type: 'solid', color: C.okSoft },
        radius: 14,
        padding: 4,
        style: { fontSize: 19, fontWeight: 800, color: C.okDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    );
  });

  const checkCounter = t({
    id: 'ext28-counter',
    name: '已确认计数（动态文本）',
    x: 24,
    y: 298,
    width: 752,
    height: 56,
    text: '已确认 {{fpq_sec_checks}} / 3 条红线',
    background: { type: 'solid', color: C.mintSoft },
    radius: 14,
    padding: 4,
    style: { fontSize: 22, fontWeight: 800, color: C.mintDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  checkButtons.forEach((button, i) => {
    interact(button, 'click', [
      act.audio('fpq-chime-click', false),
      act.hide(button.id, 'pop'),
      act.show(checkBadges[i].id, 'pop'),
      act.addVar('fpq_sec_checks', '1'),
      act.branch(
        when('fpq_sec_checks', 'gte', '3'),
        [act.show('ext28-win', 'pop'), act.show('ext28-spark', 'none'), act.audio('fpq-chime-success', false)],
        [],
      ),
    ]);
    addPressFeedback(button);
    withTip(button, 'ext28-tip');
  });

  const selfCheckCard = group(
    [
      shape('roundRect', {
        id: 'ext28-self-bg',
        name: '合规自查卡片底板',
        x: 0,
        y: 0,
        width: 800,
        height: 380,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'ext28-self-title',
        name: '合规自查标题',
        x: 24,
        y: 14,
        width: 752,
        height: 38,
        text: '合规自查 · 上线前逐条确认',
        style: { fontSize: 23, fontWeight: 800, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'ext28-self-sub',
        name: '合规自查说明',
        x: 24,
        y: 54,
        width: 752,
        height: 28,
        text: '逐条点击「确认」，全部确认后出现合规通过提示。',
        style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...checkButtons,
      ...checkBadges,
      checkCounter,
    ],
    { id: 'ext28-selfcard', name: '合规自查卡片', x: 1000, y: 232, width: 800, height: 380 },
  );

  const winBanner = extBanner({
    id: 'ext28-win',
    x: 1000,
    y: 628,
    width: 800,
    height: 120,
    title: '合规自查通过！',
    body: '三条红线都确认了：最小权限、数据脱敏、审计与兜底。可以安全上线这条自动化规则。',
    icon: 'shield',
  });

  const resetBtn = actionBtn({
    id: 'ext28-reset',
    name: '重新自查按钮',
    label: '重新自查',
    x: 1000,
    y: 764,
    width: 220,
    height: 52,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'dark',
    fontSize: 19,
  });
  const resetNote = t({
    id: 'ext28-resetnote',
    name: '重新自查说明',
    x: 1244,
    y: 770,
    width: 556,
    height: 40,
    text: '按 R 也可以重新自查；建议先翻完左侧 4 张风险卡，再逐条确认。',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const redlineHotspot = hotspot({
    id: 'ext28-hotspot',
    name: '热点 · 红线清单',
    x: 1712,
    y: 838,
    width: 44,
    height: 44,
    label: '红线清单',
    tip: '红线清单：批量删除、资金划转、外发客户数据、修改成员权限——这四类动作必须人工确认后再执行，并在运行日志里留痕。',
    color: C.coral,
    labelColor: C.inkText,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });

  const spark = effect({
    id: 'ext28-spark',
    name: '合规通过星光特效',
    x: 1000,
    y: 232,
    width: 800,
    height: 380,
    kind: 'sparkles',
    colors: [C.mint, C.gold, C.coral],
    count: 14,
    speed: 1.1,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const resetChecks = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('fpq-chime-click', false)] : []),
    act.setVar('fpq_sec_checks', '0'),
    act.hide('ext28-win', 'none'),
    act.hide('ext28-spark', 'none'),
    ...checkButtons.flatMap((button, i) => [act.show(button.id, 'none'), act.hide(checkBadges[i].id, 'none')]),
  ];
  interact(resetBtn, 'click', resetChecks(true));
  addPressFeedback(resetBtn);
  withTip(resetBtn, 'ext28-tip');

  const nav = navNodes('ext28', '安全与合规 · 翻完 4 张风险卡，再在右侧逐条确认 3 条红线；全部确认出现通过提示，可点「重新自查」或按 R。', 'ext28-tip');
  const footer = footerText('ext28-footer', '高手进阶 · 自动化安全与合规 · 红线清单为通用建议，请结合公司安全制度与数据规范执行');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    ...riskCards,
    riskStrip,
    selfCheckCard,
    winBanner,
    resetBtn,
    resetNote,
    redlineHotspot,
    spark,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  riskCards.forEach((card, i) => animate(card, 'flipIn', { startMode: 'delay', delay: 240 + i * 70, duration: 560 }));
  animate(riskStrip, 'riseIn', { startMode: 'delay', delay: 520 });
  animate(selfCheckCard, 'slideInRight', { startMode: 'delay', delay: 300, duration: 560 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 600 });
  animate(resetNote, 'fadeIn', { startMode: 'delay', delay: 640 });
  animate(redlineHotspot, 'fadeIn', { startMode: 'delay', delay: 680 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 720 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 740 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 760 });

  interact(p, 'pageEnter', resetChecks(false));
  interact(p, 'keyDown', resetChecks(true), { key: 'r' });
  extPageKeys(p, 'ext28-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页讲安全与合规：自动化越省事，越要守住边界。请学员先翻左侧 4 张风险卡：第一张「权限最小化」——自动化账号只给规则用到的权限，能读任务、能发通知就够了，别给删除项目和改成员的权限；第二张「数据脱敏」——规则和日志里不写真实手机号、身份证号；第三张「审计留痕」——每次运行都写日志，谁改的、何时改、改了哪些字段都要能查；第四张「失败兜底」——设置重试与失败告警，删除、打款这类关键动作必须人工确认。然后到右侧做合规自查，逐条点「确认」，三条全部确认后出现「合规自查通过」横幅并响成功音。下方红色提示条列出了必须人工确认的四类高风险动作：批量删除、资金划转、外发客户数据、修改成员权限。',
    goal: '能说出自动化安全四条红线（最小权限、数据脱敏、审计留痕、失败兜底）与四类必须人工确认的高风险动作。',
    points: [
      '四条红线：权限最小化、数据脱敏、审计留痕、失败兜底（重试 + 告警 + 人工确认）。',
      '四类必须人工确认的高风险动作：批量删除、资金划转、外发客户数据、修改成员权限。',
      '右侧合规自查逐条点「确认」：按钮变为「已确认」徽章、「已确认 x / 3 条红线」计数 +1；三条全确认出现通过横幅与星光特效。',
      '「重新自查」或按 R 会清空确认并恢复三条按钮，可以反复演练。',
    ],
    question: '如果业务方说「这些审批太麻烦了，让自动化直接把款打了吧」，你会怎么回答？',
    answer: '可以自动化「打款前的校验、通知与记账」，但资金划转本身必须保留人工确认与审批留痕；这是内控与审计要求，出问题时能追溯到人。把最繁琐的部分自动化，把关键决定留给人。',
    operation:
      '依次点击左侧 4 张风险卡翻面查看红线；在右侧逐条点击 3 个「确认」按钮，观察徽章与计数变化；三条全确认后查看通过横幅与星光特效；点「重新自查」或按 R 重来；点击右下「红线清单」热点；按 F 全屏、按 H 显示提示、点击空白收起提示；按 1 进入下一关，按 2 返回上一页。',
    transition: '红线都记住了，下一页把学到的东西拼成一条自己的规则；投完票就进入第 30 页结课挑战。',
    board: '安全口诀：最小权限、数据脱敏、全程留痕、失败兜底。',
  });
  return p;
}

// ---------------------------------------------------------------- 28 综合演练 · 拼装一条「催周报」规则
function buildWritePage(): Page {
  const p = extContentPage('fpq-page-write', '综合演练 · 拼装催周报规则');

  const grid = gridOverlay('ext28w-grid', false);
  const kick = kicker('ext28w-kicker', '综合演练 · RULE BUILDER');
  const title = pageTitle('ext28w-title', '实战演练：拼装一条「催周报」规则', 1300);
  const num = pageNum('ext28w-num', '28 / 30');
  const lead = leadText('ext28w-lead', '周五下午总有人忘交周报？从选项里挑出正确的条件与动作，拼成一条能跑的规则，再点「试运行」看它是否合理。', 1150);
  const tip = hintTip(
    'ext28w-tip',
    '规则拼装快捷键提示',
    'F 全屏 · R 重新拼装 · H 提示 · 点击空白收起',
    1260,
    186,
    540,
    30,
    'right',
  );

  const previewText = t({
    id: 'ext28w-preview',
    name: '规则预览（动态文本）',
    x: 26,
    y: 366,
    width: 848,
    height: 84,
    text: "规则预览：每周五 16:00 → {{fpq_write_cond == 'C1' ? '成员本周未提交周报' : fpq_write_cond == 'C2' ? '成员本周已提交周报' : fpq_write_cond == 'C3' ? '项目已归档' : '（未选条件）'}} → {{fpq_write_act == 'A1' ? '提醒成员并汇总给负责人' : fpq_write_act == 'A2' ? '自动删除项目' : fpq_write_act == 'A3' ? '停用全部规则' : '（未选动作）'}}",
    background: { type: 'solid', color: '#F1F7F5' },
    radius: 14,
    padding: 10,
    style: { fontSize: 17, fontWeight: 600, color: C.body, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const previewClip = animate(previewText, 'pop', { trigger: 'manual', duration: 360, name: '预览弹跳' });

  const condDefs = [
    { key: 'C1', label: '未提交周报' },
    { key: 'C2', label: '已提交周报' },
    { key: 'C3', label: '项目已归档' },
  ];
  const condButtons = condDefs.map((def, i) => {
    const button = actionBtn({
      id: `ext28w-cond-${def.key}`,
      name: `条件选项 · ${def.label}`,
      label: def.label,
      x: 26 + i * 284,
      y: 172,
      width: 270,
      height: 60,
      icon: 'target',
      iconPosition: 'left',
      tone: 'ghost',
      fontSize: 19,
    });
    interact(button, 'click', [
      act.audio('fpq-chime-click', false),
      act.setVar('fpq_write_cond', def.key),
      act.setVar('fpq_write_msg', `已选条件：${def.label}，继续选动作`),
      act.play('ext28w-preview', previewClip.id),
    ]);
    addPressFeedback(button);
    withTip(button, 'ext28w-tip');
    return button;
  });

  const actDefs = [
    { key: 'A1', label: '提醒并汇总给负责人' },
    { key: 'A2', label: '自动删除项目' },
    { key: 'A3', label: '停用全部规则' },
  ];
  const actButtons = actDefs.map((def, i) => {
    const button = actionBtn({
      id: `ext28w-act-${def.key}`,
      name: `动作选项 · ${def.label}`,
      label: def.label,
      x: 26 + i * 284,
      y: 286,
      width: 270,
      height: 60,
      icon: 'zap',
      iconPosition: 'left',
      tone: 'ghost',
      fontSize: 18,
    });
    interact(button, 'click', [
      act.audio('fpq-chime-click', false),
      act.setVar('fpq_write_act', def.key),
      act.setVar('fpq_write_msg', `已选动作：${def.label}，可以点「试运行」了`),
      act.play('ext28w-preview', previewClip.id),
    ]);
    addPressFeedback(button);
    withTip(button, 'ext28w-tip');
    return button;
  });

  const trialBtn = actionBtn({
    id: 'ext28w-trial',
    name: '试运行按钮',
    label: '试运行',
    x: 26,
    y: 468,
    width: 300,
    height: 56,
    icon: 'play',
    iconPosition: 'left',
    tone: 'mint',
    fontSize: 22,
  });
  interact(trialBtn, 'click', [
    act.audio('fpq-chime-click', false),
    act.branch(
      when('fpq_write_cond', 'eq', ''),
      [act.setVar('fpq_write_msg', '还没选条件：先选「未提交周报」再试运行'), act.hide('ext28w-win', 'fade'), act.hide('ext28w-spark', 'none'), act.hide('ext28w-confetti', 'none')],
      [
        act.branch(
          when('fpq_write_act', 'eq', ''),
          [act.setVar('fpq_write_msg', '还没选动作：补全条件与动作后再试运行'), act.hide('ext28w-win', 'fade'), act.hide('ext28w-spark', 'none'), act.hide('ext28w-confetti', 'none')],
          [
            act.branch(
              when('fpq_write_cond', 'eq', 'C1'),
              [
                act.branch(
                  when('fpq_write_act', 'eq', 'A1'),
                  [
                    act.setVar('fpq_write_msg', '通过：条件与动作合理，规则已写入试运行日志'),
                    act.show('ext28w-win', 'pop'),
                    act.show('ext28w-spark', 'none'),
                    act.show('ext28w-confetti', 'none'),
                    act.audio('fpq-chime-success', false),
                  ],
                  [
                    act.setVar('fpq_write_msg', '未通过：动作选得不对——催周报不该删除项目或停用规则'),
                    act.hide('ext28w-win', 'fade'),
                    act.hide('ext28w-spark', 'none'),
                    act.hide('ext28w-confetti', 'none'),
                    act.audio('fpq-chime-alert', false),
                  ],
                ),
              ],
              [
                act.setVar('fpq_write_msg', '未通过：条件选反了——已提交周报会漏掉该催的人，项目已归档与周报无关'),
                act.hide('ext28w-win', 'fade'),
                act.hide('ext28w-spark', 'none'),
                act.hide('ext28w-confetti', 'none'),
                act.audio('fpq-chime-alert', false),
              ],
            ),
          ],
        ),
      ],
    ),
  ]);
  addPressFeedback(trialBtn);
  withTip(trialBtn, 'ext28w-tip');

  const resetBtn = actionBtn({
    id: 'ext28w-reset',
    name: '重新拼装按钮',
    label: '重新拼装',
    x: 340,
    y: 468,
    width: 240,
    height: 56,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 19,
  });
  interact(resetBtn, 'click', [
    act.audio('fpq-chime-click', false),
    act.setVar('fpq_write_cond', ''),
    act.setVar('fpq_write_act', ''),
    act.setVar('fpq_write_msg', '尚未试运行'),
    act.hide('ext28w-win', 'none'),
    act.hide('ext28w-spark', 'none'),
    act.hide('ext28w-confetti', 'none'),
  ]);
  addPressFeedback(resetBtn);
  withTip(resetBtn, 'ext28w-tip');

  const feedbackText = t({
    id: 'ext28w-feedback',
    name: '试运行结果（动态文本）',
    x: 26,
    y: 544,
    width: 848,
    height: 54,
    text: '试运行结果：{{fpq_write_msg}}',
    background: { type: 'solid', color: C.goldSoft },
    radius: 12,
    padding: 4,
    style: { fontSize: 17, fontWeight: 700, color: C.goldDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const builderCard = group(
    [
      shape('roundRect', {
        id: 'ext28w-builder-bg',
        name: '规则拼装台底板',
        x: 0,
        y: 0,
        width: 900,
        height: 620,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'ext28w-builder-title',
        name: '拼装台标题',
        x: 26,
        y: 14,
        width: 848,
        height: 38,
        text: '规则拼装台 · 催周报',
        style: { fontSize: 23, fontWeight: 800, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'ext28w-trigger',
        name: '固定触发说明',
        x: 26,
        y: 66,
        width: 848,
        height: 56,
        text: '① 触发（已固定）：每周五 16:00 定时触发',
        background: { type: 'solid', color: C.mintSoft },
        radius: 14,
        padding: 4,
        style: { fontSize: 20, fontWeight: 800, color: C.mintDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext28w-cond-label',
        name: '条件标题',
        x: 26,
        y: 136,
        width: 848,
        height: 30,
        text: '② 条件：满足哪一条才继续？',
        style: { fontSize: 18, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...condButtons,
      t({
        id: 'ext28w-act-label',
        name: '动作标题',
        x: 26,
        y: 250,
        width: 848,
        height: 30,
        text: '③ 动作：条件通过后做什么？',
        style: { fontSize: 18, fontWeight: 700, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...actButtons,
      previewText,
      trialBtn,
      resetBtn,
      feedbackText,
    ],
    { id: 'ext28w-builder', name: '规则拼装台卡片', x: 120, y: 232, width: 900, height: 620 },
  );

  const winBanner = extBanner({
    id: 'ext28w-win',
    x: 1060,
    y: 232,
    width: 740,
    height: 150,
    title: '试运行通过！规则合理',
    body: '每周五 16:00 定时触发 → 检查成员本周是否未提交周报 → 提醒成员并把名单汇总给负责人。这三段缺一不可。',
    icon: 'trophy',
  });

  const whyCard = extCard({
    id: 'ext28w-why',
    x: 1060,
    y: 400,
    width: 740,
    height: 200,
    title: '为什么要先试运行？',
    body: '试运行不改真实数据、不发真实通知，只把每一步写进日志；确认触发、条件、动作都符合预期后，再正式开启这条规则。',
    icon: 'play',
    accent: C.mintDeep,
    tint: C.mintSoft,
    titleSize: 21,
    bodySize: 16,
  });

  const wrongCard = extCard({
    id: 'ext28w-wrong',
    x: 1060,
    y: 618,
    width: 740,
    height: 200,
    title: '常见错误搭配',
    body: '把「已提交周报」当条件会催错人；把「自动删除项目」「停用全部规则」当动作太危险，关键动作必须人工确认。',
    icon: 'warning',
    accent: C.coralDeep,
    tint: C.coralSoft,
    titleSize: 21,
    bodySize: 16,
  });

  const trialHotspot = hotspot({
    id: 'ext28w-hotspot',
    name: '热点 · 试运行小贴士',
    x: 1712,
    y: 630,
    width: 44,
    height: 44,
    label: '试运行小贴士',
    tip: '试运行小贴士：正式开启前至少试运行一次，看日志里触发是否 fired、条件是否 matched、动作是否按预期执行，再决定是否上线。',
    color: C.coral,
    labelColor: C.inkText,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });

  const spark = effect({
    id: 'ext28w-spark',
    name: '试运行通过星光特效',
    x: 120,
    y: 232,
    width: 900,
    height: 620,
    kind: 'sparkles',
    colors: [C.mint, C.gold, C.coral],
    count: 16,
    speed: 1.1,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const confetti = effect({
    id: 'ext28w-confetti',
    name: '试运行通过彩带',
    x: 1060,
    y: 232,
    width: 740,
    height: 180,
    kind: 'confetti',
    colors: [C.mint, C.gold, C.coral, '#7AA7FF', '#FFFFFF'],
    count: 40,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const resetBuild = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('fpq-chime-click', false)] : []),
    act.setVar('fpq_write_cond', ''),
    act.setVar('fpq_write_act', ''),
    act.setVar('fpq_write_msg', '尚未试运行'),
    act.hide('ext28w-win', 'none'),
    act.hide('ext28w-spark', 'none'),
    act.hide('ext28w-confetti', 'none'),
  ];

  const nav = navNodes('ext28w', '综合演练 · 先选条件，再选动作，点「试运行」看规则是否合理；可点「重新拼装」或按 R 重来。', 'ext28w-tip');
  const footer = footerText('ext28w-footer', '综合演练 · 规则拼装台「催周报」· 选项与试运行结果均为教学示例');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    builderCard,
    winBanner,
    whyCard,
    wrongCard,
    trialHotspot,
    spark,
    confetti,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  animate(builderCard, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 560 });
  condButtons.forEach((button, i) => animate(button, 'riseIn', { startMode: 'delay', delay: 360 + i * 50 }));
  actButtons.forEach((button, i) => animate(button, 'riseIn', { startMode: 'delay', delay: 420 + i * 50 }));
  animate(trialBtn, 'pop', { startMode: 'delay', delay: 560 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 600 });
  animate(feedbackText, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(whyCard, 'slideInRight', { startMode: 'delay', delay: 320, duration: 560 });
  animate(wrongCard, 'riseIn', { startMode: 'delay', delay: 440 });
  animate(trialHotspot, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 640 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 660 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 680 });

  interact(p, 'pageEnter', resetBuild(false));
  interact(p, 'keyDown', resetBuild(true), { key: 'r' });
  extPageKeys(p, 'ext28w-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页做一次综合演练：把「催周报」这件事写成一条规则。触发已经固定：每周五 16:00 定时触发。现在请你选条件：A「未提交周报」、B「已提交周报」、C「项目已归档」——正确选项是「未提交周报」，因为我们要催的是还没交的人。再选动作：A「提醒并汇总给负责人」、B「自动删除项目」、C「停用全部规则」——正确选项是「提醒并汇总给负责人」。选完后点「试运行」：条件与动作都正确时出现「试运行通过」横幅和彩带；选错会提示未通过的原因（比如条件选反了会漏掉该催的人，动作选得太危险）。试运行不改真实数据，只写日志，确认无误后再正式开启。点「重新拼装」或按 R 可以清空重选。',
    goal: '能从选项中选出合理的条件与动作，拼装出一条可试运行的「催周报」规则，并说出选错搭配的后果。',
    points: [
      '触发固定为「每周五 16:00 定时触发」；条件选「未提交周报」；动作选「提醒并汇总给负责人」。',
      '选错条件（已提交周报 / 项目已归档）会漏掉该催的人或与周报无关；选错动作（自动删除项目 / 停用全部规则）过于危险。',
      '「试运行」会给出通过或未通过的原因：通过出现成功横幅、星光与彩带；未通过响警示音并说明原因。',
      '试运行只写日志、不改真实数据；确认符合预期后再正式开启规则。',
    ],
    question: '如果把触发改成「每周一 9:00」，条件与动作要怎么跟着调整？',
    answer: '可以改成「每周一 9:00 检查上周周报是否已提交 → 未提交 → 提醒并汇总给负责人」；触发时间跟着「什么时候检查最合适」走，条件与动作不变。',
    operation:
      '在左侧拼装台选择 1 个条件与 1 个动作，观察「规则预览」动态文本；点「试运行」查看通过 / 未通过提示与横幅、彩带；故意选错条件或动作看原因提示；点「重新拼装」或按 R 重来；点击「试运行小贴士」热点；按 F 全屏、按 H 显示提示、点击空白收起提示；按 1 进入下一关，按 2 返回上一页。',
    transition: '规则会拼了，最后一步：投票选出你最想先自动化的流程，带着 30 天计划进入结课挑战。',
    board: '拼装口诀：触发定时间、条件选对人、动作要安全。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 投票与复盘 · 你最想先自动化哪件事
function buildPollPage(): Page {
  const p = extContentPage('fpq-page-poll', '结课复盘 · 投票与 30 天计划');

  const grid = gridOverlay('ext29-grid', false);
  const kick = kicker('ext29-kicker', '结课复盘 · VOTE & REVIEW');
  const title = pageTitle('ext29-title', '投票与复盘：你最想先自动化哪件事？', 1300);
  const num = pageNum('ext29-num', '29 / 30');
  const lead = leadText('ext29-lead', '选一个你最想交给 FlowPilot 的日常流程，看看它适合用哪种规则；再对照 30 天巩固计划，把今天学的用起来。', 1150);
  const tip = hintTip(
    'ext29-tip',
    '投票复盘快捷键提示',
    'F 全屏 · 1 下一关 · 2 上一页 · H 提示 · 点击空白收起',
    1260,
    186,
    540,
    30,
    'right',
  );

  const votedText = t({
    id: 'ext29-voted',
    name: '投票结果（动态文本）',
    x: 26,
    y: 356,
    width: 828,
    height: 56,
    text: "你的选择：{{fpq_poll_pick == 'A' ? 'A. 每日进度汇报与催办' : fpq_poll_pick == 'B' ? 'B. 周报数据汇总与推送' : fpq_poll_pick == 'C' ? 'C. 客户 / 学员跟进提醒' : fpq_poll_pick == 'D' ? 'D. 审批与报销流转' : '尚未投票'}}",
    background: { type: 'solid', color: C.mintSoft },
    radius: 14,
    padding: 4,
    style: { fontSize: 20, fontWeight: 800, color: C.mintDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const recText = t({
    id: 'ext29-rec',
    name: '规则建议（动态文本）',
    x: 26,
    y: 422,
    width: 828,
    height: 92,
    text: "推荐规则：{{fpq_poll_pick == 'A' ? '每天早上 9:00 → 查看未更新任务 → 提醒负责人并汇总进度' : fpq_poll_pick == 'B' ? '每周一 9:00 → 汇总本周完成数与按时率 → 推送周报到群' : fpq_poll_pick == 'C' ? '跟进任务到期前 1 天 → 提醒负责人 → 未跟进自动升级主管' : fpq_poll_pick == 'D' ? '提交审批 → 按金额匹配审批链 → 超时未审批自动催办' : '投票后显示：规则 = 触发 + 条件 + 动作，从你最想省时间的那件事开始。'}}",
    background: { type: 'solid', color: C.goldSoft },
    radius: 14,
    padding: 10,
    style: { fontSize: 17, fontWeight: 600, color: C.goldDeep, lineHeight: 1.55, wrap: true, valign: 'middle' },
  });
  const voteClip = animate(votedText, 'pop', { trigger: 'manual', duration: 360, name: '投票反馈' });
  const recClip = animate(recText, 'pop', { trigger: 'manual', duration: 360, name: '建议弹跳' });

  const pollDefs = [
    { key: 'A', label: 'A. 每日进度汇报与催办' },
    { key: 'B', label: 'B. 周报数据汇总与推送' },
    { key: 'C', label: 'C. 客户 / 学员跟进提醒' },
    { key: 'D', label: 'D. 审批与报销流转' },
  ];
  const pollButtons = pollDefs.map((def, i) => {
    const button = actionBtn({
      id: `ext29-vote-${def.key}`,
      name: `投票选项 ${def.key}`,
      label: def.label,
      x: 26,
      y: 94 + i * 64,
      width: 828,
      height: 56,
      icon: 'check',
      iconPosition: 'left',
      tone: 'ghost',
      fontSize: 21,
    });
    interact(button, 'click', [
      act.audio('fpq-chime-sparkle', false),
      act.setVar('fpq_poll_pick', def.key),
      act.play('ext29-voted', voteClip.id),
      act.play('ext29-rec', recClip.id),
    ]);
    addPressFeedback(button);
    withTip(button, 'ext29-tip');
    return button;
  });

  const resetVoteBtn = actionBtn({
    id: 'ext29-reset',
    name: '重新投票按钮',
    label: '重新投票',
    x: 26,
    y: 528,
    width: 240,
    height: 50,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 19,
  });
  interact(resetVoteBtn, 'click', [
    act.audio('fpq-chime-click', false),
    act.setVar('fpq_poll_pick', ''),
    act.play('ext29-voted', voteClip.id),
  ]);
  addPressFeedback(resetVoteBtn);
  withTip(resetVoteBtn, 'ext29-tip');

  const pollCard = group(
    [
      shape('roundRect', {
        id: 'ext29-poll-bg',
        name: '投票卡片底板',
        x: 0,
        y: 0,
        width: 880,
        height: 600,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'ext29-poll-title',
        name: '投票标题',
        x: 26,
        y: 14,
        width: 828,
        height: 40,
        text: '投票 · 你最想先自动化哪件事？',
        style: { fontSize: 23, fontWeight: 800, color: C.inkText, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'ext29-poll-sub',
        name: '投票说明',
        x: 26,
        y: 56,
        width: 828,
        height: 28,
        text: '选一项（可以重新投票），右侧会给出对应的规则建议。',
        style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...pollButtons,
      votedText,
      recText,
      resetVoteBtn,
      t({
        id: 'ext29-poll-note',
        name: '投票补充说明',
        x: 290,
        y: 538,
        width: 566,
        height: 34,
        text: '投票结果仅用于课堂讨论，不会上传到任何服务器。',
        style: { fontSize: 14, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ext29-poll', name: '投票卡片', x: 120, y: 232, width: 880, height: 600 },
  );

  const pollStepper = stepper({
    id: 'ext29-stepper',
    name: '30 天巩固计划步骤条',
    x: 1020,
    y: 232,
    width: 780,
    height: 380,
    orientation: 'vertical',
    activeIndex: 0,
    clickable: true,
    variableName: 'fpq_poll_week',
    steps: [
      { id: 'ext29-week-1', title: '第 1 周 · 先让数据进来', desc: '把 10 条重复任务导进看板，每天看 5 分钟', icon: 'download' },
      { id: 'ext29-week-2', title: '第 2 周 · 搭第一条规则', desc: '挑最痛的一件事，写清触发 → 条件 → 动作', icon: 'zap' },
      { id: 'ext29-week-3', title: '第 3 周 · 用数据调阈值', desc: '看周报与运行日志，调整阈值和责任人', icon: 'chartBar' },
      { id: 'ext29-week-4', title: '第 4 周 · 沉淀团队模板', desc: '把跑通的流程存成模板，分享给同事复制', icon: 'layers' },
    ],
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

  const weekText = t({
    id: 'ext29-weektext',
    name: '本周任务（动态文本）',
    x: 1020,
    y: 628,
    width: 780,
    height: 100,
    text: "本周任务：{{fpq_poll_week == '0' ? '第 1 周 · 先让数据进来：把 10 条重复任务导进看板，每天花 5 分钟看一次。' : fpq_poll_week == '1' ? '第 2 周 · 搭第一条规则：挑最痛的一件事，写清触发 → 条件 → 动作，先试运行。' : fpq_poll_week == '2' ? '第 3 周 · 用数据调阈值：看周报与运行日志，调整阈值和责任人。' : '第 4 周 · 沉淀团队模板：把跑通的流程存成模板，分享给同事复制。'}}",
    background: { type: 'solid', color: C.mintSoft },
    radius: 16,
    padding: 12,
    style: { fontSize: 18, fontWeight: 600, color: C.mintDeep, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });

  const threeCard = extCard({
    id: 'ext29-three',
    x: 1020,
    y: 744,
    width: 780,
    height: 130,
    title: '结课三问',
    body: '① 五步里哪一步最花时间？② 你最想自动化哪件事？③ 明天第一件事做什么？',
    icon: 'help',
    accent: C.goldDeep,
    tint: C.goldSoft,
    titleSize: 20,
    bodySize: 15,
  });

  const checkinHotspot = hotspot({
    id: 'ext29-hotspot',
    name: '热点 · 打卡建议',
    x: 1730,
    y: 750,
    width: 44,
    height: 44,
    label: '打卡建议',
    tip: '打卡建议：把 30 天计划写进你的看板，每周五花 5 分钟回看一次；完成四周后，你就有了一条真正在跑的自动化规则。',
    color: C.gold,
    labelColor: C.inkText,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext29', '投票与复盘 · 选一个你最想自动化的流程看规则建议，再点步骤条查看 30 天巩固计划。', 'ext29-tip');
  const footer = footerText('ext29-footer', '结课复盘 · 投票与 30 天巩固计划 · 投票仅用于课堂讨论，计划内容为教学建议');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    tip,
    pollCard,
    pollStepper,
    weekText,
    threeCard,
    checkinHotspot,
    ...nav,
    footer,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(num, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(tip, 'fadeIn');
  animate(pollCard, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 560 });
  animate(pollStepper, 'slideInRight', { startMode: 'delay', delay: 300, duration: 560 });
  animate(weekText, 'fadeIn', { startMode: 'delay', delay: 400 });
  animate(threeCard, 'riseIn', { startMode: 'delay', delay: 460 });
  animate(checkinHotspot, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(resetVoteBtn, 'riseIn', { startMode: 'delay', delay: 560 });
  pollButtons.forEach((button, i) => animate(button, 'riseIn', { startMode: 'delay', delay: 300 + i * 60 }));
  animate(nav[0], 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(nav[1], 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 640 });

  interact(p, 'pageEnter', [act.setVar('fpq_poll_pick', ''), act.setVar('fpq_poll_week', '0')]);
  extPageKeys(p, 'ext29-tip');

  richNotes(p, {
    minutes: 2,
    script:
      '最后一页先投票再复盘。左边投票：「你最想先自动化哪件事？」四个选项：A 每日进度汇报与催办、B 周报数据汇总与推送、C 客户或学员跟进提醒、D 审批与报销流转。点一个选项，下方会给出你的选择和对应的规则建议——比如选 A，规则就是「每天早上 9:00 → 查看未更新任务 → 提醒负责人并汇总进度」；选错了或想改，点「重新投票」就行。右边是 30 天巩固计划，点步骤条切换四周：第 1 周先让数据进来，把 10 条重复任务导进看板；第 2 周搭第一条规则；第 3 周用数据调阈值；第 4 周沉淀团队模板。下方「结课三问」请学员各自写下答案。下一页是结课挑战。',
    goal: '能选出一个最想自动化的流程并说出对应的规则结构，同时了解 30 天巩固计划的四步安排。',
    points: [
      '四类投票选项与对应规则：进度催办、周报推送、跟进提醒、审批流转；投票后显示你的选择与推荐规则。',
      '「重新投票」可以清空选择重新投；点选项与重置都有弹跳与星光音反馈。',
      '30 天计划四步：第 1 周让数据进来 → 第 2 周搭第一条规则 → 第 3 周调阈值 → 第 4 周沉淀模板。',
      '结课三问：哪一步最花时间、最想自动化哪件事、明天第一件事做什么。',
    ],
    question: '为什么建议「第 1 周先让数据进来」，而不是第一天就搭一堆规则？',
    answer: '没有真实数据，规则触发不了也验证不了效果；先把重复任务导进看板，看几天真实流转，再搭最痛的那条规则，成功率最高。',
    operation:
      '在左侧投票卡片中点击 A / B / C / D 之一，观察「你的选择」与「推荐规则」动态文本与弹跳反馈；点「重新投票」清空；点击右侧步骤条切换第 1–4 周，观察「本周任务」动态文本变化；点击「打卡建议」热点；按 F 全屏、按 H 显示提示、点击空白收起提示；按 1 进入第 30 页，按 2 返回上一页。',
    transition: '投票结束了，带上你的选择进入第 30 页：结课总结与 30 分钟挑战。',
    board: '复盘口诀：先让数据进来，再搭最痛的规则，用数据调阈值，沉淀成模板。',
  });
  return p;
}

// __PAGE_BUILDERS__

/** 创建「FlowPilot 快速上手：30 分钟落地第一个项目」内置模板项目 */
export function createFlowpilotQuickstartTemplate(): Project {
  const project = makeProject({
    name: 'FlowPilot 快速上手：30 分钟落地第一个项目',
    description:
      '面向 FlowPilot 新用户的产品上手与培训演示模板：深色控制台底配电光薄荷与纸白卡片，按“创建项目 → 拆解任务 → 搭建自动化 → 查看数据看板 → 发布与复盘”五步路径展开，共 30 页：10–16 页玩法工坊（打地鼠、翻牌、寻宝、排序、配对、分支），17–22 页行业实战（电商、商业汇报、教育、制造、财务），23–29 页高手进阶（模板 DIY、排错、集成、安全合规、规则拼装、投票复盘），第 30 页结课挑战；覆盖全部 21 类节点、四种节点事件与页面事件、15 种交互动作、动态文本、条件分支与内嵌 SVG / WAV 素材；全部数据与规则均为教学示例。',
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
      buildCh5Page(),
      buildWhackPage(),
      buildFlipPage(),
      buildHuntPage(),
      buildBuildPage(),
      buildMatchPage(),
      buildBranchPage(),
      buildCh6Page(),
      buildEcomPage(),
      buildRoiPage(),
      buildEduPage(),
      buildMfgPage(),
      buildFinPage(),
      buildCh7Page(),
      buildTemplatePage(),
      buildDebugPage(),
      buildIntegratePage(),
      buildSecurityPage(),
      buildWritePage(),
      buildPollPage(),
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
      // 第 5–7 章扩展玩法与行业实战变量
      ['fpq_whack_hits', '0'],
      ['fpq_flip_quiz', ''],
      ['fpq_hunt_found', '0'],
      ['fpq_build_order', ''],
      ['fpq_term_match', ''],
      ['fpq_branch_round', '1'],
      ['fpq_branch_score', '0'],
      ['fpq_branch_feedback', '等待第 1 幕选择'],
      ['fpq_ecom_quiz', ''],
      ['fpq_ecom_sim', '0'],
      ['fpq_roi_rules', '4'],
      ['fpq_roi_min', '6'],
      ['fpq_edu_quiz', ''],
      ['fpq_edu_stage', '0'],
      ['fpq_mfg_step', '0'],
      ['fpq_mfg_msg', '按顺序点击三张卡片：触发 → 条件 → 动作'],
      ['fpq_fin_amt', '1200'],
      ['fpq_fin_status', '未提交'],
      ['fpq_fin_stage', '0'],
      ['fpq_tpl_blank', ''],
      ['fpq_debug_quiz', ''],
      ['fpq_integ_status', '待测试'],
      ['fpq_sec_checks', '0'],
      ['fpq_write_cond', ''],
      ['fpq_write_act', ''],
      ['fpq_write_msg', '尚未试运行'],
      ['fpq_poll_pick', ''],
      ['fpq_poll_week', '0'],
    ),
    assets: buildFlowpilotAssets(),
  });

  // 游戏化后处理：FlowPilot 30 分钟上线训练营玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'classroom',
    findPages: ['fpq-page-hunt'],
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
      'fpq-page-overview': { index: '01', total: '08', title: '简报导览', subtitle: '5 分钟认识 FlowPilot' },
      'fpq-page-step1': { index: '02', total: '08', title: '任务舱 01', subtitle: '创建项目与导入任务' },
      'fpq-page-step2': { index: '03', total: '08', title: '任务舱 02', subtitle: '拆解任务与分配角色' },
      'fpq-page-step3': { index: '04', total: '08', title: '任务舱 03', subtitle: '搭建自动化规则' },
      'fpq-page-ch5': { index: '05', total: '08', title: '玩法工坊', subtitle: '6 个闯关小游戏练熟五步' },
      'fpq-page-ch6': { index: '06', total: '08', title: '行业实战', subtitle: '8 个行业的自动化场景' },
      'fpq-page-ch7': { index: '07', total: '08', title: '高手进阶', subtitle: '把 FlowPilot 用成团队习惯' },
      'fpq-page-summary': { index: '08', total: '08', title: '终局挑战', subtitle: '30 分钟挑战与总结' },
    },
    transitions: {
      'fpq-page-tour': 'slideLeft',
      'fpq-page-step4': 'zoom',
      'fpq-page-step5': 'flip',
      'fpq-page-eco': 'blinds',
      'fpq-page-whack': 'zoom',
      'fpq-page-flip': 'flip',
      'fpq-page-hunt': 'wipe',
      'fpq-page-build': 'slideUp',
      'fpq-page-match': 'push',
      'fpq-page-branch': 'circle',
      'fpq-page-ecom': 'slideLeft',
      'fpq-page-roi': 'slideDown',
      'fpq-page-edu': 'slideRight',
      'fpq-page-mfg': 'cube',
      'fpq-page-fin': 'zoom',
      'fpq-page-template': 'blinds',
      'fpq-page-debug': 'flip',
      'fpq-page-integrate': 'slideUp',
      'fpq-page-security': 'wipe',
      'fpq-page-write': 'slideDown',
      'fpq-page-poll': 'slideLeft',
    },
    practice: ['fpq-eco-quiz'],
    goalCard: {
      title: '目标：70 分钟从上手到实战',
      points: ['走完五步上手路径', '通过 6 个闯关小游戏', '完成 1 个行业场景演练'],
      minutes: 70,
      rewardPreview: '首个项目上线徽章',
    },
    hook: { text: '30 分钟上线第一个项目，从哪一步开始？', x: 1180, y: 606, width: 620, height: 64 },
  });
  return project;
}
