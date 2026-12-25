import type { GameConfig } from './types.ts';
import { isValidGameId, normalizeGameConfig } from './schema.ts';
import { getCombatStyle, getGameplayMode } from './modes.ts';
import { formatModifierList } from './daily.ts';
import { DEFAULT_KEY_BINDINGS, keyLabel, saveTextFile } from './prefs.ts';

// 转义需要写入 HTML 文本或属性的特殊字符。
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// 将 24 位整数颜色转换为 #rrggbb 文本。
function hexColor(value: number): string {
  return `#${Math.max(0, Math.min(0xffffff, Math.round(value))).toString(16).padStart(6, '0')}`;
}

export type HtmlExportMode = 'full' | 'lite';

export interface HtmlExportOptions {
  coverDataUrl?: string | null;
  mode?: HtmlExportMode;
  engineGzipBase64?: string;
}

export interface HtmlExportResult {
  fileName: string;
  bytes: number;
  gzipBytes: number | null;
  mode: HtmlExportMode;
  canceled?: boolean;
  path?: string;
}

// 将引擎文本 gzip 压缩并编码为 base64，供轻量导出内嵌并在浏览器端解压执行。
async function compressEngineGzipBase64(engine: string): Promise<string> {
  if (typeof CompressionStream === 'undefined') throw new Error('当前环境不支持压缩引擎');
  const bytes = new TextEncoder().encode(engine);
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
  const compressed = new Uint8Array(await new Response(stream).arrayBuffer());
  let binary = '';
  const step = 0x8000;
  for (let offset = 0; offset < compressed.length; offset += step) {
    binary += String.fromCharCode(...compressed.subarray(offset, offset + step));
  }
  return btoa(binary);
}

// 格式化文件大小为便于阅读的 KB / MB 文本。
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

// 生成 SVG 分享封面：包含主题配色、作品标题、玩法与流派标签。
export function buildCoverSvg(config: GameConfig): string {
  const normalized = normalizeGameConfig(config);
  const title = escapeHtml(normalized.meta.title || '余烬裂隙');
  const taglineRaw = normalized.meta.tagline || '动作 RPG';
  const tagline = escapeHtml(taglineRaw);
  const glyph = escapeHtml((normalized.meta.title || '烬').slice(0, 1));
  const mode = getGameplayMode(normalized.rules.mode);
  const style = getCombatStyle(normalized.rules.combatStyle);
  const bg = hexColor(normalized.theme.background);
  const accent = hexColor(normalized.theme.accent);
  const bright = hexColor(normalized.theme.accentBright);
  const ember = hexColor(normalized.theme.ember);
  const teal = hexColor(normalized.theme.teal);
  const titleChars = Array.from(normalized.meta.title || '余烬裂隙').length;
  const ts = titleChars <= 5 ? 128 : titleChars <= 9 ? 96 : Math.max(44, Math.floor(680 / titleChars));
  const titleFit = titleChars > 8 ? ' textLength="680" lengthAdjust="spacingAndGlyphs"' : '';
  const taglineChars = Math.max(1, Array.from(taglineRaw).length);
  const taglineSize = Math.min(28, Math.max(16, Math.floor(680 / taglineChars)));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="bg" cx="62%" cy="42%" r="82%">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.24"/>
      <stop offset="0.48" stop-color="${ember}" stop-opacity="0.1"/>
      <stop offset="1" stop-color="${bg}"/>
    </radialGradient>
    <linearGradient id="line" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.9"/>
      <stop offset="1" stop-color="${teal}" stop-opacity="0.1"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="${bg}"/>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <g opacity="0.32" stroke="${accent}" fill="none">
    <circle cx="930" cy="310" r="210" stroke-width="2"/>
    <circle cx="930" cy="310" r="156" stroke-width="1.4" stroke-dasharray="16 14"/>
    <circle cx="930" cy="310" r="94" stroke-width="1.2"/>
  </g>
  <rect x="930" y="196" width="228" height="228" rx="14" transform="rotate(45 1044 310)" fill="${accent}" fill-opacity="0.14" stroke="${bright}" stroke-opacity="0.55" stroke-width="2"/>
  <text x="1044" y="350" text-anchor="middle" font-family="STKaiti, KaiTi, serif" font-size="122" font-weight="700" fill="${bright}">${glyph}</text>
  <rect x="70" y="74" width="66" height="4" fill="${accent}"/>
  <text x="154" y="84" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="20" letter-spacing="5" fill="${accent}">${escapeHtml(normalized.meta.overline || '小游戏工坊')}</text>
  <text x="66" y="282" font-family="STKaiti, KaiTi, serif" font-size="${ts}" font-weight="700" letter-spacing="6" fill="${bright}"${titleFit}>${title}</text>
  <text x="72" y="346" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="${taglineSize}" letter-spacing="3" fill="#e5dece">${tagline}</text>
  <rect x="70" y="378" width="640" height="2" fill="url(#line)"/>
  <text x="72" y="430" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="21" fill="${accent}">玩法 · ${escapeHtml(mode.name)}   流派 · ${escapeHtml(style.name)}</text>
  <text x="72" y="470" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="19" fill="#93a0b7">${escapeHtml(mode.tagline)} · ${escapeHtml(style.tagline)}</text>
  <text x="72" y="566" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="16" letter-spacing="2" fill="#7a869d">${escapeHtml(normalized.meta.heroName)} · ${escapeHtml(normalized.meta.heroRole)} · 单文件离线运行</text>
</svg>`;
}

// 生成小尺寸站点图标 SVG，用于导出 HTML 的 favicon。
function buildIconSvg(config: GameConfig): string {
  const normalized = normalizeGameConfig(config);
  const glyph = escapeHtml((normalized.meta.title || '烬').slice(0, 1));
  const bg = hexColor(normalized.theme.background);
  const accent = hexColor(normalized.theme.accent);
  const bright = hexColor(normalized.theme.accentBright);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${bg}"/><rect x="10" y="10" width="44" height="44" rx="8" transform="rotate(45 32 32)" fill="${accent}" fill-opacity="0.25" stroke="${bright}" stroke-width="2"/><text x="32" y="43" text-anchor="middle" font-family="STKaiti, KaiTi, serif" font-size="32" font-weight="700" fill="${bright}">${glyph}</text></svg>`;
}

// 战斗流派的精简提示，用于导出的操作说明面板。
const STYLE_GUIDE_LINES: Record<GameConfig['rules']['combatStyle'], string> = {
  ember: '烬刃流派攻守均衡，升级时从三项恩赐中强化构筑。',
  frost: '霜刃命中附带霜冻减速，适合风筝拉扯与守护核心。',
  storm: '雷刃攻速更快并触发连锁闪电，焚天斩分裂为三道剑气。',
  shadow: '影刃冲刺会穿过敌人造成伤害并标记破绽，普攻对被标记目标暴击率大幅提升。',
  bow: '灵弓普攻自动瞄准最近敌人射出灵箭，保持三段连射节奏，适合风筝与远程补防。',
};

// 根据规则开关生成当前玩法真正生效的要点说明，避免写入已关闭的机制。
function buildModeGuideLines(normalized: GameConfig): string[] {
  const rules = normalized.rules;
  const lines: string[] = [];
  const killStep = `每 ${rules.killStreakStep} 杀触发连杀赏金`;
  if (rules.mode === 'bossrush') {
    lines.push(`共 ${normalized.waves.length} 波首领连战，连续击败全部首领即可通关。`);
    const tail = rules.bossRushBlessingEnabled ? '并获得随机连战祝福。' : '不额外赠送连战祝福。';
    lines.push(`击败首领回复 ${Math.round(rules.bossRushHealPct * 100)}% 生命，${tail}`);
  } else if (rules.mode === 'defense') {
    lines.push(`共 ${normalized.waves.length} 波围攻，守住中央核心并撑过全部波次即可获胜。`);
    if (rules.towerCount > 0) {
      const towerStyle = rules.towerKindsEnabled
        ? rules.towerKindMode === 'rapid'
          ? '全快速塔'
          : rules.towerKindMode === 'cannon'
            ? '全重炮塔'
            : rules.towerKindMode === 'frost'
              ? '全冰霜塔'
              : '快速 / 重炮 / 冰霜三系轮换'
        : '基础单发炮塔';
      lines.push(`${rules.towerCount} 座防御塔自动协防（${towerStyle}）。`);
    } else {
      lines.push('未布置防御塔，需要依靠主角手动拦截来敌。');
    }
    lines.push(rules.coreRepairEnabled ? '清空波次与击败首领可修复核心，注意回防拦截。' : '核心不会自动修复，注意回防拦截。');
  } else if (rules.mode === 'survival') {
    lines.push(`在 ${rules.survivalSeconds} 秒倒计时内顶住递增敌潮，坚持到归零即获胜。`);
    if (rules.survivalSupplyEnabled) lines.push(`每 ${rules.survivalSupplyInterval} 秒会有空投补给，拾取血包与金币。`);
    if (rules.survivalEliteSurgeEnabled) lines.push(`生存进度达到 ${Math.round(rules.survivalEliteAtPct * 100)}% 时会出现精英潮。`);
    lines.push(rules.survivalBarrageEnabled ? '留意场地边缘交替释放的环形与扇形弹幕。' : '本玩法不释放边缘弹幕，专注走位清理敌潮。');
  } else if (rules.mode === 'bounty') {
    lines.push(`共 ${rules.bountyContracts} 份契约，每份限时 ${rules.bountySeconds} 秒猎杀 ${rules.bountyTargets} 个精英悬赏目标。`);
    if (rules.bountyModifierEnabled) lines.push('悬赏目标会带有轮换契约词缀，留意属性变化。');
    lines.push(rules.bountyLootEnabled ? '完成契约会回复生命，并掉落金币与高稀有装备。' : '完成契约会回复生命并推进下一份契约。');
  } else if (rules.mode === 'escort') {
    lines.push(`护送灵火沿路径前行 ${rules.escortDuration} 秒抵达终点即获胜，灵火生命归零则失败。`);
    lines.push(`灵火生命 ${Math.round(rules.escortFlameHp)}，敌人会绕过主角直扑灵火，每 ${rules.escortSpawnInterval} 秒补充一批敌潮。`);
  } else if (rules.mode === 'capture') {
    lines.push(`在 ${rules.captureTimeLimit} 秒内占领全部 ${rules.captureZones} 处据点即可获胜。`);
    lines.push(`站进半径 ${Math.round(rules.captureRadius)} 的阵眼读条 ${rules.captureSeconds} 秒；阵内有敌人时进度暂停，离开后缓慢回落。`);
  } else if (rules.mode === 'gate') {
    const lastWave = normalized.waves[normalized.waves.length - 1];
    const finalBoss = Boolean(lastWave && lastWave.entries.some((entry) => entry.type.startsWith('boss-')));
    lines.push(finalBoss ? '逐波清理敌潮，击败最终波首领即可通关。' : '逐波清理敌潮，清空全部波次即可通关。');
    lines.push(`每清空一波开启 ${rules.gateChoices} 选 1 命运之门${rules.gateCurseEnabled ? '，其中可能混入血誓诅咒之门' : ''}。`);
  } else if (rules.mode === 'challenge') {
    const lastWave = normalized.waves[normalized.waves.length - 1];
    const finalBoss = Boolean(lastWave && lastWave.entries.some((entry) => entry.type.startsWith('boss-')));
    lines.push(`限时 ${rules.challengeSeconds} 秒：${finalBoss ? '清空全部波次并击败最终首领' : '清空全部波次'}即可通关，倒计时归零即失败。`);
    const mods = formatModifierList(rules.challengeModifierIds);
    lines.push(mods ? `挑战词缀：${mods}。` : '本挑战未附加额外词缀。');
    lines.push('通关评级按剩余时间评定：S 级需剩余 50% 以上，A 级 30%，B 级 15%，其余为 C 级。');
  } else if (rules.mode === 'endless') {
    lines.push(`共 ${normalized.waves.length} 波为一轮，循环往复、永不终结；角色倒下即结算本局波次。`);
    const cycleParts: string[] = [];
    if (rules.endlessExtraPerCycle > 0) cycleParts.push(`在每个普通出怪组中追加 ${rules.endlessExtraPerCycle} 只敌人并略微收紧出怪间隔`);
    if (rules.endlessElitePerCycle > 0) cycleParts.push(`额外追加 ${rules.endlessElitePerCycle} 名精英`);
    lines.push(
      cycleParts.length > 0
        ? `从第 2 轮起，每进入新一轮，每波都会${cycleParts.join('、')}；敌人随波次编号持续增强。`
        : '从第 2 轮起波次编排不再追加敌人，但敌人随波次编号持续增强。',
    );
    if (rules.endlessBossEnabled) {
      const lastWave = normalized.waves[normalized.waves.length - 1];
      const baseHasBoss = Boolean(lastWave && lastWave.entries.some((entry) => entry.type.startsWith('boss-')));
      lines.push(
        baseHasBoss
          ? '编排末波已有首领；从第 2 轮起，每轮末波还会同场追加一位轮换首领，首领随波次增强。'
          : '每轮末波追加一位轮换首领（首轮末波即会登场），六位首领按固定顺序逐轮轮换，首领随波次增强。',
      );
    }
  } else {
    const lastWave = normalized.waves[normalized.waves.length - 1];
    const finalBoss = Boolean(lastWave && lastWave.entries.some((entry) => entry.type.startsWith('boss-')));
    lines.push(finalBoss ? '逐波清理敌潮，击败最终波首领即可通关。' : '逐波清理敌潮，清空全部波次即可通关。');
    lines.push('利用波次间隙拾取战利品并调整装备。');
  }
  const waveMode =
    rules.mode === 'standard' ||
    rules.mode === 'defense' ||
    rules.mode === 'bossrush' ||
    rules.mode === 'gate' ||
    rules.mode === 'challenge' ||
    rules.mode === 'endless';
  if (waveMode && rules.altarEnabled && rules.mode !== 'gate') {
    lines.push(`每 ${rules.altarInterval} 波清场后出现余烬祭坛，三项祭品随机抽取、即选即生效。`);
  }
  if (rules.eliteAffixEnabled) lines.push('精英怪物随机携带迅捷、护盾、分裂、爆裂、狂怒词缀。');
  if (rules.legendaryAffixEnabled) lines.push('史诗与传说装备可附带传奇词缀与套装，套装 2 / 3 / 5 件逐档激活。');
  if (waveMode && rules.waveEventsEnabled) lines.push('部分波次会随机触发血月来袭、金雨之夜、猎杀令或疾风之夜。');
  if (rules.killStreakEnabled) lines.push(`${killStep}，额外获得金币奖励。`);
  return lines;
}

// 生成导出 HTML 内嵌的操作说明面板内容，键位与玩法要点随配置和默认键位动态生成。
function buildGuideMarkup(config: GameConfig): string {
  const normalized = normalizeGameConfig(config);
  const mode = getGameplayMode(normalized.rules.mode);
  const style = getCombatStyle(normalized.rules.combatStyle);
  const kb = DEFAULT_KEY_BINDINGS;
  const rows: Array<[string, string[]]> = [
    [
      '键鼠操作',
      [
        'WASD / 方向键 移动 · 鼠标瞄准',
        `左键普攻 · ${keyLabel(kb.q)} 裂空斩 · ${keyLabel(kb.e)} 焚天斩 · ${keyLabel(kb.dash)} 闪避`,
        `${keyLabel(kb.inventory)} / Tab 背包 · ${keyLabel(kb.pause)} / P 暂停 · ${keyLabel(kb.mute)} 静音`,
        '以上为默认键位，可在右下角「操控」中自定义鼠标键盘与手柄映射。',
      ],
    ],
    ['触控操作', ['左下虚拟摇杆移动 · 右下攻击 / 技能 / 闪避按钮', '自动瞄准最近敌人 · 右下角「操控」调整按钮大小、透明度与左右手布局']],
    ['手柄操作', ['左摇杆移动 · 右摇杆瞄准（未推右摇杆时沿移动方向）', '默认 RT / RB / A 普攻 · X / LB 裂空 · Y / LT 焚天 · B 闪避', 'Start 暂停 · Back 背包 · 界面中 A 确认（可在「操控」中改键）']],
  ];
  const sections = rows
    .map(([label, lines]) => `<div class="export-guide-section"><div class="export-guide-label">${escapeHtml(label)}</div>${lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('')}</div>`)
    .join('');
  const modeLines = buildModeGuideLines(normalized)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('');
  const storyLines: string[] = [];
  if (normalized.meta.intro.trim()) storyLines.push(`序章：${normalized.meta.intro.trim().replace(/\n+/g, ' / ')}`);
  if (normalized.meta.ending.trim()) storyLines.push(`结局：${normalized.meta.ending.trim().replace(/\n+/g, ' / ')}`);
  const storySection =
    storyLines.length > 0
      ? `<div class="export-guide-section"><div class="export-guide-label">故事</div>${storyLines.map((line) => `<p>${escapeHtml(line)}</p>`).join('')}</div>`
      : '';
  return `<button class="export-guide-toggle" id="export-guide-toggle" type="button" aria-controls="export-guide" aria-expanded="false">操作说明</button>
    <aside class="export-guide" id="export-guide" hidden>
      <div class="export-guide-head"><strong>${escapeHtml(normalized.meta.title || '余烬裂隙')}</strong><span>${escapeHtml(mode.name)} · ${escapeHtml(style.name)}</span></div>
      <p class="export-guide-goal">目标：${escapeHtml(mode.goal)} · ${escapeHtml(style.description)}</p>
      <div class="export-guide-section"><div class="export-guide-label">玩法要点</div>${modeLines}<p>${escapeHtml(STYLE_GUIDE_LINES[normalized.rules.combatStyle])}</p></div>
      ${storySection}
      ${sections}
      <p class="export-guide-tip">提示：按 ${keyLabel(kb.inventory)} 打开背包装备或分解战利品；升级时从三项恩赐中选择一项。</p>
    </aside>`;
}

const CONTROL_DOCK_CSS = `
      .control-dock { position: fixed; bottom: calc(84px + var(--dock-lift, 0px)); right: 12px; z-index: 40; font-size: 12px; }
      .control-dock-toggle { height: 30px; padding: 0 12px; border: 1px solid rgba(237, 191, 112, 0.45); border-radius: 999px; background: rgba(8, 12, 20, 0.72); color: #f0d7a6; font-size: 12px; cursor: pointer; backdrop-filter: blur(6px); }
      .control-dock-toggle:hover, .control-dock-toggle:focus-visible { border-color: #f6c56a; color: #fff1cf; outline: none; }
      .control-dock-panel { display: none; position: absolute; bottom: 38px; right: 0; width: 344px; max-height: min(calc(100vh - 130px - var(--dock-lift, 0px)), 660px); padding: 14px 14px 12px; border: 1px solid rgba(237, 191, 112, 0.36); border-radius: 12px; background: rgba(8, 12, 20, 0.94); box-shadow: 0 14px 40px rgba(0, 0, 0, 0.55); }
      .control-dock-open .control-dock-panel { display: flex; flex-direction: column; }
      .control-dock-head { display: flex; align-items: center; justify-content: space-between; }
      .control-dock-title { font-size: 14px; font-weight: 700; color: #f6c56a; letter-spacing: 1px; }
      .control-dock-close { width: 26px; height: 26px; border: 1px solid rgba(255, 255, 255, 0.16); border-radius: 6px; background: rgba(255, 255, 255, 0.05); color: #f0d7a6; font-size: 16px; line-height: 1; cursor: pointer; }
      .control-dock-close:hover, .control-dock-close:focus-visible { border-color: #f6c56a; color: #fff1cf; outline: none; }
      .control-dock-scroll { margin-top: 4px; overflow-y: auto; padding-right: 4px; }
      .control-section-title { margin-top: 10px; padding-top: 8px; border-top: 1px solid rgba(255, 255, 255, 0.08); font-size: 12px; color: #a9b3c7; letter-spacing: 1px; }
      .control-row { display: flex; align-items: center; justify-content: space-between; margin-top: 8px; }
      .control-label { color: #d9d2c3; font-size: 12px; }
      .control-body { display: flex; align-items: center; justify-content: flex-end; }
      .control-opt-group { display: flex; }
      .control-opt { margin-left: 6px; padding: 4px 10px; border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 999px; background: rgba(255, 255, 255, 0.04); color: #aeb7c9; font-size: 12px; cursor: pointer; }
      .control-opt:hover { border-color: rgba(246, 197, 106, 0.55); color: #f8e4bc; }
      .control-opt-active { border-color: #f6c56a; background: rgba(246, 197, 106, 0.16); color: #ffe2a1; }
      .control-opt-active::before { content: '✓ '; }
      .control-gamepad-status { margin-top: 8px; color: #7df29a; font-size: 12px; }
      .control-gamepad-offline { color: #ff9b86; }
      .control-hint { margin: 8px 0 0; color: #a9b3c7; font-size: 12px; line-height: 1.7; }
      .control-binding-btn { min-width: 84px; min-height: 30px; padding: 4px 10px; border: 1px solid rgba(255, 255, 255, 0.16); border-radius: 8px; background: rgba(255, 255, 255, 0.05); color: #f0d7a6; font-size: 12px; cursor: pointer; }
      .control-binding-btn:hover, .control-binding-btn:focus-visible { border-color: rgba(246, 197, 106, 0.7); outline: none; }
      .control-binding-capturing { border-color: #7df29a; background: rgba(125, 242, 154, 0.12); color: #d9ffe3; }
      .control-range-body { display: flex; align-items: center; }
      .control-range { width: 116px; accent-color: #f6c56a; cursor: pointer; }
      .control-range-value { margin-left: 6px; min-width: 34px; text-align: right; color: #d9d2c3; font-size: 12px; }
      .control-status { margin-top: 5px; min-height: 14px; color: #a9b3c7; font-size: 12px; line-height: 1.5; }
      .control-status-error { color: #ff9b86; }
      .control-reset-btn { margin-top: 12px; width: 100%; min-height: 32px; padding: 6px 10px; border: 1px solid rgba(255, 155, 134, 0.45); border-radius: 8px; background: rgba(255, 155, 134, 0.08); color: #ffb6a3; font-size: 12px; cursor: pointer; }
      .control-reset-btn:hover, .control-reset-btn:focus-visible { border-color: #ff9b86; outline: none; }
      @media (max-width: 720px) { .control-dock { bottom: calc(72px + var(--dock-lift, 0px)); right: 8px; } .control-dock-panel { width: min(344px, calc(100vw - 16px)); max-height: min(calc(100vh - 118px - var(--dock-lift, 0px)), 660px); } .control-opt, .control-binding-btn { min-height: 36px; } }
      @media (pointer: coarse) { .control-dock-toggle, .control-opt, .control-binding-btn, .control-dock-close, .control-reset-btn, .export-guide-toggle { min-height: 44px; touch-action: manipulation; } .control-dock-close { width: 44px; } }
`;

const EXPORT_GUIDE_CSS = `
      [hidden] { display: none !important; }
      .export-guide-toggle { position: fixed; bottom: calc(42px + var(--guide-lift, 0px)); right: 12px; z-index: 39; height: 30px; padding: 0 12px; border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent); border-radius: 999px; background: rgba(8, 12, 20, 0.78); color: var(--accent-bright); font-size: 12px; cursor: pointer; backdrop-filter: blur(6px); }
      .export-guide-toggle:hover, .export-guide-toggle:focus-visible { border-color: var(--accent-bright); outline: none; }
      .export-guide { position: fixed; bottom: calc(80px + var(--guide-lift, 0px)); right: 12px; z-index: 41; width: 340px; max-height: calc(100vh - 96px - var(--guide-lift, 0px)); overflow: auto; padding: 14px 16px; border: 1px solid color-mix(in srgb, var(--accent) 34%, transparent); border-radius: 12px; background: rgba(8, 12, 20, 0.95); color: #d9d2c3; font-size: 12px; line-height: 1.7; box-shadow: 0 14px 40px rgba(0, 0, 0, 0.55); }
      .export-guide-head { display: flex; align-items: baseline; justify-content: space-between; }
      .export-guide-head strong { color: var(--accent-bright); font-size: 15px; letter-spacing: 1px; }
      .export-guide-head span { color: var(--accent); font-size: 12px; }
      .export-guide-goal { margin: 8px 0 0; color: #aeb7c9; }
      .export-guide-section { margin-top: 10px; padding-top: 8px; border-top: 1px solid rgba(255, 255, 255, 0.09); }
      .export-guide-label { color: var(--accent); font-size: 12px; letter-spacing: 2px; }
      .export-guide-section p { margin: 4px 0 0; color: #cfc8b9; }
      .export-guide-tip { margin: 10px 0 0; padding-top: 8px; border-top: 1px solid rgba(255, 255, 255, 0.09); color: #a9b3c7; }
      @media (max-width: 720px) { .export-guide-toggle { bottom: calc(36px + var(--guide-lift, 0px)); right: 8px; } .export-guide { bottom: calc(72px + var(--guide-lift, 0px)); right: 8px; width: min(340px, calc(100vw - 16px)); max-height: calc(100vh - 88px - var(--guide-lift, 0px)); } }
      @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; transition-duration: 0.001ms !important; scroll-behavior: auto !important; } }
`;

// 组装独立运行 HTML，将配置、内联引擎、封面元数据与操作说明合成为单文件。
export function buildStandaloneHtml(config: GameConfig, engine: string, options: HtmlExportOptions = {}): string {
  const normalized = normalizeGameConfig(config);
  const configJson = JSON.stringify(normalized)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  const engineCode = engine.replace(/<\/script/gi, '<\\/script');
  const title = escapeHtml(normalized.meta.title || '余烬裂隙');
  const mark = escapeHtml((normalized.meta.title || '烬').slice(0, 1));
  const bg = hexColor(normalized.theme.background);
  const accent = hexColor(normalized.theme.accent);
  const accentBright = hexColor(normalized.theme.accentBright);
  const tip = escapeHtml(`正在点燃${normalized.meta.title || '裂隙'}之火…`);
  const mode = getGameplayMode(normalized.rules.mode);
  const style = getCombatStyle(normalized.rules.combatStyle);
  const description = escapeHtml(
    `${normalized.meta.title || '余烬裂隙'}：${normalized.meta.tagline || '动作 RPG'}。玩法 ${mode.name}，战斗流派 ${style.name}，支持键鼠、触控与手柄。`,
  );
  const svgCover = buildCoverSvg(normalized);
  const svgCoverUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgCover)}`;
  // 分享元数据固定使用轻量 SVG 封面，启动页背景才使用预览截图，避免大图重复内嵌。
  const ogCoverAttr = escapeHtml(svgCoverUri);
  const coverAttr = escapeHtml(options.coverDataUrl || svgCoverUri);
  const iconUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildIconSvg(normalized))}`;
  const guideMarkup = buildGuideMarkup(normalized);
  const lite = options.mode === 'lite' && Boolean(options.engineGzipBase64);
  const engineScripts = lite
    ? `<script id="ember-engine-gzip" type="application/octet-stream">${options.engineGzipBase64}</script>
    <script>
      (function () {
        var tip = document.querySelector('.boot-tip');
        function fail(err) {
          if (tip) tip.textContent = '引擎解压失败，请改用完整导出或在现代浏览器打开';
          console.error('[ember-rift] lite engine decode failed', err);
        }
        try {
          var encoded = (document.getElementById('ember-engine-gzip') || {}).textContent || '';
          var binary = atob(encoded.replace(/\\s+/g, ''));
          var bytes = new Uint8Array(binary.length);
          for (var i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
          var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
          new Response(stream).text().then(function (code) {
            var script = document.createElement('script');
            script.textContent = code;
            document.body.appendChild(script);
          }).catch(fail);
        } catch (err) { fail(err); }
      })();
    </script>`
    : `<script>${engineCode}</script>`;
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="${bg}" />
    <meta name="description" content="${description}" />
    <meta name="ember-rift-mode" content="${mode.id}" />
    <meta name="ember-rift-style" content="${normalized.rules.combatStyle}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${ogCoverAttr}" />
    <link rel="icon" href="${escapeHtml(iconUri)}" />
    <title>${title}</title>
    <style>
      :root { color-scheme: dark; --accent: ${accent}; --accent-bright: ${accentBright}; }
      * { box-sizing: border-box; }
      html, body, #app { width: 100%; height: 100%; margin: 0; padding: 0; overflow: hidden; background: ${bg}; }
      body { font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif; color: #f4ecd9; -webkit-font-smoothing: antialiased; user-select: none; }
      canvas { display: block; }
      .boot { position: relative; width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; background: radial-gradient(circle at 50% 45%, #141a2b 0%, ${bg} 68%); overflow: hidden; }
      .boot-cover { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.34; filter: saturate(1.05); pointer-events: none; }
      .boot-veil { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(6, 9, 16, 0.28), rgba(6, 9, 16, 0.78)); pointer-events: none; }
      .boot-mark, .boot-title, .boot-tip { position: relative; z-index: 1; }
      .boot-mark { width: 64px; height: 64px; line-height: 60px; text-align: center; font-family: "STKaiti", "KaiTi", serif; font-size: 34px; color: #1a1208; background: ${accent}; transform: rotate(45deg); border: 2px solid ${accentBright}; box-shadow: 0 0 32px ${accent}88; }
      .boot-title { margin-top: 38px; max-width: 92vw; padding: 0 12px; text-align: center; font-family: "STKaiti", "KaiTi", serif; font-size: clamp(22px, 6vw, 34px); letter-spacing: 6px; line-height: 1.25; overflow-wrap: anywhere; color: ${accent}; text-shadow: 0 2px 24px rgba(0, 0, 0, 0.6); }
      .boot-tip { margin-top: 12px; max-width: 88vw; text-align: center; font-size: 13px; letter-spacing: 3px; color: #a9b3c7; }
      .boot-action { position: relative; z-index: 1; margin-top: 22px; display: inline-flex; align-items: center; justify-content: center; min-height: 40px; padding: 8px 22px; border: 1px solid ${accent}99; border-radius: 999px; background: ${accent}1f; color: ${accentBright}; font-size: 14px; text-decoration: none; cursor: pointer; }
      .boot-action:hover, .boot-action:focus-visible { border-color: ${accentBright}; background: ${accent}33; outline: none; }
      .rotate-hint { display: none; position: fixed; left: 50%; top: 14px; z-index: 30; transform: translateX(-50%); padding: 7px 14px; border: 1px solid ${accent}66; border-radius: 999px; background: rgba(8, 12, 20, 0.82); color: ${accentBright}; font-size: 12px; letter-spacing: 0.5px; white-space: nowrap; pointer-events: none; }
      @media (orientation: portrait) and (pointer: coarse) { .rotate-hint { display: block; } }
${EXPORT_GUIDE_CSS}${CONTROL_DOCK_CSS}
    </style>
  </head>
  <body>
    <div id="app"><div class="boot"><img class="boot-cover" src="${coverAttr}" alt="" /><div class="boot-veil"></div><div class="boot-mark">${mark}</div><div class="boot-title">${title}</div><div class="boot-tip" role="status" aria-live="polite">${tip}</div></div></div>
    ${guideMarkup}
    <script>window.__EMBER_RIFT_CONFIG__ = ${configJson};</script>
    ${engineScripts}
    <script>
      (function () {
        var button = document.getElementById('export-guide-toggle');
        var guide = document.getElementById('export-guide');
        if (!button || !guide) return;
        function setGuideOpen(open) {
          guide.hidden = !open;
          button.setAttribute('aria-expanded', open ? 'true' : 'false');
          button.textContent = open ? '收起说明' : '操作说明';
          if (open) window.dispatchEvent(new CustomEvent('ember-guide-open'));
        }
        button.addEventListener('click', function () {
          var open = guide.hidden;
          setGuideOpen(open);
          // 关闭说明后把焦点从按钮移回页面，避免残留焦点拦截游戏键盘输入。
          if (!open) button.blur();
        });
        window.addEventListener('ember-control-dock', function (event) {
          if (event.detail && event.detail.open && !guide.hidden) setGuideOpen(false);
        });
      })();
    </script>
  </body>
</html>
`;
}

// 计算文本的 gzip 压缩后体积，环境不支持时返回 null。
async function measureGzipBytes(text: string): Promise<number | null> {
  try {
    if (typeof CompressionStream === 'undefined') return null;
    const bytes = new TextEncoder().encode(text);
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
    const compressed = await new Response(stream).arrayBuffer();
    return compressed.byteLength;
  } catch {
    return null;
  }
}

// 将指定配置与完整引擎打包为单文件 HTML 并保存，支持完整内联与 gzip 轻量两种模式。
export async function exportGameHtml(config: GameConfig, options: HtmlExportOptions = {}): Promise<HtmlExportResult> {
  const mode: HtmlExportMode = options.mode === 'lite' ? 'lite' : 'full';
  const engine = (await import('virtual:standalone-engine')).default;
  const normalized = normalizeGameConfig(config);
  const engineGzipBase64 = mode === 'lite' ? await compressEngineGzipBase64(engine) : undefined;
  const html = buildStandaloneHtml(normalized, engine, { ...options, mode, engineGzipBase64 });
  const safeId = isValidGameId(normalized.meta.id) ? normalized.meta.id : 'game';
  const fileName = `${safeId}${mode === 'lite' ? '-lite' : ''}.html`;
  const bytes = new TextEncoder().encode(html).byteLength;
  const gzipBytes = await measureGzipBytes(html);
  const saved = saveTextFile(fileName, html, 'text/html');
  if (!saved.ok) {
    if (saved.canceled) return { fileName, bytes, gzipBytes, mode, canceled: true };
    throw new Error(saved.error || '保存 HTML 文件失败');
  }
  return { fileName, bytes, gzipBytes, mode, path: saved.path };
}

// 生成数据 URI 形式的 SVG 封面，供编辑器单独下载。
export function buildCoverDataUri(config: GameConfig): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildCoverSvg(config))}`;
}
