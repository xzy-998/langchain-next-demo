# 第 20 轮：现有实现逐个评审（对照调研结论找出 17 个模板同质化根源）

- 评审时间：2026-12-26 20:10（调研阶段第 20 轮）
- 评审方法：通读 `src/studio/templates.ts`（16 个模板全部 build 函数）、`src/game/modes.ts`（10 个玩法定义与 `DEFAULT_MODE_RULES`）、`src/studio/examples.ts`（5 个内置示例）、`src/game/types.ts`（`GameConfig`/`ModeRules`/`BoonDef`/`GameState` 等）、`src/game/schema.ts`（默认 20 波、18 恩赐）、`src/game/events.ts`（祭坛事件/命运之门池/波次事件）、`src/game/daily.ts`（6 条每日词缀）、`src/game/affixes.ts`（5 条精英词缀）、`src/game/game.ts` 相关片段（`bossQueue`、`endlessWaveMeta`、`rollGates`、目标选择等）、`tests/*.test.mjs` 用例清单；对照第 01–19 轮调研结论逐条比对。
- 说明：计划中 17 个主题模板对应代码中当前 15 个主题模板 + 2 个尚未实现的新模板（16 命运赌坊、17 尖塔牌组），另有空白模板。下文使用「现名 → 目标名」表示计划中的命名调整。

## 一、总览表

| # | 模板（现名 → 目标名） | 当前 mode | 当前引擎专属逻辑 | 波次/首领（现状） | 专属内容 | 目标特色（调研结论） | 差距 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 余烬远征（standard） | standard | 无（标准：连杀赏金、祭坛、波次事件、精英词缀、传奇词缀） | 默认 20 波，4 首领（熔核守卫 / 霜狱督军 / 虚空主母 / 深渊君王） | 无 | 标准 ARPG 波次清怪 + 刷宝构筑基线；补词缀档位、幸运软上限、清波保底、重铸（第 13/14 轮） | 中 |
| 2 | 无尽试炼 → 无尽回廊 | endless | 八波一轮循环、轮换首领（`endlessBossEnabled`）、每轮 +2 普通怪 +1 精英（`endlessExtraPerCycle/endlessElitePerCycle`）、轮次精英概率最高 0.65 | 8 波循环；轮末不编排首领，由轮换机制坐镇 | 2 枚数值恩赐（洞察 +12% 经验、壁垒 +8 防御） | 指数缩放 HP ×1.22^(cycle−1)、伤害 ×1.12^(cycle−1)、轮换词缀、轮次宝箱、主动撤离/存分、12 轮软上限（第 11 轮） | 大 |
| 3 | 疾风割草 → 千军割草 | standard | 无（仅数值 + 16 波编排；第 8/16 波首领） | 16 波，2 首领 | 无 | 疾风连杀（击杀叠层：普怪 +1 / 精英 +3 / 首领 +8，上限 15，每层 +2% 攻速 +1% 移速，3.5 秒断连，5/10/15 档位奖励）、弓流派、敌群密度、16 波低 HP 成长（第 05 轮） | 大 |
| 4 | 首领连战（bossrush） | bossrush | `bossRushHealPct`（击杀首领回血）、`bossRushBlessingEnabled`（随机连战祝福）与连胜计数 | 4 波 4 首领（golem / warden / matriarch / overlord，均同屏 1 只顺序出场） | 无（祝福从公共恩赐池抽） | 6 选 3 祝福、首领 50% 血量进入阶段 2、连战恢复与祝福组合（第 06 轮） | 中 |
| 5 | 核心守卫（defense） | defense | 核心（coreHp/coreRegen）、自动环绕塔（towerCount 3、towerRadius 168、towerKindMode='cycle' → rapid/cannon/frost）、`coreRepairEnabled`、敌人直扑核心 | 8 波；wave4 golem、wave8 overlord | 无 | 经典线性塔防：固定路径（lane/snake）、建塔点、4 塔种（基础箭塔/速射/重炮/冰霜）、建塔/升级 Lv2×1.55/Lv3×2.3/出售 70%、索敌（默认 First）、起始金币 150–180、清波奖励、提前召唤、波次预告（第 04/17 轮） | 特大 |
| 6 | 永夜弹幕 → 绝境求生 | survival | `survivalSeconds/Interval/Batch/EnemyCap`、空投补给（`survivalSupplyInterval/Packs/HealPct`）、精英潮（`survivalEliteAtPct`）、弹幕开关（`survivalBarrageEnabled`） | 无波次；4 组敌人池 | 无 | 90 秒时间轴、补给三选一（25/45 秒）、50% 精英潮、80–90 秒 12 弹 45° 缺口弹幕、同屏接触上限、专属恩赐（第 07 轮） | 中 |
| 7 | 猎杀契约 → 悬赏猎人（搜打撤） | bounty | 契约轮（5 契约 × 3 精英目标 × 45 秒）、4 种契约词缀（迅捷/铁壁/狂怒/重金）、奖励金币与高稀有装备 | 5 组敌人池（无波次清场） | 无 | 搜打撤：210 秒突袭、搜刮读条三档（0.8/1.6/2.6 秒）、8+2 背包与安全箱、2–3 撤离点、阵亡掉落与保险、猎人营地经济闭环（第 03 轮） | 特大 |
| 8 | 灵火护送（escort） | escort | 灵火（`escortFlameHp` 1000）、`escortDuration` 75 秒、出怪间隔/批量、敌人直扑灵火、灵弓流派 | 无传统波次；4 组敌人池 | 无 | 推车 Payload：3 段 2 检查点、玩家 160px 内且 120px 内无敌人才推车、离开 3 秒回滚 0.25×、灵火回血 1.5%/秒 + 10% 攻速、加时（第 08 轮） | 大 |
| 9 | 影刃夺阵 → 据点争夺 | capture | 2 据点（`captureZones`）、占领 12 秒（`captureSeconds`）、半径 118、时限 140 秒、出怪间隔、争夺暂停/回落、影刃流派（冲刺标记破绽 + 暴击） | 无传统波次；4 组敌人池 | 无 | Control：2 据点、争夺暂停/保留、衰减 50%、目标分 60、加时、区域 Buff（`captureScorePerSecond/TargetScore/ContestPause/DecayRate/OvertimeEnabled/ZoneBuffPct`）、专属恩赐（第 08 轮） | 中 |
| 10 | 命运之门（gate） | gate | 每清一波开一次门：`gateChoices` 3 扇（门池 7 种：恩赐/财富/复苏/武装/力量/生机/血誓诅咒，`rollGates` 均匀洗牌抽取）、`gateCurseEnabled` | 12 波（默认 11 波 + 终局 overlord） | 无（门内“恩赐”仍是公共 18 数值池） | 按波次稀有度权重 70/26/4 → 55/35/10 → 40/40/20、共鸣（双重）恩赐、跳过奖励金币 15+4×波 + 4% 回血、刷新 10+6×次数、每局放逐 2 次、诅咒门明码标价（第 09 轮） | 大 |
| 11 | 限时试炼 → 沙漏试炼 | challenge | `challengeSeconds` 210、`challengeModifierIds`（frenzy、elite_invasion 两条来自每日词缀池）、按剩余时间比例评 S/A/B/C、记录最高评级与最快用时 | 8 波；wave4 golem、wave8 warden | 无 | 综合评分 100 = 时间 40 + 生存 25 + 连击 20 + 无伤/全清 15；S≥90 / A≥75 / B≥58 / C≥40；连击倍率 ×1.0–2.0；PB 分段；每日种子 hash + 3 词缀（12+ 池）；专属恩赐（第 10 轮） | 大 |
| 12 | 双王车轮战 → 双王轮影 | bossrush（复用） | **无专属**：同波两个 boss 条目 → 第二只进 `bossQueue`，等第一只死亡后才出场（`game.ts` 4412/4422/5589 行）——是顺序车轮，不是同场双王 | 6 波 ×2 首领（golem+warden、matriarch+mirage、golem+arbiter、warden+mirage、arbiter+matriarch、overlord+arbiter） | 无 | 同场双王：`twinBossEnabled`、轮流进攻令牌 3.5 秒、伙伴 HP ×0.6 伤害 ×0.75、一人倒下后另一人狂暴（回血 30% + 15% 攻速 + 新招式）、击杀顺序后果（第 06 轮） | 特大 |
| 13 | 精英狂欢（elitecarnival） | standard（复用） | **无专属**：`eliteAffixEnabled`（默认已开）+ 祭坛间隔 3 + 波次中部分条目 `elite: true` + 掉落数值 | 10 波；wave4 mirage、wave8 arbiter、wave10 overlord | 无（精英词缀是全局系统 5 条） | 词缀扩充至 8 条三类（进攻 ≤2、防御 ≤1、控制 ≤1）、词缀数 1–3 随波次、冰环/投石/再生、词缀数→奖励、击杀精英回血 12% + 刷新 Q/E、6 秒连杀冲击波、狂欢波/精英之王、5 枚专属恩赐（第 12 轮） | 大 |
| 14 | 诅咒试炼（cursetrial） | standard（复用） | **无专属**：每波固定 wave event 轮换（bloodmoon/goldrain/hunt/swift）+ 祭坛间隔 2 + 掉落数值 | 10 波；wave5 arbiter、wave10 overlord+mirage（顺序） | 无 | 自选诅咒契约（开局 + 每 2 波三选一或跳过回血 20%）、试炼等级（+1/高危 +2）、奖励倍率 1+0.2×等级、8 条诅咒池、5/10/15 里程碑、`bestTrialLevel` 与试炼榜、4 枚专属恩赐（第 12 轮） | 特大 |
| 15 | 塔防围城 → 攻城塔防 | defense（复用） | **无专属**：`towerCount` 4、`coreHp` 1700、`coreRegen` 0.003、灵弓流派、10 波含 4 首领 + 终局双王 | 10 波；wave4 golem、wave7 arbiter、wave9 mirage、wave10 overlord+warden（顺序） | 无 | 硬核长路径多塔种塔防 + 首领攻城（boss 攻击/摧毁防御塔、多波次预告、更高塔种与升级上限）+ 第 04/17 轮规则 | 特大 |
| 16 | 命运赌坊（新增） | 未实现 | 无 | 无 | 无 | 押注/收手（21 点）、连杀老虎机（每 8 杀触发）、筹码 × 倍率（Balatro 式）、灌铅骰子恩赐、破产保护（第 02 轮） | 全新 |
| 17 | 尖塔牌组（新增） | 未实现 | 无 | 无 | 无 | 手牌 5 / 能量 3、抽牌/弃牌/消耗牌堆、意图预告、格挡、三选一牌奖励（可跳过）、篝火、遗物=恩赐、进阶 A1–A20、牌组 12–16 张（第 01 轮） | 全新 |
| 18 | 空白项目（blank） | 任意 | 最小骨架（3 波） | 3 波 | 无 | 保留为自由创作骨架，不配固定示例 | — |

## 二、同质化根源（按影响排序）

### R1 同一个工厂函数 + 数值补丁

- 15 个 `buildXxx()` 全部以 `const config = createDefaultGameConfig();` 开头，然后 `applyIdentity(...)` + `Object.assign(config.player/scaling/loot, …)` + `applyRules(config, mode, patch)` + 替换 `config.waves`。各模板之间代码结构高度雷同（例如 `buildHorde` 与 `buildEliteCarnival`、`buildCurseTrial` 的 player/scaling/loot 补丁数值只有个位数差别）。
- 没有共享助手层，也没有“基础配置 + 差异补丁”的声明式模板定义；模板之间复制粘贴导致后续调参要改 15 处。

### R2 全局共享的内容池，没有任何模板专属内容

- 普通敌人只有 9 种（`crawler/archer/brute/bomber/assassin/shaman/flyer/totem/splitter`，`types.ts:64`），首领只有 6 种（`golem/warden/matriarch/overlord/mirage/arbiter`，`types.ts:75`），**全部模板共用同一套数值、行为与外观**。
- 恩赐池 18 枚（`schema.ts:330–500`）全部是数值型：14 枚 stat（攻击倍率、最大生命、暴击、暴伤、攻速、移速、吸血、技能强度、冷却、首领伤害等）+ 4 枚 special（减伤 5%、击杀回血 0.6%、金币 +15%、经验 +10%、处决 +20%、霜噬 +14%、塔芯 +12%、巨像 +8%）。**没有任何机制型恩赐**（改变规则、动词或资源循环的恩赐），也没有模板专属恩赐；唯一新增的是无尽模板的 2 枚数值恩赐（`insight` 经验、`aegis` 防御，`templates.ts:245–265`）。
- 战斗流派 5 种（烬刃/霜刃/雷刃/影刃/灵弓，`modes.ts:14–60`）全局共享，模板只改默认值（escort/siege 用弓、capture 用影、challenge 用雷、twinboss 用霜、elitecarnival/cursetrial 用雷/影）。流派本身是通用的“全模板可用”，不是模板专属机制。
- 波次事件 4 种（bloodmoon/goldrain/hunt/swift）、每日/挑战词缀 6 条（`daily.ts`）、命运之门 7 种、祭坛事件池（`events.ts`）、5 档稀有度与套装/传奇词缀——全部模板共享。
- 结果：无论玩哪个模板，看到的怪、打的 Boss、拿的恩赐、开的门、掉的装备都是同一套内容，只是排列组合与数量不同。

### R3 默认开关全部为 true，导致“标准 ARPG 体验”泄漏到几乎所有模板

- `DEFAULT_MODE_RULES`（`modes.ts:177–235`）中 `killStreakEnabled: true`、`altarEnabled: true`（间隔 4）、`eliteAffixEnabled: true`、`legendaryAffixEnabled: true`、`waveEventsEnabled: true` 默认全开。
- 只有少数模板显式关闭（escort/capture 关闭 `waveEventsEnabled`，gate 关闭 `altarEnabled`，twinboss 关闭 altar/waveEvents）；其余模板不写就继承全部默认 → 连杀赏金、祭坛三选一、精英词缀、传奇词缀、波次事件在不同模板中重复出现，玩家体感是“同一个游戏的不同难度”。只有 `elitecarnival`（`altarInterval: 3`）和 `cursetrial`（`altarInterval: 2`）体现为“祭坛更频繁”，而这本应是它们专属机制的位置。

### R4 核心动词在所有模板中完全相同

- 每个模板玩家的操作循环都是：移动 → 普攻（按住）→ Q 裂空斩 → E 焚天斩 → 闪避 → 升级三选一（数值恩赐）→ 清波 → 捡装备/自动分解 → 继续。没有模板要求一个“其他模板不需要做的决策”。
- 调研结论的“专属动词”（第 18 轮 §五）应为：塔防=选位建塔/升级/索敌；搜打撤=搜刮读条/背包管理/撤离时机；赌坊=押注/收手/爆牌；牌组=抽牌/能量分配/格挡；精英狂欢=看词缀调整打法；诅咒试炼=选诅咒换收益；连战=祝福构筑。现状除“护送/占点”的走位要求略有不同外，其余模板的动词与标准模式一致。
- 数值差异（`baseAttack` 25–32、`baseHp` 230–340、`attackInterval` 0.34–0.42、`moveSpeed` 285–320）玩家几乎感知不到，只会觉得“这模板和那个模板差不多”。

### R5 模式复用与模式重叠

- 10 个 mode 承载 15 个主题模板：`standard` 被 4 个模板复用（standard、horde、elitecarnival、cursetrial）；`bossrush` 被 bossrush 与 twinboss 复用；`defense` 被 defense 与 siege 复用；其余 survival/bounty/escort/capture/gate/challenge/endless 各 1 个。
- 复用模板的“差异”基本是数值（twinboss：两首领顺序出场 + 数值补丁；siege：多一座自动塔 + 10 波编排 + 灵弓），没有新增引擎机制。
- 同一 mode 的 4 个模板在 `rules` 上的差异只有：`combatStyle`、`altarInterval`、精英数量、掉落数值——即 `ModeRules` 绝大多数字段在所有模板中取相同值。

### R6 恩赐系统是纯数值池，构筑没有分化

- 18 + 2 枚恩赐全部是线性数值叠加（攻击 +14%、暴击 +7%、攻速 +10% 等），任意模板都抽同一池；没有“本模板专属”“改变玩法”的恩赐。
- 第 09 轮调研（构建分化、稀有度、共鸣、跳过、刷新、放逐）与第 01/02/05/10/12 轮要求的专属恩赐均未实现；`RULE_PRESETS` 的三档只是数值缩放。

### R7 波次表模板化、首领复用

- 所有 10 波模板的波次表结构高度相似：第 1 波 `crawler (+archer)`，中段在 9 种怪之间轮换，末波 1–2 个首领；精英靠 `elite: true` 标记。
- 6 个首领在每个模板几乎都会登场：golem 出现于 standard/bossrush/twinboss/defense/challenge/siege；warden 出现于 standard/bossrush/twinboss/challenge/siege；matriarch 出现于 standard/bossrush/twinboss；arbiter 出现于 twinboss/elitecarnival/cursetrial/siege；mirage 出现于 twinboss/elitecarnival/cursetrial/siege；overlord 几乎每个模板终局都会出现。同一个首领在哪个模板都是同一套行为（没有模板专属首领或模板专属 Boss 机制）。
- 没有按模板设计节奏：10 波模板大多是 8–12 波线性难度（`enemyHpPerWave` 0.12–0.2、`enemyDamagePerWave` 0.05–0.11），缺少第 13 轮的“尖峰 → 喘息 → 尖峰”骨架（第 6 波喘息、第 10 波终局 Boss 等）。

### R8 剧情与主题是文本皮肤

- 15 个模板各有 `overline`、`heroRole`、`victoryTitle/Sub`、`defeatTitle/Sub`、多数有 `intro/ending`，并用 `THEME_PRESETS` 换配色；但敌人外观、首领招式、关卡布局、掉落类型全部不变（`theme` 只影响颜色与音乐调式）。`intro`/`ending` 文本很好，但只是皮肤层。

### R9 示例与上手缺位

- `BUILTIN_EXAMPLES` 只有 5 个（escort、twinboss、gate、challenge、endless，`examples.ts:19–66`），其余 10 个主题模板（standard、horde、bossrush、defense、survival、bounty、capture、elitecarnival、cursetrial、siege）**没有内置示例**，不满足用户“每个模板都配套对应完整的示例”。
- 模板卡片只有手写 `highlights` 标签，没有 `signature`（一句话专属决策）、`features`、专属内容清单或动态预览；没有首分钟脚本/教学拍（第 19 轮）。
- 每个模板的开局顺序相同：标题 → 序章（可选）→ 第 1 波 → 数值三选一，前 60 秒体验完全一致。

### R10 数值骨架相近、缺少差异化节奏

- 10 个 10 波左右模板的成长参数集中在 `enemyHpPerWave` 0.12–0.2、`enemyDamagePerWave` 0.05–0.11、`eliteHpMult` 1.8–2.6、`goldMultiplier` 1.15–1.6；没有模板使用不同的缩放模型（如第 11 轮的指数、第 12 轮的 Heat、第 10 轮的连击倍率、第 05 轮的连杀层数、第 07 轮的时间轴），也没有喘息波/教学波/精英波/终局波的结构差异。

## 三、逐模板评审

> 每项包含：现状 → 差距（对照调研）→ 改造方向 → 工作量估计（S < M < L < XL）。

### 1. 余烬远征（standard）— 标准 ARPG 基线

- 现状：默认配置 20 波、4 首领（熔核守卫/霜狱督军/虚空主母/深渊君王）、18 数值恩赐；连杀赏金（每 15 杀）、祭坛间隔 4、精英词缀（5 条）、传奇词缀与套装、波次事件、传奇保底（史诗 50%/传说 100% 词缀与套装）全部开启；3 障碍物。
- 差距：作为基线本身合格，但要承载第 13/14 轮的新通用系统：波次契约与尖峰/喘息骨架、词缀档位（T1–T5）、幸运软上限、清波保底/小 Boss 史诗保底/终局传说保底、铁匠重铸等金币出口；另外需要模板元数据（`signature`、`features`）、内置示例与首分钟教学波。
- 改造方向：作为“通用基线”保留 20 波，但波次按尖峰/喘息重排；补通用保底/软上限/重铸；新增“余烬远征”专属恩赐 4–6 枚（机制型）；补充内置示例。
- 工作量：M。

### 2. 无尽试炼 → 无尽回廊（endless）

- 现状：8 波一轮循环（`endlessWaveMeta` 计算 cycle）；每轮追加 `endlessExtraPerCycle = 2` 普通怪与 `endlessElitePerCycle = 1` 精英；轮次精英概率 `min(0.65, 0.28 + (cycle−1)×0.06)`；轮末不编排首领，由轮换首领机制按轮次坐镇（`endlessBossEnabled`）；2 枚数值恩赐；记录最高波次。
- 差距（第 11 轮）：只有“数量递增 + 轮换 Boss”，缺少指数缩放（HP ×1.22^(cycle−1)、伤害 ×1.12^(cycle−1)、移速 +3%/轮封顶 30%）、每轮轮换词缀、轮次宝箱（金币 + 恩赐三选一 + 回复 25%）、主动“存分/撤离”结算与评级、12 轮后软上限；恩赐中没有无尽专属机制恩赐。
- 改造方向：新增 `endlessCycleHpMul/endlessCycleDmgMul/endlessCycleSpeedAdd`、`endlessCycleModifierEnabled`、`endlessCycleChestEnabled`、`endlessBankEnabled`、`endlessSoftCapAfter`；轮末弹“轮次宝箱三选一 + 继续/带着分数撤离”选择（复用 `ui.showChoice`）；新增 4–6 枚无尽专属恩赐（如“越战越勇”“轮回行者”）。
- 工作量：L。

### 3. 疾风割草 → 千军割草（horde）

- 现状：`mode: 'standard'`，16 波，快攻速/高移速/高密度数值补丁；第 8/16 波为 Boss（默认波次里的 boss 条目）；其余全部继承 standard（连杀赏金、祭坛、精英词缀、传奇词缀、波次事件）。**没有连杀层数、没有弓流派、没有割草专属机制。**
- 差距（第 05 轮）：缺“疾风连杀”——击杀叠层（普怪 +1、精英 +3、首领 +8，上限 15），每层 +2% 攻速 +1% 移速，3.5 秒无击杀清空，5/10/15 层达到不同档位（奖励/额外掉落/范围冲击）；缺“敌群密度”专属规则（同屏上限、批量刷怪、快速敌人比例）；缺默认弓流派或可选割草姿态；缺草系专属恩赐（如“连杀延长”“层数上限 +5”）。
- 改造方向：新增 `killRushEnabled`、`killRushDecaySeconds`（3.5）、`killRushMaxStacks`（15）、`killRushAttackPerStack`（0.02）、`killRushMovePerStack`（0.01）及档位规则；HUD 增加连杀层数条；`standard` 波次按 16 波高密度重排（第 8/16 波 Boss），第 2/4/6… 波加喘息；新增 4 枚连杀专属恩赐。
- 工作量：L。

### 4. 首领连战（bossrush）

- 现状：`mode: 'bossrush'`，4 波 4 首领（golem/warden/matriarch/overlord），每波含小怪；击杀首领按 `bossRushHealPct` 回血并（`bossRushBlessingEnabled`）获得随机连战祝福（从公共恩赐池抽）；显示连胜层数。
- 差距（第 06 轮）：缺“6 选 3 祝福”选择界面（现在是随机给 1 枚）、缺二级 Boss 阶段（50% 血进入阶段 2 的新招式/加速）、缺 Boss 顺序可选/连战词缀（如“复活一次”“狂暴计时”）、缺连战专属恩赐。
- 改造方向：把祝福改为击杀后三选一或 6 选 3（复用 `showChoice`）；Boss 血量 50% 触发阶段 2；新增 `bossRushPhase2Enabled`、`bossRushChoiceCount`（3）、`bossRushCurseEnabled`；专属恩赐 4 枚。
- 工作量：M–L。

### 5. 核心守卫（defense）— 经典线性塔防

- 现状：`mode: 'defense'`；核心（半径 44）有血量与回复；`towerCount` 座塔自动放在以核心为圆心、`towerRadius` 为半径的圆周上（角度均分），塔型由 `towerKindMode`（cycle → rapid/cannon/frost）决定；塔自动索敌开火（`updateTowers`）；`coreRepairEnabled` 下清波/击杀首领回血；敌人直线冲核心；8 波（wave4 golem、wave8 overlord）；**玩家不能建塔、不能选塔种、不能升级/出售、没有路径、没有金币经济、没有索敌优先级**。
- 差距（第 04/17 轮）：用户明确要求“塔防应该是一条路出怪，然后建造防御塔”。缺：固定路径（lane/snake 路径点）、建塔点（10–16 个、覆盖率校验）、4 塔种（基础箭塔 50g 34 伤/0.8s/360 射程；速射塔 65g 18/0.35s/320；重炮塔 90g 55/1.6s/340 溅射 90；冰霜塔 75g 14/1.0s/330 减速 40% 1.6s）、升级 Lv2 ×1.55 伤害 +10% 射程 / Lv3 ×2.3 +20%、出售返还 70%、索敌优先级（first/strongest/nearest/mostHp）、起始金币 150–180、清波金币、提前召唤奖励、波次预告、塔攻/弹道/击杀反馈、点击建造交互（第 16 轮）、金币出口与产出比（第 14 轮）。
- 改造方向：按第 17 轮 `towerPath`（lane/snake）重做守核模式：保留核心与玩家协防，但塔由玩家在建塔点点选建造；新增 `towerBuildEnabled`、`towerPath`、`towerPathHalfWidth`、`towerSpotCount`、`towerStartGold`、`towerBuildCost`、`towerUpgradeCost`、`towerSellRefundPct`、`towerMaxLevel`、`towerClearBonus`、`towerEarlyCallBonus`、`towerSpotCoverageMin` 等字段；替换现有“自动环绕塔”与 `towerKindMode`（direct 模式可保留旧逻辑兼容）。新增 4–6 枚塔防专属恩赐（如“工程师：塔伤害 +8%”“赏金：清波金币 +20%”“霜核：冰霜塔减速 +10%”“破甲：重炮塔对护甲 +20%”）。
- 工作量：XL（本次改造的最大项之一）。

### 6. 永夜弹幕 → 绝境求生（survival）

- 现状：`mode: 'survival'`，90 秒倒计时；`survivalInterval` 1.05 秒/批 3 只，同屏上限 36；空投补给（间隔 15 秒、3 个补给包、回血 10%）；`survivalEliteAtPct` 0.45 触发精英潮；`survivalBarrageEnabled` 环形弹幕；`waveEventsEnabled` 默认 true。
- 差距（第 07 轮）：缺少明确的 90 秒时间轴分段（开场/25 秒补给/45 秒补给/50% 精英潮/80–90 秒 12 弹 45° 缺口弹幕/倒计时结束清场），补给没有三选一（固定回血包），没有“同屏接触上限 4 只”的贴身威胁控制，弹幕模式/数量未按调研数值配置，没有专属恩赐与专属敌人（如高威胁近战接触怪）。
- 改造方向：新增 `survivalTimelineEnabled`、`survivalSupplyChoiceCount`（3）、`survivalBarrageCount`（12）、`survivalBarrageGapDeg`（45）、`survivalContactCap`（4）、`survivalClearOnTimer`；把补给改为三选一（回血/护盾/临时增益，复用 `showChoice`）；弹幕定时 80/86 秒两波；新增 4 枚生存专属恩赐。
- 工作量：L。

### 7. 猎杀契约 → 悬赏猎人（搜打撤）

- 现状：`mode: 'bounty'`，5 份契约；每份 45 秒内击杀 3 名精英悬赏目标；目标词缀 4 种（迅捷/铁壁/狂怒/重金，`game.ts:404`）；完成奖励金币 + 高稀有装备。玩法本质是“限时猎杀精英”，**没有任何搜刮/背包/撤离/阵亡掉落/安全箱/营地经济**。
- 差距（第 03 轮，194 个来源的专题）：目标特色应为搜打撤——210 秒突袭时限、场景内搜刮点与三档读条（0.8/1.6/2.6 秒，受击打断）、8+2 背包与安全箱（安全箱物品撤离失败也保留）、2–3 个撤离点（读条撤离，可能有条件）、阵亡掉落背包物品与保险、猎人营地（金币采购装备/扩容/保险）、可选悬赏契约（击杀精英额外奖励）、12 条规则字段（具体字段名读 `03-extraction-shooter.md` 第「落地建议」节）。
- 改造方向：保留 `bounty` 模式 ID 与悬赏作为“可选奖励/目标”，把核心循环重做为“进入突袭（时限 210 秒）→ 搜刮读条 → 击杀守卫/悬赏 → 前往撤离点读条撤离 → 带出战利品”；阵亡时掉落背包（安全箱保留）；新增读条交互（`ui` 进度条）、撤离点、搜刮点、安全箱、营地商店面板（金币出口）；新增搜打撤专属恩赐（如“轻装：搜刮读条 −15%”“保险箱：安全箱 +2 格”“猎人之眼：悬赏目标额外掉落”）。
- 工作量：XL（全新系统，第二大项）。

### 8. 灵火护送（escort）

- 现状：`mode: 'escort'`，灵火 1000 血、75 秒内护送抵达终点；敌人直扑灵火；出怪间隔 1.5 秒/批 3 只；4 组敌人池；灵弓流派；无波次事件；`altarEnabled` 等默认开启（是否实际触发取决于护送模式的清波逻辑）。
- 差距（第 08 轮）：缺 Payload 推车机制——3 段推进 + 2 个检查点；玩家在灵火 160px 内且 120px 内无敌人才推进，否则停；离开 3 秒后按 0.25× 回滚；推进时灵火回血 1.5%/秒并给玩家 +10% 攻速；加时赛（最后一段/超时延长）。当前是“固定计时 + 灵火血量”的生存变体，玩家的推进感弱。
- 改造方向：新增 `escortSegments`（3）、`escortCheckpoints`（2）、`escortPushRadius`（160）、`escortContestRadius`（120）、`escortRollbackDelay`（3）、`escortRollbackRate`（0.25）、`escortFlameRegenPct`（0.015）、`escortOvertimeEnabled`；灵火进度条显示分段与检查点；推进时灵火获得光环/加速；专属恩赐 4 枚（如“护火者：推车半径 +25%”“薪火：灵火回血 +50%”）。
- 工作量：L。

### 9. 影刃夺阵 → 据点争夺（capture）

- 现状：`mode: 'capture'`，2 据点（`captureZones`）、占领 12 秒、半径 118、总时限 140 秒；据点内有敌人时进度暂停；离开后进度回落；影刃流派；4 组敌人池。
- 差距（第 08 轮）：缺目标分数制（`captureScorePerSecond` 与 `captureTargetScore` 60）、争夺暂停/保留策略（contested pause/preserve）、衰减率（50%）、加时（Overtime）、占据区域 Buff（`captureZoneBuffPct`，占领期间玩家增伤/回血）、双据点同时占领的连锁加成与专属恩赐。
- 改造方向：在现有读条占点基础上新增分数条、加时、区域 Buff、衰减系数与争夺保留；新增 4 枚专属恩赐（如“阵眼回响：占点期间攻速 +10%”“双阵：两据点同时占领时伤害 +15%”）。
- 工作量：M。

### 10. 命运之门（gate）

- 现状：每清一波开一次门（`gateChoices` 3 扇），门池 7 种（恩赐/财富/复苏/武装/力量/生机/血誓诅咒），`rollGates` 均匀随机抽取；`gateCurseEnabled` 控制是否出现诅咒门；`altarEnabled: false`；12 波（默认 11 波 + 终局 overlord）；恩赐仍从公共 18 数值池抽取。
- 差距（第 09 轮）：缺按波次变化的门稀有度权重（70/26/4 → 55/35/10 → 40/40/20）、缺“共鸣/双重”恩赐（如同时持有冰与火类恩赐触发额外效果）、缺跳过奖励（金币 `15 + 4×wave` + 4% 回血）、缺刷新（`10 + 6×count` 金币）与每局 2 次放逐（banish）、诅咒门没有明码标价的“获得/代价”展示（当前只有名称与描述）。
- 改造方向：`GateDef` 增加 `rarity`/`cost`/`gain` 字段；`rollGates` 按波次权重抽取；新增 `gateSkipEnabled`、`gateRefreshEnabled`、`gateRefreshBaseCost`（10）、`gateRefreshStepCost`（6）、`gateBanishCount`（2）、`gateRarityWeights`；新增共鸣恩赐 6–8 枚（条件触发的机制型）与诅咒门的数值化标签；UI 在门卡上显示“获得/代价”。
- 工作量：L。

### 11. 限时试炼 → 沙漏试炼（challenge）

- 现状：`mode: 'challenge'`，210 秒内清 8 波（wave4 golem、wave8 warden）；`challengeModifierIds` 固定 2 条（frenzy、elite_invasion）；通关按剩余时间比例评 S/A/B/C 并给分数加成；记录 `bestChallengeRank` / `bestChallengeTime`；波次事件/祭坛/连杀默认开。
- 差距（第 10 轮）：评级只看时间，缺综合评分 100（时间 40 + 生存 25 + 连击 20 + 无伤/全清 15）、缺连击倍率（×1.0–2.0，断连衰减）、缺 PB 分段与结算展示、缺每日/每周词缀轮换（当前每日挑战是全局功能 `daily.ts` 6 条词缀 2 条，不是 challenge 专属）、缺 12+ 词缀池与 3 词缀每日种子、缺挑战专属恩赐。
- 改造方向：新增 `challengeScoreMode: 'time' | 'composite'`、`challengeComboEnabled`、`challengeNoHitBonus`（15）、`challengeDailyEnabled`、`challengeDailyModifierCount`（3）；`challenge.ts` 扩展评分函数与记录（分段 PB）；`DAILY_MODIFIERS` 扩到 12+ 条；新增 4 枚沙漏专属恩赐。
- 工作量：M–L。

### 12. 双王车轮战 → 双王轮影（twinboss）

- 现状：`mode: 'bossrush'`，6 波，每波 entries 里两个 `boss(...)`；`game.ts` 的 `bossQueue` 逻辑使同波第二个首领等第一个死后才出场（顺序车轮，不是同场双王）；`bossRushHealPct: 0.25`、连战祝福开启；等级补丁与双倍掉落数值。
- 差距（第 06 轮）：核心缺失——**不是同场双王**。调研要求：同场两位首领、`twinBossEnabled`、轮流进攻令牌（约 3.5 秒轮换，只有持令牌者进攻/被攻击）、伙伴 HP ×0.6 伤害 ×0.75（或同等平衡系数）、一人倒下后另一人狂暴（回血 30% + 15% 攻速 + 新招式）、击杀顺序带来不同后果（先杀 A 或 B 改变另一人的招式/奖励）。当前实现完全没有这些机制。
- 改造方向：引擎新增双 Boss 状态（`boss` 数组或 `partnerBoss` 字段）、令牌计时器、狂暴状态与击杀顺序记录；新增规则 `twinBossEnabled`、`twinBossTokenInterval`（3.5）、`twinBossPartnerHpMul`（0.6）、`twinBossPartnerDmgMul`（0.75）、`twinBossEnrageHealPct`（0.3）、`twinBossEnrageHaste`（0.15）；6 场编排按“同场双王”重排；HUD 显示当前持令牌者与伙伴血条；新增专属恩赐 4 枚（如“斩王：击杀一位后 6 秒伤害 +20%”“识破：招架持令牌者攻击”）。
- 工作量：XL。

### 13. 精英狂欢（elitecarnival）

- 现状：`mode: 'standard'`；10 波（`themes` 数组生成），每波 `base` 敌群全部 `elite: true`，`crawler` 部分 `elite: w%2===0`，wave ≥3 追加 `second` 精英，wave ≥5 奇数加 shaman 精英；wave4 mirage、wave8 arbiter、wave10 overlord；`eliteAffixEnabled`（全局 5 条词缀：迅捷/护盾/分裂/爆裂/狂怒）、`altarInterval: 3`、高掉落（`eliteItemChance: 1`、`eliteLuck: 46`、`bossLuck: 68`）；玩家/缩放/掉落数值补丁。
- 差距（第 12 轮）：缺词缀扩充与分类规则（8 条词缀、进攻 ≤2 / 防御 ≤1 / 控制 ≤1、词缀数随波次 1→2→3、精英词缀数 → 幸运 +10 / 金币 +15% / 经验 +20%）、缺新词缀（冰环：0.8 秒预警后 90 半径冻结 1.2 秒；投石：3 发固定落点；再生：每秒 2% 生命、受击中断 3 秒）、缺“精英猎手”击杀回馈（回血 12% + 刷新 Q/E、6 秒内再杀触发 0.6 秒全屏冲击波）、缺“狂欢波/精英之王”（4–5 只精英 + 3 词缀精英之王）、缺专属恩赐（猎手/破盾者/赏金猎人/浴血/精英威压）、缺词缀可读性（类别色环、头顶短名、图鉴）。
- 改造方向：扩展 `affixes.ts` 与 `ModeRules`（`eliteAffixMaxCount`、`eliteAffixCategoryRules`、新词缀开关、`eliteSlayerEnabled`、`eliteSlayerHealPct`（0.12）、`eliteSlayerChainWindow`（6）、`eliteSlayerShockwavePct`（0.3））；词缀按类别与数量生成；受击/击杀回馈；新增专属恩赐与精英之王敌人变体。
- 工作量：L。

### 14. 诅咒试炼（cursetrial）

- 现状：`mode: 'standard'`；10 波，每波 `event` 固定按 `bloodmoon → goldrain → hunt → swift` 循环；`altarInterval: 2`、`eliteAffixEnabled`、高掉落（`goldMultiplier: 1.6`、`eliteLuck: 48`、`bossLuck: 80`）；wave5 arbiter、wave10 overlord+mirage（顺序）；玩家/缩放/掉落数值补丁。
- 差距（第 12 轮）：核心缺失——**没有自选诅咒契约/试炼等级/奖励倍率**。现在只是“固定波次事件 + 祭坛每 2 波 + 掉落更多”，与 gate/challenge 的差异很小。调研要求：开局 + 每 2 波清场后弹出试炼祭坛（3 条诅咒选 1 或跳过回血 20%）、每条诅咒使试炼等级 +1（高危 +2）、8 条诅咒池（血月/疾风/薄甲/贫瘠/双生/狂潮/枯竭/无光，均明码标价“获得/代价”）、奖励倍率 `1 + 0.2 × 试炼等级` 与幸运 `+5 × 等级`、5/10/15 级里程碑（额外宝箱/史诗保底/称号）、记录 `bestTrialLevel` 与试炼榜、4 枚专属恩赐（受咒者/试炼之心/诅咒吞噬/余烬赌徒）。
- 改造方向：新增 `curseTrialEnabled`、`curseChoiceInterval`（2）、`cursePoolIds`、`curseSkipHealPct`（0.2）、`curseRewardPerLevel`（0.2）、`curseLuckPerLevel`（5）与试炼等级状态；复用 `ui.showChoice` 渲染“获得/代价”双行卡片；结算/记录/试炼榜写入 `metaProgress`；新增 4 枚专属恩赐；波次事件保留但作为诅咒叠加的一部分，不做重复乘算（总倍率夹取 0.5–3.0）。
- 工作量：XL。

### 15. 塔防围城 → 攻城塔防（siege）

- 现状：`mode: 'defense'`（复用），`towerCount` 4、`coreHp` 1700、`coreRegen` 0.003、灵弓流派、`altarInterval: 3`、10 波（wave4 golem、wave7 arbiter、wave9 mirage、wave10 overlord+warden 顺序）；玩家/缩放/掉落数值补丁。
- 差距（第 04/17 轮）：是“核心守卫 + 4 座自动塔 + 更多首领”的放大版，没有硬核长路径多塔种、没有首领攻城（boss 攻击/摧毁防御塔）、没有波次预告与更多塔种/升级深度。与 defense 的同质化最严重。
- 改造方向：在塔防框架（第 17 轮 `towerPath: 'snake'` 或 `'maze'`）上做硬核版：长蛇形路径、16–20 个建塔点、5–6 塔种与 Lv3 上限、首领“攻城”状态（靠近路径中段的塔时停下攻击塔，塔被摧毁可重建）、波次预告、更高经济压力与专属恩赐（如“攻城警报：首领出现时塔攻速 +25%”）。第 04 轮数值（塔伤/升级/售价/起始金币 150–180）可在此调高难度档。
- 工作量：XL（与 defense 共享塔防底座，增量主要在首领攻城与塔防深度）。

### 16. 命运赌坊（新增，未实现）

- 现状：不存在（`TemplateId` 无此值，无对应 mode，无 UI/规则/内容）。
- 目标（第 02 轮）：押注与收手（21 点/轮盘，波间或局内触发）、“连杀老虎机”（每 8 杀抽 3 个符号，筹码 × 倍率，含彩票/骰子/爆牌）、Balatro 式倍率成长（筹码 × 倍率，倍率可被恩赐/符号放大）、灌铅骰子/幸运符等专属恩赐、破产保护/保底、明码概率与负期望上限；专属敌人/首领（庄家/荷官主题）。
- 改造方向：新增 `gamble` 玩法模式与 `GameState` 子状态/面板（下注、开牌、结算）、规则字段（`gambleEnabled`、`gambleAnte`、`gambleMaxBet`、`gambleSlotEveryKills`（8）、`gambleSlotSymbols`、`gambleChipBonusPct`、`gambleBankruptProtection` 等）、符号表与权重、专属恩赐 6+。
- 工作量：XL（全新模式）。

### 17. 尖塔牌组（新增，未实现）

- 现状：不存在。
- 目标（第 01 轮）：手牌 5、能量 3、每回合抽 5；牌组 12–16 张起步；抽牌堆/弃牌堆/消耗堆；卡牌类型（攻击/技能/能力）、稀有度（普通 60 / 罕见 37 / 稀有 3 权重，Boss 卡 100% 稀有等）；敌人意图预告；格挡（回合开始清零）；三选一牌奖励可跳过；篝火（休息/升级）；遗物 = 恩赐；进阶 A1–A20 逐级修正；首领与精英路线；卡组构筑与删牌。
- 改造方向：新增 `deck` 玩法模式：回合制战斗（或用实时+回合混合）、`CardDef`/`DeckState`/`Intent` 数据结构、牌库/手牌/弃牌/消耗、能量与格挡、意图图标、牌奖励与篝火界面、卡牌效果引擎（伤害/格挡/抽牌/能量/状态/连击等）、`deck` 规则字段（`deckHandSize`（5）、`deckEnergy`（3）、`deckDrawPerTurn`（5）、`deckStartDeckSize`、`deckStartingGold`、`deckAscension`、`deckCardRewardChoices`、`deckSkipRewardGold` 等）、专属遗物/卡池/敌人/精英/Boss、进阶等级。
- 工作量：XL（全新模式，技术复杂度最高——需要新战斗状态机与 UI）。

### 18. 空白项目（blank）

- 现状：最小骨架（3 波，按所选 mode 生成；bossrush 生成 3 波首领示例）；无固定示例（符合计划）。
- 改造方向：保持；在模板元数据中标记 `pillar: 'sandbox'`、`features: []`，不参与“特色模板逐一评审”的指标；确保 v6 新字段默认值对 blank 可用。

## 四、差异化维度矩阵

> ✓ = 已具备且为该模板独有；△ = 部分/仅数值或全局系统；✗ = 缺失；— = 不适用（空白/未实现）。

| 模板 | 专属动词（新决策） | 专属内容（怪/首领/恩赐） | 专属经济 | 专属胜负条件 | 首分钟与其他模板不同 | 有内置示例 |
| --- | --- | --- | --- | --- | --- | --- |
| 余烬远征 | ✗（通用四键） | ✗ | ✗ | ✗（清波） | △（教学波未做） | ✗ |
| 无尽回廊 | △（无尽轮回，但仅数量递增） | △（2 数值恩赐） | ✗ | ✓（无尽存活） | △ | ✓ |
| 千军割草 | ✗（缺疾风连杀） | ✗ | ✗ | ✗ | ✗ | ✗ |
| 首领连战 | △（连战回血+随机祝福） | ✗ | ✗ | ✓（4 王顺序） | △ | ✗ |
| 核心守卫 | ✗（无建塔/升级/选位） | ✗（无专属塔种） | ✗（无金币建塔） | ✓（守核） | △（有核心，但操作与别处相同） | ✗ |
| 绝境求生 | △（倒计时+弹幕+补给） | ✗ | ✗ | ✓（存活 90 秒） | △ | ✗ |
| 悬赏猎人 | △（限时猎杀，不是搜打撤） | ✗ | ✗ | ✓（5 契约） | △ | ✗ |
| 灵火护送 | △（护火，缺推车/检查点） | ✗ | ✗ | ✓（护送） | △ | ✓ |
| 据点争夺 | △（踩点读条） | ✗ | ✗ | ✓（占点） | △ | ✗ |
| 命运之门 | △（每波选门，但门池通用） | ✗（门内恩赐是公共池） | ✗ | ✓（12 波） | △ | ✓ |
| 沙漏试炼 | △（限时评级，仅时间） | ✗ | ✗ | ✓（限时+评级） | △ | ✓ |
| 双王轮影 | ✗（顺序车轮，非双王） | ✗ | ✗ | ✓（6 场双首领） | △ | ✓ |
| 精英狂欢 | ✗（缺精英猎手） | ✗（词缀是全局 5 条） | ✗ | ✗（standard） | △ | ✗ |
| 诅咒试炼 | ✗（缺自选诅咒/试炼等级） | ✗ | ✗ | ✗（standard） | ✗（与 gate 类似） | ✗ |
| 攻城塔防 | ✗（同 defense） | ✗ | ✗ | ✓（守核，同 defense） | △ | ✗ |
| 命运赌坊 | —（未实现） | — | — | — | — | — |
| 尖塔牌组 | —（未实现） | — | — | — | — | — |
| 空白项目 | — | — | — | — | — | —（按计划不配） |

统计（15 个现有主题模板）：有专属动词的 0 个（△ 10 个）；有专属内容的 0 个（△ 1 个：无尽 2 枚数值恩赐）；有专属经济的 0 个；有独立胜负条件的 10 个（其中 2 个与别的模板共享 mode）；有内置示例的 5 个；首分钟与其他模板不同的 0 个。

## 五、共享内容池盘点（同质化的“素材”层）

| 内容 | 数量 | 位置 | 被哪些模板使用 |
| --- | --- | --- | --- |
| 普通敌人类型 | 9（crawler/archer/brute/bomber/assassin/shaman/flyer/totem/splitter） | `types.ts:64–73`、默认 `enemies` | 全部 15 个模板 |
| 首领 | 6（golem/warden/matriarch/overlord/mirage/arbiter） | `types.ts:75`、默认 `bosses` | 全部有 Boss 的模板（仅 14/15 等少数不出现某几个） |
| 恩赐 | 18 基础（全数值）+ 2 无尽（数值） | `schema.ts:330–500`、`templates.ts:245–265` | 全部模板共用；无尽多 2 枚 |
| 战斗流派 | 5（烬刃/霜刃/雷刃/影刃/灵弓） | `modes.ts:14–60` | 全部模板（默认流派不同） |
| 波次事件 | 4（bloodmoon/goldrain/hunt/swift） | `events.ts:182–213` | 默认开启于 standard/bossrush/defense/endless（未显式关闭者） |
| 每日/挑战词缀 | 6（enemy_haste/gold_rush/frenzy/elite_invasion/glass_cannon/melee_only） | `daily.ts:20–62` | 每日挑战（全模板）+ challenge 固定 2 条 |
| 悬赏词缀 | 4（迅捷/铁壁/狂怒/重金） | `game.ts:391–410` | bounty |
| 精英词缀 | 5（迅捷/护盾/分裂/爆裂/狂怒） | `affixes.ts:173–190` | 默认开启（多数模板） |
| 命运之门池 | 7（恩赐/财富/复苏/武装/力量/生机/血誓诅咒） | `events.ts:103–166` | gate |
| 祭坛事件 | `ALTAR_EVENTS`（`events.ts:24` 起） | `events.ts` | 默认开启（除 gate/twinboss 显式关） |
| 稀有度/套装/传奇词缀 | 5 稀有度、套装 2/3/5 件档、传奇词缀池 | `items.ts`/`affixes.ts` | 全部模板（掉落配置不同） |

结论：15 个模板本质上是同一批素材（9 怪、6 王、20 恩赐、5 流派、4 事件、5 词缀、7 门）的不同排列组合；唯一的“专属内容”是无尽的 2 枚数值恩赐。

## 六、引擎与配置层缺口（实现新特色的前提）

1. **`GameConfig` schema v5** 只有扁平 `ModeRules`（约 60 字段），没有模板层级字段；新增的塔防、搜打撤、赌坊、牌组、诅咒试炼规则需要 v6 + 迁移（第 18 轮）。
2. **`GameState`** 只有 `title/playing/levelup/inventory/paused/gameover/victory/altar/gate/codex/intro`（`types.ts:79–90`）；缺少：选牌/战斗回合、下注、撤离读条、建造放置、试炼祭坛（可复用 `altar` 状态与 `ui.showChoice`）、营地商店等状态或面板。可复用组件：`ui.showChoice`（三选一）、`openAltar` 流程、`wave` 状态、`gate` 流程。
3. **`BoonEffect`** 只有 `stat` 与 `special` 两类（`types.ts:92–94`），没有条件触发/规则修改型效果；实现专属恩赐需要扩展（如 `kind: 'rule' | 'trigger'`）或为各模板增加专用效果字段（塔伤、连杀层数、试炼倍率、赌坊筹码等）。
4. **`getEnemyTarget`** 只有核心/灵火/主角三种目标（`game.ts:1593`）；搜打撤的守卫、牌组敌人意图、赌坊庄家等需要独立战斗/意图模型。
5. **输入/交互**：`updatePlayer` 固定移动 + 普攻 + Q/E + 闪避（`game.ts:4622–4652`）；点击建造（第 16 轮）、卡牌出牌、押注界面、搜刮读条按钮都需要新的输入处理与 UI。
6. **经济**：金币只有产出（击杀/清波/分解）没有通用消耗入口（第 14 轮建议的铁匠重铸、刷新、建塔等未实现）；`bagCap` 存在但无“安全箱”。
7. **模板元数据缺失**：`GameTemplate` 无 `signature`/`pillar`/`features`/`version`/`example`/`exclusiveBoons`（第 18 轮）；模板选择页无法展示专属决策与专属内容。
8. **`buildXxx` 重复代码**：没有模板构建助手；新字段需要同时改类型、默认值、归一化、迁移、校验、编辑器、HTML 导出、文档（第 18 轮的 `RULE_FIELD_META` 元数据可解决）。
9. **`DEFAULT_MODE_RULES` 默认开启项**：`eliteAffixEnabled`、`legendaryAffixEnabled`、`waveEventsEnabled`、`killStreakEnabled`、`altarEnabled` 均为 true，导致标准系统外溢；模板应显式声明自己的开关集，默认值可考虑改为“按模板 features 决定”。

## 七、测试覆盖现状与缺口

- 现有测试（`tests/rules.test.mjs`、`content.test.mjs`、`features.test.mjs`、`export-smoke.test.mjs`，共 45 项）已覆盖：全部模板可构建并体检无错误、玩法枚举与塔型校验、模板名称唯一、无尽轮换与 8 波循环、首领连战每波含首领、5 个内置示例可构建且体检无错误、精英词缀/祭坛/门/波次事件池完整、挑战评级按剩余时间、成就与图鉴、恩赐预设、导出说明等。
- 缺口：
  1. **没有“差异化断言”**：`test('新增玩法、精英词缀与双王模板均包含对应机制')` 只断言配置里出现某些字段（如双王模板的 boss 条目数、精英模板的 elite 条目），无法证明体验不同——事实上双王是顺序车轮、精英狂欢无专属机制，测试仍通过。
  2. **没有示例完整性断言**：未覆盖“每个主题模板至少 1 个示例”。
  3. **没有首分钟/上手冒烟**（第 19 轮）：教学波压力、首个奖励时间、失败败因、跳过序章。
  4. **没有经济/节奏校验**（第 13/14 轮）：每波预算、压力区间、金币产出/消耗比、幸运软上限、保底。
  5. **没有塔防/搜打撤/赌坊/牌组的规则与流程测试**（未实现）。
  6. **没有迁移夹具测试**（v1–v5 逐版本，第 18 轮）。
  7. `export-smoke.test.mjs` 的 Electron 十玩法完整流程测试带 `skip: SKIP`（默认跳过），日常不跑。
  8. 没有性能/包体预算测试（第 19 轮）。

## 八、结论与优先级（供第 21–24 轮使用）

- **一句话结论**：现有 15 个模板是“同一套动作 ARPG 核心循环 + 同一批素材（9 怪/6 王/20 数值恩赐/5 流派/4 事件/5 词缀）+ 不同的数值与文案皮肤”，15 个模板中拥有专属动词、专属内容或专属经济的为 0 个；这就是“不管玩哪个模板都是一样的感觉”的直接原因。塔防不是“路径出怪 + 建塔”，搜打撤只是限时猎杀，双王不是同场双王，精英狂欢/诅咒试炼只是 standard 模式的精英/事件变体，赌博机与牌组尚未存在。
- **改造优先级（建议，第 24 轮定稿）**：
  1. **底座（前置，跨模板）**：schema v6 + 迁移步骤化 + `RULE_FIELD_META` + `GameTemplate` 元数据（`signature/pillar/features/example`）+ 专属恩赐/效果扩展机制 + 通用保底/软上限/经济出口（第 13/14/18 轮）。
  2. **用户点名的核心重做**：核心守卫/攻城塔防（路径 + 建塔/升级/出售/索敌，第 04/16/17 轮）→ 悬赏猎人/搜打撤（第 03 轮）→ 命运赌坊（第 02 轮）→ 尖塔牌组（第 01 轮）。
  3. **高同质化模板重做**：双王轮影（同场双王 + 令牌 + 狂暴，第 06 轮）→ 诅咒试炼（自选诅咒 + 试炼等级，第 12 轮）→ 千军割草（疾风连杀，第 05 轮）→ 精英狂欢（词缀扩充 + 精英猎手，第 12 轮）→ 命运之门（稀有度门 + 共鸣 + 跳过/刷新/放逐，第 09 轮）。
  4. **中改**：无尽回廊（指数 + 轮次宝箱 + 撤离，第 11 轮）→ 绝境求生（时间轴 + 补给三选一 + 弹幕，第 07 轮）→ 灵火护送（推车/检查点/回滚/加时，第 08 轮）→ 沙漏试炼（综合评分 + 连击 + 每日 3 词缀，第 10 轮）→ 据点争夺（分数/加时/区域 Buff，第 08 轮）→ 首领连战（6 选 3 祝福 + 阶段 2，第 06 轮）→ 余烬远征（基线补齐 + 专属恩赐）。
  5. **横切体验**：每个模板 4–6 枚专属恩赐与至少 1 个专属敌人/首领变体；17 个模板各 1 个内置示例；首分钟教学拍与一键试玩；模板卡片货架（第 19 轮）；手感反馈（hitstop/屏震/飘字设置，第 15 轮）；触控与点击建造（第 16 轮）。
  6. **验证**：为每个模板建立“差异化验收断言”（专属动词/专属内容/专属经济/示例/首分钟脚本），并补迁移、经济、节奏、可完成性冒烟测试与包体预算（第 13/14/18/19 轮）。
- **风险提示**：
  - 两个全新模式（赌坊、牌组）与两个 XL 重做（塔防、搜打撤）是工期大头；第 22 轮需要为它们定义最小可行规则集与可降级方案（例如牌组先做“出牌→结算→敌人意图”最小循环，赌坊先做“21 点押注 + 连杀老虎机”两种玩法）。
  - 16→18 个模板全部改完体量大，必须按“底座 → 点名重做 → 高同质 → 中改 → 示例/测试/文档”顺序推进，并保持每步可验证（`npx tsc --noEmit`、`npm test`、`npm run build`、`node scripts/check-css.mjs`）。
