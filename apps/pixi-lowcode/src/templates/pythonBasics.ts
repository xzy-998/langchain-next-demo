/**
 * 内置模板：Python 入门：条件与循环
 *
 * 初中信息技术编程入门互动课件：深蓝黑代码编辑器底色、Python 黄与薄荷绿点缀，
 * 11 页从生活中的判断情境出发，依次讲清条件表达式、if / elif / else 分支、
 * for 循环、while 循环与 break / continue，再完成成绩等级评定、九九乘法表两个综合案例，
 * 最后进入调试排错、六关闯关练习与课堂小结。
 * 覆盖全部 21 类节点、全部节点事件与页面事件、全部交互动作，
 * 并内嵌 3 张原创 SVG 图示与 3 段 WAV 提示音；示例数据仅用于课堂教学演示。
 */

import type { ButtonNode, Page, Project, SceneNode, TextNode } from '@/shared/types';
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
    '封面',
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
    y: 720,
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
    text: '01 / 11',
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
    text: '本课共 11 页 · 约 34 分钟 · 3 张原创 SVG 图示 · 3 段内嵌提示音',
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
    tip: '本课共 11 页：1 封面 → 2 判断入门 → 3 条件表达式 → 4 if / elif / else → 5 for 循环 → 6 while 循环 → 7 成绩等级 → 8 九九乘法表 → 9 调试排错 → 10 六关闯关 → 11 课堂小结。',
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
      '同学们好，欢迎来到《Python 入门：条件与循环》。前面我们已经认识了变量和 print 输出，今天要学的是让程序「会思考、会重复」的两件法宝——条件和循环。请看右侧的代码窗口：第 3 行 if score >= 60 就是判断，第 5 行 for i in range(1, 4) 就是循环，程序运行后在终端里打印出「及格」和三次「第几次」。这一课一共 11 页，大约 34 分钟，我们会从生活中的红绿灯讲起，一步步写出成绩等级评定和九九乘法表，最后还有调试排错和六关闯关。点击「开始学习」或按数字键 1 进入下一页；投影上课时点「全屏演示」或按 F 键；点「提示音」可以试听课堂反馈音。',
    goal: '建立对「判断」与「循环」的直观认识，了解本课 11 页的学习路线与课堂互动方式。',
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
  const hd = header('py-jg', { kicker: '第 2 页 · 生活情境与判断', title: '程序怎样「做判断」？', num: '02 / 11' });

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
  const ft = footer('py-jg', 'Python 入门：条件与循环 · 第 2 页 / 共 11 页 · 生活情境里的条件判断 · 按 F 全屏、按 1 进入下一页');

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
  const hd = header('py-cd', { kicker: '第 3 页 · 条件表达式', title: '用比较运算符写出条件', num: '03 / 11' });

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
  const ft = footer('py-cd', 'Python 入门：条件与循环 · 第 3 页 / 共 11 页 · 条件表达式与比较运算符 · 按 H 可查看本页速记卡');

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
  const hd = header('py-if', { kicker: '第 4 页 · 分支结构', title: 'if / elif / else：让程序走不同的路', num: '04 / 11' });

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
  const ft = footer('py-if', 'Python 入门：条件与循环 · 第 4 页 / 共 11 页 · if / elif / else 分支结构 · 按 H 可查看本页速记卡');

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
  const hd = header('py-for', { kicker: '第 5 页 · for 循环', title: 'for 循环：把一件事重复做 N 次', num: '05 / 11' });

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
  const ft = footer('py-for', 'Python 入门：条件与循环 · 第 5 页 / 共 11 页 · for 循环与 range 序列 · 按 H 可查看本页速记卡');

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
  const hd = header('py-wh', { kicker: '第 6 页 · while 循环与跳转', title: 'while 循环：条件为真就继续', num: '06 / 11' });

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
  const ft = footer('py-wh', 'Python 入门：条件与循环 · 第 6 页 / 共 11 页 · while 循环与 break / continue · 按 H 可查看本页速记卡');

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
  const hd = header('py-gr', { kicker: '第 7 页 · 综合案例 ①', title: '成绩等级评定：把分支用起来', num: '07 / 11' });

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
  const ft = footer('py-gr', 'Python 入门：条件与循环 · 第 7 页 / 共 11 页 · 综合案例 ① 成绩等级评定 · 按 H 可查看本页速记卡');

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
  const hd = header('py-mul', { kicker: '第 8 页 · 综合案例 ②', title: '嵌套循环：打印九九乘法表', num: '08 / 11' });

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
  const ft = footer('py-mul', 'Python 入门：条件与循环 · 第 8 页 / 共 11 页 · 综合案例 ② 嵌套循环与九九乘法表 · 按 H 可查看本页速记卡');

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
  const hd = header('py-dbg', { kicker: '第 9 页 · 调试与排错', title: '程序报错了？学会读懂错误信息', num: '09 / 11' });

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
  const ft = footer('py-dbg', 'Python 入门：条件与循环 · 第 9 页 / 共 11 页 · 调试与常见错误 · 按 H 可查看本页速记卡');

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
    '闯关练习',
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

  const hd = header('py-ar', { kicker: '第 10 页 · 六关闯关', title: '闯关练习：把判断与循环用起来', num: '10 / 11' });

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
  const nav = navPair('py-ar', 'py-debug', 'py-summary', { prevX: 96, nextX: 252, nextWidth: 184 });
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

  const ft = footer('py-ar', 'Python 入门：条件与循环 · 第 10 页 / 共 11 页 · 六关闯关练习 · 答对一题点一次「答对 +1 分」，满 3 分提交通关');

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
  interact(p, 'keyDown', [act.goto('py-summary')], { key: '9' });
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
    transition: '闯关结束，我们把今天学过的判断与循环做一个总结，并布置分层作业。',
    board: '六关要点：> 与 >=；while 要更新变量；range 终点加 1；报错看类型；循环先初始化再累加。',
  });

  return p;
}

// ---------------------------------------------------------------- 第 11 页：课堂小结与分层作业
function buildSummaryPage(): Page {
  const p = page(
    'py-summary',
    '课堂小结与分层作业',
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

  const hd = header('py-sm', { kicker: '第 11 页 · 课堂小结', title: '把判断与循环装进口袋', num: '11 / 11', dark: true });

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
  interact(prevBtn, 'click', [act.goto('py-arena')]);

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
    text: '本节学习完成 · 共 11 页',
    style: { fontSize: 18, fontWeight: 600, color: C.onDarkMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const ft = footer('py-sm', 'Python 入门：条件与循环 · 第 11 页 / 共 11 页 · 课堂小结与分层作业 · 谢谢同学们，下课！', true);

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

// ---------------------------------------------------------------- 模板工厂
/** 创建「Python 入门：条件与循环」内置模板项目 */
export function createPythonBasicsTemplate(): Project {
  const project = makeProject({
    name: 'Python 入门：条件与循环',
    description:
      '面向初中信息技术编程入门课堂的互动课件模板：深蓝黑代码编辑器底色搭配 Python 黄与薄荷绿，11 页从生活中的判断情境讲到条件表达式、if / elif / else 分支、for 与 while 循环及 break / continue，包含成绩等级评定与九九乘法表两个综合案例、调试排错、六关闯关练习与分层作业；覆盖全部 21 类节点、全部节点与页面事件、全部交互动作，内嵌 3 张原创 SVG 图示与 3 段 WAV 提示音，代码示例与示例数据均可直接在课堂演示中修改。',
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
    ),
    assets: buildPythonAssets(),
  });

  // 游戏化后处理：代码训练营小机的一天玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'tech',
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
      'py-judge': { index: '01', total: '04', title: '训练营报到', subtitle: '判断信号灯与条件入门' },
      'py-cond': { index: '02', total: '04', title: '条件门', subtitle: '条件表达式与比较运算符' },
      'py-while': { index: '03', total: '04', title: '循环迷宫', subtitle: 'for 与 while 循环' },
      'py-arena': { index: '04', total: '04', title: '六关竞技场', subtitle: '综合闯关检验代码能力' },
    },
    transitions: {
      'py-if': 'zoom',
      'py-for': 'circle',
      'py-grade': 'cube',
      'py-mul': 'slideRight',
      'py-debug': 'wipe',
    },
    goalCard: {
      title: '目标：帮小机闯过六关',
      points: ['读懂条件表达式', '补全循环代码', '闯关练习一次答对'],
      minutes: 34,
      rewardPreview: '代码训练师徽章',
    },
    hook: { text: '机器人小机卡住了，怎样教它做选择？', x: 1240, y: 896, width: 580, height: 64 },
  });
  return project;
}
