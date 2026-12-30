import type { CombatStyle, GameConfig, GameplayMode } from '../game/types.ts';
import { THEME_PRESETS } from '../game/themes.ts';
import { GAME_TEMPLATES, buildGameFromTemplate } from './templates.ts';
import type { TemplateId } from './templates.ts';

// 内置完整示例作品：可直接从工坊或 ?example=<id> 进入游玩，每个示例绑定一个模板并补充主题与流派。
export interface BuiltinExample {
  id: string;
  title: string;
  glyph: string;
  tagline: string;
  description: string;
  template: TemplateId;
  themeIndex: number;
  // 示例可覆盖模板默认流派，让示例与介绍文案保持一致。
  combatStyle?: CombatStyle;
  // 空白骨架模板不限定玩法，示例可声明自身演示的玩法类型，供卡片标注与配置构建使用。
  mode?: GameplayMode;
}

export const BUILTIN_EXAMPLES: BuiltinExample[] = [
  {
    id: 'standard',
    title: '余烬远征 · 初火',
    glyph: '烬',
    tagline: '20 波四王标准远征 · 烬刃流派',
    description: '用三选一恩赐与装备构筑，按精英波与首领节奏打穿 20 波：第 1 波 4 爬行者 + 1 弓手，第 5/10/15/20 波熔核巨像、霜狱督军、虚空主母与深渊君王依次镇守，4 枚专属恩赐在升级时随基础恩赐一同出现。',
    template: 'standard',
    themeIndex: 0,
    combatStyle: 'ember',
  },
  {
    id: 'endless',
    title: '回廊无尽',
    glyph: '尽',
    tagline: '每轮指数增强 + 轮次宝箱 · 烬刃流派',
    description: '八波一轮、循环往复：每轮敌人生命 ×1.22、伤害 ×1.12，第 3 轮起附加轮换词缀，第 12 轮后进入软上限与终末回廊；轮末六位首领轮换坐镇，轮回宝箱给恩赐三选一并让你选择继续深入或存分撤离。',
    template: 'endless',
    themeIndex: 3,
    combatStyle: 'ember',
  },
  {
    id: 'horde',
    title: '疾风千军',
    glyph: '潮',
    tagline: '16 波怪潮 + 无双乱舞 · 烬刃流派',
    description: '16 波高密度怪潮：靠近敌人自动 360° 旋风斩（按住左键可手动挥砍），击杀叠加疾风连杀层数（每层攻速 +2%、移速 +1%，5 层解锁拾取范围强化与额外移速，10 层起每 5 秒释放余烬冲击波，15 层起触发金币雨、刷新闪避冷却并有 20% 概率引发余烬风暴）；击杀同时为无双槽充能，满槽按 Q 释放 4 秒无敌无双乱舞（旋斩吸附、击杀延长、收尾余烬风暴清弹）；第 5 波喘息、第 8 波熔核巨像、第 16 波深渊君王，swarmling、leaper 与成编弓手让潮水一浪快过一浪。',
    template: 'horde',
    themeIndex: 2,
    combatStyle: 'ember',
  },
  {
    id: 'bossrush',
    title: '四王试炼',
    glyph: '王',
    tagline: '四王 + 连战祝福 + 阶段 2 · 烬刃流派',
    description: '四波四王高难连战：熔核巨像、霜狱督军、虚空主母、深渊君王依次登场，每位带 4 名护卫；半血进入阶段 2 释放新招，击杀回复 30% 生命并从六种连战祝福中三选一，专属恩赐可在升级时抽到。',
    template: 'bossrush',
    themeIndex: 1,
    combatStyle: 'ember',
  },
  {
    id: 'defense',
    title: '核心守卫 · 铁壁',
    glyph: '核',
    tagline: '回环迷径 16 建塔点 + 4 塔种 · 指挥官塔防',
    description: '指挥官视角的回环迷径塔防：主角退居幕后，无需走位或放技能；在 16 个建塔点（含高地、超载与富矿特殊塔位）自由建塔，箭塔、速射塔、重炮塔、冰霜塔各司其职，首座箭塔半价 25 金，所有防御塔获得 25% 指挥官塔伤加成；10 波定稿压力曲线沿回环迷径一路打到深渊终主，升级、出售与索敌优先级都由你决定。',
    template: 'defense',
    themeIndex: 0,
    combatStyle: 'ember',
  },
  {
    id: 'survival',
    title: '永夜求生',
    glyph: '弹',
    tagline: '90 秒擦弹破晓闪避 · 灵弓流派',
    description: '90 秒自动射击生存：主角自动锁定 300 范围内最近敌人开火，玩家专注走位、闪避与技能；敌潮每 0.78 秒刷 5 只（同屏上限 60），28%/50%/72% 进度触发三选一补给（回血/护盾/强化），40% 触发 3 只精英潮，55% 起每 2.6 秒一轮 16 发收拢环形弹幕（24 伤害、带 50° 安全缺口、预警扇形与两段式落点提示）；贴近敌弹擦过可累积破晓充能（30 格），满槽后下一次闪避升级为破晓闪避——凝时慢动作、净化 140 范围敌弹并转化为余烬经验；撑到倒计时归零，黎明会替你清场。',
    template: 'survival',
    themeIndex: 2,
    combatStyle: 'bow',
  },
  {
    id: 'bounty',
    title: '残域搜刮',
    glyph: '猎',
    tagline: '210 秒搜打撤 + 8+2 背包 + 撤离点 · 灵弓流派',
    description: '进图搜刮、读条捡宝、完成 3 个悬赏目标，再从 2 个撤离点带着战利品活着离开：5 个搜刮点三档读条、背包 8 格 + 安全箱 2 格、犬王 0.6 进度登场；死亡掉包 70% 与 20% 金币；在突袭前一半时间内完成撤离可获抢先撤离奖励（+50% 金币），营地可治疗、扩容、升级保险箱与投保，成功撤离 3 次通关。',
    template: 'bounty',
    themeIndex: 2,
    combatStyle: 'bow',
  },
  {
    id: 'escort',
    title: '余烬护送',
    glyph: '护',
    tagline: '护火自动射击 + 检查点 + 加时 · 灵弓流派',
    description: '护住一簇灵火穿过三段长夜：守在灵火旁会自动对最近敌人开火，站在灵火旁且周围无敌人时才会推进，离开 3 秒后以 25% 回滚；检查点回复 12% 灵火、加时 6 秒并刷出 2 只精英；在灵火 180 范围内击杀敌人可添薪，每满 4 点直接推进灵火 1.5%；最终段霜狱督军守门，倒计时归零时在灵火旁可触发加时。',
    template: 'escort',
    themeIndex: 0,
    combatStyle: 'bow',
  },
  {
    id: 'capture',
    title: '影刃夺阵',
    glyph: '占',
    tagline: '阵眼自动射击 + 双阵加成 + 加时 · 影刃流派',
    description: '在 150 秒内争夺两处阵眼：站进未占领的阵眼会自动对最近敌人开火，圈内无敌人读条 12 秒占领，累计拿到 60 分即可获胜，超时进入加时赛或判负；首占奖励金币、冲击波与回血，双阵期间每秒 3 分且伤害 +10%，持旗手会反向削减进度，第 2 次占点后机关裁决者登场。',
    template: 'capture',
    themeIndex: 4,
    combatStyle: 'shadow',
  },
  {
    id: 'gate',
    title: '命门行者',
    glyph: '门',
    tagline: '稀有度门 + 跳过/刷新/放逐 + 共鸣 · 影刃流派',
    description: '每清一波推开三选一命运之门：稀有度随 5/10 波分段提升，可跳过换金币、刷新或放逐，30% 概率出现血誓诅咒门；集齐前置恩赐自动触发 10 枚共鸣恩赐，第 5/10/12 波由熔核巨像、千面幻后与深渊君王守门。',
    template: 'gate',
    themeIndex: 4,
    combatStyle: 'shadow',
  },
  {
    id: 'challenge',
    title: '沙漏试炼',
    glyph: '挑',
    tagline: '综合评分 100 + S 级 + 每日词缀 · 雷刃流派',
    description: '倒计时 210 秒内清空八波来敌并击败熔核巨像与霜狱督军：默认狂热战意与精英入侵双词缀，时间 40 / 生存 25 / 连击 20 / 无伤 15 四项综合评分，S 级需 ≥90 分且至少 3 项达 80%；每日挑战按日期固定抽 3 条词缀。',
    template: 'challenge',
    themeIndex: 2,
    combatStyle: 'storm',
  },
  {
    id: 'twinboss',
    title: '双王轮影',
    glyph: '双',
    tagline: '同场双王 + 令牌轮换 + 狂暴继承 · 霜刃流派',
    description: '六场同场双王：两位首领共用一枚进攻令牌（持令牌者头顶显示令牌与倒计时弧），每 3.5 秒轮换、轮换前 0.5 秒预警，只有持令牌者进攻；在首领招式命中瞬间闪避可触发完美闪避——凝时慢动作并让首领露出 1.6 秒破绽（承伤 +40%）；一位倒下后另一位回复 30% 生命、提速并继承其招牌招式；六场遭遇按表推进，半血阶段 2 与连战祝福全程生效。',
    template: 'twinboss',
    themeIndex: 1,
    combatStyle: 'frost',
  },
  {
    id: 'elitecarnival',
    title: '精英狂欢 · 词缀盛宴',
    glyph: '冠',
    tagline: '8 词缀组合 + 精英猎手回馈 · 雷刃流派',
    description: '十波精英狂潮：精英按类别上限随机携带 1–3 条词缀，冰环、投石与再生 3 种新词缀加入混池；击杀精英回复 12% 生命并刷新技能，6 秒连杀触发冲击波；第 5 波精英之王带 3 词缀与宝箱，第 10 波深渊君王与精英之王同场，精英必掉装备。',
    template: 'elitecarnival',
    themeIndex: 4,
    combatStyle: 'storm',
  },
  {
    id: 'cursetrial',
    title: '血月诅咒',
    glyph: '咒',
    tagline: '自选诅咒 + 试炼等级 + 奖励倍率 · 影刃流派',
    description: '十波高压试炼：开局与每两波在试炼祭坛三选一签下诅咒契约（可跳过回 20% 生命），试炼等级提升奖励金币与幸运倍率（0.5–3.0）；每波附带血月、金雨、猎杀令或疾风天象事件，终局深渊君王与千面幻后同场，咒痕怪 hexpriest 会叠加易伤印记。',
    template: 'cursetrial',
    themeIndex: 4,
    combatStyle: 'shadow',
  },
  {
    id: 'siege',
    title: '王城攻防',
    glyph: '城',
    tagline: '要塞环廊 + 6 塔 + 指挥官攻城塔防 · 六塔全开',
    description: '指挥官视角的要塞环廊塔防：主角退居幕后，在 16 个建塔点（含特殊塔位）与 6 种防御塔之间专心布防，防御塔获得 25% 指挥官塔伤加成；首领进入塔 90px 停步攻城，爆破工冲向防御塔自爆，塔被毁后可半价重建；12 波定稿压力曲线包含熔核巨像、机关裁决者与终局破城之王 + 深渊君王同场。',
    template: 'siege',
    themeIndex: 2,
    combatStyle: 'bow',
  },
  {
    id: 'gamble',
    title: '千金一掷',
    glyph: '赌',
    tagline: '完整 21 点 + 目标筹码 + 老虎机 · 赌坊',
    description: '完整单机 21 点赌局：开局 100 筹码与无风险教学手，随后进入正式赌桌，在 12 手内把筹码赢到 300 目标；每手选择押注后要牌（达到 21 点自动锁定）、停牌、翻倍或收手，庄家 17 点停牌；每 2 场胜局转一次老虎机，剑势/盾护/生命/金币/星光/骰子/宝石/骷髅符号带来下注加成与筹码变动，达成目标即可兑现离场。',
    template: 'gamble',
    themeIndex: 3,
    combatStyle: 'ember',
  },
  {
    id: 'deck',
    title: '尖塔攀登',
    glyph: '塔',
    tagline: '抽牌/能量/意图 + 12 层 + 3 首领 · 雷刃流派',
    description: '每回合抽 5 张牌、3 点能量：读懂敌人头顶意图，在攻击与格挡之间分配能量；12 层尖塔由典藏长、钟楼夫人与尖塔之主分段镇守，营地可休息回血或升级卡牌，精英与首领掉落 6 枚专属遗物，每场胜利三选一加牌可跳过换金币。',
    template: 'deck',
    themeIndex: 4,
    combatStyle: 'storm',
  },
  {
    id: 'blank',
    title: '自由骨架 · 初试锋芒',
    glyph: '始',
    tagline: '3 波最小骨架 · 烬刃流派',
    description: '由「空白项目」生成的最小可玩示例：选用波次远征玩法，三波骨架（初试身手、敌潮渐起、首战强敌）与 24 项基础恩赐，不启用额外规则组与专属恩赐；可直接试玩，也可在创作器里以此骨架任选 12 种玩法，自由编排规则、波次、首领、恩赐与主题。',
    template: 'blank',
    themeIndex: 3,
    combatStyle: 'ember',
    mode: 'standard',
  },
];

// 按编号获取内置示例定义。
export function getBuiltinExample(id: string): BuiltinExample | undefined {
  return BUILTIN_EXAMPLES.find((item) => item.id === id);
}

// 按编号构建内置示例的完整配置：套用绑定模板后覆盖标题、主题、可选流派与空白骨架的玩法类型。
export function buildExampleConfig(id: string): GameConfig | null {
  const example = getBuiltinExample(id);
  if (!example) return null;
  const template = GAME_TEMPLATES.find((item) => item.id === example.template);
  if (!template) return null;
  const preset = THEME_PRESETS[example.themeIndex] ?? THEME_PRESETS[0];
  const config = buildGameFromTemplate(example.template, {
    id: `example-${example.id}`,
    title: example.title,
    tagline: example.tagline,
    theme: preset.theme,
    mode: example.mode ?? (template.mode === 'any' ? undefined : template.mode),
  });
  if (example.combatStyle) config.rules.combatStyle = example.combatStyle;
  return config;
}
