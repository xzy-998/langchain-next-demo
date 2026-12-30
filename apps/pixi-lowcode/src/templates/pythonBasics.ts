/**
 * 内置模板：Python 入门：条件与循环
 *
 * 初中信息技术编程入门互动课件：深蓝黑代码编辑器底色、Python 黄与薄荷绿点缀，
 * 30 页（约 72 分钟）从生活中的判断情境出发，依次讲清条件表达式、if / elif / else 分支、
 * for 循环、while 循环与 break / continue，再完成成绩等级评定、九九乘法表两个综合案例、
 * 调试排错与六关闯关练习；随后进入「代码闯关营」「生活中的程序」「终极挑战与复盘」三个扩展章节
 * （打地鼠算术、快问快答、代码拼图、Bug 猎人、循环追踪器、智能红绿灯、帧循环、成绩统计、
 * 素数与闰年、伪代码拆解、限时 BOSS 战、易错门诊、折半查找、学习打卡提醒器、技能盘点），
 * 最后以课堂小结与分层作业收尾。
 * 覆盖全部 21 类节点、全部节点事件与页面事件、全部交互动作，
 * 并内嵌 3 张原创 SVG 图示与 3 段 WAV 提示音；示例数据仅用于课堂教学演示。
 */

import type { ButtonNode, GroupNode, Page, Project, SceneNode, ShapeNode, TextNode } from '@/shared/types';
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
/** 代码编辑器深蓝黑 + Python 黄 + 薄荷绿 + 纸白 */
const C = {
  bg: '#0B1220',
  bg2: '#16233F',
  panel: '#16233F',
  panel2: '#1B2C4E',
  card: '#FFFFFF',
  cardAlt: '#F5F8FC',
  ink: '#0E1A2B',
  body: '#334155',
  muted: '#64748B',
  line: '#D9E2EE',
  track: '#E2E8F0',
  yellow: '#FFD43B',
  yellowDeep: '#E8B616',
  yellowInk: '#7A5B00',
  yellowSoft: '#FFF7D6',
  mint: '#3DDC97',
  mintDark: '#0E9F6E',
  mintInk: '#0B5A3E',
  mintSoft: '#DDF8EC',
  sky: '#5AB0FF',
  skyInk: '#1D4ED8',
  skySoft: '#E6F1FF',
  coral: '#FF7A59',
  coralInk: '#9A3412',
  coralSoft: '#FFE9E1',
  red: '#EF4444',
  onDark: '#F4F7FC',
  onDarkSoft: '#C3D0E4',
  onDarkMuted: '#8FA3BF',
  codeBg: '#0A1020',
  codeHead: '#14213A',
} as const;

const MONO = '"Cascadia Code", Consolas, "Courier New", monospace';
const cardShadow = { enabled: true, color: '#0E1A2B', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.08 };
const darkShadow = { enabled: true, color: '#050A14', blur: 30, offsetX: 0, offsetY: 14, opacity: 0.34 };

/** 按钮配色档位 */
type BtnTone = 'yellow' | 'mint' | 'navy' | 'plain' | 'ghost' | 'coral';
const BTN_TONES: Record<BtnTone, { background: string; hoverBackground: string; textColor: string; borderColor: string; borderWidth: number }> = {
  yellow: { background: C.yellow, hoverBackground: '#FFE066', textColor: '#0B1220', borderColor: C.yellow, borderWidth: 0 },
  mint: { background: C.mint, hoverBackground: '#5CE8AE', textColor: '#06331F', borderColor: C.mint, borderWidth: 0 },
  navy: { background: C.ink, hoverBackground: '#21365C', textColor: C.onDark, borderColor: C.ink, borderWidth: 0 },
  plain: { background: C.card, hoverBackground: '#EEF3FA', textColor: C.ink, borderColor: '#C9D5E5', borderWidth: 2 },
  ghost: { background: '#16263F', hoverBackground: '#1F3354', textColor: C.onDark, borderColor: '#3A5480', borderWidth: 2 },
  coral: { background: C.coral, hoverBackground: '#FF9377', textColor: '#FFFFFF', borderColor: C.coral, borderWidth: 0 },
};

/** 统一创建圆角按钮 */
function softBtn(input: {
  id: string;
  name?: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  icon?: string;
  iconPosition?: 'left' | 'right';
  tone?: BtnTone;
  fontSize?: number;
  radius?: number;
  hoverEffect?: 'none' | 'lift' | 'scale' | 'glow';
}): ButtonNode {
  const height = input.height ?? 54;
  const tone = BTN_TONES[input.tone ?? 'navy'];
  return btn({
    id: input.id,
    name: input.name ?? `${input.label}按钮`,
    x: input.x,
    y: input.y,
    width: input.width,
    height,
    label: input.label,
    icon: input.icon ?? '',
    iconPosition: input.iconPosition ?? 'left',
    hoverEffect: input.hoverEffect ?? 'lift',
    style: {
      ...tone,
      fontSize: input.fontSize ?? 19,
      fontWeight: 700,
      radius: input.radius ?? 14,
      paddingX: 18,
    },
  });
}

/** 为按钮添加按下缩放反馈：pressDown 播放手动片段，pressUp 复位 */
function addPressFeedback(node: ButtonNode): void {
  const clip = animate(node, 'pop', { trigger: 'manual', duration: 220 });
  interact(node, 'pressDown', [act.play(node.id, clip.id)]);
  interact(node, 'pressUp', [act.stop(node.id, clip.id, true)]);
}

/** 内容页页眉：强调条 + 栏目眉标 + 标题 + 页码 + 分隔线 */
function header(
  idBase: string,
  opts: { kicker: string; title: string; num: string; dark?: boolean },
): { bar: SceneNode; kicker: TextNode; title: TextNode; num: TextNode; rule: SceneNode } {
  const dark = opts.dark ?? false;
  const bar = shape('roundRect', {
    id: `${idBase}-bar`,
    name: '标题强调条',
    x: 96,
    y: 68,
    width: 8,
    height: 28,
    radius: 4,
    fill: { type: 'solid', color: dark ? C.yellow : C.yellowDeep },
  });
  const kicker = t({
    id: `${idBase}-kick`,
    name: '栏目眉标',
    x: 120,
    y: 64,
    width: 1400,
    height: 34,
    text: opts.kicker,
    style: {
      fontSize: 20,
      fontWeight: 700,
      color: dark ? C.yellow : C.yellowInk,
      letterSpacing: 3,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
  const title = t({
    id: `${idBase}-title`,
    name: '页面标题',
    x: 96,
    y: 108,
    width: 1500,
    height: 68,
    text: opts.title,
    style: {
      fontSize: 50,
      fontWeight: 800,
      color: dark ? C.onDark : C.ink,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.25,
    },
  });
  const num = t({
    id: `${idBase}-num`,
    name: '页码',
    x: 1624,
    y: 64,
    width: 200,
    height: 34,
    text: opts.num,
    style: {
      fontSize: 20,
      fontWeight: 700,
      color: dark ? C.onDarkMuted : C.muted,
      align: 'right',
      valign: 'middle',
      letterSpacing: 2,
      wrap: false,
      lineHeight: 1.3,
    },
  });
  const rule = shape('rect', {
    id: `${idBase}-rule`,
    name: '页眉分隔线',
    x: 96,
    y: 188,
    width: 1728,
    height: 2,
    fill: { type: 'solid', color: dark ? '#24395C' : C.line },
  });
  return { bar, kicker, title, num, rule };
}

/** 内容页页脚：分隔线 + 说明文字 */
function footer(idBase: string, text: string, dark = false): { rule: SceneNode; label: TextNode } {
  const rule = shape('rect', {
    id: `${idBase}-frule`,
    name: '页脚分隔线',
    x: 96,
    y: 986,
    width: 1728,
    height: 2,
    fill: { type: 'solid', color: dark ? '#24395C' : C.line },
  });
  const label = t({
    id: `${idBase}-foot`,
    name: '页脚说明',
    x: 96,
    y: 1000,
    width: 1620,
    height: 30,
    text,
    style: {
      fontSize: 17,
      fontWeight: 500,
      color: dark ? C.onDarkMuted : C.muted,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
  return { rule, label };
}

/** 统一的上一页 / 下一页导航按钮：下一页带按压缩放与双击提示音 */
function navPair(
  idBase: string,
  prevPage: string | null,
  nextPage: string | null,
  opts: { prevLabel?: string; nextLabel?: string; y?: number; prevX?: number; nextX?: number; nextWidth?: number } = {},
): ButtonNode[] {
  const y = opts.y ?? 896;
  const out: ButtonNode[] = [];
  if (prevPage) {
    const prev = softBtn({
      id: `${idBase}-prev`,
      name: '上一页按钮',
      label: opts.prevLabel ?? '上一页',
      x: opts.prevX ?? 96,
      y,
      width: 146,
      height: 54,
      icon: 'arrowLeft',
      tone: 'plain',
      fontSize: 19,
    });
    interact(prev, 'click', [act.goto(prevPage)]);
    out.push(prev);
  }
  if (nextPage) {
    const next = softBtn({
      id: `${idBase}-next`,
      name: '下一页按钮',
      label: opts.nextLabel ?? '下一页',
      x: opts.nextX ?? 260,
      y,
      width: opts.nextWidth ?? 196,
      height: 54,
      icon: 'arrowRight',
      iconPosition: 'right',
      tone: 'navy',
      fontSize: 19,
    });
    interact(next, 'click', [act.goto(nextPage)]);
    interact(next, 'doubleClick', [act.audio('py-audio-click', false)]);
    addPressFeedback(next);
    out.push(next);
  }
  return out;
}

// ---------------------------------------------------------------- 内嵌 SVG 图示与提示音
/** 封面插画：Python 代码窗口 + 终端运行结果（800×560） */
const TERMINAL_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560" width="800" height="560">
  <defs>
    <linearGradient id="cvBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#16233B"/>
      <stop offset="1" stop-color="#0A1221"/>
    </linearGradient>
    <linearGradient id="cvBar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#1D3054"/>
      <stop offset="1" stop-color="#14223C"/>
    </linearGradient>
    <linearGradient id="cvCode" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0C1629"/>
      <stop offset="1" stop-color="#0A1120"/>
    </linearGradient>
  </defs>
  <rect x="14" y="14" width="772" height="532" rx="30" fill="url(#cvBg)" stroke="#2B4269" stroke-width="3"/>
  <path d="M44 14H756A30 30 0 0 1 786 44V72H14V44A30 30 0 0 1 44 14Z" fill="url(#cvBar)"/>
  <circle cx="58" cy="44" r="10" fill="#FF5A5F"/>
  <circle cx="90" cy="44" r="10" fill="#FFD43B"/>
  <circle cx="122" cy="44" r="10" fill="#3DDC97"/>
  <rect x="160" y="24" width="158" height="40" rx="12" fill="#0C1629" stroke="#2B4269" stroke-width="2"/>
  <text x="178" y="51" font-family="'Cascadia Code',Consolas,monospace" font-size="20" font-weight="700" fill="#FFD43B">hello.py</text>
  <text x="648" y="51" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" fill="#8FA3BF">Python 3 · 运行中</text>

  <rect x="44" y="96" width="712" height="276" rx="20" fill="url(#cvCode)" stroke="#24395C" stroke-width="2"/>
  <g font-family="'Cascadia Code',Consolas,'Microsoft YaHei',monospace" font-size="20">
    <text x="70" y="138" fill="#4E6A91">1</text>
    <text x="104" y="138" fill="#6E8BB0"># 判断与循环初体验</text>
    <text x="70" y="176" fill="#4E6A91">2</text>
    <text x="104" y="176"><tspan fill="#7DD3FC">score</tspan><tspan fill="#DDE7F5"> = </tspan><tspan fill="#FFB86B">85</tspan></text>
    <text x="70" y="214" fill="#4E6A91">3</text>
    <text x="104" y="214"><tspan fill="#FF9F7A">if</tspan><tspan fill="#DDE7F5"> </tspan><tspan fill="#7DD3FC">score</tspan><tspan fill="#FFD43B"> &gt;= 60</tspan><tspan fill="#DDE7F5">:</tspan></text>
    <text x="70" y="252" fill="#4E6A91">4</text>
    <text x="104" y="252"><tspan fill="#DDE7F5">    </tspan><tspan fill="#3DDC97">print</tspan><tspan fill="#DDE7F5">(</tspan><tspan fill="#FFD43B">'及格'</tspan><tspan fill="#DDE7F5">)</tspan></text>
    <text x="70" y="290" fill="#4E6A91">5</text>
    <text x="104" y="290"><tspan fill="#FF9F7A">for</tspan><tspan fill="#DDE7F5"> </tspan><tspan fill="#7DD3FC">i</tspan><tspan fill="#DDE7F5"> </tspan><tspan fill="#FF9F7A">in</tspan><tspan fill="#DDE7F5"> </tspan><tspan fill="#3DDC97">range</tspan><tspan fill="#DDE7F5">(</tspan><tspan fill="#FFB86B">1</tspan><tspan fill="#DDE7F5">, </tspan><tspan fill="#FFB86B">4</tspan><tspan fill="#DDE7F5">):</tspan></text>
    <text x="70" y="328" fill="#4E6A91">6</text>
    <text x="104" y="328"><tspan fill="#DDE7F5">    </tspan><tspan fill="#3DDC97">print</tspan><tspan fill="#DDE7F5">(</tspan><tspan fill="#FFD43B">'第'</tspan><tspan fill="#DDE7F5">, i, </tspan><tspan fill="#FFD43B">'次'</tspan><tspan fill="#DDE7F5">)</tspan></text>
  </g>
  <rect x="566" y="114" width="164" height="36" rx="18" fill="#FFD43B" fill-opacity="0.14" stroke="#FFD43B" stroke-width="1.5"/>
  <text x="648" y="138" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" font-weight="700" fill="#FFD43B">条件判断</text>
  <rect x="566" y="160" width="164" height="36" rx="18" fill="#3DDC97" fill-opacity="0.12" stroke="#3DDC97" stroke-width="1.5"/>
  <text x="648" y="184" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" font-weight="700" fill="#3DDC97">循环重复</text>
  <rect x="566" y="206" width="164" height="36" rx="18" fill="#5AB0FF" fill-opacity="0.12" stroke="#5AB0FF" stroke-width="1.5"/>
  <text x="648" y="230" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" font-weight="700" fill="#5AB0FF">缩进 4 个空格</text>

  <rect x="44" y="386" width="712" height="126" rx="20" fill="#081120" stroke="#24395C" stroke-width="2"/>
  <circle cx="76" cy="416" r="7" fill="#3DDC97"/>
  <text x="94" y="422" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" font-weight="700" fill="#3DDC97">终端运行结果</text>
  <text x="76" y="456" font-family="'Cascadia Code',Consolas,'Microsoft YaHei',monospace" font-size="20" font-weight="700" fill="#FFD43B">&gt;&gt;&gt; 及格</text>
  <text x="76" y="488" font-family="'Cascadia Code',Consolas,'Microsoft YaHei',monospace" font-size="17" fill="#A9BBD6">第 1 次   第 2 次   第 3 次</text>
  <rect x="392" y="468" width="12" height="24" rx="3" fill="#3DDC97" fill-opacity="0.8"/>
  <text x="44" y="538" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" fill="#8FA3BF">score = 85 → score &gt;= 60 为 True → 打印「及格」→ for 循环再打印 3 次</text>
</svg>`;

/** 竖版 if / elif / else 判断流程图（440×620） */
const FLOW_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 620" width="440" height="620">
  <rect x="8" y="8" width="424" height="604" rx="26" fill="#FFFFFF" stroke="#D9E2EE" stroke-width="2"/>
  <text x="30" y="46" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="22" font-weight="800" fill="#0E1A2B">判断流程图</text>
  <text x="30" y="70" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="14" fill="#64748B">按分数从高到低依次判断</text>

  <rect x="152" y="88" width="136" height="40" rx="20" fill="#16233B"/>
  <text x="220" y="114" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" font-weight="700" fill="#F4F7FC">开始</text>
  <path d="M220 128 V150" stroke="#9DB0C9" stroke-width="3" fill="none" stroke-linecap="round"/>

  <polygon points="220,150 322,192 220,234 118,192" fill="#FFD43B" stroke="#B8890B" stroke-width="2.5"/>
  <text x="220" y="197" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" font-weight="800" fill="#0E1A2B">分数 &gt;= 90 ?</text>

  <path d="M118 192 H84 V236" stroke="#0E9F6E" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="98" y="182" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#0E9F6E">是</text>
  <rect x="34" y="236" width="100" height="44" rx="12" fill="#DDF8EC" stroke="#0E9F6E" stroke-width="2"/>
  <text x="84" y="264" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="800" fill="#0B5A3E">输出 A</text>

  <path d="M322 192 H354 V296 H320" stroke="#F97316" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="338" y="182" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#C2410C">否</text>

  <polygon points="220,254 320,296 220,338 120,296" fill="#FFD43B" stroke="#B8890B" stroke-width="2.5"/>
  <text x="220" y="301" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="800" fill="#0E1A2B">分数 &gt;= 80 ?</text>

  <path d="M120 296 H84 V340" stroke="#0E9F6E" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="98" y="286" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#0E9F6E">是</text>
  <rect x="34" y="340" width="100" height="44" rx="12" fill="#DDF8EC" stroke="#0E9F6E" stroke-width="2"/>
  <text x="84" y="368" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="800" fill="#0B5A3E">输出 B</text>

  <path d="M320 296 H354 V396 H320" stroke="#F97316" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="338" y="286" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#C2410C">否</text>

  <polygon points="220,354 320,396 220,438 120,396" fill="#FFD43B" stroke="#B8890B" stroke-width="2.5"/>
  <text x="220" y="401" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="800" fill="#0E1A2B">分数 &gt;= 60 ?</text>

  <path d="M120 396 H84 V440" stroke="#0E9F6E" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="98" y="386" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#0E9F6E">是</text>
  <rect x="34" y="440" width="100" height="44" rx="12" fill="#DDF8EC" stroke="#0E9F6E" stroke-width="2"/>
  <text x="84" y="468" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="800" fill="#0B5A3E">输出 C</text>

  <path d="M220 438 V466" stroke="#F97316" stroke-width="3" fill="none" stroke-linecap="round"/>
  <text x="236" y="456" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#C2410C">否</text>
  <rect x="160" y="466" width="120" height="44" rx="12" fill="#FFE9E1" stroke="#FF7A59" stroke-width="2"/>
  <text x="220" y="494" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="800" fill="#9A3412">输出 D</text>

  <path d="M84 484 V516 H354 V484 M220 510 V538" stroke="#9DB0C9" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="158" y="538" width="124" height="38" rx="19" fill="#16233B"/>
  <text x="220" y="563" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" font-weight="700" fill="#F4F7FC">结束</text>

  <g transform="rotate(-90 394 300)">
    <text x="394" y="300" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#C2410C">elif 接力判断</text>
  </g>
  <text x="220" y="598" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12.5" fill="#64748B">命中一个分支即停止，后面的 elif 与 else 全部跳过</text>
</svg>`;

/** 生成九九乘法表运行输出示意 SVG（880×300） */
function buildMulTableSvg(): string {
  const rows: string[] = [];
  for (let i = 1; i <= 9; i += 1) {
    const y = 100 + (i - 1) * 17.6;
    const cells: string[] = [];
    for (let j = 1; j <= i; j += 1) {
      const x = 44 + (j - 1) * 58;
      const highlight = j === i;
      cells.push(
        `<text x="${x}" y="${y.toFixed(1)}" font-family="'Cascadia Code',Consolas,monospace" font-size="14" font-weight="${highlight ? 700 : 500}" fill="${highlight ? '#FFD43B' : '#DDE7F5'}">${j}x${i}=${i * j}</text>`,
      );
    }
    rows.push(cells.join(''));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 300" width="880" height="300">
  <rect x="8" y="8" width="864" height="284" rx="22" fill="#0E1A2E" stroke="#24395C" stroke-width="2"/>
  <text x="32" y="42" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="20" font-weight="800" fill="#FFD43B">九九乘法表 · 运行输出</text>
  <text x="32" y="66" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" fill="#8FA3BF">外层 i 控制行，内层 j 控制列，end='  ' 让算式排在同一行</text>
  <rect x="36" y="${(100 + 2 * 17.6 - 13).toFixed(1)}" width="512" height="19" rx="6" fill="#FFD43B" fill-opacity="0.08"/>
  ${rows.join('\n  ')}
  <rect x="584" y="92" width="268" height="156" rx="16" fill="#16233B" stroke="#2B4269" stroke-width="2"/>
  <text x="604" y="122" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" fill="#8FA3BF">i = 3 的那一行</text>
  <text x="604" y="150" font-family="'Cascadia Code',Consolas,monospace" font-size="14" fill="#FFD43B">1x3=3   2x3=6   3x3=9</text>
  <text x="604" y="180" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" fill="#DDE7F5">内层 j 取 1、2、3</text>
  <text x="604" y="208" font-family="'Cascadia Code',Consolas,monospace" font-size="14" fill="#3DDC97">range(1, i + 1)</text>
  <text x="604" y="234" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" fill="#8FA3BF">全部一共 45 个算式</text>
  <text x="44" y="272" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13.5" fill="#8FA3BF">第 i 行打印 i 个算式，每行结束执行 print() 换行</text>
</svg>`;
}

/** 生成本模板内嵌素材：3 张原创 SVG 图示 + 3 段 WAV 提示音 */
function buildPythonAssets() {
  return [
    svgAsset({ id: 'py-asset-terminal', name: 'Python 代码窗口与终端运行示意.svg', svg: TERMINAL_SVG, width: 800, height: 560 }),
    svgAsset({ id: 'py-asset-flow', name: 'if-elif-else 判断流程图.svg', svg: FLOW_SVG, width: 440, height: 620 }),
    svgAsset({ id: 'py-asset-mul', name: '九九乘法表运行输出.svg', svg: buildMulTableSvg(), width: 880, height: 300 }),
    chimeAsset({ id: 'py-audio-success', name: '答对反馈提示音.wav', variant: 'success' }),
    chimeAsset({ id: 'py-audio-click', name: '按钮点击提示音.wav', variant: 'click' }),
    chimeAsset({ id: 'py-audio-sparkle', name: '通关闪耀提示音.wav', variant: 'sparkle' }),
  ];
}

// ---------------------------------------------------------------- 第 1 页：封面
function buildCoverPage(): Page {
  const p = page(
    'py-cover',
    '条件循环开场',
    { type: 'gradient', color: '#0A1020', color2: '#16233F', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeInOutCubic' },
  );

  // 代码编辑器网格装饰
  const gridChildren: SceneNode[] = [];
  for (let i = 1; i < 12; i += 1) {
    gridChildren.push(
      shape('rect', {
        id: `py-cv-grid-v${i}`,
        name: `网格竖线 ${i}`,
        x: i * 160 - 1,
        y: 0,
        width: 2,
        height: 1080,
        fill: { type: 'solid', color: C.sky, opacity: 0.05 },
      }),
    );
  }
  for (let j = 1; j < 5; j += 1) {
    gridChildren.push(
      shape('rect', {
        id: `py-cv-grid-h${j}`,
        name: `网格横线 ${j}`,
        x: 0,
        y: j * 216 - 1,
        width: 1920,
        height: 2,
        fill: { type: 'solid', color: C.sky, opacity: 0.05 },
      }),
    );
  }
  const grid = group(gridChildren, {
    id: 'py-cv-grid',
    name: '代码编辑器网格背景',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
  });

  const glow1 = shape('ellipse', {
    id: 'py-cv-glow1',
    name: '黄色光晕',
    x: 1220,
    y: 360,
    width: 620,
    height: 620,
    fill: { type: 'solid', color: C.yellow, opacity: 0.05 },
  });
  const glow2 = shape('ellipse', {
    id: 'py-cv-glow2',
    name: '薄荷光晕',
    x: 640,
    y: 680,
    width: 420,
    height: 420,
    fill: { type: 'solid', color: C.mint, opacity: 0.05 },
  });

  const bar = shape('roundRect', {
    id: 'py-cv-bar',
    name: '标题强调条',
    x: 120,
    y: 116,
    width: 10,
    height: 30,
    radius: 5,
    fill: { type: 'solid', color: C.yellow },
  });
  const kick = t({
    id: 'py-cv-kick',
    name: '封面栏目眉标',
    x: 146,
    y: 114,
    width: 900,
    height: 34,
    text: '初中信息技术 · 编程入门 · 第 1 课',
    style: { fontSize: 22, fontWeight: 700, color: C.yellow, letterSpacing: 4, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const title = t({
    id: 'py-cv-title',
    name: '封面主标题',
    x: 120,
    y: 184,
    width: 860,
    height: 260,
    text: 'Python 入门\n条件与循环',
    style: { fontSize: 84, fontWeight: 800, color: C.onDark, lineHeight: 1.22, wrap: false },
  });
  const num = t({
    id: 'py-cv-num',
    name: '页码 01',
    x: 1624,
    y: 64,
    width: 200,
    height: 34,
    text: '01 / 30',
    style: { fontSize: 20, fontWeight: 700, color: C.onDarkMuted, align: 'right', valign: 'middle', letterSpacing: 2, wrap: false, lineHeight: 1.3 },
  });
  const sub = t({
    id: 'py-cv-sub',
    name: '封面副标题',
    x: 120,
    y: 432,
    width: 860,
    height: 58,
    text: '让程序学会「做选择」与「重复做」',
    style: { fontSize: 34, fontWeight: 700, color: C.yellow, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const desc = t({
    id: 'py-cv-desc',
    name: '封面导语',
    x: 120,
    y: 510,
    width: 820,
    height: 96,
    text: '从红绿灯与天气的判断出发，读懂 if / elif / else 与 for、while 循环，亲手写出成绩等级评定与九九乘法表，再闯过调试排错与六关练习。',
    style: { fontSize: 23, fontWeight: 400, color: '#A9BBD6', lineHeight: 1.65 },
  });
  const meta = t({
    id: 'py-cv-meta',
    name: '封面课程规格',
    x: 120,
    y: 624,
    width: 860,
    height: 34,
    text: '本课共 30 页 · 约 72 分钟 · 3 张原创 SVG 图示 · 3 段内嵌提示音 · 8 个互动闯关',
    style: { fontSize: 19, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 三个核心概念标签
  const chipTexts = ['① 条件判断 if', '② 循环 for·while', '③ 调试与闯关'];
  const chipChildren: SceneNode[] = [];
  chipTexts.forEach((label, index) => {
    const x = index * 290;
    chipChildren.push(
      shape('roundRect', {
        id: `py-cv-chip-${index + 1}-bg`,
        name: `概念标签 ${index + 1} 底板`,
        x,
        y: 0,
        width: 280,
        height: 58,
        radius: 18,
        fill: { type: 'solid', color: '#16263F' },
        stroke: { color: '#2B4269', width: 2 },
      }),
      t({
        id: `py-cv-chip-${index + 1}-txt`,
        name: `概念标签 ${index + 1}`,
        x,
        y: 0,
        width: 280,
        height: 58,
        text: label,
        style: { fontSize: 18, fontWeight: 700, color: C.onDarkSoft, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    );
  });
  const chips = group(chipChildren, {
    id: 'py-cv-chips',
    name: '三个核心概念标签',
    x: 120,
    y: 690,
    width: 860,
    height: 58,
  });

  const art = img({
    id: 'py-cv-art',
    name: 'Python 代码窗口与终端运行插画',
    x: 1010,
    y: 170,
    width: 790,
    height: 554,
    assetId: 'py-asset-terminal',
    fit: 'contain',
    radius: 24,
    alt: '深蓝色代码编辑器窗口插画：标签页 hello.py 中有判断与循环六行示例代码，右侧标注「条件判断」「循环重复」「缩进 4 个空格」，下方终端依次显示「>>> 及格」与「第 1 次 第 2 次 第 3 次」。',
    border: { color: '#2B4269', width: 2, opacity: 1 },
    shadow: darkShadow,
  });

  const hot = hotspot({
    id: 'py-cv-hot',
    name: '热点 · 课程地图',
    x: 1464,
    y: 754,
    width: 54,
    height: 54,
    label: '课程地图',
    tip: '本课共 30 页：1 封面 → 2~9 判断与循环基础 → 10 六关闯关 → 11~17 代码闯关营（打地鼠算术、快问快答、代码拼图、Bug 猎人、循环追踪器）→ 18~23 生活中的程序 → 24~29 终极挑战与复盘 → 30 课堂小结。',
    color: C.yellow,
    labelColor: C.onDark,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 360,
  });

  const quickTip = t({
    id: 'py-cv-quick-tip',
    name: '快捷键提示条',
    x: 1000,
    y: 74,
    width: 600,
    height: 46,
    text: '快捷键：F 全屏 · 1 开始学习 · H 显示提示 · 点击空白处收起',
    visible: false,
    background: { type: 'solid', color: '#16263F' },
    radius: 23,
    padding: 4,
    style: { fontSize: 17, fontWeight: 600, color: C.yellow, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const startTip = t({
    id: 'py-cv-start-tip',
    name: '开始学习按钮悬停提示',
    x: 120,
    y: 758,
    width: 330,
    height: 36,
    text: '进入第 2 页：程序怎样「做判断」',
    visible: false,
    style: { fontSize: 17, fontWeight: 600, color: C.yellow, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const audioTip = t({
    id: 'py-cv-audio-tip',
    name: '提示音按钮悬停提示',
    x: 452,
    y: 758,
    width: 420,
    height: 36,
    text: '播放课堂提示音 · 双击可再听一次闪耀音',
    visible: false,
    style: { fontSize: 17, fontWeight: 600, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const start = softBtn({
    id: 'py-cv-start',
    name: '开始学习按钮',
    label: '开始学习',
    x: 120,
    y: 800,
    width: 300,
    height: 78,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'yellow',
    fontSize: 28,
    radius: 39,
  });
  const audioBtn = softBtn({
    id: 'py-cv-audio',
    name: '课堂提示音按钮',
    label: '提示音',
    x: 444,
    y: 800,
    width: 180,
    height: 78,
    icon: 'music',
    tone: 'ghost',
    fontSize: 23,
    radius: 39,
  });
  const fullBtn = softBtn({
    id: 'py-cv-full',
    name: '全屏演示按钮',
    label: '全屏演示',
    x: 648,
    y: 800,
    width: 220,
    height: 78,
    icon: 'monitor',
    tone: 'ghost',
    fontSize: 23,
    radius: 39,
  });

  const hint = t({
    id: 'py-cv-hint',
    name: '封面操作提示',
    x: 120,
    y: 900,
    width: 1100,
    height: 32,
    text: '点击「开始学习」进入第 2 页，也可按 1 键直达；展示时点「全屏演示」或按 F 键',
    style: { fontSize: 19, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const frule = shape('rect', {
    id: 'py-cv-frule',
    name: '封面页脚分隔线',
    x: 120,
    y: 990,
    width: 1680,
    height: 2,
    fill: { type: 'solid', color: '#24395C' },
  });
  const footLabel = t({
    id: 'py-cv-footer',
    name: '封面页脚',
    x: 120,
    y: 1004,
    width: 1680,
    height: 30,
    text: 'Python 入门：条件与循环 · 初中信息技术 · 编程入门 · 课堂互动课件',
    style: { fontSize: 18, fontWeight: 500, color: '#7F95B5', align: 'center', valign: 'middle', letterSpacing: 1, wrap: false, lineHeight: 1.3 },
  });

  add(p, grid, glow1, glow2, bar, kick, title, num, sub, desc, meta, chips, art, hot, quickTip, startTip, audioTip, start, audioBtn, fullBtn, hint, frule, footLabel);

  // 按钮交互：点击跳转、悬停提示、按压缩放、双击提示音
  interact(start, 'click', [act.goto('py-judge')]);
  interact(start, 'hoverEnter', [act.show('py-cv-start-tip', 'fade')]);
  interact(start, 'hoverLeave', [act.hide('py-cv-start-tip', 'fade')]);
  interact(start, 'doubleClick', [act.audio('py-audio-click', false)]);
  addPressFeedback(start);

  interact(audioBtn, 'click', [act.audio('py-audio-success', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  interact(audioBtn, 'hoverEnter', [act.show('py-cv-audio-tip', 'fade')]);
  interact(audioBtn, 'hoverLeave', [act.hide('py-cv-audio-tip', 'fade')]);

  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(fullBtn, 'doubleClick', [act.audio('py-audio-click', false)]);
  interact(fullBtn, 'hoverEnter', [act.show('py-cv-quick-tip', 'fade')]);
  interact(fullBtn, 'hoverLeave', [act.hide('py-cv-quick-tip', 'fade')]);
  addPressFeedback(fullBtn);

  interact(p, 'pageEnter', [act.wait(700), act.show('py-cv-quick-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('py-judge')], { key: '1' });
  interact(p, 'keyDown', [act.show('py-cv-quick-tip', 'pop')], { key: 'h' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'backgroundClick', [
    act.hide('py-cv-quick-tip', 'fade'),
    act.hide('py-cv-start-tip', 'fade'),
    act.hide('py-cv-audio-tip', 'fade'),
  ]);

  // 入场动画：强调条无动画，眉标为全页第一个入场片段（delay 起始）
  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(sub, 'riseIn');
  animate(desc, 'fadeIn');
  animate(meta, 'fadeIn');
  animate(chips, 'slideInLeft');
  animate(art, 'zoomIn', { duration: 640 });
  animate(art, 'float');
  animate(hot, 'fadeIn', { startMode: 'withPrev', delay: 220 });
  animate(start, 'pop');
  animate(audioBtn, 'fadeIn');
  animate(fullBtn, 'fadeIn');
  animate(hint, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    opening: true,
    script:
      '同学们好，欢迎来到《Python 入门：条件与循环》。前面我们已经认识了变量和 print 输出，今天要学的是让程序「会思考、会重复」的两件法宝——条件和循环。请看右侧的代码窗口：第 3 行 if score >= 60 就是判断，第 5 行 for i in range(1, 4) 就是循环，程序运行后在终端里打印出「及格」和三次「第几次」。这一课共 30 页，大约 72 分钟，我们会从生活中的红绿灯讲起，一步步写出成绩等级评定和九九乘法表，再经历调试排错与六关闯关，然后进入代码闯关营、生活中的程序和终极挑战三个新章节。点击「开始学习」或按数字键 1 进入下一页；投影上课时点「全屏演示」或按 F 键；点「提示音」可以试听课堂反馈音。',
    goal: '建立对「判断」与「循环」的直观认识，了解本课 30 页的学习路线、三个闯关新章节与课堂互动方式。',
    points: [
      '本课主题：让程序学会做选择（条件判断）和重复做（循环）。',
      '右侧插画对应两行关键代码：if 判断与 for 循环，以及终端运行结果。',
      '学会使用课堂互动：点击「开始学习」、按 1 跳页、按 F 全屏、按 H 显示提示。',
    ],
    question: '看到右侧代码里第 3 行和第 5 行，你觉得它们分别在做一件什么事？',
    answer: '第 3 行在判断分数是否达到 60 分，达到就打印「及格」；第 5 行让程序把「第几次」重复打印 3 遍，这就是循环。',
    operation: '点击「开始学习」进入第 2 页；双击「提示音」按钮可听到闪耀提示音；按 H 显示快捷键提示条，点击空白处收起。',
    transition: '生活里我们每天都在做判断，那程序是怎么做判断的呢？我们到第 2 页看一看。',
    board: '本课主线：条件表达式 → if / elif / else → for / while → 综合案例 → 调试 → 闯关。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 2 页：程序如何做判断
function buildJudgePage(): Page {
  const p = page(
    'py-judge',
    '程序如何做判断',
    { type: 'gradient', color: '#F4F7FB', color2: '#E7EFF8', angle: 135 },
    { type: 'slideLeft', duration: 520, easing: 'easeOutCubic' },
  );
  const hd = header('py-jg', { kicker: '第 2 页 · 生活情境与判断', title: '程序怎样「做判断」？', num: '02 / 30' });

  const lead = t({
    id: 'py-jg-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '生活中处处在做判断：先看条件，再选动作。程序里的 if 语句，就是把「看情况办事」写成规则。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 生活情境 ①：过马路看红绿灯
  const sceneA = group(
    [
      shape('roundRect', {
        id: 'py-jg-sa-bg',
        name: '红绿灯情境底板',
        x: 0,
        y: 0,
        width: 372,
        height: 300,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.line, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'py-jg-sa-tag',
        name: '情境 ① 标签',
        x: 24,
        y: 14,
        width: 200,
        height: 28,
        text: '生活情境 ①',
        style: { fontSize: 16, fontWeight: 700, color: C.yellowInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('roundRect', {
        id: 'py-jg-sa-house',
        name: '信号灯外壳',
        x: 26,
        y: 56,
        width: 82,
        height: 196,
        radius: 30,
        fill: { type: 'solid', color: '#16233B' },
      }),
      shape('ellipse', { id: 'py-jg-sa-red', name: '红灯', x: 42, y: 68, width: 50, height: 50, fill: { type: 'solid', color: '#FF5A5F' } }),
      shape('ellipse', { id: 'py-jg-sa-yellow', name: '黄灯', x: 42, y: 126, width: 50, height: 50, fill: { type: 'solid', color: C.yellow } }),
      shape('ellipse', { id: 'py-jg-sa-green', name: '绿灯', x: 42, y: 184, width: 50, height: 50, fill: { type: 'solid', color: C.mint } }),
      t({
        id: 'py-jg-sa-t1',
        name: '红灯规则',
        x: 128,
        y: 56,
        width: 228,
        height: 36,
        text: '红灯亮 → 停下',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-jg-sa-t2',
        name: '绿灯规则',
        x: 128,
        y: 98,
        width: 228,
        height: 36,
        text: '绿灯亮 → 通行',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-jg-sa-t3',
        name: '黄灯规则',
        x: 128,
        y: 140,
        width: 228,
        height: 36,
        text: '黄灯亮 → 等一等',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-jg-sa-cap',
        name: '红绿灯条件说明',
        x: 128,
        y: 190,
        width: 228,
        height: 28,
        text: '条件：灯的颜色',
        style: { fontSize: 17, fontWeight: 600, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'py-jg-scene-a', name: '生活情境 ① 过马路', x: 96, y: 252, width: 372, height: 300 },
  );

  // 生活情境 ②：出门看天气
  const sceneB = group(
    [
      shape('roundRect', {
        id: 'py-jg-sb-bg',
        name: '天气情境底板',
        x: 0,
        y: 0,
        width: 372,
        height: 300,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.line, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'py-jg-sb-tag',
        name: '情境 ② 标签',
        x: 24,
        y: 14,
        width: 200,
        height: 28,
        text: '生活情境 ②',
        style: { fontSize: 16, fontWeight: 700, color: C.skyInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      icon({
        id: 'py-jg-sb-cloud',
        name: '下雨图标',
        x: 26,
        y: 56,
        width: 82,
        height: 82,
        icon: 'cloud',
        color: C.skyInk,
        strokeWidth: 2.2,
        background: { type: 'solid', color: C.skySoft },
        radius: 22,
      }),
      icon({
        id: 'py-jg-sb-sun',
        name: '晴天图标',
        x: 26,
        y: 160,
        width: 82,
        height: 82,
        icon: 'sun',
        color: C.yellowDeep,
        strokeWidth: 2.2,
        background: { type: 'solid', color: C.yellowSoft },
        radius: 22,
      }),
      t({
        id: 'py-jg-sb-t1',
        name: '下雨规则',
        x: 128,
        y: 56,
        width: 228,
        height: 36,
        text: '下雨 → 记得带伞',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-jg-sb-t2',
        name: '晴天规则',
        x: 128,
        y: 100,
        width: 228,
        height: 36,
        text: '晴天 → 戴上帽子',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-jg-sb-t3',
        name: '大风规则',
        x: 128,
        y: 144,
        width: 228,
        height: 36,
        text: '大风 → 多穿外套',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-jg-sb-cap',
        name: '天气条件说明',
        x: 128,
        y: 190,
        width: 228,
        height: 28,
        text: '条件：天气情况',
        style: { fontSize: 17, fontWeight: 600, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'py-jg-scene-b', name: '生活情境 ② 看天气', x: 528, y: 252, width: 372, height: 300 },
  );

  const hotA = hotspot({
    id: 'py-jg-hot-a',
    name: '热点 · 看信号灯',
    x: 400,
    y: 494,
    width: 48,
    height: 48,
    label: '看信号灯',
    tip: "程序写法：if 灯 == '红'：停下；else：通行。条件成立时执行 if 里的语句，不成立就执行 else，两条路必走一条。",
    color: C.coral,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 330,
  });
  const hotB = hotspot({
    id: 'py-jg-hot-b',
    name: '热点 · 看天气',
    x: 832,
    y: 494,
    width: 48,
    height: 48,
    label: '看天气',
    tip: "程序写法：if 下雨：带伞；else：戴帽子。条件可以是一个比较表达式，也可以是一个变量。",
    color: C.sky,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 330,
  });

  // 判断流程图（形状拼装）
  const flow = group(
    [
      shape('roundRect', {
        id: 'py-jg-fl-bg',
        name: '流程图底板',
        x: 0,
        y: 0,
        width: 876,
        height: 500,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.line, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'py-jg-fl-title',
        name: '流程图标题',
        x: 32,
        y: 16,
        width: 480,
        height: 36,
        text: '判断流程图 · 过马路',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-jg-fl-sub',
        name: '流程图图例说明',
        x: 32,
        y: 54,
        width: 600,
        height: 26,
        text: '菱形是判断框：一条「是」出口，一条「否」出口',
        style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('ellipse', { id: 'py-jg-fl-start', name: '开始节点', x: 374, y: 90, width: 128, height: 46, fill: { type: 'solid', color: '#16233B' } }),
      t({
        id: 'py-jg-fl-start-t',
        name: '开始文字',
        x: 374,
        y: 90,
        width: 128,
        height: 46,
        text: '开始',
        style: { fontSize: 19, fontWeight: 700, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('rect', { id: 'py-jg-fl-l1', name: '开始连接线', x: 435, y: 136, width: 6, height: 26, fill: { type: 'solid', color: '#9DB0C9' } }),
      shape('diamond', {
        id: 'py-jg-fl-diamond',
        name: '判断框：灯是红色？',
        x: 330,
        y: 162,
        width: 216,
        height: 106,
        fill: { type: 'solid', color: C.yellow },
        stroke: { color: '#B8890B', width: 2, opacity: 1 },
      }),
      t({
        id: 'py-jg-fl-diamond-t',
        name: '判断条件文字',
        x: 330,
        y: 162,
        width: 216,
        height: 106,
        text: '灯是红色？',
        style: { fontSize: 23, fontWeight: 800, color: C.ink, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('rect', { id: 'py-jg-fl-hl', name: '是分支横线', x: 196, y: 210, width: 134, height: 6, fill: { type: 'solid', color: C.mintDark } }),
      shape('rect', { id: 'py-jg-fl-vl', name: '是分支竖线', x: 196, y: 210, width: 6, height: 68, fill: { type: 'solid', color: C.mintDark } }),
      shape('roundRect', {
        id: 'py-jg-fl-box-l',
        name: '是分支结果框',
        x: 112,
        y: 278,
        width: 180,
        height: 58,
        radius: 14,
        fill: { type: 'solid', color: C.mintSoft },
        stroke: { color: C.mintDark, width: 2, opacity: 1 },
      }),
      t({
        id: 'py-jg-fl-box-l-t',
        name: '是分支结果文字',
        x: 112,
        y: 278,
        width: 180,
        height: 58,
        text: '是 → 停下',
        style: { fontSize: 21, fontWeight: 700, color: C.mintInk, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-jg-fl-true',
        name: 'True 标注',
        x: 210,
        y: 178,
        width: 84,
        height: 26,
        text: 'True',
        style: { fontSize: 16, fontWeight: 700, color: C.mintDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('rect', { id: 'py-jg-fl-hr', name: '否分支横线', x: 542, y: 210, width: 134, height: 6, fill: { type: 'solid', color: C.coral } }),
      shape('rect', { id: 'py-jg-fl-vr', name: '否分支竖线', x: 676, y: 210, width: 6, height: 68, fill: { type: 'solid', color: C.coral } }),
      shape('roundRect', {
        id: 'py-jg-fl-box-r',
        name: '否分支结果框',
        x: 586,
        y: 278,
        width: 180,
        height: 58,
        radius: 14,
        fill: { type: 'solid', color: C.coralSoft },
        stroke: { color: C.coral, width: 2, opacity: 1 },
      }),
      t({
        id: 'py-jg-fl-box-r-t',
        name: '否分支结果文字',
        x: 586,
        y: 278,
        width: 180,
        height: 58,
        text: '否 → 通行',
        style: { fontSize: 21, fontWeight: 700, color: C.coralInk, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-jg-fl-false',
        name: 'False 标注',
        x: 552,
        y: 178,
        width: 84,
        height: 26,
        text: 'False',
        style: { fontSize: 16, fontWeight: 700, color: C.coral, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('rect', { id: 'py-jg-fl-vm1', name: '左侧汇合竖线', x: 196, y: 336, width: 6, height: 44, fill: { type: 'solid', color: '#9DB0C9' } }),
      shape('rect', { id: 'py-jg-fl-vm2', name: '右侧汇合竖线', x: 676, y: 336, width: 6, height: 44, fill: { type: 'solid', color: '#9DB0C9' } }),
      shape('rect', { id: 'py-jg-fl-hm', name: '汇合横线', x: 196, y: 374, width: 486, height: 6, fill: { type: 'solid', color: '#9DB0C9' } }),
      shape('rect', { id: 'py-jg-fl-vm3', name: '汇合下行线', x: 436, y: 374, width: 6, height: 24, fill: { type: 'solid', color: '#9DB0C9' } }),
      shape('ellipse', { id: 'py-jg-fl-end', name: '结束节点', x: 372, y: 398, width: 134, height: 46, fill: { type: 'solid', color: '#16233B' } }),
      t({
        id: 'py-jg-fl-end-t',
        name: '结束文字',
        x: 372,
        y: 398,
        width: 134,
        height: 46,
        text: '结束',
        style: { fontSize: 19, fontWeight: 700, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-jg-fl-foot',
        name: '流程图结论',
        x: 32,
        y: 454,
        width: 812,
        height: 32,
        text: '程序里，菱形对应 if / else：条件为 True 走一条路，为 False 走另一条路。',
        style: { fontSize: 17, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'py-jg-flow', name: '过马路判断流程图', x: 948, y: 252, width: 876, height: 500 },
  );

  // 判断三步总结
  const summary = group(
    [
      shape('roundRect', {
        id: 'py-jg-sm-bg',
        name: '判断三步底板',
        x: 0,
        y: 0,
        width: 876,
        height: 114,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.line, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'py-jg-sm-1-t',
        name: '第一步标题',
        x: 24,
        y: 10,
        width: 260,
        height: 32,
        text: '① 写条件',
        style: { fontSize: 20, fontWeight: 800, color: C.yellowInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-jg-sm-1-b',
        name: '第一步说明',
        x: 24,
        y: 46,
        width: 270,
        height: 56,
        text: '把判断写成表达式\n灯 == 红色',
        style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.45 },
      }),
      t({
        id: 'py-jg-sm-2-t',
        name: '第二步标题',
        x: 310,
        y: 10,
        width: 260,
        height: 32,
        text: '② 判真假',
        style: { fontSize: 20, fontWeight: 800, color: C.mintInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-jg-sm-2-b',
        name: '第二步说明',
        x: 310,
        y: 46,
        width: 270,
        height: 56,
        text: '结果只有两种\nTrue 或 False',
        style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.45 },
      }),
      t({
        id: 'py-jg-sm-3-t',
        name: '第三步标题',
        x: 596,
        y: 10,
        width: 260,
        height: 32,
        text: '③ 走分支',
        style: { fontSize: 20, fontWeight: 800, color: C.coralInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-jg-sm-3-b',
        name: '第三步说明',
        x: 596,
        y: 46,
        width: 270,
        height: 56,
        text: '成立走 if，不成立走 else\n两条路必走一条',
        style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.45 },
      }),
    ],
    { id: 'py-jg-summary', name: '判断三步总结卡', x: 948, y: 766, width: 876, height: 114 },
  );

  const flipA = flip({
    id: 'py-jg-flip-a',
    name: '翻转卡 · 条件是什么',
    x: 96,
    y: 568,
    width: 372,
    height: 256,
    radius: 22,
    titleSize: 26,
    bodySize: 18,
    hint: '点击翻面看程序写法',
    front: {
      title: '条件是什么？',
      body: '看到红灯你会停下来。这里的「条件」是什么？点击卡片翻到背面，看看它在程序里怎么表达。',
      background: C.card,
      color: C.ink,
      accent: C.yellowDeep,
    },
    back: {
      title: "条件：灯 == '红'",
      body: "if 灯 == '红':\n    停下\nelse:\n    通行",
      background: '#16233B',
      color: C.onDark,
      accent: C.yellow,
    },
    shadow: cardShadow,
  });
  const flipB = flip({
    id: 'py-jg-flip-b',
    name: '翻转卡 · if 与 else 怎么选',
    x: 528,
    y: 568,
    width: 372,
    height: 256,
    radius: 22,
    titleSize: 26,
    bodySize: 18,
    hint: '点击翻面看写法',
    front: {
      title: 'if 和 else 怎么选？',
      body: '晴天想出门，程序怎样决定带伞还是戴帽子？点击翻面看答案。',
      background: C.card,
      color: C.ink,
      accent: C.skyInk,
    },
    back: {
      title: '二选一：if / else',
      body: 'if 下雨:\n    带伞\nelse:\n    戴帽子',
      background: '#16233B',
      color: C.onDark,
      accent: C.mint,
    },
    shadow: cardShadow,
  });

  const hint = t({
    id: 'py-jg-hint',
    name: '本页互动提示',
    x: 96,
    y: 840,
    width: 804,
    height: 32,
    text: '点击热点看解释 · 点击卡片翻面 · 判断的结果只有 True / False',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const tip = t({
    id: 'py-jg-tip',
    name: '快捷键提示',
    x: 1160,
    y: 66,
    width: 440,
    height: 32,
    text: 'F 全屏 · H 提示 · R 重置 · 点击空白收起',
    visible: false,
    style: { fontSize: 16, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const audioBtn = softBtn({
    id: 'py-jg-audio',
    name: '提示音按钮',
    label: '提示音',
    x: 1658,
    y: 896,
    width: 162,
    height: 54,
    icon: 'music',
    tone: 'plain',
    fontSize: 18,
  });
  interact(audioBtn, 'click', [act.audio('py-audio-click', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  interact(audioBtn, 'hoverEnter', [act.show('py-jg-tip', 'fade')]);
  interact(audioBtn, 'hoverLeave', [act.hide('py-jg-tip', 'fade')]);

  const nav = navPair('py-jg', 'py-cover', 'py-cond');
  const ft = footer('py-jg', 'Python 入门：条件与循环 · 第 2 页 / 共 30 页 · 生活情境里的条件判断 · 按 F 全屏、按 1 进入下一页');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    sceneA,
    sceneB,
    hotA,
    hotB,
    flow,
    summary,
    flipA,
    flipB,
    hint,
    tip,
    ...nav,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(p, 'pageEnter', [act.wait(650), act.show('py-jg-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('py-cond')], { key: '1' });
  interact(p, 'keyDown', [act.show('py-jg-tip', 'pop')], { key: 'h' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'backgroundClick', [act.hide('py-jg-tip', 'fade')]);

  animate(hd.kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(hd.title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(sceneA, 'slideInLeft');
  animate(sceneB, 'riseIn');
  animate(hotA, 'fadeIn');
  animate(hotB, 'fadeIn');
  animate(flow, 'zoomIn', { duration: 620 });
  animate(summary, 'riseIn');
  animate(flipA, 'riseIn');
  animate(flipB, 'riseIn');
  animate(flipA, 'hoverLift');
  animate(flipB, 'hoverLift');
  animate(hint, 'fadeIn');
  animate(audioBtn, 'fadeIn');
  animate(nav[1], 'fadeIn');

  richNotes(p, {
    minutes: 3,
    script:
      '先看两个生活情境。过马路时，我们看信号灯：红灯亮就停下，绿灯亮就通行，黄灯亮就等一等——这里「灯的颜色」就是条件，不同的颜色对应不同的动作。出门前看天气也一样：下雨带伞，晴天戴帽子，大风多穿外套。程序做判断其实是同一件事：先写一个条件，判断它是真（True）还是假（False），再决定走哪一条分支。请看右侧流程图：菱形就是判断框，向右下这条线写着 False，表示条件不成立；向左下这条线写着 True，表示条件成立；两条路最后汇合到「结束」。点击左侧两个热点可以查看对应的程序写法，点击下方两张翻转卡片可以看到 if / else 的样子。请同学们注意：如果只有两种情况，用 if / else 就能写清楚；如果情况更多，就要用到下一页的比较运算符和 elif。',
    goal: '能说出「条件 → 判断真假 → 选择分支」的判断过程，并能读懂简单的判断流程图。',
    points: [
      '生活情境中的「条件」就是可以判断真假的一句话，例如「灯是红色」。',
      '流程图里菱形代表判断框，有「是 / True」与「否 / False」两条出口。',
      '程序用 if 处理条件成立的情况，用 else 处理条件不成立的情况。',
      '判断的结果只有 True 和 False 两种，没有「差不多」这种中间状态。',
    ],
    question: '过马路时黄灯亮了，你会怎么做？如果把它写进程序，应该放在 if、elif 还是 else 里？',
    answer: '黄灯要等一等，可以写成 elif 灯 == 黄: 等一等；因为红灯、黄灯、绿灯是三种情况，用多分支更合适。',
    operation: '依次点击两个热点查看程序写法；点击两张翻转卡片翻到背面看 if / else 示例；按 H 显示快捷键提示，点击空白处收起。',
    transition: '判断的条件要写成程序能看懂的样子，这就需要比较运算符。我们到第 3 页学习条件表达式。',
    board: '判断三步：写条件 → 判真假（True / False）→ 走分支。菱形 = 判断框。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 3 页：条件表达式
function buildConditionPage(): Page {
  const p = page(
    'py-cond',
    '条件表达式',
    { type: 'gradient', color: '#F6F8FC', color2: '#E9F1FA', angle: 140 },
    { type: 'slideUp', duration: 520, easing: 'easeOutCubic' },
  );
  const hd = header('py-cd', { kicker: '第 3 页 · 条件表达式', title: '用比较运算符写出条件', num: '03 / 30' });

  const lead = t({
    id: 'py-cd-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '比较运算符把一个「比较」写成表达式，结果只有 True 或 False；把表达式放进 if 后面，程序就能决定怎么走。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 左列：比较运算符表格
  const opTable = table({
    id: 'py-cd-table',
    name: '比较运算符速查表',
    x: 96,
    y: 252,
    width: 560,
    height: 276,
    columns: ['运算符', '含义', '示例', '结果'],
    rows: [
      ['==', '等于', '5 == 5', 'True'],
      ['!=', '不等于', '5 != 3', 'True'],
      ['>', '大于', '5 > 8', 'False'],
      ['<', '小于', '5 < 8', 'True'],
      ['>=', '大于或等于', '5 >= 5', 'True'],
      ['<=', '小于或等于', '8 <= 5', 'False'],
    ],
    columnWeights: [0.85, 1.25, 1.15, 0.8],
    style: {
      headerBg: '#16233B',
      headerColor: C.yellow,
      rowBg: '#FFFFFF',
      altRowBg: '#F5F8FC',
      borderColor: C.line,
      borderWidth: 1,
      textColor: C.ink,
      fontSize: 18,
      headerFontSize: 18,
      paddingX: 14,
      rowHeight: 40,
      headerHeight: 46,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const note = t({
    id: 'py-cd-note',
    name: '运算符小贴士',
    x: 96,
    y: 536,
    width: 560,
    height: 46,
    text: '小贴士：比较的结果是布尔值 True / False，可直接放进 if 的条件里。\n注意：判断相等用 ==，一个等号 = 是赋值。',
    style: { fontSize: 15, fontWeight: 500, color: C.muted, lineHeight: 1.5 },
  });

  // 左列下方：补全条件填空
  const condFill = fillBlank({
    id: 'py-cd-fill',
    name: '补全比较运算符填空',
    x: 96,
    y: 588,
    width: 560,
    height: 292,
    prefix: '补全条件',
    question: '补全条件：分数不低于 60 分，横线处填哪个比较运算符？',
    blanks: [
      { id: 'py-cd-blank-1', label: '第 1 空 · 比较运算符', placeholder: '如：>=', answers: ['>=', '≥'], width: 170 },
    ],
    explanation: '「不低于 60」即「大于或等于 60」，写作 >=；60 >= 60 的结果是 True。',
    correctText: '填对了！>= 表示大于或等于。',
    wrongText: '再想想：不低于 60 分，包含等于 60 分。',
    variableName: 'py_blank_cond',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      inputBg: '#F8FAFC',
      inputBorder: '#CBD5E1',
      focusColor: C.yellowDeep,
      accent: C.yellowDeep,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 20,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 中列：运算符与含义连线配对
  const opMatch = matching({
    id: 'py-cd-match',
    name: '运算符与含义连线配对',
    x: 680,
    y: 252,
    width: 560,
    height: 412,
    prompt: '连线配对：把运算符和它的含义连起来',
    leftTitle: '运算符',
    rightTitle: '含义',
    pairs: [
      { id: 'py-cd-pair-1', left: '==', right: '判断两边是否相等' },
      { id: 'py-cd-pair-2', left: '!=', right: '判断两边是否不相等' },
      { id: 'py-cd-pair-3', left: '>=', right: '左边大于或等于右边' },
      { id: 'py-cd-pair-4', left: '<=', right: '左边小于或等于右边' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'py_match_ops',
    explanation: '== 判断相等，!= 判断不相等，>= 是大于或等于，<= 是小于或等于；> 与 < 只比大小，不含等于。',
    correctText: '配对全对！运算符含义记住了。',
    wrongText: '还有配对不对，再检查一下两边的文字。',
    style: {
      promptColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      activeColor: '#FFF7D6',
      correctColor: C.mintDark,
      wrongColor: C.red,
      accent: C.yellowDeep,
      fontSize: 17,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 中列下方：赋值与相等的翻转卡
  const eqFlip = flip({
    id: 'py-cd-flip',
    name: '翻转卡 · 一个等号与两个等号',
    x: 680,
    y: 680,
    width: 560,
    height: 200,
    radius: 20,
    titleSize: 24,
    bodySize: 17,
    hint: '',
    front: {
      title: '5 = 5 是什么？',
      body: '在 Python 里写 5 = 5 会报错，这是为什么？点击卡片翻面找答案。',
      background: C.card,
      color: C.ink,
      accent: C.coral,
    },
    back: {
      title: '一个等号是赋值',
      body: 'x = 5 把 5 放进变量 x；5 == 5 才是比较两个值是否相等，结果为 True。',
      background: '#16233B',
      color: C.onDark,
      accent: C.yellow,
    },
    shadow: cardShadow,
  });

  // 右列：判断结果选择题
  const condQuiz = quiz({
    id: 'py-cd-quiz',
    name: '条件表达式结果选择题',
    x: 1264,
    y: 252,
    width: 560,
    height: 628,
    prefix: '随堂检测 · 第 1 题',
    question: '下面哪个条件表达式的结果是 True？',
    options: [
      { id: 'py-cd-quiz-opt-1', text: '5 = 5', correct: false },
      { id: 'py-cd-quiz-opt-2', text: '8 < 5', correct: false },
      { id: 'py-cd-quiz-opt-3', text: '5 >= 5', correct: true },
      { id: 'py-cd-quiz-opt-4', text: '3 != 3', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_q_compare',
    explanation: '>= 表示「大于或等于」，5 等于 5，条件成立，结果为 True。注意：一个等号 = 是赋值，两个等号 == 才是判断相等；3 != 3 为 False，8 < 5 也为 False。',
    correctText: '正确！5 >= 5 的结果是 True。',
    wrongText: '再检查一下：等于也算「大于或等于」。',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.yellowDeep,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 25,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const tip = t({
    id: 'py-cd-tip',
    name: '快捷键提示',
    x: 1160,
    y: 66,
    width: 440,
    height: 32,
    text: 'F 全屏 · H 速记卡 · R 重置 · 点击空白收起',
    visible: false,
    style: { fontSize: 16, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const memo = t({
    id: 'py-cd-memo',
    name: '本页速记卡 · 比较运算符',
    x: 560,
    y: 320,
    width: 820,
    height: 270,
    text: '本页速记 · 比较运算符\n== 相等　!= 不等　> 大于　< 小于　>= 大于或等于　<= 小于或等于\n比较表达式的结果只有 True 与 False 两种；一个等号 = 是赋值，两个等号 == 才是比较。\n把条件放进 if 后面时，记得在条件末尾补上英文冒号。',
    visible: false,
    background: { type: 'solid', color: '#FFFDF5' },
    radius: 20,
    padding: 22,
    shadow: cardShadow,
    style: { fontSize: 22, fontWeight: 600, color: C.ink, lineHeight: 1.7 },
  });

  const audioBtn = softBtn({
    id: 'py-cd-audio',
    name: '提示音按钮',
    label: '提示音',
    x: 1658,
    y: 896,
    width: 162,
    height: 54,
    icon: 'music',
    tone: 'plain',
    fontSize: 18,
  });
  interact(audioBtn, 'click', [act.audio('py-audio-click', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  interact(audioBtn, 'hoverEnter', [act.show('py-cd-tip', 'fade')]);
  interact(audioBtn, 'hoverLeave', [act.hide('py-cd-tip', 'fade')]);

  const nav = navPair('py-cd', 'py-judge', 'py-if');
  const ft = footer('py-cd', 'Python 入门：条件与循环 · 第 3 页 / 共 30 页 · 条件表达式与比较运算符 · 按 H 可查看本页速记卡');

  add(p, hd.bar, hd.kicker, hd.title, hd.num, hd.rule, lead, opTable, note, condFill, opMatch, eqFlip, condQuiz, tip, memo, ...nav, audioBtn, ft.rule, ft.label);

  interact(p, 'pageEnter', [act.wait(500), act.show('py-cd-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('py-if')], { key: '2' });
  interact(p, 'keyDown', [act.toggle('py-cd-memo', 'pop')], { key: 'h' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'backgroundClick', [act.hide('py-cd-tip', 'fade'), act.hide('py-cd-memo', 'fade')]);

  animate(hd.kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(hd.title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(opTable, 'slideInLeft');
  animate(note, 'fadeIn');
  animate(condFill, 'slideInLeft');
  animate(opMatch, 'zoomIn', { duration: 600 });
  animate(eqFlip, 'riseIn');
  animate(eqFlip, 'hoverLift');
  animate(condQuiz, 'slideInRight');
  animate(audioBtn, 'fadeIn');
  animate(nav[1], 'fadeIn');

  richNotes(p, {
    minutes: 4,
    script:
      '要写出条件，先要学会比较运算符。请看左边这张速查表：== 表示等于，!= 表示不等于，> 表示大于，< 表示小于，>= 表示大于或等于，<= 表示小于或等于。大家会发现，每一个比较表达式算出来的结果只有两种：True（真）或 False（假）。比如 5 == 5 是 True，5 > 8 是 False，8 <= 5 也是 False。这里最容易出错的是「一个等号」和「两个等号」：在 Python 里，一个等号 = 是赋值，意思是把右边的值放进左边的变量；两个等号 == 才是比较两边是否相等。请点击中间的四组连线，把运算符和含义配起来；再在左下方补全条件：分数「不低于 60 分」就是大于或等于 60，应填 >=；最后完成右侧选择题，看看哪个表达式的结果是 True。按 H 键可以调出本页速记卡，方便复习。',
    goal: '认识六种比较运算符，能判断简单表达式的结果是 True 还是 False，并能补全生活中的条件。',
    points: [
      '六种比较运算符：==、!=、>、<、>=、<=，各自含义要能对号入座。',
      '比较表达式的结果只有 True 和 False 两种，可直接作为 if 的条件。',
      '一个等号 = 是赋值，两个等号 == 才是判断相等，不能混用。',
      '「不低于」「至少」「不少于」都对应 >=，「不超过」「至多」都对应 <=。',
    ],
    question: '分数「不低于 60 分」应该写成哪个条件？如果写成 score > 60，60 分会不会被判为及格？',
    answer: '应写成 score >= 60；如果写成 score > 60，60 分本身不满足条件，就会被判为不及格，所以一定要用 >=。',
    operation: '先点左侧连线配对，再在填空题输入 >= 后点「提交检查」，最后做右侧选择题；按 H 显示速记卡，点击空白处收起。',
    transition: '有了条件表达式，就可以把它放进 if 语句里，让程序选择走哪条路。我们到第 4 页学习 if / elif / else。',
    board: '运算符六兄弟：== != > < >= <=；结果只有 True / False；= 赋值、== 比较。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 4 页：if / elif / else
function buildIfPage(): Page {
  const p = page(
    'py-if',
    'if / elif / else 分支',
    { type: 'gradient', color: '#F4F7FB', color2: '#E6EEF8', angle: 130 },
    { type: 'zoom', duration: 520, easing: 'easeOutCubic' },
  );
  const hd = header('py-if', { kicker: '第 4 页 · 分支结构', title: 'if / elif / else：让程序走不同的路', num: '04 / 30' });

  const lead = t({
    id: 'py-if-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: 'if 先判断第一个条件；不成立时 elif 依次接力；全部不成立才执行 else。三种写法，对应三种选择方式。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 左列上：三种分支写法标签页
  const branchTabs = tabs({
    id: 'py-if-tabs',
    name: '三种分支写法标签页',
    x: 96,
    y: 252,
    width: 620,
    height: 292,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'py-if-tab-1',
        label: '基础 if',
        title: '单分支：满足才执行',
        body: '条件为 True 才执行缩进的语句；为 False 直接跳过。\n适合「满足条件才做一件事」：分数达到 60 分就打印「及格」。',
        icon: 'check',
      },
      {
        id: 'py-if-tab-2',
        label: 'if / else',
        title: '双分支：二选一',
        body: '条件成立走 if，不成立走 else，两条路必走一条。\n适合「二选一」：及格打印「及格」，否则打印「继续加油」。',
        icon: 'layers',
      },
      {
        id: 'py-if-tab-3',
        label: 'elif 多分支',
        title: '多分支：逐个判断',
        body: '从上往下依次判断，命中一个就停止，后面的 elif 与 else 全部跳过。\n适合「多档分类」：A、B、C、D 四个等级。',
        icon: 'list',
      },
    ],
    style: {
      accent: C.yellowDeep,
      cardBg: C.card,
      cardBorder: C.line,
      tabBg: '#EEF3FA',
      activeTabColor: C.yellowInk,
      tabColor: C.muted,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 20,
      fontSize: 18,
      titleSize: 23,
      tabSize: 17,
    },
    shadow: cardShadow,
  });

  // 左列下：多分支成绩等级代码块
  const gradeCode = codeBlock({
    id: 'py-if-code',
    name: '成绩等级多分支代码块',
    x: 96,
    y: 560,
    width: 620,
    height: 320,
    language: 'python',
    filename: 'grade_if.py',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [4, 6],
    code: [
      'score = 85',
      'if score >= 90:',
      "    print('A')",
      'elif score >= 80:',
      "    print('B')",
      'elif score >= 60:',
      "    print('C')",
      'else:',
      "    print('D')",
    ].join('\n'),
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: '#A9C4E8',
      textColor: '#E4ECF9',
      lineNumberColor: '#4E6A91',
      accent: C.yellow,
      fontSize: 17,
      lineHeight: 1.45,
      radius: 16,
      padding: 16,
    },
    shadow: cardShadow,
  });

  // 中列上：预测输出选择题
  const ifQuiz = quiz({
    id: 'py-if-quiz',
    name: '分支输出预测选择题',
    x: 740,
    y: 252,
    width: 600,
    height: 460,
    prefix: '预测输出 · 第 2 题',
    question: '分数是 85 时，这段程序会打印什么？',
    options: [
      { id: 'py-if-quiz-opt-1', text: 'A（90 分及以上）', correct: false },
      { id: 'py-if-quiz-opt-2', text: 'B（80～89 分）', correct: true },
      { id: 'py-if-quiz-opt-3', text: 'C（60～79 分）', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_q_if',
    explanation: '85 分不满足 >= 90，但满足 elif score >= 80，于是打印 B；命中之后就不再检查后面的 elif 与 else。',
    correctText: '正确！命中 elif score >= 80 这一支。',
    wrongText: '再按顺序读一遍：先看 >= 90，再看 >= 80。',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.yellowDeep,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 26,
      radius: 20,
    },
    shadow: cardShadow,
  });

  // 中列下：分支执行流程步骤条
  const execStep = stepper({
    id: 'py-if-step',
    name: '分支执行流程步骤条',
    x: 740,
    y: 724,
    width: 600,
    height: 156,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'py_step',
    steps: [
      { id: 'py-if-step-1', title: '看条件', desc: '从上往下\n逐条判断', icon: 'search' },
      { id: 'py-if-step-2', title: '判真假', desc: '计算表达式\n得到 T / F', icon: 'target' },
      { id: 'py-if-step-3', title: '走分支', desc: '只执行\n命中的一段', icon: 'arrowRight' },
      { id: 'py-if-step-4', title: '继续往下', desc: '整个 if 之后\n继续执行', icon: 'play' },
    ],
    style: {
      accent: C.yellowDeep,
      doneColor: C.mintDark,
      lineColor: '#C7D2E1',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: '#F5F8FC',
      borderColor: C.line,
      titleSize: 17,
      descSize: 13,
      radius: 14,
    },
    shadow: cardShadow,
  });

  // 右列：竖版判断流程图 SVG
  const flowArt = img({
    id: 'py-if-flow-art',
    name: 'if-elif-else 判断流程图',
    x: 1364,
    y: 252,
    width: 460,
    height: 520,
    assetId: 'py-asset-flow',
    fit: 'contain',
    radius: 20,
    alt: '竖版 if / elif / else 判断流程图：从开始进入第一个菱形「分数 >= 90 ?」，成立输出 A，否则依次判断「分数 >= 80 ?」「分数 >= 60 ?」，分别输出 B、C，全部不成立时输出 D，最后汇合到结束。',
    border: { color: C.line, width: 2, opacity: 1 },
    shadow: cardShadow,
  });
  const flowHot = hotspot({
    id: 'py-if-hot',
    name: '热点 · elif 接力',
    x: 1568,
    y: 470,
    width: 48,
    height: 48,
    label: 'elif 接力',
    tip: 'elif 只有在前面的条件全部不成立时才会检查；一旦某个 elif 命中，后面的 elif 和 else 都会被跳过，这就叫「命中即停」。',
    color: C.yellowDeep,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 300,
  });
  const flowNote = t({
    id: 'py-if-note',
    name: '流程图读图要点',
    x: 1364,
    y: 784,
    width: 460,
    height: 92,
    text: '读图要点：多个 elif 从上往下判断，命中一个就停止；最后的 else 是「兜底」，前面的条件都不成立时才执行。',
    style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.55 },
  });

  const tip = t({
    id: 'py-if-tip',
    name: '快捷键提示',
    x: 1160,
    y: 66,
    width: 440,
    height: 32,
    text: 'F 全屏 · H 速记卡 · R 重置 · 点击空白收起',
    visible: false,
    style: { fontSize: 16, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const memo = t({
    id: 'py-if-memo',
    name: '本页速记卡 · 分支三兄弟',
    x: 520,
    y: 310,
    width: 880,
    height: 280,
    text: '本页速记 · 分支三兄弟\nif：条件为 True 才执行；if / else：二选一；if / elif / else：多选一。\nelif 可以写多个，从上往下依次判断，命中即停；else 最多写一个，放在最后兜底。\n注意：每个条件后面都要有英文冒号，缩进的语句都属于这个分支。',
    visible: false,
    background: { type: 'solid', color: '#FFFDF5' },
    radius: 20,
    padding: 22,
    shadow: cardShadow,
    style: { fontSize: 22, fontWeight: 600, color: C.ink, lineHeight: 1.7 },
  });

  const audioBtn = softBtn({
    id: 'py-if-audio',
    name: '提示音按钮',
    label: '提示音',
    x: 1658,
    y: 896,
    width: 162,
    height: 54,
    icon: 'music',
    tone: 'plain',
    fontSize: 18,
  });
  interact(audioBtn, 'click', [act.audio('py-audio-success', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('py-audio-click', false)]);
  interact(audioBtn, 'hoverEnter', [act.show('py-if-tip', 'fade')]);
  interact(audioBtn, 'hoverLeave', [act.hide('py-if-tip', 'fade')]);
  addPressFeedback(audioBtn);

  const nav = navPair('py-if', 'py-cond', 'py-for');
  const ft = footer('py-if', 'Python 入门：条件与循环 · 第 4 页 / 共 30 页 · if / elif / else 分支结构 · 按 H 可查看本页速记卡');

  add(p, hd.bar, hd.kicker, hd.title, hd.num, hd.rule, lead, branchTabs, gradeCode, ifQuiz, execStep, flowArt, flowHot, flowNote, tip, memo, ...nav, audioBtn, ft.rule, ft.label);

  interact(p, 'pageEnter', [act.wait(600), act.show('py-if-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('py-for')], { key: '3' });
  interact(p, 'keyDown', [act.toggle('py-if-memo', 'pop')], { key: 'h' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'backgroundClick', [act.hide('py-if-tip', 'fade'), act.hide('py-if-memo', 'fade')]);

  animate(hd.kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(hd.title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(branchTabs, 'slideInLeft');
  animate(gradeCode, 'riseIn');
  animate(ifQuiz, 'zoomIn', { duration: 600 });
  animate(execStep, 'fadeIn');
  animate(flowArt, 'slideInRight');
  animate(flowHot, 'fadeIn', { startMode: 'withPrev', delay: 260 });
  animate(flowNote, 'fadeIn');
  animate(audioBtn, 'fadeIn');
  animate(nav[1], 'fadeIn');

  richNotes(p, {
    minutes: 4,
    script:
      '这一页我们来认识分支结构的三兄弟：if、else 和 elif。先看左上的标签页：基础 if 是单分支，条件为 True 才执行缩进的语句；if / else 是双分支，两条路必走一条；elif 多分支可以有很多档，从上往下依次判断。再看左下角的成绩程序：分数是 85，第 2 行判断 score >= 90 不成立，继续往下；第 4 行 elif score >= 80 成立，就执行第 5 行打印 B，并且直接跳过后面所有的 elif 和 else，这就叫「命中即停」。请同学们猜一猜，这段程序会打印什么？在中间的选择题里选一选。然后点一点下方的步骤条，按「看条件 → 判真假 → 走分支 → 继续往下」的顺序说一遍执行过程。右边是竖版流程图，点击热点可以再看一遍 elif 的规则。特别注意：每个条件后面都要写英文冒号，缩进的代码才属于这个分支。',
    goal: '理解 if、if / else 与 if / elif / else 三种分支结构的差别，能按顺序跟踪一段多分支代码的执行过程。',
    points: [
      'if 是单分支，条件为 True 才执行；if / else 是二选一的双分支。',
      'elif 多分支从上往下依次判断，命中一个就停止，后面的分支全部跳过。',
      'else 是兜底分支，最多写一个，放在最后，前面条件都不成立才执行。',
      '每个条件后面都要写英文冒号，冒号下一行的语句要缩进 4 个空格。',
    ],
    question: '如果把分数改成 95，这段程序会打印什么？如果把分数改成 59 呢？',
    answer: '95 分满足第一个 if score >= 90，打印 A；59 分前面所有条件都不成立，执行 else，打印 D。',
    operation: '切换左上三个标签页阅读三种写法；在中间选择题里选择预测输出；点击下方步骤条逐格查看执行流程；点击流程图上的热点查看 elif 规则。',
    transition: '如果一个动作要重复很多遍，总不能把同一行代码抄十遍吧？这就需要循环。我们到第 5 页认识 for 循环。',
    board: '分支三兄弟：if 单分支；if / else 二选一；if / elif / else 多选一，命中即停，else 兜底。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 5 页：for 循环初体验
function buildForPage(): Page {
  const p = page(
    'py-for',
    'for 循环初体验',
    { type: 'gradient', color: '#F6F8FC', color2: '#EAF4F1', angle: 135 },
    { type: 'circle', duration: 560, easing: 'easeInOutCubic' },
  );
  const hd = header('py-for', { kicker: '第 5 页 · for 循环', title: 'for 循环：把一件事重复做 N 次', num: '05 / 30' });

  const lead = t({
    id: 'py-for-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: 'for 循环按顺序取出列表或 range 里的每个元素，执行一遍循环体；range(1, n + 1) 会生成 1 到 n 的整数。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 左列上：for 循环代码块
  const forCode = codeBlock({
    id: 'py-for-code',
    name: 'for 循环累加示例代码块',
    x: 96,
    y: 252,
    width: 820,
    height: 356,
    language: 'python',
    filename: 'for_demo.py',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [4, 5],
    code: [
      '# for 循环：把 1 到 n 的数依次加起来',
      'n = 5',
      'total = 0',
      'for i in range(1, n + 1):',
      '    total = total + i',
      "    print('第', i, '次，当前和 =', total)",
      "print('最终结果：', total)",
    ].join('\n'),
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: '#A9C4E8',
      textColor: '#E4ECF9',
      lineNumberColor: '#4E6A91',
      accent: C.yellow,
      fontSize: 19,
      lineHeight: 1.55,
      radius: 16,
      padding: 18,
    },
    shadow: cardShadow,
  });

  // 左列下：循环累加柱状图
  const forChart = chart({
    id: 'py-for-chart',
    name: '循环累加结果柱状图',
    x: 96,
    y: 620,
    width: 820,
    height: 260,
    chartType: 'bar',
    title: '循环累加结果（示例：n = 5）',
    categories: ['1 次', '2 次', '3 次', '4 次', '5 次'],
    series: [{ name: '累加和 total', values: [1, 3, 6, 10, 15], color: C.yellowDeep }],
    options: {
      palette: [C.yellowDeep, C.mintDark, C.sky, C.coral],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 16,
      smooth: true,
      pointRadius: 4,
      valuePrefix: '',
      valueSuffix: '',
      fontSize: 14,
      titleSize: 20,
      titleColor: C.ink,
      textColor: C.muted,
      axisColor: '#CBD5E1',
      gridColor: '#E7EEF6',
      barRadius: 8,
      donutInner: 0.58,
      background: '',
      radius: 18,
      padding: 18,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 右列上：循环次数滑块面板
  const sliderPanel = group(
    [
      shape('roundRect', {
        id: 'py-for-panel-bg',
        name: '滑块面板底板',
        x: 0,
        y: 0,
        width: 876,
        height: 300,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.line, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'py-for-panel-title',
        name: '滑块面板标题',
        x: 28,
        y: 14,
        width: 520,
        height: 34,
        text: '拖动滑块：设置循环次数 n',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-for-panel-sub',
        name: '滑块面板说明',
        x: 28,
        y: 50,
        width: 560,
        height: 26,
        text: '示例：range(1, n + 1) 会生成 1 到 n 的整数',
        style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-for-count',
        name: '动态文本 · 循环次数',
        x: 540,
        y: 10,
        width: 310,
        height: 48,
        text: '循环次数：{{py_times}} 次',
        style: { fontSize: 28, fontWeight: 800, color: C.yellowInk, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'py-for-panel', name: '循环次数滑块面板', x: 948, y: 252, width: 876, height: 300 },
  );

  const forSlider = slider({
    id: 'py-for-slider',
    name: '循环次数滑块',
    x: 976,
    y: 340,
    width: 820,
    height: 104,
    label: '循环次数 n',
    min: 1,
    max: 10,
    step: 1,
    value: 5,
    unit: '次',
    decimals: 0,
    showValue: true,
    variableName: 'py_times',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.yellowDeep,
    thumbColor: '#16233B',
    textColor: C.ink,
    fontSize: 20,
  });

  const runBtn = softBtn({
    id: 'py-for-run',
    name: '运行循环按钮',
    label: '运行循环',
    x: 976,
    y: 460,
    width: 216,
    height: 58,
    icon: 'play',
    tone: 'yellow',
    fontSize: 21,
  });
  const levelText = t({
    id: 'py-for-level',
    name: '动态文本 · 当前难度',
    x: 1212,
    y: 460,
    width: 280,
    height: 58,
    text: '难度：{{py_level}}',
    background: { type: 'solid', color: C.yellowSoft },
    radius: 29,
    padding: 4,
    style: { fontSize: 21, fontWeight: 700, color: C.yellowInk, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const loopText = t({
    id: 'py-for-loop',
    name: '动态文本 · 循环次数与累加和',
    x: 1508,
    y: 460,
    width: 288,
    height: 58,
    text: '共执行 {{py_times}} 次',
    style: { fontSize: 21, fontWeight: 700, color: C.mintInk, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const hoverTip = t({
    id: 'py-for-hover',
    name: '运行循环按钮悬停提示',
    x: 976,
    y: 524,
    width: 820,
    height: 26,
    text: '点击「运行循环」后，程序会按 n 值给出难度提示并播放提示音',
    visible: false,
    style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 三档难度提示条（按 py_times 分支显隐）
  const tipLow = t({
    id: 'py-for-tip-low',
    name: '基础模式提示条',
    x: 948,
    y: 566,
    width: 876,
    height: 52,
    text: '基础模式：n ≤ 4，循环体执行 {{py_times}} 次，慢慢数一数 i 的变化。',
    visible: false,
    background: { type: 'solid', color: C.mintSoft },
    radius: 16,
    padding: 4,
    style: { fontSize: 19, fontWeight: 700, color: C.mintInk, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const tipMid = t({
    id: 'py-for-tip-mid',
    name: '进阶模式提示条',
    x: 948,
    y: 566,
    width: 876,
    height: 52,
    text: '进阶模式：5 ≤ n ≤ 7，循环体执行 {{py_times}} 次，累加和 = {{py_times * (py_times + 1) / 2}}。',
    visible: false,
    background: { type: 'solid', color: C.yellowSoft },
    radius: 16,
    padding: 4,
    style: { fontSize: 19, fontWeight: 700, color: C.yellowInk, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const tipHigh = t({
    id: 'py-for-tip-high',
    name: '挑战模式提示条',
    x: 948,
    y: 566,
    width: 876,
    height: 52,
    text: '挑战模式：n ≥ 8，循环体执行 {{py_times}} 次，累加和 = {{py_times * (py_times + 1) / 2}}，口算验证一下！',
    visible: false,
    background: { type: 'solid', color: C.coralSoft },
    radius: 16,
    padding: 4,
    style: { fontSize: 19, fontWeight: 700, color: C.coralInk, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右列下：计时器 + 循环进度示意
  const forTimer = timer({
    id: 'py-for-timer',
    name: '60 秒探究计时器',
    x: 948,
    y: 630,
    width: 280,
    height: 250,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！请汇报你的发现',
    style: { color: C.ink, bg: C.card, borderColor: C.line, accent: C.yellowDeep, fontSize: 42, radius: 20 },
    shadow: cardShadow,
  });

  const progressCard = group(
    [
      shape('roundRect', {
        id: 'py-for-progress-bg',
        name: '循环进度底板',
        x: 0,
        y: 0,
        width: 580,
        height: 250,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.line, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'py-for-progress-title',
        name: '循环进度标题',
        x: 24,
        y: 14,
        width: 320,
        height: 34,
        text: '循环进度示意',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-for-progress-note',
        name: '进度数据说明',
        x: 430,
        y: 18,
        width: 126,
        height: 26,
        text: '示例数据',
        style: { fontSize: 15, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-for-progress-step',
        name: '循环变量取值说明',
        x: 24,
        y: 56,
        width: 532,
        height: 30,
        text: '执行 5 次时，i 依次取 1 → 2 → 3 → 4 → 5',
        style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      progress({
        id: 'py-for-progress',
        name: '循环变量进度条',
        x: 24,
        y: 104,
        width: 532,
        height: 24,
        value: 60,
        orientation: 'horizontal',
        trackColor: C.track,
        fillColor: C.mintDark,
        fillColor2: C.mint,
        radius: 12,
        showLabel: true,
        labelColor: C.ink,
        fontSize: 17,
        labelPosition: 'right',
      }),
      t({
        id: 'py-for-progress-cap',
        name: '进度条说明',
        x: 24,
        y: 146,
        width: 532,
        height: 28,
        text: '示例进度：i = 3 / 5 → 60%',
        style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-for-progress-sum',
        name: '累加和算式',
        x: 24,
        y: 190,
        width: 532,
        height: 34,
        text: '累加和 total = 1 + 2 + 3 + 4 + 5 = 15',
        style: { fontSize: 20, fontWeight: 700, color: C.yellowInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'py-for-progress-card', name: '循环进度示意卡', x: 1244, y: 630, width: 580, height: 250 },
  );

  const shortcut = t({
    id: 'py-for-shortcut',
    name: '快捷键提示',
    x: 1160,
    y: 66,
    width: 440,
    height: 32,
    text: 'F 全屏 · H 速记卡 · R 重置 · 点击空白收起',
    visible: false,
    style: { fontSize: 16, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const memo = t({
    id: 'py-for-memo',
    name: '本页速记卡 · for 循环',
    x: 520,
    y: 300,
    width: 880,
    height: 280,
    text: '本页速记 · for 循环\nfor 变量 in 序列：把序列里的每个元素依次取出来，每取一个就执行一遍缩进的循环体。\nrange(1, n + 1) 生成 1 到 n 的整数，循环次数等于序列中元素的个数。\n累加口诀：先设 total = 0，再用 total = total + i 把每个数累加起来。',
    visible: false,
    background: { type: 'solid', color: '#FFFDF5' },
    radius: 20,
    padding: 22,
    shadow: cardShadow,
    style: { fontSize: 22, fontWeight: 600, color: C.ink, lineHeight: 1.7 },
  });

  const navHint = t({
    id: 'py-for-navhint',
    name: '本页操作提示',
    x: 480,
    y: 896,
    width: 760,
    height: 54,
    text: '拖动滑块 → 点击「运行循环」→ 观察动态文本与提示条的变化',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const audioBtn = softBtn({
    id: 'py-for-audio',
    name: '提示音按钮',
    label: '提示音',
    x: 1658,
    y: 896,
    width: 162,
    height: 54,
    icon: 'music',
    tone: 'plain',
    fontSize: 18,
  });
  interact(audioBtn, 'click', [act.audio('py-audio-click', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  interact(audioBtn, 'hoverEnter', [act.show('py-for-shortcut', 'fade')]);
  interact(audioBtn, 'hoverLeave', [act.hide('py-for-shortcut', 'fade')]);

  // 运行循环：按 n 值走三层 branch，切换提示条并播放对应提示音
  interact(runBtn, 'click', [
    act.wait(140),
    act.branch(
      when('py_times', 'gte', '8'),
      [
        act.setVar('py_level', '挑战'),
        act.hide('py-for-tip-low', 'fade'),
        act.hide('py-for-tip-mid', 'fade'),
        act.show('py-for-tip-high', 'rise'),
        act.audio('py-audio-sparkle', false),
      ],
      [
        act.branch(
          when('py_times', 'gte', '5'),
          [
            act.setVar('py_level', '进阶'),
            act.hide('py-for-tip-low', 'fade'),
            act.hide('py-for-tip-high', 'fade'),
            act.show('py-for-tip-mid', 'rise'),
            act.audio('py-audio-success', false),
          ],
          [
            act.setVar('py_level', '基础'),
            act.hide('py-for-tip-mid', 'fade'),
            act.hide('py-for-tip-high', 'fade'),
            act.show('py-for-tip-low', 'rise'),
            act.audio('py-audio-click', false),
          ],
        ),
      ],
    ),
  ]);
  interact(runBtn, 'hoverEnter', [act.show('py-for-hover', 'fade')]);
  interact(runBtn, 'hoverLeave', [act.hide('py-for-hover', 'fade')]);
  interact(runBtn, 'doubleClick', [act.audio('py-audio-click', false)]);
  addPressFeedback(runBtn);

  const nav = navPair('py-for', 'py-if', 'py-while');
  const ft = footer('py-for', 'Python 入门：条件与循环 · 第 5 页 / 共 30 页 · for 循环与 range 序列 · 按 H 可查看本页速记卡');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    forCode,
    forChart,
    sliderPanel,
    forSlider,
    runBtn,
    levelText,
    loopText,
    hoverTip,
    tipLow,
    tipMid,
    tipHigh,
    forTimer,
    progressCard,
    shortcut,
    memo,
    ...nav,
    navHint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(p, 'pageEnter', [
    act.setVar('py_level', '基础'),
    act.hide('py-for-tip-low', 'none'),
    act.hide('py-for-tip-mid', 'none'),
    act.hide('py-for-tip-high', 'none'),
    act.wait(600),
    act.show('py-for-shortcut', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('py-while')], { key: '4' });
  interact(p, 'keyDown', [act.toggle('py-for-memo', 'pop')], { key: 'h' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'backgroundClick', [
    act.hide('py-for-shortcut', 'fade'),
    act.hide('py-for-memo', 'fade'),
    act.hide('py-for-hover', 'fade'),
  ]);

  animate(hd.kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(hd.title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(forCode, 'slideInLeft');
  animate(forChart, 'zoomIn', { duration: 620 });
  animate(sliderPanel, 'slideInRight');
  animate(forSlider, 'fadeIn');
  animate(runBtn, 'zoomIn', { startMode: 'withPrev', delay: 160 });
  animate(levelText, 'fadeIn');
  animate(loopText, 'fadeIn');
  animate(forTimer, 'riseIn');
  animate(progressCard, 'riseIn');
  animate(audioBtn, 'fadeIn');
  animate(nav[1], 'fadeIn');

  richNotes(p, {
    minutes: 4,
    script:
      '现在进入循环的世界。请看左边的程序：n = 5，total 先设为 0；for i in range(1, n + 1) 的意思是让 i 依次取 1、2、3、4、5，每取一个值就执行一遍缩进的两行：把 i 加到 total 里，再打印当前的和。当 i = 1 时 total = 1；i = 2 时 total = 3；i = 3 时 total = 6；i = 4 时 total = 10；i = 5 时 total = 15。循环结束后，最后一行打印「最终结果：15」，这就是下方柱状图里 1、3、6、10、15 的来历（示例数据）。接下来请同学们拖动中间的滑块，把循环次数 n 改成 3、6、9，观察上方「循环次数：{{py_times}} 次」和右侧「共执行 {{py_times}} 次」的变化，再点击「运行循环」：n 小于 5 是基础模式，5 到 7 是进阶模式，8 以上是挑战模式，程序会用分支判断显示不同的提示条和提示音。右下角的进度条示意 i 走到 3 / 5 时的进度，计时器可以用来限时完成探究。',
    goal: '理解 for 循环遍历序列的执行过程，能读懂 range(1, n + 1) 的含义，并能计算简单循环的累加结果。',
    points: [
      'for 循环会依次取出序列里的每个元素，每取一个就执行一遍循环体。',
      'range(1, n + 1) 生成 1 到 n 的整数，终点 n + 1 本身不包含在内。',
      '累加模式：先设 total = 0，再在循环里写 total = total + i。',
      '循环次数就是序列里元素的个数；修改 n 相当于修改循环次数。',
    ],
    question: '如果 n = 5，循环体一共执行几次？循环结束后 total 是多少？',
    answer: '循环体执行 5 次，total = 1 + 2 + 3 + 4 + 5 = 15。',
    operation: '拖动滑块改变 n；点击「运行循环」查看分支提示与提示音；按 H 显示速记卡；计时器可用于 60 秒限时探究。',
    transition: 'for 适合「知道要重复多少次」的场景；如果只知道「做到满足条件为止」，就要请出 while 循环。我们到第 6 页看看。',
    board: 'for 变量 in 序列：逐个取出、逐个执行；range(1, n + 1) 生成 1 到 n；累加 = 先设 0 再加。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 6 页：while 循环与 break / continue
function buildWhilePage(): Page {
  const p = page(
    'py-while',
    'while 循环与 break / continue',
    { type: 'gradient', color: '#F4F7FB', color2: '#E9EFF9', angle: 135 },
    { type: 'blinds', duration: 560, easing: 'easeInOutCubic' },
  );
  const hd = header('py-wh', { kicker: '第 6 页 · while 循环与跳转', title: 'while 循环：条件为真就继续', num: '06 / 30' });

  const lead = t({
    id: 'py-wh-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: 'while 在条件为 True 时反复执行；break 立刻跳出循环，continue 跳过本轮剩下的语句，直接开始下一轮。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 左列上：while + break + continue 代码块
  const whileCode = codeBlock({
    id: 'py-wh-code',
    name: 'while 循环与 break / continue 代码块',
    x: 96,
    y: 252,
    width: 760,
    height: 320,
    language: 'python',
    filename: 'while_break_continue.py',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [5, 6, 7],
    code: [
      '# while 累加 1~7：跳过 6，遇到 8 立即停止',
      'total = 0',
      'i = 1',
      'while i <= 10:',
      '    i = i + 1',
      '    if i == 8: break      # 立即跳出循环',
      '    if i == 6: continue   # 跳过本轮',
      '    total = total + i',
      "print('total =', total)",
    ].join('\n'),
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: '#A9C4E8',
      textColor: '#E4ECF9',
      lineNumberColor: '#4E6A91',
      accent: C.mint,
      fontSize: 18,
      lineHeight: 1.45,
      radius: 16,
      padding: 16,
    },
    shadow: cardShadow,
  });

  // 关键行热点：break 与 continue
  const hotBreak = hotspot({
    id: 'py-wh-hot-break',
    name: '热点 · break 关键行',
    x: 800,
    y: 430,
    width: 48,
    height: 48,
    label: 'break',
    tip: 'break：立刻结束整个 while 循环，跳到循环后面的第一条语句。本例在 i == 8 时跳出，8、9、10 都不再累加。',
    color: C.coral,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 330,
  });
  const hotContinue = hotspot({
    id: 'py-wh-hot-cont',
    name: '热点 · continue 关键行',
    x: 800,
    y: 490,
    width: 48,
    height: 48,
    label: 'continue',
    tip: 'continue：跳过本轮剩余语句，直接回到条件判断开始下一轮。本例 i == 6 时跳过累加，所以 6 没有进入 total。',
    color: C.mintDark,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 330,
  });

  // 左列下：补全循环变量更新语句
  const whileFill = fillBlank({
    id: 'py-wh-fill',
    name: '补全 while 循环变量更新语句',
    x: 96,
    y: 590,
    width: 760,
    height: 290,
    prefix: '补全代码',
    question: '①处应填什么语句，让循环变量 i 每轮都增加 1？',
    blanks: [
      { id: 'py-wh-blank-1', label: '第 1 空 · 更新循环变量', placeholder: '如：i = i + 1', answers: ['i = i + 1', 'i=i+1', 'i += 1', 'i+=1'], width: 180 },
    ],
    explanation: 'i = i + 1 让 i 每轮加 1，循环才不会无限执行。',
    correctText: '填对了！循环变量一定要更新。',
    wrongText: '再想想：要让 i 每轮都增加 1。',
    variableName: 'py_blank_while',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      inputBg: '#F8FAFC',
      inputBorder: '#CBD5E1',
      focusColor: C.mintDark,
      accent: C.mintDark,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 20,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 中列：读程序选择题
  const whileQuiz = quiz({
    id: 'py-wh-quiz',
    name: 'while 程序输出选择题',
    x: 880,
    y: 252,
    width: 560,
    height: 628,
    prefix: '读程序 · 第 3 题',
    question: '运行左侧程序，输出 total 的值是多少？',
    options: [
      { id: 'py-wh-quiz-opt-1', text: '21', correct: true },
      { id: 'py-wh-quiz-opt-2', text: '28', correct: false },
      { id: 'py-wh-quiz-opt-3', text: '36', correct: false },
      { id: 'py-wh-quiz-opt-4', text: '45', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_q_while',
    explanation: 'i 依次变成 2、3、4、5、6、7、8：6 被 continue 跳过，8 触发 break 停止，实际累加 2 + 3 + 4 + 5 + 7 = 21。',
    correctText: '正确！continue 跳过 6，break 停在 8。',
    wrongText: '再数一遍：哪些 i 真正加进了 total？',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.mintDark,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 24,
      radius: 20,
    },
    shadow: cardShadow,
  });

  // 右列：while 代码行拖拽排序
  const whileSort = sortable({
    id: 'py-wh-sort',
    name: 'while 循环代码行排序',
    x: 1464,
    y: 252,
    width: 360,
    height: 628,
    prompt: '把 while 循环的 5 行代码按正确顺序排列',
    items: [
      { id: 'py-wh-sort-1', text: 'total = 0  # 准备累加器' },
      { id: 'py-wh-sort-2', text: 'i = 1  # 从 1 开始' },
      { id: 'py-wh-sort-3', text: 'while i <= 10:  # 条件' },
      { id: 'py-wh-sort-4', text: '    i = i + 1  # 更新变量' },
      { id: 'py-wh-sort-5', text: '    total = total + i  # 累加' },
    ],
    correctOrder: ['py-wh-sort-1', 'py-wh-sort-2', 'py-wh-sort-3', 'py-wh-sort-4', 'py-wh-sort-5'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'py_sort_while',
    explanation: '先初始化变量，再写 while 条件；循环体内先更新 i、再累加，顺序不能乱。',
    correctText: '顺序正确！',
    wrongText: '再想想：初始化和循环条件谁在前？',
    style: {
      promptColor: C.ink,
      itemBg: C.card,
      itemBorder: '#C7D2E1',
      itemTextColor: '#1E293B',
      activeBg: C.yellowSoft,
      activeBorder: C.yellowDeep,
      correctColor: C.mintDark,
      wrongColor: C.red,
      accent: C.yellowDeep,
      fontSize: 17,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const shortcut = t({
    id: 'py-wh-shortcut',
    name: '快捷键提示',
    x: 1160,
    y: 66,
    width: 440,
    height: 32,
    text: 'F 全屏 · H 速记卡 · R 重置 · 点击空白收起',
    visible: false,
    style: { fontSize: 16, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const memo = t({
    id: 'py-wh-memo',
    name: '本页速记卡 · while 与跳转',
    x: 520,
    y: 300,
    width: 880,
    height: 300,
    text: '本页速记 · while 与跳转\nwhile 条件：条件为 True 就执行循环体，直到条件变成 False 才停下；循环变量一定要在循环体里更新。\nbreak：立刻结束整个循环；continue：跳过本轮剩余语句，回到条件判断开始下一轮。\n读循环题的小技巧：拿一张草稿纸，一行一行写出 i 和 total 的变化。',
    visible: false,
    background: { type: 'solid', color: '#FFFDF5' },
    radius: 20,
    padding: 22,
    shadow: cardShadow,
    style: { fontSize: 22, fontWeight: 600, color: C.ink, lineHeight: 1.7 },
  });
  const navHint = t({
    id: 'py-wh-navhint',
    name: '本页操作提示',
    x: 480,
    y: 896,
    width: 760,
    height: 54,
    text: '先读代码 → 补全 ① → 做选择题 → 拖拽排序 → 点击热点看 break / continue',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const audioBtn = softBtn({
    id: 'py-wh-audio',
    name: '提示音按钮',
    label: '提示音',
    x: 1658,
    y: 896,
    width: 162,
    height: 54,
    icon: 'music',
    tone: 'plain',
    fontSize: 18,
  });
  interact(audioBtn, 'click', [act.audio('py-audio-click', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  interact(audioBtn, 'hoverEnter', [act.show('py-wh-shortcut', 'fade')]);
  interact(audioBtn, 'hoverLeave', [act.hide('py-wh-shortcut', 'fade')]);

  const nav = navPair('py-wh', 'py-for', 'py-grade');
  const ft = footer('py-wh', 'Python 入门：条件与循环 · 第 6 页 / 共 30 页 · while 循环与 break / continue · 按 H 可查看本页速记卡');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    whileCode,
    hotBreak,
    hotContinue,
    whileFill,
    whileQuiz,
    whileSort,
    shortcut,
    memo,
    ...nav,
    navHint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(p, 'pageEnter', [act.wait(500), act.show('py-wh-shortcut', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('py-grade')], { key: '5' });
  interact(p, 'keyDown', [act.toggle('py-wh-memo', 'pop')], { key: 'h' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'backgroundClick', [act.hide('py-wh-shortcut', 'fade'), act.hide('py-wh-memo', 'fade')]);

  animate(hd.kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(hd.title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(whileCode, 'slideInLeft');
  animate(hotBreak, 'fadeIn');
  animate(hotContinue, 'fadeIn');
  animate(whileFill, 'slideInLeft');
  animate(whileQuiz, 'zoomIn', { duration: 600 });
  animate(whileSort, 'slideInRight');
  animate(audioBtn, 'fadeIn');
  animate(nav[1], 'fadeIn');

  richNotes(p, {
    minutes: 3,
    script:
      'for 循环适合「知道要重复多少次」的情况；如果只知道「做到满足条件为止」，就用 while 循环。请看左侧程序：total 从 0 开始，i 从 1 开始；while i <= 10 表示只要条件成立就继续循环。循环体里先执行 i = i + 1，然后判断：如果 i == 8 就 break，立刻跳出整个循环；如果 i == 6 就 continue，跳过这一轮剩下的语句，直接回到条件判断。我们来一起走一遍：i 变成 2 时累加 2，变成 3 累加 3，变成 4 累加 4，变成 5 累加 5；变成 6 时执行 continue，不累加；变成 7 时累加 7；变成 8 时执行 break，循环结束。所以最后打印的 total 是 2 + 3 + 4 + 5 + 7 = 21。请大家先完成左下的填空题，把循环变量更新那一句补出来，并在右侧选择题中选出正确输出；再拖动排序区的 5 行代码排出正确顺序。点击代码右侧的两个热点，可以查看 break 和 continue 的说明。记住：写 while 循环一定要检查循环变量有没有在变化，否则可能变成死循环。',
    goal: '理解 while 循环按条件重复执行的机制，能区分 break 与 continue 的作用，并能跟踪一段带跳转的循环程序。',
    points: [
      'while 靠条件控制：条件为 True 继续循环，变成 False 就停止。',
      '循环变量必须在循环体里更新，否则条件永远成立，会变成死循环。',
      'break 立刻结束整个循环；continue 只跳过本轮，回到条件判断。',
      '读循环程序时，逐轮记录循环变量和累加变量的值，最不容易出错。',
    ],
    question: '如果把程序里的 if i == 8: break 删掉，最后 total 会变成多少？',
    answer: '循环会一直跑到 i = 11 才结束，届时累加 2 + 3 + 4 + 5 + 7 + 9 + 10 = 40（6 仍被 continue 跳过），所以 total 是 40。',
    operation: '在左侧填空里输入 i = i + 1 并提交；完成中间选择题；把右侧 5 行代码拖成正确顺序后点检查；点击代码旁的两个热点查看 break 与 continue 说明。',
    transition: '条件、分支、循环都学过了，接下来我们把它们合起来，做一个真实的成绩等级评定程序。我们到第 7 页看看。',
    board: 'while：条件为真就继续；break 结束整个循环；continue 跳过本轮；循环变量要更新。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 7 页：综合案例 ① 成绩等级评定
function buildGradePage(): Page {
  const p = page(
    'py-grade',
    '综合案例：成绩等级评定',
    { type: 'gradient', color: '#F6F8FC', color2: '#EDF2FA', angle: 135 },
    { type: 'cube', duration: 560, easing: 'easeOutCubic' },
  );
  const hd = header('py-gr', { kicker: '第 7 页 · 综合案例 ①', title: '成绩等级评定：把分支用起来', num: '07 / 30' });

  const lead = t({
    id: 'py-gr-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '任务：输入一个 0～100 的分数，按 90、80、60 三条分数线输出 A、B、C、D 四个等级。先想清楚流程，再动手写代码。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 左列上：需求 → 设计 → 编码 → 测试
  const buildStep = stepper({
    id: 'py-gr-step',
    name: '成绩等级评定四步流程',
    x: 96,
    y: 252,
    width: 640,
    height: 196,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'py_step',
    steps: [
      { id: 'py-gr-step-1', title: '需求', desc: '0~100 分\n输出 A/B/C/D', icon: 'search' },
      { id: 'py-gr-step-2', title: '设计', desc: '先画流程\n再写分支', icon: 'layers' },
      { id: 'py-gr-step-3', title: '编码', desc: 'if / elif / else\n冒号与缩进', icon: 'edit' },
      { id: 'py-gr-step-4', title: '测试', desc: '试 95、85、60、30\n核对输出', icon: 'check' },
    ],
    style: {
      accent: C.yellowDeep,
      doneColor: C.mintDark,
      lineColor: '#C7D2E1',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: '#F5F8FC',
      borderColor: C.line,
      titleSize: 18,
      descSize: 13,
      radius: 14,
    },
    shadow: cardShadow,
  });

  // 左列下：补全两个分支条件
  const gradeFill = fillBlank({
    id: 'py-gr-fill',
    name: '补全成绩等级条件填空',
    x: 96,
    y: 464,
    width: 640,
    height: 416,
    prefix: '补全程序',
    question: '补全成绩等级评定程序：90 分及以上为 A，80 分及以上为 B。',
    blanks: [
      {
        id: 'py-gr-blank-1',
        label: '第 1 空 · 90 分档的条件',
        placeholder: '如：score >= 90',
        answers: ['score >= 90', 'score>=90', 'score >=90', 'score>= 90'],
        width: 200,
      },
      {
        id: 'py-gr-blank-2',
        label: '第 2 空 · 80 分档的条件',
        placeholder: '如：score >= 80',
        answers: ['score >= 80', 'score>=80', 'score >=80', 'score>= 80'],
        width: 200,
      },
    ],
    explanation: '第一个条件用 score >= 90 判断 A 档；elif 表示「否则如果」，第二个条件写 score >= 80 判断 B 档，后面的 C、D 档同理。',
    correctText: '两空全对！条件从高分到低分写。',
    wrongText: '还有空没填对，注意从高分到低分判断。',
    variableName: 'py_blank_grade',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      inputBg: '#F8FAFC',
      inputBorder: '#CBD5E1',
      focusColor: C.yellowDeep,
      accent: C.yellowDeep,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 22,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 中列上：完整程序代码块
  const gradeCode = codeBlock({
    id: 'py-gr-code',
    name: '成绩等级评定完整程序',
    x: 760,
    y: 252,
    width: 560,
    height: 404,
    language: 'python',
    filename: 'grade_report.py',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [3, 5, 7],
    code: [
      '# 成绩等级评定：输入分数，输出等级',
      "score = int(input('请输入分数：'))",
      'if score >= 90:',
      "    grade = 'A'",
      'elif score >= 80:',
      "    grade = 'B'",
      'elif score >= 60:',
      "    grade = 'C'",
      'else:',
      "    grade = 'D'",
      "print('等级：', grade)",
    ].join('\n'),
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: '#A9C4E8',
      textColor: '#E4ECF9',
      lineNumberColor: '#4E6A91',
      accent: C.yellow,
      fontSize: 18,
      lineHeight: 1.5,
      radius: 16,
      padding: 18,
    },
    shadow: cardShadow,
  });

  // 代码行热点：易错点
  const hotColon = hotspot({
    id: 'py-gr-hot-colon',
    name: '热点 · 易错点 ① 冒号',
    x: 1260,
    y: 358,
    width: 48,
    height: 48,
    label: '冒号',
    tip: 'if、elif、else 的条件后面都要加英文冒号 :；漏掉冒号会报 SyntaxError。写代码时可以把输入法切到英文再敲标点。',
    color: C.coral,
    labelColor: C.onDark,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  const hotIndent = hotspot({
    id: 'py-gr-hot-indent',
    name: '热点 · 易错点 ② 缩进',
    x: 1260,
    y: 412,
    width: 48,
    height: 48,
    label: '缩进',
    tip: '冒号下一行的语句要缩进 4 个空格，同一层代码必须对齐；缩进不对会报 IndentationError。',
    color: C.sky,
    labelColor: C.onDark,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  const hotElif = hotspot({
    id: 'py-gr-hot-elif',
    name: '热点 · 易错点 ③ elif',
    x: 1260,
    y: 466,
    width: 48,
    height: 48,
    label: 'elif',
    tip: 'elif 后面必须再接条件表达式，也不能写成 else if；从上往下判断，命中一个就停止。',
    color: C.mint,
    labelColor: C.onDark,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });

  // 中列下：易错点清单卡片
  const tipsCard = group(
    [
      shape('roundRect', {
        id: 'py-gr-tips-bg',
        name: '易错点清单底板',
        x: 0,
        y: 0,
        width: 560,
        height: 208,
        radius: 18,
        fill: { type: 'solid', color: '#FFFDF5' },
        stroke: { color: '#F0D98A', width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'py-gr-tips-title',
        name: '易错点清单标题',
        x: 22,
        y: 12,
        width: 500,
        height: 32,
        text: '写完程序，对照 3 个易错点',
        style: { fontSize: 20, fontWeight: 800, color: C.yellowInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-gr-tips-1',
        name: '易错点 ①',
        x: 22,
        y: 54,
        width: 516,
        height: 30,
        text: '① if / elif 的条件后面别漏英文冒号',
        style: { fontSize: 17, fontWeight: 600, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-gr-tips-2',
        name: '易错点 ②',
        x: 22,
        y: 92,
        width: 516,
        height: 30,
        text: '② 缩进统一 4 个空格，不要混用 Tab 和空格',
        style: { fontSize: 17, fontWeight: 600, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-gr-tips-3',
        name: '易错点 ③',
        x: 22,
        y: 130,
        width: 516,
        height: 30,
        text: '③ 条件从高分到低分写，else 负责兜底',
        style: { fontSize: 17, fontWeight: 600, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-gr-tips-foot',
        name: '易错点提示',
        x: 22,
        y: 166,
        width: 516,
        height: 28,
        text: '点击代码右侧三个热点，查看每个易错点的详细说明',
        style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'py-gr-tips', name: '成绩程序易错点清单', x: 760, y: 672, width: 560, height: 208 },
  );

  // 右列：预测输出选择题
  const gradeQuiz = quiz({
    id: 'py-gr-quiz',
    name: '成绩等级预测输出选择题',
    x: 1344,
    y: 252,
    width: 480,
    height: 628,
    prefix: '预测输出 · 第 4 题',
    question: '输入分数 85，输出的等级是？',
    options: [
      { id: 'py-gr-quiz-opt-1', text: 'A', correct: false },
      { id: 'py-gr-quiz-opt-2', text: 'B', correct: true },
      { id: 'py-gr-quiz-opt-3', text: 'C', correct: false },
      { id: 'py-gr-quiz-opt-4', text: 'D', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_q_grade',
    explanation: '85 分不满足 >= 90，但满足 elif score >= 80，所以等级是 B；一旦命中，后面的 elif 与 else 都会跳过。',
    correctText: '正确！85 分落在 80～89 档。',
    wrongText: '注意：先从 90 分往下比，命中即停。',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.yellowDeep,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 24,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const shortcut = t({
    id: 'py-gr-shortcut',
    name: '快捷键提示',
    x: 1160,
    y: 66,
    width: 440,
    height: 32,
    text: 'F 全屏 · H 速记卡 · R 重置 · 点击空白收起',
    visible: false,
    style: { fontSize: 16, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const memo = t({
    id: 'py-gr-memo',
    name: '本页速记卡 · 成绩等级评定',
    x: 520,
    y: 300,
    width: 880,
    height: 300,
    text: '本页速记 · 成绩等级评定\n先想清楚流程：输入分数 → 从高分到低分判断 → 输出等级。\n90 分及以上为 A，80 分及以上为 B，60 分及以上为 C，其余为 D。\n注意：每个条件后要有英文冒号；缩进统一 4 个空格；条件判断从高分往低分写。',
    visible: false,
    background: { type: 'solid', color: '#FFFDF5' },
    radius: 20,
    padding: 22,
    shadow: cardShadow,
    style: { fontSize: 22, fontWeight: 600, color: C.ink, lineHeight: 1.7 },
  });
  const navHint = t({
    id: 'py-gr-navhint',
    name: '本页操作提示',
    x: 480,
    y: 896,
    width: 760,
    height: 54,
    text: '点左侧步骤条理清思路 → 读程序 → 补全两个条件 → 预测输出',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const audioBtn = softBtn({
    id: 'py-gr-audio',
    name: '提示音按钮',
    label: '提示音',
    x: 1658,
    y: 896,
    width: 162,
    height: 54,
    icon: 'music',
    tone: 'plain',
    fontSize: 18,
  });
  interact(audioBtn, 'click', [act.audio('py-audio-sparkle', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('py-audio-click', false)]);
  interact(audioBtn, 'hoverEnter', [act.show('py-gr-shortcut', 'fade')]);
  interact(audioBtn, 'hoverLeave', [act.hide('py-gr-shortcut', 'fade')]);

  const nav = navPair('py-gr', 'py-while', 'py-mul');
  const ft = footer('py-gr', 'Python 入门：条件与循环 · 第 7 页 / 共 30 页 · 综合案例 ① 成绩等级评定 · 按 H 可查看本页速记卡');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    buildStep,
    gradeFill,
    gradeCode,
    hotColon,
    hotIndent,
    hotElif,
    tipsCard,
    gradeQuiz,
    shortcut,
    memo,
    ...nav,
    navHint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(p, 'pageEnter', [act.setVar('py_step', '0'), act.wait(600), act.show('py-gr-shortcut', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('py-mul')], { key: '6' });
  interact(p, 'keyDown', [act.toggle('py-gr-memo', 'pop')], { key: 'h' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'backgroundClick', [act.hide('py-gr-shortcut', 'fade'), act.hide('py-gr-memo', 'fade')]);

  animate(hd.kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(hd.title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(buildStep, 'slideInLeft');
  animate(gradeFill, 'slideInLeft');
  animate(gradeCode, 'zoomIn', { duration: 620 });
  animate(hotColon, 'fadeIn');
  animate(hotIndent, 'fadeIn');
  animate(hotElif, 'fadeIn');
  animate(tipsCard, 'riseIn');
  animate(gradeQuiz, 'slideInRight');
  animate(audioBtn, 'fadeIn');
  animate(nav[1], 'fadeIn');

  richNotes(p, {
    minutes: 3,
    script:
      '这一页我们把学过的分支结构用起来，完成第一个综合案例——成绩等级评定。需求很明确：输入一个 0 到 100 的分数，按 90、80、60 三条线输出 A、B、C、D 四个等级。做程序要先想清楚再动手：第一步需求，第二步设计，可以先画上节课那个流程图；第三步编码，第四步测试。请看中间的完整程序：第 2 行用 int(input(...)) 读入分数；第 3 行 if score >= 90 判断是不是 A；第 5 行 elif score >= 80 判断是不是 B；第 7 行 elif score >= 60 判断是不是 C；第 9 行 else 兜底，剩下的都是 D；最后第 11 行打印等级。请大家把左下角的两个条件补充完整——第一个空写 score >= 90，第二个空写 score >= 80。然后思考右侧问题：输入 85，会输出什么？答案是 B，因为 85 不满足 90，但满足 80 档，命中后就不再往下判断。代码右侧有三个热点，分别提醒大家注意冒号、缩进和 elif 的写法，写完程序一定要对照检查。',
    goal: '能独立完成「需求 → 设计 → 编码 → 测试」的小程序开发流程，写出一个正确的多分支成绩等级程序，并预测输出。',
    points: [
      '综合案例四步：需求 → 设计 → 编码 → 测试，先想清楚流程再写代码。',
      '多分支条件从高分到低分写：score >= 90、>= 80、>= 60，else 兜底。',
      '每个条件后面要有英文冒号，冒号下一行缩进 4 个空格。',
      '测试时至少准备四组数据：95、85、60、30，分别验证 A、B、C、D 四个分支。',
    ],
    question: '如果输入 100 分的成绩，程序会打印什么？如果把 90 分那一行的 > 写成 >（严格大于）会怎样？',
    answer: '100 分打印 A。如果把 >= 90 写成 > 90，那么 90 分本身会落到下一个 elif >= 80，被打印成 B，边界值就判错了。',
    operation: '点击左上步骤条依次查看四个开发环节；在填空题中填入两个条件并提交；点击代码右侧三个热点查看易错点；最后完成右侧输出预测题。',
    transition: '成绩等级用分支就能完成，如果让程序打印一整张九九乘法表，就要把循环也用上。我们到第 8 页看看嵌套循环。',
    board: '综合案例 ①：输入 → 从高分到低分判断 → 输出等级；边界要用 >=；冒号、缩进、elif 三查。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 8 页：综合案例 ② 九九乘法表与猜数字
function buildMulPage(): Page {
  const p = page(
    'py-mul',
    '综合案例：九九乘法表',
    { type: 'gradient', color: '#F4F7FB', color2: '#EAF3EE', angle: 135 },
    { type: 'slideRight', duration: 520, easing: 'easeOutCubic' },
  );
  const hd = header('py-mul', { kicker: '第 8 页 · 综合案例 ②', title: '嵌套循环：打印九九乘法表', num: '08 / 30' });

  const lead = t({
    id: 'py-mul-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '把 for 循环放进另一个 for 循环里，就是「嵌套循环」：外层控制行，内层控制这一行打印几列。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 左列上：九九乘法表代码块
  const mulCode = codeBlock({
    id: 'py-mul-code',
    name: '九九乘法表嵌套循环代码块',
    x: 96,
    y: 252,
    width: 620,
    height: 344,
    language: 'python',
    filename: 'times_table.py',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [3, 4, 5],
    code: [
      '# 九九乘法表：外层 i 控制行，内层 j 控制列',
      '# 外层 i 从 1 到 9，内层 j 从 1 到 i',
      'for i in range(1, 10):',
      '    for j in range(1, i + 1):',
      "        print(f'{j}x{i}={i * j}', end='  ')",
      "    print()   # 每打完一行就换行",
    ].join('\n'),
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: '#A9C4E8',
      textColor: '#E4ECF9',
      lineNumberColor: '#4E6A91',
      accent: C.yellow,
      fontSize: 19,
      lineHeight: 1.7,
      radius: 16,
      padding: 18,
    },
    shadow: cardShadow,
  });

  // 左列下：九九乘法表运行输出 SVG
  const mulArt = img({
    id: 'py-mul-art',
    name: '九九乘法表运行输出示意',
    x: 96,
    y: 612,
    width: 620,
    height: 252,
    assetId: 'py-asset-mul',
    fit: 'contain',
    radius: 20,
    alt: '九九乘法表运行输出示意：终端里按三角形打印 9 行算式（1x1=1 到 9x9=81），其中第 3 行高亮显示「1x3=3 2x3=6 3x3=9」，右侧说明 i = 3 时内层 j 取 1、2、3，全部一共 45 个算式。',
    border: { color: C.line, width: 2, opacity: 1 },
    shadow: cardShadow,
  });
  const mulHot = hotspot({
    id: 'py-mul-hot',
    name: '热点 · 看输出规律',
    x: 566,
    y: 728,
    width: 48,
    height: 48,
    label: '看输出',
    tip: '每一行的算式个数等于行号 i：第 1 行 1 个，第 2 行 2 个……第 9 行 9 个，一共 45 个算式。内层 range(1, i + 1) 的终点要写 i + 1，否则会少打印一个。',
    color: C.yellowDeep,
    labelColor: C.ink,
    labelPosition: 'top',
    pulse: true,
    tipWidth: 340,
  });

  // 中列上：猜数字小游戏面板
  const guessPanel = group(
    [
      shape('roundRect', {
        id: 'py-mul-game-bg',
        name: '猜数字面板底板',
        x: 0,
        y: 0,
        width: 520,
        height: 260,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.line, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'py-mul-game-title',
        name: '猜数字游戏标题',
        x: 24,
        y: 12,
        width: 380,
        height: 34,
        text: '小游戏：猜数字 1～10',
        style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-mul-game-note',
        name: '猜数字游戏说明',
        x: 24,
        y: 48,
        width: 472,
        height: 26,
        text: '程序心里想好了数字 7，点按钮猜一次，看分支怎么回应',
        style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'py-mul-game', name: '猜数字小游戏面板', x: 740, y: 252, width: 520, height: 260 },
  );

  const guess3 = softBtn({
    id: 'py-mul-guess-3',
    name: '猜数字按钮 3',
    label: '猜 3',
    x: 764,
    y: 344,
    width: 146,
    height: 62,
    icon: 'search',
    tone: 'plain',
    fontSize: 21,
    radius: 16,
  });
  const guess7 = softBtn({
    id: 'py-mul-guess-7',
    name: '猜数字按钮 7',
    label: '猜 7',
    x: 922,
    y: 344,
    width: 146,
    height: 62,
    icon: 'search',
    tone: 'mint',
    fontSize: 21,
    radius: 16,
  });
  const guess9 = softBtn({
    id: 'py-mul-guess-9',
    name: '猜数字按钮 9',
    label: '猜 9',
    x: 1080,
    y: 344,
    width: 146,
    height: 62,
    icon: 'search',
    tone: 'coral',
    fontSize: 21,
    radius: 16,
  });

  // 三个猜数字按钮共用同一套分支反馈：相等 / 小了 / 大了
  const guessBtnSpecs: { node: ButtonNode; value: string }[] = [
    { node: guess3, value: '3' },
    { node: guess7, value: '7' },
    { node: guess9, value: '9' },
  ];
  guessBtnSpecs.forEach(({ node, value }) => {
    interact(node, 'click', [
      act.wait(120),
      act.setVar('py_guess_val', value),
      act.addVar('py_attempt', '1'),
      act.branch(
        when('py_guess_val', 'eq', '7'),
        [
          act.setVar('py_guess_msg', '太棒了！猜中了，答案就是 7'),
          act.audio('py-audio-success', false),
        ],
        [
          act.branch(
            when('py_guess_val', 'lt', '7'),
            [act.setVar('py_guess_msg', '小了！往大一点再猜'), act.audio('py-audio-click', false)],
            [act.setVar('py_guess_msg', '大了！往小一点再猜'), act.audio('py-audio-click', false)],
          ),
        ],
      ),
    ]);
    interact(node, 'doubleClick', [act.audio('py-audio-click', false)]);
    addPressFeedback(node);
  });

  const guessResult = t({
    id: 'py-mul-result',
    name: '动态文本 · 猜数字结果',
    x: 764,
    y: 420,
    width: 472,
    height: 50,
    text: '结果：{{py_guess_msg}}',
    background: { type: 'solid', color: '#F5F8FC' },
    radius: 16,
    padding: 4,
    style: { fontSize: 21, fontWeight: 800, color: C.ink, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const guessAttempts = t({
    id: 'py-mul-attempts',
    name: '动态文本 · 猜数字次数',
    x: 764,
    y: 478,
    width: 472,
    height: 28,
    text: '已猜 {{py_attempt}} 次 · 每次点击都会走一次 if / elif / else',
    style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 中列下：嵌套循环思路翻转卡
  const mulFlip = flip({
    id: 'py-mul-flip',
    name: '翻转卡 · 嵌套循环怎么读',
    x: 740,
    y: 528,
    width: 520,
    height: 352,
    radius: 22,
    titleSize: 27,
    bodySize: 19,
    hint: '点击翻面看口诀',
    front: {
      title: '嵌套循环怎么读？',
      body: '外层 i 变一次，内层 j 就从头跑到尾。点击卡片翻面，看一句好记的口诀。',
      background: C.card,
      color: C.ink,
      accent: C.yellowDeep,
    },
    back: {
      title: '外层管行，内层管列',
      body: 'i = 1 时打印 1 列；i = 2 时打印 2 列……每行结束用 print() 换行。外层跑 9 次，内层一共跑 45 次。',
      background: '#16233B',
      color: C.onDark,
      accent: C.yellow,
    },
    shadow: cardShadow,
  });

  // 右列：乘法表输出预测选择题
  const mulQuiz = quiz({
    id: 'py-mul-quiz',
    name: '九九乘法表输出预测选择题',
    x: 1284,
    y: 252,
    width: 540,
    height: 628,
    prefix: '预测输出 · 第 5 题',
    question: '运行九九乘法表程序，当 i = 3 时，内层循环 j 会取哪些值？',
    options: [
      { id: 'py-mul-quiz-opt-1', text: '1、2、3', correct: true },
      { id: 'py-mul-quiz-opt-2', text: '1 到 9', correct: false },
      { id: 'py-mul-quiz-opt-3', text: '只有 3', correct: false },
      { id: 'py-mul-quiz-opt-4', text: '1、2', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_q_mul',
    explanation: '内层是 for j in range(1, i + 1)：当 i = 3 时，range(1, 4) 生成 1、2、3，所以第 3 行打印 3 个算式。注意 range 不包含终点。',
    correctText: '正确！range(1, i + 1) 生成 1 到 i。',
    wrongText: '再想想：range 的终点不包含在内。',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.yellowDeep,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 24,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const shortcut = t({
    id: 'py-mul-shortcut',
    name: '快捷键提示',
    x: 1160,
    y: 66,
    width: 440,
    height: 32,
    text: 'F 全屏 · H 速记卡 · R 重置 · 点击空白收起',
    visible: false,
    style: { fontSize: 16, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const memo = t({
    id: 'py-mul-memo',
    name: '本页速记卡 · 嵌套循环',
    x: 500,
    y: 300,
    width: 920,
    height: 310,
    text: '本页速记 · 嵌套循环\n外层循环每取一个值，内层循环就要完整跑一遍；外层控制行，内层控制这一行打印几列。\nrange(1, i + 1) 生成 1 到 i 的整数，所以第 i 行恰好有 i 个算式；全部一共 45 个。\n猜数字游戏用 if / elif / else 判断：相等就猜中，小于目标提示「太小」，大于目标提示「太大」。',
    visible: false,
    background: { type: 'solid', color: '#FFFDF5' },
    radius: 20,
    padding: 22,
    shadow: cardShadow,
    style: { fontSize: 22, fontWeight: 600, color: C.ink, lineHeight: 1.7 },
  });
  const navHint = t({
    id: 'py-mul-navhint',
    name: '本页操作提示',
    x: 480,
    y: 896,
    width: 760,
    height: 54,
    text: '读乘法表程序 → 玩猜数字分支 → 完成输出预测 → 点击输出图上的热点',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const audioBtn = softBtn({
    id: 'py-mul-audio',
    name: '提示音按钮',
    label: '提示音',
    x: 1658,
    y: 896,
    width: 162,
    height: 54,
    icon: 'music',
    tone: 'plain',
    fontSize: 18,
  });
  interact(audioBtn, 'click', [act.audio('py-audio-click', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  interact(audioBtn, 'hoverEnter', [act.show('py-mul-shortcut', 'fade')]);
  interact(audioBtn, 'hoverLeave', [act.hide('py-mul-shortcut', 'fade')]);

  const nav = navPair('py-mul', 'py-grade', 'py-debug');
  const ft = footer('py-mul', 'Python 入门：条件与循环 · 第 8 页 / 共 30 页 · 综合案例 ② 嵌套循环与九九乘法表 · 按 H 可查看本页速记卡');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    mulCode,
    mulArt,
    mulHot,
    guessPanel,
    guess3,
    guess7,
    guess9,
    guessResult,
    guessAttempts,
    mulFlip,
    mulQuiz,
    shortcut,
    memo,
    ...nav,
    navHint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(p, 'pageEnter', [
    act.setVar('py_guess_msg', '还没猜呢，先点一个数字试试'),
    act.setVar('py_attempt', '0'),
    act.setVar('py_guess_val', '0'),
    act.wait(600),
    act.show('py-mul-shortcut', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('py-debug')], { key: '7' });
  interact(p, 'keyDown', [act.toggle('py-mul-memo', 'pop')], { key: 'h' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'backgroundClick', [act.hide('py-mul-shortcut', 'fade'), act.hide('py-mul-memo', 'fade')]);

  animate(hd.kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(hd.title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(mulCode, 'slideInLeft');
  animate(mulArt, 'zoomIn', { duration: 620 });
  animate(mulHot, 'fadeIn');
  animate(guessPanel, 'slideInRight');
  animate(guess3, 'zoomIn', { startMode: 'withPrev', delay: 120 });
  animate(guess7, 'zoomIn', { startMode: 'withPrev', delay: 0 });
  animate(guess9, 'zoomIn', { startMode: 'withPrev', delay: 0 });
  animate(guessResult, 'fadeIn');
  animate(guessAttempts, 'fadeIn');
  animate(guess7, 'pulse');
  animate(mulFlip, 'riseIn');
  animate(mulFlip, 'hoverLift');
  animate(mulQuiz, 'zoomIn', { duration: 600 });
  animate(audioBtn, 'fadeIn');
  animate(nav[1], 'fadeIn');

  richNotes(p, {
    minutes: 3,
    script:
      '第二个综合案例是打印九九乘法表，它要用到「嵌套循环」——循环里面还有循环。请看左侧程序：外层 for i in range(1, 10) 让 i 取 1 到 9，控制第几行；内层 for j in range(1, i + 1) 让 j 取 1 到 i，控制这一行打印几个算式。当 i = 1 时，j 只取 1；当 i = 2 时，j 取 1、2；当 i = 3 时，j 取 1、2、3，打印出 1x3=3、2x3=6、3x3=9，正好对应左下输出图里高亮的第 3 行。每一行结束后执行 print() 换行，最后一共打印 1 + 2 + … + 9 = 45 个算式。口诀就是「外层管行，内层管列；外层动一次，内层跑全程」。看完乘法表，我们来玩个猜数字小游戏：程序心里想好了数字 7，点「猜 3」「猜 7」「猜 9」试试看，程序会用 if / elif / else 判断：相等就恭喜你猜中，小于 7 就提示「小了，往大一点猜」，大于 7 就提示「大了，往小一点猜」，下方的动态文本还会记录你猜了几次。最后完成右侧预测题：当 i = 3 时，内层 j 取哪些值？',
    goal: '理解嵌套循环的执行顺序，能读懂九九乘法表程序并预测内层循环的取值范围；能用分支表达「相等 / 太小 / 太大」三类反馈。',
    points: [
      '嵌套循环：外层循环每取一个值，内层循环都要完整执行一遍。',
      '九九乘法表中外层 i 控制行，内层 j 控制列，内层范围是 range(1, i + 1)。',
      '第 i 行有 i 个算式，全部一共 45 个算式；print() 用来换行。',
      '猜数字游戏的三分支：相等就猜中，小于目标提示太小，大于目标提示太大。',
    ],
    question: '为什么内层要写 range(1, i + 1) 而不是 range(1, i)？',
    answer: 'range 不包含终点，写 range(1, i) 只能取到 i - 1，第 i 行会少打印一个算式；写成 i + 1 才能取到 i。',
    operation: '依次点击「猜 3」「猜 7」「猜 9」观察分支反馈与动态文本；点击翻转卡看口诀；点击输出图上的热点；最后完成右侧预测题。',
    transition: '程序写出来难免会有错。遇到报错信息该怎么办？我们到第 9 页学习调试与排错。',
    board: '嵌套循环：外层管行，内层管列；range(1, i + 1) 取 1～i；猜数字三分支：相等 / 太小 / 太大。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 9 页：调试与常见错误
function buildDebugPage(): Page {
  const p = page(
    'py-debug',
    '调试与常见错误',
    { type: 'gradient', color: '#F6F8FC', color2: '#EDF1FA', angle: 135 },
    { type: 'wipe', duration: 520, easing: 'easeOutCubic' },
  );
  const hd = header('py-dbg', { kicker: '第 9 页 · 调试与排错', title: '程序报错了？学会读懂错误信息', num: '09 / 30' });

  const lead = t({
    id: 'py-dbg-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '程序出错并不可怕：Python 会告诉你错在哪一行、是什么错。先读报错信息，再逐行检查冒号、缩进和拼写。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 左列上：成绩程序代码块
  const debugCode = codeBlock({
    id: 'py-dbg-code',
    name: '成绩程序代码块',
    x: 96,
    y: 252,
    width: 640,
    height: 352,
    language: 'python',
    filename: 'grade_debug.py',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [3, 4, 5],
    code: [
      '# 检查这段成绩程序，点击右侧热点找易错行',
      'score = 85',
      'if score >= 90:',
      "    print('A')",
      'elif score >= 80:',
      "    print('B')",
      'else:',
      "    print('C')",
    ].join('\n'),
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: '#A9C4E8',
      textColor: '#E4ECF9',
      lineNumberColor: '#4E6A91',
      accent: C.yellow,
      fontSize: 20,
      lineHeight: 1.65,
      radius: 16,
      padding: 16,
    },
    shadow: cardShadow,
  });

  // 代码行热点：三处易错点
  const hotColon = hotspot({
    id: 'py-dbg-hot-colon',
    name: '热点 · 冒号的易错行',
    x: 676,
    y: 376,
    width: 48,
    height: 48,
    label: '冒号',
    tip: 'SyntaxError: expected \':\' —— if / elif / else 的条件后面必须加英文冒号，下一行再缩进写语句。',
    color: C.coral,
    labelColor: C.onDark,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  const hotIndent = hotspot({
    id: 'py-dbg-hot-indent',
    name: '热点 · 缩进的易错行',
    x: 676,
    y: 442,
    width: 48,
    height: 48,
    label: '缩进',
    tip: 'IndentationError —— 冒号下一行的语句必须统一缩进 4 个空格，混用 Tab 和空格也会报错。',
    color: C.sky,
    labelColor: C.onDark,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  const hotElif = hotspot({
    id: 'py-dbg-hot-elif',
    name: '热点 · elif 的易错行',
    x: 676,
    y: 508,
    width: 48,
    height: 48,
    label: 'elif',
    tip: 'Python 里没有 else if，要写成 elif；elif 后面还要接条件表达式，冒号也要用英文半角。',
    color: C.mint,
    labelColor: C.onDark,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });

  // 左列下：两张错误类型翻转卡
  const errFlipColon = flip({
    id: 'py-dbg-flip-colon',
    name: '翻转卡 · 缺少冒号',
    x: 96,
    y: 620,
    width: 312,
    height: 260,
    radius: 20,
    titleSize: 22,
    bodySize: 17,
    hint: '点击翻面',
    front: {
      title: '缺少冒号会怎样？',
      body: '第三行 if score >= 90 后面少了一个符号，程序会报什么错？点击翻面看原因。',
      background: C.card,
      color: C.ink,
      accent: C.coral,
    },
    back: {
      title: "SyntaxError: expected ':'",
      body: "if / elif / else / for / while 语句末尾都要加英文冒号 :。改法：if score >= 90:",
      background: '#16233B',
      color: C.onDark,
      accent: C.yellow,
    },
    shadow: cardShadow,
  });
  const errFlipIndent = flip({
    id: 'py-dbg-flip-indent',
    name: '翻转卡 · 缩进不一致',
    x: 424,
    y: 620,
    width: 312,
    height: 260,
    radius: 20,
    titleSize: 22,
    bodySize: 17,
    hint: '点击翻面',
    front: {
      title: '缩进不一致',
      body: '这一行并没有写错单词，为什么还是报错？点击翻面看原因与改法。',
      background: C.card,
      color: C.ink,
      accent: C.sky,
    },
    back: {
      title: 'IndentationError',
      body: '同一层代码必须对齐：缩进用 4 个空格，不要混用 Tab 和空格；多缩进或少缩进都会报错。',
      background: '#16233B',
      color: C.onDark,
      accent: C.yellow,
    },
    shadow: cardShadow,
  });

  // 中列上：60 秒限时找错计时器
  const debugTimer = timer({
    id: 'py-dbg-timer',
    name: '60 秒限时找错计时器',
    x: 760,
    y: 252,
    width: 560,
    height: 152,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！公布答案并讲解',
    style: { color: C.ink, bg: C.card, borderColor: C.line, accent: C.coral, fontSize: 44, radius: 20 },
    shadow: cardShadow,
  });

  // 中列下：报错信息与原因连线配对
  const errMatch = matching({
    id: 'py-dbg-match',
    name: '报错信息与原因连线配对',
    x: 760,
    y: 420,
    width: 560,
    height: 460,
    prompt: '连线配对：把报错信息和它的常见原因连起来',
    leftTitle: '报错信息',
    rightTitle: '常见原因',
    pairs: [
      { id: 'py-dbg-pair-1', left: 'SyntaxError', right: '语法错误，如少了冒号' },
      { id: 'py-dbg-pair-2', left: 'IndentationError', right: '缩进不对齐或混用空格' },
      { id: 'py-dbg-pair-3', left: 'NameError', right: '变量名拼错或没赋值' },
      { id: 'py-dbg-pair-4', left: 'TypeError', right: '数字和字符串直接相加' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'py_match_err',
    explanation: '先看错误类型：SyntaxError 多为缺少冒号或括号；IndentationError 是缩进问题；NameError 说明名字没定义或拼错；TypeError 常见于数字与字符串混用。',
    correctText: '配对全对！读报错先看类型。',
    wrongText: '还有配对不对，先读错误名称再看原因。',
    style: {
      promptColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      activeColor: '#FFF1EC',
      correctColor: C.mintDark,
      wrongColor: C.red,
      accent: C.coral,
      fontSize: 17,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 右列：找错选择题
  const debugQuiz = quiz({
    id: 'py-dbg-quiz',
    name: '成绩程序找错选择题',
    x: 1344,
    y: 252,
    width: 480,
    height: 628,
    prefix: '找错挑战 · 第 1 题',
    question: '运行程序并输入 score = 85，会打印什么？',
    options: [
      { id: 'py-dbg-quiz-opt-1', text: 'A', correct: false },
      { id: 'py-dbg-quiz-opt-2', text: 'B', correct: true },
      { id: 'py-dbg-quiz-opt-3', text: 'C', correct: false },
      { id: 'py-dbg-quiz-opt-4', text: '什么都不打印', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_q_debug',
    explanation: '85 不满足 score >= 90，继续判断 elif score >= 80 成立，打印 B 后就跳过 else；这就是多分支「命中即停」的特点。',
    correctText: '正确！85 落在 elif score >= 80 这一支。',
    wrongText: '注意判断顺序：先看 90，再看 80。',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.coral,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 24,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const shortcut = t({
    id: 'py-dbg-shortcut',
    name: '快捷键提示',
    x: 1160,
    y: 66,
    width: 440,
    height: 32,
    text: 'F 全屏 · H 速记卡 · R 重置 · 点击空白收起',
    visible: false,
    style: { fontSize: 16, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const memo = t({
    id: 'py-dbg-memo',
    name: '本页速记卡 · 调试三步法',
    x: 500,
    y: 300,
    width: 920,
    height: 310,
    text: '本页速记 · 调试三步法\n① 读报错：先看最后一行错误类型，再看它提示的文件与行号，找到对应的代码行。\n② 查三处：冒号有没有漏、缩进有没有对齐、名字有没有拼错。\n③ 改完再运行：一次只改一个地方，确认错误消失后再继续。常见类型：SyntaxError、IndentationError、NameError、TypeError。',
    visible: false,
    background: { type: 'solid', color: '#FFFDF5' },
    radius: 20,
    padding: 22,
    shadow: cardShadow,
    style: { fontSize: 22, fontWeight: 600, color: C.ink, lineHeight: 1.7 },
  });
  const navHint = t({
    id: 'py-dbg-navhint',
    name: '本页操作提示',
    x: 480,
    y: 896,
    width: 760,
    height: 54,
    text: '点击代码热点看易错行 → 翻看错误卡片 → 配对报错与原因 → 限时找错',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const audioBtn = softBtn({
    id: 'py-dbg-audio',
    name: '提示音按钮',
    label: '提示音',
    x: 1658,
    y: 896,
    width: 162,
    height: 54,
    icon: 'music',
    tone: 'plain',
    fontSize: 18,
  });
  interact(audioBtn, 'click', [act.audio('py-audio-click', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  interact(audioBtn, 'hoverEnter', [act.show('py-dbg-shortcut', 'fade')]);
  interact(audioBtn, 'hoverLeave', [act.hide('py-dbg-shortcut', 'fade')]);

  const nav = navPair('py-dbg', 'py-mul', 'py-arena');
  const ft = footer('py-dbg', 'Python 入门：条件与循环 · 第 9 页 / 共 30 页 · 调试与常见错误 · 按 H 可查看本页速记卡');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    debugCode,
    hotColon,
    hotIndent,
    hotElif,
    errFlipColon,
    errFlipIndent,
    debugTimer,
    errMatch,
    debugQuiz,
    shortcut,
    memo,
    ...nav,
    navHint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(p, 'pageEnter', [act.setVar('py_tips_open', 'false'), act.wait(500), act.show('py-dbg-shortcut', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('py-arena')], { key: '8' });
  interact(p, 'keyDown', [act.toggle('py-dbg-memo', 'pop')], { key: 'h' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'backgroundClick', [act.hide('py-dbg-shortcut', 'fade'), act.hide('py-dbg-memo', 'fade')]);

  animate(hd.kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(hd.title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(debugCode, 'slideInLeft');
  animate(hotColon, 'fadeIn');
  animate(hotIndent, 'fadeIn');
  animate(hotElif, 'fadeIn');
  animate(errFlipColon, 'riseIn');
  animate(errFlipIndent, 'riseIn');
  animate(errFlipColon, 'hoverLift');
  animate(errFlipIndent, 'hoverLift');
  animate(debugTimer, 'zoomIn', { duration: 560 });
  animate(errMatch, 'slideInRight');
  animate(debugQuiz, 'slideInRight');
  animate(audioBtn, 'fadeIn');
  animate(nav[1], 'fadeIn');

  richNotes(p, {
    minutes: 3,
    script:
      '写程序难免出错，出现红色报错信息时不要慌。Python 的报错信息其实很贴心：它会告诉我们错误类型，还会指出出错的行号。请看左边的成绩程序，它本身写法是正确的，但有三处是同学们最容易写错的地方，我点了三个热点：第一处是 if 和 elif 后面的英文冒号，漏掉冒号会报 SyntaxError，意思是「语法错误，缺少冒号」；第二处是缩进，冒号下面那行要缩进 4 个空格，而且同一层代码要对齐，混用 Tab 和空格会报 IndentationError；第三处是 elif，Python 里没有 else if 这种写法，elif 后面还要接条件。请大家点击代码右侧的三个热点看看说明，再把两张翻转卡翻开，记住错误类型和原因。中间有 60 秒限时找错计时器，大家可以用一分钟时间完成配对：SyntaxError 对应语法错误，IndentationError 对应缩进问题，NameError 说明变量名拼错或没赋值，TypeError 常发生在数字和字符串直接相加的时候。最后请完成右侧找错题：运行程序输入 85，会打印什么？答案是 B。',
    goal: '能读懂常见报错类型（SyntaxError、IndentationError、NameError、TypeError）的含义，掌握「读报错 → 查三处 → 改完再运行」的调试方法。',
    points: [
      '报错信息先看错误类型，再看行号，就能快速定位到出错的代码行。',
      'SyntaxError 多与缺少冒号、括号或拼写有关；IndentationError 是缩进问题。',
      'NameError 表示名字没定义或拼错；TypeError 常出现在数字与字符串混用时。',
      '调试三步法：读报错 → 查冒号、缩进、拼写 → 改完再运行确认。',
    ],
    question: '如果运行时报了 IndentationError，你应该先检查什么？',
    answer: '先检查报错那一行和它上一行的缩进：冒号下一行是否缩进 4 个空格，同一层语句是否对齐，有没有把 Tab 和空格混在一起。',
    operation: '点击代码右侧三个热点查看易错行说明；翻开两张翻转卡；用 60 秒计时器完成报错与原因的连线配对；最后做右侧找错题。',
    transition: '学会了看报错，接下来就是检验成果的时候。我们到第 10 页，用六关闯关题把整节课的知识都用上。',
    board: '调试三步：读报错类型与行号 → 查冒号、缩进、拼写 → 改完再运行；四类常见错误：SyntaxError / IndentationError / NameError / TypeError。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 10 页：六关闯关练习
function buildArenaPage(): Page {
  const p = page(
    'py-arena',
    '六关代码闯关',
    { type: 'gradient', color: '#F4F7FB', color2: '#E7EFF8', angle: 135 },
    { type: 'flip', duration: 560, easing: 'easeInOutCubic' },
  );

  const confetti = effect({
    id: 'py-ar-effect',
    name: '通关彩带特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.yellow, C.mint, C.sky, C.coral, '#FFFFFF'],
    count: 110,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const hd = header('py-ar', { kicker: '第 10 页 · 六关闯关', title: '闯关练习：把判断与循环用起来', num: '10 / 30' });

  const lead = t({
    id: 'py-ar-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '六关连闯：2 道选择 + 2 道填空 + 1 道连线 + 1 道排序，限时 60 秒，每题都请先想清楚条件再作答。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 第 1 列：选择关 1
  const quizA = quiz({
    id: 'py-ar-quiz-1',
    name: '选择关 1 · 比较运算符',
    x: 96,
    y: 252,
    width: 330,
    height: 628,
    prefix: '选择关 1',
    question: '下面哪个条件表示「温度高于 30 度」？',
    options: [
      { id: 'py-ar-quiz1-opt-1', text: '温度 > 30', correct: true },
      { id: 'py-ar-quiz1-opt-2', text: '温度 < 30', correct: false },
      { id: 'py-ar-quiz1-opt-3', text: '温度 = 30', correct: false },
      { id: 'py-ar-quiz1-opt-4', text: '温度 >= 30', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_q_arena1',
    explanation: '「高于 30 度」不含等于，应写成 温度 > 30；若写 >= 30，就把 30 度也算进去了。',
    correctText: '正确！高于不含等于，用 >。',
    wrongText: '再想想：「高于」包含 30 度本身吗？',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.yellowDeep,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 18,
      questionSize: 24,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 第 2 列：选择关 2
  const quizB = quiz({
    id: 'py-ar-quiz-2',
    name: '选择关 2 · 循环变量更新',
    x: 445,
    y: 252,
    width: 330,
    height: 628,
    prefix: '选择关 2',
    question: 'while 循环里忘记写 i = i + 1，会发生什么？',
    options: [
      { id: 'py-ar-quiz2-opt-1', text: '条件一直为 True，无限循环', correct: true },
      { id: 'py-ar-quiz2-opt-2', text: '程序报错并退出', correct: false },
      { id: 'py-ar-quiz2-opt-3', text: '循环只执行 1 次', correct: false },
      { id: 'py-ar-quiz2-opt-4', text: 'i 会自动加 1', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_q_arena2',
    explanation: '循环变量不更新，条件永远成立，循环停不下来；写 while 一定要检查循环变量是否在变化。',
    correctText: '正确！循环变量不更新会变成死循环。',
    wrongText: '再想想：i 一直不变，i <= 10 还成立吗？',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.mintDark,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 18,
      questionSize: 24,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 第 3 列上：填空关 1（补全条件）
  const fillA = fillBlank({
    id: 'py-ar-fill-1',
    name: '填空关 1 · 补全条件',
    x: 794,
    y: 252,
    width: 330,
    height: 296,
    prefix: '填空关 1',
    question: '补全条件：及格的条件是 ____。',
    blanks: [
      {
        id: 'py-ar-fill1-blank',
        label: '第 1 空',
        placeholder: '如：分数 >= 60',
        answers: ['分数 >= 60', '分数>=60', '分数 >=60', '分数>= 60', 'score >= 60', 'score>=60', 'score >=60', 'score>= 60'],
        width: 160,
      },
    ],
    explanation: '「60 分及以上」就是 分数 >= 60，结果只有 True 或 False。',
    correctText: '对！>= 包含等于 60。',
    wrongText: '再想想：及格包含 60 分本身。',
    variableName: 'py_blank_arena1',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      inputBg: '#F8FAFC',
      inputBorder: '#CBD5E1',
      focusColor: C.yellowDeep,
      accent: C.yellowDeep,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 19,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 第 3 列下：填空关 2（补全循环）
  const fillB = fillBlank({
    id: 'py-ar-fill-2',
    name: '填空关 2 · 补全循环终点',
    x: 794,
    y: 560,
    width: 330,
    height: 320,
    prefix: '填空关 2',
    question: '补全循环：打印 1 到 5 应写 for i in range(1, ____):。',
    blanks: [{ id: 'py-ar-fill2-blank', label: '第 1 空', placeholder: '填一个数字', answers: ['6'], width: 120 }],
    explanation: 'range(1, 6) 生成 1、2、3、4、5，终点 6 不包含在内。',
    correctText: '对！终点写 6 才能取到 5。',
    wrongText: '再想想：range 的终点不包含在内。',
    variableName: 'py_blank_arena2',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      inputBg: '#F8FAFC',
      inputBorder: '#CBD5E1',
      focusColor: C.mintDark,
      accent: C.mintDark,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 19,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 第 4 列：连线关（报错类型与原因）
  const matchFinal = matching({
    id: 'py-ar-match',
    name: '连线关 · 报错类型与原因',
    x: 1143,
    y: 252,
    width: 330,
    height: 628,
    prompt: '连线配对：报错类型与原因',
    leftTitle: '错误类型',
    rightTitle: '常见原因',
    pairs: [
      { id: 'py-ar-pair-1', left: '缩进错误', right: '同一层代码没对齐' },
      { id: 'py-ar-pair-2', left: '语法错误', right: 'if 后面少了冒号' },
      { id: 'py-ar-pair-3', left: '名称错误', right: '变量名拼错或没赋值' },
      { id: 'py-ar-pair-4', left: '类型错误', right: '字符串和数字直接相加' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'py_match_final',
    explanation: '读报错先看类型：缩进与冒号属于语法问题；名字未定义多为拼写错误；类型错误常发生在数字和字符串混用。',
    correctText: '配对全对！',
    wrongText: '还有配对不对，再检查一下。',
    style: {
      promptColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      activeColor: '#FFF7D6',
      correctColor: C.mintDark,
      wrongColor: C.red,
      accent: C.yellowDeep,
      fontSize: 16,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 第 5 列上：排序关（for 循环代码行）
  const sortFinal = sortable({
    id: 'py-ar-sort',
    name: '排序关 · for 循环代码行',
    x: 1492,
    y: 252,
    width: 330,
    height: 470,
    prompt: '把 for 循环的 4 行代码按正确顺序排列',
    items: [
      { id: 'py-ar-sort-1', text: 'total = 0' },
      { id: 'py-ar-sort-2', text: 'for i in range(1, 6):' },
      { id: 'py-ar-sort-3', text: '    total = total + i' },
      { id: 'py-ar-sort-4', text: "print('total =', total)" },
    ],
    correctOrder: ['py-ar-sort-1', 'py-ar-sort-2', 'py-ar-sort-3', 'py-ar-sort-4'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'py_sort_final',
    explanation: '先初始化累加器，再进入 for 循环逐次累加，循环结束后输出结果。',
    correctText: '排序正确！',
    wrongText: '顺序还不对，先想想哪一行应该最先执行。',
    style: {
      promptColor: C.ink,
      itemBg: C.card,
      itemBorder: '#C7D2E1',
      itemTextColor: '#1E293B',
      activeBg: C.yellowSoft,
      activeBorder: C.yellowDeep,
      correctColor: C.mintDark,
      wrongColor: C.red,
      accent: C.yellowDeep,
      fontSize: 17,
      radius: 14,
    },
    shadow: cardShadow,
  });

  // 第 5 列下：60 秒闯关计时器
  const arenaTimer = timer({
    id: 'py-ar-timer',
    name: '闯关 60 秒计时器',
    x: 1492,
    y: 734,
    width: 330,
    height: 146,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.ink, bg: C.card, borderColor: C.line, accent: C.coral, fontSize: 40, radius: 18 },
    shadow: cardShadow,
  });

  const tip = t({
    id: 'py-ar-tip',
    name: '闯关说明提示',
    x: 1020,
    y: 64,
    width: 580,
    height: 34,
    text: '点击「提交闯关」：得分 ≥ 3 分触发彩带与成功提示音',
    visible: false,
    style: { fontSize: 16, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const memo = t({
    id: 'py-ar-memo',
    name: '本页速记卡 · 六关要点',
    x: 500,
    y: 300,
    width: 920,
    height: 310,
    text: '本页速记 · 六关闯关\n选择关：比较运算符；填空关：补全条件与 range 终点；连线关：读报错类型；排序关：循环代码的执行顺序。\n每答对一题点一次「答对 +1 分」，得分满 3 分点「提交闯关」会触发彩带与成功提示音。\n遇到卡住的题目，按 H 打开本速记卡，或回顾第 3、6、9 页。',
    visible: false,
    background: { type: 'solid', color: '#FFFDF5' },
    radius: 20,
    padding: 22,
    shadow: cardShadow,
    style: { fontSize: 22, fontWeight: 600, color: C.ink, lineHeight: 1.7 },
  });

  // 底部操作条：上一页 / 下一页 / 加分 / 状态 / 提交 / 重置 / 提示音 / 全屏
  const nav = navPair('py-ar', 'py-debug', 'py-x11', { prevX: 96, nextX: 252, nextWidth: 184 });
  const addBtn = softBtn({
    id: 'py-ar-add',
    name: '答对加一分按钮',
    label: '答对 +1 分',
    x: 448,
    y: 896,
    width: 180,
    height: 54,
    icon: 'plus',
    tone: 'mint',
    fontSize: 17,
  });
  interact(addBtn, 'click', [act.addVar('py_score', '1'), act.audio('py-audio-click', false)]);
  interact(addBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  addPressFeedback(addBtn);

  const status = t({
    id: 'py-ar-status',
    name: '动态文本 · 闯关得分与状态',
    x: 642,
    y: 896,
    width: 430,
    height: 54,
    text: '得分 {{py_score}} 分 · 状态：{{py_level}}',
    background: { type: 'solid', color: '#F5F8FC' },
    radius: 27,
    padding: 4,
    style: { fontSize: 17, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const submitBtn = softBtn({
    id: 'py-ar-submit',
    name: '提交闯关按钮',
    label: '提交闯关',
    x: 1084,
    y: 896,
    width: 220,
    height: 54,
    icon: 'trophy',
    tone: 'yellow',
    fontSize: 18,
  });
  interact(submitBtn, 'click', [
    act.wait(120),
    act.branch(
      when('py_score', 'gte', '3'),
      [
        act.setVar('py_level', '通关成功'),
        act.show('py-ar-effect', 'none'),
        act.audio('py-audio-success', false),
      ],
      [
        act.setVar('py_level', '继续加油'),
        act.hide('py-ar-effect', 'fade'),
        act.audio('py-audio-click', false),
      ],
    ),
  ]);
  interact(submitBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  interact(submitBtn, 'hoverEnter', [act.show('py-ar-tip', 'fade')]);
  interact(submitBtn, 'hoverLeave', [act.hide('py-ar-tip', 'fade')]);
  addPressFeedback(submitBtn);

  const resetBtn = softBtn({
    id: 'py-ar-reset',
    name: '重置本页按钮',
    label: '重置本页',
    x: 1316,
    y: 896,
    width: 164,
    height: 54,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 18,
  });
  interact(resetBtn, 'click', [
    act.setVar('py_score', '0'),
    act.setVar('py_level', '挑战中'),
    act.hide('py-ar-effect', 'fade'),
    act.resetPage(),
  ]);
  addPressFeedback(resetBtn);

  const audioBtn = softBtn({
    id: 'py-ar-audio',
    name: '提示音按钮',
    label: '提示音',
    x: 1492,
    y: 896,
    width: 150,
    height: 54,
    icon: 'music',
    tone: 'plain',
    fontSize: 17,
  });
  interact(audioBtn, 'click', [act.audio('py-audio-sparkle', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('py-audio-click', false)]);

  const fullBtn = softBtn({
    id: 'py-ar-full',
    name: '全屏按钮',
    label: '全屏',
    x: 1654,
    y: 896,
    width: 170,
    height: 54,
    icon: 'monitor',
    tone: 'plain',
    fontSize: 17,
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(fullBtn, 'doubleClick', [act.audio('py-audio-click', false)]);

  const ft = footer('py-ar', 'Python 入门：条件与循环 · 第 10 页 / 共 30 页 · 六关闯关练习 · 答对一题点一次「答对 +1 分」，满 3 分提交通关');

  add(
    p,
    confetti,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    quizA,
    quizB,
    fillA,
    fillB,
    matchFinal,
    sortFinal,
    arenaTimer,
    tip,
    memo,
    ...nav,
    addBtn,
    status,
    submitBtn,
    resetBtn,
    audioBtn,
    fullBtn,
    ft.rule,
    ft.label,
  );

  interact(p, 'pageEnter', [act.setVar('py_level', '挑战中'), act.wait(600), act.show('py-ar-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('py-x11')], { key: '9' });
  interact(p, 'keyDown', [act.toggle('py-ar-memo', 'pop')], { key: 'h' });
  interact(p, 'keyDown', [act.setVar('py_score', '0'), act.setVar('py_level', '挑战中'), act.resetPage()], { key: 'r' });
  interact(p, 'backgroundClick', [act.hide('py-ar-tip', 'fade'), act.hide('py-ar-memo', 'fade')]);

  animate(hd.kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(hd.title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(quizA, 'slideInLeft');
  animate(quizB, 'riseIn');
  animate(fillA, 'riseIn');
  animate(fillB, 'riseIn');
  animate(matchFinal, 'zoomIn', { duration: 600 });
  animate(sortFinal, 'slideInRight');
  animate(arenaTimer, 'fadeIn');
  animate(addBtn, 'fadeIn');
  animate(addBtn, 'pulse');
  animate(status, 'fadeIn');
  animate(submitBtn, 'zoomIn', { startMode: 'withPrev', delay: 120 });
  animate(resetBtn, 'fadeIn');
  animate(audioBtn, 'fadeIn');
  animate(fullBtn, 'fadeIn');
  animate(nav[1], 'fadeIn');

  richNotes(p, {
    minutes: 3,
    script:
      '现在进入闯关时间，我们用六道题检验今天的学习成果。第一关选择：哪个条件表示温度高于 30 度？注意「高于」不含等于，应该选 温度 > 30。第二关选择：while 循环里忘记写 i = i + 1 会怎样？循环变量不更新，条件一直成立，程序会无限循环。第三关填空：及格的条件是「分数 >= 60」，记得包含 60 分本身。第四关填空：打印 1 到 5 要写 for i in range(1, 6)，range 的终点不包含在内，写 6 才能取到 5。第五关连线：把四种错误类型和原因配起来。第六关排序：把 for 循环的四行代码按正确顺序排好——先初始化 total = 0，再写 for 循环，循环体里累加，循环结束后打印。每答对一题，就点一下底部「答对 +1 分」，看「得分 {{py_score}} 分」的变化；累计满 3 分后点「提交闯关」，会触发彩带和成功提示音。限时 60 秒，旁边有计时器，时间到就停笔核对。',
    goal: '综合运用比较运算符、分支、循环与调试知识完成六关练习，并学会用得分反馈评估自己的掌握情况。',
    points: [
      '「高于」用 >、「不低于」用 >=，边界值要判断清楚。',
      'while 循环变量不更新会死循环；range 终点不包含在序列里。',
      '四类常见错误要能按名称判断：语法、缩进、名称、类型。',
      '代码排序口诀：先初始化，再写循环，循环体内累加，结束后输出。',
    ],
    question: '如果 range 写成 range(1, 5)，打印 1 到 5 的程序会发生什么？',
    answer: 'range(1, 5) 只能生成 1、2、3、4，取不到 5，所以只会打印 4 个数，少了 5；要打印 1 到 5 必须写 range(1, 6)。',
    operation: '依次完成 6 个闯关组件；每答对一题点击「答对 +1 分」；满 3 分后点击「提交闯关」查看彩带与提示音；按 H 打开速记卡；点「重置本页」可重新挑战。',
    transition: '六关闯关结束，接下来进入第 05 章「代码闯关营」，用打地鼠算术、快问快答和代码拼图把判断与循环玩成实力。',
    board: '六关要点：> 与 >=；while 要更新变量；range 终点加 1；报错看类型；循环先初始化再累加。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 30 页：课堂小结与分层作业
function buildSummaryPage(): Page {
  const p = page(
    'py-summary',
    '复盘与分层作业',
    { type: 'gradient', color: '#0A1020', color2: '#16233F', angle: 135 },
    { type: 'fade', duration: 520, easing: 'easeInOutCubic' },
  );

  const confetti = effect({
    id: 'py-sm-effect',
    name: '课堂小结彩带特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.yellow, C.mint, C.sky, C.coral, '#FFFFFF'],
    count: 120,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: true,
  });

  const hd = header('py-sm', { kicker: '第 30 页 · 课堂小结', title: '把判断与循环装进口袋', num: '30 / 30', dark: true });

  const lead = t({
    id: 'py-sm-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '回顾三件事：条件表达式的结果只有 True / False；if / elif / else 负责选择；for / while 负责重复，break 与 continue 负责提前结束或跳过。',
    style: { fontSize: 23, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 左列：三张要点卡片
  const cardSpecs = [
    {
      key: '1',
      y: 252,
      iconName: 'target',
      iconColor: C.yellow,
      iconBg: '#1E3358',
      title: '① 判断：if / elif / else',
      body: '条件为 True 走 if，为 False 走 else；多分支从上往下判断，命中即停。',
    },
    {
      key: '2',
      y: 424,
      iconName: 'refresh',
      iconColor: C.mint,
      iconBg: '#183C3E',
      title: '② 循环：for / while',
      body: 'for 遍历序列，while 按条件重复；循环变量要更新，避免死循环，range 终点不包含。',
    },
    {
      key: '3',
      y: 596,
      iconName: 'shield',
      iconColor: C.sky,
      iconBg: '#1E3358',
      title: '③ 调试：读报错、查冒号缩进',
      body: '先看错误类型与行号：SyntaxError 查冒号和拼写，IndentationError 查缩进对齐。',
    },
  ];
  const cards = cardSpecs.map((spec) =>
    group(
      [
        shape('roundRect', {
          id: `py-sm-card-${spec.key}-bg`,
          name: `要点卡 ${spec.key} 底板`,
          x: 0,
          y: 0,
          width: 820,
          height: 156,
          radius: 22,
          fill: { type: 'solid', color: '#13203A' },
          stroke: { color: '#2B4269', width: 2 },
          shadow: darkShadow,
        }),
        icon({
          id: `py-sm-card-${spec.key}-icon`,
          name: `要点卡 ${spec.key} 图标`,
          x: 24,
          y: 38,
          width: 80,
          height: 80,
          icon: spec.iconName,
          color: spec.iconColor,
          strokeWidth: 2.2,
          background: { type: 'solid', color: spec.iconBg },
          radius: 22,
        }),
        t({
          id: `py-sm-card-${spec.key}-title`,
          name: `要点卡 ${spec.key} 标题`,
          x: 124,
          y: 20,
          width: 660,
          height: 36,
          text: spec.title,
          style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `py-sm-card-${spec.key}-body`,
          name: `要点卡 ${spec.key} 说明`,
          x: 124,
          y: 60,
          width: 668,
          height: 80,
          text: spec.body,
          style: { fontSize: 19, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.55 },
        }),
      ],
      {
        id: `py-sm-card-${spec.key}`,
        name: `课堂小结要点卡 ${spec.key}`,
        x: 96,
        y: spec.y,
        width: 820,
        height: 156,
      },
    ),
  );

  // 左列下：分层作业
  const homework = group(
    [
      shape('roundRect', {
        id: 'py-sm-hw-bg',
        name: '分层作业底板',
        x: 0,
        y: 0,
        width: 820,
        height: 112,
        radius: 20,
        fill: { type: 'solid', color: '#16233F' },
        stroke: { color: '#2B4269', width: 2 },
      }),
      t({
        id: 'py-sm-hw-title',
        name: '分层作业标题',
        x: 22,
        y: 10,
        width: 320,
        height: 30,
        text: '课后分层作业',
        style: { fontSize: 20, fontWeight: 800, color: C.yellow, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-sm-hw-body',
        name: '分层作业内容',
        x: 22,
        y: 42,
        width: 780,
        height: 64,
        text: '基础：补全成绩等级评定程序，并运行 95、85、60、30 四组数据；提升：用 for 求 1～100 的偶数和；挑战：用 while 写猜数字游戏，给出「太大 / 太小」提示。',
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.45 },
      }),
    ],
    { id: 'py-sm-homework', name: '课后分层作业卡', x: 96, y: 768, width: 820, height: 112 },
  );

  // 右列：课堂投票选择题
  const voteQuiz = quiz({
    id: 'py-sm-quiz',
    name: '课堂投票 · 查漏补缺选择题',
    x: 980,
    y: 252,
    width: 844,
    height: 530,
    prefix: '课堂投票 · 抢答',
    question: '下面关于判断与循环的说法，哪一项是正确的？',
    options: [
      { id: 'py-sm-quiz-opt-1', text: 'else 可以单独使用，不需要 if', correct: false },
      { id: 'py-sm-quiz-opt-2', text: 'while 的条件一直为 True 时，循环会一直执行', correct: true },
      { id: 'py-sm-quiz-opt-3', text: 'for 循环的循环体只会执行一次', correct: false },
      { id: 'py-sm-quiz-opt-4', text: 'break 只是跳过本轮，循环还会继续', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_q_vote',
    explanation: 'while 靠条件控制，条件始终为 True 且没有 break 就会一直循环；else 不能单独使用；for 会遍历序列中的每个元素；continue 才是跳过本轮，break 是结束整个循环。',
    correctText: '正确！while 靠条件控制，条件恒为 True 就会一直循环。',
    wrongText: '再读一遍每个选项：else 不能单独用，break 是结束循环。',
    style: {
      questionColor: C.onDark,
      textColor: '#E8F0FA',
      cardBg: '#13203A',
      cardBorder: '#2B4269',
      optionBg: '#1B2B48',
      optionHoverBg: '#243A60',
      accent: C.yellow,
      correctColor: '#1F9D6B',
      wrongColor: '#EF4444',
      fontSize: 19,
      questionSize: 26,
      radius: 22,
    },
    shadow: darkShadow,
  });

  const tip = t({
    id: 'py-sm-tip',
    name: '本课学习提示',
    x: 980,
    y: 798,
    width: 844,
    height: 82,
    text: '学习提示：点「重新学习」回到第 1 页重新走一遍；点「返回封面」直达封面；按 F 全屏；点「停止音频」结束所有提示音；按 H 可再次显示或隐藏本提示。',
    visible: false,
    background: { type: 'solid', color: '#16233F' },
    radius: 18,
    padding: 12,
    style: { fontSize: 18, fontWeight: 600, color: C.yellow, lineHeight: 1.5 },
  });

  // 底部按钮组：上一页 / 重新学习 / 返回封面 / 全屏演示 / 停止音频 / 学习提示 / 提示音
  const prevBtn = softBtn({
    id: 'py-sm-prev',
    name: '上一页按钮',
    label: '上一页',
    x: 96,
    y: 896,
    width: 144,
    height: 54,
    icon: 'arrowLeft',
    tone: 'ghost',
    fontSize: 18,
  });
  interact(prevBtn, 'click', [act.goto('py-x29')]);

  const restartBtn = softBtn({
    id: 'py-sm-restart',
    name: '重新学习按钮',
    label: '重新学习',
    x: 252,
    y: 896,
    width: 190,
    height: 54,
    icon: 'refresh',
    tone: 'yellow',
    fontSize: 18,
  });
  interact(restartBtn, 'click', [act.restart()]);
  interact(restartBtn, 'doubleClick', [act.audio('py-audio-click', false)]);
  addPressFeedback(restartBtn);

  const coverBtn = softBtn({
    id: 'py-sm-cover',
    name: '返回封面按钮',
    label: '返回封面',
    x: 454,
    y: 896,
    width: 190,
    height: 54,
    icon: 'home',
    tone: 'ghost',
    fontSize: 18,
  });
  interact(coverBtn, 'click', [act.goto('py-cover')]);
  interact(coverBtn, 'doubleClick', [act.audio('py-audio-click', false)]);

  const fullBtn = softBtn({
    id: 'py-sm-full',
    name: '全屏演示按钮',
    label: '全屏演示',
    x: 656,
    y: 896,
    width: 190,
    height: 54,
    icon: 'monitor',
    tone: 'ghost',
    fontSize: 18,
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(fullBtn, 'doubleClick', [act.audio('py-audio-click', false)]);

  const stopBtn = softBtn({
    id: 'py-sm-stop',
    name: '停止音频按钮',
    label: '停止音频',
    x: 858,
    y: 896,
    width: 190,
    height: 54,
    icon: 'stop',
    tone: 'ghost',
    fontSize: 18,
  });
  interact(stopBtn, 'click', [act.stopAudio()]);
  interact(stopBtn, 'hoverEnter', [act.show('py-sm-tip', 'fade')]);
  interact(stopBtn, 'hoverLeave', [act.hide('py-sm-tip', 'fade')]);

  const toggleBtn = softBtn({
    id: 'py-sm-toggle',
    name: '学习提示按钮',
    label: '学习提示',
    x: 1060,
    y: 896,
    width: 190,
    height: 54,
    icon: 'lightbulb',
    tone: 'ghost',
    fontSize: 18,
  });
  interact(toggleBtn, 'click', [act.toggle('py-sm-tip', 'fade'), act.toggleVar('py_tips_open')]);

  const audioBtn = softBtn({
    id: 'py-sm-audio',
    name: '提示音按钮',
    label: '提示音',
    x: 1262,
    y: 896,
    width: 160,
    height: 54,
    icon: 'music',
    tone: 'ghost',
    fontSize: 18,
  });
  interact(audioBtn, 'click', [act.audio('py-audio-success', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  addPressFeedback(audioBtn);

  const status = t({
    id: 'py-sm-status',
    name: '课程结束说明',
    x: 1440,
    y: 896,
    width: 384,
    height: 54,
    text: '本节学习完成 · 共 30 页',
    style: { fontSize: 18, fontWeight: 600, color: C.onDarkMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const ft = footer('py-sm', 'Python 入门：条件与循环 · 第 30 页 / 共 30 页 · 课堂小结与分层作业 · 谢谢同学们，下课！', true);

  add(
    p,
    confetti,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    cards[0],
    cards[1],
    cards[2],
    homework,
    voteQuiz,
    tip,
    prevBtn,
    restartBtn,
    coverBtn,
    fullBtn,
    stopBtn,
    toggleBtn,
    audioBtn,
    status,
    ft.rule,
    ft.label,
  );

  interact(p, 'pageEnter', [act.setVar('py_tips_open', 'false'), act.wait(900), act.show('py-sm-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('py-sm-tip', 'fade'), act.toggleVar('py_tips_open')], { key: 'h' });
  interact(p, 'keyDown', [act.restart()], { key: 'r' });
  interact(p, 'keyDown', [act.goto('py-cover')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(true)], { key: 'Escape' });
  interact(p, 'backgroundClick', [act.hide('py-sm-tip', 'fade'), act.setVar('py_tips_open', 'false')]);

  animate(hd.kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(hd.title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(cards[0], 'riseIn');
  animate(cards[1], 'riseIn');
  animate(cards[2], 'riseIn');
  animate(homework, 'riseIn');
  animate(voteQuiz, 'zoomIn', { duration: 620 });
  animate(prevBtn, 'fadeIn');
  animate(restartBtn, 'zoomIn', { startMode: 'withPrev', delay: 140 });
  animate(coverBtn, 'fadeIn');
  animate(fullBtn, 'fadeIn');
  animate(stopBtn, 'fadeIn');
  animate(toggleBtn, 'fadeIn');
  animate(audioBtn, 'fadeIn');
  animate(status, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，这节课我们围绕「条件与循环」走了完整的一圈。请看左边的三张要点卡：第一张是判断，if / elif / else 让程序根据条件选择走哪条路，多分支从上往下判断、命中即停；第二张是循环，for 用来遍历序列，while 用来按条件重复，循环变量一定要更新，range 的终点不包含在内；第三张是调试，遇到报错先读错误类型和行号，再查冒号、缩进和拼写。右侧是一道课堂投票题，请大家选出正确的说法——答案是第二个：while 的条件一直为 True 时，循环会一直执行，所以一定要有让条件变成 False 的语句。最后布置分层作业：基础题补全成绩等级评定程序并运行四组数据；提升题用 for 求 1 到 100 的偶数和；挑战题用 while 写一个猜数字游戏，给出「太大」「太小」提示。底部按钮可以「重新学习」回到第 1 页，「返回封面」直达封面，也可以全屏演示、停止音频或再次显示学习提示。谢谢同学们的参与，下课！',
    goal: '系统回顾本课知识结构，用一道投票题查漏补缺，并明确基础、提升、挑战三层课后作业。',
    points: [
      '判断三兄弟：if、if / else、if / elif / else，命中即停、else 兜底。',
      '循环两兄弟：for 遍历序列、while 按条件重复；break 结束循环、continue 跳过本轮。',
      '调试三步：读报错类型与行号 → 查冒号、缩进、拼写 → 改完再运行。',
      '分层作业：基础补全成绩程序，提升求偶数和，挑战写猜数字游戏。',
    ],
    question: '学完这一课，你觉得哪一部分最有收获？还有哪一处需要再练一练？',
    answer: '开放回答：可以结合自己的情况说，例如「多分支的条件顺序容易写反」「while 循环忘了更新 i」，对应复习第 4 页和第 6 页。',
    operation: '完成右侧投票题；点击「学习提示」开关提示卡；点「重新学习」回到第 1 页；点「返回封面」直达封面；按 F 全屏、按 H 切换提示、按 R 重新学习、点击空白处收起提示。',
    transition: '课后请完成分层作业，下节课我们继续学习列表与函数的更多用法。',
    board: '本课小结：判断会选路，循环会重复；写代码三查：冒号、缩进、拼写；作业分层：基础、提升、挑战。',
  });

  return p;
}

// ================================================================ 扩展页通用辅助（第 11–29 页）

/** 扩展页入场：按固定延迟逐项入场；首项 delay 为 0，保证首屏拍不超过 800ms */
function extEnter(items: Array<[SceneNode, string, number, number?]>): void {
  for (const [node, preset, delay, duration] of items) {
    animate(node, preset, { startMode: 'delay', delay, duration: duration ?? 480 });
  }
}

/** 循环装饰：以较大延迟另起一拍，不挤占首屏入场 */
function extLoop(node: SceneNode, presetId: string, delay: number, duration: number): void {
  animate(node, presetId, { startMode: 'delay', delay, duration });
}

/** 点击反馈：click 触发的弹性放大，不占入场轨道 */
function extClickPop(node: SceneNode): void {
  animate(node, 'pop', { trigger: 'click', duration: 480 });
}

/** 悬停上浮反馈 */
function extHoverLift(node: SceneNode): void {
  animate(node, 'hoverLift');
}

/** 扩展页圆角卡片底板（group 局部坐标） */
function extCardBg(
  id: string,
  width: number,
  height: number,
  opts: { fill?: string; stroke?: string; radius?: number; shadow?: typeof cardShadow | typeof darkShadow; strokeWidth?: number } = {},
): ShapeNode {
  return shape('roundRect', {
    id,
    name: '卡片底板',
    x: 0,
    y: 0,
    width,
    height,
    radius: opts.radius ?? 22,
    fill: { type: 'solid', color: opts.fill ?? C.card },
    stroke: { color: opts.stroke ?? C.line, width: opts.strokeWidth ?? 2 },
    shadow: opts.shadow ?? cardShadow,
  });
}

/** 状态横幅（初始隐藏，由交互 show / hide 控制）：图标 + 文案 */
function extBanner(input: {
  id: string;
  name?: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  bg: string;
  border: string;
  icon: string;
  iconColor: string;
  iconBg?: string;
  text: string;
  textColor: string;
  fontSize?: number;
  visible?: boolean;
}): GroupNode {
  const height = input.height ?? 72;
  return group(
    [
      shape('roundRect', {
        id: `${input.id}-bg`,
        name: '状态横幅底板',
        x: 0,
        y: 0,
        width: input.width,
        height,
        radius: Math.min(20, height / 2),
        fill: { type: 'solid', color: input.bg },
        stroke: { color: input.border, width: 1.5 },
        shadow: cardShadow,
      }),
      icon({
        id: `${input.id}-icon`,
        name: '状态横幅图标',
        x: 16,
        y: Math.round((height - 32) / 2),
        width: 32,
        height: 32,
        icon: input.icon,
        color: input.iconColor,
        strokeWidth: 2.4,
        ...(input.iconBg ? { background: { type: 'solid' as const, color: input.iconBg }, radius: 10 } : {}),
      }),
      t({
        id: `${input.id}-text`,
        name: '状态横幅文字',
        x: 58,
        y: 0,
        width: input.width - 74,
        height,
        text: input.text,
        style: {
          fontSize: input.fontSize ?? 18,
          fontWeight: 700,
          color: input.textColor,
          valign: 'middle',
          wrap: false,
          lineHeight: 1.35,
        },
      }),
    ],
    {
      id: input.id,
      name: input.name ?? '状态横幅（初始隐藏）',
      x: input.x,
      y: input.y,
      width: input.width,
      height,
      visible: input.visible ?? false,
    },
  );
}

/** 扩展页提示音按钮：单击点击音、双击闪耀音，附带点击弹跳反馈 */
function extAudioBtn(prefix: string): ButtonNode {
  const node = softBtn({
    id: `${prefix}-audio`,
    name: '提示音按钮',
    label: '提示音',
    x: 1658,
    y: 896,
    width: 162,
    height: 54,
    icon: 'music',
    tone: 'plain',
    fontSize: 18,
  });
  interact(node, 'click', [act.audio('py-audio-click', false)]);
  interact(node, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  extClickPop(node);
  return node;
}

/** 扩展页底部操作提示文字 */
function extHint(prefix: string, text: string): TextNode {
  return t({
    id: `${prefix}-hintbar`,
    name: '本页操作提示',
    x: 480,
    y: 896,
    width: 1140,
    height: 54,
    text,
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 扩展页通用快捷键：F 全屏、R 重置本页 */
function extKeys(p: Page): void {
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
}

type MoleTone = 'yellow' | 'mint' | 'sky' | 'coral';

/** 打地鼠按钮：统一尺寸与配色的可点击地鼠 */
function extMoleBtn(id: string, index: number, x: number, y: number, tone: MoleTone): ButtonNode {
  const tones: Record<MoleTone, { background: string; hoverBackground: string; textColor: string; borderColor: string }> = {
    yellow: { background: C.yellow, hoverBackground: '#FFE066', textColor: '#3A2A00', borderColor: C.yellowDeep },
    mint: { background: C.mint, hoverBackground: '#5CE8AE', textColor: '#06331F', borderColor: C.mintDark },
    sky: { background: C.sky, hoverBackground: '#7CC2FF', textColor: '#0B2A4A', borderColor: C.skyInk },
    coral: { background: C.coral, hoverBackground: '#FF9377', textColor: '#FFFFFF', borderColor: C.coralInk },
  };
  return btn({
    id,
    name: `地鼠 ${index}`,
    x,
    y,
    width: 190,
    height: 176,
    label: `地鼠 ${index}`,
    icon: 'zap',
    iconPosition: 'left',
    hoverEffect: 'scale',
    style: { ...tones[tone], fontSize: 24, fontWeight: 800, radius: 26, borderWidth: 3, paddingX: 14 },
  });
}

// ---------------------------------------------------------------- 第 11 页：第 05 章 代码闯关营（章节页）
function buildExtCh5Page(): Page {
  const p = page(
    'py-x11',
    '第 05 章 · 代码闯关营',
    { type: 'gradient', color: '#0A1020', color2: '#16233F', angle: 135 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );
  const hd = header('py-x11', { kicker: '第 05 章 · 代码闯关营', title: '代码闯关营：把判断与循环玩成实力', num: '11 / 30', dark: true });

  const glowA = shape('ellipse', {
    id: 'py-x11-glow-a',
    name: '右上薄荷光晕',
    x: 1280,
    y: 220,
    width: 520,
    height: 520,
    fill: { type: 'solid', color: C.mint, opacity: 0.08 },
  });
  const glowB = shape('ellipse', {
    id: 'py-x11-glow-b',
    name: '左下黄色光晕',
    x: 40,
    y: 560,
    width: 460,
    height: 460,
    fill: { type: 'solid', color: C.yellow, opacity: 0.06 },
  });

  const bigNum = t({
    id: 'py-x11-big',
    name: '章节大号数字 05',
    x: 96,
    y: 226,
    width: 400,
    height: 200,
    text: '05',
    style: { fontSize: 176, fontWeight: 800, color: '#1E3A63', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
  });
  const bigCap = t({
    id: 'py-x11-bigcap',
    name: '章节英文标注',
    x: 96,
    y: 430,
    width: 400,
    height: 30,
    text: 'C H A P T E R  0 5',
    style: { fontSize: 17, fontWeight: 700, color: C.yellow, align: 'center', valign: 'middle', letterSpacing: 4, wrap: false, lineHeight: 1.3 },
  });

  const leftCard = group(
    [
      shape('roundRect', {
        id: 'py-x11-goal-bg',
        name: '本章任务底板',
        x: 0,
        y: 0,
        width: 400,
        height: 300,
        radius: 22,
        fill: { type: 'solid', color: '#13203A' },
        stroke: { color: '#2B4269', width: 2 },
        shadow: darkShadow,
      }),
      icon({
        id: 'py-x11-goal-icon',
        name: '本章任务图标',
        x: 24,
        y: 22,
        width: 56,
        height: 56,
        icon: 'shield',
        color: C.yellow,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1E3358' },
        radius: 16,
      }),
      t({
        id: 'py-x11-goal-title',
        name: '本章任务标题',
        x: 96,
        y: 24,
        width: 280,
        height: 36,
        text: '本章任务',
        style: { fontSize: 25, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x11-goal-sub',
        name: '本章任务说明',
        x: 96,
        y: 60,
        width: 280,
        height: 24,
        text: '6 个挑战 · 个个有反馈',
        style: { fontSize: 15, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x11-goal-line1',
        name: '本章任务第 1 条',
        x: 26,
        y: 104,
        width: 350,
        height: 34,
        text: '① 打地鼠算术：算结果，敲地鼠',
        style: { fontSize: 17, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'py-x11-goal-line2',
        name: '本章任务第 2 条',
        x: 26,
        y: 146,
        width: 350,
        height: 34,
        text: '② 快问快答：3 轮抢答计分',
        style: { fontSize: 17, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'py-x11-goal-line3',
        name: '本章任务第 3 条',
        x: 26,
        y: 188,
        width: 350,
        height: 34,
        text: '③ 代码拼图 + Bug 猎人 + 追踪器',
        style: { fontSize: 17, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'py-x11-goal-foot',
        name: '本章任务结语',
        x: 26,
        y: 244,
        width: 350,
        height: 30,
        text: '全部挑战都有即时反馈与重置按钮',
        style: { fontSize: 15, fontWeight: 600, color: C.yellow, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'py-x11-goal', name: '本章任务卡', x: 96, y: 490, width: 400, height: 300 },
  );

  const routeStep = stepper({
    id: 'py-x11-route',
    name: '闯关路线步骤条',
    x: 540,
    y: 220,
    width: 1284,
    height: 190,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'py_x11_step',
    steps: [
      { id: 'py-x11-step-1', title: '打地鼠', desc: '算结果\n敲地鼠', icon: 'target' },
      { id: 'py-x11-step-2', title: '快问快答', desc: '3 轮抢答\n计分', icon: 'zap' },
      { id: 'py-x11-step-3', title: '代码拼图', desc: '拖拽排好\n循环代码', icon: 'layers' },
      { id: 'py-x11-step-4', title: 'Bug 猎人', desc: '点击热点\n找出错误', icon: 'search' },
      { id: 'py-x11-step-5', title: '循环追踪器', desc: '拖动滑块\n看变化', icon: 'settings' },
    ],
    style: {
      accent: C.yellowDeep,
      doneColor: C.mint,
      lineColor: '#3A5480',
      titleColor: C.onDark,
      descColor: C.onDarkMuted,
      cardBg: '#13203A',
      borderColor: '#2B4269',
      titleSize: 18,
      descSize: 13,
      radius: 14,
    },
    shadow: darkShadow,
  });

  const challengeSpecs = [
    { key: '1', title: '打地鼠 · 第 1 关', desc: '10 // 3 的结果敲几只', icon: 'target', color: C.yellow, x: 540, y: 436 },
    { key: '2', title: '打地鼠 · 第 2 关', desc: 'range(2, 9) 循环几次', icon: 'refresh', color: C.mint, x: 966, y: 436 },
    { key: '3', title: '快问快答擂台', desc: '3 轮抢答 · 限时 90 秒', icon: 'zap', color: C.sky, x: 1392, y: 436 },
    { key: '4', title: '代码拼图', desc: '偶数求和代码排排坐', icon: 'layers', color: C.coral, x: 540, y: 598 },
    { key: '5', title: 'Bug 猎人', desc: '3 个热点找出 3 只 Bug', icon: 'search', color: C.yellow, x: 966, y: 598 },
    { key: '6', title: '循环追踪器', desc: '拖 n 看奇数之和', icon: 'settings', color: C.mint, x: 1392, y: 598 },
  ];
  const challengeCards: GroupNode[] = challengeSpecs.map((spec) =>
    group(
      [
        shape('roundRect', {
          id: `py-x11-card-${spec.key}-bg`,
          name: `挑战卡 ${spec.key} 底板`,
          x: 0,
          y: 0,
          width: 404,
          height: 140,
          radius: 20,
          fill: { type: 'solid', color: '#13203A' },
          stroke: { color: '#2B4269', width: 2 },
          shadow: darkShadow,
        }),
        icon({
          id: `py-x11-card-${spec.key}-icon`,
          name: `挑战卡 ${spec.key} 图标`,
          x: 20,
          y: 36,
          width: 68,
          height: 68,
          icon: spec.icon,
          color: spec.color,
          strokeWidth: 2.2,
          background: { type: 'solid', color: '#1E3358' },
          radius: 18,
        }),
        t({
          id: `py-x11-card-${spec.key}-title`,
          name: `挑战卡 ${spec.key} 标题`,
          x: 104,
          y: 20,
          width: 290,
          height: 36,
          text: spec.title,
          style: { fontSize: 21, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `py-x11-card-${spec.key}-desc`,
          name: `挑战卡 ${spec.key} 说明`,
          x: 104,
          y: 58,
          width: 290,
          height: 28,
          text: spec.desc,
          style: { fontSize: 15, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `py-x11-card-${spec.key}-no`,
          name: `挑战卡 ${spec.key} 序号`,
          x: 330,
          y: 96,
          width: 56,
          height: 30,
          text: `0${spec.key}`,
          style: { fontSize: 20, fontWeight: 800, color: spec.color, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ],
      {
        id: `py-x11-card-${spec.key}`,
        name: `挑战项目卡 ${spec.key}`,
        x: spec.x,
        y: spec.y,
        width: 404,
        height: 140,
      },
    ),
  );

  const startBtn = softBtn({
    id: 'py-x11-start',
    name: '进入第 1 关按钮',
    label: '进入第 1 关',
    x: 540,
    y: 790,
    width: 270,
    height: 66,
    icon: 'play',
    tone: 'yellow',
    fontSize: 23,
    radius: 33,
  });
  const badgeBtn = softBtn({
    id: 'py-x11-badge-btn',
    name: '闯关徽章按钮',
    label: '闯关徽章',
    x: 834,
    y: 790,
    width: 220,
    height: 66,
    icon: 'trophy',
    tone: 'ghost',
    fontSize: 21,
    radius: 33,
  });
  const badgeCard = group(
    [
      shape('roundRect', {
        id: 'py-x11-badge-bg',
        name: '徽章说明底板',
        x: 0,
        y: 0,
        width: 630,
        height: 82,
        radius: 18,
        fill: { type: 'solid', color: '#16263F' },
        stroke: { color: '#3A5480', width: 2 },
      }),
      icon({
        id: 'py-x11-badge-icon',
        name: '徽章说明图标',
        x: 18,
        y: 20,
        width: 42,
        height: 42,
        icon: 'trophy',
        color: C.yellow,
        strokeWidth: 2.1,
      }),
      t({
        id: 'py-x11-badge-text',
        name: '徽章说明文字',
        x: 74,
        y: 0,
        width: 538,
        height: 82,
        text: '闯关徽章：完成 6 个挑战，点亮「代码闯关达人」！',
        style: { fontSize: 18, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: 'py-x11-badge-card', name: '徽章说明卡（初始隐藏）', x: 1084, y: 782, width: 630, height: 82, visible: false },
  );

  const hot = hotspot({
    id: 'py-x11-hot',
    name: '热点 · 闯关小提示',
    x: 1754,
    y: 586,
    width: 48,
    height: 48,
    label: '小提示',
    tip: '每个挑战都能单独重玩：答错或卡住时可以点页面上的提示按钮，或按 R 重置本页重新开始。',
    color: C.yellow,
    labelColor: C.onDark,
    labelPosition: 'top',
    pulse: true,
    tipWidth: 320,
  });

  const nav = navPair('py-x11', 'py-arena', 'py-x12');
  const hint = extHint('py-x11', '点击「进入第 1 关」开始挑战 · 点「闯关徽章」查看奖励 · 点击步骤条查看路线 · 按 R 重置本页');
  const audioBtn = extAudioBtn('py-x11');
  const ft = footer('py-x11', 'Python 入门：条件与循环 · 第 11 页 / 共 30 页 · 第 05 章 代码闯关营 · 6 个挑战等你来战', true);

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    glowA,
    glowB,
    bigNum,
    bigCap,
    routeStep,
    leftCard,
    ...challengeCards,
    startBtn,
    badgeBtn,
    badgeCard,
    hot,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(startBtn, 'click', [act.goto('py-x12')]);
  interact(startBtn, 'doubleClick', [act.audio('py-audio-click', false)]);
  addPressFeedback(startBtn);
  interact(badgeBtn, 'click', [act.toggle('py-x11-badge-card', 'pop'), act.audio('py-audio-click', false)]);
  interact(badgeBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  extClickPop(badgeBtn);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [bigNum, 'zoomIn', 120, 620],
    [bigCap, 'fadeIn', 180, 420],
    [routeStep, 'slideInRight', 220, 600],
    [leftCard, 'riseIn', 280, 520],
    [challengeCards[0], 'riseIn', 330, 500],
    [challengeCards[1], 'riseIn', 370, 500],
    [challengeCards[2], 'riseIn', 410, 500],
    [challengeCards[3], 'riseIn', 450, 500],
    [challengeCards[4], 'riseIn', 490, 500],
    [challengeCards[5], 'riseIn', 530, 500],
    [startBtn, 'zoomIn', 580, 500],
    [badgeBtn, 'fadeIn', 630, 460],
    [hot, 'fadeIn', 670, 420],
    [hd.num, 'fadeIn', 200, 420],
    [nav[0], 'fadeIn', 700, 420],
    [nav[1], 'fadeIn', 730, 420],
    [audioBtn, 'fadeIn', 760, 420],
  ]);
  extLoop(glowA, 'breathe', 1100, 2600);
  extLoop(glowB, 'pulseLoop', 1400, 3000);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到第 05 章「代码闯关营」！前面九页我们已经把条件判断、if 分支、for 与 while 循环、成绩等级评定、九九乘法表、调试排错和六关闯关都走了一遍。现在进入实战环节：本章共有 6 个挑战、7 页内容，分成三个小关卡。第一关是「打地鼠算术」两页：屏幕右侧会给出算式或程序，算出结果是几，就在左侧地鼠田里敲几只地鼠，敲对会自动弹出过关横幅并撒彩带，敲多了会有提醒，点「重新开始」就能重置。第二关是「快问快答」：限时 90 秒连答 3 题，看代码预测输出，点 A、B、C 作答，答对得分。第三关包括代码拼图、Bug 猎人和循环追踪器。点击页面上的步骤条可以预览闯关路线，点「闯关徽章」能看到本章奖励，点「进入第 1 关」直接开始。',
    goal: '明确第 05 章「代码闯关营」的 6 个挑战与闯关规则，带着目标进入实战挑战。',
    points: [
      '本章 6 个挑战：打地鼠算术 ×2、快问快答、代码拼图、Bug 猎人、循环追踪器。',
      '打地鼠规则：先算出结果，结果是几就敲几只地鼠，敲对自动过关。',
      '每个挑战都有重置与提示按钮，可以反复练习。',
      '完成全部挑战，可以点亮「代码闯关达人」徽章。',
    ],
    question: '6 个挑战里，你最想先挑战哪一个？为什么？',
    answer: '开放回答，例如最想挑战打地鼠，因为要先把整除或 range 的循环次数算对，再动手敲地鼠。',
    operation: '点击步骤条查看闯关路线；点击「闯关徽章」按钮显示徽章说明；点击「进入第 1 关」进入第 12 页；按 F 全屏、按 R 重置本页。',
    transition: '话不多说，第 1 关打地鼠算术马上开始：10 // 3 等于几？我们到第 12 页敲起来！',
    board: '第 05 章 代码闯关营：打地鼠算术 → 快问快答 → 代码拼图 → Bug 猎人 → 循环追踪器',
  });

  return p;
}

// ---------------------------------------------------------------- 第 12–13 页：打地鼠算术第 1 / 2 关
interface MoleLevelConfig {
  pageId: string;
  pageName: string;
  prefix: string;
  no: string;
  prevId: string;
  nextId: string;
  kicker: string;
  title: string;
  lead: string;
  boardTitle: string;
  boardSub: string;
  targetLabel: string;
  code: string;
  filename: string;
  highlightLines: number[];
  explain: string;
  target: string;
  okText: string;
  overText: string;
  hintBtnLabel: string;
  hintText: string;
  ruleText: string;
  opHint: string;
  hitsVar: string;
  effectKind: 'confetti' | 'sparkles';
  tones: MoleTone[];
  footerText: string;
  script: string;
  goal: string;
  points: string[];
  question: string;
  answer: string;
  operation: string;
  transition: string;
  board: string;
}

/** 打地鼠算术通用页：10 只地鼠 + 目标数量 + 过关 / 敲多分支 + 重置与彩带 */
function buildMoleLevelPage(cfg: MoleLevelConfig): Page {
  const { prefix, no } = cfg;
  const p = page(
    cfg.pageId,
    cfg.pageName,
    { type: 'gradient', color: '#F4F7FB', color2: '#E7EFF8', angle: 135 },
    { type: 'slideUp', duration: 300, easing: 'easeOutCubic' },
  );
  const hd = header(prefix, { kicker: cfg.kicker, title: cfg.title, num: `${no} / 30` });
  const lead = t({
    id: `${prefix}-lead`,
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: cfg.lead,
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 打地鼠盘面（5 × 2 十只地鼠）
  const boardGlow = shape('ellipse', {
    id: `${prefix}-board-glow`,
    name: '盘面光晕',
    x: 770,
    y: 14,
    width: 320,
    height: 320,
    fill: { type: 'solid', color: C.mint, opacity: 0.1 },
  });
  const moles: ButtonNode[] = [];
  for (let i = 0; i < 10; i += 1) {
    const row = i < 5 ? 0 : 1;
    const col = i % 5;
    moles.push(extMoleBtn(`${prefix}-mole-${i + 1}`, i + 1, 30 + col * 218, 112 + row * 206, cfg.tones[i % cfg.tones.length]));
  }
  const board = group(
    [
      shape('roundRect', {
        id: `${prefix}-board-bg`,
        name: '地鼠田盘面底板',
        x: 0,
        y: 0,
        width: 1140,
        height: 540,
        radius: 30,
        fill: { type: 'linear', color: '#12324E', color2: '#0B2237', angle: 150, opacity: 1 },
        stroke: { color: '#2E5E78', width: 2 },
        shadow: cardShadow,
      }),
      boardGlow,
      t({
        id: `${prefix}-board-title`,
        name: '游戏盘面标题',
        x: 34,
        y: 18,
        width: 700,
        height: 42,
        text: cfg.boardTitle,
        style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${prefix}-board-sub`,
        name: '游戏盘面说明',
        x: 34,
        y: 58,
        width: 760,
        height: 28,
        text: cfg.boardSub,
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${prefix}-board-target`,
        name: '盘面目标提示',
        x: 790,
        y: 22,
        width: 318,
        height: 36,
        text: cfg.targetLabel,
        style: { fontSize: 18, fontWeight: 700, color: C.yellow, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('roundRect', {
        id: `${prefix}-board-grass`,
        name: '农田草地装饰',
        x: 28,
        y: 474,
        width: 1084,
        height: 40,
        radius: 20,
        fill: { type: 'solid', color: '#14413A', opacity: 0.9 },
      }),
      ...moles,
    ],
    { id: `${prefix}-board`, name: '打地鼠游戏盘面', x: 96, y: 248, width: 1140, height: 540 },
  );

  const codeH = 230;
  const codeCard = codeBlock({
    id: `${prefix}-code`,
    name: '打地鼠题目代码块',
    x: 1268,
    y: 248,
    width: 556,
    height: codeH,
    language: 'python',
    filename: cfg.filename,
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: cfg.highlightLines,
    code: cfg.code,
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: '#A9C4E8',
      textColor: '#E4ECF9',
      lineNumberColor: '#4E6A91',
      accent: C.yellow,
      fontSize: 18,
      lineHeight: 1.6,
      radius: 16,
      padding: 16,
    },
    shadow: cardShadow,
  });
  const explainText = t({
    id: `${prefix}-explain`,
    name: '题目解读',
    x: 1268,
    y: 486,
    width: 556,
    height: 40,
    text: cfg.explain,
    style: { fontSize: 19, fontWeight: 600, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  const readoutY = 534;
  const buttonsY = 652;
  const okY = 724;
  const overY = 804;
  const readout = group(
    [
      shape('roundRect', {
        id: `${prefix}-readout-bg`,
        name: '敲击计数底板',
        x: 0,
        y: 0,
        width: 556,
        height: 104,
        radius: 20,
        fill: { type: 'linear', color: '#16233F', color2: '#0B1220', angle: 150, opacity: 1 },
        stroke: { color: '#2B4269', width: 1.5 },
        shadow: darkShadow,
      }),
      t({
        id: `${prefix}-readout-main`,
        name: '已敲击数量动态文本',
        x: 24,
        y: 8,
        width: 508,
        height: 52,
        text: `已敲击：{{${cfg.hitsVar}}} / ${cfg.target} 只地鼠`,
        style: { fontSize: 32, fontWeight: 800, color: C.yellow, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: `${prefix}-readout-sub`,
        name: '敲击计数说明',
        x: 24,
        y: 64,
        width: 508,
        height: 28,
        text: `敲到 ${cfg.target} 只自动过关；超过 ${cfg.target} 只可点「重新开始」`,
        style: { fontSize: 15, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: `${prefix}-readout`, name: '敲击计数卡', x: 1268, y: readoutY, width: 556, height: 104 },
  );

  const hintBtn = softBtn({
    id: `${prefix}-hintbtn`,
    name: '思路小贴士按钮',
    label: cfg.hintBtnLabel,
    x: 1268,
    y: buttonsY,
    width: 270,
    height: 58,
    icon: 'lightbulb',
    tone: 'plain',
    fontSize: 19,
  });
  const restartBtn = softBtn({
    id: `${prefix}-restart`,
    name: '重新开始按钮',
    label: '重新开始',
    x: 1554,
    y: buttonsY,
    width: 270,
    height: 58,
    icon: 'refresh',
    tone: 'yellow',
    fontSize: 19,
  });

  const okBanner = extBanner({
    id: `${prefix}-ok`,
    name: '过关横幅（初始隐藏）',
    x: 1268,
    y: okY,
    width: 556,
    height: 72,
    bg: C.mintSoft,
    border: '#8ED9B8',
    icon: 'check',
    iconColor: C.mintDark,
    text: cfg.okText,
    textColor: C.mintInk,
    fontSize: 18,
  });
  const overBanner = extBanner({
    id: `${prefix}-over`,
    name: '敲多提醒横幅（初始隐藏）',
    x: 1268,
    y: overY,
    width: 556,
    height: 72,
    bg: C.coralSoft,
    border: '#F0B8A6',
    icon: 'warning',
    iconColor: C.coral,
    text: cfg.overText,
    textColor: C.coralInk,
    fontSize: 18,
  });

  const ruleIcon = icon({
    id: `${prefix}-rulecard-icon`,
    name: '规则图标',
    x: 18,
    y: 18,
    width: 34,
    height: 34,
    icon: 'lightbulb',
    color: C.yellowDeep,
    strokeWidth: 2.1,
    background: { type: 'solid', color: '#FDE6B8' },
    radius: 10,
  });
  const ruleCard = group(
    [
      shape('roundRect', {
        id: `${prefix}-rulecard-bg`,
        name: '规则卡片底板',
        x: 0,
        y: 0,
        width: 1140,
        height: 70,
        radius: 18,
        fill: { type: 'solid', color: '#FFF8E8' },
        stroke: { color: '#F0D49A', width: 2 },
        shadow: cardShadow,
      }),
      ruleIcon,
      t({
        id: `${prefix}-rulecard-text`,
        name: '规则正文',
        x: 66,
        y: 0,
        width: 1054,
        height: 70,
        text: cfg.ruleText,
        style: { fontSize: 18, fontWeight: 500, color: '#5B430B', valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
    ],
    { id: `${prefix}-rulecard`, name: '闯关规则卡片', x: 96, y: 808, width: 1140, height: 70 },
  );
  const hintBanner = extBanner({
    id: `${prefix}-hint`,
    name: '思路小贴士横幅（初始隐藏）',
    x: 96,
    y: 808,
    width: 1140,
    height: 70,
    bg: C.skySoft,
    border: '#A8CCF5',
    icon: 'lightbulb',
    iconColor: C.skyInk,
    text: cfg.hintText,
    textColor: '#123B73',
    fontSize: 17,
  });

  const effectNode = effect({
    id: `${prefix}-effect`,
    name: cfg.effectKind === 'confetti' ? '过关彩带特效' : '过关星光特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: cfg.effectKind,
    colors: [C.yellow, C.mint, C.sky, C.coral, '#FFFFFF'],
    count: 56,
    speed: 0.9,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const nav = navPair(prefix, cfg.prevId, cfg.nextId);
  const hint = extHint(prefix, cfg.opHint);
  const audioBtn = extAudioBtn(prefix);
  const ft = footer(prefix, cfg.footerText);

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    board,
    codeCard,
    explainText,
    readout,
    hintBtn,
    restartBtn,
    okBanner,
    overBanner,
    ruleCard,
    hintBanner,
    effectNode,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  // 每只地鼠：敲击 → 隐藏自己 → 计数 +1 → 分支判断过关 / 敲多
  moles.forEach((mole) => {
    interact(mole, 'click', [
      act.audio('py-audio-click', false),
      act.hide(mole.id, 'pop'),
      act.addVar(cfg.hitsVar, '1'),
      act.branch(
        when(cfg.hitsVar, 'eq', cfg.target),
        [
          act.hide(`${prefix}-over`, 'fade'),
          act.show(`${prefix}-ok`, 'pop'),
          act.show(`${prefix}-effect`, 'none'),
          act.audio('py-audio-success', false),
        ],
        [
          act.branch(when(cfg.hitsVar, 'gt', cfg.target), [
            act.hide(`${prefix}-ok`, 'fade'),
            act.hide(`${prefix}-effect`, 'none'),
            act.show(`${prefix}-over`, 'pop'),
            act.audio('py-audio-click', false),
          ]),
        ],
      ),
    ]);
    extClickPop(mole);
  });
  interact(hintBtn, 'click', [act.toggle(`${prefix}-hint`, 'rise')]);
  interact(hintBtn, 'doubleClick', [act.audio('py-audio-click', false)]);
  extClickPop(hintBtn);
  interact(restartBtn, 'click', [
    act.stopAudio(),
    act.setVar(cfg.hitsVar, '0'),
    act.hide(`${prefix}-ok`, 'fade'),
    act.hide(`${prefix}-over`, 'fade'),
    act.hide(`${prefix}-hint`, 'fade'),
    act.hide(`${prefix}-effect`, 'none'),
    act.resetPage(),
  ]);
  interact(restartBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  addPressFeedback(restartBtn);

  interact(p, 'pageEnter', [
    act.setVar(cfg.hitsVar, '0'),
    act.hide(`${prefix}-ok`, 'none'),
    act.hide(`${prefix}-over`, 'none'),
    act.hide(`${prefix}-hint`, 'none'),
    act.hide(`${prefix}-effect`, 'none'),
  ]);
  interact(p, 'backgroundClick', [act.hide(`${prefix}-hint`, 'fade')]);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [lead, 'fadeIn', 120, 440],
    [board, 'zoomIn', 180, 640],
    [codeCard, 'slideInRight', 240, 600],
    [explainText, 'fadeIn', 300, 440],
    [readout, 'riseIn', 340, 500],
    [hintBtn, 'zoomIn', 400, 460],
    [restartBtn, 'zoomIn', 440, 460],
    [ruleCard, 'riseIn', 500, 460],
    [hd.num, 'fadeIn', 200, 420],
    [nav[0], 'fadeIn', 560, 420],
    [nav[1], 'fadeIn', 600, 420],
    [audioBtn, 'fadeIn', 640, 420],
  ]);
  extLoop(boardGlow, 'pulseLoop', 1100, 3000);
  extLoop(ruleIcon, 'breathe', 1300, 2600);

  richNotes(p, {
    minutes: 2,
    script: cfg.script,
    goal: cfg.goal,
    points: cfg.points,
    question: cfg.question,
    answer: cfg.answer,
    operation: cfg.operation,
    transition: cfg.transition,
    board: cfg.board,
  });

  return p;
}

function buildExtMole1Page(): Page {
  return buildMoleLevelPage({
    pageId: 'py-x12',
    pageName: '打地鼠第 1 关 · 整除运算',
    prefix: 'py-x12',
    no: '12',
    prevId: 'py-x11',
    nextId: 'py-x13',
    kicker: '第 12 页 · 闯关第 1 关 · 打地鼠算术',
    title: '打地鼠算术：10 // 3 等于几？',
    lead: '先算一算：Python 里 10 // 3 是「整除」，只保留商的整数部分。算出商是几，就敲几只地鼠！',
    boardTitle: '地鼠田 · 第 1 关',
    boardSub: '点击任意地鼠即计数 · 每只地鼠只能敲一次',
    targetLabel: '目标：10 // 3 的结果',
    code: [
      '# 整除：只取商的整数部分，余数舍去',
      'a = 10',
      'b = 3',
      'print(a // b)   # 输出 → ？',
    ].join('\n'),
    filename: 'div_game.py',
    highlightLines: [4],
    explain: '10 ÷ 3 = 3 余 1，所以 10 // 3 的结果是 3。',
    target: '3',
    okText: '回答正确！10 // 3 = 3，成功过关！',
    overText: '敲多了！点「重新开始」重敲一次',
    hintBtnLabel: '整除小贴士',
    hintText: '整除小贴士：// 只保留商的整数部分，舍去余数；10 ÷ 3 = 3 余 1，所以 10 // 3 = 3。',
    ruleText: '闯关规则：① 先算 10 // 3 → ② 结果是几就敲几只 → ③ 每只只能敲一次，敲对自动过关并撒彩带！',
    opHint: '点击地鼠 → 观察「已敲击」动态数字 → 敲对自动撒彩带；「整除小贴士」可查看思路',
    hitsVar: 'py_x12_hits',
    effectKind: 'confetti',
    tones: ['yellow', 'mint', 'sky', 'coral', 'yellow', 'mint', 'sky', 'coral', 'yellow', 'mint'],
    footerText: 'Python 入门：条件与循环 · 第 12 页 / 共 30 页 · 闯关第 1 关 · 打地鼠算术：整除运算',
    script:
      '欢迎来到闯关第 1 关「打地鼠算术」！请看右侧的代码：a = 10，b = 3，print(a // b)。在 Python 里，// 是整除运算符，只取商的整数部分，余数直接舍去。10 除以 3 等于 3 余 1，所以 10 // 3 的结果是 3。再看下面的解读：10 ÷ 3 = 3 余 1，结果就是 3。所以这一关要敲 3 只地鼠。请大家到左侧地鼠田里点击任意 3 只地鼠：每敲一只，地鼠会消失，右侧「已敲击 x / 3 只地鼠」的数字就会加 1；敲到第 3 只时，会弹出绿色过关横幅并撒彩带。如果不小心多敲了，会出现橙色提醒，点「重新开始」就能把计数清零、让 10 只地鼠全部回来。想不通时点「整除小贴士」，可以再看一遍整除的含义。',
    goal: '通过「打地鼠计数」游戏理解 Python 整除运算符 // 的含义：只保留商的整数部分，结果是 3 就敲 3 只地鼠。',
    points: [
      '// 是整除运算符：10 // 3 只保留商的整数部分，结果是 3。',
      '10 ÷ 3 = 3 余 1，余数 1 在整除中被舍去。',
      '点击地鼠会隐藏该地鼠并让变量 py_x12_hits 加 1，动态文本实时显示已敲击数量。',
      '敲到 3 只触发过关横幅和彩带；超过 3 只出现提醒，点「重新开始」重置本关。',
    ],
    question: '如果是 10 / 3（一个斜杠），结果还是 3 吗？为什么？',
    answer: '不是。一个斜杠 / 是普通除法，10 / 3 的结果是 3.333…；两个斜杠 // 才是整除，结果取整数部分 3。',
    operation: '依次点击任意 3 只地鼠，观察动态文本「已敲击 x / 3」；点「整除小贴士」查看解题思路；点「重新开始」可重置计数并恢复全部地鼠；按 R 也可重置本页。',
    transition: '第 1 关轻松拿下！第 2 关把 range 循环搬上地鼠田：range(2, 9) 到底要循环几次？',
    board: '// 整除只留整数商：10 ÷ 3 = 3 余 1 → 10 // 3 = 3；敲对数量自动过关。',
  });
}

function buildExtMole2Page(): Page {
  return buildMoleLevelPage({
    pageId: 'py-x13',
    pageName: '打地鼠第 2 关 · range 循环次数',
    prefix: 'py-x13',
    no: '13',
    prevId: 'py-x12',
    nextId: 'py-x14',
    kicker: '第 13 页 · 闯关第 2 关 · 打地鼠算术',
    title: '打地鼠算术：range(2, 9) 循环几次？',
    lead: 'for i in range(2, 9) 会依次取出哪些数？数一数一共循环几次，结果是多少就敲几只地鼠！',
    boardTitle: '地鼠田 · 第 2 关',
    boardSub: '点击任意地鼠即计数 · 每只地鼠只能敲一次',
    targetLabel: '目标：range(2, 9) 的个数',
    code: [
      'count = 0',
      'for i in range(2, 9):',
      '    print(i)',
      '    count = count + 1',
      "print('循环次数：', count)",
    ].join('\n'),
    filename: 'range_game.py',
    highlightLines: [2, 4],
    explain: 'range(2, 9) 取出 2、3、4、5、6、7、8，一共 7 个数，所以循环 7 次。',
    target: '7',
    okText: '回答正确！range(2, 9) 有 7 个数，过关！',
    overText: '敲多了！range 的终点 9 不包含在内，再数一数',
    hintBtnLabel: 'range 小贴士',
    hintText: 'range 小贴士：range(起点, 终点) 包含起点、不包含终点；从 2 数到 8 共 8 - 2 + 1 = 7 个数。',
    ruleText: '闯关规则：① 读程序数出循环次数 → ② 结果是 7 就敲 7 只 → ③ 敲对自动过关并撒星光！',
    opHint: '先数出 range(2, 9) 的个数 → 点击地鼠计数 → 敲对自动撒星光；「range 小贴士」有提示',
    hitsVar: 'py_x13_hits',
    effectKind: 'sparkles',
    tones: ['mint', 'sky', 'coral', 'yellow', 'mint', 'sky', 'coral', 'yellow', 'mint', 'sky'],
    footerText: 'Python 入门：条件与循环 · 第 13 页 / 共 30 页 · 闯关第 2 关 · 打地鼠算术：range 循环次数',
    script:
      '第 2 关升级啦！请看右侧的程序：count 从 0 开始；for i in range(2, 9) 会让 i 依次取什么数呢？range 的规则是「包含起点、不包含终点」，所以从 2 开始，到 9 之前结束，i 依次取 2、3、4、5、6、7、8，一共 7 个数。每取一个数，就打印一次 i，再让 count 加 1，所以循环体一共执行 7 次，count 最后是 7。因此这一关要敲 7 只地鼠！请大家在左侧地鼠田里点击任意 7 只地鼠，右边「已敲击 x / 7 只地鼠」会实时变化，敲到第 7 只弹出过关横幅并撒星光。如果敲多了，会看到橙色提醒——记住 9 是终点，不包含在 range 里哦。点「range 小贴士」可以查看计算方法：8 - 2 + 1 = 7。',
    goal: '通过「打地鼠计数」游戏理解 range(起点, 终点) 的取值规则：包含起点、不包含终点，能正确算出循环次数。',
    points: [
      'range(2, 9) 依次取出 2、3、4、5、6、7、8，一共 7 个数。',
      'range 的终点不包含在内，所以取不到 9。',
      '循环体每执行一次 count 加 1，循环次数等于序列中元素的个数。',
      '敲到 7 只触发过关横幅和星光；超过 7 只可点「重新开始」重置。',
    ],
    question: '如果把程序改成 range(2, 10)，会循环几次？',
    answer: 'range(2, 10) 取出 2~9，共 8 个数，所以循环 8 次；也可以用 10 - 2 = 8 快速计算。',
    operation: '先数出 range(2, 9) 的个数并点击 7 只地鼠；点「range 小贴士」查看提示；点「重新开始」可重置计数并恢复全部地鼠；按 R 也可重置本页。',
    transition: '两关打地鼠都过关了，反应真快！接下来进入快问快答擂台，限时 90 秒连答 3 题。',
    board: 'range(起点, 终点)：含起点、不含终点；range(2, 9) 共 7 个数，循环 7 次。',
  });
}

// ---------------------------------------------------------------- 第 14 页：快问快答擂台
function buildExtQuickQuizPage(): Page {
  const p = page(
    'py-x14',
    '快问快答 · 代码输出擂台',
    { type: 'gradient', color: '#F6F8FC', color2: '#EAF1FA', angle: 135 },
    { type: 'push', duration: 320, easing: 'easeOutCubic' },
  );
  const hd = header('py-x14', { kicker: '第 14 页 · 闯关第 3 关 · 快问快答', title: '快问快答擂台：3 轮抢答，谁是预测王？', num: '14 / 30' });

  const lead = t({
    id: 'py-x14-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '限时 90 秒连答 3 题：每轮看清题目与代码后点击 A / B / C，答对得分，答错可以再选一次。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 左侧题目卡
  const qIcon = icon({
    id: 'py-x14-q-icon',
    name: '快问快答图标',
    x: 744,
    y: 22,
    width: 56,
    height: 56,
    icon: 'zap',
    color: C.yellowDeep,
    strokeWidth: 2.2,
    background: { type: 'solid', color: C.yellowSoft },
    radius: 16,
  });
  const roundPill = t({
    id: 'py-x14-round',
    name: '动态文本 · 当前回合',
    x: 32,
    y: 22,
    width: 340,
    height: 42,
    text: '第 {{py_x14_round}} / 3 题 · 快问快答',
    background: { type: 'solid', color: C.yellowSoft },
    radius: 21,
    padding: 4,
    style: { fontSize: 19, fontWeight: 700, color: C.yellowInk, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const questionText = t({
    id: 'py-x14-question',
    name: '动态文本 · 题目',
    x: 32,
    y: 80,
    width: 776,
    height: 86,
    text: `{{py_x14_round == '1' ? 'print(7 % 3) 的输出是？' : py_x14_round == '2' ? "for i in range(3): print('Hi') 会打印几次？" : '下面哪个表达式的结果是 True？'}}`,
    style: { fontSize: 29, fontWeight: 800, color: C.ink, valign: 'middle', wrap: true, lineHeight: 1.35 },
  });
  const optionsText = t({
    id: 'py-x14-options',
    name: '动态文本 · 选项',
    x: 32,
    y: 168,
    width: 776,
    height: 42,
    text: `{{py_x14_round == '1' ? 'A. 2　　B. 1　　C. 3' : py_x14_round == '2' ? 'A. 3 次　　B. 2 次　　C. 4 次' : 'A. 4 > 5　　B. 3 != 3　　C. 5 >= 5'}}`,
    style: { fontSize: 24, fontWeight: 700, color: '#1E293B', valign: 'middle', wrap: false, lineHeight: 1.35 },
  });
  const codeText = t({
    id: 'py-x14-code-text',
    name: '动态文本 · 本轮代码',
    x: 56,
    y: 282,
    width: 728,
    height: 148,
    text: `{{py_x14_round == '1' ? 'print(7 % 3)' : py_x14_round == '2' ? "for i in range(3):\\n    print('Hi')" : 'a = 4 > 5\\nb = 3 != 3\\nc = 5 >= 5'}}`,
    style: {
      fontFamily: MONO,
      fontSize: 27,
      fontWeight: 700,
      color: C.yellow,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.55,
    },
  });
  const questionCard = group(
    [
      extCardBg('py-x14-q-bg', 840, 520, { radius: 26 }),
      roundPill,
      qIcon,
      questionText,
      optionsText,
      shape('roundRect', {
        id: 'py-x14-code-bg',
        name: '代码展示底板',
        x: 32,
        y: 226,
        width: 776,
        height: 236,
        radius: 18,
        fill: { type: 'solid', color: C.codeBg },
        stroke: { color: '#24395C', width: 2 },
      }),
      shape('ellipse', { id: 'py-x14-code-dot1', name: '代码窗口红点', x: 56, y: 242, width: 14, height: 14, fill: { type: 'solid', color: '#FF5A5F' } }),
      shape('ellipse', { id: 'py-x14-code-dot2', name: '代码窗口黄点', x: 78, y: 242, width: 14, height: 14, fill: { type: 'solid', color: C.yellow } }),
      shape('ellipse', { id: 'py-x14-code-dot3', name: '代码窗口绿点', x: 100, y: 242, width: 14, height: 14, fill: { type: 'solid', color: C.mint } }),
      t({
        id: 'py-x14-code-file',
        name: '代码窗口文件名',
        x: 130,
        y: 236,
        width: 300,
        height: 26,
        text: 'quick_quiz.py',
        style: { fontFamily: MONO, fontSize: 16, fontWeight: 600, color: '#A9C4E8', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      codeText,
      t({
        id: 'py-x14-q-hint',
        name: '作答提示',
        x: 32,
        y: 472,
        width: 776,
        height: 36,
        text: '答对一题得 1 分；答错不扣分，可以再选一次；答完点右侧「下一题」。',
        style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: 'py-x14-qcard', name: '快问快答题目卡', x: 96, y: 248, width: 840, height: 520 },
  );

  // 三个作答按钮
  const btnA = softBtn({
    id: 'py-x14-pick-a',
    name: '选择 A 按钮',
    label: '选 A',
    x: 96,
    y: 790,
    width: 260,
    height: 76,
    icon: 'target',
    tone: 'plain',
    fontSize: 24,
    radius: 20,
  });
  const btnB = softBtn({
    id: 'py-x14-pick-b',
    name: '选择 B 按钮',
    label: '选 B',
    x: 372,
    y: 790,
    width: 260,
    height: 76,
    icon: 'target',
    tone: 'plain',
    fontSize: 24,
    radius: 20,
  });
  const btnC = softBtn({
    id: 'py-x14-pick-c',
    name: '选择 C 按钮',
    label: '选 C',
    x: 648,
    y: 790,
    width: 260,
    height: 76,
    icon: 'target',
    tone: 'plain',
    fontSize: 24,
    radius: 20,
  });

  // 右上：计时器 + 得分卡
  const quizTimer = timer({
    id: 'py-x14-timer',
    name: '快问快答 90 秒计时器',
    x: 984,
    y: 248,
    width: 380,
    height: 200,
    mode: 'countdown',
    duration: 90,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！请核对答案',
    style: { color: C.ink, bg: C.card, borderColor: C.line, accent: C.yellowDeep, fontSize: 44, radius: 20 },
    shadow: cardShadow,
  });
  const scoreCard = group(
    [
      extCardBg('py-x14-score-bg', 436, 200, { radius: 22 }),
      icon({
        id: 'py-x14-score-icon',
        name: '得分图标',
        x: 24,
        y: 24,
        width: 64,
        height: 64,
        icon: 'trophy',
        color: C.yellowDeep,
        strokeWidth: 2.2,
        background: { type: 'solid', color: C.yellowSoft },
        radius: 18,
      }),
      t({
        id: 'py-x14-score-label',
        name: '得分标题',
        x: 104,
        y: 22,
        width: 300,
        height: 32,
        text: '本轮得分',
        style: { fontSize: 20, fontWeight: 700, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x14-score-value',
        name: '动态文本 · 得分',
        x: 104,
        y: 54,
        width: 300,
        height: 82,
        text: '{{py_x14_score}} / 3',
        style: { fontSize: 56, fontWeight: 800, color: C.yellowInk, valign: 'middle', wrap: false, lineHeight: 1.2 },
      }),
      t({
        id: 'py-x14-score-sub',
        name: '得分说明',
        x: 24,
        y: 150,
        width: 388,
        height: 28,
        text: '满分 3 分 · 答对一题 +1 分',
        style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'py-x14-score', name: '得分卡', x: 1388, y: 248, width: 436, height: 200 },
  );

  const feedbackCard = group(
    [
      shape('roundRect', {
        id: 'py-x14-fb-bg',
        name: '反馈面板底板',
        x: 0,
        y: 0,
        width: 840,
        height: 150,
        radius: 20,
        fill: { type: 'solid', color: '#FFFDF5' },
        stroke: { color: '#F0D98A', width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'py-x14-fb-icon',
        name: '反馈图标',
        x: 24,
        y: 32,
        width: 56,
        height: 56,
        icon: 'message',
        color: C.yellowDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.yellowSoft },
        radius: 16,
      }),
      t({
        id: 'py-x14-fb-text',
        name: '动态文本 · 作答反馈',
        x: 100,
        y: 18,
        width: 716,
        height: 114,
        text: '{{py_x14_msg}}',
        style: { fontSize: 22, fontWeight: 700, color: C.ink, valign: 'middle', wrap: true, lineHeight: 1.5 },
      }),
    ],
    { id: 'py-x14-feedback', name: '反馈面板', x: 984, y: 472, width: 840, height: 150 },
  );

  const nextBtn = softBtn({
    id: 'py-x14-nextbtn',
    name: '下一题按钮',
    label: '下一题',
    x: 984,
    y: 650,
    width: 250,
    height: 74,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'yellow',
    fontSize: 22,
  });
  const restartBtn = softBtn({
    id: 'py-x14-restart',
    name: '重新挑战按钮',
    label: '重新挑战',
    x: 1254,
    y: 650,
    width: 240,
    height: 74,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 21,
  });
  const ruleBtn = softBtn({
    id: 'py-x14-rule-btn',
    name: '规则按钮',
    label: '规则',
    x: 1514,
    y: 650,
    width: 160,
    height: 74,
    icon: 'lightbulb',
    tone: 'plain',
    fontSize: 20,
  });
  const ruleTip = t({
    id: 'py-x14-rule-tip',
    name: '快问快答规则（初始隐藏）',
    x: 984,
    y: 738,
    width: 840,
    height: 68,
    text: '规则：共 3 轮题目，每轮只有第一次答对能得分；答对后点「下一题」进入下一轮；三轮都答完后再点「下一题」查看结算，点「重新挑战」可重新计时计分。',
    visible: false,
    background: { type: 'solid', color: C.skySoft },
    radius: 16,
    padding: 10,
    style: { fontSize: 17, fontWeight: 600, color: C.skyInk, valign: 'middle', wrap: true, lineHeight: 1.45 },
  });
  const pickLine = t({
    id: 'py-x14-pick-line',
    name: '动态文本 · 当前选择',
    x: 984,
    y: 840,
    width: 840,
    height: 40,
    text: "你的选择：{{py_x14_pick == 'A' ? 'A' : py_x14_pick == 'B' ? 'B' : py_x14_pick == 'C' ? 'C' : '尚未选择'}} ｜ 答完一题点「下一题」",
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const spark = effect({
    id: 'py-x14-spark',
    name: '答对星光特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.yellow, C.mint, C.sky, '#FFFFFF'],
    count: 70,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const nav = navPair('py-x14', 'py-x13', 'py-x15');
  const hint = extHint('py-x14', '看题目与代码 → 点「选 A / 选 B / 选 C」作答 → 点「下一题」进入下一轮 → 三轮后结算');
  const audioBtn = extAudioBtn('py-x14');
  const ft = footer('py-x14', 'Python 入门：条件与循环 · 第 14 页 / 共 30 页 · 闯关第 3 关 · 快问快答擂台');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    questionCard,
    btnA,
    btnB,
    btnC,
    quizTimer,
    scoreCard,
    feedbackCard,
    nextBtn,
    restartBtn,
    ruleBtn,
    ruleTip,
    pickLine,
    spark,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  // 作答按钮：未作答时才判定对错，答对加 1 分并撒星光
  const wireAnswer = (node: ButtonNode, letter: 'A' | 'B' | 'C', correctRound: string, okMsg: string): void => {
    interact(node, 'click', [
      act.audio('py-audio-click', false),
      act.branch(when('py_x14_state', 'eq', 'done'), [act.wait(0)], [
        act.setVar('py_x14_pick', letter),
        act.branch(
          when('py_x14_round', 'eq', correctRound),
          [
            act.setVar('py_x14_state', 'done'),
            act.setVar('py_x14_msg', okMsg),
            act.addVar('py_x14_score', '1'),
            act.show('py-x14-spark', 'none'),
            act.audio('py-audio-success', false),
          ],
          [
            act.setVar('py_x14_msg', '还不对哦：再读一遍题目和代码，你还有机会再选一次。'),
            act.hide('py-x14-spark', 'fade'),
          ],
        ),
      ]),
    ]);
    extClickPop(node);
  };
  wireAnswer(btnA, 'A', '2', '正确！range(3) 依次取出 0、1、2，print 执行 3 次。');
  wireAnswer(btnB, 'B', '1', '正确！7 % 3 余 1，print 输出 1。');
  wireAnswer(btnC, 'C', '3', '正确！5 >= 5 为 True；4 > 5 和 3 != 3 都是 False。');

  interact(nextBtn, 'click', [
    act.audio('py-audio-click', false),
    act.hide('py-x14-spark', 'fade'),
    act.branch(
      when('py_x14_round', 'eq', '1'),
      [
        act.setVar('py_x14_round', '2'),
        act.setVar('py_x14_state', 'ready'),
        act.setVar('py_x14_pick', 'none'),
        act.setVar('py_x14_msg', '第 2 题：看清代码，再选出正确答案。'),
      ],
      [
        act.branch(
          when('py_x14_round', 'eq', '2'),
          [
            act.setVar('py_x14_round', '3'),
            act.setVar('py_x14_state', 'ready'),
            act.setVar('py_x14_pick', 'none'),
            act.setVar('py_x14_msg', '第 3 题：判断表达式的结果，选对就能得分。'),
          ],
          [
            act.branch(
              when('py_x14_state', 'eq', 'done'),
              [
                act.setVar('py_x14_msg', '3 轮全部完成！看看右上角的得分，想再练一次就点「重新挑战」。'),
                act.audio('py-audio-sparkle', false),
              ],
              [act.setVar('py_x14_msg', '这一题还没作答：先点「选 A / 选 B / 选 C」选一个答案。')],
            ),
          ],
        ),
      ],
    ),
  ]);
  interact(nextBtn, 'doubleClick', [act.audio('py-audio-click', false)]);
  addPressFeedback(nextBtn);

  interact(restartBtn, 'click', [
    act.stopAudio(),
    act.setVar('py_x14_round', '1'),
    act.setVar('py_x14_score', '0'),
    act.setVar('py_x14_state', 'ready'),
    act.setVar('py_x14_pick', 'none'),
    act.setVar('py_x14_msg', '第 1 题：看清题目与代码，点击 A / B / C 作答。'),
    act.hide('py-x14-spark', 'fade'),
    act.hide('py-x14-rule-tip', 'fade'),
    act.resetPage(),
  ]);
  interact(restartBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  addPressFeedback(restartBtn);

  interact(ruleBtn, 'click', [act.toggle('py-x14-rule-tip', 'rise')]);
  interact(ruleBtn, 'doubleClick', [act.audio('py-audio-click', false)]);
  extClickPop(ruleBtn);

  interact(p, 'pageEnter', [
    act.setVar('py_x14_round', '1'),
    act.setVar('py_x14_score', '0'),
    act.setVar('py_x14_state', 'ready'),
    act.setVar('py_x14_pick', 'none'),
    act.setVar('py_x14_msg', '第 1 题：看清题目与代码，点击 A / B / C 作答。'),
    act.hide('py-x14-spark', 'none'),
    act.hide('py-x14-rule-tip', 'none'),
  ]);
  interact(p, 'backgroundClick', [act.hide('py-x14-rule-tip', 'fade')]);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [lead, 'fadeIn', 120, 440],
    [questionCard, 'zoomIn', 180, 620],
    [btnA, 'pop', 300, 480],
    [btnB, 'pop', 340, 480],
    [btnC, 'pop', 380, 480],
    [quizTimer, 'slideInRight', 240, 600],
    [scoreCard, 'riseIn', 300, 500],
    [feedbackCard, 'riseIn', 360, 500],
    [nextBtn, 'zoomIn', 420, 480],
    [restartBtn, 'fadeIn', 460, 460],
    [ruleBtn, 'fadeIn', 500, 460],
    [pickLine, 'fadeIn', 540, 440],
    [hd.num, 'fadeIn', 200, 420],
    [nav[0], 'fadeIn', 580, 420],
    [nav[1], 'fadeIn', 620, 420],
    [audioBtn, 'fadeIn', 660, 420],
  ]);
  extLoop(qIcon, 'breathe', 1100, 2600);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到闯关第 3 关「快问快答擂台」！右上角是 90 秒倒计时，你可以先点开始计时，然后挑战 3 轮题目，每题答对得 1 分，满分 3 分。第 1 题：print(7 % 3) 的输出是什么？% 是求余数，7 除以 3 商 2 余 1，所以输出 1，选 B。第 2 题：for i in range(3): print(\'Hi\') 会打印几次？range(3) 依次取出 0、1、2，一共 3 次，所以选 A。第 3 题：下面哪个表达式的结果是 True？4 > 5 是 False，3 != 3 是 False，5 >= 5 是 True，所以选 C。每答对一题，右上角得分就会加 1，还会撒出星光；答错不会扣分，可以再选一次。答完一题点「下一题」进入下一轮，三轮结束后再点一次「下一题」就能看到结算提示。卡住了可以点「规则」，想重新开始就点「重新挑战」。',
    goal: '在限时抢答中巩固求余运算 %、range 循环次数与比较表达式真假判断，学会先读代码再作答。',
    points: [
      '7 % 3 = 1：% 求余数，7 ÷ 3 商 2 余 1。',
      'range(3) 依次取出 0、1、2，循环体执行 3 次。',
      '比较表达式的结果只有 True / False：5 >= 5 为 True，4 > 5、3 != 3 为 False。',
      '答对一题加 1 分、撒星光；答错不扣分，可以再选一次。',
    ],
    question: '第 1 题里如果写成 print(7 / 3)，结果会是多少？和 7 % 3 有什么不同？',
    answer: '7 / 3 是普通除法，结果是 2.333…；7 % 3 是求余数，结果是 1。一个得到商的小数，一个得到余数。',
    operation: '点计时器开始 90 秒倒计时；依次点「选 A / 选 B / 选 C」作答，再点「下一题」推进回合；点「规则」查看玩法；点「重新挑战」重置计分与回合。',
    transition: '三轮快问快答结束，分数见分晓！下一关是代码拼图，看看你能不能把循环程序排回正确顺序。',
    board: '快问快答：7 % 3 = 1；range(3) 循环 3 次；5 >= 5 为 True。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 15 页：代码拼图
function buildExtPuzzlePage(): Page {
  const p = page(
    'py-x15',
    '代码拼图 · 偶数求和',
    { type: 'gradient', color: '#F5F8FC', color2: '#E8F4EF', angle: 140 },
    { type: 'flip', duration: 360, easing: 'easeOutCubic' },
  );
  const hd = header('py-x15', { kicker: '第 15 页 · 闯关第 4 关 · 代码拼图', title: '代码拼图：拼出偶数求和程序', num: '15 / 30' });

  const lead = t({
    id: 'py-x15-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '拖拽 5 行代码排出正确顺序：先初始化，再循环取数，用 if 筛出偶数，最后输出结果。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  const puzzle = sortable({
    id: 'py-x15-sort',
    name: '偶数求和代码行排序',
    x: 96,
    y: 248,
    width: 760,
    height: 630,
    prompt: '把「求 1~10 偶数和」的 5 行代码拖成正确顺序',
    items: [
      { id: 'py-x15-sort-1', text: 'total = 0  # 偶数和的累加器' },
      { id: 'py-x15-sort-2', text: 'for i in range(1, 11):  # 依次取 1~10' },
      { id: 'py-x15-sort-3', text: '    if i % 2 == 0:  # 是偶数吗？' },
      { id: 'py-x15-sort-4', text: '        total = total + i  # 累加偶数' },
      { id: 'py-x15-sort-5', text: "print('偶数和 =', total)  # 输出结果" },
    ],
    correctOrder: ['py-x15-sort-1', 'py-x15-sort-2', 'py-x15-sort-3', 'py-x15-sort-4', 'py-x15-sort-5'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'py_x15_sort',
    explanation: '先初始化 total = 0；for 循环依次取数；if i % 2 == 0 筛出偶数；缩进在 if 里的 total = total + i 完成累加；循环结束后打印，偶数和 = 2 + 4 + 6 + 8 + 10 = 30。',
    correctText: '排序正确！偶数求和程序拼好了。',
    wrongText: '顺序还不对：先初始化，再循环，再判断，最后输出。',
    style: {
      promptColor: C.ink,
      itemBg: C.card,
      itemBorder: '#C7D2E1',
      itemTextColor: '#1E293B',
      activeBg: C.mintSoft,
      activeBorder: C.mintDark,
      correctColor: C.mintDark,
      wrongColor: C.red,
      accent: C.mintDark,
      fontSize: 17,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const stepGuide = stepper({
    id: 'py-x15-step',
    name: '偶数求和四步思路',
    x: 860,
    y: 248,
    width: 964,
    height: 180,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'py_x15_step',
    steps: [
      { id: 'py-x15-step-1', title: '初始化', desc: 'total = 0\n准备累加器', icon: 'plus' },
      { id: 'py-x15-step-2', title: '循环取数', desc: 'range(1, 11)\n依次取 1~10', icon: 'refresh' },
      { id: 'py-x15-step-3', title: '条件筛选', desc: 'i % 2 == 0\n判断偶数', icon: 'target' },
      { id: 'py-x15-step-4', title: '累加输出', desc: 'total 加 i\n最后 print', icon: 'check' },
    ],
    style: {
      accent: C.mintDark,
      doneColor: C.mintDark,
      lineColor: '#C7D2E1',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: '#F5F8FC',
      borderColor: C.line,
      titleSize: 18,
      descSize: 13,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const indentFlip = flip({
    id: 'py-x15-flip',
    name: '翻转卡 · 为什么 if 要缩进',
    x: 860,
    y: 450,
    width: 460,
    height: 290,
    radius: 22,
    titleSize: 23,
    bodySize: 16,
    hint: '点击翻面看缩进规则',
    front: {
      title: '为什么 if 要缩进？',
      body: '第 3 行 if 和第 4 行 total = total + i 缩进不一样，这会影响程序吗？点击翻面看答案。',
      background: C.card,
      color: C.ink,
      accent: C.mintDark,
    },
    back: {
      title: '缩进决定「归属」',
      body: 'if 缩进在 for 循环里，才属于循环；total = total + i 再缩进一层，才属于 if。缩进不对会报 IndentationError。',
      background: '#16233B',
      color: C.onDark,
      accent: C.mint,
    },
    shadow: cardShadow,
  });

  const resultQuiz = quiz({
    id: 'py-x15-quiz',
    name: '偶数求和输出预测选择题',
    x: 1344,
    y: 450,
    width: 480,
    height: 420,
    prefix: '预测输出 · 第 6 题',
    question: '拼好的程序运行后，输出的偶数和是多少？',
    options: [
      { id: 'py-x15-quiz-opt-1', text: '30', correct: true },
      { id: 'py-x15-quiz-opt-2', text: '25', correct: false },
      { id: 'py-x15-quiz-opt-3', text: '55', correct: false },
      { id: 'py-x15-quiz-opt-4', text: '20', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_x15_quiz',
    explanation: '2 + 4 + 6 + 8 + 10 = 30；i % 2 == 0 只让偶数进入累加，55 是 1~10 全部相加的结果。',
    correctText: '正确！偶数和 = 2 + 4 + 6 + 8 + 10 = 30。',
    wrongText: '再算一遍：只有偶数会被累加，1、3、5、7、9 不加。',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.mintDark,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 23,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const puzzleTimer = timer({
    id: 'py-x15-timer',
    name: '拼图 60 秒计时器',
    x: 860,
    y: 758,
    width: 240,
    height: 130,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.ink, bg: C.card, borderColor: C.line, accent: C.mintDark, fontSize: 38, radius: 18 },
    shadow: cardShadow,
  });

  const miniTip = group(
    [
      shape('roundRect', {
        id: 'py-x15-tip-bg',
        name: '余数小贴士底板',
        x: 0,
        y: 0,
        width: 204,
        height: 130,
        radius: 16,
        fill: { type: 'solid', color: '#FFF8E8' },
        stroke: { color: '#F0D49A', width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'py-x15-tip-title',
        name: '余数小贴士标题',
        x: 14,
        y: 10,
        width: 176,
        height: 28,
        text: '小贴士 · % 求余数',
        style: { fontSize: 15, fontWeight: 800, color: C.yellowInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x15-tip-body',
        name: '余数小贴士正文',
        x: 14,
        y: 42,
        width: 176,
        height: 78,
        text: 'i % 2 == 0\n表示 i 能被 2 整除，\n也就是偶数。',
        style: { fontSize: 15, fontWeight: 500, color: '#5B430B', lineHeight: 1.5, wrap: false },
      }),
    ],
    { id: 'py-x15-tip', name: '余数小贴士卡', x: 1120, y: 758, width: 204, height: 130 },
  );

  const doneBtn = softBtn({
    id: 'py-x15-done',
    name: '我拼好了按钮',
    label: '我拼好了',
    x: 480,
    y: 896,
    width: 210,
    height: 54,
    icon: 'check',
    tone: 'yellow',
    fontSize: 19,
  });
  const cheer = extBanner({
    id: 'py-x15-cheer',
    name: '拼图完成横幅（初始隐藏）',
    x: 480,
    y: 824,
    width: 1140,
    height: 58,
    bg: C.mintSoft,
    border: '#8ED9B8',
    icon: 'sparkles',
    iconColor: C.mintDark,
    text: '拼图完成！偶数和 = 2 + 4 + 6 + 8 + 10 = 30，点击「我拼好了」还可以再撒一次星光。',
    textColor: C.mintInk,
    fontSize: 18,
  });
  const spark = effect({
    id: 'py-x15-effect',
    name: '拼图完成星光特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.yellow, C.mint, C.sky, '#FFFFFF'],
    count: 60,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const nav = navPair('py-x15', 'py-x14', 'py-x16');
  const opHint = t({
    id: 'py-x15-hintbar',
    name: '本页操作提示',
    x: 710,
    y: 896,
    width: 920,
    height: 54,
    text: '拖拽代码行排出顺序 → 点「我拼好了」撒星光 → 预测输出 → 点步骤条理清思路',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const audioBtn = extAudioBtn('py-x15');
  const ft = footer('py-x15', 'Python 入门：条件与循环 · 第 15 页 / 共 30 页 · 闯关第 4 关 · 代码拼图：偶数求和');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    puzzle,
    stepGuide,
    indentFlip,
    resultQuiz,
    puzzleTimer,
    miniTip,
    doneBtn,
    cheer,
    spark,
    ...nav,
    opHint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(doneBtn, 'click', [
    act.show('py-x15-cheer', 'pop'),
    act.hide('py-x15-effect', 'none'),
    act.show('py-x15-effect', 'none'),
    act.audio('py-audio-success', false),
  ]);
  interact(doneBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  extClickPop(doneBtn);
  interact(p, 'pageEnter', [act.hide('py-x15-cheer', 'none'), act.hide('py-x15-effect', 'none')]);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [lead, 'fadeIn', 120, 440],
    [puzzle, 'slideInLeft', 180, 600],
    [stepGuide, 'slideInRight', 240, 600],
    [indentFlip, 'riseIn', 300, 500],
    [resultQuiz, 'zoomIn', 340, 600],
    [puzzleTimer, 'fadeIn', 400, 460],
    [miniTip, 'riseIn', 440, 460],
    [doneBtn, 'zoomIn', 480, 480],
    [hd.num, 'fadeIn', 200, 420],
    [nav[0], 'fadeIn', 520, 420],
    [nav[1], 'fadeIn', 560, 420],
    [audioBtn, 'fadeIn', 600, 420],
  ]);

  richNotes(p, {
    minutes: 2,
    script:
      '闯关第 4 关是「代码拼图」。左侧有 5 行打乱顺序的代码，请同学们拖拽它们，把「求 1 到 10 所有偶数的和」的程序拼回正确顺序。先想第一步：变量要先初始化，所以 total = 0 在最前面；第二步是进入循环 for i in range(1, 11)，依次取出 1 到 10；第三步在循环里判断 if i % 2 == 0，% 是求余数，余数为 0 说明 i 是偶数；第四步，把偶数累加到 total 里，注意这一行要多缩进一层，因为它在 if 里面；最后一行在循环结束后打印结果。拼好后想一想：偶数有哪些？2、4、6、8、10，加起来 2 + 4 + 6 + 8 + 10 = 30。请点步骤条，四步依次是「初始化 → 循环取数 → 条件筛选 → 累加输出」，再翻一翻旁边的翻转卡，看看为什么 if 和 total 那两行缩进不一样。最后把结果填到右侧预测输出题里；想要挑战时间，可以点 60 秒计时器。',
    goal: '能把一段循环 + 分支程序按执行逻辑正确排序，并理解缩进决定语句归属、累加模式与偶数判定。',
    points: [
      '偶数求和程序的顺序：初始化 total = 0 → for 循环取数 → if 判断偶数 → 累加 → 循环结束后 print。',
      'i % 2 == 0 表示 i 能被 2 整除，也就是偶数。',
      '缩进决定语句归属：if 在 for 里，total = total + i 在 if 里。',
      '2 + 4 + 6 + 8 + 10 = 30，所以输出偶数和为 30。',
    ],
    question: '为什么 total = total + i 这一行要缩进两次？如果它不缩进，结果会怎样？',
    answer: '因为它属于 if i % 2 == 0 这个分支，而 if 又在 for 循环里。如果不缩进到 if 里，每个 i（包括奇数）都会被累加，结果会变成 1~10 的和 55。',
    operation: '在左侧拖拽 5 行代码排出正确顺序并点检查；点四步步骤条查看思路；翻看缩进翻转卡；在预测输出题里选出偶数和；点「我拼好了」可撒星光；点 60 秒计时器可限时挑战。',
    transition: '代码拼图拼好了，眼神也更敏锐了吧？下一关「Bug 猎人」，要你从代码里找出 3 只藏起来的 Bug。',
    board: '偶数求和：total = 0 → for i in range(1, 11) → if i % 2 == 0 → total = total + i → print；结果 30。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 16 页：Bug 猎人
function buildExtBugHunterPage(): Page {
  const p = page(
    'py-x16',
    'Bug 猎人 · 调试找错闯关',
    { type: 'gradient', color: '#F7F8FB', color2: '#EFF2F9', angle: 140 },
    { type: 'zoom', duration: 380, easing: 'easeOutCubic' },
  );
  const hd = header('py-x16', { kicker: '第 16 页 · 闯关第 5 关 · Bug 猎人', title: 'Bug 猎人：三只虫子藏在哪一行？', num: '16 / 30' });

  const lead = t({
    id: 'py-x16-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '这段「求 1 + 2 + 3 + 4 + 5 的和」的程序藏着 3 个错误。点击代码右侧的热点逐个排查，再完成填空与选择题。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  const bugCode = codeBlock({
    id: 'py-x16-code',
    name: '带 3 个 Bug 的累加程序',
    x: 96,
    y: 248,
    width: 800,
    height: 380,
    language: 'python',
    filename: 'sum_bugs.py',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [3, 4],
    code: [
      '# 任务：计算 1 + 2 + 3 + 4 + 5 的和',
      'total = 0',
      'for i in range(1, 5)',
      '    total = total + 1',
      'print(total)',
    ].join('\n'),
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: '#A9C4E8',
      textColor: '#E4ECF9',
      lineNumberColor: '#4E6A91',
      accent: C.coral,
      fontSize: 21,
      lineHeight: 1.75,
      radius: 16,
      padding: 18,
    },
    shadow: cardShadow,
  });

  const hotColon = hotspot({
    id: 'py-x16-hot-colon',
    name: '热点 · Bug ① 缺少冒号',
    x: 852,
    y: 356,
    width: 48,
    height: 48,
    label: 'Bug ①',
    tip: "SyntaxError：for 语句的条件后面少了英文冒号！应改成 for i in range(1, 6):，冒号下一行的循环体要缩进。",
    color: C.coral,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 330,
  });
  const hotRange = hotspot({
    id: 'py-x16-hot-range',
    name: '热点 · Bug ② range 终点',
    x: 852,
    y: 422,
    width: 48,
    height: 48,
    label: 'Bug ②',
    tip: '逻辑错误：range(1, 5) 只取 1、2、3、4，取不到 5；要累加到 5，应写 range(1, 6)。',
    color: C.sky,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 330,
  });
  const hotPlus = hotspot({
    id: 'py-x16-hot-plus',
    name: '热点 · Bug ③ 累加项',
    x: 852,
    y: 488,
    width: 48,
    height: 48,
    label: 'Bug ③',
    tip: '逻辑错误：total = total + 1 每次都加 1，应该写 total = total + i，让 i 依次取 1~5 再累加。',
    color: C.mintDark,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 330,
  });

  const flip1 = flip({
    id: 'py-x16-flip-1',
    name: '翻转卡 · Bug ① 缺少冒号',
    x: 96,
    y: 648,
    width: 250,
    height: 236,
    radius: 20,
    titleSize: 20,
    bodySize: 15,
    hint: '点击翻面',
    front: {
      title: 'Bug ① 在哪？',
      body: '先看 for 那一行，行尾少了一个标点，Python 会报什么错？',
      background: C.card,
      color: C.ink,
      accent: C.coral,
    },
    back: {
      title: 'SyntaxError',
      body: '少了英文冒号 :；改法：for i in range(1, 6):',
      background: '#16233B',
      color: C.onDark,
      accent: C.yellow,
    },
    shadow: cardShadow,
  });
  const flip2 = flip({
    id: 'py-x16-flip-2',
    name: '翻转卡 · Bug ② range 终点',
    x: 360,
    y: 648,
    width: 250,
    height: 236,
    radius: 20,
    titleSize: 20,
    bodySize: 15,
    hint: '点击翻面',
    front: {
      title: 'Bug ② 在哪？',
      body: 'range(1, 5) 真的能取到 5 吗？点击翻面看改法。',
      background: C.card,
      color: C.ink,
      accent: C.sky,
    },
    back: {
      title: '终点要 +1',
      body: 'range(1, 5) 只到 4；要取 1~5 应写 range(1, 6)。',
      background: '#16233B',
      color: C.onDark,
      accent: C.sky,
    },
    shadow: cardShadow,
  });
  const flip3 = flip({
    id: 'py-x16-flip-3',
    name: '翻转卡 · Bug ③ 累加项',
    x: 624,
    y: 648,
    width: 250,
    height: 236,
    radius: 20,
    titleSize: 20,
    bodySize: 15,
    hint: '点击翻面',
    front: {
      title: 'Bug ③ 在哪？',
      body: '循环体里每次加的是 1，不是 i，最后结果会是多少？',
      background: C.card,
      color: C.ink,
      accent: C.mintDark,
    },
    back: {
      title: '加的是 i',
      body: '应写 total = total + i；修好后 1 + 2 + 3 + 4 + 5 = 15。',
      background: '#16233B',
      color: C.onDark,
      accent: C.mint,
    },
    shadow: cardShadow,
  });

  const bugQuiz = quiz({
    id: 'py-x16-quiz',
    name: '修复后输出预测选择题',
    x: 940,
    y: 248,
    width: 440,
    height: 560,
    prefix: '找错挑战 · 第 6 题',
    question: '把 3 只 Bug 都修好后，程序会输出什么？',
    options: [
      { id: 'py-x16-quiz-opt-1', text: '15', correct: true },
      { id: 'py-x16-quiz-opt-2', text: '14', correct: false },
      { id: 'py-x16-quiz-opt-3', text: '10', correct: false },
      { id: 'py-x16-quiz-opt-4', text: '0', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_x16_quiz',
    explanation: 'range(1, 6) 依次取 1、2、3、4、5，total = total + i 依次累加，1 + 2 + 3 + 4 + 5 = 15。',
    correctText: '正确！修好后输出 15。',
    wrongText: '再检查：range 终点要写成 6，累加项要写成 i，1~5 的和是 15。',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.coral,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 24,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const bugFill = fillBlank({
    id: 'py-x16-fill',
    name: '动手修复填空',
    x: 1400,
    y: 248,
    width: 424,
    height: 460,
    prefix: '动手修复',
    question: '把 Bug ② ③ 改对：range(1, ____) 与 total = total + ____',
    blanks: [
      { id: 'py-x16-blank-1', label: '空 1 · range 终点', placeholder: '如：6', answers: ['6'], width: 100 },
      { id: 'py-x16-blank-2', label: '空 2 · 累加项', placeholder: '如：i', answers: ['i'], width: 100 },
    ],
    explanation: 'range(1, 6) 才能取到 5；累加项要写 i，结果 1 + 2 + 3 + 4 + 5 = 15。',
    correctText: '两空全对！Bug 修好了。',
    wrongText: '还有空不对：想想 range 的终点和每次累加的变量。',
    variableName: 'py_x16_fill',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      inputBg: '#F8FAFC',
      inputBorder: '#CBD5E1',
      focusColor: C.coral,
      accent: C.coral,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 21,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const bugTimer = timer({
    id: 'py-x16-timer',
    name: '60 秒找 Bug 计时器',
    x: 1400,
    y: 728,
    width: 424,
    height: 156,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！一起公布 Bug',
    style: { color: C.ink, bg: C.card, borderColor: C.line, accent: C.coral, fontSize: 42, radius: 20 },
    shadow: cardShadow,
  });

  const doneBtn = softBtn({
    id: 'py-x16-done',
    name: '宣布结案按钮',
    label: '宣布结案',
    x: 940,
    y: 824,
    width: 220,
    height: 56,
    icon: 'trophy',
    tone: 'yellow',
    fontSize: 19,
  });
  const report = t({
    id: 'py-x16-report',
    name: '结案报告（初始隐藏）',
    x: 1174,
    y: 824,
    width: 430,
    height: 56,
    text: '结案！range(1, 6) 与 total = total + i，输出 15。',
    visible: false,
    background: { type: 'solid', color: C.mintSoft },
    radius: 16,
    padding: 4,
    style: { fontSize: 17, fontWeight: 700, color: C.mintInk, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const spark = effect({
    id: 'py-x16-effect',
    name: '结案星光特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.coral, C.yellow, C.mint, C.sky, '#FFFFFF'],
    count: 60,
    speed: 0.95,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const nav = navPair('py-x16', 'py-x15', 'py-x17');
  const hint = extHint('py-x16', '点击代码旁 3 个热点找 Bug → 翻看三张纠错卡 → 填空修复 → 完成找错题 → 点「宣布结案」');
  const audioBtn = extAudioBtn('py-x16');
  const ft = footer('py-x16', 'Python 入门：条件与循环 · 第 16 页 / 共 30 页 · 闯关第 5 关 · Bug 猎人：调试找错');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    bugCode,
    hotColon,
    hotRange,
    hotPlus,
    flip1,
    flip2,
    flip3,
    bugQuiz,
    bugFill,
    bugTimer,
    doneBtn,
    report,
    spark,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(doneBtn, 'click', [
    act.show('py-x16-report', 'pop'),
    act.hide('py-x16-effect', 'none'),
    act.show('py-x16-effect', 'none'),
    act.audio('py-audio-success', false),
  ]);
  interact(doneBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  extClickPop(doneBtn);
  interact(p, 'pageEnter', [act.hide('py-x16-report', 'none'), act.hide('py-x16-effect', 'none')]);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [lead, 'fadeIn', 120, 440],
    [bugCode, 'slideInLeft', 180, 600],
    [hotColon, 'fadeIn', 280, 440],
    [hotRange, 'fadeIn', 320, 440],
    [hotPlus, 'fadeIn', 360, 440],
    [flip1, 'riseIn', 400, 500],
    [flip2, 'riseIn', 440, 500],
    [flip3, 'riseIn', 480, 500],
    [bugQuiz, 'slideInRight', 240, 600],
    [bugFill, 'slideInRight', 300, 600],
    [bugTimer, 'fadeIn', 380, 460],
    [doneBtn, 'zoomIn', 520, 480],
    [hd.num, 'fadeIn', 200, 420],
    [nav[0], 'fadeIn', 560, 420],
    [nav[1], 'fadeIn', 600, 420],
    [audioBtn, 'fadeIn', 640, 420],
  ]);
  extLoop(hotColon, 'pulseLoop', 1200, 2200);
  extHoverLift(flip1);
  extHoverLift(flip2);
  extHoverLift(flip3);

  richNotes(p, {
    minutes: 2,
    script:
      '闯关第 5 关「Bug 猎人」来啦！左侧这段程序想计算 1 + 2 + 3 + 4 + 5 的和，可是里面藏着 3 只 Bug。请大家先从上往下读：第一行是注释，第二行 total = 0 没问题；看到第 3 行 for i in range(1, 5)——发现了吗？行尾少了一个英文冒号，这是第 1 只 Bug，Python 会报 SyntaxError。接着看第 3 行的 range(1, 5)，它只能取到 1、2、3、4，取不到 5，这是第 2 只 Bug，要改成 range(1, 6)。再看第 4 行 total = total + 1，每次都只加 1，而不是把当前的 i 加进去，这是第 3 只 Bug，要改成 total = total + i。把三个 Bug 都修好，程序就是完整的累加程序：i 依次取 1~5，total 依次变成 1、3、6、10、15，所以输出 15。请大家点代码右侧的三个热点查看每只 Bug 的说明，翻开下面的三张纠错卡核对改法，再到右上的填空题把 range 的终点和累加项补对，最后完成找错选择题。全部订正后点「宣布结案」，会撒出彩带哦！',
    goal: '能通过阅读代码找出冒号、range 终点与累加项三类典型错误，说出错误类型并用正确的写法修正程序。',
    points: [
      'Bug ①：for 语句缺少英文冒号，会报 SyntaxError；应写 for i in range(1, 6):。',
      'Bug ②：range(1, 5) 终点不包含，只能取 1~4；应改成 range(1, 6)。',
      'Bug ③：total = total + 1 每次都加 1；应写成 total = total + i。',
      '修复后 i 依次取 1~5，累加得 1 + 2 + 3 + 4 + 5 = 15。',
    ],
    question: '如果只修好冒号，其它两个 Bug 不改，程序会输出什么？',
    answer: 'range(1, 5) 取 1~4，总共循环 4 次，每次 total 加 1，所以输出 4（而不是 15）。',
    operation: '点击代码右侧三个热点查看 Bug 说明；翻看三张纠错卡；在右侧填空题填入 6 和 i 后提交；完成找错选择题；点「宣布结案」显示结案报告并撒彩带；点 60 秒计时器可限时挑战。',
    transition: '三只 Bug 全部抓获，调试能力升级！最后一关是循环追踪器，拖动滑块看看循环变量怎么变化。',
    board: 'Bug 猎人三查：冒号有没有漏、range 终点对不对、累加项是不是 i；修复后 1+2+3+4+5 = 15。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 17 页：循环追踪器
function buildExtTrackerPage(): Page {
  const p = page(
    'py-x17',
    '循环追踪器 · 滑块探究',
    { type: 'gradient', color: '#F4F7FB', color2: '#EAF1FA', angle: 135 },
    { type: 'slideRight', duration: 300, easing: 'easeOutCubic' },
  );
  const hd = header('py-x17', { kicker: '第 17 页 · 闯关第 6 关 · 循环追踪器', title: '循环追踪器：拖动 n，奇数之和怎么变？', num: '17 / 30' });

  const lead = t({
    id: 'py-x17-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '程序只把奇数累加进 total（偶数用 continue 跳过）。拖动滑块改变 n，观察循环次数、跳过个数和奇数之和。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  const trackerCode = codeBlock({
    id: 'py-x17-code',
    name: '奇数求和追踪代码块',
    x: 96,
    y: 248,
    width: 840,
    height: 300,
    language: 'python',
    filename: 'odd_sum.py',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [3, 4],
    code: [
      'total = 0',
      'for i in range(1, n + 1):',
      '    if i % 2 == 0:',
      '        continue      # 偶数跳过本轮',
      '    total = total + i',
      "print('奇数之和 =', total)",
    ].join('\n'),
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: '#A9C4E8',
      textColor: '#E4ECF9',
      lineNumberColor: '#4E6A91',
      accent: C.yellow,
      fontSize: 19,
      lineHeight: 1.55,
      radius: 16,
      padding: 18,
    },
    shadow: cardShadow,
  });

  const hotTrack = hotspot({
    id: 'py-x17-hot',
    name: '热点 · 追踪口诀',
    x: 880,
    y: 268,
    width: 48,
    height: 48,
    label: '追踪口诀',
    tip: '追踪口诀：i 从 1 取到 n；遇到偶数就 continue 跳过；只把奇数加进 total，所以奇数之和 = 1 + 3 + 5 + …',
    color: C.yellowDeep,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 330,
  });

  const nSlider = slider({
    id: 'py-x17-slider',
    name: 'n 取值滑块',
    x: 120,
    y: 570,
    width: 792,
    height: 100,
    label: 'n 的取值（循环次数）',
    min: 1,
    max: 10,
    step: 1,
    value: 5,
    unit: '次',
    decimals: 0,
    showValue: true,
    variableName: 'py_x17_n',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.yellowDeep,
    thumbColor: '#16233B',
    textColor: C.ink,
    fontSize: 20,
  });

  const statSpecs = [
    {
      key: '1',
      title: '循环次数',
      value: '{{py_x17_n}} 次',
      sub: 'range(1, n + 1) 的元素个数',
      accent: C.yellowDeep,
    },
    {
      key: '2',
      title: '跳过偶数',
      value: '{{floor(py_x17_n / 2)}} 个',
      sub: 'i % 2 == 0 → continue',
      accent: C.sky,
    },
    {
      key: '3',
      title: '奇数之和',
      value: '{{floor((py_x17_n + 1) / 2) * floor((py_x17_n + 1) / 2)}}',
      sub: '1 + 3 + 5 + … 的结果',
      accent: C.mintDark,
    },
  ];
  const statCards: GroupNode[] = statSpecs.map((spec, index) =>
    group(
      [
        shape('roundRect', {
          id: `py-x17-stat-${spec.key}-bg`,
          name: `统计卡 ${spec.key} 底板`,
          x: 0,
          y: 0,
          width: 264,
          height: 150,
          radius: 20,
          fill: { type: 'solid', color: C.card },
          stroke: { color: C.line, width: 2 },
          shadow: cardShadow,
        }),
        shape('roundRect', {
          id: `py-x17-stat-${spec.key}-bar`,
          name: `统计卡 ${spec.key} 色条`,
          x: 20,
          y: 20,
          width: 6,
          height: 24,
          radius: 3,
          fill: { type: 'solid', color: spec.accent },
        }),
        t({
          id: `py-x17-stat-${spec.key}-title`,
          name: `统计卡 ${spec.key} 标题`,
          x: 36,
          y: 14,
          width: 210,
          height: 34,
          text: spec.title,
          style: { fontSize: 19, fontWeight: 700, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `py-x17-stat-${spec.key}-value`,
          name: `统计卡 ${spec.key} 动态数值`,
          x: 20,
          y: 48,
          width: 228,
          height: 56,
          text: spec.value,
          style: { fontSize: 42, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.2 },
        }),
        t({
          id: `py-x17-stat-${spec.key}-sub`,
          name: `统计卡 ${spec.key} 说明`,
          x: 20,
          y: 110,
          width: 232,
          height: 26,
          text: spec.sub,
          style: { fontSize: 14, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ],
      {
        id: `py-x17-stat-${spec.key}`,
        name: `循环追踪统计卡 ${spec.key}`,
        x: 96 + index * 288,
        y: 692,
        width: 264,
        height: 150,
      },
    ),
  );

  const sumChart = chart({
    id: 'py-x17-chart',
    name: 'n 与奇数之和柱状图',
    x: 960,
    y: 248,
    width: 864,
    height: 300,
    chartType: 'bar',
    title: 'n 取 1~10 时，奇数之和的变化',
    categories: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
    series: [{ name: '奇数之和', values: [1, 1, 4, 4, 9, 9, 16, 16, 25, 25], color: C.yellowDeep }],
    options: {
      palette: [C.yellowDeep, C.mintDark, C.sky, C.coral],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 28,
      smooth: true,
      pointRadius: 4,
      valuePrefix: '',
      valueSuffix: '',
      fontSize: 14,
      titleSize: 20,
      titleColor: C.ink,
      textColor: C.muted,
      axisColor: '#CBD5E1',
      gridColor: '#E7EEF6',
      barRadius: 8,
      donutInner: 0.58,
      background: '',
      radius: 18,
      padding: 18,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  const continueFlip = flip({
    id: 'py-x17-flip',
    name: '翻转卡 · continue 跳过了谁',
    x: 960,
    y: 570,
    width: 390,
    height: 318,
    radius: 22,
    titleSize: 23,
    bodySize: 16,
    hint: '点击翻面看示例',
    front: {
      title: 'continue 跳过了谁？',
      body: 'i 是偶数时，continue 会跳过 total = total + i，直接进入下一轮。点击翻面看 n = 5 的例子。',
      background: C.card,
      color: C.ink,
      accent: C.yellowDeep,
    },
    back: {
      title: '偶数被跳过',
      body: 'n = 5 时 i 依次取 1、2、3、4、5：2 和 4 触发 continue，只累加 1 + 3 + 5 = 9。',
      background: '#16233B',
      color: C.onDark,
      accent: C.yellow,
    },
    shadow: cardShadow,
  });

  const continueFill = fillBlank({
    id: 'py-x17-blank',
    name: '补全 continue 填空',
    x: 1374,
    y: 570,
    width: 450,
    height: 318,
    prefix: '补全代码',
    question: '偶数要跳过本轮剩余语句，横线处填什么关键字？',
    blanks: [{ id: 'py-x17-blank-1', label: '第 1 空 · 跳过本轮', placeholder: '填一个关键字', answers: ['continue'], width: 170 }],
    explanation: 'continue 跳过本轮剩余语句，回到循环开头；break 则是立刻结束整个循环。',
    correctText: '对！continue 跳过偶数这一轮。',
    wrongText: '再想想：跳过本轮用 continue，结束整个循环用 break。',
    variableName: 'py_x17_blank',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      inputBg: '#F8FAFC',
      inputBorder: '#CBD5E1',
      focusColor: C.yellowDeep,
      accent: C.yellowDeep,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 21,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const nav = navPair('py-x17', 'py-x16', 'py-x18');
  const hint = extHint('py-x17', '拖动滑块改变 n → 观察三张统计卡与柱状图 → 翻卡看 continue → 补全代码');
  const audioBtn = extAudioBtn('py-x17');
  const ft = footer('py-x17', 'Python 入门：条件与循环 · 第 17 页 / 共 30 页 · 闯关第 6 关 · 循环追踪器：continue 与奇数求和');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    trackerCode,
    hotTrack,
    nSlider,
    ...statCards,
    sumChart,
    continueFlip,
    continueFill,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(p, 'pageEnter', [act.setVar('py_x17_n', '5')]);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [lead, 'fadeIn', 120, 440],
    [trackerCode, 'slideInLeft', 180, 600],
    [hotTrack, 'fadeIn', 280, 440],
    [nSlider, 'riseIn', 240, 500],
    [statCards[0], 'riseIn', 300, 500],
    [statCards[1], 'riseIn', 340, 500],
    [statCards[2], 'riseIn', 380, 500],
    [sumChart, 'slideInRight', 260, 600],
    [continueFlip, 'riseIn', 420, 500],
    [continueFill, 'zoomIn', 460, 520],
    [hd.num, 'fadeIn', 200, 420],
    [nav[0], 'fadeIn', 520, 420],
    [nav[1], 'fadeIn', 560, 420],
    [audioBtn, 'fadeIn', 600, 420],
  ]);
  extLoop(hotTrack, 'pulseLoop', 1200, 2200);
  extHoverLift(continueFlip);

  richNotes(p, {
    minutes: 2,
    script:
      '闯关第 6 关「循环追踪器」是一个可以动手探究的页面。请看左侧程序：total 从 0 开始，for i in range(1, n + 1) 让 i 从 1 一直取到 n。循环里先判断 if i % 2 == 0，如果 i 是偶数，就执行 continue，跳过本轮剩下的语句，直接进入下一轮；只有奇数会执行 total = total + i。所以这个程序算的是 1 到 n 之间所有奇数的和。现在请大家拖动中间的滑块，把 n 依次调成 1、3、5、10：观察上方三张统计卡——「循环次数」等于 n，「跳过偶数」的个数是 n 除以 2 后向下取整，「奇数之和」按公式变化。比如 n = 5 时，i 依次取 1、2、3、4、5，其中 2 和 4 被 continue 跳过，只累加 1 + 3 + 5 = 9；n = 10 时，奇数是 1、3、5、7、9，和为 25。右侧的柱状图把 n 从 1 到 10 的奇数之和都画出来了，你会发现每两个 n 的结果相同。最后翻开翻转卡，再完成右边的填空题：跳过本轮的关键字是 continue。',
    goal: '能通过滑块探究 continue 的作用与循环次数、奇数之和的变化规律，并区分 continue 与 break。',
    points: [
      'range(1, n + 1) 生成 1 到 n，共 n 个数，循环次数为 n。',
      'i % 2 == 0 时执行 continue，跳过本轮剩余语句。',
      '1 到 n 中偶数的个数是 floor(n / 2)，被跳过的就是这些偶数。',
      '奇数之和 = 1 + 3 + 5 + …；n = 5 时和为 9，n = 10 时和为 25。',
    ],
    question: '如果把程序里的 continue 改成 break，n = 5 时结果会变成多少？',
    answer: 'break 会在 i = 2（第一个偶数）时立刻结束整个循环，所以只累加了 1，total = 1。',
    operation: '拖动滑块把 n 改为 1、3、5、10 观察三张统计卡和柱状图；点击代码右上角热点查看追踪口诀；翻开翻转卡；在填空题输入 continue 并提交。',
    transition: '第 05 章「代码闯关营」六个挑战全部完成！接下来进入第 06 章「生活中的程序」，看看判断与循环藏在哪些生活细节里。',
    board: '循环追踪：i 从 1 到 n；偶数 continue 跳过；奇数之和 = 1 + 3 + 5 + …；n = 5 → 9，n = 10 → 25。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 18 页：第 06 章 生活中的程序（章节页）
function buildExtCh6Page(): Page {
  const p = page(
    'py-x18',
    '第 06 章 · 生活中的程序',
    { type: 'gradient', color: '#0A1626', color2: '#0F2A3A', angle: 140 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );
  const hd = header('py-x18', { kicker: '第 06 章 · 生活中的程序', title: '生活中的程序：判断与循环就在身边', num: '18 / 30', dark: true });

  const glowA = shape('ellipse', {
    id: 'py-x18-glow-a',
    name: '右上薄荷光晕',
    x: 1260,
    y: 560,
    width: 520,
    height: 520,
    fill: { type: 'solid', color: C.mint, opacity: 0.07 },
  });
  const glowB = shape('ellipse', {
    id: 'py-x18-glow-b',
    name: '左上黄色光晕',
    x: 20,
    y: 120,
    width: 480,
    height: 480,
    fill: { type: 'solid', color: C.yellow, opacity: 0.05 },
  });

  const bigNum = t({
    id: 'py-x18-big',
    name: '章节大号数字 06',
    x: 96,
    y: 226,
    width: 400,
    height: 200,
    text: '06',
    style: { fontSize: 176, fontWeight: 800, color: '#1C4A5C', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
  });
  const bigCap = t({
    id: 'py-x18-bigcap',
    name: '章节英文标注',
    x: 96,
    y: 430,
    width: 400,
    height: 30,
    text: 'C H A P T E R  0 6',
    style: { fontSize: 17, fontWeight: 700, color: C.mint, align: 'center', valign: 'middle', letterSpacing: 4, wrap: false, lineHeight: 1.3 },
  });

  const chapterFlip = flip({
    id: 'py-x18-flip',
    name: '翻转卡 · 生活中的程序是什么',
    x: 96,
    y: 486,
    width: 400,
    height: 310,
    radius: 22,
    titleSize: 23,
    bodySize: 16,
    hint: '点击翻面看答案',
    front: {
      title: '生活里的程序，和课堂上的代码有什么相同？',
      body: '想一想红绿灯、游戏和成绩统计，它们都在重复做什么、判断什么？点击翻面。',
      background: '#13203A',
      color: C.onDark,
      accent: C.mint,
    },
    back: {
      title: '顺序 · 分支 · 循环',
      body: '它们都在做三件事：按顺序执行、按条件选择、按次数重复。学会找这三件事，就能读懂身边的程序。',
      background: '#1B2C4E',
      color: '#E4ECF9',
      accent: C.yellow,
    },
    shadow: darkShadow,
  });

  const sceneSpecs = [
    { key: '1', title: '智能红绿灯', tag: '01 · 条件分支', desc: '灯色不同，动作不同：if / elif / else', icon: 'target', color: C.yellow, x: 540, y: 236 },
    { key: '2', title: '游戏帧循环', tag: '02 · 循环重复', desc: '每秒 60 次：while 循环里做条件判断', icon: 'play', color: C.mint, x: 1184, y: 236 },
    { key: '3', title: '班级成绩统计', tag: '03 · 循环累加', desc: '把 8 位同学的成绩一个个加起来求平均', icon: 'chartBar', color: C.sky, x: 540, y: 448 },
    { key: '4', title: '数学里的循环', tag: '04 · 跨学科', desc: '找素数、判闰年：条件 + 循环 + break', icon: 'sun', color: C.coral, x: 1184, y: 448 },
  ];
  const sceneCards: GroupNode[] = sceneSpecs.map((spec) =>
    group(
      [
        shape('roundRect', {
          id: `py-x18-scene-${spec.key}-bg`,
          name: `生活现场卡 ${spec.key} 底板`,
          x: 0,
          y: 0,
          width: 620,
          height: 190,
          radius: 22,
          fill: { type: 'solid', color: '#13203A' },
          stroke: { color: '#2B4269', width: 2 },
          shadow: darkShadow,
        }),
        icon({
          id: `py-x18-scene-${spec.key}-icon`,
          name: `生活现场卡 ${spec.key} 图标`,
          x: 24,
          y: 56,
          width: 72,
          height: 72,
          icon: spec.icon,
          color: spec.color,
          strokeWidth: 2.2,
          background: { type: 'solid', color: '#1E3358' },
          radius: 20,
        }),
        t({
          id: `py-x18-scene-${spec.key}-tag`,
          name: `生活现场卡 ${spec.key} 标签`,
          x: 116,
          y: 20,
          width: 460,
          height: 28,
          text: spec.tag,
          style: { fontSize: 15, fontWeight: 700, color: spec.color, valign: 'middle', wrap: false, letterSpacing: 1, lineHeight: 1.3 },
        }),
        t({
          id: `py-x18-scene-${spec.key}-title`,
          name: `生活现场卡 ${spec.key} 标题`,
          x: 116,
          y: 50,
          width: 480,
          height: 42,
          text: spec.title,
          style: { fontSize: 25, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `py-x18-scene-${spec.key}-desc`,
          name: `生活现场卡 ${spec.key} 说明`,
          x: 116,
          y: 100,
          width: 480,
          height: 56,
          text: spec.desc,
          style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, lineHeight: 1.45, wrap: true },
        }),
      ],
      {
        id: `py-x18-scene-${spec.key}`,
        name: `生活现场卡 ${spec.key}`,
        x: spec.x,
        y: spec.y,
        width: 620,
        height: 190,
      },
    ),
  );

  const sceneHot = hotspot({
    id: 'py-x18-hot',
    name: '热点 · 为什么游戏要用循环',
    x: 1774,
    y: 248,
    width: 44,
    height: 44,
    label: '为什么',
    tip: '游戏每一帧都要读取输入、更新位置、判断碰撞、绘制画面；一秒钟重复 60 次，所以用 while 循环。',
    color: C.mint,
    labelColor: C.onDark,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });

  const route = stepper({
    id: 'py-x18-step',
    name: '生活现场路线步骤条',
    x: 540,
    y: 668,
    width: 1264,
    height: 190,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'py_x18_step',
    steps: [
      { id: 'py-x18-step-1', title: '红绿灯', desc: '灯色决定动作\nif / elif / else', icon: 'target' },
      { id: 'py-x18-step-2', title: '帧循环', desc: '每秒 60 次\n循环里的判断', icon: 'play' },
      { id: 'py-x18-step-3', title: '成绩统计', desc: '循环求和\n再求平均分', icon: 'chartBar' },
      { id: 'py-x18-step-4', title: '数学循环', desc: '素数 / 闰年\n条件 + break', icon: 'sun' },
    ],
    style: {
      accent: C.mint,
      doneColor: C.mint,
      lineColor: '#2B4269',
      titleColor: C.onDark,
      descColor: C.onDarkMuted,
      cardBg: '#13203A',
      borderColor: '#2B4269',
      titleSize: 18,
      descSize: 13,
      radius: 14,
    },
    shadow: darkShadow,
  });

  const startBtn = softBtn({
    id: 'py-x18-start',
    name: '进入生活现场按钮',
    label: '进入生活现场',
    x: 96,
    y: 812,
    width: 400,
    height: 64,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'yellow',
    fontSize: 23,
    radius: 32,
  });

  const nav = navPair('py-x18', 'py-x17', 'py-x19');
  const hint = extHint('py-x18', '点击翻转卡想一想 · 点击步骤条查看路线 · 点击「进入生活现场」进入第 19 页 · 按 R 重置本页');
  const audioBtn = extAudioBtn('py-x18');
  const ft = footer('py-x18', 'Python 入门：条件与循环 · 第 18 页 / 共 30 页 · 第 06 章 生活中的程序 · 4 个生活现场', true);

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    glowA,
    glowB,
    bigNum,
    bigCap,
    chapterFlip,
    ...sceneCards,
    sceneHot,
    route,
    startBtn,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(startBtn, 'click', [act.goto('py-x19')]);
  interact(startBtn, 'doubleClick', [act.audio('py-audio-click', false)]);
  addPressFeedback(startBtn);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [bigNum, 'zoomIn', 120, 620],
    [bigCap, 'fadeIn', 180, 420],
    [chapterFlip, 'riseIn', 240, 540],
    [sceneCards[0], 'slideInRight', 260, 560],
    [sceneCards[1], 'slideInRight', 310, 560],
    [sceneCards[2], 'slideInRight', 360, 560],
    [sceneCards[3], 'slideInRight', 410, 560],
    [sceneHot, 'fadeIn', 460, 420],
    [route, 'riseIn', 500, 540],
    [startBtn, 'zoomIn', 560, 500],
    [hd.num, 'fadeIn', 200, 420],
    [nav[0], 'fadeIn', 620, 420],
    [nav[1], 'fadeIn', 650, 420],
    [audioBtn, 'fadeIn', 680, 420],
  ]);
  extLoop(glowA, 'breathe', 1100, 2600);
  extLoop(glowB, 'pulseLoop', 1400, 3000);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到第 06 章「生活中的程序」！前面我们学了条件判断和循环，现在把目光放到生活里：其实红绿灯、游戏、成绩统计、数学题里，都藏着这两种结构。请看右侧四张生活现场卡：第一张是智能红绿灯——灯色不同，动作不同，背后就是 if / elif / else；第二张是游戏帧循环——游戏每一秒要重复 60 次「读取输入、更新位置、判断碰撞、绘制画面」，while 循环里还有 if 判断；第三张是班级成绩统计——循环把 8 位同学的成绩一个个加起来，再求平均分；第四张是数学里的循环——找素数、判断闰年，用条件筛选、用 break 提前结束。这一章一共 6 页，我们会依次走进这四个现场，再学一招「拆解术」。点击翻转卡可以看看「生活里的程序和课堂代码有什么相同」，点击步骤条可以预览本章路线，点「进入生活现场」直接进入第 19 页。',
    goal: '发现生活中的条件判断与循环：明确第 06 章 6 页的学习路线与四个生活现场。',
    points: [
      '生活里的程序也在做三件事：顺序执行、条件选择、循环重复。',
      '本章四个现场：智能红绿灯、游戏帧循环、班级成绩统计、数学里的循环。',
      '红绿灯是 if / elif / else，游戏帧循环是 while + if，成绩统计是 for 累加。',
      '学会从生活现象中找出「条件」和「重复」，是编程思维的重要一步。',
    ],
    question: '你身边还有哪些东西可能在用「条件判断」或「循环」？举一个例子。',
    answer: '开放回答，例如：自动感应门（有人就开）、电饭煲保温（温度低于设定就加热）、闹钟每天响（重复提醒）。',
    operation: '点击翻转卡翻面查看「顺序·分支·循环」；点击步骤条查看本章路线；点击右上角热点查看游戏为什么用循环；点「进入生活现场」进入第 19 页。',
    transition: '第一站，我们去看看路口那盏会「做判断」的红绿灯。',
    board: '第 06 章 生活中的程序：红绿灯（if）→ 帧循环（while + if）→ 成绩统计（for 累加）→ 数学循环（条件 + break）',
  });

  return p;
}

// ---------------------------------------------------------------- 第 19 页：智能红绿灯
function buildExtTrafficPage(): Page {
  const p = page(
    'py-x19',
    '智能红绿灯 · 生活中的条件',
    { type: 'gradient', color: '#F4F8FB', color2: '#E8F1FA', angle: 140 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const hd = header('py-x19', { kicker: '第 19 页 · 生活现场 ① · 智能红绿灯', title: '智能红绿灯：条件判断指挥交通', num: '19 / 30' });

  const lead = t({
    id: 'py-x19-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '路口的红绿灯、家里的空调、手机的低电量提醒——背后都是 if / elif / else。点按钮换灯色，看程序怎么选。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 左侧：红绿灯模拟器
  const gearIcon = icon({
    id: 'py-x19-sim-icon',
    name: '模拟器图标',
    x: 454,
    y: 14,
    width: 44,
    height: 44,
    icon: 'settings',
    color: C.yellowDeep,
    strokeWidth: 2.1,
    background: { type: 'solid', color: C.yellowSoft },
    radius: 12,
  });
  const dynLabel = t({
    id: 'py-x19-dyn-label',
    name: '动态文本 · 当前灯色',
    x: 224,
    y: 112,
    width: 310,
    height: 48,
    text: "当前：{{py_x19_light == 'red' ? '红灯' : py_x19_light == 'yellow' ? '黄灯' : '绿灯'}}",
    style: { fontSize: 26, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const dynAction = t({
    id: 'py-x19-dyn-action',
    name: '动态文本 · 程序动作',
    x: 224,
    y: 166,
    width: 310,
    height: 60,
    text: "{{py_x19_light == 'red' ? '停下等待' : py_x19_light == 'yellow' ? '减速等一等' : '可以通行'}}",
    style: { fontSize: 34, fontWeight: 800, color: C.yellowInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const dynCode = t({
    id: 'py-x19-dyn-code',
    name: '动态文本 · 当前分支代码',
    x: 244,
    y: 266,
    width: 276,
    height: 130,
    text: `{{py_x19_light == 'red' ? "if light == 'red':\\n    action = '停下'" : py_x19_light == 'yellow' ? "elif light == 'yellow':\\n    action = '等一等'" : "else:\\n    action = '通行'"}}`,
    style: { fontFamily: MONO, fontSize: 16, fontWeight: 600, color: '#FFD43B', valign: 'middle', wrap: false, lineHeight: 1.6 },
  });
  const simCard = group(
    [
      extCardBg('py-x19-sim-bg', 560, 640, { radius: 26 }),
      t({
        id: 'py-x19-sim-title',
        name: '模拟器标题',
        x: 28,
        y: 16,
        width: 400,
        height: 38,
        text: '红绿灯模拟器',
        style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x19-sim-sub',
        name: '模拟器副标题',
        x: 28,
        y: 56,
        width: 410,
        height: 26,
        text: '点击下方按钮切换灯色，观察程序输出',
        style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      gearIcon,
      shape('roundRect', {
        id: 'py-x19-housing',
        name: '信号灯外壳',
        x: 36,
        y: 104,
        width: 164,
        height: 356,
        radius: 40,
        fill: { type: 'solid', color: '#16233B' },
        shadow: cardShadow,
      }),
      shape('ellipse', { id: 'py-x19-light-red', name: '红灯', x: 70, y: 126, width: 96, height: 96, fill: { type: 'solid', color: '#FF5A5F' } }),
      shape('ellipse', { id: 'py-x19-light-yellow', name: '黄灯', x: 70, y: 244, width: 96, height: 96, fill: { type: 'solid', color: C.yellow } }),
      shape('ellipse', { id: 'py-x19-light-green', name: '绿灯', x: 70, y: 362, width: 96, height: 96, fill: { type: 'solid', color: C.mint } }),
      dynLabel,
      dynAction,
      shape('roundRect', {
        id: 'py-x19-codebox',
        name: '分支代码底板',
        x: 224,
        y: 250,
        width: 308,
        height: 162,
        radius: 16,
        fill: { type: 'solid', color: C.codeBg },
        stroke: { color: '#24395C', width: 2 },
      }),
      dynCode,
      t({
        id: 'py-x19-branch-note',
        name: '分支顺序说明',
        x: 224,
        y: 424,
        width: 310,
        height: 60,
        text: '三盏灯对应三条分支：命中一个就停止，后面的分支全部跳过。',
        style: { fontSize: 14.5, fontWeight: 500, color: C.muted, lineHeight: 1.45, wrap: true },
      }),
    ],
    { id: 'py-x19-sim', name: '红绿灯模拟器卡片', x: 96, y: 248, width: 560, height: 640 },
  );

  // 灯环高亮（顶层节点，初始只显示红灯环）
  const ringRed = shape('ellipse', {
    id: 'py-x19-ring-red',
    name: '红灯高亮环',
    x: 154,
    y: 362,
    width: 120,
    height: 120,
    fill: { type: 'none' },
    stroke: { color: '#FF5A5F', width: 6, opacity: 0.95 },
  });
  const ringYellow = shape('ellipse', {
    id: 'py-x19-ring-yellow',
    name: '黄灯高亮环',
    x: 154,
    y: 480,
    width: 120,
    height: 120,
    fill: { type: 'none' },
    stroke: { color: C.yellow, width: 6, opacity: 0.95 },
    visible: false,
  });
  const ringGreen = shape('ellipse', {
    id: 'py-x19-ring-green',
    name: '绿灯高亮环',
    x: 154,
    y: 598,
    width: 120,
    height: 120,
    fill: { type: 'none' },
    stroke: { color: C.mint, width: 6, opacity: 0.95 },
    visible: false,
  });

  const redBtn = softBtn({
    id: 'py-x19-red',
    name: '红灯按钮',
    label: '红灯亮',
    x: 120,
    y: 730,
    width: 172,
    height: 72,
    icon: 'pause',
    tone: 'coral',
    fontSize: 21,
    radius: 18,
  });
  const yellowBtn = softBtn({
    id: 'py-x19-yellow',
    name: '黄灯按钮',
    label: '黄灯亮',
    x: 300,
    y: 730,
    width: 172,
    height: 72,
    icon: 'warning',
    tone: 'yellow',
    fontSize: 21,
    radius: 18,
  });
  const greenBtn = softBtn({
    id: 'py-x19-green',
    name: '绿灯按钮',
    label: '绿灯亮',
    x: 480,
    y: 730,
    width: 172,
    height: 72,
    icon: 'play',
    tone: 'mint',
    fontSize: 21,
    radius: 18,
  });
  const switchText = t({
    id: 'py-x19-switch-text',
    name: '动态文本 · 切换次数',
    x: 120,
    y: 816,
    width: 512,
    height: 56,
    text: '已切换灯色 {{py_x19_switches}} 次 · 每次切换都会走一次分支',
    background: { type: 'solid', color: '#EEF3FA' },
    radius: 16,
    padding: 4,
    style: { fontSize: 18, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const trafficCode = codeBlock({
    id: 'py-x19-code',
    name: '红绿灯分支程序',
    x: 680,
    y: 248,
    width: 560,
    height: 280,
    language: 'python',
    filename: 'traffic_light.py',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [2, 4, 6],
    code: [
      "light = 'red'",
      "if light == 'red':",
      "    action = '停下等待'",
      "elif light == 'yellow':",
      "    action = '等一等'",
      'else:',
      "    action = '可以通行'",
      'print(action)',
    ].join('\n'),
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: '#A9C4E8',
      textColor: '#E4ECF9',
      lineNumberColor: '#4E6A91',
      accent: C.yellow,
      fontSize: 16,
      lineHeight: 1.45,
      radius: 16,
      padding: 14,
    },
    shadow: cardShadow,
  });

  const lifeTabs = tabs({
    id: 'py-x19-tabs',
    name: '生活中的条件场景标签页',
    x: 680,
    y: 548,
    width: 560,
    height: 340,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'py-x19-tab-1',
        label: '空调温控',
        title: '空调：温度决定模式',
        body: 'if 温度 > 26: 打开制冷；elif 温度 < 18: 打开制热；else: 只送风。三条分支，命中一条就停。',
        icon: 'sun',
      },
      {
        id: 'py-x19-tab-2',
        label: '手机电量',
        title: '手机：电量决定提醒',
        body: 'if 电量 < 20: 提示充电；elif 电量 < 50: 进入省电模式；else: 正常使用。',
        icon: 'smartphone',
      },
      {
        id: 'py-x19-tab-3',
        label: '自动门',
        title: '自动门：有人才开',
        body: 'if 检测到人: 开门；else: 关门。只有两种情况时，用 if / else 就够了。',
        icon: 'lock',
      },
    ],
    style: {
      accent: C.yellowDeep,
      cardBg: C.card,
      cardBorder: C.line,
      tabBg: '#EEF3FA',
      activeTabColor: C.yellowInk,
      tabColor: C.muted,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 20,
      fontSize: 17,
      titleSize: 22,
      tabSize: 17,
    },
    shadow: cardShadow,
  });

  const trafficQuiz = quiz({
    id: 'py-x19-quiz',
    name: '红绿灯输出预测选择题',
    x: 1264,
    y: 248,
    width: 560,
    height: 420,
    prefix: '生活判断 · 第 7 题',
    question: '如果灯变成绿灯，这段程序会输出什么？',
    options: [
      { id: 'py-x19-quiz-opt-1', text: '停下等待', correct: false },
      { id: 'py-x19-quiz-opt-2', text: '等一等', correct: false },
      { id: 'py-x19-quiz-opt-3', text: '可以通行', correct: true },
      { id: 'py-x19-quiz-opt-4', text: '程序报错', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_x19_quiz',
    explanation: '红灯、黄灯两个条件都不成立，程序执行 else 分支，打印「可以通行」。',
    correctText: '正确！灯是绿灯时走 else 分支。',
    wrongText: '再看分支顺序：红灯、黄灯都不成立，就走 else。',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.yellowDeep,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 24,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const elifFlip = flip({
    id: 'py-x19-flip',
    name: '翻转卡 · 为什么用 elif',
    x: 1264,
    y: 690,
    width: 560,
    height: 200,
    radius: 20,
    titleSize: 22,
    bodySize: 16,
    hint: '点击翻面',
    front: {
      title: '为什么用 elif，不写三个 if？',
      body: '如果把 elif 都写成 if，灯是红色时会发生什么？点击翻面看答案。',
      background: C.card,
      color: C.ink,
      accent: C.yellowDeep,
    },
    back: {
      title: '命中即停更高效',
      body: '灯是红色时，三个 if 会把后面的条件也判断一遍，还可能把结果覆盖掉；elif 命中一个就停止，else 负责兜底。',
      background: '#16233B',
      color: C.onDark,
      accent: C.yellow,
    },
    shadow: cardShadow,
  });

  const trafficHot = hotspot({
    id: 'py-x19-hot',
    name: '热点 · 灯色判断',
    x: 594,
    y: 272,
    width: 44,
    height: 44,
    label: '灯色判断',
    tip: '三盏灯对应 if / elif / else 三条分支：红灯命中第一条就停止，不再判断黄灯和绿灯。',
    color: C.yellowDeep,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navPair('py-x19', 'py-x18', 'py-x20');
  const hint = extHint('py-x19', '点红 / 黄 / 绿灯按钮切换灯色 → 看动态文本与代码框 → 浏览生活场景标签 → 完成选择题');
  const audioBtn = extAudioBtn('py-x19');
  const ft = footer('py-x19', 'Python 入门：条件与循环 · 第 19 页 / 共 30 页 · 生活现场 ① · 智能红绿灯：生活中的 if / elif / else');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    simCard,
    ringRed,
    ringYellow,
    ringGreen,
    redBtn,
    yellowBtn,
    greenBtn,
    switchText,
    trafficCode,
    lifeTabs,
    trafficQuiz,
    elifFlip,
    trafficHot,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  const wireLight = (node: ButtonNode, color: 'red' | 'yellow' | 'green'): void => {
    interact(node, 'click', [
      act.audio('py-audio-click', false),
      act.setVar('py_x19_light', color),
      act.addVar('py_x19_switches', '1'),
      act.hide('py-x19-ring-red', 'fade'),
      act.hide('py-x19-ring-yellow', 'fade'),
      act.hide('py-x19-ring-green', 'fade'),
      act.show(`py-x19-ring-${color}`, 'pop'),
    ]);
    interact(node, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
    extClickPop(node);
  };
  wireLight(redBtn, 'red');
  wireLight(yellowBtn, 'yellow');
  wireLight(greenBtn, 'green');

  interact(p, 'pageEnter', [
    act.setVar('py_x19_light', 'red'),
    act.setVar('py_x19_switches', '0'),
    act.show('py-x19-ring-red', 'none'),
    act.hide('py-x19-ring-yellow', 'none'),
    act.hide('py-x19-ring-green', 'none'),
  ]);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [lead, 'fadeIn', 120, 440],
    [simCard, 'slideInLeft', 180, 600],
    [trafficCode, 'slideInRight', 240, 600],
    [trafficQuiz, 'zoomIn', 300, 600],
    [lifeTabs, 'riseIn', 360, 540],
    [elifFlip, 'riseIn', 420, 500],
    [redBtn, 'pop', 470, 460],
    [yellowBtn, 'pop', 500, 460],
    [greenBtn, 'pop', 530, 460],
    [switchText, 'fadeIn', 570, 440],
    [trafficHot, 'fadeIn', 600, 420],
    [hd.num, 'fadeIn', 200, 420],
    [nav[0], 'fadeIn', 630, 420],
    [nav[1], 'fadeIn', 660, 420],
    [audioBtn, 'fadeIn', 690, 420],
  ]);
  extLoop(gearIcon, 'breathe', 1100, 2600);
  extHoverLift(elifFlip);

  richNotes(p, {
    minutes: 2,
    script:
      '生活现场第一站：智能红绿灯。请先看左侧模拟器：现在是红灯，程序输出「停下等待」。请大家点一下「黄灯亮」按钮，观察右边的动态文本：灯色变成黄灯，程序输出「减速等一等」，下面的代码框也换成了 elif 分支；再点「绿灯亮」，红灯和黄灯的条件都不成立，于是走 else 分支，输出「可以通行」。这就是 if / elif / else 的工作方式：从上往下依次判断，命中一个就停止。请看中间的程序：第 1 行 light 赋值为 red；第 2 行判断是不是红灯；第 4 行 elif 判断是不是黄灯；第 6 行 else 兜底。右边的标签页还藏着三个生活例子：空调根据温度决定制冷、制热还是送风，手机根据电量提示充电或省电，自动门检测到人才开门。请切换到三个标签页读一读，再完成选择题：如果灯变成绿灯，程序会输出什么？答案是「可以通行」。最后翻开翻转卡，看看为什么用 elif 而不是写三个 if。',
    goal: '能用 if / elif / else 解释红绿灯、空调、电量提醒等生活场景，理解多分支「从上往下、命中即停、else 兜底」。',
    points: [
      '红绿灯：红灯停下等待，黄灯减速等一等，绿灯可以通行。',
      '多分支按顺序判断，一旦命中就停止；else 负责所有条件都不成立的情况。',
      '生活中条件判断的例子：空调温控、手机电量提醒、自动门感应。',
      '用 elif 而不是多个 if，可以避免重复判断和结果被覆盖。',
    ],
    question: '把 light 改成 green 时，程序会依次判断哪些条件？最后执行哪一行？',
    answer: '先判断 light == \'red\'（不成立），再判断 light == \'yellow\'（不成立），于是执行 else 分支 action = \'可以通行\'，最后打印「可以通行」。',
    operation: '依次点击「红灯亮」「黄灯亮」「绿灯亮」按钮，观察灯环、动态文本和代码框变化；切换三个生活场景标签页；完成选择题；翻开翻转卡看 elif 的好处。',
    transition: '红绿灯会做判断了！你有没有想过，游戏为什么能一直动下去？我们到第 20 页看看每秒跑 60 次的游戏循环。',
    board: '红绿灯 = if / elif / else：命中即停，else 兜底；灯色 → 动作。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 20 页：游戏里的循环
function buildExtGameLoopPage(): Page {
  const p = page(
    'py-x20',
    '游戏里的循环 · 帧循环',
    { type: 'gradient', color: '#0E1A2B', color2: '#1B2C4E', angle: 140 },
    { type: 'cube', duration: 400, easing: 'easeOutCubic' },
  );
  const hd = header('py-x20', { kicker: '第 20 页 · 生活现场 ② · 游戏里的循环', title: '游戏里的循环：每秒跑 60 次的心跳', num: '20 / 30', dark: true });

  const lead = t({
    id: 'py-x20-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '游戏角色的移动、动画和碰撞检测，都由一个「游戏循环」每帧执行一次。拖动滑块改变帧率，看看每秒要判断多少次。',
    style: { fontSize: 23, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  const playIcon = icon({
    id: 'py-x20-stat-icon',
    name: '游戏循环图标',
    x: 24,
    y: 24,
    width: 60,
    height: 60,
    icon: 'play',
    color: C.yellow,
    strokeWidth: 2.2,
    background: { type: 'solid', color: '#1E3358' },
    radius: 16,
  });
  const fpsPanel = group(
    [
      shape('roundRect', {
        id: 'py-x20-stat-bg',
        name: '帧循环计数器底板',
        x: 0,
        y: 0,
        width: 664,
        height: 300,
        radius: 24,
        fill: { type: 'solid', color: '#13203A' },
        stroke: { color: '#2B4269', width: 2 },
        shadow: darkShadow,
      }),
      playIcon,
      t({
        id: 'py-x20-stat-title',
        name: '帧循环计数器标题',
        x: 100,
        y: 20,
        width: 420,
        height: 36,
        text: '游戏循环计数器',
        style: { fontSize: 25, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x20-stat-sub',
        name: '帧循环计数器说明',
        x: 100,
        y: 58,
        width: 520,
        height: 26,
        text: '拖动滑块改变帧率 → 动态数字立即变化',
        style: { fontSize: 15, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x20-fps-second',
        name: '动态文本 · 每秒循环次数',
        x: 28,
        y: 102,
        width: 608,
        height: 70,
        text: '每秒循环：{{py_x20_fps}} 次',
        style: { fontSize: 42, fontWeight: 800, color: C.yellow, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'py-x20-fps-minute',
        name: '动态文本 · 每分钟循环次数',
        x: 28,
        y: 184,
        width: 608,
        height: 44,
        text: '每分钟：{{py_x20_fps * 60}} 次',
        style: { fontSize: 27, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x20-fps-hour',
        name: '动态文本 · 每小时循环次数',
        x: 28,
        y: 240,
        width: 608,
        height: 30,
        text: '每小时：{{py_x20_fps * 3600}} 次 · 每一次循环都要做一遍判断',
        style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'py-x20-stat', name: '游戏循环计数器卡片', x: 96, y: 248, width: 664, height: 300 },
  );

  const fpsSlider = slider({
    id: 'py-x20-slider',
    name: '帧率滑块',
    x: 120,
    y: 566,
    width: 616,
    height: 100,
    label: '帧率（每秒循环次数）',
    min: 10,
    max: 120,
    step: 10,
    value: 60,
    unit: '帧/秒',
    decimals: 0,
    showValue: true,
    variableName: 'py_x20_fps',
    syncFromVariable: true,
    trackColor: '#2B4269',
    fillColor: C.yellow,
    thumbColor: '#F4F7FC',
    textColor: C.onDark,
    fontSize: 19,
  });

  const miniSpecs = [
    { key: '1', title: '读取输入', desc: '键盘、鼠标、触摸', icon: 'keyboard', color: C.yellow },
    { key: '2', title: '更新状态', desc: '位置 + 碰撞判断', icon: 'settings', color: C.mint },
    { key: '3', title: '绘制画面', desc: '每帧重画一次', icon: 'monitor', color: C.sky },
  ];
  const miniCards: GroupNode[] = miniSpecs.map((spec, index) =>
    group(
      [
        shape('roundRect', {
          id: `py-x20-mini-${spec.key}-bg`,
          name: `每帧任务卡 ${spec.key} 底板`,
          x: 0,
          y: 0,
          width: 208,
          height: 140,
          radius: 18,
          fill: { type: 'solid', color: '#13203A' },
          stroke: { color: '#2B4269', width: 2 },
        }),
        icon({
          id: `py-x20-mini-${spec.key}-icon`,
          name: `每帧任务卡 ${spec.key} 图标`,
          x: 16,
          y: 16,
          width: 46,
          height: 46,
          icon: spec.icon,
          color: spec.color,
          strokeWidth: 2.1,
          background: { type: 'solid', color: '#1E3358' },
          radius: 12,
        }),
        t({
          id: `py-x20-mini-${spec.key}-title`,
          name: `每帧任务卡 ${spec.key} 标题`,
          x: 72,
          y: 20,
          width: 124,
          height: 36,
          text: spec.title,
          style: { fontSize: 18, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `py-x20-mini-${spec.key}-desc`,
          name: `每帧任务卡 ${spec.key} 说明`,
          x: 16,
          y: 82,
          width: 180,
          height: 50,
          text: spec.desc,
          style: { fontSize: 14.5, fontWeight: 500, color: C.onDarkMuted, lineHeight: 1.4, wrap: true },
        }),
      ],
      {
        id: `py-x20-mini-${spec.key}`,
        name: `每帧任务卡 ${spec.key}`,
        x: 96 + index * 228,
        y: 692,
        width: 208,
        height: 140,
      },
    ),
  );

  const loopCode = codeBlock({
    id: 'py-x20-code',
    name: '游戏主循环代码块',
    x: 800,
    y: 248,
    width: 580,
    height: 360,
    language: 'python',
    filename: 'game_loop.py',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [3, 4],
    code: [
      'while game_running:',
      '    handle_input()        # 读取按键',
      '    update_positions()    # 更新角色位置',
      '    if hits_wall():       # 条件：撞墙了吗？',
      '        bounce()          # 碰到就反弹',
      '    draw_frame()          # 画出这一帧',
    ].join('\n'),
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: '#A9C4E8',
      textColor: '#E4ECF9',
      lineNumberColor: '#4E6A91',
      accent: C.yellow,
      fontSize: 17,
      lineHeight: 1.7,
      radius: 16,
      padding: 16,
    },
    shadow: darkShadow,
  });

  const loopQuiz = quiz({
    id: 'py-x20-quiz',
    name: '帧循环计算选择题',
    x: 1400,
    y: 248,
    width: 424,
    height: 420,
    prefix: '生活计算 · 第 8 题',
    question: '游戏每秒跑 60 帧，1 分钟循环执行多少次？',
    options: [
      { id: 'py-x20-quiz-opt-1', text: '3600 次', correct: true },
      { id: 'py-x20-quiz-opt-2', text: '600 次', correct: false },
      { id: 'py-x20-quiz-opt-3', text: '60 次', correct: false },
      { id: 'py-x20-quiz-opt-4', text: '36000 次', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_x20_quiz',
    explanation: '每秒 60 帧，1 分钟 = 60 秒，所以 60 × 60 = 3600 次。循环次数 = 每秒次数 × 秒数。',
    correctText: '正确！60 × 60 = 3600 次。',
    wrongText: '1 分钟有 60 秒，用每秒帧数 × 60 秒。',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.yellowDeep,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 22,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const frameTimer = timer({
    id: 'py-x20-timer',
    name: '30 秒帧数挑战计时器',
    x: 800,
    y: 632,
    width: 260,
    height: 250,
    mode: 'countdown',
    duration: 30,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.onDark, bg: '#13203A', borderColor: '#2B4269', accent: C.yellow, fontSize: 40, radius: 20 },
    shadow: darkShadow,
  });

  const whileFlip = flip({
    id: 'py-x20-flip',
    name: '翻转卡 · 为什么用 while',
    x: 1080,
    y: 632,
    width: 320,
    height: 250,
    radius: 20,
    titleSize: 21,
    bodySize: 15,
    hint: '点击翻面',
    front: {
      title: '为什么用 while？',
      body: '游戏每一帧都要重复做同样的事，什么时候才停下来？点击翻面。',
      background: '#13203A',
      color: C.onDark,
      accent: C.yellow,
    },
    back: {
      title: '只要还在运行',
      body: 'while game_running 为 True 就一直循环；玩家退出、游戏结束后条件变成 False，循环停止。',
      background: '#1B2C4E',
      color: '#E4ECF9',
      accent: C.mint,
    },
    shadow: darkShadow,
  });

  const frameInfo = group(
    [
      shape('roundRect', {
        id: 'py-x20-info-bg',
        name: '帧时间知识卡底板',
        x: 0,
        y: 0,
        width: 404,
        height: 190,
        radius: 20,
        fill: { type: 'solid', color: '#13203A' },
        stroke: { color: '#2B4269', width: 2 },
      }),
      icon({
        id: 'py-x20-info-icon',
        name: '帧时间图标',
        x: 20,
        y: 20,
        width: 46,
        height: 46,
        icon: 'clock',
        color: C.sky,
        strokeWidth: 2.1,
      }),
      t({
        id: 'py-x20-info-title',
        name: '帧时间知识卡标题',
        x: 78,
        y: 24,
        width: 300,
        height: 36,
        text: '一帧只有约 16.6 毫秒',
        style: { fontSize: 20, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x20-info-body',
        name: '帧时间知识卡正文',
        x: 20,
        y: 82,
        width: 364,
        height: 94,
        text: '60 帧/秒时，每帧只有约 16.6 毫秒。程序要在这段时间里完成读取、判断和绘制，所以循环必须又快又稳。',
        style: { fontSize: 15.5, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'py-x20-info', name: '帧时间知识卡', x: 1420, y: 692, width: 404, height: 190 },
  );

  const loopHot = hotspot({
    id: 'py-x20-hot',
    name: '热点 · 循环里的条件判断',
    x: 1352,
    y: 260,
    width: 44,
    height: 44,
    label: '撞墙判断',
    tip: 'if hits_wall(): bounce() —— 每一帧都判断一次「撞墙了吗」，条件成立才反弹，条件判断就藏在循环里面。',
    color: C.yellow,
    labelColor: C.onDark,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });

  const nav = navPair('py-x20', 'py-x19', 'py-x21');
  const hint = extHint('py-x20', '拖动滑块改变帧率 → 看动态数字变化 → 读游戏循环代码 → 完成计算题 → 30 秒计时挑战');
  hint.style.color = C.onDarkMuted;
  const audioBtn = extAudioBtn('py-x20');
  const ft = footer('py-x20', 'Python 入门：条件与循环 · 第 20 页 / 共 30 页 · 生活现场 ② · 游戏里的循环：帧循环与条件判断', true);

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    fpsPanel,
    fpsSlider,
    ...miniCards,
    loopCode,
    loopQuiz,
    frameTimer,
    whileFlip,
    frameInfo,
    loopHot,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(p, 'pageEnter', [act.setVar('py_x20_fps', '60')]);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [lead, 'fadeIn', 120, 440],
    [fpsPanel, 'slideInLeft', 180, 600],
    [loopCode, 'slideInRight', 220, 600],
    [loopQuiz, 'zoomIn', 280, 600],
    [fpsSlider, 'riseIn', 250, 500],
    [miniCards[0], 'riseIn', 320, 500],
    [miniCards[1], 'riseIn', 360, 500],
    [miniCards[2], 'riseIn', 400, 500],
    [frameTimer, 'riseIn', 360, 500],
    [whileFlip, 'riseIn', 420, 500],
    [frameInfo, 'riseIn', 460, 500],
    [loopHot, 'fadeIn', 500, 420],
    [hd.num, 'fadeIn', 200, 420],
    [nav[0], 'fadeIn', 540, 420],
    [nav[1], 'fadeIn', 580, 420],
    [audioBtn, 'fadeIn', 620, 420],
  ]);
  extLoop(playIcon, 'breathe', 1100, 2600);
  extHoverLift(whileFlip);

  richNotes(p, {
    minutes: 2,
    script:
      '生活现场第二站：游戏里的循环。大家有没有想过，游戏里的角色为什么能一直动？其实游戏程序在后台不停地重复一个「游戏循环」：每一帧先读取输入，看看玩家按了什么键；再更新状态，算出角色移动到了哪里、有没有撞墙；然后判断 if hits_wall()，撞墙就反弹；最后 draw_frame() 把这一帧画出来。这个循环每秒要跑 60 次，也就是 60 帧/秒。请看左侧「游戏循环计数器」：现在帧率是 60，所以每秒循环 60 次，每分钟 60 × 60 = 3600 次，每小时 3600 × 60 = 216000 次。请拖动滑块，把帧率调到 30、90、120 看看数字怎么变：每秒次数变了，每分钟和每小时的次数都会跟着变。有同学问为什么用 while 循环——因为游戏不知道要跑多少帧，只要游戏还在运行条件就是 True，就一直循环；玩家退出后条件变成 False，循环就停下。右边选择题：每秒 60 帧，1 分钟循环多少次？60 × 60 = 3600 次。点计时器还可以做 30 秒速算挑战。',
    goal: '理解游戏帧循环「每帧一次」的工作方式，能用乘法计算一定时间内的循环次数，体会循环与条件判断的配合。',
    points: [
      '游戏循环每一帧依次做：读取输入 → 更新状态 → 条件判断（碰撞）→ 绘制画面。',
      '60 帧/秒表示每秒循环 60 次；每分钟 60 × 60 = 3600 次。',
      '游戏结束前 while 条件一直为 True，所以用 while 循环；条件变 False 就停止。',
      '循环里可以套条件判断：if hits_wall(): bounce()。',
    ],
    question: '如果把帧率从 60 帧/秒调到 30 帧/秒，每分钟的循环次数会变成多少？',
    answer: '30 × 60 = 1800 次/分钟，比 60 帧/秒时的 3600 次少了一半。',
    operation: '拖动滑块把帧率改为 30、90、120，观察三个动态数字；点击代码右上角热点查看碰撞判断说明；完成选择题；点 30 秒计时器可限时速算。',
    transition: '游戏每秒要判断 60 次，那班级里的成绩单呢？我们到第 21 页看看循环怎么帮我们统计数据。',
    board: '游戏帧循环 = while 循环里做 if 判断；60 帧/秒 → 每分钟 3600 次循环。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 21 页：班级成绩统计
function buildExtStatsPage(): Page {
  const p = page(
    'py-x21',
    '数据的循环 · 班级成绩统计',
    { type: 'gradient', color: '#F6F8FC', color2: '#EFF3FA', angle: 135 },
    { type: 'slideDown', duration: 300, easing: 'easeOutCubic' },
  );
  const hd = header('py-x21', { kicker: '第 21 页 · 生活现场 ③ · 数据统计', title: '数据里的循环：把 8 位同学的成绩算明白', num: '21 / 30' });

  const lead = t({
    id: 'py-x21-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '循环不只用来打印数字，还能处理一整张成绩表：求和、求平均、找最高分。先读表格，再读程序。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  const scoreTable = table({
    id: 'py-x21-table',
    name: '班级成绩表',
    x: 96,
    y: 248,
    width: 700,
    height: 360,
    columns: ['学号', '姓名', '成绩', '等级'],
    rows: [
      ['01', '林小满', '92', 'A'],
      ['02', '陈一鸣', '85', 'B'],
      ['03', '赵可心', '78', 'C'],
      ['04', '周子航', '64', 'C'],
      ['05', '吴思远', '58', 'D'],
      ['06', '郑晓彤', '95', 'A'],
      ['07', '王浩宇', '81', 'B'],
      ['08', '李雨桐', '73', 'C'],
    ],
    columnWeights: [0.8, 1.2, 1, 0.8],
    style: {
      headerBg: '#16233B',
      headerColor: C.yellow,
      rowBg: '#FFFFFF',
      altRowBg: '#F5F8FC',
      borderColor: C.line,
      borderWidth: 1,
      textColor: C.ink,
      fontSize: 17,
      headerFontSize: 17,
      paddingX: 14,
      rowHeight: 36,
      headerHeight: 44,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const scoreChart = chart({
    id: 'py-x21-chart',
    name: '成绩分布柱状图',
    x: 96,
    y: 628,
    width: 700,
    height: 260,
    chartType: 'bar',
    title: '成绩分布（人数）',
    categories: ['90 以上', '80~89', '70~79', '60~69', '60 以下'],
    series: [{ name: '人数', values: [2, 2, 2, 1, 1], color: C.mintDark }],
    options: {
      palette: [C.mintDark, C.yellowDeep, C.sky, C.coral, C.red],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 3,
      smooth: true,
      pointRadius: 4,
      valuePrefix: '',
      valueSuffix: ' 人',
      fontSize: 14,
      titleSize: 19,
      titleColor: C.ink,
      textColor: C.muted,
      axisColor: '#CBD5E1',
      gridColor: '#E7EEF6',
      barRadius: 8,
      donutInner: 0.58,
      background: '',
      radius: 18,
      padding: 16,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  const scoreCode = codeBlock({
    id: 'py-x21-code',
    name: '成绩求和与平均分代码块',
    x: 820,
    y: 248,
    width: 500,
    height: 360,
    language: 'python',
    filename: 'score_stats.py',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [3, 4],
    code: [
      'scores = [92, 85, 78, 64, 58, 95, 81, 73]',
      'total = 0',
      'for s in scores:',
      '    total = total + s',
      'average = total / len(scores)',
      "print('总分：', total)",
      "print('平均分：', average)",
    ].join('\n'),
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: '#A9C4E8',
      textColor: '#E4ECF9',
      lineNumberColor: '#4E6A91',
      accent: C.mint,
      fontSize: 16,
      lineHeight: 1.65,
      radius: 16,
      padding: 16,
    },
    shadow: cardShadow,
  });

  const totalFlip = flip({
    id: 'py-x21-flip',
    name: '翻转卡 · 为什么 total 要先设成 0',
    x: 820,
    y: 628,
    width: 500,
    height: 260,
    radius: 20,
    titleSize: 22,
    bodySize: 16,
    hint: '点击翻面看答案',
    front: {
      title: '为什么 total 要先设成 0？',
      body: '如果直接写 total = total + s，第一次循环会发生什么？点击翻面看答案。',
      background: C.card,
      color: C.ink,
      accent: C.mintDark,
    },
    back: {
      title: '先初始化再累加',
      body: '没有初值时 total 未定义，会报 NameError；先写 total = 0，再在循环里 total = total + s，就能把所有成绩累加起来。',
      background: '#16233B',
      color: C.onDark,
      accent: C.mint,
    },
    shadow: cardShadow,
  });

  const scoreQuiz = quiz({
    id: 'py-x21-quiz',
    name: '平均分预测选择题',
    x: 1344,
    y: 248,
    width: 480,
    height: 420,
    prefix: '数据预测 · 第 9 题',
    question: '这段程序输出的平均分是多少？',
    options: [
      { id: 'py-x21-quiz-opt-1', text: '78.25', correct: true },
      { id: 'py-x21-quiz-opt-2', text: '78', correct: false },
      { id: 'py-x21-quiz-opt-3', text: '626', correct: false },
      { id: 'py-x21-quiz-opt-4', text: '79', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_x21_quiz',
    explanation: '总分 = 92 + 85 + 78 + 64 + 58 + 95 + 81 + 73 = 626，平均分 = 626 / 8 = 78.25。',
    correctText: '正确！626 ÷ 8 = 78.25。',
    wrongText: '先求总分 626，再除以人数 8。',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.mintDark,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 24,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const checkBtn = softBtn({
    id: 'py-x21-check-btn',
    name: '核对统计结果按钮',
    label: '核对统计结果',
    x: 1344,
    y: 696,
    width: 260,
    height: 60,
    icon: 'check',
    tone: 'yellow',
    fontSize: 19,
  });
  const resultCard = t({
    id: 'py-x21-result',
    name: '统计结果核对卡（初始隐藏）',
    x: 1344,
    y: 772,
    width: 480,
    height: 112,
    text: '总分 626 · 平均 78.25 · 最高 95 · 最低 58\n及格 7 人（58 分那位未及格，需要加油）',
    visible: false,
    background: { type: 'solid', color: C.mintSoft },
    radius: 16,
    padding: 10,
    style: { fontSize: 17, fontWeight: 700, color: C.mintInk, lineHeight: 1.5, wrap: true },
  });

  const statHot = hotspot({
    id: 'py-x21-hot',
    name: '热点 · 列表与长度',
    x: 756,
    y: 268,
    width: 44,
    height: 44,
    label: '数据说明',
    tip: 'scores 列表里有 8 个数；len(scores) 返回列表长度 8，所以平均分 = 总分 ÷ 8。',
    color: C.mintDark,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 310,
  });

  const nav = navPair('py-x21', 'py-x20', 'py-x22');
  const hint = extHint('py-x21', '读成绩表 → 读循环求和代码 → 完成平均分预测 → 点「核对统计结果」查看全部数据');
  const audioBtn = extAudioBtn('py-x21');
  const ft = footer('py-x21', 'Python 入门：条件与循环 · 第 21 页 / 共 30 页 · 生活现场 ③ · 数据里的循环：班级成绩统计');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    scoreTable,
    statHot,
    scoreChart,
    scoreCode,
    totalFlip,
    scoreQuiz,
    checkBtn,
    resultCard,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(checkBtn, 'click', [act.toggle('py-x21-result', 'rise'), act.audio('py-audio-click', false)]);
  interact(checkBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  extClickPop(checkBtn);
  interact(p, 'pageEnter', [act.hide('py-x21-result', 'none')]);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [lead, 'fadeIn', 120, 440],
    [scoreTable, 'slideInLeft', 180, 600],
    [statHot, 'fadeIn', 280, 440],
    [scoreChart, 'zoomIn', 320, 620],
    [scoreCode, 'slideInRight', 240, 600],
    [totalFlip, 'riseIn', 340, 500],
    [scoreQuiz, 'zoomIn', 380, 600],
    [checkBtn, 'zoomIn', 440, 480],
    [hd.num, 'fadeIn', 200, 420],
    [nav[0], 'fadeIn', 500, 420],
    [nav[1], 'fadeIn', 540, 420],
    [audioBtn, 'fadeIn', 580, 420],
  ]);
  extHoverLift(totalFlip);

  richNotes(p, {
    minutes: 2,
    script:
      '生活现场第三站：数据里的循环。左边是一张 8 位同学的成绩表，我们先看看分布：90 分以上有林小满 92 分、郑晓彤 95 分两位；80 到 89 有陈一鸣 85、王浩宇 81；70 到 79 有赵可心 78、李雨桐 73；60 到 69 是周子航 64；60 分以下只有吴思远 58 分。现在想让程序帮我们算总分和平均分，请看中间的代码：第 1 行把 8 个成绩放进列表 scores；第 2 行 total 设为 0；第 3 行 for s in scores 会把列表里的每个成绩依次取出来赋给 s；第 4 行 total = total + s 把它们一个一个加起来；第 5 行用 total 除以 len(scores)，len(scores) 就是成绩的个数 8，得到平均分。算一算：92 + 85 + 78 + 64 + 58 + 95 + 81 + 73 = 626，626 ÷ 8 = 78.25。右侧选择题选 78.25。为什么 total 要先设成 0？翻开翻转卡看看。最后点「核对统计结果」，可以一次看到总分、平均分、最高分、最低分和及格人数。',
    goal: '理解 for 循环遍历列表并累加的过程，能读懂求总分、平均分的程序并预测输出，体会循环处理数据的价值。',
    points: [
      'for s in scores 会把列表中的每个成绩依次取出，赋给变量 s。',
      '累加模式：先设 total = 0，再在循环里写 total = total + s。',
      'len(scores) 是列表长度 8；平均分 = 总分 ÷ 人数 = 626 ÷ 8 = 78.25。',
      '累加变量必须先给初值 0，否则会报 NameError。',
    ],
    question: '如果想把及格线（60 分）以下的人数数出来，程序应该怎么改？',
    answer: '在循环里加一个计数变量 fail = 0，再用 if s < 60: fail = fail + 1，循环结束后打印 fail，结果是 1 人（58 分）。',
    operation: '读左侧成绩表和柱状图；读中间程序并完成右侧平均分预测题；点击代码旁热点查看 len(scores) 说明；翻开翻转卡；点「核对统计结果」查看全部统计。',
    transition: '循环能统计成绩，还能解决数学题吗？我们到第 22 页，看看怎么用条件和循环找出素数、判断闰年。',
    board: '数据里的循环：列表 scores → for s in scores 累加 → total / len(scores)；总分 626，平均分 78.25。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 22 页：数学里的条件与循环
function buildExtMathPage(): Page {
  const p = page(
    'py-x22',
    '数学里的循环 · 素数与闰年',
    { type: 'gradient', color: '#F7F5FC', color2: '#EEF0FA', angle: 140 },
    { type: 'circle', duration: 360, easing: 'easeOutCubic' },
  );
  const hd = header('py-x22', { kicker: '第 22 页 · 跨学科 · 数学与编程', title: '数学里的条件与循环：找素数、判闰年', num: '22 / 30' });

  const lead = t({
    id: 'py-x22-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '数学题也能交给程序：条件是筛子，循环是重复检验。看看一个数是不是素数、某一年是不是闰年，程序怎么写。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  const primeCode = codeBlock({
    id: 'py-x22-code',
    name: '素数判断程序代码块',
    x: 96,
    y: 248,
    width: 600,
    height: 340,
    language: 'python',
    filename: 'is_prime.py',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [4, 5],
    code: [
      'n = 29',
      'is_prime = True',
      'for i in range(2, n):',
      '    if n % i == 0:',
      '        is_prime = False',
      '        break',
      'print(is_prime)',
    ].join('\n'),
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: '#A9C4E8',
      textColor: '#E4ECF9',
      lineNumberColor: '#4E6A91',
      accent: C.sky,
      fontSize: 19,
      lineHeight: 1.55,
      radius: 16,
      padding: 16,
    },
    shadow: cardShadow,
  });

  const breakHot = hotspot({
    id: 'py-x22-hot',
    name: '热点 · break 提前结束',
    x: 652,
    y: 268,
    width: 44,
    height: 44,
    label: 'break',
    tip: 'break 会立刻结束整个 for 循环：一旦发现 n % i == 0，就能确定 n 不是素数，不必再试后面的 i。',
    color: C.sky,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 310,
  });

  const breakFlip = flip({
    id: 'py-x22-flip-1',
    name: '翻转卡 · 为什么可以 break',
    x: 96,
    y: 610,
    width: 290,
    height: 270,
    radius: 20,
    titleSize: 20,
    bodySize: 15,
    hint: '点击翻面',
    front: {
      title: '为什么找到因数就可以 break？',
      body: '如果 29 能被某个 i 整除，还需要继续试下去吗？',
      background: C.card,
      color: C.ink,
      accent: C.yellowDeep,
    },
    back: {
      title: '找到一个就够了',
      body: '只要找到一个能整除 n 的数（1 和 n 自己除外），n 就不是素数，可以立刻 break 结束循环。',
      background: '#16233B',
      color: C.onDark,
      accent: C.yellow,
    },
    shadow: cardShadow,
  });
  const leapFlip = flip({
    id: 'py-x22-flip-2',
    name: '翻转卡 · 1900 年是闰年吗',
    x: 406,
    y: 610,
    width: 290,
    height: 270,
    radius: 20,
    titleSize: 20,
    bodySize: 15,
    hint: '点击翻面',
    front: {
      title: '1900 年是闰年吗？',
      body: '闰年规则：能被 4 整除且不能被 100 整除，或者能被 400 整除。点击翻面看答案。',
      background: C.card,
      color: C.ink,
      accent: C.sky,
    },
    back: {
      title: '1900 年是平年',
      body: '1900 % 4 == 0，但 1900 % 100 == 0 且 1900 % 400 != 0，所以是平年；2000 年能被 400 整除，是闰年。',
      background: '#16233B',
      color: C.onDark,
      accent: C.sky,
    },
    shadow: cardShadow,
  });

  const mathMatch = matching({
    id: 'py-x22-match',
    name: '数学概念与程序写法连线配对',
    x: 720,
    y: 248,
    width: 520,
    height: 380,
    prompt: '连线配对：把数学概念和程序写法连起来',
    leftTitle: '数学概念',
    rightTitle: '程序写法',
    pairs: [
      { id: 'py-x22-pair-1', left: '素数', right: '只能被 1 和自身整除的数' },
      { id: 'py-x22-pair-2', left: '循环试除', right: 'for i in range(2, n) 逐个检验' },
      { id: 'py-x22-pair-3', left: '整除判断', right: 'n % i == 0 余数为 0' },
      { id: 'py-x22-pair-4', left: '提前结束', right: 'break 立刻跳出循环' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'py_x22_match',
    explanation: '素数只有 1 和自身两个因数，所以从 2 试到 n - 1；n % i == 0 表示 i 能整除 n，发现因数就 break。',
    correctText: '配对全对！概念和写法对上了。',
    wrongText: '还有配对不对，先看概念的关键词。',
    style: {
      promptColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      activeColor: '#EEF4FF',
      correctColor: C.mintDark,
      wrongColor: C.red,
      accent: C.sky,
      fontSize: 16,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const modFill = fillBlank({
    id: 'py-x22-fill',
    name: '补全整除余数填空',
    x: 720,
    y: 648,
    width: 520,
    height: 240,
    prefix: '补全判断',
    question: '一个数能被 4 整除：year % 4 的结果应等于 ____。',
    blanks: [{ id: 'py-x22-fill-1', label: '第 1 空 · 余数', placeholder: '填一个数字', answers: ['0'], width: 120 }],
    explanation: 'year % 4 == 0 表示能被 4 整除；再结合 100 和 400 的条件判断闰年。',
    correctText: '对！余数为 0 表示整除。',
    wrongText: '再想想：整除时余数是多少？',
    variableName: 'py_x22_fill',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      inputBg: '#F8FAFC',
      inputBorder: '#CBD5E1',
      focusColor: C.sky,
      accent: C.sky,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 17,
      questionSize: 18,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const primeQuiz = quiz({
    id: 'py-x22-quiz',
    name: '素数判断选择题',
    x: 1264,
    y: 248,
    width: 560,
    height: 420,
    prefix: '数学判断 · 第 10 题',
    question: '下面哪个数是素数？',
    options: [
      { id: 'py-x22-quiz-opt-1', text: '21', correct: false },
      { id: 'py-x22-quiz-opt-2', text: '29', correct: true },
      { id: 'py-x22-quiz-opt-3', text: '27', correct: false },
      { id: 'py-x22-quiz-opt-4', text: '33', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_x22_quiz',
    explanation: '29 只能被 1 和 29 整除；21 = 3 × 7，27 = 3 × 9，33 = 3 × 11，都能被 3 整除，是合数。',
    correctText: '正确！29 是素数。',
    wrongText: '逐个试除：21、27、33 都能被 3 整除。',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.sky,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 24,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const primeStep = stepper({
    id: 'py-x22-step',
    name: '素数判断四步流程',
    x: 1264,
    y: 688,
    width: 560,
    height: 200,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'py_x22_step',
    steps: [
      { id: 'py-x22-step-1', title: '取数 n', desc: '比如 n = 29', icon: 'target' },
      { id: 'py-x22-step-2', title: '试除', desc: 'i 从 2 到 n-1', icon: 'refresh' },
      { id: 'py-x22-step-3', title: '判整除', desc: 'n % i == 0 ?', icon: 'search' },
      { id: 'py-x22-step-4', title: '出结果', desc: '有因数则 break', icon: 'check' },
    ],
    style: {
      accent: C.sky,
      doneColor: C.mintDark,
      lineColor: '#C7D2E1',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: '#F5F8FC',
      borderColor: C.line,
      titleSize: 16,
      descSize: 12,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const nav = navPair('py-x22', 'py-x21', 'py-x23');
  const hint = extHint('py-x22', '读素数程序 → 翻卡看 break 与闰年规则 → 连线配对 → 补全余数 → 完成素数选择题');
  const audioBtn = extAudioBtn('py-x22');
  const ft = footer('py-x22', 'Python 入门：条件与循环 · 第 22 页 / 共 30 页 · 生活现场 ④ · 数学里的条件与循环：素数、闰年');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    primeCode,
    breakHot,
    breakFlip,
    leapFlip,
    mathMatch,
    modFill,
    primeQuiz,
    primeStep,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [lead, 'fadeIn', 120, 440],
    [primeCode, 'slideInLeft', 180, 600],
    [breakHot, 'fadeIn', 260, 440],
    [mathMatch, 'riseIn', 240, 540],
    [modFill, 'riseIn', 300, 500],
    [primeQuiz, 'zoomIn', 300, 600],
    [primeStep, 'slideInRight', 360, 600],
    [breakFlip, 'riseIn', 400, 500],
    [leapFlip, 'riseIn', 440, 500],
    [hd.num, 'fadeIn', 200, 420],
    [nav[0], 'fadeIn', 480, 420],
    [nav[1], 'fadeIn', 520, 420],
    [audioBtn, 'fadeIn', 560, 420],
  ]);
  extHoverLift(breakFlip);
  extHoverLift(leapFlip);

  richNotes(p, {
    minutes: 2,
    script:
      '生活现场第四站，我们把编程和数学连起来。先看左边判断素数的程序：n = 29，先假设 is_prime = True；然后用 for i in range(2, n) 从 2 一直试到 28。循环里判断 if n % i == 0：% 是求余数，如果 29 除以某个 i 余数是 0，说明 i 能整除 29，那 29 就不是素数，于是把 is_prime 改成 False，并用 break 立刻结束循环——既然已经找到一个因数，就不用再试后面啦。29 不能被 2、3、4、5 整除，所以循环跑完 is_prime 还是 True，最后打印 True，说明 29 是素数。右边选择题：21、29、27、33 哪个是素数？21 = 3 × 7，27 = 3 × 9，33 = 3 × 11 都能被 3 整除，只有 29 是素数，选 29。再看闰年：规则是能被 4 整除且不能被 100 整除，或者能被 400 整除；1900 能被 100 整除但不能被 400 整除，所以是平年。请完成中间的连线配对，把「素数、循环试除、整除判断、提前结束」和对应写法连起来；在填空题里填上余数 0；再点步骤条走一遍判断流程。',
    goal: '能把数学中的素数、闰年判断转化为条件与循环程序，理解 % 求余与 break 提前结束的作用。',
    points: [
      '素数只能被 1 和自身整除：用 for i in range(2, n) 逐个试除。',
      'n % i == 0 表示余数为 0，也就是 i 能整除 n。',
      '发现一个因数就能确定不是素数，可用 break 立刻结束循环。',
      '闰年：能被 4 整除且不能被 100 整除，或能被 400 整除；1900 年是平年。',
    ],
    question: '为什么判断素数时，循环只要试到 n - 1，甚至可以更早停？',
    answer: '因为如果 n 有大于 1 的因数，一定有一个不超过 n 的一半（更严格说是不超过 √n）；从 2 试到 √n 就够了，找不到因数就说明是素数。',
    operation: '点击素数程序旁的热点查看 break 说明；翻开两张翻转卡；完成连线配对与余数填空；在选择题中选出素数；点步骤条查看判断流程。',
    transition: '数学里的循环也能这么清晰！接下来我们学最后一招：动手前先把任务拆开，写成伪代码。',
    board: '素数：for i in range(2, n) + if n % i == 0 → is_prime = False → break；闰年：% 4 == 0 且 % 100 != 0 或 % 400 == 0。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 23 页：程序员的拆解术
function buildExtDecomposePage(): Page {
  const p = page(
    'py-x23',
    '程序员的拆解术 · 流程与伪代码',
    { type: 'gradient', color: '#F7F8FC', color2: '#EDF4F0', angle: 140 },
    { type: 'flip', duration: 360, easing: 'easeOutCubic' },
  );
  const hd = header('py-x23', { kicker: '第 23 页 · 生活现场 ④ · 问题拆解', title: '拆解术：把一件小事写成程序', num: '23 / 30' });

  const lead = t({
    id: 'py-x23-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '写程序前先拆解：这件事要重复吗？要判断吗？按什么顺序执行？把大任务拆成顺序、分支、循环三块，再写成伪代码。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  const breakTabs = tabs({
    id: 'py-x23-tabs',
    name: '拆解三问标签页',
    x: 96,
    y: 248,
    width: 600,
    height: 360,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'py-x23-tab-1',
        label: '① 顺序执行',
        title: '先做什么，后做什么？',
        body: '把任务按先后顺序排成步骤：比如「先初始化次数 → 再进入循环 → 最后输出结果」。顺序清楚，代码才不会乱。',
        icon: 'list',
      },
      {
        id: 'py-x23-tab-2',
        label: '② 条件分支',
        title: '什么情况要分别处理？',
        body: '找出「如果……就……否则……」：比如「如果正在开会，就推迟提醒；否则弹出提醒」。这就是 if / else。',
        icon: 'layers',
      },
      {
        id: 'py-x23-tab-3',
        label: '③ 循环重复',
        title: '哪件事要重复做？',
        body: '找出「一直做到满足条件为止」：比如「最多提醒 3 次，每提醒一次 count 加 1」，这就是 while 循环。',
        icon: 'refresh',
      },
    ],
    style: {
      accent: C.mintDark,
      cardBg: C.card,
      cardBorder: C.line,
      tabBg: '#EFF4F1',
      activeTabColor: C.mintInk,
      tabColor: C.muted,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 20,
      fontSize: 17,
      titleSize: 22,
      tabSize: 17,
    },
    shadow: cardShadow,
  });

  const pseudoFlip = flip({
    id: 'py-x23-flip-1',
    name: '翻转卡 · 伪代码是什么',
    x: 96,
    y: 628,
    width: 290,
    height: 260,
    radius: 20,
    titleSize: 20,
    bodySize: 15,
    hint: '点击翻面',
    front: {
      title: '伪代码是什么？',
      body: '把思路写成接近代码的中文步骤，不纠结语法。点击翻面看它的好处。',
      background: C.card,
      color: C.ink,
      accent: C.mintDark,
    },
    back: {
      title: '先想清楚再写代码',
      body: '伪代码用 if / while 这样的关键词加上中文描述，把步骤写清楚；确认逻辑没错，再翻译成 Python。',
      background: '#16233B',
      color: C.onDark,
      accent: C.mint,
    },
    shadow: cardShadow,
  });
  const noteFlip = flip({
    id: 'py-x23-flip-2',
    name: '翻转卡 · 先写注释的好处',
    x: 406,
    y: 628,
    width: 290,
    height: 260,
    radius: 20,
    titleSize: 20,
    bodySize: 15,
    hint: '点击翻面',
    front: {
      title: '先写注释的好处',
      body: '为什么很多程序员会先写一行注释，再开始写代码？',
      background: C.card,
      color: C.ink,
      accent: C.yellowDeep,
    },
    back: {
      title: '注释是给自己看的计划',
      body: '先写 # 今天要做什么，再一步步补代码；卡住时回头看注释，就知道下一步该写什么。',
      background: '#16233B',
      color: C.onDark,
      accent: C.yellow,
    },
    shadow: cardShadow,
  });

  const pseudoSort = sortable({
    id: 'py-x23-sort',
    name: '久坐提醒器伪代码排序',
    x: 720,
    y: 248,
    width: 520,
    height: 500,
    prompt: '把「久坐提醒器」的 7 行伪代码排成正确顺序',
    items: [
      { id: 'py-x23-sort-1', text: 'count = 0  # 已提醒次数' },
      { id: 'py-x23-sort-2', text: 'while count < 3:  # 最多提醒 3 次' },
      { id: 'py-x23-sort-3', text: '    if 正在开会:  # 条件判断' },
      { id: 'py-x23-sort-4', text: '        推迟提醒  # 会议优先' },
      { id: 'py-x23-sort-5', text: '    else:  # 否则直接提醒' },
      { id: 'py-x23-sort-6', text: '        弹出久坐提醒' },
      { id: 'py-x23-sort-7', text: '        count = count + 1  # 次数 +1' },
    ],
    correctOrder: ['py-x23-sort-1', 'py-x23-sort-2', 'py-x23-sort-3', 'py-x23-sort-4', 'py-x23-sort-5', 'py-x23-sort-6', 'py-x23-sort-7'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'py_x23_sort',
    explanation: '先设 count = 0；while count < 3 控制最多提醒 3 次；循环里判断是否在开会：是就推迟，否则弹出提醒并让 count 加 1。',
    correctText: '排序正确！伪代码步骤清晰。',
    wrongText: '再想想：初始化在最前，while 之后才是循环体里的判断。',
    style: {
      promptColor: C.ink,
      itemBg: C.card,
      itemBorder: '#C7D2E1',
      itemTextColor: '#1E293B',
      activeBg: C.mintSoft,
      activeBorder: C.mintDark,
      correctColor: C.mintDark,
      wrongColor: C.red,
      accent: C.mintDark,
      fontSize: 16,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const doneBtn = softBtn({
    id: 'py-x23-done',
    name: '伪代码已确认按钮',
    label: '伪代码已确认',
    x: 720,
    y: 768,
    width: 260,
    height: 60,
    icon: 'check',
    tone: 'yellow',
    fontSize: 19,
  });
  const doneTip = t({
    id: 'py-x23-done-tip',
    name: '确认后说明',
    x: 1000,
    y: 768,
    width: 240,
    height: 60,
    text: '确认后撒星光，\n再完成右侧选择题',
    style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: true },
  });
  const spark = effect({
    id: 'py-x23-effect',
    name: '伪代码确认星光特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.yellow, C.mint, C.sky, '#FFFFFF'],
    count: 60,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const decomQuiz = quiz({
    id: 'py-x23-quiz',
    name: '循环与分支识别选择题',
    x: 1264,
    y: 248,
    width: 560,
    height: 420,
    prefix: '拆解判断 · 第 11 题',
    question: '这段伪代码里，哪一行体现了「循环」？',
    options: [
      { id: 'py-x23-quiz-opt-1', text: 'count = 0', correct: false },
      { id: 'py-x23-quiz-opt-2', text: 'while count < 3:', correct: true },
      { id: 'py-x23-quiz-opt-3', text: 'if 正在开会:', correct: false },
      { id: 'py-x23-quiz-opt-4', text: 'count = count + 1', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_x23_quiz',
    explanation: 'while count < 3 让提醒动作重复执行，直到 count 达到 3；if 是条件分支，count = count + 1 是循环变量更新。',
    correctText: '正确！while 负责重复执行。',
    wrongText: '找一找哪个关键词表示「重复执行」。',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.mintDark,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 23,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const decomStep = stepper({
    id: 'py-x23-step',
    name: '程序拆解四步流程',
    x: 1264,
    y: 688,
    width: 560,
    height: 200,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'py_x23_step',
    steps: [
      { id: 'py-x23-step-1', title: '读题', desc: '弄清要做什么', icon: 'search' },
      { id: 'py-x23-step-2', title: '拆三块', desc: '顺序 / 分支 / 循环', icon: 'layers' },
      { id: 'py-x23-step-3', title: '写伪代码', desc: '中文步骤排好', icon: 'edit' },
      { id: 'py-x23-step-4', title: '翻译代码', desc: '写成 Python', icon: 'play' },
    ],
    style: {
      accent: C.mintDark,
      doneColor: C.mintDark,
      lineColor: '#C7D2E1',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: '#F5F8FC',
      borderColor: C.line,
      titleSize: 16,
      descSize: 12,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const decomHot = hotspot({
    id: 'py-x23-hot',
    name: '热点 · 拆解口诀',
    x: 1212,
    y: 430,
    width: 44,
    height: 44,
    label: '拆解口诀',
    tip: '拆解口诀：先问「要做几次」→ 用循环；再问「要看情况吗」→ 用条件；最后把每一步按顺序写下来。',
    color: C.mintDark,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navPair('py-x23', 'py-x22', 'py-x24');
  const hint = extHint('py-x23', '切换三个拆解标签 → 拖拽 7 行伪代码排序 → 点「伪代码已确认」撒星光 → 完成选择题');
  const audioBtn = extAudioBtn('py-x23');
  const ft = footer('py-x23', 'Python 入门：条件与循环 · 第 23 页 / 共 30 页 · 生活现场 ④ · 程序员的拆解术：拆成顺序、分支与循环');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    breakTabs,
    pseudoFlip,
    noteFlip,
    pseudoSort,
    doneBtn,
    doneTip,
    decomQuiz,
    decomStep,
    decomHot,
    spark,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(doneBtn, 'click', [
    act.hide('py-x23-effect', 'none'),
    act.show('py-x23-effect', 'none'),
    act.audio('py-audio-success', false),
  ]);
  interact(doneBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  extClickPop(doneBtn);
  interact(p, 'pageEnter', [act.hide('py-x23-effect', 'none')]);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [lead, 'fadeIn', 120, 440],
    [breakTabs, 'slideInLeft', 180, 600],
    [pseudoSort, 'zoomIn', 240, 620],
    [decomQuiz, 'slideInRight', 240, 600],
    [pseudoFlip, 'riseIn', 320, 500],
    [noteFlip, 'riseIn', 360, 500],
    [doneBtn, 'zoomIn', 400, 480],
    [doneTip, 'fadeIn', 440, 440],
    [decomStep, 'riseIn', 420, 540],
    [decomHot, 'fadeIn', 460, 420],
    [hd.num, 'fadeIn', 200, 420],
    [nav[0], 'fadeIn', 500, 420],
    [nav[1], 'fadeIn', 540, 420],
    [audioBtn, 'fadeIn', 580, 420],
  ]);
  extHoverLift(pseudoFlip);
  extHoverLift(noteFlip);

  richNotes(p, {
    minutes: 2,
    script:
      '生活现场的最后一站，我们来学「拆解术」。很多同学写程序不知道从哪下手，其实只要先问自己三个问题：第一，这件事按什么顺序做？第二，有没有「如果……就……否则……」的情况？第三，有没有哪件事要重复做？比如我们要做一个「久坐提醒器」：最多提醒 3 次，如果你正在开会就推迟提醒，否则就弹出久坐提醒。请看中间的 7 行伪代码，它们被打乱了，请拖拽排好顺序：第 1 行先把 count 设为 0，表示已提醒次数；第 2 行 while count < 3 表示最多提醒 3 次；循环里面第 3 行判断 if 正在开会，如果是在开会，就执行第 4 行推迟提醒；否则执行 else 下面的「弹出久坐提醒」，然后让 count 加 1。请大家先把顺序排对，再点「伪代码已确认」撒星光。左边三个标签页分别讲了顺序、分支、循环怎么拆；两张翻转卡告诉你伪代码和注释的好处。最后看右侧选择题：哪一行体现了循环？答案是 while count < 3:。',
    goal: '学会用「顺序、分支、循环」三块拆解生活任务，能读懂并排列伪代码步骤，理解伪代码与注释的作用。',
    points: [
      '拆解三问：先做什么后做什么（顺序）、看情况决定（分支）、重复做（循环）。',
      '伪代码用 if / while 等关键词加中文描述，先理清逻辑再写 Python。',
      '久坐提醒器：count = 0 → while count < 3 → if 正在开会 → 否则弹出提醒并 count + 1。',
      '先写注释就像先列计划，能帮助我们把思路理清楚。',
    ],
    question: '如果想把「最多提醒 3 次」改成「最多提醒 5 次」，伪代码里哪一行要改？怎么改？',
    answer: '把 while count < 3: 改成 while count < 5: 即可；循环会一直执行到 count 变成 5。',
    operation: '切换三个拆解标签页阅读；在中间拖拽 7 行伪代码排出正确顺序并检查；点「伪代码已确认」撒星光；完成右侧选择题；点步骤条查看拆解流程。',
    transition: '第 06 章「生活中的程序」四个现场全部走完！接下来进入第 07 章「终极挑战与复盘」，把这一课的全部本领拿出来检验。',
    board: '拆解三问：顺序 / 分支 / 循环；伪代码 = 关键词 + 中文步骤；确认逻辑后再翻译成 Python。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 24 页：第 07 章 终极挑战与复盘（章节页）
function buildExtCh7Page(): Page {
  const p = page(
    'py-x24',
    '第 07 章 · 终极挑战与复盘',
    { type: 'gradient', color: '#101226', color2: '#211E45', angle: 140 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );
  const hd = header('py-x24', { kicker: '第 07 章 · 终极挑战与复盘', title: '终极挑战与复盘：把代码实力带到终点', num: '24 / 30', dark: true });

  const glowA = shape('ellipse', {
    id: 'py-x24-glow-a',
    name: '右上珊瑚光晕',
    x: 1280,
    y: 360,
    width: 520,
    height: 520,
    fill: { type: 'solid', color: C.coral, opacity: 0.07 },
  });
  const glowB = shape('ellipse', {
    id: 'py-x24-glow-b',
    name: '左下黄色光晕',
    x: 40,
    y: 520,
    width: 460,
    height: 460,
    fill: { type: 'solid', color: C.yellow, opacity: 0.05 },
  });

  const bigNum = t({
    id: 'py-x24-big',
    name: '章节大号数字 07',
    x: 96,
    y: 226,
    width: 400,
    height: 200,
    text: '07',
    style: { fontSize: 176, fontWeight: 800, color: '#2D2A5C', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
  });
  const bigCap = t({
    id: 'py-x24-bigcap',
    name: '章节英文标注',
    x: 96,
    y: 430,
    width: 400,
    height: 30,
    text: 'C H A P T E R  0 7',
    style: { fontSize: 17, fontWeight: 700, color: C.coral, align: 'center', valign: 'middle', letterSpacing: 4, wrap: false, lineHeight: 1.3 },
  });

  const finalFlip = flip({
    id: 'py-x24-flip',
    name: '翻转卡 · 终极三问',
    x: 96,
    y: 486,
    width: 400,
    height: 310,
    radius: 22,
    titleSize: 23,
    bodySize: 16,
    hint: '点击翻面',
    front: {
      title: '终极三问',
      body: '① 循环重复什么？② 条件判断什么？③ 先做什么、后做什么？点击翻面看提示。',
      background: '#161634',
      color: C.onDark,
      accent: C.coral,
    },
    back: {
      title: '先想三问再动手',
      body: '把这三问答清楚，再写代码就不容易乱；写完别忘用测试数据验证结果。',
      background: '#24224E',
      color: '#E4ECF9',
      accent: C.yellow,
    },
    shadow: darkShadow,
  });

  const stageSpecs = [
    { key: '1', title: '终极 BOSS 战 · 限时综合闯关', desc: '120 秒挑战 4 道综合题：循环、条件、排序、连线', icon: 'target', color: C.coral, target: 'py-x25', label: '去打 BOSS 战' },
    { key: '2', title: '易错门诊 · 错题复盘', desc: '四张易错处方 + 连线配对 + 复习选择题', icon: 'shield', color: C.yellow, target: 'py-x26', label: '去门诊复盘' },
    { key: '3', title: '算法初体验 · 折半查找猜数', desc: '拖动滑块看最多猜几次，读懂二分查找代码', icon: 'search', color: C.sky, target: 'py-x27', label: '去学算法' },
    { key: '4', title: '我的程序计划 · 学习打卡提醒器', desc: '读需求、排步骤、做测试，设计自己的小工具', icon: 'edit', color: C.mint, target: 'py-x28', label: '去写计划' },
    { key: '5', title: '学习成果盘点 · 点亮技能徽章', desc: '点亮三项技能，解锁通关彩带，完成综合判断', icon: 'trophy', color: C.yellow, target: 'py-x29', label: '去点亮徽章' },
  ];
  const stageRows: GroupNode[] = stageSpecs.map((spec, index) =>
    group(
      [
        shape('roundRect', {
          id: `py-x24-row-${spec.key}-bg`,
          name: `关卡行 ${spec.key} 底板`,
          x: 0,
          y: 0,
          width: 1264,
          height: 110,
          radius: 20,
          fill: { type: 'solid', color: '#161634' },
          stroke: { color: '#34326A', width: 2 },
          shadow: darkShadow,
        }),
        icon({
          id: `py-x24-row-${spec.key}-icon`,
          name: `关卡行 ${spec.key} 图标`,
          x: 24,
          y: 23,
          width: 64,
          height: 64,
          icon: spec.icon,
          color: spec.color,
          strokeWidth: 2.2,
          background: { type: 'solid', color: '#24224E' },
          radius: 18,
        }),
        t({
          id: `py-x24-row-${spec.key}-no`,
          name: `关卡行 ${spec.key} 序号`,
          x: 104,
          y: 14,
          width: 60,
          height: 26,
          text: `0${spec.key}`,
          style: { fontSize: 16, fontWeight: 800, color: spec.color, valign: 'middle', wrap: false, letterSpacing: 1, lineHeight: 1.3 },
        }),
        t({
          id: `py-x24-row-${spec.key}-title`,
          name: `关卡行 ${spec.key} 标题`,
          x: 104,
          y: 38,
          width: 860,
          height: 36,
          text: spec.title,
          style: { fontSize: 23, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `py-x24-row-${spec.key}-desc`,
          name: `关卡行 ${spec.key} 说明`,
          x: 104,
          y: 76,
          width: 880,
          height: 26,
          text: spec.desc,
          style: { fontSize: 15, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        btn({
          id: `py-x24-go-${spec.key}`,
          name: `前往第 ${spec.key} 关按钮`,
          x: 1010,
          y: 27,
          width: 226,
          height: 56,
          label: spec.label,
          icon: 'arrowRight',
          iconPosition: 'right',
          hoverEffect: 'lift',
          style: {
            background: '#24224E',
            hoverBackground: '#34326A',
            textColor: C.onDark,
            fontSize: 18,
            fontWeight: 700,
            radius: 28,
            borderColor: spec.color,
            borderWidth: 2,
            paddingX: 16,
          },
        }),
      ],
      {
        id: `py-x24-row-${spec.key}`,
        name: `终极关卡行 ${spec.key}`,
        x: 540,
        y: 236 + index * 126,
        width: 1264,
        height: 110,
      },
    ),
  );
  const stageButtons = stageRows.map((row) => row.children.find((child) => child.type === 'button') as ButtonNode);

  const startBtn = softBtn({
    id: 'py-x24-start',
    name: '进入终极 BOSS 战按钮',
    label: '进入终极 BOSS 战',
    x: 96,
    y: 812,
    width: 400,
    height: 64,
    icon: 'trophy',
    tone: 'yellow',
    fontSize: 22,
    radius: 32,
  });

  const nav = navPair('py-x24', 'py-x23', 'py-x25');
  const hint = extHint('py-x24', '点每行右侧按钮直达对应关卡 · 点「进入终极 BOSS 战」从第 1 项开始 · 按 R 重置本页');
  const audioBtn = extAudioBtn('py-x24');
  const ft = footer('py-x24', 'Python 入门：条件与循环 · 第 24 页 / 共 30 页 · 第 07 章 终极挑战与复盘 · 5 个终极任务', true);

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    glowA,
    glowB,
    bigNum,
    bigCap,
    finalFlip,
    ...stageRows,
    startBtn,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  stageButtons.forEach((button, index) => {
    interact(button, 'click', [act.goto(stageSpecs[index].target)]);
    interact(button, 'doubleClick', [act.audio('py-audio-click', false)]);
    addPressFeedback(button);
  });
  interact(startBtn, 'click', [act.goto('py-x25')]);
  interact(startBtn, 'doubleClick', [act.audio('py-audio-click', false)]);
  addPressFeedback(startBtn);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [bigNum, 'zoomIn', 120, 620],
    [bigCap, 'fadeIn', 180, 420],
    [finalFlip, 'riseIn', 220, 540],
    [stageRows[0], 'slideInRight', 220, 560],
    [stageRows[1], 'slideInRight', 260, 560],
    [stageRows[2], 'slideInRight', 300, 560],
    [stageRows[3], 'slideInRight', 340, 560],
    [stageRows[4], 'slideInRight', 380, 560],
    [startBtn, 'zoomIn', 460, 500],
    [hd.num, 'fadeIn', 200, 420],
    [nav[0], 'fadeIn', 520, 420],
    [nav[1], 'fadeIn', 550, 420],
    [audioBtn, 'fadeIn', 580, 420],
  ]);
  extLoop(glowA, 'breathe', 1100, 2600);
  extLoop(glowB, 'pulseLoop', 1400, 3000);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到第 07 章「终极挑战与复盘」，这是本课的最后一章，一共 6 页：先是本章导览，然后是 5 个终极任务。请看右侧的关卡列表：第一关「终极 BOSS 战」，限时 120 秒挑战 4 道综合题，检验循环、条件、排序和概念连线；第二关「易错门诊」，用四张处方治好最容易犯的糊涂，再做连线和复习题；第三关「算法初体验」，用折半查找猜数，看看为什么 1 到 100 最多猜 7 次；第四关「我的程序计划」，亲手设计一个学习打卡提醒器；第五关「学习成果盘点」，点亮三项技能徽章，解锁通关彩带。你可以点每一行右边的按钮直接进入对应关卡，也可以点「进入终极 BOSS 战」从第一项开始一路挑战。开始前请先回答翻转卡上的「终极三问」：循环重复什么？条件判断什么？先做什么、后做什么？想清楚这三问，后面的挑战会顺利很多。',
    goal: '了解第 07 章 5 个终极任务与收尾安排，用「循环、条件、顺序」三问做好挑战准备。',
    points: [
      '第 07 章 6 页：本章导览 + 终极 BOSS 战、易错门诊、算法初体验、程序计划、成果盘点。',
      '终极三问：循环重复什么？条件判断什么？先做什么、后做什么？',
      '每一行右侧的按钮都可直达对应关卡，也可以点「进入终极 BOSS 战」从第 1 项开始。',
      '完成所有任务后，再到第 30 页课堂小结与分层作业收尾。',
    ],
    question: '面对一道综合题，你会先用「终极三问」中的哪一问来拆解它？',
    answer: '开放回答。例如先问「有没有重复」，找到循环；再问「要看情况吗」，找到条件；最后排出先后顺序。',
    operation: '点击翻转卡翻面看「先想三问再动手」；点击任意一行的右侧按钮直达对应关卡；点击「进入终极 BOSS 战」进入第 25 页；按 R 重置本页。',
    transition: '准备就绪！第一关终极 BOSS 战，120 秒挑战 4 道综合题，开始计时吧！',
    board: '第 07 章 终极挑战与复盘：BOSS 战 → 易错门诊 → 算法初体验 → 程序计划 → 学习成果盘点 → 课堂小结',
  });

  return p;
}

// ---------------------------------------------------------------- 第 25 页：终极 BOSS 战
function buildExtBossPage(): Page {
  const p = page(
    'py-x25',
    '终极 BOSS 战 · 限时综合闯关',
    { type: 'gradient', color: '#F8F7FC', color2: '#EDEFF9', angle: 135 },
    { type: 'wipe', duration: 360, easing: 'easeOutCubic' },
  );
  const hd = header('py-x25', { kicker: '第 25 页 · 终极演练 ① · 限时闯关', title: '终极 BOSS 战：120 秒综合闯关', num: '25 / 30' });

  const lead = t({
    id: 'py-x25-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '限时 120 秒，用 4 道综合题挑战「循环守卫」：读懂循环、补全条件、排出顺序、连对概念。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  const bossQuiz = quiz({
    id: 'py-x25-quiz1',
    name: 'BOSS 第 1 题 · 读懂循环',
    x: 96,
    y: 248,
    width: 430,
    height: 430,
    prefix: '第 1 题 · 读懂循环',
    question: 'for i in range(1, 5): print(i) 的输出是？',
    options: [
      { id: 'py-x25-quiz1-opt-1', text: '1、2、3、4', correct: true },
      { id: 'py-x25-quiz1-opt-2', text: '0、1、2、3、4', correct: false },
      { id: 'py-x25-quiz1-opt-3', text: '1、2、3、4、5', correct: false },
      { id: 'py-x25-quiz1-opt-4', text: '5', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_x25_quiz1',
    explanation: 'range(1, 5) 包含起点 1、不包含终点 5，依次取 1、2、3、4，所以打印 1、2、3、4。',
    correctText: '正确！range 含头不含尾。',
    wrongText: '再想想：range(1, 5) 的终点 5 不包含在内。',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.coral,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 18,
      questionSize: 22,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const bossFill = fillBlank({
    id: 'py-x25-blank',
    name: 'BOSS 第 2 题 · 补全条件',
    x: 546,
    y: 248,
    width: 430,
    height: 430,
    prefix: '第 2 题 · 补全条件',
    question: '打印 1~10 的所有整数：for i in range(1, ____)：',
    blanks: [{ id: 'py-x25-blank-1', label: '第 1 空 · range 终点', placeholder: '填一个数', answers: ['11'], width: 120 }],
    explanation: 'range(1, 11) 生成 1~10，终点 11 不包含在内。',
    correctText: '对！终点要写 11。',
    wrongText: '再想想：要取到 10，终点得比 10 多 1。',
    variableName: 'py_x25_blank',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      inputBg: '#F8FAFC',
      inputBorder: '#CBD5E1',
      focusColor: C.mintDark,
      accent: C.mintDark,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 21,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const bossSort = sortable({
    id: 'py-x25-sort',
    name: 'BOSS 第 3 题 · while 循环排序',
    x: 996,
    y: 248,
    width: 408,
    height: 430,
    prompt: '第 3 题 · 把 while 循环代码排好',
    items: [
      { id: 'py-x25-sort-1', text: 'i = 1' },
      { id: 'py-x25-sort-2', text: 'while i <= 5:' },
      { id: 'py-x25-sort-3', text: '    i = i + 1' },
      { id: 'py-x25-sort-4', text: 'print(i)  # 输出 6' },
    ],
    correctOrder: ['py-x25-sort-1', 'py-x25-sort-2', 'py-x25-sort-3', 'py-x25-sort-4'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'py_x25_sort',
    explanation: '先让 i = 1；while i <= 5 时每次把 i 加 1；i 变成 6 后条件不成立，循环结束，打印 6。',
    correctText: '顺序正确！',
    wrongText: '先初始化，再写 while，循环体里更新变量，最后输出。',
    style: {
      promptColor: C.ink,
      itemBg: C.card,
      itemBorder: '#C7D2E1',
      itemTextColor: '#1E293B',
      activeBg: C.coralSoft,
      activeBorder: C.coral,
      correctColor: C.mintDark,
      wrongColor: C.red,
      accent: C.coral,
      fontSize: 16,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const bossMatch = matching({
    id: 'py-x25-match',
    name: 'BOSS 第 4 题 · 概念连线',
    x: 1424,
    y: 248,
    width: 400,
    height: 430,
    prompt: '第 4 题 · 概念连线：关键字与作用',
    leftTitle: '关键字',
    rightTitle: '作用',
    pairs: [
      { id: 'py-x25-pair-1', left: 'break', right: '立刻结束整个循环' },
      { id: 'py-x25-pair-2', left: 'continue', right: '跳过本轮剩余语句' },
      { id: 'py-x25-pair-3', left: 'range(1, 5)', right: '生成 1、2、3、4' },
      { id: 'py-x25-pair-4', left: 'for', right: '遍历序列逐个取出' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'py_x25_match',
    explanation: 'break 立刻结束整个循环；continue 只跳过本轮；range(1, 5) 生成 1~4；for 用来遍历序列。',
    correctText: '配对全对！',
    wrongText: '还有配对不对，回忆关键字的作用。',
    style: {
      promptColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      activeColor: '#FFF1EC',
      correctColor: C.mintDark,
      wrongColor: C.red,
      accent: C.coral,
      fontSize: 15,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const bossTimer = timer({
    id: 'py-x25-timer',
    name: 'BOSS 战 120 秒计时器',
    x: 96,
    y: 700,
    width: 300,
    height: 170,
    mode: 'countdown',
    duration: 120,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！核对答案',
    style: { color: C.ink, bg: C.card, borderColor: C.line, accent: C.coral, fontSize: 42, radius: 20 },
    shadow: cardShadow,
  });

  const submitBtn = softBtn({
    id: 'py-x25-submit',
    name: '宣布通关按钮',
    label: '宣布通关',
    x: 420,
    y: 700,
    width: 230,
    height: 64,
    icon: 'trophy',
    tone: 'yellow',
    fontSize: 21,
  });
  const resetBtn = softBtn({
    id: 'py-x25-reset',
    name: '重新挑战按钮',
    label: '重新挑战',
    x: 670,
    y: 700,
    width: 200,
    height: 64,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 20,
  });
  const msg = t({
    id: 'py-x25-msg',
    name: '动态文本 · BOSS 战状态',
    x: 894,
    y: 700,
    width: 500,
    height: 64,
    text: '{{py_x25_msg}}',
    background: { type: 'solid', color: '#FFFDF5' },
    radius: 16,
    padding: 6,
    style: { fontSize: 19, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', wrap: true, lineHeight: 1.35 },
  });

  const bossTip = group(
    [
      shape('roundRect', {
        id: 'py-x25-tip-bg',
        name: 'BOSS 战提示底板',
        x: 0,
        y: 0,
        width: 406,
        height: 170,
        radius: 18,
        fill: { type: 'solid', color: '#FFF8E8' },
        stroke: { color: '#F0D49A', width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'py-x25-tip-icon',
        name: 'BOSS 战提示图标',
        x: 18,
        y: 16,
        width: 40,
        height: 40,
        icon: 'lightbulb',
        color: C.yellowDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#FDE6B8' },
        radius: 12,
      }),
      t({
        id: 'py-x25-tip-title',
        name: 'BOSS 战提示标题',
        x: 70,
        y: 18,
        width: 300,
        height: 36,
        text: 'BOSS 战提示',
        style: { fontSize: 20, fontWeight: 800, color: C.yellowInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x25-tip-body',
        name: 'BOSS 战提示正文',
        x: 20,
        y: 66,
        width: 370,
        height: 92,
        text: '① break 结束整个循环，continue 跳过本轮\n② range 含头不含尾\n③ 一题卡住先跳过，先拿稳分',
        style: { fontSize: 15.5, fontWeight: 500, color: '#5B430B', lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'py-x25-tip', name: 'BOSS 战提示卡', x: 1418, y: 700, width: 406, height: 170 },
  );

  const bossConfetti = effect({
    id: 'py-x25-effect',
    name: '通关彩带特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.coral, C.yellow, C.mint, C.sky, '#FFFFFF'],
    count: 90,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const nav = navPair('py-x25', 'py-x24', 'py-x26');
  const hint = extHint('py-x25', '4 道综合题依次作答 → 点 120 秒计时器限时 → 完成后点「宣布通关」撒彩带');
  const audioBtn = extAudioBtn('py-x25');
  const ft = footer('py-x25', 'Python 入门：条件与循环 · 第 25 页 / 共 30 页 · 终极演练 ① · 终极 BOSS 战：限时综合闯关');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    bossQuiz,
    bossFill,
    bossSort,
    bossMatch,
    bossTimer,
    submitBtn,
    resetBtn,
    msg,
    bossTip,
    bossConfetti,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(submitBtn, 'click', [
    act.setVar('py_x25_msg', '恭喜通关！4 道综合题全部完成，去第 26 页复盘吧！'),
    act.hide('py-x25-effect', 'none'),
    act.show('py-x25-effect', 'none'),
    act.audio('py-audio-success', false),
  ]);
  interact(submitBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  addPressFeedback(submitBtn);

  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.setVar('py_x25_msg', '完成后点「宣布通关」'),
    act.hide('py-x25-effect', 'none'),
    act.resetPage(),
  ]);
  interact(resetBtn, 'doubleClick', [act.audio('py-audio-click', false)]);
  addPressFeedback(resetBtn);

  interact(p, 'pageEnter', [act.setVar('py_x25_msg', '完成后点「宣布通关」'), act.hide('py-x25-effect', 'none')]);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [lead, 'fadeIn', 120, 440],
    [bossQuiz, 'slideInLeft', 180, 600],
    [bossFill, 'riseIn', 220, 560],
    [bossSort, 'riseIn', 260, 560],
    [bossMatch, 'slideInRight', 300, 600],
    [bossTimer, 'zoomIn', 360, 520],
    [submitBtn, 'zoomIn', 400, 480],
    [resetBtn, 'fadeIn', 440, 460],
    [msg, 'fadeIn', 480, 440],
    [bossTip, 'riseIn', 520, 500],
    [hd.num, 'fadeIn', 200, 420],
    [nav[0], 'fadeIn', 560, 420],
    [nav[1], 'fadeIn', 600, 420],
    [audioBtn, 'fadeIn', 640, 420],
  ]);
  extLoop(bossTip.children.find((child) => child.id === 'py-x25-tip-icon') as SceneNode, 'breathe', 1100, 2600);

  richNotes(p, {
    minutes: 2,
    script:
      '终极 BOSS 战开始！请先点下方 120 秒计时器，在限时内完成上面 4 道综合题。第 1 题：for i in range(1, 5): print(i) 会输出什么？range(1, 5) 含起点 1、不含终点 5，依次取 1、2、3、4，所以选「1、2、3、4」。第 2 题：要打印 1 到 10，for i in range(1, ____) 的横线应该填 11，因为终点不包含在内，写 11 才能取到 10。第 3 题：把 while 循环的 4 行排好顺序——先 i = 1，再 while i <= 5:，循环体里 i = i + 1，最后循环结束后 print(i)，输出 6。第 4 题：把关键字和作用连起来——break 立刻结束整个循环，continue 跳过本轮剩余语句，range(1, 5) 生成 1、2、3、4，for 遍历序列逐个取出。全部完成之后点「宣布通关」，会撒出彩带并出现通关提示；如果时间不够或想重来，点「重新挑战」就能重置计时和所有题目。祝大家限时通关！',
    goal: '在 120 秒限时内综合运用 range 取值范围、while 循环排序、break / continue 等知识完成 4 道闯关题。',
    points: [
      'range(1, 5) 含头不含尾，依次取 1、2、3、4。',
      '打印 1~10 要写 range(1, 11)，终点比最大值多 1。',
      'while 循环：先初始化 i = 1，再 while i <= 5，循环体更新 i，循环结束后打印。',
      'break 结束整个循环，continue 跳过本轮；for 遍历序列。',
    ],
    question: '第 3 题里，while 循环结束后 i 的值是多少？为什么？',
    answer: 'i 最后变成 6。因为当 i = 5 时条件 i <= 5 成立，执行 i = i + 1 后 i 变成 6，再判断条件不成立，循环结束，所以打印 6。',
    operation: '点 120 秒计时器开始限时；依次完成 4 道题（选择题、填空题、拖拽排序、连线配对）；完成后点「宣布通关」撒彩带；点「重新挑战」可重置本页。',
    transition: 'BOSS 战结束！不管结果如何，错题都是宝贝——我们到第 26 页的易错门诊复查一下。',
    board: 'BOSS 战要点：range 含头不含尾；while 先初始化再更新；break 结束循环；continue 跳过本轮。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 26 页：易错门诊
function buildExtClinicPage(): Page {
  const p = page(
    'py-x26',
    '易错门诊 · 错题复盘',
    { type: 'gradient', color: '#FBF8F2', color2: '#F2F5FB', angle: 140 },
    { type: 'blinds', duration: 380, easing: 'easeOutCubic' },
  );
  const hd = header('py-x26', { kicker: '第 26 页 · 终极演练 ② · 错题复盘', title: '易错门诊：四张处方，专治循环小糊涂', num: '26 / 30' });

  const lead = t({
    id: 'py-x26-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '把大家最容易写错的四处挑出来，一处处方开好：翻卡看错因，连线找病根，再做一道复习题。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  const colonFlip = flip({
    id: 'py-x26-flip-1',
    name: '处方卡 1 · 漏了冒号',
    x: 96,
    y: 248,
    width: 290,
    height: 270,
    radius: 20,
    titleSize: 21,
    bodySize: 15,
    hint: '点击翻面看处方',
    front: {
      title: '漏了冒号',
      body: 'if x > 10\n    print("大")\n运行却报错，为什么？',
      background: C.card,
      color: C.ink,
      accent: C.red,
    },
    back: {
      title: '冒号不能少',
      body: 'if、for、while、else、elif 行尾都要加英文冒号 :；写成中文冒号 ：也会报错。',
      background: '#16233B',
      color: C.onDark,
      accent: C.coral,
    },
    shadow: cardShadow,
  });
  const indentFlip = flip({
    id: 'py-x26-flip-2',
    name: '处方卡 2 · 缩进乱了',
    x: 406,
    y: 248,
    width: 290,
    height: 270,
    radius: 20,
    titleSize: 21,
    bodySize: 15,
    hint: '点击翻面看处方',
    front: {
      title: '缩进乱了',
      body: 'print 写在 if 下面，\n却和 if 左边对齐，\n会发生什么？',
      background: C.card,
      color: C.ink,
      accent: C.yellowDeep,
    },
    back: {
      title: '缩进决定归属',
      body: 'if 下面要执行的语句必须比 if 多缩进 4 个空格；和 if 对齐的语句不在分支里，会每次都被执行。',
      background: '#16233B',
      color: C.onDark,
      accent: C.yellow,
    },
    shadow: cardShadow,
  });
  const rangeFlip = flip({
    id: 'py-x26-flip-3',
    name: '处方卡 3 · range 少取一个',
    x: 96,
    y: 538,
    width: 290,
    height: 270,
    radius: 20,
    titleSize: 21,
    bodySize: 15,
    hint: '点击翻面看处方',
    front: {
      title: 'range 少取一个',
      body: '想打印 1~5，写成\nrange(1, 5)，\n为什么只到 4？',
      background: C.card,
      color: C.ink,
      accent: C.sky,
    },
    back: {
      title: '含头不含尾',
      body: 'range(开始, 结束) 不包含结束值；要取到 5，终点要写 6：range(1, 6)。',
      background: '#16233B',
      color: C.onDark,
      accent: C.sky,
    },
    shadow: cardShadow,
  });
  const loopFlip = flip({
    id: 'py-x26-flip-4',
    name: '处方卡 4 · while 停不下来',
    x: 406,
    y: 538,
    width: 290,
    height: 270,
    radius: 20,
    titleSize: 21,
    bodySize: 15,
    hint: '点击翻面看处方',
    front: {
      title: 'while 停不下来',
      body: 'while i < 5:\n    print(i)\n为什么一直打印 1？',
      background: C.card,
      color: C.ink,
      accent: C.mintDark,
    },
    back: {
      title: '别忘了更新循环变量',
      body: '循环体里没有改变 i，条件 i < 5 永远为 True；补上 i = i + 1，或者改用 for 循环。',
      background: '#16233B',
      color: C.onDark,
      accent: C.mint,
    },
    shadow: cardShadow,
  });

  const clinicMatch = matching({
    id: 'py-x26-match',
    name: '报错现象与病根连线配对',
    x: 720,
    y: 248,
    width: 520,
    height: 420,
    prompt: '连线找病根：把现象和错误原因连起来',
    leftTitle: '现象',
    rightTitle: '病根',
    pairs: [
      { id: 'py-x26-pair-1', left: 'SyntaxError', right: 'if 行尾漏了冒号' },
      { id: 'py-x26-pair-2', left: 'IndentationError', right: '缩进空格数不一致' },
      { id: 'py-x26-pair-3', left: '只打印到 4', right: 'range 终点不包含' },
      { id: 'py-x26-pair-4', left: '一直输出不停', right: 'while 条件一直为 True' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'py_x26_match',
    explanation: 'SyntaxError 提示缺少冒号；IndentationError 是缩进不对；range 含头不含尾；while 条件不变会无限循环。',
    correctText: '配对全对！病根找准了。',
    wrongText: '还有配对不对，先读一遍报错的关键词。',
    style: {
      promptColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      activeColor: '#FFF1EC',
      correctColor: C.mintDark,
      wrongColor: C.red,
      accent: C.coral,
      fontSize: 16,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const ruleBtn = softBtn({
    id: 'py-x26-rule-btn',
    name: '背防错口诀按钮',
    label: '背防错口诀',
    x: 720,
    y: 690,
    width: 250,
    height: 60,
    icon: 'lightbulb',
    tone: 'yellow',
    fontSize: 19,
  });

  const ruleTip = group(
    [
      shape('roundRect', {
        id: 'py-x26-tip-bg',
        name: '防错口诀底板',
        x: 0,
        y: 0,
        width: 520,
        height: 120,
        radius: 16,
        fill: { type: 'solid', color: '#FFF8E8' },
        stroke: { color: '#F0D49A', width: 2 },
      }),
      t({
        id: 'py-x26-tip-text',
        name: '防错口诀正文',
        x: 16,
        y: 14,
        width: 488,
        height: 92,
        text: '冒号英文不能少 · 缩进对齐要记牢\nrange 终点加一好 · while 变量别忘调',
        style: { fontSize: 18, fontWeight: 700, color: C.yellowInk, align: 'center', valign: 'middle', lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'py-x26-tip', name: '防错口诀卡片（初始隐藏）', x: 720, y: 766, width: 520, height: 120, visible: false },
  );

  const clinicQuiz = quiz({
    id: 'py-x26-quiz',
    name: '复习判断选择题',
    x: 1264,
    y: 248,
    width: 560,
    height: 420,
    prefix: '复习判断 · 第 12 题',
    question: '哪段代码能正确打印 1~5？',
    options: [
      { id: 'py-x26-quiz-opt-1', text: 'for i in range(5): print(i)', correct: false },
      { id: 'py-x26-quiz-opt-2', text: 'for i in range(1, 6): print(i)', correct: true },
      { id: 'py-x26-quiz-opt-3', text: 'for i in range(1, 5): print(i)', correct: false },
      { id: 'py-x26-quiz-opt-4', text: 'for i in range(0, 5): print(i)', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_x26_quiz',
    explanation: 'range(1, 6) 从 1 开始、到 6 结束（不包含 6），依次取 1、2、3、4、5，所以选它。',
    correctText: '正确！range(1, 6) 打印 1~5。',
    wrongText: '再想想：range 含头不含尾，终点要比 5 多 1。',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.coral,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 18,
      questionSize: 22,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const clinicTimer = timer({
    id: 'py-x26-timer',
    name: '90 秒复盘计时器',
    x: 1264,
    y: 688,
    width: 260,
    height: 200,
    mode: 'countdown',
    duration: 90,
    autoStart: false,
    showControls: true,
    finishedText: '复盘时间到！对答案',
    style: { color: C.ink, bg: C.card, borderColor: C.line, accent: C.coral, fontSize: 42, radius: 20 },
    shadow: cardShadow,
  });

  const clinicSteps = group(
    [
      shape('roundRect', {
        id: 'py-x26-steps-bg',
        name: '门诊三步走底板',
        x: 0,
        y: 0,
        width: 280,
        height: 200,
        radius: 20,
        fill: { type: 'solid', color: '#FFF8F5' },
        stroke: { color: '#F5D3C6', width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'py-x26-steps-icon',
        name: '门诊三步走图标',
        x: 20,
        y: 18,
        width: 44,
        height: 44,
        icon: 'shield',
        color: C.coralInk,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#FFE1D6' },
        radius: 12,
      }),
      t({
        id: 'py-x26-steps-title',
        name: '门诊三步走标题',
        x: 74,
        y: 22,
        width: 180,
        height: 34,
        text: '门诊三步走',
        style: { fontSize: 20, fontWeight: 800, color: C.coralInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x26-steps-body',
        name: '门诊三步走正文',
        x: 22,
        y: 78,
        width: 238,
        height: 104,
        text: '① 翻开四张处方卡\n② 连线找准病根\n③ 做复习题查漏补缺',
        style: { fontSize: 16.5, fontWeight: 500, color: C.body, lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'py-x26-steps', name: '门诊三步走卡片', x: 1544, y: 688, width: 280, height: 200 },
  );

  const nav = navPair('py-x26', 'py-x25', 'py-x27');
  const hint = extHint('py-x26', '翻开四张处方卡看错因 → 连线找病根 → 点「背防错口诀」 → 完成复习选择题并限时复盘');
  const audioBtn = extAudioBtn('py-x26');
  const ft = footer('py-x26', 'Python 入门：条件与循环 · 第 26 页 / 共 30 页 · 终极演练 ② · 易错门诊：冒号、缩进、range 终点与 while 条件');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    colonFlip,
    indentFlip,
    rangeFlip,
    loopFlip,
    clinicMatch,
    ruleBtn,
    ruleTip,
    clinicQuiz,
    clinicTimer,
    clinicSteps,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(ruleBtn, 'click', [act.toggle('py-x26-tip', 'fade'), act.audio('py-audio-click', false)]);
  interact(ruleBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  addPressFeedback(ruleBtn);
  interact(p, 'pageEnter', [act.hide('py-x26-tip', 'none')]);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [lead, 'fadeIn', 120, 440],
    [colonFlip, 'riseIn', 160, 500],
    [indentFlip, 'riseIn', 200, 500],
    [rangeFlip, 'riseIn', 240, 500],
    [loopFlip, 'riseIn', 280, 500],
    [clinicMatch, 'zoomIn', 220, 600],
    [clinicQuiz, 'slideInRight', 260, 600],
    [ruleBtn, 'zoomIn', 360, 480],
    [clinicTimer, 'riseIn', 400, 500],
    [clinicSteps, 'riseIn', 440, 500],
    [hd.num, 'fadeIn', 180, 420],
    [nav[0], 'fadeIn', 480, 420],
    [nav[1], 'fadeIn', 520, 420],
    [audioBtn, 'fadeIn', 560, 420],
  ]);
  extHoverLift(colonFlip);
  extHoverLift(indentFlip);
  extHoverLift(rangeFlip);
  extHoverLift(loopFlip);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到易错门诊！这一页我们把最常见的四类错误做成四张处方卡，请大家逐一翻开看一看。第一张：漏了冒号——if、for、while、else、elif 的行尾都要加英文冒号，写成中文冒号也不行。第二张：缩进乱了——if 下面要执行的语句必须比 if 多缩进 4 个空格，和 if 对齐的语句不在分支里，会每次都被执行。第三张：range 少取一个——range(开始, 结束) 含头不含尾，想打印 1 到 5，要写 range(1, 6)。第四张：while 停不下来——循环体里忘了写 i = i + 1，条件 i < 5 永远为 True，就会死循环。翻完卡片，请完成中间的连线配对，把 SyntaxError、IndentationError、只打印到 4、一直输出不停这些现象和病根连起来。然后点「背防错口诀」按钮，把四句口诀记牢。最后限时 90 秒完成右边的复习题：哪段代码能打印 1~5？答案是 for i in range(1, 6): print(i)。',
    goal: '通过四张处方卡、现象与病根连线、复习题，系统复盘冒号、缩进、range 终点、while 循环变量更新四类高频错误。',
    points: [
      '冒号必须是英文冒号，写在 if / for / while / else / elif 行尾。',
      '缩进决定语句归属：分支内语句比条件语句多缩进 4 个空格。',
      'range(开始, 结束) 含头不含尾，打印 1~5 要写 range(1, 6)。',
      'while 循环体里一定要更新循环变量，否则条件永远为 True。',
    ],
    question: '如果 while 循环的条件一开始就是 False，循环体会执行吗？',
    answer: '不会。while 是先判断条件再执行循环体；条件一开始就是 False，循环体一次也不会执行。',
    operation: '翻开四张处方卡查看错因；完成连线配对；点「背防错口诀」显示口诀卡片；点 90 秒计时器限时；完成复习选择题。',
    transition: '错误都治好了，接下来学一个更聪明的方法——算法初体验：折半查找！',
    board: '易错门诊：冒号（英文）、缩进（4 空格）、range（含头不含尾）、while（变量要更新）。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 27 页：算法初体验 · 折半查找
function buildExtAlgoPage(): Page {
  const p = page(
    'py-x27',
    '算法初体验 · 折半查找',
    { type: 'gradient', color: '#F4F8FD', color2: '#EDF5F1', angle: 140 },
    { type: 'push', duration: 360, easing: 'easeOutCubic' },
  );
  const hd = header('py-x27', { kicker: '第 27 页 · 终极演练 ③ · 算法初体验', title: '算法初体验：折半查找，1~100 最多猜几次？', num: '27 / 30' });

  const lead = t({
    id: 'py-x27-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '每次都猜中间数，范围就会砍掉一半。拖动滑块改变数字范围，看看折半查找最多需要猜几次。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  const nSlider = slider({
    id: 'py-x27-slider',
    name: '猜数范围上限滑块',
    x: 28,
    y: 194,
    width: 544,
    height: 86,
    label: '猜数范围上限 N（1 ~ N 中猜一个数）',
    min: 2,
    max: 100,
    step: 1,
    value: 100,
    unit: '',
    decimals: 0,
    showValue: true,
    variableName: 'py_x27_n',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.sky,
    thumbColor: '#16233B',
    textColor: C.ink,
    fontSize: 18,
  });

  const guessPanel = group(
    [
      shape('roundRect', {
        id: 'py-x27-panel-bg',
        name: '折半猜数实验底板',
        x: 0,
        y: 0,
        width: 600,
        height: 300,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.line, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'py-x27-panel-kicker',
        name: '实验标题',
        x: 28,
        y: 20,
        width: 360,
        height: 30,
        text: '互动实验 · 折半猜数',
        style: { fontSize: 17, fontWeight: 700, color: C.skyInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x27-max',
        name: '动态文本 · 最多猜几次',
        x: 28,
        y: 50,
        width: 340,
        height: 78,
        text: '最多猜 {{py_x27_n <= 3 ? 2 : py_x27_n <= 7 ? 3 : py_x27_n <= 15 ? 4 : py_x27_n <= 31 ? 5 : py_x27_n <= 63 ? 6 : 7}} 次',
        style: { fontSize: 42, fontWeight: 800, color: C.skyInk, valign: 'middle', wrap: false, lineHeight: 1.2 },
      }),
      t({
        id: 'py-x27-range-hint',
        name: '折半说明',
        x: 372,
        y: 58,
        width: 204,
        height: 70,
        text: '范围 1 ~ {{py_x27_n}}：\n每次猜中间数，范围砍掉一半。',
        style: { fontSize: 15.5, fontWeight: 500, color: C.body, wrap: true, lineHeight: 1.5 },
      }),
      t({
        id: 'py-x27-compare',
        name: '对比逐个猜',
        x: 28,
        y: 136,
        width: 544,
        height: 32,
        text: '逐个猜最多要猜 {{py_x27_n}} 次；折半查找快多啦！',
        style: { fontSize: 18, fontWeight: 600, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      nSlider,
    ],
    { id: 'py-x27-panel', name: '折半猜数互动面板', x: 96, y: 248, width: 600, height: 300 },
  );

  const binaryCode = codeBlock({
    id: 'py-x27-code',
    name: '折半查找程序代码块',
    x: 96,
    y: 568,
    width: 600,
    height: 320,
    language: 'python',
    filename: 'binary_search.py',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [2, 3],
    code: [
      'low, high = 1, 100',
      'while low <= high:',
      '    mid = (low + high) // 2',
      '    if mid == target:',
      '        break',
      '    if mid < target:',
      '        low = mid + 1',
      '    else:',
      '        high = mid - 1',
    ].join('\n'),
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: '#A9C4E8',
      textColor: '#E4ECF9',
      lineNumberColor: '#4E6A91',
      accent: C.sky,
      fontSize: 16.5,
      lineHeight: 1.5,
      radius: 16,
      padding: 14,
    },
    shadow: cardShadow,
  });

  const floorHot = hotspot({
    id: 'py-x27-hot',
    name: '热点 · 整除符号 //',
    x: 660,
    y: 588,
    width: 44,
    height: 44,
    label: '// 整除',
    tip: '在 Python 里 // 是整除：7 // 2 得 3，丢掉小数部分。mid = (low + high) // 2 正好取中间位置。',
    color: C.sky,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 310,
  });

  const algoStep = stepper({
    id: 'py-x27-step',
    name: '折半查找四步流程',
    x: 720,
    y: 248,
    width: 520,
    height: 210,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'py_x27_step',
    steps: [
      { id: 'py-x27-step-1', title: '定范围', desc: 'low=1 high=100', icon: 'target' },
      { id: 'py-x27-step-2', title: '猜中间', desc: 'mid 取中间数', icon: 'search' },
      { id: 'py-x27-step-3', title: '比大小', desc: '和 target 比较', icon: 'layers' },
      { id: 'py-x27-step-4', title: '缩范围', desc: '每次砍掉一半', icon: 'refresh' },
    ],
    style: {
      accent: C.sky,
      doneColor: C.mintDark,
      lineColor: '#C7D2E1',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: '#F5F8FC',
      borderColor: C.line,
      titleSize: 15,
      descSize: 11,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const halfFlip = flip({
    id: 'py-x27-flip',
    name: '翻转卡 · 为什么能排除一半',
    x: 720,
    y: 478,
    width: 520,
    height: 230,
    radius: 20,
    titleSize: 21,
    bodySize: 15.5,
    hint: '点击翻面看原理',
    front: {
      title: '为什么每次能排除一半？',
      body: '猜了中间数 mid 之后，如果 mid 比 target 小，说明 target 在哪一半？点击翻面。',
      background: C.card,
      color: C.ink,
      accent: C.sky,
    },
    back: {
      title: '每次砍掉一半范围',
      body: '如果 mid < target，说明 low 到 mid 都不可能是答案，直接让 low = mid + 1；反之令 high = mid - 1。范围每次缩小一半，所以 1~100 最多 7 次就能猜中。',
      background: '#16233B',
      color: C.onDark,
      accent: C.sky,
    },
    shadow: cardShadow,
  });

  const lifeCard = group(
    [
      shape('roundRect', {
        id: 'py-x27-life-bg',
        name: '生活中的折半底板',
        x: 0,
        y: 0,
        width: 520,
        height: 160,
        radius: 18,
        fill: { type: 'solid', color: '#F4F8FF' },
        stroke: { color: '#D6E4F7', width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'py-x27-life-icon',
        name: '生活中的折半图标',
        x: 22,
        y: 22,
        width: 44,
        height: 44,
        icon: 'book',
        color: C.skyInk,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#DCEAFF' },
        radius: 12,
      }),
      t({
        id: 'py-x27-life-title',
        name: '生活中的折半标题',
        x: 80,
        y: 26,
        width: 320,
        height: 32,
        text: '生活中的折半查找',
        style: { fontSize: 20, fontWeight: 800, color: C.skyInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x27-life-body',
        name: '生活中的折半正文',
        x: 22,
        y: 80,
        width: 476,
        height: 64,
        text: '查字典先翻中间、猜价格先报一半、找故障先测中点——都是折半查找的思路。',
        style: { fontSize: 16.5, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'py-x27-life', name: '生活中的折半查找卡片', x: 720, y: 728, width: 520, height: 160 },
  );

  const algoQuiz = quiz({
    id: 'py-x27-quiz',
    name: '折半查找次数选择题',
    x: 1264,
    y: 248,
    width: 560,
    height: 420,
    prefix: '算法判断 · 第 13 题',
    question: '在 1~100 中猜一个数，用折半查找最多需要猜几次？',
    options: [
      { id: 'py-x27-quiz-opt-1', text: '7 次', correct: true },
      { id: 'py-x27-quiz-opt-2', text: '10 次', correct: false },
      { id: 'py-x27-quiz-opt-3', text: '50 次', correct: false },
      { id: 'py-x27-quiz-opt-4', text: '100 次', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_x27_quiz',
    explanation: '100 → 50 → 25 → 13 → 7 → 4 → 2 → 1，每猜一次范围缩小一半，最多 7 次就能猜中。',
    correctText: '正确！最多 7 次，每次砍掉一半范围。',
    wrongText: '再想想：100 砍半几次会只剩 1 个？',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.sky,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 22,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const algoTimer = timer({
    id: 'py-x27-timer',
    name: '60 秒滑块探究计时器',
    x: 1264,
    y: 688,
    width: 260,
    height: 200,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！说说你的发现',
    style: { color: C.ink, bg: C.card, borderColor: C.line, accent: C.sky, fontSize: 42, radius: 20 },
    shadow: cardShadow,
  });

  const effCard = group(
    [
      shape('roundRect', {
        id: 'py-x27-eff-bg',
        name: '效率卡片底板',
        x: 0,
        y: 0,
        width: 280,
        height: 200,
        radius: 20,
        fill: { type: 'solid', color: '#FFFDF5' },
        stroke: { color: '#F0D49A', width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'py-x27-eff-icon',
        name: '效率卡片图标',
        x: 22,
        y: 18,
        width: 44,
        height: 44,
        icon: 'zap',
        color: C.yellowInk,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#FDE6B8' },
        radius: 12,
      }),
      t({
        id: 'py-x27-eff-title',
        name: '效率卡片标题',
        x: 78,
        y: 22,
        width: 180,
        height: 34,
        text: '效率有多高？',
        style: { fontSize: 20, fontWeight: 800, color: C.yellowInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x27-eff-body',
        name: '效率卡片正文',
        x: 22,
        y: 80,
        width: 238,
        height: 104,
        text: '1 万个数据逐个猜要 10000 次；折半查找最多只要 14 次！',
        style: { fontSize: 16.5, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'py-x27-eff', name: '效率卡片', x: 1544, y: 688, width: 280, height: 200 },
  );

  const nav = navPair('py-x27', 'py-x26', 'py-x28');
  const hint = extHint('py-x27', '拖动滑块改变范围看「最多猜几次」 → 点步骤条看查找流程 → 翻卡理解原理 → 完成选择题');
  const audioBtn = extAudioBtn('py-x27');
  const ft = footer('py-x27', 'Python 入门：条件与循环 · 第 27 页 / 共 30 页 · 终极演练 ③ · 算法初体验：折半查找，每次砍掉一半范围');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    guessPanel,
    binaryCode,
    floorHot,
    algoStep,
    halfFlip,
    lifeCard,
    algoQuiz,
    algoTimer,
    effCard,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(p, 'pageEnter', [act.setVar('py_x27_n', '100')]);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [lead, 'fadeIn', 120, 440],
    [guessPanel, 'slideInLeft', 160, 600],
    [binaryCode, 'riseIn', 220, 600],
    [floorHot, 'fadeIn', 280, 440],
    [algoStep, 'slideInRight', 240, 600],
    [halfFlip, 'riseIn', 320, 520],
    [lifeCard, 'riseIn', 380, 500],
    [algoQuiz, 'zoomIn', 260, 600],
    [algoTimer, 'riseIn', 420, 500],
    [effCard, 'riseIn', 460, 500],
    [hd.num, 'fadeIn', 180, 420],
    [nav[0], 'fadeIn', 500, 420],
    [nav[1], 'fadeIn', 540, 420],
    [audioBtn, 'fadeIn', 580, 420],
  ]);
  extHoverLift(halfFlip);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页我们来体验一个真正的算法：折半查找。先看左边的互动面板，滑块控制猜数范围 1 到 N。请把滑块从 100 慢慢往左拖，看看「最多猜几次」怎么变：范围 1~100 最多猜 7 次；拖到 63 变成 6 次；31 以内 5 次；15 以内 4 次；7 以内 3 次；3 以内 2 次。大家发现规律了吗？范围每缩小一半，次数才多 1。再看下面的代码：low 和 high 表示当前范围，while low <= high 时，用 mid = (low + high) // 2 取中间数，// 是整除，会把小数部分丢掉。如果 mid 正好等于目标就 break；如果 mid 比目标小，说明答案在右半部分，让 low = mid + 1；否则在左半部分，让 high = mid - 1。每次都会排除掉一半的范围，所以 1 到 100 最多 7 次就能猜中。中间步骤条展示了「定范围 → 猜中间 → 比大小 → 缩范围」四步，翻卡解释了为什么能排除一半。最后请完成选择题：1~100 中猜一个数，折半查找最多需要猜几次？答案是 7 次。',
    goal: '通过滑块实验发现折半查找的范围减半规律，读懂 low / high / mid 双指针循环与 // 整除，体会算法效率。',
    points: [
      '折半查找：每次猜中间数 mid，根据大小把范围缩小一半。',
      'Python 中 // 是整除：mid = (low + high) // 2 取中间位置。',
      'mid < target 时 low = mid + 1；否则 high = mid - 1。',
      '1~100 最多猜 7 次；1 万个数据逐个猜要 10000 次，折半最多 14 次。',
    ],
    question: '如果范围从 1~100 扩大到 1~1000，折半查找最多猜多少次？',
    answer: '最多 10 次。因为 2^9 = 512，2^10 = 1024，1000 以内最多猜 10 次，比逐个猜快 100 倍。',
    operation: '拖动滑块改变范围和观察「最多猜几次」；点程序旁的「// 整除」热点；点击步骤条查看四步流程；翻开翻转卡看原理；完成选择题并可用 60 秒计时器挑战。',
    transition: '算法真聪明！接下来用学到的方法，亲手设计一个自己的小程序计划。',
    board: '折半查找：low=1, high=100；while low <= high: mid = (low+high)//2；比大小 → low = mid+1 或 high = mid-1；最多 7 次。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 28 页：我的程序计划
function buildExtPlanPage(): Page {
  const p = page(
    'py-x28',
    '我的程序计划 · 学习打卡提醒器',
    { type: 'gradient', color: '#F6F8FC', color2: '#F0F6F0', angle: 140 },
    { type: 'slideUp', duration: 360, easing: 'easeOutCubic' },
  );
  const hd = header('py-x28', { kicker: '第 28 页 · 终极演练 ④ · 我的程序计划', title: '我的程序计划：做一个学习打卡提醒器', num: '28 / 30' });

  const lead = t({
    id: 'py-x28-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '像工程师一样做作品：先看需求，再画流程，最后设计测试。用顺序、分支、循环把「学习打卡提醒器」拆解出来。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  const planTabs = tabs({
    id: 'py-x28-tabs',
    name: '程序计划三标签页',
    x: 96,
    y: 248,
    width: 600,
    height: 360,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'py-x28-tab-1',
        label: '① 需求',
        title: '要做成什么样？',
        body: '给同学做一个学习提醒小工具：每学满 30 分钟就提醒休息一次，最多提醒 3 次；学不满 30 分钟不打扰。',
        icon: 'target',
      },
      {
        id: 'py-x28-tab-2',
        label: '② 流程',
        title: '一步一步怎么走？',
        body: '开始 → 记录学习时长 → 满 30 分钟了吗？→ 是：弹出休息提醒、次数加 1；否：继续计时 → 提醒满 3 次就结束。',
        icon: 'layers',
      },
      {
        id: 'py-x28-tab-3',
        label: '③ 测试',
        title: '怎么证明它没毛病？',
        body: '用三组数据检验：学 29 分钟不提醒；学 30 分钟提醒一次；连续 3 次提醒后程序结束。每组都要和需求对得上。',
        icon: 'check',
      },
    ],
    style: {
      accent: C.mintDark,
      cardBg: C.card,
      cardBorder: C.line,
      tabBg: '#EFF4F1',
      activeTabColor: C.mintInk,
      tabColor: C.muted,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 20,
      fontSize: 17,
      titleSize: 22,
      tabSize: 17,
    },
    shadow: cardShadow,
  });

  const needFlip = flip({
    id: 'py-x28-flip-1',
    name: '翻转卡 · 为什么要先写需求',
    x: 96,
    y: 628,
    width: 290,
    height: 260,
    radius: 20,
    titleSize: 20,
    bodySize: 15,
    hint: '点击翻面',
    front: {
      title: '为什么要先写需求？',
      body: '还没想清楚要做什么就写代码，会发生什么？',
      background: C.card,
      color: C.ink,
      accent: C.mintDark,
    },
    back: {
      title: '需求是目标',
      body: '先写清楚「谁用、做什么、做到什么程度」，写代码时才知道每一步为了什么，也方便最后检查。',
      background: '#16233B',
      color: C.onDark,
      accent: C.mint,
    },
    shadow: cardShadow,
  });
  const testFlip = flip({
    id: 'py-x28-flip-2',
    name: '翻转卡 · 测试要测哪些情况',
    x: 406,
    y: 628,
    width: 290,
    height: 260,
    radius: 20,
    titleSize: 20,
    bodySize: 15,
    hint: '点击翻面',
    front: {
      title: '测试要测哪些情况？',
      body: '只测「正常情况」够不够？点击翻面看答案。',
      background: C.card,
      color: C.ink,
      accent: C.yellowDeep,
    },
    back: {
      title: '正常 + 边界 + 特殊',
      body: '除了学满 30 分钟的正常情况，还要测 29 分钟、刚好 30 分钟、以及提醒 3 次之后，确保每种情况都对。',
      background: '#16233B',
      color: C.onDark,
      accent: C.yellow,
    },
    shadow: cardShadow,
  });

  const planSort = sortable({
    id: 'py-x28-sort',
    name: '学习打卡提醒器伪代码排序',
    x: 720,
    y: 248,
    width: 520,
    height: 470,
    prompt: '把「学习打卡提醒器」的 6 行伪代码排好',
    items: [
      { id: 'py-x28-sort-1', text: 'remind = 0  # 已提醒次数' },
      { id: 'py-x28-sort-2', text: 'while remind < 3:  # 最多提醒 3 次' },
      { id: 'py-x28-sort-3', text: '    minutes = 学习计时()  # 记录学习时长' },
      { id: 'py-x28-sort-4', text: '    if minutes >= 30:  # 学满 30 分钟' },
      { id: 'py-x28-sort-5', text: '        弹出休息提醒  # 休息一下' },
      { id: 'py-x28-sort-6', text: '        remind = remind + 1  # 次数 +1' },
    ],
    correctOrder: ['py-x28-sort-1', 'py-x28-sort-2', 'py-x28-sort-3', 'py-x28-sort-4', 'py-x28-sort-5', 'py-x28-sort-6'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'py_x28_sort',
    explanation: '先设 remind = 0；while remind < 3 控制最多提醒 3 次；循环里记录学习时长，满 30 分钟就弹出休息提醒并让 remind 加 1。',
    correctText: '顺序正确！计划很清晰。',
    wrongText: '再想想：初始化和 while 谁在前？if 判断应该放在循环体里面。',
    style: {
      promptColor: C.ink,
      itemBg: C.card,
      itemBorder: '#C7D2E1',
      itemTextColor: '#1E293B',
      activeBg: C.mintSoft,
      activeBorder: C.mintDark,
      correctColor: C.mintDark,
      wrongColor: C.red,
      accent: C.mintDark,
      fontSize: 16,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const submitBtn = softBtn({
    id: 'py-x28-submit',
    name: '提交我的计划按钮',
    label: '提交我的计划',
    x: 720,
    y: 738,
    width: 260,
    height: 60,
    icon: 'check',
    tone: 'mint',
    fontSize: 19,
  });
  const submitHint = t({
    id: 'py-x28-submit-hint',
    name: '提交按钮旁说明',
    x: 1000,
    y: 738,
    width: 240,
    height: 60,
    text: '先排好 6 行伪代码，\n再点提交',
    style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: true },
  });
  const planMsg = t({
    id: 'py-x28-msg',
    name: '动态文本 · 计划提交状态',
    x: 720,
    y: 812,
    width: 520,
    height: 58,
    text: '{{py_x28_msg}}',
    background: { type: 'solid', color: '#F0FBF6' },
    radius: 14,
    padding: 6,
    style: { fontSize: 18, fontWeight: 700, color: C.mintInk, align: 'center', valign: 'middle', wrap: true, lineHeight: 1.35 },
  });
  const planSpark = effect({
    id: 'py-x28-effect',
    name: '计划提交星光特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.mint, C.yellow, C.sky, '#FFFFFF'],
    count: 60,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const planQuiz = quiz({
    id: 'py-x28-quiz',
    name: 'while 条件判断选择题',
    x: 1264,
    y: 248,
    width: 560,
    height: 420,
    prefix: '计划判断 · 第 14 题',
    question: '已经提醒了 3 次，while remind < 3 会怎样？',
    options: [
      { id: 'py-x28-quiz-opt-1', text: '继续循环，再提醒一次', correct: false },
      { id: 'py-x28-quiz-opt-2', text: '条件为 False，循环结束', correct: true },
      { id: 'py-x28-quiz-opt-3', text: '程序直接报错', correct: false },
      { id: 'py-x28-quiz-opt-4', text: '次数清零重新开始', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_x28_quiz',
    explanation: 'remind 从 0 开始，每提醒一次加 1；提醒 3 次后 remind 变成 3，remind < 3 为 False，循环结束。',
    correctText: '正确！3 < 3 是 False，循环结束。',
    wrongText: '把 remind = 3 代进去算一算：3 < 3 成立吗？',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.mintDark,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 18.5,
      questionSize: 21,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const planStep = stepper({
    id: 'py-x28-step',
    name: '作品开发四步流程',
    x: 1264,
    y: 688,
    width: 560,
    height: 200,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'py_x28_step',
    steps: [
      { id: 'py-x28-step-1', title: '读需求', desc: '做什么、给谁用', icon: 'search' },
      { id: 'py-x28-step-2', title: '画流程', desc: '顺序 / 分支 / 循环', icon: 'layers' },
      { id: 'py-x28-step-3', title: '写代码', desc: '伪代码译成 Python', icon: 'edit' },
      { id: 'py-x28-step-4', title: '做测试', desc: '正常 / 边界 / 特殊', icon: 'check' },
    ],
    style: {
      accent: C.mintDark,
      doneColor: C.mintDark,
      lineColor: '#C7D2E1',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: '#F5F8FC',
      borderColor: C.line,
      titleSize: 16,
      descSize: 12,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const planHot = hotspot({
    id: 'py-x28-hot',
    name: '热点 · 作品四步法',
    x: 1212,
    y: 420,
    width: 44,
    height: 44,
    label: '计划口诀',
    tip: '作品四步法：需求（做什么）→ 流程（怎么做）→ 伪代码（先写思路）→ 测试（验证对不对）。',
    color: C.mintDark,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navPair('py-x28', 'py-x27', 'py-x29');
  const hint = extHint('py-x28', '切换需求 / 流程 / 测试标签 → 拖拽 6 行伪代码排序 → 点「提交我的计划」撒星光 → 完成选择题');
  const audioBtn = extAudioBtn('py-x28');
  const ft = footer('py-x28', 'Python 入门：条件与循环 · 第 28 页 / 共 30 页 · 终极演练 ④ · 我的程序计划：学习打卡提醒器');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    planTabs,
    needFlip,
    testFlip,
    planSort,
    submitBtn,
    submitHint,
    planMsg,
    planQuiz,
    planStep,
    planHot,
    planSpark,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  interact(submitBtn, 'click', [
    act.setVar('py_x28_msg', '计划已提交！去完成右侧测试题吧'),
    act.hide('py-x28-effect', 'none'),
    act.show('py-x28-effect', 'none'),
    act.audio('py-audio-success', false),
  ]);
  interact(submitBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  addPressFeedback(submitBtn);

  interact(p, 'pageEnter', [act.setVar('py_x28_msg', '排好伪代码后点「提交我的计划」'), act.hide('py-x28-effect', 'none')]);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [lead, 'fadeIn', 120, 440],
    [planTabs, 'slideInLeft', 160, 600],
    [planSort, 'zoomIn', 220, 620],
    [planQuiz, 'slideInRight', 240, 600],
    [needFlip, 'riseIn', 300, 500],
    [testFlip, 'riseIn', 340, 500],
    [submitBtn, 'zoomIn', 380, 480],
    [submitHint, 'fadeIn', 400, 440],
    [planMsg, 'fadeIn', 420, 440],
    [planStep, 'riseIn', 420, 540],
    [planHot, 'fadeIn', 460, 420],
    [hd.num, 'fadeIn', 180, 420],
    [nav[0], 'fadeIn', 500, 420],
    [nav[1], 'fadeIn', 540, 420],
    [audioBtn, 'fadeIn', 580, 420],
  ]);
  extHoverLift(needFlip);
  extHoverLift(testFlip);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页我们自己当一回小程序员，做一个「学习打卡提醒器」。做作品分四步：需求、流程、伪代码、测试。先看左边标签页：需求是——每学满 30 分钟提醒休息一次，最多提醒 3 次，学不满 30 分钟不打扰；流程是——记录学习时长，判断是否满 30 分钟，满了就弹出休息提醒、次数加 1，提醒满 3 次就结束；测试是——用 29 分钟、30 分钟、连续 3 次三种情况检查，看看是否都符合需求。接着请完成中间的 6 行伪代码排序：第 1 行 remind = 0 初始化已提醒次数；第 2 行 while remind < 3 最多提醒 3 次；第 3 行记录学习时长；第 4 行 if minutes >= 30 判断是否学满 30 分钟；第 5 行弹出休息提醒；第 6 行 remind = remind + 1 让次数加 1。排好后点「提交我的计划」，会撒出星光并显示提交成功。最后看右边选择题：已经提醒了 3 次，while remind < 3 会怎样？把 remind = 3 代进去，3 < 3 是 False，所以循环结束。',
    goal: '体验「需求 → 流程 → 伪代码 → 测试」的完整程序设计流程，能用顺序、条件、循环描述并排序学习打卡提醒器的步骤。',
    points: [
      '做作品四步：读需求、画流程、写伪代码、做测试。',
      '学习打卡提醒器：remind = 0 → while remind < 3 → 记录时长 → if minutes >= 30 提醒并 remind + 1。',
      'while 条件不成立（remind 变成 3）时循环自动结束。',
      '测试要覆盖正常情况、边界情况和特殊情况，例如 29 分钟、30 分钟、提醒 3 次之后。',
    ],
    question: '如果想把「学满 30 分钟提醒」改成「学满 25 分钟提醒」，伪代码里改哪一行？',
    answer: '把 if minutes >= 30: 改成 if minutes >= 25: 即可；其他行不用动。',
    operation: '切换需求、流程、测试三个标签页；拖拽 6 行伪代码排好顺序；点「提交我的计划」撒星光；点程序旁的热点看计划口诀；完成右侧选择题并点步骤条查看开发流程。',
    transition: '计划已经提交！最后一站，我们来盘点这一课的学习成果，点亮技能徽章。',
    board: '程序计划四步：需求 → 流程 → 伪代码 → 测试；while remind < 3 控制次数，if minutes >= 30 判断是否提醒。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 29 页：学习成果盘点
function buildExtHonorPage(): Page {
  const p = page(
    'py-x29',
    '学习成果盘点 · 技能自查',
    { type: 'gradient', color: '#FFFBF3', color2: '#EEF4FD', angle: 135 },
    { type: 'slideLeft', duration: 360, easing: 'easeOutCubic' },
  );
  const hd = header('py-x29', { kicker: '第 29 页 · 终极演练 ⑤ · 学习成果盘点', title: '学习成果盘点：点亮三项技能，收下通关彩带', num: '29 / 30' });

  const lead = t({
    id: 'py-x29-lead',
    name: '本页导语',
    x: 96,
    y: 198,
    width: 1728,
    height: 40,
    text: '学完这一课，点一点三项技能卡片，把学到的本领逐一点亮；全部点亮后，就会解锁通关彩带。',
    style: { fontSize: 23, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  const skillSpecs = [
    {
      key: '1',
      title: '技能一 · 条件判断',
      desc: '能读懂条件表达式，写出 if / elif / else 分支',
      icon: 'zap',
      color: C.yellowDeep,
      soft: C.yellowSoft,
    },
    {
      key: '2',
      title: '技能二 · 循环控制',
      desc: '能用 for、while 重复执行，会用 break 与 continue',
      icon: 'refresh',
      color: C.mintDark,
      soft: C.mintSoft,
    },
    {
      key: '3',
      title: '技能三 · 拆解调试',
      desc: '能把任务拆成伪代码，会读报错并检查缩进冒号',
      icon: 'search',
      color: C.skyInk,
      soft: C.skySoft,
    },
  ];

  const skillCards: GroupNode[] = [];
  const skillButtons: ButtonNode[] = [];
  const offBadges: TextNode[] = [];
  const onBadges: TextNode[] = [];

  skillSpecs.forEach((spec, index) => {
    const offBadge = t({
      id: `py-x29-off-${spec.key}`,
      name: `技能 ${spec.key} 未点亮徽标`,
      x: 470,
      y: 18,
      width: 108,
      height: 34,
      text: '未点亮',
      background: { type: 'solid', color: '#EEF2F7' },
      radius: 17,
      padding: 2,
      style: { fontSize: 15, fontWeight: 700, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    });
    const onBadge = t({
      id: `py-x29-on-${spec.key}`,
      name: `技能 ${spec.key} 已点亮徽标`,
      x: 470,
      y: 18,
      width: 108,
      height: 34,
      text: '已点亮',
      visible: false,
      background: { type: 'solid', color: C.mintSoft },
      radius: 17,
      padding: 2,
      style: { fontSize: 15, fontWeight: 700, color: C.mintInk, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    });
    const litBtn = btn({
      id: `py-x29-btn-${spec.key}`,
      name: `点亮技能 ${spec.key} 按钮`,
      x: 430,
      y: 84,
      width: 146,
      height: 44,
      label: '点亮',
      icon: 'star',
      hoverEffect: 'lift',
      style: {
        background: '#FFFFFF',
        hoverBackground: spec.soft,
        textColor: C.ink,
        fontSize: 17,
        fontWeight: 700,
        radius: 22,
        borderColor: spec.color,
        borderWidth: 2,
        paddingX: 12,
      },
    });
    offBadges.push(offBadge);
    onBadges.push(onBadge);
    skillButtons.push(litBtn);
    skillCards.push(
      group(
        [
          shape('roundRect', {
            id: `py-x29-card-${spec.key}-bg`,
            name: `技能 ${spec.key} 卡片底板`,
            x: 0,
            y: 0,
            width: 600,
            height: 140,
            radius: 20,
            fill: { type: 'solid', color: C.card },
            stroke: { color: C.line, width: 2 },
            shadow: cardShadow,
          }),
          icon({
            id: `py-x29-card-${spec.key}-icon`,
            name: `技能 ${spec.key} 图标`,
            x: 22,
            y: 38,
            width: 64,
            height: 64,
            icon: spec.icon,
            color: spec.color,
            strokeWidth: 2.2,
            background: { type: 'solid', color: spec.soft },
            radius: 18,
          }),
          t({
            id: `py-x29-card-${spec.key}-title`,
            name: `技能 ${spec.key} 标题`,
            x: 106,
            y: 22,
            width: 350,
            height: 34,
            text: spec.title,
            style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
          }),
          t({
            id: `py-x29-card-${spec.key}-desc`,
            name: `技能 ${spec.key} 说明`,
            x: 106,
            y: 62,
            width: 310,
            height: 60,
            text: spec.desc,
            style: { fontSize: 15.5, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true },
          }),
          offBadge,
          onBadge,
          litBtn,
        ],
        { id: `py-x29-card-${spec.key}`, name: `技能 ${spec.key} 卡片`, x: 96, y: 248 + index * 156, width: 600, height: 140 },
      ),
    );
  });

  const resetBtn = softBtn({
    id: 'py-x29-reset',
    name: '重新自检按钮',
    label: '重新自检',
    x: 96,
    y: 730,
    width: 200,
    height: 58,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 19,
  });
  const countText = t({
    id: 'py-x29-count',
    name: '动态文本 · 已点亮技能数',
    x: 316,
    y: 730,
    width: 380,
    height: 58,
    text: '已点亮 {{py_x29_checks}} / 3 项技能',
    background: { type: 'solid', color: C.card },
    radius: 16,
    padding: 4,
    style: { fontSize: 19, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const tipsText = t({
    id: 'py-x29-tips',
    name: '自检小提示',
    x: 96,
    y: 810,
    width: 600,
    height: 56,
    text: '小提示：点亮后右上角徽标会变成绿色；想重新自检，点「重新自检」就能清空记录。',
    style: { fontSize: 15.5, fontWeight: 500, color: C.muted, valign: 'middle', lineHeight: 1.45, wrap: true },
  });

  const honorQuiz = quiz({
    id: 'py-x29-quiz',
    name: '综合判断选择题',
    x: 720,
    y: 248,
    width: 520,
    height: 420,
    prefix: '综合判断 · 第 15 题',
    question: '下面关于循环的说法，哪一句是正确的？',
    options: [
      { id: 'py-x29-quiz-opt-1', text: 'while 循环的条件要能在循环中变成 False', correct: true },
      { id: 'py-x29-quiz-opt-2', text: 'for 循环的 range 会包含终点', correct: false },
      { id: 'py-x29-quiz-opt-3', text: 'break 只跳过本轮，下一次循环继续', correct: false },
      { id: 'py-x29-quiz-opt-4', text: '循环体里不用改变变量，程序会自动结束', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'py_x29_quiz',
    explanation: 'while 循环靠条件一直为 True 才继续，所以循环体里必须有让条件变成 False 的语句；range 不包含终点；跳过本轮的是 continue，break 会结束整个循环。',
    correctText: '正确！while 的条件要能在循环中变成 False。',
    wrongText: '逐项排除：range 含头不含尾；break 结束整个循环；循环变量要更新。',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#F5F8FC',
      optionHoverBg: '#EAF1FB',
      accent: C.yellowDeep,
      correctColor: C.mintDark,
      wrongColor: C.red,
      fontSize: 18,
      questionSize: 22,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const mottoFlip = flip({
    id: 'py-x29-flip',
    name: '翻转卡 · 这一课带走的寄语',
    x: 720,
    y: 688,
    width: 520,
    height: 200,
    radius: 20,
    titleSize: 21,
    bodySize: 15.5,
    hint: '点击翻面',
    front: {
      title: '带走哪句话？',
      body: '这一课最值钱的不是语法，而是一种想问题的方法。点击翻面。',
      background: C.card,
      color: C.ink,
      accent: C.yellowDeep,
    },
    back: {
      title: '会拆解，比会背代码更重要',
      body: '遇到新问题先问顺序、分支、循环，再写伪代码，最后翻译成 Python。',
      background: '#16233B',
      color: C.onDark,
      accent: C.yellow,
    },
    shadow: cardShadow,
  });

  const nextGoto = softBtn({
    id: 'py-x29-goto',
    name: '直接去小结按钮',
    label: '直接去小结',
    x: 28,
    y: 178,
    width: 220,
    height: 54,
    icon: 'arrowRight',
    tone: 'navy',
    fontSize: 18,
  });
  const nextCard = group(
    [
      shape('roundRect', {
        id: 'py-x29-next-bg',
        name: '下一站卡片底板',
        x: 0,
        y: 0,
        width: 560,
        height: 250,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.line, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'py-x29-next-icon',
        name: '下一站图标',
        x: 24,
        y: 22,
        width: 56,
        height: 56,
        icon: 'arrowRight',
        color: C.yellowDeep,
        strokeWidth: 2.3,
        background: { type: 'solid', color: C.yellowSoft },
        radius: 16,
      }),
      t({
        id: 'py-x29-next-kicker',
        name: '下一站眉标',
        x: 98,
        y: 24,
        width: 300,
        height: 26,
        text: '下一站 · 第 30 页',
        style: { fontSize: 16, fontWeight: 700, color: C.yellowInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x29-next-title',
        name: '下一站标题',
        x: 98,
        y: 52,
        width: 420,
        height: 40,
        text: '课堂小结与分层作业',
        style: { fontSize: 26, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x29-next-body',
        name: '下一站说明',
        x: 28,
        y: 114,
        width: 504,
        height: 54,
        text: '回顾整节课的知识地图，并挑选基础、提升、挑战三层作业。',
        style: { fontSize: 16.5, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
      nextGoto,
    ],
    { id: 'py-x29-nextcard', name: '下一站卡片', x: 1264, y: 248, width: 560, height: 250 },
  );

  const banner = group(
    [
      shape('roundRect', {
        id: 'py-x29-banner-bg',
        name: '通关彩蛋底板',
        x: 0,
        y: 0,
        width: 560,
        height: 150,
        radius: 20,
        fill: { type: 'solid', color: '#FFF8E8' },
        stroke: { color: '#F0D49A', width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'py-x29-banner-icon',
        name: '通关彩蛋图标',
        x: 22,
        y: 40,
        width: 64,
        height: 64,
        icon: 'trophy',
        color: C.yellowDeep,
        strokeWidth: 2.2,
        background: { type: 'solid', color: '#FDE6B8' },
        radius: 18,
      }),
      t({
        id: 'py-x29-banner-title',
        name: '动态文本 · 通关彩蛋标题',
        x: 106,
        y: 24,
        width: 432,
        height: 38,
        text: '{{py_x29_checks == 3 ? "太棒了！三项技能全部点亮" : "通关彩蛋 · 未解锁"}}',
        style: { fontSize: 22, fontWeight: 800, color: C.yellowInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'py-x29-banner-body',
        name: '动态文本 · 通关彩蛋说明',
        x: 106,
        y: 68,
        width: 432,
        height: 64,
        text: '{{py_x29_checks == 3 ? "你已经掌握条件与循环的核心本领，收下这串通关彩带吧！" : "点亮左侧三项技能，即可解锁通关彩带。"}}',
        style: { fontSize: 16, fontWeight: 500, color: '#5B430B', lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'py-x29-banner', name: '通关彩蛋横幅', x: 1264, y: 518, width: 560, height: 150 },
  );

  const honorStep = stepper({
    id: 'py-x29-step',
    name: '知识地图四步回顾',
    x: 1264,
    y: 688,
    width: 560,
    height: 200,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'py_x29_step',
    steps: [
      { id: 'py-x29-step-1', title: '条件判断', desc: '比较与逻辑', icon: 'zap' },
      { id: 'py-x29-step-2', title: '分支选择', desc: 'if / elif / else', icon: 'layers' },
      { id: 'py-x29-step-3', title: '循环重复', desc: 'for / while', icon: 'refresh' },
      { id: 'py-x29-step-4', title: '综合应用', desc: '拆解与调试', icon: 'trophy' },
    ],
    style: {
      accent: C.yellowDeep,
      doneColor: C.mintDark,
      lineColor: '#C7D2E1',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: '#F5F8FC',
      borderColor: C.line,
      titleSize: 16,
      descSize: 12,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const honorConfetti = effect({
    id: 'py-x29-effect',
    name: '技能全点亮通关彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.yellow, C.mint, C.sky, C.coral, '#FFFFFF'],
    count: 90,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const nav = navPair('py-x29', 'py-x28', 'py-summary');
  const hint = extHint('py-x29', '依次点击三张技能卡的「点亮」按钮 → 全部点亮解锁通关彩带 → 完成综合选择题 → 前往第 30 页');
  const audioBtn = extAudioBtn('py-x29');
  const ft = footer('py-x29', 'Python 入门：条件与循环 · 第 29 页 / 共 30 页 · 终极演练 ⑤ · 学习成果盘点：点亮三项技能，解锁通关彩带');

  add(
    p,
    hd.bar,
    hd.kicker,
    hd.title,
    hd.num,
    hd.rule,
    lead,
    ...skillCards,
    resetBtn,
    countText,
    tipsText,
    honorQuiz,
    mottoFlip,
    nextCard,
    banner,
    honorStep,
    honorConfetti,
    ...nav,
    hint,
    audioBtn,
    ft.rule,
    ft.label,
  );

  skillButtons.forEach((button, index) => {
    const key = skillSpecs[index].key;
    interact(button, 'click', [
      act.branch(
        when(`py_x29_lit${key}`, 'eq', '0'),
        [
          act.setVar(`py_x29_lit${key}`, '1'),
          act.addVar('py_x29_checks', '1'),
          act.hide(`py-x29-off-${key}`, 'fade'),
          act.show(`py-x29-on-${key}`, 'pop'),
          act.branch(
            when('py_x29_checks', 'gte', '3'),
            [act.hide('py-x29-effect', 'none'), act.show('py-x29-effect', 'none'), act.audio('py-audio-success', false)],
            [act.audio('py-audio-click', false)],
          ),
        ],
        [act.audio('py-audio-click', false)],
      ),
    ]);
    interact(button, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
    addPressFeedback(button);
  });

  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.setVar('py_x29_checks', '0'),
    act.setVar('py_x29_lit1', '0'),
    act.setVar('py_x29_lit2', '0'),
    act.setVar('py_x29_lit3', '0'),
    act.hide('py-x29-on-1', 'fade'),
    act.show('py-x29-off-1', 'fade'),
    act.hide('py-x29-on-2', 'fade'),
    act.show('py-x29-off-2', 'fade'),
    act.hide('py-x29-on-3', 'fade'),
    act.show('py-x29-off-3', 'fade'),
    act.hide('py-x29-effect', 'fade'),
    act.resetPage(),
    act.audio('py-audio-click', false),
  ]);
  interact(resetBtn, 'doubleClick', [act.audio('py-audio-sparkle', false)]);
  addPressFeedback(resetBtn);

  interact(nextGoto, 'click', [act.goto('py-summary')]);
  interact(nextGoto, 'doubleClick', [act.audio('py-audio-click', false)]);
  addPressFeedback(nextGoto);

  interact(p, 'pageEnter', [
    act.setVar('py_x29_checks', '0'),
    act.setVar('py_x29_lit1', '0'),
    act.setVar('py_x29_lit2', '0'),
    act.setVar('py_x29_lit3', '0'),
    act.hide('py-x29-on-1', 'none'),
    act.show('py-x29-off-1', 'none'),
    act.hide('py-x29-on-2', 'none'),
    act.show('py-x29-off-2', 'none'),
    act.hide('py-x29-on-3', 'none'),
    act.show('py-x29-off-3', 'none'),
    act.hide('py-x29-effect', 'none'),
  ]);
  extKeys(p);

  extEnter([
    [hd.kicker, 'fadeIn', 0, 460],
    [hd.title, 'riseIn', 60, 560],
    [lead, 'fadeIn', 120, 440],
    [skillCards[0], 'slideInLeft', 160, 560],
    [skillCards[1], 'slideInLeft', 200, 560],
    [skillCards[2], 'slideInLeft', 240, 560],
    [honorQuiz, 'zoomIn', 220, 620],
    [nextCard, 'slideInRight', 260, 580],
    [banner, 'riseIn', 300, 520],
    [honorStep, 'slideInRight', 360, 580],
    [mottoFlip, 'riseIn', 320, 520],
    [resetBtn, 'zoomIn', 400, 480],
    [countText, 'fadeIn', 420, 440],
    [tipsText, 'fadeIn', 440, 440],
    [hd.num, 'fadeIn', 180, 420],
    [nav[0], 'fadeIn', 480, 420],
    [nav[1], 'fadeIn', 520, 420],
    [audioBtn, 'fadeIn', 560, 420],
  ]);
  extHoverLift(mottoFlip);

  richNotes(p, {
    minutes: 2,
    script:
      '最后一站的盘点时间！左边有三张技能卡片，请大家对照自己的收获逐一点亮。技能一是条件判断：能读懂条件表达式，写出 if、elif、else 分支；技能二是循环控制：能用 for 和 while 重复执行，会用 break 和 continue；技能三是拆解调试：能把生活任务拆成伪代码，会读报错并检查缩进和冒号。每点一次「点亮」，右上角的徽标会变成绿色的「已点亮」，下面的计数也会增加；三项全部点亮后，右上方的「通关彩蛋」会解锁，同时屏幕上会撒出彩带。如果点错了或者想重新自检，点「重新自检」就能清空记录。接着请看中间的综合判断题：下面关于循环的说法哪一句正确？逐项分析：range 不包含终点，所以第二句错；break 会结束整个循环，跳过本轮的是 continue，所以第三句错；循环体里必须更新变量让条件有机会变成 False，所以第四句错；正确的第一句是——while 循环的条件要能在循环中变成 False。最后看一眼下面的知识地图和下一站卡片，点「直接去小结」或者「下一页」，我们在第 30 页课堂小结见！',
    goal: '通过点亮三项技能自查本课收获，完成一道综合判断题查漏补缺，并了解下一站课堂小结。',
    points: [
      '三项核心技能：条件判断、循环控制、拆解调试，逐一点亮自查。',
      '全部点亮后解锁通关彩蛋与彩带，可随时「重新自检」清空记录。',
      'while 循环的条件要能在循环中变成 False；range 不含终点；break 结束循环、continue 跳过本轮。',
      '知识地图四步：条件判断 → 分支选择 → 循环重复 → 综合应用。',
    ],
    question: '三项技能里，你觉得自己最拿手的是哪一项？哪一项还需要多练？',
    answer: '开放回答。可以结合课堂体验说明，例如「打地鼠里理解了整除和计数，但 while 的变量更新还不够熟练」，对应复习第 6 页和第 26 页。',
    operation: '依次点击三张技能卡的「点亮」按钮，观察徽标和计数变化，全部点亮解锁彩带；点「重新自检」清空记录；完成综合选择题；点「直接去小结」跳到第 30 页。',
    transition: '三项技能全部盘点完毕！下一站第 30 页，我们回顾整节课的知识地图，并布置分层作业。',
    board: '成果盘点：条件判断 + 循环控制 + 拆解调试；while 条件要能变 False；range 含头不含尾；break 结束循环、continue 跳过本轮。',
  });

  return p;
}

// ---------------------------------------------------------------- 模板工厂
/** 创建「Python 入门：条件与循环」内置模板项目 */
export function createPythonBasicsTemplate(): Project {
  const project = makeProject({
    name: 'Python 入门：条件与循环',
    description:
      '面向初中信息技术编程入门课堂的互动课件模板：深蓝黑代码编辑器底色搭配 Python 黄与薄荷绿，30 页（约 72 分钟）从生活中的判断情境讲到条件表达式、if / elif / else 分支、for 与 while 循环及 break / continue，包含成绩等级评定、九九乘法表、调试排错与六关闯关练习，并扩展出「代码闯关营」「生活中的程序」「终极挑战与复盘」三个新章节：打地鼠算术计数、快问快答擂台、代码拼图、Bug 猎人、循环追踪滑块、智能红绿灯、游戏帧循环、成绩统计、素数与闰年、伪代码拆解、限时 BOSS 战、易错门诊、折半查找、学习打卡提醒器与技能盘点等 19 页新内容，最后以课堂小结与分层作业收尾；覆盖全部 21 类节点与交互动作，内嵌 3 张原创 SVG 图示、3 段 WAV 提示音与多组游戏化徽章、学习路径，示例数据均可直接在课堂演示中修改。',
    templateId: 'python-basics',
    pages: [
      buildCoverPage(),
      buildJudgePage(),
      buildConditionPage(),
      buildIfPage(),
      buildForPage(),
      buildWhilePage(),
      buildGradePage(),
      buildMulPage(),
      buildDebugPage(),
      buildArenaPage(),
      buildExtCh5Page(),
      buildExtMole1Page(),
      buildExtMole2Page(),
      buildExtQuickQuizPage(),
      buildExtPuzzlePage(),
      buildExtBugHunterPage(),
      buildExtTrackerPage(),
      buildExtCh6Page(),
      buildExtTrafficPage(),
      buildExtGameLoopPage(),
      buildExtStatsPage(),
      buildExtMathPage(),
      buildExtDecomposePage(),
      buildExtCh7Page(),
      buildExtBossPage(),
      buildExtClinicPage(),
      buildExtAlgoPage(),
      buildExtPlanPage(),
      buildExtHonorPage(),
      buildSummaryPage(),
    ],
    variables: vars(
      ['py_times', '5'],
      ['py_level', '基础'],
      ['py_guess_msg', '还没猜呢，先点一个数字试试'],
      ['py_attempt', '0'],
      ['py_guess_val', '0'],
      ['py_score', '0'],
      ['py_step', '0'],
      ['py_tips_open', 'false'],
      ['py_q_compare', ''],
      ['py_q_if', ''],
      ['py_q_while', ''],
      ['py_q_grade', ''],
      ['py_q_mul', ''],
      ['py_q_debug', ''],
      ['py_q_arena1', ''],
      ['py_q_arena2', ''],
      ['py_q_vote', ''],
      ['py_blank_cond', ''],
      ['py_blank_while', ''],
      ['py_blank_grade', ''],
      ['py_blank_arena1', ''],
      ['py_blank_arena2', ''],
      ['py_match_ops', ''],
      ['py_match_err', ''],
      ['py_match_final', ''],
      ['py_sort_while', ''],
      ['py_sort_final', ''],
      ['py_x11_step', '0'],
      ['py_x12_hits', '0'],
      ['py_x13_hits', '0'],
      ['py_x14_round', '1'],
      ['py_x14_score', '0'],
      ['py_x14_pick', 'none'],
      ['py_x14_msg', '第 1 题：看清题目与代码，点击 A / B / C 作答。'],
      ['py_x14_state', 'ready'],
      ['py_x15_sort', ''],
      ['py_x15_step', '0'],
      ['py_x15_quiz', ''],
      ['py_x16_quiz', ''],
      ['py_x16_fill', ''],
      ['py_x17_n', '5'],
      ['py_x17_blank', ''],
      ['py_x18_step', '0'],
      ['py_x19_light', 'red'],
      ['py_x19_switches', '0'],
      ['py_x19_quiz', ''],
      ['py_x20_fps', '60'],
      ['py_x20_quiz', ''],
      ['py_x21_quiz', ''],
      ['py_x22_match', ''],
      ['py_x22_fill', ''],
      ['py_x22_quiz', ''],
      ['py_x22_step', '0'],
      ['py_x23_sort', ''],
      ['py_x23_quiz', ''],
      ['py_x23_step', '0'],
      ['py_x25_quiz1', ''],
      ['py_x25_blank', ''],
      ['py_x25_sort', ''],
      ['py_x25_match', ''],
      ['py_x25_msg', '完成后点「宣布通关」'],
      ['py_x26_match', ''],
      ['py_x26_quiz', ''],
      ['py_x27_n', '100'],
      ['py_x27_step', '0'],
      ['py_x27_quiz', ''],
      ['py_x28_sort', ''],
      ['py_x28_quiz', ''],
      ['py_x28_step', '0'],
      ['py_x28_msg', '排好伪代码后点「提交我的计划」'],
      ['py_x29_checks', '0'],
      ['py_x29_lit1', '0'],
      ['py_x29_lit2', '0'],
      ['py_x29_lit3', '0'],
      ['py_x29_quiz', ''],
      ['py_x29_step', '0'],
    ),
    assets: buildPythonAssets(),
  });

  // 游戏化后处理：代码训练营小机的一天玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'tech',
    findPages: ['py-x16'],
    badges: [
      badge('badge-py-trainee', '见习训练师', '连续 2 题首次作答正确', 'cpu', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-py-cond', '条件达人', '4 题以上首答正确率 80%', 'zap', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 4 }),
      badge('badge-py-loop', '循环高手', '3 题无提示全对', 'refresh', { kind: 'noHintPerfect', minQuestions: 3 }),
      badge('badge-py-star', '代码新星', '累计表现分达到 700', 'star', { kind: 'scoreAtLeast', points: 700 }),
      badge('badge-py-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-py-debug', '调试侦探', '经验等级达到 Lv.3', 'search', { kind: 'levelAtLeast', level: 3 }),
      badge('badge-py-master', '训练营大师', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-py-1', '条件判断', 'py-cond'),
      pathNode('lp-py-2', 'if 分支', 'py-if'),
      pathNode('lp-py-3', 'for 循环', 'py-for'),
      pathNode('lp-py-4', '循环迷宫', 'py-while'),
      pathNode('lp-py-5', '成绩等级', 'py-grade'),
      pathNode('lp-py-6', '调试诊所', 'py-debug'),
      pathNode('lp-py-7', '闯关练习', 'py-arena'),
    ],
    chapters: {
      'py-judge': { index: '01', total: '07', title: '训练营报到', subtitle: '判断信号灯与条件入门' },
      'py-cond': { index: '02', total: '07', title: '条件门', subtitle: '条件表达式与比较运算符' },
      'py-while': { index: '03', total: '07', title: '循环迷宫', subtitle: 'for 与 while 循环' },
      'py-arena': { index: '04', total: '07', title: '六关竞技场', subtitle: '综合闯关检验代码能力' },
      'py-x11': { index: '05', total: '07', title: '代码闯关营', subtitle: '打地鼠、快问快答与代码拼图' },
      'py-x18': { index: '06', total: '07', title: '生活中的程序', subtitle: '红绿灯、游戏帧循环与成绩统计' },
      'py-x24': { index: '07', total: '07', title: '终极挑战与复盘', subtitle: '限时闯关、错题复盘与算法初识' },
    },
    transitions: {
      'py-if': 'zoom',
      'py-for': 'circle',
      'py-grade': 'cube',
      'py-mul': 'slideRight',
      'py-debug': 'wipe',
      'py-x12': 'slideUp',
      'py-x13': 'slideDown',
      'py-x14': 'push',
      'py-x15': 'flip',
      'py-x16': 'zoom',
      'py-x17': 'slideRight',
      'py-x19': 'slideLeft',
      'py-x20': 'cube',
      'py-x21': 'slideDown',
      'py-x22': 'circle',
      'py-x23': 'flip',
      'py-x25': 'wipe',
      'py-x26': 'blinds',
      'py-x27': 'push',
      'py-x28': 'slideUp',
      'py-x29': 'slideLeft',
    },
    goalCard: {
      title: '目标：从小机训练营到代码闯关王',
      points: ['读懂条件与循环', '玩转打地鼠与快问快答', '限时闯关一次答对'],
      minutes: 72,
      rewardPreview: '代码训练师徽章',
    },
    hook: { text: '机器人小机卡住了，怎样教它做选择？', x: 1240, y: 896, width: 580, height: 64 },
  });
  return project;
}
