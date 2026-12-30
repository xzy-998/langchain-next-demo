import type { GameConfig } from './types.ts';
import { isValidGameId, normalizeGameConfig } from './schema.ts';
import { getCombatStyle, getGameplayMode } from './modes.ts';
import { formatModifierList } from './daily.ts';
import { CURSE_DEFS } from './curse.ts';
import { ELITE_AFFIXES, eliteAffixEffectiveMax, eliteAffixPool } from './affixes.ts';
import { TWIN_BOSS_ENCOUNTERS } from './run-modifiers.ts';
import { survivalSupplyOptions } from './rule-mechanics.ts';
import { DEFAULT_KEY_BINDINGS, keyLabel, saveTextFile } from './prefs.ts';
import { isTowerBuildPath } from './towers.ts';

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

// 取标题首个完整字符作为封面、图标与启动页的印记，避免 UTF-16 截断 emoji 等非 BMP 字符产生孤立代理项。
export function titleFirstGlyph(title: string): string {
  return Array.from(title || '烬')[0] ?? '烬';
}

// 生成 SVG 分享封面：包含主题配色、作品标题、玩法与流派标签。
export function buildCoverSvg(config: GameConfig): string {
  const normalized = normalizeGameConfig(config);
  const title = escapeHtml(normalized.meta.title || '余烬裂隙');
  const taglineRaw = normalized.meta.tagline || '动作 RPG';
  const tagline = escapeHtml(taglineRaw);
  const glyph = escapeHtml(titleFirstGlyph(normalized.meta.title || '烬'));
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
  const glyph = escapeHtml(titleFirstGlyph(normalized.meta.title || '烬'));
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
  // 百分比与枚举标签辅助：统一小数转百分比文本，以及规则枚举的中文名。
  const pct = (value: number): string => `${Math.round(value * 1000) / 10}%`;
  const pathNames: Record<string, string> = { direct: '径直冲刺', lane: '折线道路', snake: '蛇形长路', spiral: '回环迷径', fortress: '要塞环廊', maze: '迷宫路径' };
  const bossNames: Record<string, string> = {
    golem: '熔核巨像', warden: '霜狱守卫', matriarch: '蛛后主母', overlord: '深渊领主', mirage: '镜影术士',
    arbiter: '机关裁决者', eliteking: '精英之王', houndmaster: '犬王', dealerking: '庄家之王',
    archivist: '典藏长', bellkeeper: '钟楼夫人', spirelord: '尖塔之主', ramking: '攻城巨兽',
  };
  // 诅咒名称与运行期 CURSE_DEFS 保持一致，避免导出的开局首条诅咒名称与游戏内祭坛弹窗不一致。
  const curseNames: Record<string, string> = Object.fromEntries(CURSE_DEFS.map((item) => [item.id, item.name]));
  const bossName = (id: string): string => bossNames[id] ?? id;
  // 与引擎 isTowerMode 保持一致：仅防御玩法、塔防规则组启用且路径为四条建塔路径之一时才进入自由建塔与攻城玩法。
  const towerModeOn = rules.mode === 'defense' && rules.tower.enabled && isTowerBuildPath(rules.tower.path);
  // 牌组规则组开启时走回合制牌组玩法；关闭后退化为普通波次，波次事件、祭坛与通用精英词缀照常生效。
  const deckGroupOn = rules.mode === 'deck' && rules.deck.enabled;
  // 赌坊规则组开启时整局以牌桌与筹码推进，不产生背包装备流程。
  const gambleGroupOn = rules.mode === 'gamble' && rules.gamble.enabled;
  if (rules.mode === 'bossrush') {
    lines.push(`共 ${normalized.waves.length} 波首领连战，连续击败全部首领即可通关。`);
    // 连战祝福以规则组开关优先，规则组关闭时回退旧的平铺开关。
    const blessingOn = rules.bossRush.enabled ? rules.bossRush.blessingEnabled : rules.bossRushBlessingEnabled;
    const tail = blessingOn ? '并获得随机连战祝福。' : '不额外赠送连战祝福。';
    const rushExtraHeal = rules.bossRush.enabled && rules.bossRush.blessingEnabled ? Math.max(0, rules.bossRush.blessingHealOnKillPct) : 0;
    const rushHealPct = Math.max(0, rules.bossRushHealPct + rushExtraHeal);
    lines.push(rushHealPct > 0 ? `击败首领回复 ${pct(rushHealPct)} 生命，${tail}` : `击败首领不会回复生命，${tail}`);
    lines.push('完美闪避：在闪避无敌帧内躲开首领招式会触发完美闪避——凝时 0.3 秒（时间流速 35%）并使首领露出 1.6 秒破绽，破绽期间首领承受伤害 +40%，冷却 0.6 秒。');
    if (rules.bossRush.enabled) {
      if (rules.bossRush.blessingEnabled) {
        lines.push(
          `连战祝福：每次击败首领后从 ${rules.bossRush.blessingChoiceCount} 张祝福中选 1 张叠加生效${rules.bossRush.blessingHealOnKillPct > 0 ? `，额外回复 ${pct(rules.bossRush.blessingHealOnKillPct)} 生命` : ''}。`,
        );
      }
      if (rules.bossRush.phase2Enabled) {
        lines.push(
          `首领阶段 2：生命降至 ${pct(rules.bossRush.phase2AtPct)} 时短暂转场（${rules.bossRush.phase2TransitionSeconds} 秒），攻速 +${pct(rules.bossRush.phase2Haste)}、移速 +${pct(rules.bossRush.phase2Move)} 并解锁专属招式。`,
        );
      }
    }
  } else if (rules.mode === 'defense') {
    // 只有规则组启用且路径为 lane / snake 时才进入自由建塔玩法（复用顶部 towerModeOn 口径）。
    if (towerModeOn) {
      const tw = rules.tower;
      const kindNames = tw.enabledKinds.map((kind) => {
        const map: Record<string, string> = { arrow: '箭塔', rapid: '速射塔', cannon: '重炮塔', frost: '冰霜塔', poison: '毒雾塔', thunder: '雷电塔' };
        return map[kind] ?? kind;
      });
      lines.push(`共 ${normalized.waves.length} 波围攻，敌人沿「${pathNames[tw.path] ?? tw.path}」路径推进，守住中央核心并撑过全部波次即可获胜。`);
      lines.push(
        `共 ${tw.spotCount} 个建塔点：点击空位选择塔种并确认建造，点击已建塔可升级（最高 ${tw.maxLevel} 级）、出售（返还 ${pct(tw.sellRefundPct)}）或切换索敌；起始金币 ${tw.startGold}${tw.firstTowerDiscountPct > 0 ? `，首座基础箭塔享受 ${pct(tw.firstTowerDiscountPct)} 折扣` : ''}。`,
      );
      // 塔防模式清波回复核心与运行期一致：塔防核心回复叠加节奏规则组的 clearHealPct，并在此统一展示总量避免与节奏块重复。
      const pacingOn = rules.pacing.enabled;
      const towerHeal = Math.max(0, tw.coreHealOnClearPct);
      const pacingHeal = pacingOn ? Math.max(0, rules.pacing.clearHealPct) : 0;
      const clearHealTotal = towerHeal + pacingHeal;
      const clearHealDetail = towerHeal > 0 && pacingHeal > 0 ? `（塔防 ${pct(towerHeal)} + 节奏 ${pct(pacingHeal)}）` : '';
      const clearHealText = clearHealTotal > 0
        ? `，清波回复核心 ${pct(clearHealTotal)}${clearHealDetail ? `${clearHealDetail}生命` : ' 生命'}`
        : '';
      lines.push(
        `可用塔种：${kindNames.join(' / ')}；清波奖励 ${tw.clearBonusBase}+${tw.clearBonusGrowth}×波 金币${clearHealText}。指挥官视角下主角退居幕后，不参与走位、普攻与技能释放，所有防御塔统一获得 25% 指挥官塔伤加成。`,
      );
      const siegeOn = rules.siege.enabled;
      const siegePreviewOn = siegeOn && rules.siege.previewEnabled;
      const previewOn = tw.previewEnabled || siegePreviewOn || (pacingOn && rules.pacing.previewEnabled);
      // 与运行期 earlyCallQuote 一致：塔防提前开波比例优先，未配置非零时回退节奏规则组的开关与比例。
      const towerEarlyRate = tw.earlyCallBonus > 0 ? tw.earlyCallBonus : pacingOn && rules.pacing.earlyCallEnabled ? rules.pacing.earlyCallBonus : 0;
      if (previewOn || towerEarlyRate > 0) {
        const bits: string[] = [];
        if (previewOn) {
          // 进入攻城后运行期对塔防与节奏预告统一应用 waves 上限，只要攻城生效且任一预告开启就说明上限。
          bits.push(
            siegeOn
              ? `休整期显示下一波预告（最多预告至第 ${Math.max(1, Math.round(rules.siege.waves))} 波）`
              : '休整期显示下一波预告',
          );
        }
        if (towerEarlyRate > 0) bits.push(`休整期按 N 提前开波奖励 +${pct(towerEarlyRate)} 金币`);
        lines.push(`${bits.join('；')}。`);
      }
      if (rules.siege.enabled) {
        const sg = rules.siege;
        const siegeBits: string[] = [`防御塔拥有 ${sg.towerHp} 生命`];
        if (sg.bossAttacksTower) siegeBits.push(`首领靠近会停下攻击防御塔（每秒 ${sg.bossTowerDps} 伤害）`);
        siegeBits.push(`防御塔被毁后可在原建塔点按 ${pct(sg.rebuildCostPct)} 费用重建`);
        siegeBits.push(`爆破工接触防御塔会自爆造成 ${pct(sg.sapperTowerDamagePct)} 伤害`);
        lines.push(`攻城机制：${siegeBits.join('，')}。`);
        // 终局双王仅在末波实际配置两位及以上首领时才会同场现身，说明文案按末波配置与开关生成。
        const finalWave = normalized.waves[normalized.waves.length - 1];
        const finalBossCount = finalWave ? finalWave.entries.filter((entry) => entry.type.startsWith('boss-')).length : 0;
        if (finalBossCount >= 2) {
          lines.push(
            sg.dualBossFinaleEnabled
              ? '终局波出现双王同场简版：两位首领同时现身，一方倒下后另一方不回复生命、不继承招式，继续沿路径进攻至核心。'
              : '终局双王同场已关闭：末波两位首领改为按队列单独登场。',
          );
        }
      }
    } else {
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
    }
  } else if (rules.mode === 'survival') {
    if (rules.survivalTimeline.enabled) {
      const tl = rules.survivalTimeline;
      lines.push(`在 ${rules.survivalSeconds} 秒倒计时内顶住递增敌潮，坚持到归零即获胜。主角普通攻击为自动射击，会自动锁定最近敌人开火，玩家专注走位、技能与生存选择。`);
      // 按实际提供的补给选项生成文案（supplyChoiceCount=2 时不列出未提供的强化）。
      const supplyOptions = survivalSupplyOptions(tl);
      const supplyDesc = supplyOptions
        .map((opt) =>
          opt.id === 'heal'
            ? `回复 ${pct(tl.supplyHealPct)} 生命`
            : opt.id === 'shield'
              ? `护盾 ${pct(tl.supplyShieldPct)}`
              : `攻击与攻速 +${pct(tl.supplyBuffPct)} 持续 ${tl.supplyBuffSeconds} 秒${tl.supplyRefreshSkills ? '并刷新技能' : ''}`,
        )
        .join(' / ');
      lines.push(
        `生存时间轴：进度达到 ${tl.supplyAtPct.map((value) => pct(value)).join(' / ')} 时弹出 ${supplyOptions.length} 选 1 补给（${supplyDesc}）。`,
      );
      lines.push(
        `进度 ${pct(tl.eliteSurgeAtPct)} 出现精英潮：提前 ${tl.eliteSurgeAdvanceWarnSeconds} 秒播报、${tl.eliteSurgeWarnSeconds} 秒全屏预警后刷新 ${tl.eliteSurgeCount} 只精英，期间刷怪间隔 ×${tl.eliteSurgeSpawnIntervalMul}${tl.eliteSurgeDropSupply ? '，击杀精英必掉补给' : ''}。`,
      );
      lines.push(
        `进度 ${pct(tl.barrageStartPct)} 起每 ${tl.barrageInterval} 秒发射 ${tl.barrageCount} 发环形弹幕（缺口 ${tl.barrageGapDeg}°、速度 ${tl.barrageBulletSpeed}、伤害 ${tl.barrageBulletDamage}、同屏上限 ${tl.barrageBulletCap}），持续 ${tl.finaleSeconds} 秒终幕${tl.barrageStopRangedSpawn > 0 ? `，弹幕期间停远程出怪 ${tl.barrageStopRangedSpawn} 秒` : ''}。`,
      );
      if (tl.contactCap > 0) lines.push(`贴身近战敌人同屏上限 ${tl.contactCap} 只。`);
      lines.push(
        '擦弹破晓：贴近敌弹擦过（不受伤）每次积 1 格破晓充能，上限 30 格；满槽后下一次闪避升级为破晓闪避——凝时 0.25 秒（时间流速 35%）、闪避距离 +20%、无敌 0.55 秒，并净化 140 范围内敌弹、每净化 1 发转化为 2 点经验。',
      );
      lines.push('弹幕预警：弹幕发射前先以紫色双环标出弹幕环，并以青绿色扇形标出安全缺口，随后才收拢成环。');
      lines.push(tl.clearOnTimer ? '倒计时归零时清场并结算胜利。' : '倒计时归零后停止刷怪，清空场上剩余敌人即获胜。');
    } else {
      lines.push(`在 ${rules.survivalSeconds} 秒倒计时内顶住递增敌潮，坚持到归零即获胜。`);
      if (rules.survivalSupplyEnabled) lines.push(`每 ${rules.survivalSupplyInterval} 秒会有空投补给，拾取血包与金币。`);
      if (rules.survivalEliteSurgeEnabled) lines.push(`生存进度达到 ${Math.round(rules.survivalEliteAtPct * 100)}% 时会出现精英潮。`);
      lines.push(rules.survivalBarrageEnabled ? '留意场地边缘交替释放的环形与扇形弹幕。' : '本玩法不释放边缘弹幕，专注走位清理敌潮。');
    }
  } else if (rules.mode === 'bounty') {
    if (rules.extraction.enabled) {
      const ex = rules.extraction;
      lines.push(`搜打撤突袭：每次突袭限时 ${ex.raidSeconds} 秒，搜刮补给点并击杀目标，累计成功撤离 ${ex.raidsToWin} 次即可通关。`);
      lines.push(
        `搜刮点共 ${ex.lootPoints} 处，读条耗时按稀有度分为 ${ex.channelTiers.join(' / ')} 秒，受击打断并回退 ${pct(ex.channelInterruptPct)}；背包 ${ex.bagCap} 格、安全箱 ${ex.safeSlots} 格，撤离点 ${ex.points} 处（读条 ${ex.channelSeconds} 秒，受击回退 ${pct(ex.extractInterruptPct)}）。`,
      );
      lines.push(
        `阵亡或超时未撤离时背包物品流失 ${pct(ex.deathDropPct)}、金币损失 ${pct(ex.deathGoldLossPct)}，安全箱物品保留；可花费 ${ex.insureCost} 金币投保，按 ${pct(ex.insureReturnPct)} 返还。`,
      );
      if (ex.campEnabled) {
        lines.push(
          `撤离后可在营地休整：花费 ${ex.bagUpgradeCost.join(' / ')} 金币扩容背包（+2 / +4 格）、${ex.safeUpgradeCost} 金币扩容安全箱（+2 格），或 ${ex.campHealCost} 金币购买回血药。`,
        );
      }
      lines.push(
        `猎场主（犬王）会在突袭进度 ${pct(ex.houndmasterAt)} 登场，击杀必掉 ${ex.bossMinRarityOnKill} 星以上装备；每次撤离结算基础金币 ${ex.extractGoldBase}（每稀有度 +${ex.extractGoldPerRarity}）。`,
      );
      lines.push('抢先撤离：在突袭前一半时间（50%）内完成撤离，额外获得结算金币的 50%；撤离读条期间警报环随进度加快脉冲，受击打断会回退并红闪提示。');
    } else {
      lines.push(`共 ${rules.bountyContracts} 份契约，每份限时 ${rules.bountySeconds} 秒猎杀 ${rules.bountyTargets} 个精英悬赏目标。`);
      if (rules.bountyModifierEnabled) lines.push('悬赏目标会带有轮换契约词缀，留意属性变化。');
      lines.push(rules.bountyLootEnabled ? '完成契约会回复生命，并掉落金币与高稀有装备。' : '完成契约会回复生命并推进下一份契约。');
    }
  } else if (rules.mode === 'gamble' && rules.gamble.enabled) {
    const gm = rules.gamble;
    const goal = Math.max(1, Math.round(gm.runGoalChips));
    const hands = Math.max(1, Math.round(gm.runMaxHands));
    const every = Math.max(1, Math.round(gm.slotEveryWins));
    lines.push(
      `命运赌坊：${gm.teachingHandEnabled ? '开局教学手无风险演示，结束后进入正式赌局；' : ''}目标在 ${hands} 手内把 100 起始筹码赢到 ${goal} 筹码，达成后可兑现离场，手数用尽或筹码不足则结算；押注档位为当前筹码的 ${gm.betSteps.map((value) => pct(value)).join(' / ')}（下限 ${gm.betMin}、上限 ${gm.betMax} 筹码）。`,
    );
    lines.push(
      `21 点：庄家 ${gm.dealerStandsOn} 点停牌，达到 21 点自动锁定要牌，黑杰克 ${gm.blackjackPayout} 倍、普通胜 ${gm.winPayout} 倍、平局退 ${gm.pushRefund} 倍；收手赔率按点数分档（≤${gm.surrenderLowMax} 点 ${gm.surrenderLowPayout} 倍、中档 ${gm.surrenderMidPayout} 倍、21 点 ${gm.surrenderHighPayout} 倍）${gm.doubleDownEnabled ? '，支持双倍下注' : ''}。`,
    );
    lines.push(
      `每 ${every} 场胜局触发老虎机（旧版击杀触发间隔 ${gm.slotEveryKills} 杀保留兼容）；剑势提升下一手胜局奖励、盾护返还败局押注、生命回复筹码、金币直接得筹码、星光翻倍下一手、骰子按点给筹码、宝石提升倍率、骷髅扣倍率，倍率从 ×${gm.multStart} 起步、上限 ×${gm.multMax}${gm.bankruptProtection ? `；连输 ${gm.bankruptStreak} 次破产可领取 ${gm.bankruptGold} 筹码救济` : ''}。`,
    );
  } else if (rules.mode === 'deck' && rules.deck.enabled) {
    const dk = rules.deck;
    lines.push(
      `尖塔牌组：共 ${dk.floors} 层，${dk.bossFloor} 层为最终首领，每回合手牌上限 ${dk.handSize} 张、抽牌 ${dk.drawPerTurn} 张、能量 ${dk.energy} 点；点击手牌出牌，敌人头顶会预告下回合意图。`,
    );
    lines.push(
      `战斗胜利后从 ${dk.cardRewardChoices} 张牌中选 1 张，或跳过换取 ${dk.skipRewardGoldBase}+${dk.skipRewardGoldPerFloor}×层 金币；普通战金币 ${dk.goldPerFloor}，普通/精英/史诗稀有度权重为 [${dk.rarityWeights.join('/')}]${dk.rarePityEnabled ? `，连续 ${dk.rarePityThreshold} 次未出稀有后每次 +${pct(dk.rarePityStep)} 概率（上限 ${pct(dk.rarePityMax)}）` : ''}，精英层 ${dk.eliteFloors.join(' / ') || '无'}、营地层 ${dk.campFloors.join(' / ') || '无'}。`,
    );
    lines.push(
      `营地可休息回复 ${pct(dk.campRestPct)} 生命，或升级 1 张牌（数值增幅 ${pct(dk.campUpgradePct)}）；史诗与首领奖励稀有度策略：${dk.bossRarityPolicy === 'epic' ? '必出史诗' : '常规权重'}，当前进阶 A${dk.ascension}（最高 A${dk.ascensionMax}）。`,
    );
  } else if (rules.mode === 'escort') {
    if (rules.escortPush.enabled) {
      const ep = rules.escortPush;
      lines.push(`护送灵火沿路径前行 ${rules.escortDuration} 秒抵达终点即获胜，灵火生命归零则失败。`);
      lines.push(`灵火生命 ${Math.round(rules.escortFlameHp)}，敌人会绕过主角直扑灵火，每 ${rules.escortSpawnInterval} 秒补充一批敌潮；主角守在灵火 ${ep.pushRadius} 范围内会自动射击最近敌人。`);
      lines.push(
        `推车规则：站在灵火 ${ep.pushRadius} 范围内且 ${ep.contestRadius} 内无敌时才会前进；离开 ${ep.rollbackDelay} 秒后以 ${pct(ep.rollbackRate)} 速度回滚至最近检查点；在灵火旁每秒回复 ${pct(ep.playerRegenPct)} 生命并获得 +${pct(ep.hasteAuraPct)} 攻速光环（半径 ${ep.hasteAuraRadius}）。`,
      );
      lines.push(
        `共 ${ep.segments} 段推进、${ep.checkpoints} 个检查点：占到检查点停顿 ${ep.checkpointPauseSeconds} 秒、加时 ${ep.checkpointTimeBonus} 秒、回复 ${pct(ep.checkpointHealPct)} 灵火并刷新 ${ep.checkpointElites} 只精英；第 ${ep.bossAtSegment} 段有拦截首领${bossName(ep.bossKind)}（血量 ×${ep.bossHpScale}）${ep.overtimeEnabled ? `；超时若玩家守在灵火旁可加时 ${ep.overtimeSeconds} 秒` : ''}。`,
      );
      lines.push('添薪与路线：场地绘出灵火行进路线、方向箭头、检查点门与终点；在灵火 180 范围内击杀敌人累积薪火（精英计 2 点），每满 4 点立即推进灵火 1.5%（首领守门与检查点停顿时不生效）。');
    } else {
      lines.push(`护送灵火沿路径前行 ${rules.escortDuration} 秒抵达终点即获胜，灵火生命归零则失败。`);
      lines.push(`灵火生命 ${Math.round(rules.escortFlameHp)}，敌人会绕过主角直扑灵火，每 ${rules.escortSpawnInterval} 秒补充一批敌潮；主角守在灵火 ${rules.escortPush.pushRadius} 范围内会自动射击最近敌人。`);
    }
  } else if (rules.mode === 'capture') {
    if (rules.captureScore.enabled) {
      const cs = rules.captureScore;
      lines.push(
        `在 ${rules.captureTimeLimit} 秒内占领据点累计 ${cs.targetScore} 分即可获胜——同时占领至少 2 个据点会触发双阵，得分更快；时限到达时${cs.overtimeEnabled ? `若剩余分差不超过 ${cs.overtimeTriggerGap} 分则进入 ${cs.overtimeSeconds} 秒加时赛（分差过大直接判负），加时结束仍未达标即失败` : '直接判负'}。`,
      );
      lines.push(
        `占点：站在半径 ${Math.round(rules.captureRadius)} 内且无敌方时读条 ${rules.captureSeconds} 秒，站在未占领阵眼内会自动射击最近敌人；双方同在${cs.contestPause ? '进度冻结' : `敌方以 ${cs.enemyReverseRate} 倍反向推进`}，无人时宽限 ${cs.decayGraceSeconds} 秒后按 ${pct(cs.decayRate)} 回落；持旗手每秒额外反向 ${cs.bannermanReversePerSec}。`,
      );
      lines.push(
        `每处已占据点每秒 ${cs.scorePerSecond} 分，双阵时得分 ×${cs.doubleZoneBonus} 且攻击 +${pct(cs.zoneBuffPct)}；第 ${cs.bossAtCaptures} 次占点后首领${bossName(cs.bossKind)}登场，每次占点奖励 ${cs.captureRewardGoldBase}+${cs.captureRewardGoldPerWave}×波 金币与 ${pct(cs.captureRewardHealPct)} 回复${cs.captureWaveOnCapture ? '，并触发反扑波' : ''}。`,
      );
    } else {
      lines.push(`在 ${rules.captureTimeLimit} 秒内占领全部 ${rules.captureZones} 处据点即可获胜。`);
      lines.push(`站进半径 ${Math.round(rules.captureRadius)} 的阵眼读条 ${rules.captureSeconds} 秒，站进未占领阵眼内会自动射击最近敌人；阵内有敌人时进度暂停，离开后缓慢回落。`);
    }
  } else if (rules.mode === 'gate') {
    const lastWave = normalized.waves[normalized.waves.length - 1];
    const finalBoss = Boolean(lastWave && lastWave.entries.some((entry) => entry.type.startsWith('boss-')));
    lines.push(finalBoss ? '逐波清理敌潮，击败最终波首领即可通关。' : '逐波清理敌潮，清空全部波次即可通关。');
    // 选门草案下诅咒门只在 gateCurseEnabled 且 curseGateChance > 0 时替换普通选项；旧版门池则在总开关开启时包含诅咒门。
    const curseGatesActive = rules.gateCurseEnabled && (!rules.gateDraft.enabled || rules.gateDraft.curseGateChance > 0);
    lines.push(`每清空一波开启 ${rules.gateChoices} 选 1 命运之门${curseGatesActive ? '，其中可能混入血誓诅咒之门' : ''}。`);
    if (rules.gateDraft.enabled) {
      const gd = rules.gateDraft;
      const gateBits: string[] = [];
      gateBits.push(`稀有度按波次分段（第 ${gd.rarityTier2StartWave} 波起 [${gd.rarityTier2.join('/')}]、第 ${gd.rarityTier3StartWave} 波起 [${gd.rarityTier3.join('/')}]）`);
      if (gd.skipEnabled) gateBits.push(`跳过得 ${gd.skipGoldBase}+${gd.skipGoldPerWave}×波 金币并回复 ${pct(gd.skipHealPct)} 生命`);
      if (gd.refreshEnabled) gateBits.push(`刷新花费 ${gd.refreshBaseCost}+${gd.refreshStepCost}×已刷新次数`);
      gateBits.push(`每局可放逐 ${gd.banishCount} 次`);
      if (gd.guaranteeBoonWithin > 0) {
        gateBits.push(`每 ${gd.guaranteeBoonWithin} 次选门至少 1 扇恩赐门（连续 ${gd.guaranteeBoonWithin - 1} 组未出恩赐后下一组必出）`);
      }
      if (gd.noDuplicateTypes) gateBits.push('同组门不重复类型');
      if (gd.resonanceEnabled) gateBits.push('集齐组合可触发共鸣恩赐');
      // 血誓之门总开关关闭时诅咒门不参与抽取，仅在开启且概率大于 0 时说明替换规则。
      if (rules.gateCurseEnabled && gd.curseGateChance > 0) gateBits.push(`诅咒门以 ${pct(gd.curseGateChance)} 概率替换普通选项`);
      else if (!rules.gateCurseEnabled) gateBits.push('血誓诅咒之门已关闭');
      else if (gd.curseGateChance <= 0) gateBits.push('诅咒门替换概率为 0，不会出现诅咒门');
      if (gd.epicAfterBoss) gateBits.push('首领后必出史诗门');
      lines.push(`选门强化：${gateBits.join('；')}。`);
    }
  } else if (rules.mode === 'challenge') {
    const lastWave = normalized.waves[normalized.waves.length - 1];
    const finalBoss = Boolean(lastWave && lastWave.entries.some((entry) => entry.type.startsWith('boss-')));
    lines.push(`限时 ${rules.challengeSeconds} 秒：${finalBoss ? '清空全部波次并击败最终首领' : '清空全部波次'}即可通关，倒计时归零即失败。`);
    const mods = formatModifierList(rules.challengeModifierIds);
    lines.push(mods ? `挑战词缀：${mods}。` : '本挑战未附加额外词缀。');
    if (rules.challengeScore.enabled && rules.challengeScore.mode === 'composite') {
      const cs = rules.challengeScore;
      const compose = cs.comboEnabled
        ? `连击倍率每 ${cs.comboStepKills} 连升 1 档、每档 +${cs.comboStep}、上限 ×${cs.comboMax}，受伤扣 ${cs.comboHurtTiers} 档（只影响连击评分与里程碑金币，不改攻击力）`
        : '连击倍率关闭';
      lines.push(
        `综合评分：时间、承伤、连击与无伤全清四项加权（时间项 S 级需剩余 ${pct(cs.timeFullThreshold)} 以上满分，低于 C 阈值判 D 级未达标）；S / A / B / C 阈值 ${cs.rankS} / ${cs.rankA} / ${cs.rankB} / ${cs.rankC}，S 级还需至少 ${cs.rankSMinCategories} 项分项达到 ${pct(cs.rankSMinCategoryPct)} 上限；${compose}${cs.pbBreakdownEnabled ? '；通关记录各分项历史最高分（分项 PB）' : ''}。`,
      );
    } else {
      lines.push('通关评级按剩余时间评定：S 级需剩余 50% 以上，A 级 30%，B 级 15%，其余为 C 级。');
    }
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
    if (rules.endlessCycle.enabled) {
      const ec = rules.endlessCycle;
      lines.push(
        `无尽轮回强化：每轮敌人生命 ×${ec.hpMul}、伤害 ×${ec.dmgMul}，移速每轮 +${pct(ec.speedAdd)}（上限 ${pct(ec.speedCap)}）、攻速每轮 +${pct(ec.attackSpeedAdd)}（上限 ${pct(ec.attackSpeedCap)}），同屏上限 ${ec.enemyCap} 只；${ec.chestEnabled ? `每轮开始喘息 ${ec.cycleStartRestSeconds} 秒并回复 ${pct(ec.cycleStartHealPct)} 生命` : `每轮开始回复 ${pct(ec.cycleStartHealPct)} 生命（轮间沿用清波休整）`}。`,
      );
      const cycleBits: string[] = [];
      if (ec.modifierEnabled) cycleBits.push(`第 ${ec.modifierStartCycle} 轮起每轮附带 1 条轮换词缀（${ec.modifierPool.length} 池${ec.modifierNoRepeatPrev ? '，不与上一轮重复' : ''}）`);
      if (ec.chestEnabled) cycleBits.push(`轮末宝箱回复 ${pct(ec.chestHealPct)} 生命并奖励 ${ec.chestGoldBase}+${ec.chestGoldPerCycle}×轮次 金币`);
      // 存分撤离入口仅在轮末宝箱实际开启时出现；关闭宝箱时提示不可用，避免虚假承诺。
      if (ec.bankEnabled && ec.chestEnabled) cycleBits.push('宝箱处可选择存分撤离并按到达轮次评级');
      else if (ec.bankEnabled && !ec.chestEnabled) cycleBits.push('宝箱已关闭，存分撤离不可用');
      if (ec.softCapCycle > 0) cycleBits.push(`第 ${Number(ec.softCapCycle) + 1} 轮起敌人成长倍率按每轮 ${ec.softCapStep} 步折算（倍率安全上限 ${ec.maxMultiplierCap}）`);
      if (ec.endgameEnabled) cycleBits.push('开启终末回廊加强后期波次');
      if (cycleBits.length > 0) lines.push(`轮回机制：${cycleBits.join('；')}。`);
    }
  } else {
    const lastWave = normalized.waves[normalized.waves.length - 1];
    const finalBoss = Boolean(lastWave && lastWave.entries.some((entry) => entry.type.startsWith('boss-')));
    lines.push(finalBoss ? '逐波清理敌潮，击败最终波首领即可通关。' : '逐波清理敌潮，清空全部波次即可通关。');
    lines.push('利用波次间隙拾取战利品并调整装备。');
    // 标准玩法按启用的规则组补充专属说明：千军割草、诅咒试炼、精英狂欢可自由叠加；旧版赌坊/牌组关闭规则组后退化为普通波次，不输出这些仅 standard 生效的机制。
    if (rules.mode === 'standard') {
      if (rules.killRush.enabled) {
        const kr = rules.killRush;
        lines.push(
          `疾风连杀：普怪 +${kr.normalKills} 层、精英 +${kr.eliteKills} 层、首领 +${kr.bossKills} 层，上限 ${kr.maxStacks} 层；每层攻速 +${pct(kr.attackPerStack)}、移速 +${pct(kr.movePerStack)}，断连 ${kr.decaySeconds} 秒后每 ${kr.decayStepSeconds} 秒衰减 1 层${kr.hurtResetsDecayTimer ? '（受伤重置衰减计时）' : ''}；同屏上限 ${kr.enemyCap} 只、每波数量 ×${kr.densityMul}。`,
        );
        // 档位说明按运行期的开关与数值动态生成：零值或关闭的奖励不再写进导出说明。
        const tier5Parts: string[] = [];
        if (kr.tier5PickupPct > 0) tier5Parts.push(`拾取范围 +${pct(kr.tier5PickupPct)}`);
        if (kr.tier5MovePct > 0) tier5Parts.push(`移速 +${pct(kr.tier5MovePct)}`);
        const tier10Text =
          kr.tier10ShockwavePct > 0
            ? `每 ${kr.tier10ShockwaveInterval} 秒释放 ${pct(kr.tier10ShockwavePct)} 攻击力冲击波（持续 ${kr.tier10ShockwaveDuration} 秒）`
            : '无额外档位奖励，不释放冲击波';
        const topTierParts: string[] = [];
        if (kr.tier15ResetDash) topTierParts.push('刷新闪避');
        const goldRain = Math.max(0, Math.round(kr.tier15GoldRain));
        if (goldRain > 0) topTierParts.push(`掉落 ${goldRain} 枚金币雨`);
        if (kr.tier15StormChance > 0 && kr.tier15StormPct > 0) {
          topTierParts.push(
            `${kr.tier15StormChance >= 1 ? '触发' : `${pct(kr.tier15StormChance)} 概率引发`} ${pct(kr.tier15StormPct)} 伤害余烬风暴`,
          );
        }
        const topTierText = topTierParts.length > 0 ? topTierParts.join('、') : '达到最高档位';
        lines.push(
          `连杀档位（${kr.tierStacks.join(' / ')} 层）：${kr.tierStacks[0]} 层${tier5Parts.length > 0 ? tier5Parts.join('、') : '无额外档位奖励'}；${kr.tierStacks[1]} 层${tier10Text}；${kr.tierStacks[2]} 层${topTierText}。`,
        );
        lines.push('无双乱舞：击杀为无双槽充能（普怪 +2、精英 +6、首领 +20），满 100 后按 Q 释放 4 秒无敌旋斩——吸附 200 范围内敌人、每 0.18 秒造成 110% 范围伤害，击杀可延长至多 6 秒，收尾 260 范围 180% 伤害并清空敌弹。');
      }
      if (rules.curseTrial.enabled) {
        const ct = rules.curseTrial;
        lines.push(
          `诅咒试炼：每 ${ct.choiceInterval} 波弹出试炼祭坛，从 ${ct.choices} 条诅咒契约中选 1 条（跳过回复 ${pct(ct.skipHealPct)} 生命）；每级试炼奖励 +${pct(ct.rewardPerLevel)}、幸运 +${ct.luckPerLevel}，总倍率限制在 ${ct.multMin}–${ct.multMax}，里程碑 ${ct.milestones.join(' / ')} 级，诅咒池 ${ct.poolIds.length} 条${ct.recordEnabled ? '并记录最高试炼等级' : ''}。`,
        );
        lines.push(
          `开局首条诅咒为「${curseNames[ct.firstCurseId] ?? ct.firstCurseId}」${ct.bossAffixAtTrialLevel > 0 ? `；试炼达到 ${ct.bossAffixAtTrialLevel} 级后首领也会携带词缀` : ''}。`,
        );
      }
      if (rules.eliteCarnival.enabled) {
        const ec = rules.eliteCarnival;
        // 实际最多可携带条数按词缀池各类别可用数量与类别上限收敛，全为 0 时精英不携带词缀。
        const eliteEffectiveMax = eliteAffixEffectiveMax(rules);
        if (eliteEffectiveMax <= 0) {
          lines.push(`精英狂欢：当前词缀类别上限均为 0（或可用词缀池为空），常规精英不会携带词缀（不含双生契约额外词缀与精英之王固定词缀）；进攻/防御/控制类上限 ${ec.offenseMax}/${ec.defenseMax}/${ec.controlMax}。`);
        } else {
          // 全部编排波次早于 minWaveFor3 时运行期不会进入 2–affixMaxCount 区间，有效上限按 2 封顶。
          const earlyOnly = normalized.waves.length > 0 && normalized.waves.length < ec.minWaveFor3;
          const runMax = earlyOnly ? Math.min(2, eliteEffectiveMax) : eliteEffectiveMax;
          const eliteEarlyMax = Math.min(2, runMax);
          const eliteLateLow = Math.min(2, runMax);
          const earlyText = earlyOnly
            ? runMax <= 1
              ? '1 条'
              : `1–${runMax} 条`
            : ec.minWaveFor3 <= 1
              ? ''
              : `第 ${ec.minWaveFor3} 波前 1–${eliteEarlyMax} 条、之后 `;
          const eliteCountText =
            earlyOnly
              ? earlyText
              : runMax <= 1
                ? '1 条'
                : eliteLateLow === runMax
                  ? `${earlyText}${runMax} 条`
                  : `${earlyText}${eliteLateLow}–${runMax} 条`;
          // 标题上限同样使用按波次封顶后的 runMax，避免出现「至多 4 条（1–2 条）」的自相矛盾口径。
          lines.push(
            `精英狂欢：常规精英至多携带 ${runMax} 条词缀（${eliteCountText}，进攻/防御/控制类上限 ${ec.offenseMax}/${ec.defenseMax}/${ec.controlMax}；不含双生契约额外词缀与精英之王固定词缀），每条词缀额外提供幸运 +${ec.luckPerAffix}、金币 +${pct(ec.goldPerAffixPct)}、经验 +${pct(ec.xpPerAffixPct)}。`,
          );
        }
        // 新词缀说明同时判断子开关与类别上限：类别上限为 0 时该类词缀不会出现在精英身上。
        const extraAffix = [
          ec.frostRingEnabled && Math.round(ec.controlMax) > 0 ? `冰环（${ec.frostRingWarn} 秒预警后冻结 ${ec.frostRingFreeze} 秒，冷却 ${ec.frostRingCooldown} 秒）` : '',
          ec.mortarEnabled && Math.round(ec.offenseMax) > 0 ? `投石（${ec.mortarCount} 处落点，前摇 ${ec.mortarWarn} 秒）` : '',
          ec.regenEnabled && Math.round(ec.defenseMax) > 0 ? `再生（每秒回复 ${pct(ec.regenPctPerSec)}，受击中断 ${ec.regenInterruptSec} 秒）` : '',
        ].filter(Boolean);
        const eliteBits: string[] = [];
        if (extraAffix.length > 0) eliteBits.push(`新词缀：${extraAffix.join('、')}`);
        if (ec.slayerEnabled) {
          const slayerDrop = Math.max(0, Math.round(ec.slayerDropBonus));
          const slayerHeal = ec.slayerHealPct > 0 ? `回复 ${pct(ec.slayerHealPct)} 生命并` : '';
          eliteBits.push(
            `精英猎手击杀精英${slayerHeal}刷新技能，${ec.slayerChainWindow} 秒内连杀精英触发 ${pct(ec.slayerShockwavePct)} 冲击波${slayerDrop > 0 ? '并额外掉宝' : ''}`,
          );
        }
        if (ec.kingEnabled) {
          const kingWave = Math.round(ec.kingWave);
          if (kingWave >= 1 && kingWave <= normalized.waves.length) eliteBits.push(`第 ${kingWave} 波精英之王登场`);
          else eliteBits.push(`精英之王设定波次（第 ${kingWave} 波）超出编排范围，不会登场`);
        }
        if (eliteBits.length > 0) lines.push(`${eliteBits.join('；')}。`);
      }
    }
  }
  // 通用规则组说明：波次节奏与掉落强化在所有适用玩法中按启用状态追加。
  const pacingModes: string[] = ['standard', 'defense', 'bossrush', 'challenge', 'gate', 'endless', 'gamble'];
  if (rules.pacing.enabled && pacingModes.includes(rules.mode)) {
    const pc = rules.pacing;
    const pacingBits: string[] = [];
    pacingBits.push(`敌人生命每波 ×${pc.hpGrowthPerWave}、伤害每波 ×${pc.dmgGrowthPerWave}（基础生命 ×${pc.enemyHpBaseMul}）`);
    if (pc.speedGrowthPerWave > 0) pacingBits.push(`移速每波 +${pct(pc.speedGrowthPerWave)}（上限 +${pct(pc.speedGrowthCap)}）`);
    // 塔防模式下清波金币改由塔防规则发放，提前开波优先采用塔防规则比例，避免照搬被运行期覆盖的节奏数值。
    pacingBits.push(
      towerModeOn
        ? `清波金币 ${rules.tower.clearBonusBase}+${rules.tower.clearBonusGrowth}×波（塔防规则发放）`
        : `清波金币 ${pc.clearGoldBase}+${pc.clearGoldGrowth}×波`,
    );
    if (pc.breatherEnabled) pacingBits.push(`第 ${pc.breatherAfterWave + 1} 波为喘息波（出怪预算 ×${pc.breatherBudgetMul}、金币 ×${pc.breatherGoldMul}）`);
    if (pc.eliteWaves.length > 0) pacingBits.push(`精英波：第 ${pc.eliteWaves.join(' / ')} 波`);
    if (pc.bossWave > 0) pacingBits.push(`首领波：第 ${pc.bossWave} 波`);
    if (!towerModeOn && pc.earlyCallEnabled) pacingBits.push(`休整期按 N 提前开波奖励 +${pct(pc.earlyCallBonus)} 金币`);
    // 塔防模式的提前开波、下一波预告与清波核心回复已由上方防御塔分支统一展示，这里不再重复输出。
    if (!towerModeOn && pc.previewEnabled) pacingBits.push('休整期显示下一波预告');
    if (!towerModeOn && pc.clearHealPct > 0) pacingBits.push(`清波回复 ${pct(pc.clearHealPct)} 生命`);
    lines.push(`波次节奏：${pacingBits.join('；')}。`);
  }
  if (rules.lootRules.enabled) {
    const lr = rules.lootRules;
    const lootBits: string[] = [];
    if (lr.affixTierEnabled) lootBits.push(`词缀档位每 ${lr.affixTierWaveStep} 波提升 1 档、最高 ${lr.affixTierMax} 档${lr.affixCompoundEnabled ? `，${lr.compoundAffixMinTier} 档起出现复合词条` : ''}`);
    if (lr.luckSoftCap > 0) lootBits.push(`幸运超过 ${lr.luckSoftCap} 后按 ${pct(lr.luckSoftCapRate)} 折算${lr.luckSecondCap > 0 ? `、超过 ${lr.luckSecondCap} 再按 ${pct(lr.luckSecondCapRate)} 折算` : ''}`);
    if (lr.waveDropGuaranteed) lootBits.push('每波保底掉落 1 件装备');
    if (lr.bossMinRarity > 0 || lr.finalBossMinRarity > 0) lootBits.push(`小首领最低 ${lr.bossMinRarity} 星、终局首领最低 ${lr.finalBossMinRarity} 星`);
    if (lr.eliteWaveDropBonus > 0) lootBits.push(`精英波额外掉落 ${lr.eliteWaveDropBonus} 次`);
    if (lr.legendaryPityEnabled) lootBits.push(`连续 ${lr.legendaryPityCount} 件史诗后必出传奇词缀`);
    if (lr.forgeReforgeEnabled) lootBits.push(`铁匠重铸 ${lr.forgeReforgeCostBase} 金币起、每波涨价 ${lr.forgeReforgeCostGrowth}（费用 = 基础 + 涨价 × 波次）、每局最多 ${lr.forgeReforgeMax} 次`);
    if (lr.targetFarmEnabled) lootBits.push('背包内可按 T 切换定向套装掉落');
    if (lootBits.length > 0) lines.push(`掉落强化：${lootBits.join('；')}。`);
  }
  if (rules.twinBoss.enabled && (rules.mode === 'bossrush' || rules.mode === 'standard' || rules.mode === 'gamble')) {
    const tb = rules.twinBoss;
    // 按非零数值拼装狂暴强化说明，零值效果不再输出「回复 0% 生命」等不存在的机制。
    const enrageParts: string[] = [];
    if (Math.max(0, tb.enrageHealPct) > 0) enrageParts.push(`狂暴回复 ${pct(tb.enrageHealPct)} 生命`);
    if (Math.max(0, tb.enrageHaste) > 0) enrageParts.push(`攻速 +${pct(tb.enrageHaste)}`);
    if (tb.inheritMove) enrageParts.push('继承倒下者招式');
    const enrageText = enrageParts.length > 0 ? `一位倒下后另一位${enrageParts.join('、')}` : '一位倒下后另一位无额外强化';
    lines.push(
      `同场双王：两位首领同时登场（遭遇组合表最多 ${Math.min(TWIN_BOSS_ENCOUNTERS.length, Math.max(1, Math.round(tb.encounters)))} 种，连战模式超出后循环复用最后一组；其他玩法在本波配置两位及以上首领时触发），只有持有进攻令牌的首领使用主招，持令牌者头顶显示令牌标记与轮换倒计时弧；令牌每 ${tb.tokenInterval} 秒轮换（提前 ${tb.tokenWarnTime} 秒预警），伙伴生命 ×${tb.partnerHpMul}、伤害 ×${tb.partnerDmgMul}${tb.partnerGimmickEnabled ? `并会释放干扰招式（前摇 ${tb.partnerGimmickWindup} 秒）` : ''}；${enrageText}。`,
    );
  }
  // 牌组规则组关闭后退化为普通波次：波次事件、祭坛与通用精英词缀照常生效；开启牌组玩法时不使用这些机制。
  const waveMode =
    rules.mode === 'standard' ||
    rules.mode === 'defense' ||
    rules.mode === 'bossrush' ||
    rules.mode === 'gate' ||
    rules.mode === 'challenge' ||
    rules.mode === 'endless' ||
    rules.mode === 'gamble' ||
    (rules.mode === 'deck' && !deckGroupOn);
  if (waveMode && rules.altarEnabled && rules.mode !== 'gate') {
    lines.push(`每 ${rules.altarInterval} 波清场后出现余烬祭坛，三项祭品随机抽取、即选即生效。`);
  }
  if (rules.eliteAffixEnabled && !deckGroupOn) {
    // 牌组模式不使用通用精英词缀；精英狂欢生效时按子开关与类别上限过滤实际可出现的词缀。
    const carnivalOn = rules.mode === 'standard' && rules.eliteCarnival.enabled;
    if (carnivalOn) {
      const ec = rules.eliteCarnival;
      const capByCategory: Record<string, number> = {
        offense: Math.round(ec.offenseMax),
        defense: Math.round(ec.defenseMax),
        control: Math.round(ec.controlMax),
      };
      const names = eliteAffixPool(rules)
        .filter((affix) => capByCategory[affix.category] > 0)
        .map((affix) => affix.name);
      lines.push(
        names.length > 0
          ? `精英怪物随机携带${names.join('、')}词缀（受类别上限约束）。`
          : '当前类别上限均为 0，常规精英不会携带词缀（双生契约额外词缀与精英之王固定词缀除外）。',
      );
    } else {
      lines.push(`精英怪物随机携带${ELITE_AFFIXES.map((affix) => affix.name).join('、')}词缀。`);
    }
  }
  if (rules.legendaryAffixEnabled) lines.push('史诗与传说装备可附带传奇词缀与套装，套装 2 / 3 / 5 件逐档激活。');
  if (rules.autoEquipEnabled === false && !towerModeOn && !deckGroupOn && !gambleGroupOn) lines.push('自动穿戴已关闭：拾取装备会先收入背包，可手动穿戴或按 F 一键最优。');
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
  const mark = escapeHtml(titleFirstGlyph(normalized.meta.title || '烬'));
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
