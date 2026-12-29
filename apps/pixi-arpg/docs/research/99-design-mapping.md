# 99 设计定稿与实现计划：模板特色化与玩法升级

- 定稿时间：2026-12-26 21:30（调研阶段第 24 轮）
- 文档定位：**实现唯一依据**。整合第 21 轮模板映射初稿、第 22 轮字段表、第 23 轮交叉验证修订（R1–R80）与第 01–20 轮调研结论；与 `topics/21`、`topics/22` 冲突处以本文件为准。调研来源见 `topics/01`–`20`（每份含来源清单与链接）与 `topics/23`（修订记录）。
- 读者：实现者（自己/后续会话）。实现期间每一步对应本文第七节工作包，完成后用第八节验收清单逐项勾验。

---

## 一、目标与总原则

1. **用户诉求**（逐条对应验收）：
   - 模板不再“一个模子刻出来”：17 个主题模板各有**专属动词**（signature verb）、**专属内容**（怪物/首领/恩赐/规则组/经济）、**可一键试玩的完整示例**、**首分钟教学拍**与**专属剧情主题**。
   - 塔防 = 路径出怪 + 建塔/升级/出售 + 索敌（`defense` 核心守卫，`siege` 攻城塔防并带拆塔与 6 塔种）。
   - 搜打撤（`bounty` 悬赏猎人）、赌博机（`gamble` 命运赌坊，新）、杀戮尖塔式牌组构筑（`deck` 尖塔牌组，新）全部落地，且 `twinboss` 为真正的同场双王、`cursetrial`/`elitecarnival`/`horde`/`gate`/`endless`/`survival`/`escort`/`capture`/`challenge`/`bossrush`/`standard` 全部按各自支柱重做。
   - 调研 24h+ 已完成（2026-12-25 15:20 起算，至本稿超过 30 小时）；功能制作 ≥24h（看门狗在调研截止 2026-12-27 03:30 +08 后切换阶段，不足可顺延）。
2. **工程约束**：只在 worktree `apps/pixi-arpg` 内改动；不自动 commit/push；提交信息（若用户要求）单行中文、无 AI 署名、无来源参照与比喻词；CSS 禁用 `gap/row-gap/column-gap`（`node scripts/check-css.mjs`）；新增/修改方法写中文注释；临时文件清理；不破坏现有未提交的触控识别修复（`boot.ts/game.ts/prefs.ts/tests/features.test.mjs`）与现有 45 项测试。
3. **向后兼容**：旧 55 个平铺规则字段与旧模式逻辑完全保留（新组 `enabled=false` 时走旧路径）；v5 配置迁移 v6 后 `enabled` 全为 false、语义不变；`blank` 模板保持最小骨架。
4. **实现风格**：每个新子系统一个独立模块（`towers.ts`/`extraction.ts`/`gamble.ts`/`deck.ts`/`curse.ts`/`rule-meta.ts`），`game.ts` 只做调度与渲染；纯逻辑函数尽量导出以便测试（node:test 无 DOM）；随机全部走现有种子 RNG。

---

## 二、最终模板总表（17 主题 + 空白）

| # | templateId | 目标名 | mode | pillar | 一句话签名（signature） | 示例 id / 标题 | 规则组 | 实现批次 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | standard | 余烬远征 | standard | standard | 用三选一恩赐与装备构筑，按尖峰与喘息节奏打穿 20 波 | example-standard / 余烬远征 · 初火 | pacing, lootRules | WP8 |
| 2 | endless | 无尽回廊 | endless | endless | 每轮重新加码难度词缀，带着分数选择继续深入或撤离结算 | example-endless / 回廊无尽 | endlessCycle, pacing, lootRules | WP8 |
| 3 | horde | 千军割草 | standard | horde | 在怪潮里不断杀敌维持疾风连杀层数，层数越高打得越快 | example-horde / 疾风千军 | killRush, pacing, lootRules | WP8 |
| 4 | bossrush | 首领连战 | bossrush | bossrush | 每斩一王从六种连战祝福中抽三选一，四王各半血进入阶段 2 | example-bossrush / 四王试炼 | bossRush, pacing, lootRules | WP8 |
| 5 | defense | 核心守卫 | defense | tower | 在出怪路线旁选位建塔、升级并决定索敌优先级，守住核心 | example-defense / 核心守卫 · 铁壁 | tower, pacing, lootRules | WP4 |
| 6 | survival | 绝境求生 | survival | survival | 在 90 秒里撑过三档补给、精英潮与环形弹幕，倒计时归零即胜 | example-survival / 永夜求生 | survivalTimeline, lootRules | WP8 |
| 7 | bounty | 悬赏猎人 | bounty | extraction | 进图搜刮、读条捡宝、完成悬赏，从撤离点带着战利品活着离开 | example-bounty / 残域搜刮 | extraction, lootRules | WP5 |
| 8 | escort | 灵火护送 | escort | escort | 守在灵火旁把它推过三段长夜，清掉近身敌人才能继续前进 | example-escort / 余烬护送 | escortPush, lootRules | WP8 |
| 9 | capture | 据点争夺 | capture | capture | 在两处阵眼之间来回踩点，算好分数与加时抢下控制权 | example-capture / 影刃夺阵 | captureScore, lootRules | WP8 |
| 10 | gate | 命运之门 | gate | draft | 每波之后三选一挑门：跳过换金币、刷新、放逐，集齐组合触发共鸣 | example-gate / 命门行者 | gateDraft, pacing, lootRules | WP8 |
| 11 | challenge | 沙漏试炼 | challenge | challenge | 倒计时内清波、连击、少挨打，用综合评分冲击 S 级和最快纪录 | example-challenge / 沙漏试炼 | challengeScore, pacing, lootRules | WP8 |
| 12 | twinboss | 双王轮影 | bossrush | twinboss | 同一场内两位首领共用一枚进攻令牌，先杀谁决定另一位的狂暴与继承招式 | example-twinboss / 双王轮影 | twinBoss, bossRush, lootRules | WP8 |
| 13 | elitecarnival | 精英狂欢 | standard | elite | 看词缀类别决定先打谁；击杀精英回血刷技能，连杀触发冲击波 | example-elitecarnival / 精英狂欢 · 词缀盛宴 | eliteCarnival, pacing, lootRules | WP8 |
| 14 | cursetrial | 诅咒试炼 | standard | curse | 每两波签一份诅咒契约：代价真实、试炼等级更高、奖励倍率更大 | example-cursetrial / 血月诅咒 | curseTrial, pacing, lootRules | WP8 |
| 15 | siege | 攻城塔防 | defense | towerSiege | 在蛇形长路上用 6 种塔对抗会拆塔的攻城首领，塔被毁可半价重建 | example-siege / 王城攻防 | tower, siege, pacing, lootRules | WP4 |
| 16 | gamble | 命运赌坊 | gamble | gamble | 把金币押上赌桌：21 点押注、每 8 杀转一次老虎机，用筹码 × 倍率滚雪球或及时收手 | example-gamble / 千金一掷 | gamble, lootRules | WP6 |
| 17 | deck | 尖塔牌组 | deck | deck | 每回合抽 5 张、3 点能量，读懂敌人意图分配攻击与格挡，用牌组登上尖塔 | example-deck / 尖塔攀登 | deck | WP7 |
| 18 | blank | 空白项目 | 任选 | sandbox | 自由创作：任选玩法从零编排 | 无 | 全部 false | — |

- `TemplateId` 新增 `'gamble' | 'deck'`；`GameplayMode` 新增 `'gamble' | 'deck'`（`GAMEPLAY_MODES` 追加 2 条：命运赌坊、尖塔牌组，含 glyph/accent/tagline/description/goal/highlights）。
- 旧模板名变更：`endless` 无尽试炼→无尽回廊、`horde` 疾风割草→千军割草、`survival` 永夜弹幕→绝境求生、`bounty` 猎杀契约→悬赏猎人、`capture` 影刃夺阵→据点争夺、`challenge` 限时试炼→沙漏试炼、`twinboss` 双王车轮战→双王轮影、`siege` 塔防围城→攻城塔防。`GAMEPLAY_MODES` 文案同步：`bounty` 名改为「悬赏撤离」、描述改为搜打撤；`defense` 名改为「核心守卫」并描述自由建塔；其余保持。
- `GameTemplate` 新字段：`version: number`（升级模板 = 2，新模板 = 1）、`pillar: TemplatePillar`、`signature: string`、`features: FeatureId[]`（`FeatureId` 取 18 个规则组 id + `'bossPhase2' | 'newEnemies' | 'exclusiveBoons'`）、`example: string`、`recommendedPreset: 'balanced' | 'relaxed' | 'hardcore'`。`build(options)` 写入 `meta.templateId = id`、`meta.templateVersion = version`。
- 17 个示例的 `BuiltinExample` 补 `template: TemplateId` 绑定；旧 5 个示例 id/标题保持不变、描述按新机制更新；新增 12 个示例。`buildExampleConfig` 对 `template` 调用对应 `buildGameFromTemplate` 后再套主题/流派/标题。
- 模板构建统一使用帮助函数（放 `templates.ts` 或新 `template-kit.ts`）：`boon(...)`, `ensureEnemy(config, id)`, `ensureBoss(config, id)`, `withRules(group, values)`, `pacedWaves(opts)`；禁止继续用 `Object.assign` 平铺打补丁。

---

## 三、规则系统 v6 定稿

### 3.1 结构

- `CURRENT_GAME_VERSION = 6`。`ModeRules` = 旧 55 平铺字段 + 18 个嵌套组：`pacing, lootRules, tower, siege, extraction, gamble, deck, bossRush, twinBoss, killRush, curseTrial, eliteCarnival, gateDraft, challengeScore, escortPush, captureScore, survivalTimeline, endlessCycle`。
- 每组含 `enabled: boolean`（默认 `false`）；运行时只在 `group.enabled && group.modes.includes(rules.mode)` 时生效，否则走旧逻辑（旧字段）。模板 `build()` 显式启用自己用到的组；`blank` 全部 false。
- 默认值单一来源：`DEFAULT_RULE_GROUPS`（`src/game/rule-groups.ts` 或并入 `modes.ts` 导出）按组定义接口；`DEFAULT_MODE_RULES` 展开合并。`normalizeRuleGroup(defaults, raw)` 逐字段类型校验/clamp/数组修正（字段缺失取默认、非有限数回退默认、布尔仅接受 true/false、数组按元数据长度/范围修正、枚举非法回退默认）。
- 元数据：`src/game/rule-meta.ts` 导出 `RULE_GROUPS`、`RULE_FIELD_META`、`RULE_CROSS_CHECKS`、`RULE_BOON_TEXT`、`DEFAULT_RULE_GROUPS`（若不放此处则从 rule-groups 导入）。字段与默认值：**第 22 轮第二节 G1–G18 表为准，并应用下方 3.2 修订覆盖表（R 编号见 `topics/23-cross-validation.md`）**。
- 迁移：`MIGRATIONS: { from: number; to: number; migrate(config: any): any }[]`（v1→v2 … v5→v6）；`runMigrations(raw)` 返回 `{ config, fromVersion }`；版本高于 `CURRENT_GAME_VERSION` 拒绝并标记隔离（返回错误或 `quarantined` 标志，由 `normalizeGameConfig` 上层处理）。v5→v6 迁移：`rules` 补 18 组默认、`meta.templateId ?? ''`、`meta.templateVersion ?? 1`、`deck = deepClone(DEFAULT_DECK_CONTENT)`；不改旧字段。
- 校验：`validateRuleGroups(rules, add)` 由 `RULE_FIELD_META` 自动生成范围/枚举/列表校验（仅 `enabled` 组）+ `RULE_CROSS_CHECKS`；`ConfigIssue` 增加可选 `path?: string`；新增 section `'deck'`。`autoFixGameConfig` 加 `autoFixRuleGroups`（clamp、列表修正、跨字段修复，如权重和归一、`betMax = max(betMax, betMin+10)`、排序去重）。修复后复检 0 错误。
- `presets.ts`：`applyRulePreset` / `randomizeGameplay` 只动旧字段与 `pacing`/`lootRules` 数值系数，**不改任何 `enabled` 与专属模板组**。
- 引擎常量（不配置）：`FIELD` 等不变；新增 `AIM_RANGE 560`、`AIM_BOSS_RANGE 720`、`HITSTOP_MAX 0.2`、`HITSTOP_TIME_SCALE 0.08`、`FLOAT_AGGREGATE 0.18`、`FLASH_GATE 0.34`、`FLOAT_TEXT_CAP 72`、`AIM_HYSTERESIS 0.15`、`AIM_SWITCH_LOCK 0.35`、`AIM_BOSS_BIAS 0.85`、`AIM_TURN_RATE 12` 等（写常量注释）。

### 3.2 第 23 轮修订覆盖表（相对第 22 轮字段表，必须按此实现）

| 组 | 字段 | 最终值/范围 | 备注 |
| --- | --- | --- | --- |
| pacing | eliteWaves | `[4,7,9]`（standard 模板覆盖 `[4,9,14]`） | R69 |
| pacing | breatherAfterWave | `5`（第 5 波之后即第 6 波为喘息波） | R69 |
| pacing | breatherBudgetMul | `0.82` | R69 |
| pacing | clearHealPct（新增） | `0.05`，范围 0–0.2 | R69 |
| pacing | hpGrowthPerWave / dmgGrowthPerWave / speedGrowthPerWave / speedGrowthCap | 1.14 / 1.08 / 0.015 / 0.25 | R70 |
| lootRules | affixCompoundEnabled（新增） | `true` | R71 |
| lootRules | compoundAffixMinTier | `4` | 保留 |
| lootRules | rarityAffixCount（改名，原 affixCountByRarity） | 可选，默认 `null`（= rarityIndex） | R71 |
| lootRules | forgeReforgeCost / forgeReforgeGrowth（改名） | `60` / `25` | R71 |
| lootRules | 其余 | 与第 22 轮一致 | R72 |
| tower | spotCount | 默认 `12`，范围 6–20 | R21 |
| tower | pathHalfWidth | 默认 36，范围 24–60 | R21 |
| tower | spotCoverageMin | 默认 `480`，范围 120–600（第 25 轮 R84 修订，见 3.2b） | R21→R84 |
| tower | upgradeCostPct | `[0.8, 1.6]`（第 25 轮 R83 修订，见 3.2b） | R22→R83 |
| tower | upgradeHasteBonus（新增） | `[0.1, 0.15]` | R22 |
| tower | placeConfirmRequired / placeCancelDragPx / sellUndoSeconds / spotHitRadius / spotRadius（新增） | `true` / `12` / `2` / `56` / `30` | R25 |
| tower | enabledKinds | defense `['arrow','rapid','cannon','frost']`；siege 6 种全开 | R24 |
| siege | 其余 | 与第 22 轮一致（towerHp 300、rebuildCostPct 0.5、bossTowerDps 18、bossTriggerRadius 90、sapperTowerDamagePct 0.4、waves 12、dualBossFinaleEnabled true、previewEnabled true） | R24 |
| extraction | raidSeconds | 210，范围 90–420 | R15 |
| extraction | lootPoints | 5，范围 2–12 | R14 |
| extraction | channelTiers | `[0.8, 1.6, 2.6]` | R16 |
| extraction | channelInterruptPct | `0.5`（受击回退 50%） | R16 |
| extraction | bagCap / safeSlots / points | 范围 4–12 / 0–4 / 1–3（默认 8 / 2 / 2） | R17–R18 |
| extraction | channelSeconds / raidsToWin / deathDropPct / insureCost / insureReturnPct | 6 / 3 / 0.7 / 40 / 0.5 | R18–R19 |
| gamble | tableInterval | `1` | R10 |
| gamble | blackjackPayout / winPayout / pushRefund | `3` / `2` / `1` | R9 |
| gamble | doubleDownEnabled（新增） | `true` | R9 |
| gamble | skullMultPenalty（改名，原 bombMultPenalty） | `0.3` | R8 |
| gamble | 符号效果常量 | 见 4.2 `GAMBLE_SYMBOLS` 定稿（8 种） | R8 |
| deck | startingDeckSize | `10`；起始牌组 = 5 打击 + 4 防御 + 1 重击 | R2 |
| deck | eliteRarityWeights（新增） / bossRarityPolicy（新增） | `[50,40,10]` / `'epic'` | R3 |
| deck | rarityWeights / rarePity* / campRestPct / campUpgradePct | `[60,37,3]` / 2 / 0.05 / 0.4 / 0.3 / 0.4 | R4–R5 |
| deck | ascension 默认 | `0`（示例与模板默认 A0） | R6 |
| bossRush | blessingChoiceCount | `3`；删除 blessingExclusiveCount；祝福池 = `BOSS_RUSH_BLESSINGS` 6 种 | R31 |
| bossRush | phase2Haste / phase2Move（新增） | `0.1` / `0.1` | R32 |
| bossRush | bossRushTransitionSeconds（新增）/ phase2TransitionSeconds（新增） | `1.2` / `1.2` | R32 |
| twinBoss | maxSeparation（新增） | `620` | R33 |
| twinBoss | partnerGimmickEnabled / partnerGimmickWindup / partnerGimmickMaxActive（新增，替代 partnerSkillFreqMul） | `true` / `0.7` / `1` | R33 |
| twinBoss | 6 场组合常量 | 见 4.2 `TWIN_BOSS_ENCOUNTERS` | R34 |
| killRush | decayStepSeconds（新增）/ hurtResetsDecayTimer（新增） | `0.5` / `true` | R28 |
| killRush | tier15StormChance（新增）/ tier15StormPct（新增） | `0.2` / `0.6` | R29 |
| killRush | enemyCap | `90`（范围 20–200） | R30 |
| curseTrial | bossAffixAtTrialLevel（新增） | `8` | R67 |
| eliteCarnival | slayerDropBonus（新增） | `1` | R66 |
| eliteCarnival | kingWave | `5`（第 10 波另见模板编排：overlord + eliteking 同场简版） | R66 |
| gateDraft | rarityTier2StartWave / rarityTier3StartWave | `5` / `10` | R51 |
| gateDraft | guaranteeBoonWithin（新增）/ noDuplicateTypes（新增） | `3` / `true` | R52 |
| gateDraft | curseGateChance（新增） | `0.3` | R53 |
| gateDraft | epicAfterBoss（新增） | `true` | R55 |
| challengeScore | mode（新增，替代 challengeScoreMode） | `'composite'`（可选 `'time'`） | R57 |
| challengeScore | timeFullThreshold / survivalDamageFullPct / survivalDamageZeroPct / comboTargetFactor（新增） | `0.35` / `0.15` / `0.85` / `0.8` | R57 |
| challengeScore | noHitScore / fullClearScore（新增，替代 noHitPartialScore） | `8` / `7` | R57 |
| challengeScore | rankSMinCategories / rankSMinCategoryPct / failRankCap（新增） | `3` / `0.8` / `'B'` | R57 |
| challengeScore | comboStepKills / comboHurtTiers / comboDecayDelay / comboDecayStepSeconds / comboMilestones（新增/改） | `5` / `2` / `4` / `4` / `[20,40,60]`；删除 comboDecayPerSec、comboHurtPenalty | R58 |
| challengeScore | dailyEnabled / dailyModifierCount / dailySingleAttempt（新增） | `true` / `3` / `false` | R59 |
| escortPush | checkpointHealPct / checkpointTimeBonus（新增）/ checkpointPauseSeconds（新增）/ checkpointElites（新增） | `0.12` / `6` / `1.5` / `2` | R42 |
| escortPush | playerRegenPct（新增，替代 flameRegenPct）/ hasteAuraPct / hasteAuraRadius | `0.015` / `0.1` / `220` | R43 |
| escortPush | overtimeSeconds | `60`（上限；归零时玩家在 pushRadius 内才进入加时，至下一检查点或终点结束） | R44 |
| escortPush | bossAtSegment | `3` | R45 |
| captureScore | 新增 captureRewardGoldBase / captureRewardGoldPerWave / captureRewardShockRadius / captureRewardHealPct / enemyReverseRate / decayGraceSeconds | `60` / `12` / `220` / `0.1` / `0.5` / `1` | R48 |
| survivalTimeline | supplyAtPct | `[0.28, 0.5, 0.72]`（25/45/65 秒） | R35 |
| survivalTimeline | supplyHealPct / supplyShieldPct（新增）/ supplyBuffPct（改名）/ supplyBuffSeconds（改名）/ supplyRefreshSkills（新增） | `0.25` / `0.1` / `0.15` / `10` / `true`；删除 supplyDamageCut*、supplyHaste* | R36 |
| survivalTimeline | eliteSurgeCount / eliteSurgeSpawnIntervalMul / eliteSurgeWarnSeconds / eliteSurgeAdvanceWarnSeconds / eliteSurgeDropSupply（新增） | `3` / `1.4` / `0.8` / `5` / `true` | R37 |
| survivalTimeline | barrageStartPct / barrageInterval / barrageCount / barrageGapDeg / barrageBulletSpeed / barrageBulletDamage / barrageBulletCap / barrageHitIFrames / barrageWarnSeconds / barrageStopRangedSpawn（新增） | `0.89` / `3.5` / `12` / `45` / `240` / `12` / `36` / `0.4` / `0.6` / `2`；删除 barrageAtPct | R38 |
| survivalTimeline | finaleSeconds（新增） / contactCap / clearOnTimer | `10` / `4` / `true` | R39–R40 |
| endlessCycle | attackSpeedAdd / attackSpeedCap / enemyCap / modifierStartCycle / modifierNoRepeatPrev（新增） | `0.02` / `0.2` / `140` / `3` / `true` | R61–R62 |
| endlessCycle | modifierPool | 8 条：`swift, elite, armament, twin, storm, horde, curse, bloodmoon` | R62 |
| endlessCycle | chestGoldBase / chestGoldPerCycle / cycleStartRestSeconds / cycleStartHealPct（新增/改） | `80` / `30` / `3` / `0.1` | R63 |
| endlessCycle | softCapStep（新增，替代 softCapRate） / maxMultiplierCap（新增） / endgameEnabled（新增） | `0.85` / `1e12` / `true` | R64–R65 |
| ControlPrefs | touchHaptic | `false` | R74 |
| ControlPrefs | gamepadVibrateStrength | 默认 `1`（0–1） | R75 |
| ControlPrefs | shakeScale | 0–1，默认 1 | R73 |

### 3.2b 第 25 轮（塔防数值外推校验）修订（覆盖 3.2 表与 G3，必须按此实现）

| 组 | 字段 | 最终值/范围 | 备注 |
| --- | --- | --- | --- |
| pacing | enemyHpBaseMul（新增） | 默认 `1`，范围 0.25–5；只乘普通与精英、**不乘首领**；仅 `pacing.enabled` 时生效；defense 模板 `1.8`、siege 模板 `2.2` | R81 |
| pacing | hpGrowthPerWave（模板覆盖） | defense / siege 用 `1.22`（全局默认 1.14 不变） | R82 |
| scaling | bossHpMult（模板覆盖） | defense `0.8`、siege `1.7`（默认 1 不变）；取消 T1/T2 卡片里的 ×0.7 / ×0.8 单独倍率 | R82 |
| tower | upgradeCostPct（覆盖 3.2 表） | `[0.8, 1.6]` | R83 |
| tower | sellRefundPct | `0.7`（不变） | R83 |
| tower | firstTowerDiscountPct（新增） | 默认 `0.5`，范围 0–1；仅首座 `arrow` 生效（首座箭塔 25 金） | R83 |
| tower | spotCoverageMin（覆盖 3.2 表） | 默认 `480`，范围 120–600；按最弱塔种射程 320 校验（lane 12 点最小 518、snake 12 点最小 902） | R84 |
| 塔种 | poison 数值修订 | 直击 9/0.9s 不变；毒改为每次命中叠 1 层、每层 10/s、持续 3s、最多 3 层，毒伤随升级伤害倍率放大（Lv2 15.5/s、Lv3 23/s），无视护盾；造价 85 不变 | R85 |
| 塔种 | 升级倍率口径 | `upgradeDamageMul [1.55, 2.3]`、`upgradeHasteBonus [0.10, 0.15]`、`upgradeRangeBonus [0.10, 0.20]` 均为**各级对 Lv1 基础值的绝对倍率/加成**（Lv3 伤害 = 基础 × 2.3），不是逐级累乘；升级时用 `base × mul[lvl]` 重算 | R89 |
| 经济 | defense | `startGold 160`、`clearBonusBase 8` / `clearBonusGrowth 1`、`scaling.baseGoldMin 2` / `baseGoldMax 4`（`goldPerWave 0.28` 不变） | R86 |
| 经济 | siege | `startGold 200`、`clearBonusBase 10` / `clearBonusGrowth 2`、`scaling.baseGoldMin 2` / `baseGoldMax 4` | R86 |
| 经济 | 清波金币优先级 | `tower.enabled` 时取 `tower.clearBonusBase + clearBonusGrowth×波`；`pacing.clearGold*` 仅在未启用 `tower` 时生效（不双算） | R86 |
| 波次 | 定稿表 | 核心守卫 D1–D10、攻城 S1–S12 见 4.1 | R87 |
| survivalTimeline | eliteSurgeAtPct（实施修订） | 默认 `0.4`（原 22 轮默认 0.5 与修订后 `supplyAtPct [0.28,0.5,0.72]` 的第二档冲突，跨字段校验 E 不允许重合）；范围 0.05–0.95 不变 | R90 |

### 3.3 恩赐与 `RuleBoonKey` 定稿

- `BoonEffect` 三种：`{kind:'stat',key,mode:'add'|'multiply',value}`、`{kind:'special',key,value}`、`{kind:'rule',key:RuleBoonKey,value}`；`BoonDef` 新可选字段：`exclusive?: boolean`、`requires?: [string,string]`（共鸣前置）、`extraEffects?: BoonEffect[]`。
- `progression.ts`：计算 `ruleBonus: Partial<Record<RuleBoonKey, number>>`（`value × stacks` 加算，`extraEffects` 一并累加，导出 `getRuleBonus` 或在 `stats` 旁提供查询）；`activeBoons` 计算后对 `requires` 全部满足的恩赐自动激活一次（`maxStacks: 1`，不进随机恩赐池）。所有 `kind:'rule'` 的 key 必须在 `RULE_BOON_KEYS` 白名单（`validate.ts` 校验）。
- **`RuleBoonKey` 最终 = 第 22 轮第四节表 75 个 + 如下调整**：删除 `escortFlameRegenPct`、`escortEnemySlowPct`、`escortCheckpointHealPct`；新增 `escortGuardDamagePct`（灵火 160px 内伤害加成）、`escortFlameRegenPerSec`（灵火每秒回复比例）、`escortRollbackRatePct`（回滚速率加成，负值减免）、`escortRollbackDelayBonus`（回滚延迟 +秒）、`escortFlameThornsPct`（灵火受击反弹比例）、`comboWindowBonus`（连杀计时窗口 +秒）；共 **78 个**（WP1 实施复核：原写“76 个”为计数笔误，表 75 行 − 3 + 6 = 78，`types.ts` 联合类型、`RULE_BOON_KEYS`、`RULE_BOON_TEXT` 均为 78 项，测试断言 78）。另 `escortPushRadiusPct` 保留。
- **专属恩赐定稿清单**（每模板 4–6 枚，写入模板 `config.boons`，`exclusive: true`；`name`/`glyph`/`color`/`desc`/`flavor`/`maxStacks` 随模板文案给出；`effect` 与 `extraEffects` 如下）：

| 模板 | id / 效果（value × 层数） |
| --- | --- |
| standard | `emberHeart` rule healOnWaveClearPct 0.04（3）；`seasoning` special xpGain 0.10（3）；`collector` rule lootLuck 8（3）；`emberCharm` stat defense add 6 + extra special damageReduction 0.02（3） |
| endless | `insight` special xpGain 0.12（5，旧）；`aegis` stat defense add 8（5，旧）；`cycleWalker` rule endlessMovePerCyclePct 0.02（5）；`secretCache` rule endlessChestGoldPct 0.25（3）；`endlessRebirth` rule endlessChestHealPct 0.08（3）；`cycleSight` stat bossDamage add 0.08（4） |
| horde | `windBreath` rule killRushDecayBonus 0.8（2）；`comboMaster` rule killRushAttackPerStackBonus 0.002（3）；`bloodBlade` rule lifestealAtStacksPct 0.015（2）；`galeHunter` stat moveSpeed add 0.06（3）；`stormEye` rule killRushShockwaveRadiusPct 0.5（1） |
| bossrush | `kingSlayer` stat bossDamage add 0.08（4）；`kingBlood` rule bossKillAttackPct 0.2（1）；`warHeart` rule bossKillHealExtraPct 0.05（3）；`executioner` rule bossExecuteDamagePct 0.15（2）；`emberShield` rule bossKillShieldPct 0.15（2） |
| defense | `engineer` rule towerDamagePct 0.08（3）；`bountyOrder` rule clearGoldPct 0.15（3）；`frostCore` rule frostSlowPct 0.08 + extra rule frostSlowDurationPct 0.125（2）；`armorPierce` rule mortarArmorBonusPct 0.2（2）；`command` rule towerRangePct 0.06（3） |
| survival | `endurance` stat maxHp add 40（3）；`supplyExpert` rule supplyHealPct 0.10（2）；`barrageExpert` rule barrageDamageTakenPct −0.15（2）；`survivalInstinct` rule lowHpMovePct 0.15（1）；`lastStand` rule finalWindowDamagePct 0.2（1） |
| bounty | `lightHands` rule channelSpeedPct 0.15（2）；`safeCase` rule safeSlotsBonus 1（2）；`hunterEye` rule lootLuck 12（3）；`desperado` rule extractChannelSpeedPct 0.2 + extra rule extractGoldLossPct −0.1（1）；`greed` rule extractGoldPct 0.2（3） |
| escort | `escortGuardian`「护送者」rule escortGuardDamagePct 0.12（3）；`emberResonance`「余烬共鸣」rule escortFlameRegenPerSec 0.005（3）；`steadyStep`「坚定脚步」rule escortRollbackRatePct −0.5 + extra rule escortRollbackDelayBonus 2（2）；`watcher`「看护者」rule escortFlameThornsPct 0.25（2）；`flameGuardian`「护火者」rule escortPushRadiusPct 0.25（2） |
| capture | `echoZone` rule captureZoneAttackSpeedPct 0.10（2）；`twinZone` rule doubleZoneDamagePct 0.15（2）；`holdGround` rule captureDecayPct −0.3（2）；`swiftStep` rule captureZoneMovePct 0.10（1） |
| gate | `gateKeeper` rule gateGoldPct 0.25（2）；`fateChip` rule gateRefreshDiscountPct −0.3（1）；共鸣 10 枚见 4.2 |
| challenge | `hourglassShard` rule bonusTimeSec 10（2）；`comboEngine` rule comboMaxBonus 0.2（2）；`ironWall` rule survivalScorePct 0.10（2）；`precision` stat crit add 0.06（3）；`comboMaster2`「连击大师」rule comboWindowBonus 0.6（2） |
| twinboss | `kingSlayerTwin` rule postKillDamagePct 0.2（1）；`insightTwin` rule tokenHolderDamageTakenPct −0.12（2）；`reverseScale` rule enrageAttackSpeedPct 0.15（1）；`twinHunter` rule aoeDamagePct 0.2（2） |
| elitecarnival | `hunter` rule eliteDamagePct 0.15（3）；`shieldBreaker` rule antiShieldDamagePct 0.2（3）；`bountyHunter` rule eliteGoldPct 0.2（3）；`bloodbath` rule eliteKillHealPct 0.5（2）；`elitePressure` rule eliteHpPct 0.2 + extra rule eliteDamageTakenPct 0.1（1） |
| cursetrial | `cursedOne` rule trialAttackPerCursePct 0.04（5）；`trialHeart` rule trialLevelDamageTakenPct −0.10（3）；`curseEater` rule healOnWaveClearPct 0.04（4）；`emberGambler` rule trialCritDamagePct 0.15（2） |
| siege | `siegeAlert` rule towerHasteOnBossPct 0.25（2）；`sapperCorps` rule rebuildCostPct −0.4（2）；`venomExpert` rule poisonTowerDamagePct 0.15（3）；`chainMaster` rule chainTargetsBonus 1（2）；`fortress` rule coreDamageTakenPct −0.10（2） |
| gamble | `loadedDice` rule slotRareWeightPct 0.2（2）；`luckyCharm` rule pushBecomesWin 1（1）；`chipMaster` rule slotGoldPct 0.25（3）；`multManiac` rule multSymbolPct 0.2（2）；`cashOut` rule cashOutKeepPct 0.25（2）；`bankruptInsurance` rule bankruptBonus 30（1） |
| deck | `thornPendant` rule thornOnHit 3（2）；`energyCore` rule refundEnergyOnBigCard 1（1）；`emberTome` rule healAfterBattlePct 0.08（3）；`drawCharm` rule extraDrawPerTurn 1（1）；`blockMaster` rule blockRetainPct 0.25（2）；`cardSoul` rule rareWeightPct 0.10（2） |

- 图鉴（`codex`）与三选一 UI 显示 `rule` 恩赐文案（`RULE_BOON_TEXT[key]` 模板化：`{name}：{描述} +{value×100}%`）。

### 3.4 v6 类型与内容清单

- `EnemyType` +16：`runner, shieldbearer, sapper, scavenger, hound, gunner, chipImp, cardShark, swarmling, leaper, lampkiller, bannerman, hexpriest, spireCultist, mawBeast, knifeThrower`（数值见第 21 轮附录 A；`EnemyDef` 可选 `shieldPct/armor/attackRange/attackInterval/behavior`；`DEFAULT_ENEMY_LIBRARY` 供编辑器挑选，旧默认 `enemies` 数组不变，模板按需 `ensureEnemy`）。
- `BossKind` +7：`eliteking, houndmaster, dealerking, archivist, bellkeeper, spirelord, ramking`（数值/招式见第 21 轮附录 B；`BossDef` 可选 `phases`；模板 `ensureBoss` 追加；旧配置 `bosses` 不变）。
- `GameState` +3：`'gamble' | 'camp' | 'deck'`；`DeckContent` 新增顶层 `config.deck`（默认 `DEFAULT_DECK_CONTENT`）。
- `affixes.ts`：8 词缀 + `AFFIX_META`（类别：offense = 爆裂/狂怒/迅捷/投石；defense = 护盾/再生；control = 分裂/冰环）。精英生成算法按第 22 轮 G12（波 1–4：1–2 条；波 5+：2–`affixMaxCount` 条；类别上限；不放回；不重复）。
- 新精英/怪行为钩子（`game.ts` 的敌人更新）：`sapper`（冲向最近塔自爆）、`scavenger`（偷地上未拾取掉落并逃向边缘，击杀掉回）、`hound`（追踪并在读条时打断）、`gunner`/`lampkiller`/`hexpriest` 远程、`lampkiller` 靠近 120px 跃 90px 逃 1.2s、`bannerman` 圈内反向进度、`chipImp` 每 2.5s 掷骰、`swarmling` 成群、`leaper` 每 3s 跃 120px、`shieldbearer` 开局带 40% 护盾；精英词缀 `frostRing`（0.8s 预警→90 半径冻结 1.2s，冷却 12s）、`mortar`（0.9s 前摇→3 发 70 半径 1.2× 伤害，冷却 6s）、`regen`（2%/s，受击中断 3s）。

---

## 四、各子系统定稿要点（在 21/22/23 轮基础上的最终口径）

### 4.1 塔防（towers.ts，WP4）
- 路径：`lane` `(86,400)→(300,400)→(300,610)→(610,610)→(610,420)→(720,400)`；`snake` `(86,180)→(880,180)→(880,560)→(300,560)→(300,360)→(640,360)→(720,400)`；`direct` 走旧行为（`tower.enabled=false` 或 path=direct 且旧炮塔逻辑）；`maze` 仅预留字段与 `canPlaceMazeTower` 接口（P2）。
- 敌人沿路径：`laneId/laneIndex/laneProgress`；`step = speed×dt` 结转余量；起点出生（`points[0]` ±20px）；到达终点核心进入攻击；`laneProgress` 单调递增。`direct` 用原 `pickSpawnPosition`。
- 建塔点：优先第 17 轮手写坐标（lane 12 点、snake 12 点），`spotCount` 更大时 `sampleTowerSpots` 沿路径法线偏移采样并校验；性质：都在 FIELD 内、点距 ≥64（目标 ≥70）、不与路径走廊（`pathHalfWidth + 40`）/核心 128/出生点 64 重叠、每点射程覆盖路径 ≥ `spotCoverageMin`、总覆盖 ≥85%。
- 塔数据 `TOWER_KINDS`（6 种）：arrow 50/34/0.8/360；rapid 65/18/0.35/320；cannon 90/55/1.6/340/溅射 90；frost 75/14/1.0/330/减速 40% 1.6s；poison 85/9/0.9/330/毒 每次命中叠 1 层、每层 10/s、持续 3s、最多 3 层、随升级伤害倍率放大、无视护盾（R85）；thunder 110/40/1.3/360/连锁 3 目标每跳 ×0.75。受 `damageMul/intervalMul/rangeMul` 与 `towerPower` 恩赐乘算。射程覆盖路径比例 `f`（第 25 轮实测）：lane 0.764/0.709/0.738/0.724/0.724/0.764，snake 0.633/0.567/0.594/0.567/0.567/0.633（顺序 arrow/rapid/cannon/frost/poison/thunder）。
- 升级（R89 口径）：**各级对 Lv1 基础值的绝对倍率**——Lv2 伤害 ×1.55、攻速 ×1.10、射程 +10%；Lv3 伤害 ×2.3、攻速 ×1.15、射程 +20%；用 `base × mul[lvl]` 重算，禁止在上一级结果上累乘。费用 `upgradeCostPct × 造价`（默认 `[0.8, 1.6]`：arrow 40/80、rapid 52/104、cannon 72/144、frost 60/120、poison 68/136、thunder 88/176）；出售返还 70%（2 秒撤销）；首座 arrow 半价（`firstTowerDiscountPct 0.5` → 25 金，引擎按「首座 arrow」判定）；索敌 `first`（默认，laneProgress 最大；direct 退化为最靠近核心）/`strongest`/`nearest`/`mostHp` 逐塔切换。
- 经济（R86）：`startGold` defense 160 / siege 200；清波 `clearBonusBase + clearBonusGrowth×波`（defense 8+1w，siege 10+2w；`tower.enabled` 时以此为准，`pacing.clearGold*` 不参与）；击杀金币 `baseGoldMin 2 / baseGoldMax 4`（`goldPerWave 0.28`、精英 ×3、brute ×1.35 不变）；提前开波 +20%；喘息波金币 ×1.2；塔击杀赏金直接入账；`coreHealOnClearPct` 默认 0；`playerDamageScale` defense 0.6 / siege 0.5；核心 defense 1500 / siege 1800，`coreRepairEnabled` 在 tower.enabled 时关闭旧修复。
- 波次与数值（R81–R89，第 25 轮仿真定稿）：`pacing.enemyHpBaseMul`（只乘普通/精英，不乘首领）+ `hpGrowthPerWave 1.22` + `dmgGrowthPerWave 1.08` + `speedGrowthPerWave 0.015` / `speedGrowthCap 0.25` + `breatherAfterWave 6` / `breatherBudgetMul 0.82` / `breatherGoldMul 1.2`；`scaling.bossHpMult` defense 0.8 / siege 1.7。
  - **核心守卫 D1–D10**（括号内为贪心基线压力 P）：D1 crawler×10（0.49）；D2 crawler×8+archer×6（0.50）；D3 crawler×8+runner×8（0.46）；D4 runner×6+shieldbearer×3+精英 shieldbearer×1 带 1 词缀（0.75）；D5 crawler×6+`golem`（4200，P 0.50）；D6 crawler×10 喘息金币 ×1.2（0.44）；D7 crawler×6+archer×4+brute×2+flyer×4（0.69）；D8 shieldbearer×4+archer×6+runner×8（0.74）；D9 brute×3+shaman×3+runner×10（0.89）；D10 shieldbearer×3+archer×5+`overlord`（16800，P 1.00）。初版 99 值的基线为普通波 0.08–0.29、首领 0.54/1.00，已废弃。
  - **攻城 S1–S12**：S1 crawler×16（0.44）；S2 crawler×10+runner×8（0.40）；S3 runner×14+archer×10（0.36）；S4 crawler×8+`golem`（P 0.50）；S5 sapper×5+runner×13（0.32）；S6 crawler×12+archer×8 喘息金币 ×1.2（0.38）；S7 runner×8+shieldbearer×4+sapper×3+flyer×6（0.55）；S8 shieldbearer×4+runner×6+`arbiter`（P 0.73）；S9 shieldbearer×4+sapper×4+runner×11（0.65）；S10 brute×3+shaman×3+sapper×4+runner×9（0.81）；S11 shieldbearer×5+sapper×5+runner×12（0.85）；S12 sapper×4+`ramking`+`overlord`（P 0.95）。表中未计 sapper 自爆与 Boss 停步攻城的塔损（体感 +0.05–0.15）。
  - `towers.ts` 导出纯函数 `simulateTowerPressure(config, waves, plan)`（无渲染依赖），供 `towers.test.mjs` 断言与 `example-defense` / `example-siege` 自动放塔脚本复用；WP11 试玩若整体偏难/偏易，优先回调模板 `enemyHpBaseMul`（±0.2）与 `scaling.bossHpMult`（±0.1），不改塔种单值。
- 点击建造（鼠标/触控/手柄/键盘）：选中建塔点（热区 56）→ 射程预览 + 塔种卡片（价格/伤害/攻速/射程/定位，金币不足置灰红字）→ 幽灵预览 + `canPlaceTower(spot, kind)`（4 原因：已被占用 / 超出建造范围 / 金币不足 / 会挡住出怪路径）→ 确认按钮（或再次轻点）扣费一次；取消/空白/拖动 >12px/`pointercancel`/暂停清理；不在 `pointerup/pointerleave` 确认；键位 1–4 选塔、U 升级、X 出售、T 切索敌、Esc 取消；手柄十字键 + A/B。
- 攻城（siege.enabled）：塔 HP 300；Boss 进入离某塔 ≤90px 时停步攻城（每 2.2s 40 伤，`bossTowerDps 18`）；`sapper` ≤70px 自爆扣塔 40% 最大生命；塔毁后可半价重建（`rebuildCostPct 0.5`），重建后满血；`dualBossFinaleEnabled` 第 12 波 `ramking + overlord` 同场（塔防终局双王简版由 `dualBossFinaleEnabled` 触发，`siege` 模板 `twinBoss.enabled=false`；运行期不轮换令牌、不回血、不狂暴、不继承招式，模板 `twinBoss` 数值 `tokenInterval 3.5 / inheritMove true / enrageHealPct 0.3 / encounters 6` 仅作通用字段默认值，不参与塔防简版结算）。
- 波次预告：HUD 显示下一波构成（图标×数量）、新敌种“新”标记、攻城目标/Boss 预告；防御模板 `previewEnabled true`。

### 4.2 常量定稿（放对应模块）
- **`GAMBLE_SYMBOLS`（8）**：`sword` 剑、`shield` 盾、`heart` 心、`coin` 币（common）；`star` 星、`dice` 骰（rare）；`gem` 宝石（epic）；`skull` 骷髅（legendary）。两连/三连效果按 R8（剑：攻速/攻击 +10% 8s → 本波攻击 +25%；盾：6% 护盾 → 本波受伤 −25% 或 12% 护盾；心：6% → 15% 回血；币：`20+6×波` → `40+12×波`；星：三连恩赐三选一；骰：`1–6×3` → `1–6×10` 筹码；宝石：倍率 +0.1 → +0.3；骷髅：单格倍率 −0.3（不低于 multStart），三连厄运：下一波敌伤 +15%、本波金币与幸运 +50%）；三连同符号基础效果 ×3；稀有度内等概率；权重 early `{common:68, rare:30, epic:1.5, legendary:0.5}` / late `{common:56, rare:37.5, epic:5, legendary:1.5}`（`slotWeightLateAfter 16` kills）。
- **`BOSS_RUSH_BLESSINGS`（6）**：emberHeal（回复 35% 最大生命）、rage（攻击 +12%）、haste（攻速 +10%）、bastion（受伤 −10%）、hunter（暴击 +8%）、resonance（技能伤害 +15%、冷却 −10%）；击杀后不重复随机抽 `blessingChoiceCount 3` 张，可叠层显示。
- **`TWIN_BOSS_ENCOUNTERS`（6）**：`[golem, warden]`、`[arbiter, mirage]`、`[golem, matriarch]`、`[warden, arbiter]`、`[mirage, matriarch]`、`[overlord, matriarch]`；护卫数 `[2,2,3,3,4,4]`；`INHERIT_MOVES`：golem→熔岩新星（环形 6 发）、warden→霜獄脉冲（全屏减速 2s）、matriarch→召唤 2 splitter、mirage→3 枚追踪幻影弹、arbiter→15% 最大生命机关护盾、overlord→2 处陨石落点。
- **`CURSE_DEFS`（8）**：bloodmoon 血月契约、gale 疾风诅咒、thinarmor 薄甲契约（+2）、barren 贫瘠契约（+2）、twin 双生契约、surge 狂潮契约、drought 枯竭契约、unlight 无光契约；效果与倍率见第 21 轮第 14 节 / 第 22 轮 G11（数值一致，不改）。
- **`ENDLESS_CYCLE_MODIFIERS`（8）**：swift 迅捷（敌移速 +12%）、elite 精英年代（精英数量翻倍且必带 1 词缀）、armament 军备（敌攻速 +15%）、twin 双王（首领血量 +30%）、storm 余烬风暴（波次事件频率翻倍）、horde 狂潮（出怪数量 +30%）、curse 诅咒回廊（玩家受伤 +10%、金币 +30%）、bloodmoon 血月（敌伤 +10%、金币 +20%）；第 3 轮起每轮 1 条，只在本轮生效，不与上一轮重复。
- **共鸣恩赐（10，`requires` + `exclusive` + `maxStacks:1`）**：
  1. `resonanceBlaze` 炽刃共鸣 [rage, swift]：extra stat attack multiply 0.18、attackSpeed add 0.08；
  2. `resonanceIceHeart` 冰心共鸣 [rime, bulwark]：extra special damageReduction 0.08、frostAmplify 0.15；
  3. `resonanceGold` 熔金共鸣 [greed, scholar]：extra special goldGain 0.2、xpGain 0.2；
  4. `resonanceUndying` 不朽共鸣 [leech, harvest]：extra special healOnKill 0.01；
  5. `resonanceEmberFrost` 冰火同炉 [rage, rime]：rule skillSlowPct 0.3 + extra stat attack multiply 0.10；
  6. `resonanceThunder` 雷霆余烬 [edge, arcane]：rule critSplashPct 0.25；
  7. `resonanceLeech` 噬魂护盾 [leech, bulwark]：rule shieldGainHealPct 0.10；
  8. `resonanceTitan` 巨像之怒 [titan, colossus]：extra stat maxHp multiply 0.10、attack multiply 0.06；
  9. `resonanceSlayer` 猎王之眼 [slayer, execute]：rule executeThresholdBonus 0.05 + extra stat bossDamage add 0.12；
  10. `resonanceTime` 时之涟漪 [sands, lethal]：extra stat cooldown add 0.08（冷却缩减）、critDamage add 0.15。
- **`DECK_ASCENSION`（11 档）**：A1 精英血 +10%、A2 普通敌伤 +10%、A4 普通敌血 +10%、A6 初始牌组 +1「伤口」、A8 营地休息 −30%、A10 首领血 +15%、A12 敌人血再 +10%、A14 精英伤害 +15%、A16 战斗金币 −20%、A18 稀有保底上限 +25%、A20 首领第 2 阶段强化（攻速 +20%、第二循环意图数值 +15%）。
- **`DECK_CARDS`（24 张，`config.deck.cards` 默认）**：起始 = 打击（1 费 6 伤）×5、防御（1 费 5 格挡）×4、重击（2 费 8 伤 + 2 易伤）×1；卡池其余 = 普通：横扫（1 费 全体 5）、余烬护盾（1 费 4 格挡 + 抽 1）、铁壁（2 费 12 格挡）、抽牌术（1 费 抽 2）、连击（1 费 4×2）、旋风（2 费 全体 8）；稀有：烈焰斩（2 费 14 + 灼伤 2）、易伤诅咒（1 费 2 易伤 + 抽 1）、余烬爆发（1 费 失去 3 生命 + 2 能量）、处决（2 费 12，目标 <30% 改 24）、战意（1 费 能力 每回合 +1 力量）、余烬回响（2 费 能力 每回合开始 +1 格挡）；史诗：双刃（1 费 能力 每回合首张攻击 +4）、焚天（3 费 全体 20 + 灼伤 2）、不灭余烬（2 费 能力 每回合首次受击回 3 生命）、时之沙漏（1 费 本回合多 1 能量 + 抽 2）；状态/诅咒：伤口（不可打出）、灼伤（回合结束受 2 伤，不可打出）；
  升级版由 `values.upgradeDelta` 或 `campUpgradePct` 计算（费用 −1 的卡在 `upgradeDelta.cost` 标注）。
- **`DECK_ENEMIES`**：spireCultist（28 血；仪式 +2 力量 → 攻击 6 → 攻击 6）、mawBeast（42；攻击 11 / 格挡 6 交替）、knifeThrower（30；攻击 7×2 / 弃 1 张随机手牌）；精英：eliteKnight（70；攻击 9 + 2 易伤 / 格挡 10）、eliteWitch（60；塞 2 灼伤 / 全体 8）。
- **`DECK_BOSSES`**：archivist（180 血；阶段 1：翻阅 塞 2 灼伤 → 知识碾压 16 → 墨迹 6 + 2 虚弱；阶段 2 50%：禁书 10 + 塞 1 伤口）、bellkeeper（280；钟鸣 全体 10 + 1 易伤 → 守时 格挡 20 → 敲钟 18；阶段 2：每回合 +3 力量）、spirelord（420；蓄能 +3 力量 → 重击 30 → 尖塔崩塌 全体 8 + 塞 1 灼伤；阶段 2 循环加速）。

### 4.3 模板定稿卡（按实现顺序）

> 每卡：专属规则组启用与关键覆盖、怪物/首领、专属恩赐（见 3.3）、主题/剧情（标题页 overline、heroRole、intro、ending、victoryTitle/defeatTitle；沿用现有文本的模板注“沿用”）、首分钟脚本、示例、关键断言。

**T1 defense 核心守卫**
- 启用：`tower`（path lane、spotCount 12、startGold 160、enabledKinds 4 种（arrow/rapid/cannon/frost）、previewEnabled true、playerDamageScale 0.6、upgradeCostPct [0.8, 1.6]、firstTowerDiscountPct 0.5、spotCoverageMin 480、clearBonusBase 8 / clearBonusGrowth 1、`scaling.baseGoldMin 2 / baseGoldMax 4`、`scaling.bossHpMult 0.8`）、`pacing`（enabled、hpGrowthPerWave 1.22、dmgGrowthPerWave 1.08、speedGrowthPerWave 0.015、speedGrowthCap 0.25、enemyHpBaseMul 1.8、breatherEnabled true、breatherAfterWave 6、breatherGoldMul 1.2、breatherBudgetMul 0.82、eliteWaves [4]、bossWave 10、earlyCallEnabled true、earlyCallBonus 0.2、previewEnabled true）、`lootRules`；波次定稿 D1–D10 见 4.1（D1 crawler×10；D2 crawler×8+archer×6；D3 crawler×8+runner×8；D4 runner×6+shieldbearer×3+精英 shieldbearer×1 带 1 词缀；D5 crawler×6+`golem`（4200）；D6 crawler×10 喘息金币 ×1.2；D7 crawler×6+archer×4+brute×2+flyer×4；D8 shieldbearer×4+archer×6+runner×8；D9 brute×3+shaman×3+runner×10；D10 shieldbearer×3+archer×5+`overlord`（16800））。
- 专属怪：runner、shieldbearer；首领：golem、overlord（阶段 2）。
- 专属恩赐：engineer、bountyOrder、frostCore、armorPierce、command。
- 主题：青绿+石金，themeIndex 0；overline「核心守卫 · 塔防试炼」；heroRole 守核者；intro：「城邦的心脏是一枚悬在广场中央的核，它一跳，城墙上的灯就亮一次。\n敌人从北边的旧路涌来，它们不看你——只想熄灭那枚核。\n沿着路线建起塔，把它们一只只留在路上。」；ending：「最后一只怪物倒在核心前，核的光重新照亮了整座城。\n你听见塔楼上的齿轮又开始转动，像一首很慢的歌。」；胜利「核心无恙」/失败「核心崩毁」。
- 首分钟：第 1 波 10 crawler 沿路径；1 号建塔点高亮，提示“点空位 → 选箭塔 → 确认”；首座基础箭塔半价 25g（`tower.firstTowerDiscountPct 0.5`，引擎按「首座 arrow」判定，不写进示例脚本）；清波 1 提示提前开波；第 2 波提示升级；第 3 波提示切索敌“最前”。
- 示例 `example-defense`「核心守卫 · 铁壁」glyph 核 themeIndex 0 ember；目标：12 建塔点覆盖 ≥85%、每点 ≥480px（射程 320）、可建/升/卖、first 索敌、10 波通关模拟（调试 API 自动放塔脚本走 `simulateTowerPressure` 贪心，终局压力 ≤1.0）。

**T2 siege 攻城塔防**
- 启用：`tower`（path snake、spotCount 12、startGold 200、enabledKinds 6、maxLevel 3、playerDamageScale 0.5、upgradeCostPct [0.8, 1.6]、firstTowerDiscountPct 0.5、spotCoverageMin 480、clearBonusBase 10 / clearBonusGrowth 2、`scaling.baseGoldMin 2 / baseGoldMax 4`、`scaling.bossHpMult 1.7`）、`siege`（全默认）、`pacing`（enabled、hpGrowthPerWave 1.22、dmgGrowthPerWave 1.08、speedGrowthPerWave 0.015、speedGrowthCap 0.25、enemyHpBaseMul 2.2、breatherAfterWave 6、breatherGoldMul 1.2、breatherBudgetMul 0.82、eliteWaves []、bossWave 12、earlyCallEnabled true、earlyCallBonus 0.2、previewEnabled true）、`lootRules`；波次定稿 S1–S12 见 4.1（S1 crawler×16；S2 crawler×10+runner×8；S3 runner×14+archer×10；S4 crawler×8+`golem`（4200）；S5 sapper×5+runner×13；S6 crawler×12+archer×8 喘息金币 ×1.2；S7 runner×8+shieldbearer×4+sapper×3+flyer×6；S8 shieldbearer×4+runner×6+`arbiter`（11200）；S9 shieldbearer×4+sapper×4+runner×11；S10 brute×3+shaman×3+sapper×4+runner×9；S11 shieldbearer×5+sapper×5+runner×12；S12 sapper×4+`ramking`（3600）+`overlord`（16800））。
- 专属怪：sapper、runner、shieldbearer；首领：ramking、golem、arbiter、overlord。
- 专属恩赐：siegeAlert、sapperCorps、venomExpert、chainMaster、fortress。
- 主题：铁灰+熔橙 themeIndex 2；overline「攻城塔防 · 王城攻防」；heroRole 守城弓手；intro/ending 见第 21 轮第 15 节；胜利「围城告捷」/失败「城防陷落」。
- 首分钟：第 1 波 16 crawler 沿蛇形路；1 号点高亮、首座箭塔半价；第 3 波后预告“下一波：熔核巨像将攻击路径上的防御塔”。
- 示例 `example-siege`「王城攻防」glyph 城 themeIndex 2 bow；断言：6 塔种、塔 HP 与攻城、sapper 自爆、半价重建、12 波、`simulateTowerPressure` 压力 0.32–0.95。

**T3 bounty 悬赏猎人（搜打撤）**
- 启用：`extraction`（默认字段，raidsToWin 3，lootPoints 5，campEnabled true）、`lootRules`。旧 `bounty*` 字段保留，`extraction.enabled=false` 时旧逻辑不变。
- 新增 UI 状态：搜刮读条环（三色：搜刮/撤离/拉闸）、背包 HUD（占用/估值/阵亡将损失）、营地面板（`'camp'` 状态）、结算三栏。
- 关卡：固定 5 个搜刮点坐标（示例/模板写死或确定性生成，须避开中心 150 与撤离点 100）、2 个撤离点（左上/右下随机左右镜像）；3 个悬赏目标刷新点 + `houndmaster` 中心登场（0.6 进度）。
- 专属怪：scavenger、hound、gunner；首领：houndmaster；掉落：搜刮点按稀有度权重（普通 60/稀有 30/史诗 8/传说 2，受 `lootRules` 保底/幸运影响）；悬赏目标击杀掉 1 件 `bossMinRarity`+ 装备 + 金币。
- 专属恩赐：lightHands、safeCase、hunterEye、desperado、greed。
- 主题：军绿+锈橙 themeIndex 2；overline「悬赏猎人 · 搜打撤」；heroRole 悬赏猎人；intro/ending 见第 21 轮第 7 节；胜利「满载而归」/失败「葬身废墟」。
- 首分钟：进图 5 秒内高亮第 1 个搜刮点（“靠近并按住搜刮”），首个搜刮点固定普通必得；60 秒内屏幕边缘箭头指向最近撤离点；开箱提示“背包 8 格 · 安全箱 2 格”。开局 3 张卡片讲解（≤16 字/条）：“搜刮要读条，受击会打断”“安全箱里的东西死了也不掉”“倒计时变红前到撤离点”。
- 示例 `example-bounty`「残域搜刮」glyph 猎 themeIndex 2 bow（兼容旧 id 复用，标题/描述更新）；断言：5 搜刮点、读条 0.8/1.6/2.6、受击回退 50%、背包 8+2、撤离 6 秒读条、受击回退 50%、阵亡 70% 掉包 + 20% 金币、安全箱保留、保险 40 金返 50%、营地 4 项、悬赏 3 目标、犬王 0.6、3 次撤离通关。

**T4 gamble 命运赌坊**
- 启用：新 mode `gamble`；`gamble`（tableInterval 1、betSteps [0.1,0.25,0.5]、betMin 10、betMax 200、dealerStandsOn 17、blackjackPayout 3、winPayout 2、pushRefund 1、doubleDownEnabled true、slotEveryKills 8、skullMultPenalty 0.3、multStart 1、multMax 5、bankruptProtection true、bankruptGold 30、bankruptStreak 2、teachingHandEnabled true 等）、`lootRules`、`pacing`（10 波：1–4 普通；5 `dealerking`（血量 0.8）；6 喘息（金币 +25%）；7–9 混编（chipImp/cardShark 渐入）；10 `overlord + dealerking` 同场简版（tokenInterval 4、inheritMove false））。
- 赌桌 UI（`GameState 'gamble'`）：波间弹出（可“跳过赌局”）；显示筹码余额、押注档位、手牌/点数/庄家明牌、要牌/停牌/翻倍/收手按钮与键盘（A/D 要牌/停牌、回车确认、F 翻倍、S 收手）；开局教学局（固定 10 押注必赢演示）。老虎机：击杀计数第 8/16/… 触发，1.2 秒滚动后以飘字/横幅结算（不暂停战斗、不遮操作）；第 1 次触发放慢到 1.5 秒并显示符号表说明。HUD 常驻「筹码 · 倍率 ×N · 下一转 x/8」。
- 专属怪：chipImp、cardShark；首领：dealerking（洗牌飞牌 5×8 / 加注偷 10% 金币 5 秒内击杀双倍拿回 / 爆牌 3 处圆形预警 18 伤；阶段 2：每 8 秒再次加注）、overlord。
- 专属恩赐：loadedDice、luckyCharm、chipMaster、multManiac、cashOut、bankruptInsurance。
- 主题：墨绿赌桌+金色筹码+暖红；overline「命运赌坊 · 筹码与倍率」；heroRole 赌徒；intro/ending 见第 21 轮第 16 节；胜利「满盘皆赢」/失败「血本无归」。
- 首分钟：开局 100 筹码 + 无风险教学 21 点；第 8 杀第一次老虎机教学；HUD「筹码 · 倍率 ×1.0」。
- 示例 `example-gamble`「千金一掷」glyph 赌 themeIndex 3 ember；断言：21 点规则全分支、收手赔率表、赔付（3/2/1）、double down、老虎机每 8 杀、权重抽样分布（固定种子容差）、三连/两连/骷髅效果、倍率不低 multStart 且 ≤ multMax、结算 = 基础 × 倍率、破产保护每局 1 次、赌桌每波开放、chipImp/dealerking、10 波。

**T5 deck 尖塔牌组**
- 启用：新 mode `deck`；`deck`（默认字段，handSize 5、energy 3、drawPerTurn 5、startingDeckSize 10、rarityWeights [60,37,3]、eliteRarityWeights [50,40,10]、bossRarityPolicy 'epic'、rarePity 2/0.05/0.4、campRestPct 0.3、campUpgradePct 0.4、goldPerFloor 12、skipRewardGoldBase 10、skipRewardGoldPerFloor 3、floors 12、eliteFloors [4,8]、campFloors [5,9,11]、bossFloor 12、bossPool ['archivist','bellkeeper','spirelord']、ascension 0）；`config.deck` 内容（3.4/4.2）。
- 引擎（`deck.ts` 纯逻辑状态机 + `game.ts` 渲染分支）：`DeckRunState { floor, hp, maxHp, gold, deck: CardInstance[], relics, ascension, reward, camp, phase: 'battle'|'reward'|'camp'|'map'|'victory'|'defeat' }`、`DeckBattleState { playerHp, maxHp, block, energy, hand, drawPile, discardPile, exhaustPile, enemies[], turn, log }`；`playCard(state, cardUid, targetId?)`、`endTurn(state)`、`enemyAct(state)`、`startBattle(state, encounter)`；操作顺序：回合开始（格挡保留按 `blockRetainPct`，否则清零；能量重置；抽 `drawPerTurn + extraDrawPerTurn`）→ 出牌 → 结束回合 → 敌人按意图行动 → 弃手牌/洗牌 → 下回合；攻击/技能/能力/状态/诅咒；关键词易伤 +50%、虚弱 −25%、力量 +1/段、灼伤 2 伤、伤口不可打出、消耗；意图图标+数值渲染（攻击 X、攻击 X×N、格挡 G、增益、塞牌、未知、蓄力）。
- 层数：1–12 层（3.4 中已定精英 4/8、营地 5/9/11、首领 12；其余普通战，从敌人池按层数配 2–4 只：spireCultist/mawBeast/knifeThrower，精英战 eliteKnight 或 eliteWitch + 1 小怪）；普通战 → 金币 `goldPerFloor` + 三选一牌奖励（可跳过得金币）；精英战 → 1 遗物 + 三选一（按 eliteRarityWeights）；首领战 → 按 bossRarityPolicy 的三选一史诗 + 遗物，然后进下一幕/通关（3 个 Boss 依次击败 = 通关；简化单幕 12 层 3 位首领，见 R7：实际为 3 段：每 4 层一位首领：4 archivist、8 bellkeeper、12 spirelord，层 5/9/11 营地）。营地：休息回 `campRestPct` 或升级 1 张牌（数值 +`campUpgradePct`）；遗物 = 恩赐（开局携带本模板 1 枚专属遗物，如 `thornPendant`；精英/首领掉 1 枚随机专属遗物；`progression` 的 `ruleBonus` 在牌组战斗中对应生效：thornOnHit、refundEnergyOnBigCard、healAfterBattlePct、extraDrawPerTurn、blockRetainPct、rareWeightPct）。
- 专属怪/首领见 3.4 与 4.2；专属恩赐/遗物：thornPendant、energyCore、emberTome、drawCharm、blockMaster、cardSoul。
- 主题：羊皮纸米黄+尖塔暗紫 themeIndex 4；overline「尖塔牌组 · 攀登试炼」；heroRole 攀登者；intro/ending 见第 21 轮第 17 节；胜利「塔顶风光」/失败「坠落塔底」。
- 首分钟：第 1 层 2 只 spireCultist；手牌 5、能量 3；第一回合高亮可出牌，浮字“点牌出牌 · 能量不足会变灰”；敌人头顶意图“攻击 6”；结束回合按钮闪烁；胜利后三选一牌奖励（含跳过）。
- 示例 `example-deck`「尖塔攀登」glyph 塔 themeIndex 4 storm（ascension 0）；断言：回合流程、抽/弃/消耗、意图与行为一致、起始牌组 10、三选一权重与稀有保底、营地休息/升级、遗物生效、3 首领与阶段 2、A1–A20 修正、12 层通关模拟（调试 API 自动出牌）。

**T6 twinboss 双王轮影**
- 启用：`bossRush`（blessingChoiceCount 3、`bossRushHealPct 0.25`、`phase2Enabled true`、phase2AtPct 0.5、phase2Haste 0.1、phase2Move 0.1）、`twinBoss`（全默认：tokenInterval 3.5、tokenWarnTime 0.5、maxSeparation 620、partnerHpMul 0.6、partnerDmgMul 0.75、partnerGimmickEnabled true、partnerGimmickWindup 0.7、partnerGimmickMaxActive 1、enrageHealPct 0.3、enrageHaste 0.15、inheritMove true、encounters 6）、`lootRules`。`bossQueue` 在 twinBoss.enabled 时禁用。
- 6 场 `TWIN_BOSS_ENCOUNTERS` + 护卫小怪 [2,2,3,3,4,4]；狂暴 1.5 秒清场击退 + 播报；令牌轮换前 0.5 秒预警（颜色闪烁+音效+短台词）；HUD 双王血条 + 令牌图标；离屏方向箭头。
- 专属恩赐：kingSlayerTwin、insightTwin、reverseScale、twinHunter。
- 主题：霜蓝×熔橙双色 themeIndex 1；overline「双王轮影 · 连战试炼」；heroRole 弑王挑战者；intro/ending 见第 21 轮第 12 节；胜利「双王尽覆」/失败「止步车轮」。
- 首分钟：第 1 场 golem+warden 同时登场；HUD 双王血条+令牌；浮字“只有持令牌的王会进攻”；首次轮换前 0.5s 预警。
- 示例 `example-twinboss`「双王轮影」glyph 双 themeIndex 1 frost；断言：同场双王、令牌 3.5s 轮换且只有持令牌者用主招、伙伴系数、狂暴回血/攻速/继承招式、6 场顺序、`twinBossEnabled=false` 旧 bossQueue 保持。

**T7 cursetrial 诅咒试炼**
- 启用：`curseTrial`（默认：choiceInterval 2、choices 3、skipHealPct 0.2、rewardPerLevel 0.2、luckPerLevel 5、multMin 0.5、multMax 3.0、milestones [5,10,15]、poolIds 8 条、firstCurseId 'bloodmoon'、bossAffixAtTrialLevel 8）、`pacing`（10 波：1–4 普通+每波天象；5 `arbiter`（0.7）；6–9 普通（7 双精英）；10 `overlord + mirage` 同场简版）、`lootRules`、`twinBoss.enabled true`（简版覆盖：tokenInterval 4、inheritMove false、enrageHealPct 0、encounters 1、maxSeparation 620）。`altarInterval 2`、`eliteAffixEnabled true`、`waveEventsEnabled true`（每波天象：1 血月、2 金雨、3 猎杀、4 疾风、6 血月、7 金雨、8 猎杀、9 疾风），`altarEnabled false`（试炼祭坛替代）。
- 专属怪：hexpriest（咒痕：命中 +1 层，每层受伤 +2%，上限 5，清波清零）；专属恩赐：cursedOne、trialHeart、curseEater、emberGambler。
- 主题：血红+黑金 themeIndex 4；overline「血月诅咒 · 极限试炼」；heroRole 负咒者；intro/ending 沿用；胜利「诅咒终结」/失败「坠入诅咒」。
- 首分钟：开局弹出试炼祭坛三选一（首条必为血月契约 + 跳过回 20%）；HUD 顶部“试炼等级 1 · 奖励 ×1.2”与已生效诅咒图标。
- 示例 `example-cursetrial`「血月诅咒」glyph 咒 themeIndex 4 shadow；断言：8 诅咒逐条生效、开局+每 2 波、跳过 20%、等级 +1/+2、倍率与幸运、夹在 0.5–3.0、里程碑 5/10/15、bestTrialLevel 记录与榜、咒痕叠层/清零、试炼 ≥8 双王加词缀、第 10 波同场双王。

**T8 elitecarnival 精英狂欢**
- 启用：`eliteCarnival`（全默认：affixMaxCount 3、minWaveFor3 5、offenseMax 2、defenseMax 1、controlMax 1、luckPerAffix 10、goldPerAffixPct 0.15、xpPerAffixPct 0.2、3 新词缀、slayerEnabled true、slayerHealPct 0.12、slayerChainWindow 6、slayerShockwavePct 0.3、slayerShockwaveDuration 0.6、slayerDropBonus 1、kingEnabled true、kingWave 5）、`pacing`（10 波：1 精英 1 词缀；2 精英 1 只；3 精英 2 只；4 2 只 + `mirage` 小 Boss（0.6）；5 狂欢波 4–5 只 2–3 词缀精英 + `eliteking`（3 词缀：爆裂+护盾+冰环，血量 ×3，掉宝箱：金币+恩赐三选一+史诗装备）；6 喘息精英 2 只 + 金币 ×1.2；7 3 只；8 3 只 + `arbiter`（0.6）；9 3 只高压；10 狂欢终局：`overlord` + `eliteking` 同场简版 + 3 精英）、`lootRules`；`altarInterval 3`、`eliteAffixEnabled true`、`eliteItemChance 1`（精英必掉装备）。
- 视觉：精英脚下类别色环（进攻红/防御蓝/控制青）、头顶词缀短名；图鉴新增词缀页（效果/应对）。
- 专属恩赐：hunter、shieldBreaker、bountyHunter、bloodbath、elitePressure。
- 主题：暗红+金 themeIndex 4；overline「精英狂潮 · 词缀盛宴」；heroRole 狂潮猎手；intro/ending 沿用；胜利「狂潮落幕」/失败「被狂潮吞没」。
- 首分钟：第 1 波 1 只带「迅捷」精英，击杀飘字“精英猎手 · 回复 12% · 技能已刷新”；60 秒内出现首只双词缀精英。
- 示例 `example-elitecarnival`「精英狂欢 · 词缀盛宴」glyph 冠 themeIndex 4 storm；断言：200 只样本类别/数量约束、3 新词缀、奖励倍率、精英猎手回血+刷新、6 秒连杀冲击波、额外掉装、精英之王第 5 波 3 词缀、第 10 波同场。

**T9 gate 命运之门**
- 启用：`gateDraft`（默认 + 修订：rarityTier1 [70,26,4]、tier2 [55,35,10] @5 波、tier3 [40,40,20] @10 波、skipEnabled true、skipGoldBase 15、skipGoldPerWave 4、skipHealPct 0.04、refreshEnabled true、refreshBaseCost 10、refreshStepCost 6、banishCount 2、resonanceEnabled true、guaranteeBoonWithin 3、noDuplicateTypes true、curseGateChance 0.3、epicAfterBoss true）、`pacing`（12 波：1–4 普通、5 `golem`、6–9 普通、10 `mirage`、11 普通、12 `overlord`）、`lootRules`。`gateChoices 3`、`gateCurseEnabled true`、`altarEnabled false`。
- 门：现有 7 类门（boon/wealth/heal/armory/power/vitality/curse）按稀有度放大；稀有度权重按波次；诅咒门 30% 替换非史诗选项（三种模板与两行文案）；跳过得 `15+4×波` 金币 + 回 4%；刷新 `10+6×count`；放逐 2 次/局；恩赐门已满时改为军械/财富。
- 共鸣 10 枚（4.2）；专属恩赐：gateKeeper、fateChip。
- 主题：紫金+深空 themeIndex 4；overline「万门回廊 · 命运抉择」；heroRole 推门者；intro/ending 沿用；胜利「门后黎明」/失败「困于门廊」。
- 首分钟：第 1 波后第一组门（3 卡、稀有度边框；必出 1 恩赐门 + 1 金币/复苏门 + 1 随机；“跳过 +N 金币回 4%”按钮）；第 2 次门提示刷新/放逐。
- 示例 `example-gate`「命门行者」glyph 门 themeIndex 4 shadow；断言：分段权重与 5/10 切换、每 3 门必出恩赐门、不重复、跳过金币与回血、刷新费用、放逐、诅咒门、共鸣触发（`requires` 满足自动激活且不进随机池）、首领波后首门史诗、12 波。

**T10 challenge 沙漏试炼**
- 启用：`challengeScore`（R57–R59 修订后全默认）、`pacing`（8 波：1–3 普通、4 `golem`（0.8）、5–7 普通、8 `warden` 阶段 2）、`lootRules`。`challengeSeconds 210`、`challengeModifierIds` 选 2 条、`combatStyle 'storm'`、`altarEnabled false`、`waveEventsEnabled false`。
- 词缀池 12+：现有 6（enemy_haste、gold_rush、frenzy、elite_invasion、glass_cannon、melee_only）+ 新增 6（精英强化、弹幕干扰、回血抑制、冷却延长、分裂增生、宝箱稀缺）；每日 `hash(YYYY-MM-DD + configVersion + 'pixi-arpg')` 抽 3 条且相邻两天不重复；结算展示分项进度条 + 印章 + PB 差值 + 一键重试；HUD 连击 ×N 与倍率条 + 毫秒计时。
- 专属恩赐：hourglassShard、comboEngine、ironWall、precision、comboMaster2。
- 主题：玫红+暗金 themeIndex 2；overline「沙漏试炼 · 限时挑战」；heroRole 试炼者；intro/ending 沿用；胜利「挑战达成」/失败「挑战失败」。
- 首分钟：倒计时立开；HUD“目标：210 秒清 8 波 · S 线约 150 秒”；第 1 波 4 crawler + 2 archer；首杀出现倍率条 ×1.0。
- 示例 `example-challenge`「沙漏试炼」glyph 挑 themeIndex 2 storm；断言：评分四项边界值、89.67→S 规则（≥90 且 3 项 ≥80%）、封顶 B、D 档、连击倍率（每 5 连 +0.1/受击 −2 档/4 秒后每 4 秒 −1 档）、每日确定性与相邻日不重复、PB 分项、重试。

**T11 endless 无尽回廊**
- 启用：`endlessCycle`（R61–R65 修订后全默认）、`pacing`（8 波一轮；基础波按 8 波骨架）、`lootRules`。旧 `endlessExtraPerCycle 2`、`endlessElitePerCycle 1`、`endlessBossEnabled true` 保留叠加。`combatStyle 'ember'`。
- 轮末首领轮换顺序 `golem → warden → matriarch → arbiter → mirage → overlord`，第 2 轮起加 1 条随机词缀；第 3 轮起每轮 1 条轮换词缀（8 池洗牌循环、不与上轮重复）；第 12 轮后软上限 + 终末回廊（敌人带 1 词缀、首领波双王）；轮末轮回宝箱（金币 `80+30×cycle` + 恩赐三选一 + 回 25%，首领后额外 1 件高稀有装备；弹「继续深入 / 存分撤离」）；撤离评级 S ≥12 / A ≥8 / B ≥5 / C ≥3，记录 `bestEndlessScore/bestEndlessCycle`。
- 专属恩赐：insight、aegis（旧）+ cycleWalker、secretCache、endlessRebirth、cycleSight。
- 主题：翡翠绿+暗紫 themeIndex 3；overline「无尽试炼 · 回廊轮回」；heroRole 循回者；intro/ending 见第 21 轮第 2 节；胜利/失败沿用。
- 首分钟：第 1 轮第 1 波 5 crawler；HUD“第 1 轮 · 第 1 波 / 8”；第 3 波后首恩赐；第 8 波前提示轮回宝箱。
- 示例 `example-endless`「回廊无尽」glyph 尽 themeIndex 3 ember；断言：第 2 轮 HP ≈1.22 / 伤害 ≈1.12、第 3 轮起词缀、轮末首领轮换与加词缀、宝箱三选一+回血、撤离存分与评级、第 13 轮软上限公式、30 轮模拟无 NaN。

**T12 horde 千军割草**
- 启用：`killRush`（R28–R30 修订后全默认：decaySeconds 3.5、decayStepSeconds 0.5、hurtResetsDecayTimer true、tierStacks [5,10,15]、tier15StormChance 0.2、tier15StormPct 0.6、enemyCap 90、densityMul 1.6、waveCount 16）、`pacing`（16 波：1 小潮教学 10 crawler；2–3 渐密含 swarmling；4 精英群；5 喘息小潮；6–7 混合 leaper；8 `golem`（带 1 词缀）；9–15 高压多 leaper/assassin/flyer，12 精英群；16 `overlord` 阶段 2 召唤虫群）、`lootRules`。`enemyHpPerWave 0.10`、`combatStyle 'bow'`、`altarInterval 4`、`eliteAffixEnabled true`、`waveEventsEnabled true`（指定波次血月/金雨）。
- 专属怪：swarmling、leaper（+既有 9 种）；首领：golem、overlord。
- 专属恩赐：windBreath、comboMaster、bloodBlade、galeHunter、stormEye。
- 主题：青绿+亮黄 themeIndex 2；overline「千军割草 · 潮汐狂潮」；heroRole 疾风猎手；intro/ending 见第 21 轮第 3 节；胜利「潮汐平息」/失败「被潮水淹没」。
- 首分钟：第 1 波 10 crawler 迅速入场；右侧连杀层数条（0/15）；首杀开始叠层与浮字；第 3 波首见 leaper 提示“精英 +3 层”。
- 示例 `example-horde`「疾风千军」glyph 潮 themeIndex 2 bow；断言：叠层/逐层衰减/受击重置计时、15 上限、5/10/15 档位（含风暴 20% 环形斩）、16 波、swarmling/leaper 出现、HUD 数据暴露、升级节奏（每波 ≥2 级模拟）。

**T13 bossrush 首领连战**
- 启用：`bossRush`（R31–R32 修订后：blessingEnabled true、blessingChoiceCount 3、BOSS_RUSH_BLESSINGS 6 抽 3、phase2Enabled true、phase2AtPct 0.5、phase2Haste 0.1、phase2Move 0.1、bossRushTransitionSeconds 1.2、phase2TransitionSeconds 1.2）、`pacing`、`lootRules`。`bossRushHealPct 0.3`、4 波 4 王（golem → warden → matriarch → overlord；各带 2–4 护卫小怪）；`altarEnabled false`、`waveEventsEnabled false`、`bossLuck 70`、`bossItemCount 8`。
- 阶段 2 新招：golem 熔岩新星（环形 6 发）、warden 霜獄脉冲（全屏减速 2s）、matriarch 召唤 4 splitter、overlord 随机传送 + 3 处陨石落点。
- 专属恩赐：kingSlayer、kingBlood、warHeart、executioner、emberShield。
- 主题：熔金+赤红 themeIndex 1；overline「首领连战 · 四王试炼」；heroRole 弑王挑战者；intro/ending 见第 21 轮第 4 节；胜利「四王伏诛」/失败「挑战中止」。
- 首分钟：1.4 秒转场后第 1 王 golem；HUD「王 1/4 · 熔核巨像」与 4 王顺序；首次击杀弹出 3 张祝福（叠层显示）。
- 示例 `example-bossrush`「四王试炼」glyph 王 themeIndex 1 ember；断言：4 波各 1 王、50% 触发阶段 2、击杀回血 30%、祝福 3 选 1（不重复）且生效、再战入口重置、专属恩赐可在升级三选一抽到。

**T14 survival 绝境求生**
- 启用：`survivalTimeline`（R35–R41 修订后全默认）、`lootRules`。`survivalSeconds 90`、`survivalInterval 1.05`、`survivalBatch 3`、`survivalEnemyCap 44`、`survivalSupplyEnabled/EliteSurgeEnabled/BarrageEnabled true`、`combatStyle 'ember'`、`altarEnabled false`、`waveEventsEnabled false`、`eliteAffixEnabled true`。
- 时间轴：0–25s 低密度（每 1.05s 3 只，近战+爬行者）；25/45/65s 补给三选一；45s 精英潮 3 只精英（0.8s 全屏预警 + 提前 5s 时间轴闪烁；期间刷怪间隔 ×1.4）；80–90s 弹幕阶段（每 3.5s 12 发、45° 缺口、速度 240、伤害 12、上限 36、命中无敌 0.4s、前 0.6s 预警、期间暂停远程刷怪 2s）；最后 10s 大倒计时；归零清场胜利。
- 专属怪：复用 9 种（接触池 crawler/assassin/splitter）；无 Boss（精英潮 = 3 只带词缀精英，必掉补给）。
- 专属恩赐：endurance、supplyExpert、barrageExpert、survivalInstinct、lastStand。
- 主题：深蓝+冷青 themeIndex 2；overline「永夜弹幕 · 生存倒计时」；heroRole 永夜行者；intro/ending 见第 21 轮第 6 节；胜利「撑过永夜」/失败「永夜吞没」。
- 首分钟：开局倒计时；10 秒内提示“撑到倒计时归零”；25 秒首个补给三选一；45 秒精英潮前 5 秒预警。
- 示例 `example-survival`「永夜求生」glyph 弹 themeIndex 2 ember；断言：时间轴事件按时触发（3 次补给、1 次精英潮 3 只、弹幕从 80s 起每 3.5s 一轮、上限 36、无敌帧）、接触上限 4、归零清场胜利、`survivalTimeline.enabled=false` 旧逻辑回归。

**T15 escort 灵火护送**
- 启用：`escortPush`（R42–R47 修订后全默认）、`lootRules`。`escortDuration 90`、`escortFlameHp 1000`、`escortSpawnInterval 1.4`、`escortSpawnBatch 3`、`combatStyle 'bow'`、`altarEnabled false`、`waveEventsEnabled false`、`eliteAffixEnabled true`。波次任务脚本：每段开头杂兵、检查点前 5–8 秒远程/快速怪、检查点额外 2 精英（checkpointElites 2）、最终段首领 `warden`（0.6）守门；出怪方向偏前与侧翼。
- 机制：3 段 + 2 检查点（33%/66%：停顿 1.5s、播报、锁回滚点、+6 秒、回 12% 灵火、刷 2 精英）；推车判定：玩家 ≤160 且 120 内无敌人 → 推进（100%/90s）；有敌 → 停并显示“争夺中”；玩家离开 3 秒 → 0.25× 回滚至最近检查点；玩家在灵火 160px 内每秒回 1.5% 自身生命 + 10% 攻速光环；倒计时归零时玩家在 160 内 → 加时至下一检查点或终点（上限 60s），否则失败；灵火归零失败。
- 专属怪：lampkiller（+既有 flyer/archer/shaman 等）；首领：warden（最终段）。
- 专属恩赐：escortGuardian、emberResonance、steadyStep、watcher、flameGuardian。
- 主题：暖橙+夜空蓝 themeIndex 0；overline「长夜行灯 · 护送灵火」；heroRole 引火者；intro/ending 沿用；胜利「灵火抵岸」/失败「灯火熄灭」。
- 首分钟：灵火起点 + 第 1 批 3 crawler；HUD 三段进度条 + 检查点标记；10 秒提示“站在灵火旁，且周围无敌人才会前进”。
- 示例 `example-escort`「余烬护送」glyph 护 themeIndex 0 bow；断言：推进/停止、3 秒后 0.25× 回滚且不越检查点、玩家在灵火旁回血 1.5%/s 与攻速光环、检查点 12%+6s+停顿 1.5s+2 精英、最终段 warden、加时条件与上限、灵火归零失败、lampkiller 行为。

**T16 capture 据点争夺**
- 启用：`captureScore`（R48–R50 修订后全默认）、`lootRules`。`captureZones 2`、`captureSeconds 12`、`captureRadius 118`、`captureTimeLimit 150`、`captureSpawnInterval 1.6`（递减到 1.0）、`combatStyle 'shadow'`、`altarEnabled false`、`waveEventsEnabled false`、`eliteAffixEnabled true`。
- 机制：双据点 A/B；圈内无敌 → 读条 12s 占领；双方同在 → 冻结保留；仅敌人在 → 以 50% 反向削减；无人且已有进度 → 1 秒宽限后 50% 衰减；首次占领奖励 `60+12×波` 金币 + 半径 220 冲击波 + 回 10% 生命；之后每据点每秒 +1 分（双点 +3 分/秒）且双点期间攻击 +10%；目标 60 分提前胜；150 秒结束未达标或分差 ≤5 → 加时 20 秒（先达标或分高者胜）；第 2 次占点后 `arbiter`（0.6）登场；每次占点触发反扑波；三态可视（空置暗金/已占满环+王冠/争夺红白闪烁 + “争夺中”）；HUD “A 6/12 · B 3/12”。
- 专属怪：bannerman（圈内进度 −25%/s）；首领：arbiter。
- 专属恩赐：echoZone、twinZone、holdGround、swiftStep。
- 主题：幽紫+冷蓝 themeIndex 4；overline「据点争夺 · 暗夜夺阵」；heroRole 影刃；intro/ending 沿用；胜利「阵眼尽夺」/失败「阵眼失守」。
- 首分钟：显示两据点与分数条（0/60）与提示；30 秒内可占 A；占下 A 后提示“守住得分，或去抢 B 触发双阵”。
- 示例 `example-capture`「影刃夺阵」glyph 占 themeIndex 4 shadow；断言：分数累加与 60 分胜、冻结/反向/宽限/衰减、首占奖励、双阵 ×1.5 与 +10%、加时、bannerman、arbiter 第 2 次占点、占点反扑波。

**T17 standard 余烬远征**
- 启用：`pacing`（20 波：1 教学 4 crawler+1 archer；2–3 构筑；4 精英（eliteWaves 含 4）；5 `golem`；6 喘息；7–8 混编；9 精英；10 `warden`；11 喘息；12–13 混编；14 精英；15 `matriarch`；16 喘息；17–19 混编/精英；20 `overlord` 阶段 2）、`lootRules`；`altarInterval 4`、`killStreakStep 15`、`waveEventsEnabled true`、`eliteAffixEnabled true`。
- 专属怪：无新普通怪；首领：4 王；套装「余烬守望」保留。
- 专属恩赐：emberHeart、seasoning、collector、emberCharm。
- 主题：琥珀金+深蓝 themeIndex 0；overline「余烬纪元 · 裂隙再临」；heroRole 余烬行者；intro/ending 见第 21 轮第 1 节；胜利「裂隙已封印」/失败「余烬熄灭」。
- 首分钟：第 1 波 4 crawler+1 archer；首次升级三选一；第 2 波后首次祭坛预告。
- 示例 `example-standard`「余烬远征 · 初火」glyph 烬 themeIndex 0 ember；断言：20 波 4 王位次、阶段 2、波 1 ≤5 敌、词缀档位、史诗/传说保底、重铸、4 专属恩赐可抽到。

**T18 blank**：不改默认；`features: []`；`build()` 不启用任何新组。

---

## 五、数据、文件与接口改动清单

| 文件 | 改动 |
| --- | --- |
| `src/game/types.ts` | `EnemyType` +16、`BossKind` +7、`GameState` +3、`BoonEffect` + `kind:'rule'`、`BoonDef` +3 可选、`RuleBoonKey`、18 组接口与 `ModeRules` 扩展、`DeckContent` 等类型、`ControlPrefs` 由 prefs.ts 定义 |
| `src/game/modes.ts` | `GAMEPLAY_MODES` +2 条（gamble/deck）与文案更新；`DEFAULT_MODE_RULES` 合并 `DEFAULT_RULE_GROUPS`；`isGameplayMode` 自动包含新 mode |
| `src/game/rule-groups.ts`（新） | 18 组接口默认值与 `normalizeRuleGroup`/`cloneRuleGroups`/各常量（或在各自模块） |
| `src/game/rule-meta.ts`（新） | `RULE_GROUPS`、`RULE_FIELD_META`、`RULE_CROSS_CHECKS`、`RULE_BOON_TEXT`、`RULE_BOON_KEYS`、范围/自动修复通用函数 |
| `src/game/schema.ts` | `CURRENT_GAME_VERSION = 6`、`DEFAULT_DECK_CONTENT`、`createDefaultGameConfig` 补 18 组与 `deck`/`meta` 字段、`normalizeGameConfig` 组归一化 + `deck` 归一化 + 新怪/王白名单、`MIGRATIONS` + `runMigrations`、`migrateGameConfig` v5→v6、默认 `enemies/bosses` 校验接受新类型、`DEFAULT_ENEMY_LIBRARY` |
| `src/game/validate.ts` | `validateRuleGroups` 调用、section `'deck'`、`ConfigIssue.path?`、新怪/王/恩赐 key/`requires` 校验、`autoFixRuleGroups`、新规则组体检项 |
| `src/game/presets.ts` | 不改 enabled；`pacing/lootRules` 数值随预设微调；`randomizeGameplay` 不触碰新组布尔 |
| `src/game/affixes.ts` | 8 词缀 + `AFFIX_META` + 类别约束生成函数 `rollEliteAffixes(rng, rules, wave)`（纯函数可测） |
| `src/game/towers.ts`（新） | `TOWER_KINDS`、路径常量/长度/采样、`computeTowerSpots`、`canPlaceTower`、`TowerState`、升级/出售/索敌/攻城/重建纯逻辑、`getTowerStats(tower, rules, bonus)` |
| `src/game/extraction.ts`（新） | 搜刮状态机（读条/打断/回退）、背包/安全箱、撤离读条、阵亡结算、保险、营地价格与效果、悬赏目标、`ExtractionState` |
| `src/game/gamble.ts`（新） | `GAMBLE_SYMBOLS`、21 点状态机（发牌/要牌/停牌/翻倍/收手/结算）、老虎机权重抽取与符号组合结算、倍率状态、`GambleState` |
| `src/game/deck.ts`（新） | `DECK_CARDS`、`DECK_ENEMIES`、`DECK_BOSSES`、`DECK_ASCENSION`、`DeckRunState`/`DeckBattleState`、`playCard`/`endTurn`/`enemyAct`/`startBattle`/`finishBattle`/`rollCardReward`/`campRest`/`campUpgrade` |
| `src/game/curse.ts`（新） | `CURSE_DEFS`、试炼等级/倍率/里程碑计算、`applyCurse` |
| `src/game/events.ts` | 新增 6 条每日/挑战词缀；门池稀有权重、保证恩赐门、不重复、诅咒门模板、共鸣门；保留旧池 |
| `src/game/progression.ts` | `ruleBonus` 累加（含 `extraEffects`、`requires` 自动激活）、`getRuleBonus`、`activeBoons` 暴露 |
| `src/game/game.ts` | 各子系统调度与渲染（lane 移动、塔、搜打撤、赌坊 UI、牌组 UI、连杀、双王、诅咒、精英猎手、门、评分、无尽、生存、推车、占点、bossrush 祝福/阶段 2）；hitstop/trauma/飘字聚合/闪光闸门；`pickAimTarget` + 投射物偏折 + 手柄摩擦辅助；触控常量/安全区/震动；首分钟教学提示；败因与一键重试；“再来一局/首领再战”；补充 `getState()`/调试 API 字段（`killRush`、`twinBoss`、`tower`、`extraction`、`gamble`、`deck`、`challengeScore`、`curseTrial`、`endless`、`survival`、`escort`、`capture`、`elite`） |
| `src/game/ui.ts` | 新遮罩/面板：赌桌、营地、牌组战斗与选牌/营地、搜刮读条与背包 HUD、塔建造菜单、试炼祭坛、双王血条/令牌、生存时间轴、推车进度条、据点三态、连杀条、挑战评分分解、宝箱/撤离选择；失败页败因与重试 |
| `src/game/audio.ts` | 新音效（筹码、发牌、转轮、出牌、格挡、意图、读条、撤离、警报、冲击波等），复用 `SFX_MIN_INTERVAL` 限频 |
| `src/game/html-export.ts` | 规则说明文案覆盖新组（每模板 1–2 句） |
| `src/game/prefs.ts` | 11 个新偏好 + `normalizeControlPrefs` clamp + `prefersTouchControls` 保持 |
| `src/game/boot.ts` | 设置页新控件（打击停顿、屏震、伤害数字、辅助瞄准、摇杆死区/模式、触控震动、手柄灵敏度/震动/内死区）；标题/工坊按钮不回归 |
| `src/editor/editor.ts` | 规则分区元数据驱动渲染（18 组卡片 + 折叠高级）；`SectionId 'deck'` 牌组内容编辑器；恩赐 rule 分支只读文案；摘要文案更新 |
| `src/studio/templates.ts` | 17 模板重写（含元数据与 2 新模板）+ blank；帮助函数；旧 build 逻辑替换为按组/按模板构建 |
| `src/studio/examples.ts` | 17 示例 + `buildExampleConfig` 绑定 |
| `src/studio/studio.ts` | 模板卡片：签名、特征标签、专属色、一键试玩示例、分组（按 pillar/推荐） |
| `tests/*.test.mjs` | 新增 `rules-fields.test.mjs`、`templates.test.mjs`、`towers.test.mjs`、`extraction.test.mjs`、`gamble.test.mjs`、`deck.test.mjs`、`engine-mechanics.test.mjs`、`input-feedback.test.mjs`；更新 `features/rules/content/export-smoke` 中受新行为影响的断言（仅当旧断言与新设计冲突时，且保留旧模式回归覆盖） |
| `README.md`（仓库根）与 `apps/pixi-arpg/README.md` | 模板/玩法/规则/测试说明更新 |

---

## 六、实现步骤清单（按依赖顺序，每步含完成定义 DoD）

> 约定：每完成一个 WP 运行 `npx tsc --noEmit` 与 `npm test`（至少相关测试文件），并在 `docs/research/99-design-mapping.md` 末尾的进度表打勾（或另建 `docs/impl-progress.md`）；每 WP 结束 `node scripts/task-watchdog.mjs touch implementation "完成 WPn：…"`。预计总工时 28–32h，实现阶段 ≥24h（不足按用户授权 `extend`）。

| WP | 名称 | 预计 | 依赖 | 主要产出 | DoD |
| --- | --- | --- | --- | --- | --- |
| WP0 | 基线确认 | 0.3h | — | 记录 `npx tsc --noEmit`、`npm test`、`npm run build`、`node scripts/check-css.mjs` 当前结果；`git status` 确认未提交文件清单（boot/game/prefs/features.test 的触控修复 + docs + watchdog） | 4 条命令通过或明确记录原有失败 |
| WP1 | 规则底座 v6 | 3h | WP0 | rule-groups/默认值、rule-meta、types 扩展、schema v6 迁移、validate/autofix、presets 守卫、prefs 新字段 | `rules-fields.test.mjs` 通过：18 组默认值、范围/跨字段校验、autofix 后 0 错、v5→v6 迁移 enabled 全 false、元数据键集合与默认组一致；旧测试全过 |
| WP2 | 内容库与常量 | 2h | WP1 | 16 新怪、7 新王、8 词缀+3 行为数据、6 塔种、8 赌坊符号、8 诅咒、10 共鸣、8 无尽词缀、6 连战祝福、6 双王场、牌组 24 卡/5 敌/3 王/进阶表、76 RuleBoonKey 文案 | 内容校验测试：id 唯一、数值范围、`RULE_BOON_KEYS` 覆盖全部 rule 恩赐、`requires` 引用存在、默认配置校验 0 错误 |
| WP3 | 通用引擎升级 | 3.5h | WP1, WP2 | pacing 成长/清波/喘息/提前开波/预告；lootRules（档位/软上限/保底/传奇保底/重铸/定向）；hitstop/trauma/飘字聚合/闪光闸门；pickAimTarget/偏折/手柄摩擦；触控 86/38/40–44/安全区/震动；ruleBonus 累加与 requires；阶段 2 通用；重试/再战 | `engine-mechanics.test.mjs` 与 `input-feedback.test.mjs`：公式边界、旧路径回归（enabled=false 行为不变）、旧 45 测试通过 |
| WP4 | 塔防子系统 | 3.5h | WP3 | towers.ts、lane 移动、建塔点、6 塔种、升级/出售/索敌、点击建造、波次预告/提前开波、siege（塔 HP/首领攻城/sapper/重建/双王终局）、defense & siege 模板 | `towers.test.mjs`：路径走完用时≈总长/速度 ±2%、拐角不超调；12 点覆盖率性质；升级/出售/索敌 first；金币不足/非法放置 4 原因；sapper/攻城/重建；两模板构建校验 0 错 + 示例可自动通关（调试脚本） |
| WP5 | 搜打撤子系统 | 3h | WP3 | extraction.ts、搜刮点/读条、背包/安全箱、撤离点、阵亡/保险、营地、悬赏、犬王、`'camp'` 状态 UI、结算三栏、新怪行为、bounty 模板 | `extraction.test.mjs`：读条档位/回退 50%、背包 8+2、撤离 6 秒与回退、阵亡 70%/20%、保险、营地 4 项、3 次撤离通关、旧 bounty 模式回归 |
| WP6 | 赌坊子系统 | 2.5h | WP3 | gamble.ts、21 点全分支、老虎机符号/权重/倍率、破保、教学局、账桌 UI（`'gamble'`）、symbol 特效落地、chipImp/cardShark/dealerking、gamble 模板 | `gamble.test.mjs`：21 点所有分支与赔付、翻倍、收手表、权重抽样分布（固定种子）、三连/两连/骷髅、倍率夹取、破保、10 波模拟、示例自动通关 |
| WP7 | 牌组子系统 | 4h | WP3 | deck.ts 全状态机、意图系统、状态/关键词、24 卡效果、奖励/保底、营地、精英/首领/进阶、遗物、牌组 UI（`'deck'` 与 `'reward'`/`'camp'` 阶段面板）、3 新怪意图渲染、deck 模板 | `deck.test.mjs`：回合流程、抽/弃/消耗/洗牌、每张卡效果（含升级）、意图执行、格挡清零/保留、三选一权重与保底、营地、3 首领阶段 2、A1–A20 逐条、12 层自动通关模拟 |
| WP8 | 模板专有机制 | 4h | WP3（部分依赖 WP4–7 的钩子） | killRush、twinBoss、curseTrial、eliteCarnival、gateDraft、challengeScore、endlessCycle、survivalTimeline、escortPush、captureScore、bossRush 祝福；相应 UI/HUD；对应 11 个模板 | `engine-mechanics.test.mjs` 扩展：每个机制的断言组（见各卡“断言”），并用固定种子模拟验证不出现 NaN/死锁 |
| WP9 | 模板与示例全量 | 2.5h | WP4–WP8 | templates.ts 17 模板 + blank 重写（元数据/剧情/首分钟脚本/专属恩赐/规则组/专属内容）、examples.ts 17 示例、标题与描述、`GAMEPLAY_MODES` 文案 | `templates.test.mjs`：17 模板每个 `build()` 校验 0 错误、`meta.templateId` 正确、专属怪/王/恩赐/组 enabled 正确、示例构建一致、blank 默认全 false；旧 5 示例 id 存在且可构建 |
| WP10 | 编辑器/工坊/导出/文案 | 2h | WP9 | 规则分区元数据渲染 18 组、deck 内容分区、恩赐 rule 显示、摘要/体检/一键修复、html-export 文案、studio 模板卡片（签名/特征/示例一键试玩）、首分钟提示/败因/重试 UI、README 两份 | 编辑器类型检查通过；`export-smoke` 通过；工坊人工冒烟（preview）：切换模板看到签名、可一键试玩示例 |
| WP11 | 全量验证与打磨 | 2.5h | 全部 | 全量 `npx tsc --noEmit`、`npm test`、`npm run build`、`node scripts/check-css.mjs`；用调试 API/预览对 4 个新模式做实际运行验证（塔防建塔、搜打撤一局、赌坊一局、牌组一试炼）；检查包体大小；更新文档；清理临时文件（含 `topics/03-extraction-shooter.raw.json`）；输出验收报告 | 第八节验收清单全部通过；未通过的明确列出原因 |

**总计约 31h**（含开发验证）；实现阶段最短 24h，预计需要 `extend` 约 6–8h（用户已授权），或按第八节降级边界裁剪（见第九节）。

---

## 七、测试计划要点（新增测试文件至少覆盖）

1. `rules-fields.test.mjs`：见 WP1 DoD；另加 `RULE_FIELD_META` 与 `DEFAULT_RULE_GROUPS` 键集合一致（除只读/隐藏白名单）。
2. `templates.test.mjs`：17+1 模板与 17 示例；每个模板断言专属怪/王存在、专属恩赐数量 4–6 且 `exclusive`、`features` 与 `enabled` 组一致、`signature` 非空、`example` 指向存在的示例；名称/模式映射表与本文第二节一致。
3. `towers.test.mjs`：路径/建塔点/塔数值/升级/出售/索敌/放置校验/攻城/重建/障碍避让/`direct` 回归。
4. `extraction.test.mjs`：读条/背包/撤离/阵亡/保险/营地/悬赏/犬王/旧 bounty 回归。
5. `gamble.test.mjs`：21 点/老虎机/倍率/破保/模板。
6. `deck.test.mjs`：回合/卡牌/意图/奖励/营地/首领/进阶/模板。
7. `engine-mechanics.test.mjs`：pacing/lootRules/killRush/twinBoss/curseTrial/eliteCarnival/gateDraft/challengeScore/endlessCycle/survivalTimeline/escortPush/captureScore/bossRush/阶段 2/共鸣。
8. `input-feedback.test.mjs`：hitstop/trauma/飘字/闪光/辅助瞄准/摇杆死区与缩放/手柄灵敏度与死区/触控识别/点击建造两步确认。
9. 旧测试：`features.test.mjs`、`rules.test.mjs`、`content.test.mjs`、`export-smoke.test.mjs` 必须全部通过；如旧断言与新设计冲突（例如模板名称、bounty 模式行为、survival 模板数值），仅最小修改并保留等价的新断言；旧模式（新组关闭）路径必须仍有测试覆盖。

---

## 八、验收清单（WP11 逐项打勾）

### 8.1 工程
- [x] `npx tsc --noEmit` 0 错误
- [x] `npm test` 全部通过（原 45 + 新增，共 226 项）
- [x] `npm run build` 成功，记录产物体积（dist 3.2 MB / 19 文件：index 1111.28 kB / gzip 357.65 kB，standalone 引擎 1465.97 kB / gzip 427.07 kB）
- [x] `node scripts/check-css.mjs` 通过
- [x] 无临时文件遗留；`git status` 只包含预期改动；未自动提交
- [x] 新增/修改方法均有中文注释；设置项与说明为中文

### 8.2 模板差异化（逐个）
- [x] 17 个模板每个：专属动词在 `getState()` 可观测、专属规则组 `enabled=true` 且生效、至少 1 种专属怪或首领、4–6 枚专属恩赐进入三选一池、17 示例各不相同且一键可玩、首分钟脚本触发（`templates.test.mjs`、`coach.test.mjs`、`engine-mechanics.test.mjs`、`export-smoke.test.mjs` 覆盖）
- [x] `blank` 仍可从零创建且新组全 false；旧 v5 配置迁移后行为不变
- [x] 用户点名四项重点：塔防路径+建塔（defense/siege）、搜打撤（bounty）、赌坊（gamble 21 点+老虎机+倍率）、牌组（deck 回合/意图/格挡/三选一/营地/3 首领/进阶）

### 8.3 体验与可读性
- [x] 每模板结算/失败页 5 秒可读（败因、关键数字、一键重试）
- [x] 触控（auto 检测）与手柄：新 UI（建塔菜单、赌桌、牌组手牌、搜刮读条）可操作且按钮不重叠、不超出画布（建塔菜单与搜刮/安全箱按钮有布局测试与移动端实测；塔防/搜打撤/赌桌/牌组手柄实测）
- [x] `reducedMotion` 下 hitstop/屏震关闭或衰减、闪光受限
- [x] 首次进入任一示例 60 秒内出现首个奖励/反馈；2–3 分钟内出现首个“专属动词”体验
- [x] 文案检查：无来源参照（不出现“杀戮尖塔/塔科夫/暗黑”等字样）、无错别字、角色叙事统一中文

### 8.4 文档
- [x] `README.md` 与 `apps/pixi-arpg/README.md` 更新：17 模板表、规则组、测试命令、示例
- [x] `docs/research/99-design-mapping.md` 末尾进度表全部勾选并记录偏差（验收报告见 `100-acceptance-report.md`）

---

## 九、风险与降级边界（若实现时间不足）

1. **必须保住的 P0（用户点名 + 差异化核心）**：WP1–WP3 底座、WP4 塔防、WP5 搜打撤、WP6 赌坊、WP7 牌组、WP8 中的 killRush/twinBoss/curseTrial/eliteCarnival/gateDraft/survivalTimeline/escortPush/captureScore/challengeScore/endlessCycle/bossRush、WP9 全部模板与 17 示例、WP11 验证。
2. **可降级为最小可用（仍满足“专属动词 + 示例”但简化表现）**：
   - 塔种降到 `TOWER_KINDS` 前 5 种（雷电塔二期）；或 siege 暂用 4 塔 + 塔受击。
   - 搜打撤：营地简化为撤离后自动结算面板（保留 4 项金币出口的可点按钮）；犬王游荡 Boss 可延后到 WP8 末尾。
   - 牌组：进阶表保留 11 档；`potionEnabled/combatTimerEnabled` 已为 false；营地升级若时间不足先做“数值 +40%”不处理费用 −1 的卡。
   - 无尽：`endgameEnabled` 终末回廊双王效果可先只做“敌人带 1 词缀”。
   - 操作手感：`hitStopScale` 与按钮大小预设属可选。
3. **不允许降级的底线**：旧测试不回归；旧 v5 配置可用；每个模板必须有专属规则组与示例；不得用同一个机制冒充多个模板。
4. **时间管理**：每 WP 开始 `touch implementation`；每 2–3 小时检查剩余时间，若按当前速度不能在截止前完成 P0，立即启用 `extend`（用户已授权“如果开发时间不足，允许延长时间”）并在下一小时进度反馈中说明。

---

## 十、看门狗与阶段衔接

- 当前阶段：implementation（功能制作阶段）。调研阶段于 2026-12-28 08:51 由看门狗 `start-phase implementation` 正式切换（调研实际用时约 65.5h，超过最短 24h；截止 2026-12-27 03:30 后因会话中断空转约 29h）。功能制作阶段开始 2026-12-28 08:51:58 +08，最短 24h，截止 2026-12-29 08:51:58 +08。
- 补充轮 25 已完成（R81–R89 已回写本文 3.2/3.2b/4.1/T1/T2）；补充轮 26–28（牌组数值校准、搜打撤与赌坊期望值仿真、界面与文案细化）顺延到实现阶段，分别并入 WP7、WP5/WP6、WP9/WP10 作为校准文档产出，不再单独阻塞。其中**补充轮 27 已完成（2026-12-28，随 WP6 产出 `topics/27-extraction-gamble-ev.md`，结论 C1–C8 见 WP6 行偏差⑬）**，**补充轮 26 已完成（2026-12-28，随 WP7 产出 `topics/26-deck-numbers.md`，结论 D1–D6 见 WP7 行偏差⑬）**；补充轮 28（界面与文案细化 → `topics/28-ui-copy-spec.md`）随后并入 WP9/WP10，已于 2026-12-28 21:55 按实现回写完成（4 新模式 HUD 与面板线框、17 模板 68 条首分钟引导文案、全部败因文案、17 张示例卡片核对），`00-plan.md` 清单已全部勾选。
- WP0 基线（2026-12-28 08:53）：`npx tsc --noEmit` 0 错误；`npm test` 45/45 通过；`npm run build` 成功（index 709.54 kB / gzip 226.49 kB，standalone-engine 1011.72 kB / gzip 297.34 kB）；`node scripts/check-css.mjs` 通过；`git status`：4 个已修改文件（`src/game/boot.ts`、`src/game/game.ts`、`src/game/prefs.ts`、`tests/features.test.mjs`，前序触控修复改动，不动）+ 未跟踪 `docs/`、`scripts/task-watchdog.mjs`。
- WP11 后补充验证（2026-12-28 20:50，静音预览）：17 个内置示例同源 iframe 全量启动冒烟通过（17/17 调试 API 就绪并开局、17/17 首分钟引导在开局或完成教学手后 6 秒内触发、0 运行时错误、0 控制台错误；专属字段 `cycle` / 建塔点与轨道 / 搜打撤 / 灵火 / 据点 / 挑战词缀 / 双王伙伴 / 诅咒 / 牌组 / 赌桌均可观测），结果见 `100-acceptance-report.md` 第六节。
- WP11 后补充验证（2026-12-28 22:52，静音预览）：17 个内置示例自动通关冒烟通过（无敌 + 步进循环处理升级 / 选门 / 祭坛 / 营地 / 赌桌并清怪，搜打撤传送到撤离点，护送推进至终点，据点直接占满，牌组 `deckAutoResolve()` 重开 3 局）：15 个动作与专项示例到达 `victory`，`endless` 按设计停于 `cycle=2`，`deck` 出现 1 胜 2 负且败因页正确，全程 0 运行时错误；另以 Node 对 A0 牌组做 300 种子贪心 AI 仿真，默认休息阈值通关 163/300（54.3%），`restBelowPct` 取 0.6 / 0.5 / 0.4 时递减为 123 / 105 / 84，确认默认 0.8 最优、示例随机种子可通关。结果见 `100-acceptance-report.md` 第七节。
- 审计修复与回归（2026-12-29 00:30，静音预览 + 单元测试）：对抗性静态审计 7 维度 29 条缺陷（34 条核实结论）全部 CONFIRMED 并修复——塔防 5（爆破工 96px 爆炸范围统一、路径怪 `laneSlowPct` 默认减速、重建/核心承伤/破甲弹恩赐生效、出售撤销保留血量比例、`KeyN` 提前开波与 `tower.earlyCallBonus` 结算）、搜刮撤离 3（营地购买 `choiceIndex` 复位、安全箱扩容提示含恩赐、搜刮点靠近高亮逐帧刷新）、赌坊 3（老虎机滚动队列、波间赌桌后补开祭坛、赌桌打开期间老虎机结算重绘）、牌组 5（战斗生命显示 `battle.playerHp`、卡牌归一化按 `cardId`、荆棘反伤击杀首领停止后续行动且不跳阶段 2 首意图、编辑器移除未读取的 `wound` 字段）、规则机制 5+补全（78 个 `RULE_BOON_KEYS` 全部接线、诅咒 `xpPct`/`eliteDropPct` 与经验倍率、壁垒减伤去重、`survivalBuffT` 单次递减、`bossTransitionT` 转场计时推进，另补全挑战生存分/双王承伤/弹幕承伤/低血移速/据点与护送增伤/选门金币倍率/清波回血/补给与护盾治疗等接线）、编辑器与导出 5（`rareList` 非法列表回退、`normalizeRuleListValue` 保留小数不取整、引导与导出按规则组启用状态回退、据点描述修正）、输入生命周期 3（营地索引复位与搜刮撤离同项、放逐保留最后一扇门、自定义键位优先并保留模式热键）；`refreshStats` 调整为先 `syncRuleBonus` 再计算属性；`npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 232/232 通过（+6 组回归用例）、`node scripts/check-css.mjs` 通过、`npm run build` 成功；静音预览实测标准/攻城 `KeyN` 提前开波金币 +6 / +3、赌坊第 4 波赌桌关闭后补开祭坛并可选、老虎机连续触发排队不丢结果、牌组战斗面板生命 72/100 与 `battle.playerHp` 一致；结果见 `100-acceptance-report.md` 第八节。
- 第二轮审计修复与回归（2026-12-29 01:40，静音预览 + 单元测试）：第二轮对抗性静态审计（14 个代理、7 维度）共 32 条发现、去重后 31 条全部 CONFIRMED 并修复——模式核心 5（8 种新怪非塔防 AI 分支、`shieldPct` 开局护盾与咒痕易伤、`targetFlame` 灯焰只打灵火、挑战 D 级不再被 `||` 兜底改写、牌组战斗击杀写入图鉴与成就、据点进度环按 `captureSeconds` 归一、`BossDef.phases` 的 `speedMul`/`hasteMul`/`extraMoves` 接入四位首领与塔防首领）、内容与配置 5（standard 模板预设基准走 `template.build`、起始牌组张数范围 1–1200、塔防升级列表允许空列表并按 `maxLevel−1` 修复、`startingDeck.cardId` 同规则清洗、未上榜名次返回 0）、界面与输入 5（手柄确认只对应 A 键、操控面板/改键捕获时屏蔽手柄动作、搜打撤暂停面板改突袭进度口径、操控面板新增 13 项控件、牌组奖励跳过焦点高亮）、工坊编辑器 5（切换牌组/赌坊玩法同步启用规则组、一键修复计数与按钮显示条件、同步起始张数范围 1–1200、恩赐说明汇总 `extraEffects`、空 `project` 置 `null`）、HTML 导出 5（`titleFirstGlyph` 按完整字符取首字、守护核心说明校验路径门槛、清波金币与喘息波公式对齐、`eliteSurgeDropSupply` 精英潮击杀必掉补给、攻城说明按 `bossAttacksTower` 生成）、Electron 桌面端 5（`PROJECT_TOMBSTONES_KEY` 删除记录与合并迁移不复活已删作品、`migrate.cjs` 按作品较新一侧合并草稿/发布/历史与索引、设置页「立即备份」走 `runAutoBackup(true)`、迁移备份裁剪到 5 份、导航守卫幂等）、跨模式生命周期 1（赌桌玩家阶段手柄暂停改为收手结算，另一条与挑战 D 级重复）；另补塔防建造菜单避让选中塔位（`towerMenuLayout` 第 6 参 `avoid`，底部面板遮挡低处建塔点时翻转到上方）；`npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 241/241 通过（+8 组回归用例，均在 `features.test.mjs`）、`node scripts/check-css.mjs` 通过、`npm run build` 成功；静音预览实测千军割草 runner/shieldbearer/swarmling 追击出手与 36 护盾、诅咒试炼 hexpriest 咒痕 0→1→2→3、护送熄灯者只打灵火（灵火 1000→976、主角 240 不变）且贴近后跃逃（x=403→502→533）、据点持旗手进圈压制进度 0.2→0、牌组第 1 层战斗胜利后 `enemyKills.spireCultist=2`、操控面板 33 行含 13 项新控件、0 控制台错误；结果见 `100-acceptance-report.md` 第九节。
- 第三轮审计修复与回归（2026-12-29 03:05，静音预览 + 单元测试）：第三轮对抗性静态审计（11 维度）85 条发现（83 条 CONFIRMED + 2 条复核属实的 UNVERIFIED）全部修复——偏好与操控 8（`hitStopScale` 命中停顿缩放、瞄准输入模态与手柄摩擦锥/锥内偏折、浮动与固定摇杆激活区一致性、Enter/NumpadEnter 保留键、手柄确认键 A 冲突、双王伙伴飘字独立目标编号）、存储备份 8（D 级挑战通关记录与结算、每日词缀统一 `rollDailyModifierIds` 与跨零点标题刷新、缺 `base` 备份不清空本体、时钟回拨备份轮换保留新文件、删除记录阻止自动保存/发布、`appStorage` 内存兜底可读可枚举、合并迁移改用 `restoredAt` 恢复标记判定已恢复/已删除作品）、工坊 7（空白骨架补启 deck/gamble 规则组、创建/导入/复制检查写入结果、复制标题按码点截断、千军割草/命运赌坊/标准模板文案与筛选焦点）、编辑器 8（恢复基线补启规则组、`applyDraft` 写入成功后替换配置、占点时限上限 600、恩赐组合 40 项上限、试玩写预览负载、`modeRuleTip` 与 `refreshStats` 补全分支、清波金币公式）、内容成长 8（共鸣恩赐受 `resonanceEnabled` 控制、铁匠重铸 `reforgeSelected` 与定向掉落 `lootFarmPreferredSet` 运行时接线、`lootLuck` 叠加全部掉落、诅咒试炼攻速/压暗/回复减免全部生效、七种首领词缀、综合/纯时间评分模式、连战祝福阶段 2 转场与击杀回血、无尽宝箱开关与导出公式）、规则纯逻辑 8（权重自动修复摊平舍入差、塔防升级列表按取整等级、精英潮补给冲突双向搜索、`overtimeTriggerGap` 分差判负、`barrageHitIFrames` 受击无敌帧、喘息波 +1 校验、零权无伤项不参与 S 档、`supplyChoiceCount` 上限 3）、运行时界面 9（D 级展示、连击倍率参与伤害与里程碑金币、综合评分 HUD/暂停/标题卡与分项 PB、诅咒描述统一、塔防建造标题页、攻城引导开关）、导出引导 8（防御引导判断 `path`、攻城双王接力文案与预留标注、连战/无尽/据点/生存导出说明按实际实现与子开关生成、预览负载绑定 `projectId` 与 10 分钟 TTL）、Electron 外壳 6（子窗口导航守卫、`restoredAt` 恢复判定、备份轮换、异步打开目录错误反馈与 `customDirUnavailable` 提示、原生窗口标题防覆盖）、第二轮复核 7（调试 `autoResolveDeck` 逐场记录击杀、非波次玩法阶段切换清零咒痕）、跨模块 8（暂停返回工坊前保存元数据、`beforeunload`/撤销按保存结果清理恢复快照、`?example=` 加载失败提示页、重载链接保留查询参数、伤害飘字聚合表清理）；`npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 260/260 通过（新增 `tests/audit-round3.test.mjs` 19 项）、`node scripts/check-css.mjs` 通过、`npm run build` 成功；静音预览复核 `?studio=1`（35 卡片、设置弹窗、0 控制台错误）与 `?example=challenge&debug=1`（标题页、Enter 开局进入 playing、`wp8` 字段完整、0 控制台错误）；结果见 `100-acceptance-report.md` 第十节。
- 第四轮审计修复与回归（2026-12-29 04:05，单元测试 + Electron 导出冒烟）：针对第三轮新增代码路径运行 7 查找 + 8 核验的对抗性审计工作流，46 条发现（含重复）全部 CONFIRMED、0 条驳回并全部修复——战斗与规则接线 17（血包原始回复量、狂怒词缀 `bossAttackSource` 覆盖弹幕/陷阱、双王待机词缀、首领词缀等级 7、非狂欢精英周期词缀、双王 `uid`、连战阶段 2 门控与阈值、连战回血 HUD/播报、无尽宝箱后补祭坛、生存同帧事件队列、弹幕预警夹取、保底恩赐预留、护送检查点、全零权重均分、每日词缀池 8 条、掉落生成统一波次/保底/定向、`bossMinRarity`）、界面与文案 17（综合评分 HUD 不预估评级、失败结算展示四项分项与封顶、摘要行限宽换行、背包操作按钮移至顶栏与详情全宽、定向套装 `KeyT` 循环、塔防标题卡按攻城与 `rebuildCostPct`、挑战/精英之王/生存引导按开关与选项数、编辑器与导出文案条件化）、存储与编辑器 13（`restoreProjectBackup` 事务回滚与 `applyBackup.failed`、恢复同步 `publishedAt`、自动备份未来时间戳、编辑器恢复快照与各写回入口检查失败）、Electron 1（`reset-dir` 解析目录失败恢复原配置）；`npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 274/274 通过（新增 `tests/audit-round4.test.mjs` 14 项）、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1155.77 kB / gzip 371.68 kB，standalone 1510.42 kB / gzip 439.85 kB）；结果见 `100-acceptance-report.md` 第十一节。
- 第五轮审计修复与回归（2026-12-29 04:45，单元测试 + 静音预览）：针对第四轮新改代码运行 7 查找 + 5 核验的对抗性审计工作流，67 条发现（含重复）全部 CONFIRMED、0 条驳回并全部修复——战斗与规则（双王出招上下文前置与待机伙伴倍率、阶段转场保护与单帧单阶、精英狂欢子开关门控首领词缀与阶段冰环、冰环冷却周期修正、镜影分身归属上下文并移出 `updateBoss`、悬赏掉落统一 `lootGenOptions`、营地治疗与全部回复飘字/播报使用 `healPlayerHp` 实际回复量、调试跳波清理双王令牌/遭遇转移态、攻城 `dualBossFinaleEnabled`/`previewEnabled`/`waves` 接入运行期、祝福弹窗候选数动态、命运之门全史诗恩赐保底、弹幕倒计时结转与触发帧余量修正、每日词缀早期锚点、护送取整校验、恩赐塔防/冰霜判定对齐引擎）、界面与文案（`wavePreview` 渲染、搜打撤结算列居中、暂停与标题卡挑战说明防截断、综合评分 HUD 前置连击/承伤、连战回血与祝福口径统一、编辑器/导出/教练按开关与配置动态生成）、存储与桌面端（`removeItem`/恢复快照/历史/清空正式配置返回布尔值、`restoreProjectBackup` 清理失败回滚、示例配置事务恢复与 `baseFailed`、索引时间戳校验、`publishProject` 索引失败回滚、未变草稿不推进 `updatedAt`、恢复发布时间补齐与未来时间收敛、`lastAutoBackupAt` 未来时间归零、Electron `reset-dir` 识别环境变量覆盖、编辑器恢复快照失败提示不再误报）；`npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 291/291 通过（新增 `tests/audit-round5.test.mjs` 17 项）、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1161.00 kB / gzip 373.29 kB，standalone 1516.18 kB / gzip 441.38 kB）；结果见 `100-acceptance-report.md` 第十二节。
- 第六轮审计修复与回归（2026-12-29 05:30，静音预览 + 单元测试）：针对第五轮新改代码运行 7 查找 + 5 核验的对抗性审计工作流，50 条发现（含重复）全部 CONFIRMED、0 条驳回并全部修复——战斗与规则（待机伙伴干扰弹倍率去掉平方、攻城终局双王接入 `isTwinBossActive` 并沿路径推进与迅捷步长统一、塔防首领阶段动作推进复位、调试跳波清理 -900 陷阱与转场计时、下一波预告优先级与 `siege.waves` 上限、`completeWave` 预告播报同口径、弹幕预警钳制与交叉自动修复、恩赐旧炮塔仅限防御模式、每日词缀反向推导消除锚点接缝、单门首领后史诗保护、双王遭遇上限钳到 6、连杀档位自动修复）、界面与文案（HUD 有目标标题时仍渲染 `wavePreview`、暂停提示前置与标题卡短标签限位、无尽 HUD 标题缩短、双王狂暴继承 HUD 标识、综合评分副标题压缩、连杀/牌组/精英狂欢/命运之门/连战教练按开关与上限生成、编辑器轮换词缀池/摘要/模式提示/导出信息条与工坊塔防指标对齐运行期、导出说明按诅咒概率/类别上限/国王波次/软上限/预告上限/牌组与双王遭遇数动态生成、终局双王文案统一同场、精英之王行为文案中性化）、存储与桌面端（`appStorage.getPersistedItem` 持久化基线、发布写失败与索引失败同时回滚发布键与内存兜底索引、示例配置与项目备份回滚基线取持久化值、保存草稿失败重试保留真实历史与更新时间、`forceHistory` 绕过冷却兑现历史恢复承诺、恢复快照清理失败提示、Electron `switch-dir` 识别 `PIXI_ARPG_DATA_DIR`）；`npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 303/303 通过（新增 `tests/audit-round6.test.mjs` 12 项）、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1165.00 kB / gzip 374.38 kB，standalone 1521.21 kB / gzip 442.46 kB）；静音预览 `?example=siege&debug=1` 实测终局双王同场、阶段动作复位与路径推进、休整期 HUD 下一波预告均正常；结果见 `100-acceptance-report.md` 第十三节。
- 第七轮审计修复与回归（2026-12-29 06:37，静音预览 + 单元测试）：针对第六轮新改代码运行 7 查找 + 5 核验的对抗性审计工作流，58 条候选 57 条 CONFIRMED、1 条驳回并全部修复——战斗与规则（防御塔候选含伙伴按 `uid` 索敌与结算、重炮溅射/雷霆连锁遍历 `activeBosses`、弓自动瞄准与箭矢按最近首领择一、伙伴 `laneLateral=46` 路径错位与位置同步、`updateLaneBoss` 六位旧首领阶段 2/3、塔防双王跳过令牌 tick/播报/分离拉扯/继承移动、幸存者简版晋升不回血不狂暴、攻城双王限末波、多余首领条目排队、下一波预告多首领名与字段顺序、连杀播报零值守卫、HUD 紧凑目标与伙伴血量/提示优先级/门数动态/权重去后缀、`hasBossEncounter` 补规则组首领）、校验与文案（精英波与连杀档位按 `Math.round/ceil` 口径比较修复、双王遭遇告警双向按实际行为、弹幕预警提醒不再自动修复、新增 `eliteAffixEffectiveMax` 统一教练/摘要/导出有效上限与零上限/第 1 波区间处理、教练仅在 standard 播特色引导与提前开波口径、导出搜打撤 `%`、连杀/精英猎手/软上限/门扉保底/退化牌组与塔防节奏及攻城上限口径）、界面与存储（编辑器五类整份替换强制记录历史并透传历史/快照失败提示、`normal` 选项标签、牌组/赌坊摘要与工坊指标检查规则组启用、防御玩法说明与核心修复开关按运行期生成、历史冷却忽略未来时间戳、`saveDraftConfigDetailed`/`saveProjectDraftDetailed` 返回 `historyRecorded`、历史恢复/更新失败提示），并修正 `audit-round6`/`audit-round5` 测试内存兜底清理与精确断言；`npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 310/310 通过（新增 `tests/audit-round7.test.mjs` 7 项）、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1169.34 kB / gzip 375.87 kB，standalone 1526.65 kB / gzip 443.88 kB）；静音预览 `?example=siege&debug=1` 实测终局双王可分别被防御塔索敌并结算（`mostHp` 伙伴 11088→11054、`first` 主王 3960→3824）、令牌计时不变、主王倒下后伙伴简版晋升不回血不狂暴且位置沿路径推进；结果见 `100-acceptance-report.md` 第十四节。
- 第八轮审计修复与回归（2026-12-29 07:38，静音预览 + 单元测试）：针对第七轮新改代码运行 5 查找 + 5 核验的对抗性审计工作流，49 条候选发现 47 条 CONFIRMED、2 条驳回并全部修复——战斗与规则（塔防休整期预告改为仅在真正选中防御塔/建塔点时让位给操作提示，修复 `towerSelectionHint()` 恒非空吞掉预告的高危回归；三类塔防提示压缩到 330px 内并支持塔血百分比；双王同场按出场时间配对首领、首次生成时立即从 `spawnQueue` 移除第二条首领条目且保持 `waveTotal` 不变；落雷首领循环同步收紧 `best` 选最近首领；塔防双王与普通双王陨落播报不再被通用/连战播报覆盖；塔防首领阶段转场保护与单帧单阶；塔防节奏清波回血只叠加核心回复不再回复主角；疾风连杀零值文案中性；HUD 默认分支关键数值与机制前置、主题事件后置，紧凑目标按 `inheritMove` 取「狂暴继承/狂暴」并省略事件，攻城紧凑目标压缩到 200px 内，首领面板只要存在 `objectiveCompact` 即渲染；双王遭遇数交叉校验限定 `bossrush` 并按首领波次与 6 组上限钳制；精英波运行期对小数条目取整；精英狂欢类别和校验复用 `eliteAffixEffectiveMax`；`hasBossEncounter` 的波次条目限定波次驱动玩法、守护核心改为按波次首领判断、据点按取整据点数量、搜打撤猎场主需 `houndmasterAt<1`）、文案与编辑器（教练塔防提前开波回退节奏规则/攻城或节奏预告开关/清波核心回复、连杀余烬风暴按概率与伤害双零值守卫、精英狂欢 `minWaveFor3` 与 `slayerHealPct` 条件、总波数不足 `minWaveFor3` 时上限按 2 封顶、旧版赌坊/牌组回退通用波次引导；导出塔名统一毒雾塔/雷电塔、攻城终局双王简版不回血不继承说明、连杀零值中性、塔防核心回复、精英零上限限定常规词缀；命运之门模式描述按 `gateCurseEnabled` 动态生成；编辑器规则说明节点在 `touch()` 原地刷新，恢复历史前先预记录当前草稿、写入失败则中止，历史更新失败回滚内存兜底，崩溃恢复/试玩/发布/应用透传 `historyRecorded`/`recordUpdated`，旧炮塔核心每秒回复说明与塔防摘要节奏预告上限补齐）、存储与测试（历史冷却只参考已到期条目防止未来时间戳永久绕过；重复条目仅在持久化历史确实包含时忽略写回失败；`DraftSaveOutcome` 增加 `recordUpdated` 透传作品索引更新时间戳失败；新增 `recordDraftSnapshotToHistory` 与 `rollbackHistoryMemory`；同步更新 `audit-round6`/`audit-round7` 旧断言），`npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 316/316 通过（新增 `tests/audit-round8.test.mjs` 6 项）、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1171.80 kB / gzip 376.85 kB，standalone 1529.07 kB / gzip 444.75 kB，editor 134.70 kB，templates 69.24 kB）；静音预览 `?example=siege&debug=1` 实测休整期未选中时 HUD 显示「下一波预告 · 第 2 波 · 敌人 ×18」，选中建塔点后显示完整建塔提示并隐藏预告，建成箭塔后完整显示含塔血/索敌/升级/出售的紧凑塔提示，第 12 波双王首领面板紧凑目标完整显示，击杀场上全部普通怪后残余仅为双王 2 个单位；结果见 `100-acceptance-report.md` 第十五节。
- 第九轮审计修复与回归（2026-12-29 08:30，静音预览 + 单元测试）：针对第八轮新改代码运行 4 查找 + 2 核验的对抗性审计工作流（25 条候选发现逐项核对修复，核验 12 条 CONFIRMED、13 条修复落地后驳回）——战斗与规则（双王非连战只在首位原始首领出场时触发并按类型+出场时间精确移除第二位原始条目，配对使用实际触发首领 `pairOverride`；追加精英之王早于原始双王时先入 `bossQueue` 排队，避免覆盖主王精灵残留；攻城塔提示在索敌标签为「当前生命最高」时省略塔血段，保证 330px 内保留 `U`/`X` 操作键；新增 `pendingBlessingQueue` 同帧双杀连战祝福依次弹出并在重置时清空；`applyPlayerAreaDamage` 支持 `excludeBoss`，天罚落雷主目标为首领时仍对另一位首领结算溅射；双王狂暴攻速 `enrageHaste` 在 `updateBosses` 每帧持续叠加缩减冷却，倒下瞬间仅 `haste>0` 才压缩冷却且不再抬高下限，狂暴播报按非零效果拼装并支持「无额外强化」，连战目标标题/副标题/紧凑目标统一按 `inheritMove` 显示「狂暴继承/狂暴」；赌坊紧凑目标在双王狂暴时显示「狂暴继承/狂暴」）、文案与编辑器（教练百分比改一位小数并覆盖旧防御 `coreRegen` 回血、标准提前开波零奖励不承诺、连战总回血零值不承诺、双王狂暴按非零项拼装、精英狂欢零上限保留精英猎手回馈与「常规精英」措辞；导出精英早波标题改用 `runMax`、塔防预告/提前开波统一由防御塔分支输出、清波核心回复按塔防+节奏合并总量、双王/连战零回血不写 0%；编辑器塔种说明按 `enabledKinds` 动态生成、旧防御 `coreRegen` 保留一位小数、`persistDraftWithRecovery`/`applyDraft`/`playDraft` 合并并存失败提示并检查恢复快照写入结果，`flushSave` 返回保存结果并合并自动保存与发布/试玩本次保存的历史/索引失败提示，新增 `changed` 与 `pendingHistoryWarn`/`pendingIndexWarn` 避免二次同文保存吞掉失败；命运之门 `curseGateOn` 纳入草案概率；规则表 G12 与 UI 文案规范同步）、存储与 schema（牌组未知敌人/首领与未知恩赐改用中性兜底不再按下标继承默认项；`pushHistory` 新条目 `at` 取 `max(now, newestAt+1)` 防止同毫秒串改与未来条目挤掉新快照；`elitecarnival-category-sum` 纳入早波封顶提示），`npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 322/322 通过（新增 `tests/audit-round9.test.mjs` 6 项）、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1174.71 kB / gzip 377.72 kB，standalone 1533.06 kB / gzip 445.61 kB，editor 136.84 kB，templates 69.24 kB）；静音预览 `?example=siege&debug=1` 复核双王生成与残余计数，结果见 `100-acceptance-report.md` 第十六节。
- 每 WP 结束 `node scripts/task-watchdog.mjs touch implementation "完成 WPn：…"`；每 1 小时输出固定格式「每小时进度反馈」。
- 收尾：全部验收通过且实现阶段 ≥24h 后 `node scripts/task-watchdog.mjs start-phase done`；不自动 commit/push（等待用户指示）。2026-12-29 08:52:17 功能制作阶段实测 24h00m19s 并完成 `start-phase done`，看门狗阶段为 `done`；收尾前最终校验 tsc 0 错、322/322 测试通过、CSS 守卫通过、构建成功。

---

## 附：进度表（实现阶段填写）

| WP | 状态 | 完成时间 | 备注/偏差 |
| --- | --- | --- | --- |
| WP0 | 完成 | 2026-12-28 08:53 | tsc 0 错 / test 45 通过 / build 成功 / CSS 通过；基线已记录于第十节 |
| WP1 | 完成 | 2026-12-28 09:10 | 新增 `rule-groups.ts`、`rule-meta.ts`（18 组 / 273 字段元数据 / 21 条跨字段校验 / 78 个规则恩赐键）、`deck-content.ts`（24 卡 / 起始 10 张 / 5 敌 / 3 王 / A1–A20 11 档）；`types.ts`/`modes.ts`（2 新模式 + 文案）/`schema.ts`（v6、`MIGRATIONS`+`runMigrations`、新 16 怪 + 7 王库、`deck` 归一化、规则类恩赐与 `exclusive/requires/extraEffects`）/`validate.ts`（`deck` 分区、`path` 字段、规则组校验与自动修复）/`presets.ts`（规则组守卫）/`prefs.ts`（11 新偏好）完成；新增 `tests/rules-fields.test.mjs` 13 项；tsc 0 错、`npm test` 58/58；偏差：R90（eliteSurgeAtPct 默认 0.4）、定长列表长度不符时归一化整体回退默认、默认牌组按 24 张补充 3 张卡池卡（火花/余烬汲取/烬灭） |
| WP2 | 完成 | 2026-12-28 09:17 | 新增 `curse.ts`（8 诅咒：6 普通 + 2 高危、试炼等级/倍率夹取/里程碑/聚合/候选抽取）、`towers.ts`（6 塔种、lane/snake 路径与长度、Lv1–3 绝对倍率属性、升级费用与出售返还）、`gamble.ts`（8 符号 4 稀有度 + 倍率增量）、`run-modifiers.ts`（6 连战祝福、6 双王场次、13 首领继承招式、8 无尽修正）、`resonance.ts`（10 共鸣恩赐，requires 前置自动激活）、`deck.ts`（牌组内容索引 + 进阶目标累加）；`affixes.ts` 扩充 3 新词缀（frostRing/mortar/regen）与分类上限抽取 `rollEliteAffixes`；新增 `tests/content-library.test.mjs` 12 项；`content.test.mjs` 词缀数 5→8；tsc 0 错、`npm test` 70/70；偏差：RuleBoonKey 实为 78 个（原写 76 为笔误，已在 3.3 节更正）、默认配置内置恩赐暂无 rule 类型（4 个 rule 效果集中在共鸣恩赐）、sapper/scavenger 基础伤害为 0（自爆/偷取型怪）、牌组稀有度编码 0/1/2（普通/稀有/史诗）、起始牌组条目为 `{cardId,count}` |
| WP3 | 完成 | 2026-12-28 09:29 | 新增 `pacing.ts`（成长/预算/喘息波/精英波/清波金币/回复/提前开波/预告文本）、`loot-rules.ts`（幸运软上限/词缀档位/词条数/复合词条/保底/首领最低稀有度/重铸/传奇保底计数）、`feedback.ts`（命中停顿档位与上限/时间缩放、trauma 震屏与确定性偏移、伤害数字过滤与 0.18s 同目标聚合、飘字上限 72、闪光闸门 0.34s/0.35/reducedMotion）、`aim.ts`（摇杆径向死区、自动瞄准评分/迟滞/切换冷却、平滑转向角速度、手柄摩擦锥、弹道偏折、触控布局 86/38/42/间距≥96/安全区）、`boss-phase.ts`（通用阶段触发与倍率连乘）；`progression.ts` 支持 requires 自动激活+extraEffects+`computeRuleBonus`，三选一池排除 exclusive/requires；`gamepad.ts` 增加内死区与灵敏度；`items.ts` 接入掉落强化（旧路径不变）；`game.ts` 接入节奏成长/喘息/精英波/清波奖励/提前开波/保底掉落/传奇保底/命中停顿/震屏/飘字/闪光闸门/触控死区与布局/自动瞄准与偏折/手柄/通用首领阶段/调试 API；新增 `engine-mechanics.test.mjs` 9 项与 `input-feedback.test.mjs` 11 项；tsc 0 错、`npm test` 90/90、build 成功；偏差：`hitStopScale` 偏好一并生效（0–1.5），自动瞄准方向加权按公式 `1−max(0,cosΔ)` 在 cosΔ≤0 后不再增大，重铸/定向掉落的 UI 留到 WP10、当前提供纯函数与对局状态字段 |
| WP4 | 完成 | 2026-12-28 09:54 | 新增 `tower-defense.ts`（折线弧长轨道 `buildTrack/trackPosition/advanceTrack/travelTime/distanceToPolyline/pathLengthWithinRange/pathCoverage`、lane/snake 各 12 个预置建塔点、`validateTowerSpots/sampleTowerSpots/generateTowerSpots`、`canPlaceTower` 4 原因、`towerBuildCost` 首座箭塔半价、`selectTowerTarget` first/strongest/nearest/mostHp（direct 退化最近核心）、`towerShotProfile`（等级绝对倍率 × 全局倍率 × 塔芯加成，毒伤随等级 10/15.5/23）、`effectiveTowerDps`、攻城纯函数 `sapperExplodeDamage/bossSiegeDamage/bossShouldSiege/towerRebuildCost`、无渲染模拟 `simulateTowerPressure(config, plan, options)`）；`game.ts` 接入塔防模式（`isTowerMode` = tower 组启用 + lane/snake；路径/建塔点底板与六塔种视图、索敌开火、点击建塔二次确认、数字键 1–6 选塔种、U 升级、X 出售（2 秒 Z 撤销）、T 切索敌、Esc 取消、触控点按建塔；塔击杀赏金直接入账；清波赏金以 `tower.clearBonus*` 为准（喘息波 ×金币倍率、clearGoldPct 恩赐，停用旧 coreRepair）；提前开波以下一波塔防清波金币为基数 ×20%；`playerDamageScale` 作用于主角攻击；`initLaneEnemy/updateLaneEnemy` 沿路径推进（减速/毒伤/飞行怪直飞核心/到核心扣血）、爆破工引信自爆、`updateLaneBoss`（46px/s 沿路、阶段切换只播报不释放玩家向招式、到核心持续轰击、攻城停步 2.2s 轰击 40 伤、被毁塔半价重建满血）；HUD 目标副标题显示当前选中操作提示与下一波预告；调试 API 新增 `towerClick/towerKey/getTowerState/damageDefenseTower` 与状态字段；新增 `tests/towers.test.mjs` 9 项；tsc 0 错、`npm test` 99/99、build 成功、CSS 通过；`?preview=1` 注入塔防/攻城配置预览实测：建塔扣费/升级/出售/撤销/切索敌/提前开波/漏怪扣核心/首领阶段/爆破工自爆/半价重建/首领停步攻城/双王接力全部通过；偏差：①第 17 轮手写建塔点与 `towers.ts` 定稿折线不一致，按定稿路径重采样（lane 12 点最弱 524.9、snake 12 点最弱 707.2，均 ≥480，总覆盖 100%，点距 ≥70、走廊净空 ≥80）；②建塔交互为画布内点击 + HUD 提示（无 DOM 塔种卡片/幽灵预览/手柄十字键，留待 WP10 增强）；③爆破工按「到塔身边缘 ≤70」（含塔身半径 26）判定，否则因塔位距中心线 ≥80 永不触发；④双王终局因单首领槽位为接力登场（ramking 倒下后 overlord 立即入场）；⑤模拟压力含 AoE/减速折算，WP4 校准：defense bossHpMult 0.8→0.7（终局 P 1.09→0.996）、siege bossHpMult 1.7→1.5（第 8 波 P 1.09→0.994），模板定稿数值在 WP9/WP11 复核 |
| WP5 | 完成 | 2026-12-28 12:09 | 新增 `extraction.ts`（纯模块：搜刮点布局/撤离点镜像随机/布局校验、稀有度权重与幸运 `extractionRarityWeights/extractionLuck/rollExtractionRarity`、读条档位 `lootChannelTier/lootChannelDuration/extractChannelDuration`、读条状态机 `startChannel/tickChannel/rollbackChannel/channelRemaining`、背包/安全箱容量与升级费用、`pushExtractionLoot/secureBestItem`、撤离/阵亡结算 `resolveExtractionSettlement`（带出估值/金币/经验、阵亡按估值从低到高流失 `round(bag×deathDropPct)`、保险返还流失中估值最高的 `round(lost×insureReturnPct)`、金币损失 `round(gold×deathGoldLossPct)`）、营地 4 项 `campOffers/campPurchase/campHealAmount`、目标最低稀有度/猎场主登场时刻/赏金公式 `extractionTargetGold/extractionHoundmasterGold`/预警判断/读条颜色/`EXTRACTION_BOONS` 5 个专属恩赐）；`game.ts` 接入搜打撤运行时（`isExtractionMode` = bounty 模式且 extraction 规则组启用，关闭时旧悬赏契约原样保留）：`startExtractionRaid`（清场、5 搜刮点首个保底普通其余按权重掷稀有度、2 撤离点镜像随机、3 悬赏目标从 `brute/assassin/shaman/archer/gunner` 抽取并带 `1.25+(突袭-1)×0.12` 血量加成）、`spawnExtractionTargets/rememberExtractionTargets`、读条（搜刮需按 F 且在 78 半径内、站定锁移动、可再按 F 取消；撤离圈 92 半径自动开始 6 秒读条、离圈取消；受击按 `channelInterruptPct/extractInterruptPct` 回退 50%）、`completeExtractionLoot/rollExtractionLootItems/storeExtractionLoot`（1–2 件、装备等级随突袭增长、先背包后安全箱、满则 50% 估值折金币）、`secureBestItem`（G 键存入估值最高物品）、`finishExtractionRaid`（成功：物品并入装备/行囊、金币、经验、成功次数 +1，满 `raidsToWin` 通关，否则按 `campEnabled` 进入营地或直接下一突袭；阵亡/超时：按阵亡结算并结束本局）、营地 `openExtractionCamp/showExtractionCampPanel/chooseCamp/leaveExtractionCamp`（4 项消费 + 出发，状态 `'camp'`，键盘/手柄/点击均可）、悬赏目标伏诛 `onExtractionTargetKilled`（必掉 `bossMinRarity` 以上装备入背包 + 金币 `24+12×(突袭-1)`）、猎场主 `spawnExtractionHoundmaster/updateHoundmaster/onExtractionHoundmasterKilled`（`raidElapsed ≥ raidSeconds×houndmasterAt` 登场；循环 召唤 2 猎犬 → 飞扑 18 伤/84 半径 → 咆哮 240 半径打断读条 → 飞扑；50% 血通用阶段切二阶段并召 2 猎犬+打断；伏诛掉落 ≥3 稀有度装备 + 金币 `80+30×(突袭-1)` + 一处未搜刮点升格传说）；新怪 AI `updateEnemy/executeEnemyAttack`：猎犬（直扑扑咬，主角读条时提速 25%）、枪手（360 射程预警线开枪、过远前压/贴近后撤）、拾荒鼠（叼走最近装备/金币掉落、叼到后逃向最近边缘，击杀掉回、逃出即丢失 `escapeScavenger`）；搜打撤下地面装备掉落不自动吸附需靠近 110 拾取（`updatePickups`）；`killBoss` 在搜打撤下不误清悬赏目标；修正旧阶段分支只对 `overlord/mirage/matriarch` 生效（此前猎场主等新首领在 50% 血会误走「主母震怒/虚空崩解」三段式分支）；HUD `buildObjective`→`buildExtractionObjective`（突袭轮次/倒计时/背包估值/阵亡损失/读条剩余/靠近提示，25% 预警转红并播报）；`endRun` 写入 `extractionDone/extractionTotal/extraction`；`ui.ts` 新增 `ExtractionSettlementView`、`ChoiceCard.actionLabel`、5 张及以上卡片紧凑排布（240 宽 / 16 间距）、结算面板三栏（带出/流失/保留）与摘要行、首项改为「成功撤离」、首领面板显示搜打撤紧凑目标（`bounty` 加入 boss 目标分支）；调试 API 新增 `getExtractionState/extractionKey/extractionStartLoot/extractionCancelChannel/extractionInterrupt/extractionSetElapsed/extractionChooseCamp/extractionCampAction/extractionSpawnHoundmaster/extractionAddItem/extractionFinish` 与 `getState().extraction`；新增 `tests/extraction.test.mjs` 12 项；tsc 0 错、`npm test` 111/111、`npm run build` 成功、`check-css` 通过；`?preview=1` 注入 bounty+extraction 配置预览实测：开局 5 点/2 撤离点/3 目标、普通箱 0.8s 读条与打断回退 50%、稀有箱 1.6s、背包 2 件后 G 存入安全箱、撤离 6s 读条与回退、撤离成功（带出估值 86 → 金币 75/经验 24）进营地 5 卡紧凑面板、保险 -40 金生效与金币不足拒绝、出发第 2 突袭、阵亡结算（背包 5+箱 1、保险 2 件返还 → 流失 2/保留 4、金币 -27/经验 48）、猎场主 126s 登场与抓取/飞扑/咆哮循环、50% 阶段「放犬」召犬并打断读条、伏诛掉落入包与搜刮点升格传说、3 次撤离通关结算三栏、超时预警与超时阵亡、关闭 extraction 时旧悬赏契约照常运行；偏差：①`contractorKeep` 语义定为开启时成功撤离后未击杀的悬赏目标（同类型按血量比例）带入下一次突袭继续追猎，全部击杀后清空；②`channelTiers` 映射为稀有度 0/1→档 0（0.8s）、2/3→档 1（1.6s）、4→档 2（2.6s）；③搜刮点第 1 个固定普通品质保底，其余按 `EXTRACTION_RARITY_TABLE` + 幸运加权；④阵亡按估值从低到高流失、保险返还流失中估值最高的 `round(lost×0.5)` 件、营地回血为最大生命 50%；⑤`EXTRACTION_BOONS` 仅作为数据导出，专属恩赐进入三选一池/模板配置的授予机制留待 WP8/WP9（`greed` 与基础恩赐 `greed` 同 id，WP9 模板需替换基础版）；⑥猎场主沿用通用阶段表，无独立新动作代码（召唤/飞扑/咆哮由 `updateHoundmaster` 驱动），二阶段加速为移速 96、召唤冷却 12s→8.4s；⑦营地界面复用 `showChoice` 5 卡紧凑排布，触控需直接点卡片（无独立营地 DOM 面板）；⑧击杀猎场主仍会清散在场增援（保留悬赏目标），首领经验可能触发升级三选一 |
| WP6 | 完成 | 2026-12-28 16:30 | 扩展 `gamble.ts`（21 点全分支：`startGambleHand/resolveGambleHand/playDealer/gambleHit/gambleStand/gambleDouble/gambleSurrender/gambleSurrenderRate`、`canHitGamble/canDoubleGamble/canSurrenderGamble`、无限牌靴 `drawGambleCard`、押注档位 `gambleBetOptions`、`pickGambleBonus/GambleContext`；破保 `nextGambleLossStreak/shouldGrantBankruptRelief/bankruptReliefGold`；老虎机 `slotWeightsForKills/rollGambleSymbol/resolveGambleSlot/spinGambleSlot/gambleSlotEvery/gambleSlotCountdown/shouldTriggerGambleSlot/shouldOpenGambleTable`（8 符号单/两连/三连效果、倍率增减、金币 = `round(基础 × 结算前倍率 × (1+slotGoldPct))`）；`GAMBLE_BOONS` 6 枚专属恩赐 `loadedDice/luckyCharm/chipMaster/multManiac/cashOut/bankruptInsurance` + `GAMBLE_EXCLUSIVE_IDS`）；`progression.ts` `drawBoons` 增加第 5 参 `allowExclusive`（专属恩赐只经 `gambleExclusiveIds()` 进入三选一）；`game.ts` 接入赌坊运行时：`isGambleMode/resetGambleState/gambleContext/openGambleTable/showGambleTable/finishGambleHand/closeGambleTable/handleGambleCommand/handleGambleKey/moveGambleBet/buildSlotSpinView/buildGambleObjective/buildGambleDebugState`，`'gamble'` 状态暂停战斗与波间计时（`frame` 只在 playing/gamble 走 `updateGambleTimers`），`beginMode` 设 `gold = GAMBLE_START_GOLD(100)` 与 `gambleMult = min(multStart, multMax)`，`teachingHandEnabled` 时开局自动开教学局（免费、stake 10、牌序 19 对 16 补 2 必胜，四种操作皆胜），`completeWave` 每 `tableInterval` 波开波间赌桌（`skip/leave` 回 playing，教学局继续 `startWave(1)`）；`registerGambleKill/triggerGambleSlot/applyGambleSlotResult`（剑两连 8 秒攻速+攻击 +10%、剑三连本波攻击 +25%、盾两连 6% 护盾、盾三连本波受伤 −25% + 12% 护盾、心两连 6%/三连 15% 回血、币两连 `20+6×波`/三连 `40+12×波`、星三连 `pendingLevelUps+1`、骰两连 `1–6×3`/三连 `1–6×10`、宝石 +0.1/+0.3、骷髅单格 −0.3/两连 −0.6/三连厄运：`curseNext` 下一次 `startWave` 转 `curseActive`（敌伤 +15%），触发时本波 `curseWave` 立即生效（金币与幸运 +50%）；`gambleAttackBuffT/gambleWaveAttackPct/gambleWaveDrPct(≤0.75)/gambleShield` 经 `applyRunModifierStats/damagePlayer/goldMult/dropRewards/spawnEnemy` 落地，护盾吸收完才扣血；`updateGambleTimers` 处理转动 1.5s（首转）/1.2s、攻速 buff 到期、加注盗窃 5 秒到期）；`ui.ts` 新增 `SlotSpinView/SlotReelView/GambleTableView/GambleCardView/GambleOptionView`、`buildSlotOverlay/updateSlotOverlay`（HUD 顶部 3 格老虎机浮层 + 进度条，不遮操作）、`buildGamble/rebuildGambleTable/showGambleTable/hideGambleTable`（墨绿毡面 + 暖金描边 + 象牙牌面 76×108，庄家/玩家标签与点数、结果横幅与明细、押注药丸/发牌/跳过、要牌/停牌/翻倍/收手（带当前赔率）、再来一手/离开赌桌按钮与键盘提示，`showEnd` 并入 `gambleSummary` 行）；新怪与首领：`chipImp`（每 2.5s 掷 1–6：1–2 爪击 6 伤击退、3–4 自加速 2 秒 ×1.5（`hasteT`）、5 偷 5 金币（携带，击杀掉回）、6 自爆 `round(6×14/6)=14` 伤半径 92 延迟 0.35s + 掉 10 金币并 `dieEnemy(noRewards)` 仍计击杀/经验）、`cardShark`（320 射程 0.45s 预警线 + 360 速飞牌 9 伤/1.5s，<180 后撤、>0.9×射程前压、其间绕行，击杀额外 +12 金币）、`dealerking`（`updateDealerKing/startDealerKingAction/finishDealerKingAction`：阶段 1 轮换 洗牌飞牌（5 张扇形 ±0.32rad 8 伤）→ 加注（偷 10% 金币，5 秒内击杀双倍取回）→ 爆牌（3 处 bomb 半径 82 延迟 1.8s 18 伤）；阶段 2 每 8 秒周期驱动加注、轮换 fan/bust）；`tests/gamble.test.mjs` 16 项（牌值与软硬 A、天和、押注档位、21 点全分支、翻倍/爆牌/平局/庄家天和/三张 21、收手三档赔率与见好就收、倍率夹取与权重档位、8000 抽样分布、8 符号单/两连/三连效果、倍率狂人/筹码大师、500 随机不变量、触发计数与桌面时机、破产保护、教学局四种操作、专属恩赐与 `drawBoons` gating、规则组开关、6000 手基础策略 EV）；文档 `docs/research/topics/27-extraction-gamble-ev.md`（21 点精确 DP + 20 万手引擎 MC 校验、结果分布、恩赐影响、老虎机解析 + 20 万转、倍率成长曲线与 4 组替代增量对照、搜打撤 2 万局/配置收益、撤离率敏感度、保险与营地价格、结论 C1–C8）；tsc 0 错、`npm test` 127/127、`npm run build` 成功、`check-css` 通过；`?preview=1` 注入 gamble 配置实测：教学局（♠10♥9=19 对 ♣10+暗牌，停牌→庄家 18 胜 +20；翻倍→补 ♠2 到 21 赢 40）、第 8 杀首转 1.5s（coin/sword/star 散牌）、清波开赌桌（押注 [12,30,60]、押 30 发牌、停牌落败 −30、再来一手、翻倍 25→50 输 50、收手 14/6 点返 24、20 点返 30、爆牌 0、17 对庄爆 40、2 连败破产保护 +30）、离开赌桌回 playing、`gambleSimulateSymbols` 全符号（剑三连本波攻 +25%、剑两连 8s、盾三连护盾 12% + 减伤 25%、心三连回血、币三连 ×2 倍率 52→104、骰、宝石三连 ×2→2.3、星三连升级三选一、骷髅三连厄运下波生效且本波金币幸运 +50%）、护盾吸收（30→18→4→0 后扣血）、chipImp 偷钱/自爆、cardShark 飞牌、dealerking 阶段 1 加注偷 10% 与 5 秒到期、阶段 2（45% 血）fan/bust 轮换 + 每 8.0s 加注（实测 1.8/9.8/17.8/25.8s）、5 秒内击杀双倍取回（328 + 36×2 = 400）、结算页 `命运赌坊 · 牌局 1 手 · 净收益 +20 · 倍率 ×1.0`；偏差：①`example-gamble` 千金一掷 模板/示例与 10 波自动通关模拟留待 WP9/WP11（`gamble.test.mjs` 未含 10 波模拟与示例自动通关）；②收手可在玩家阶段任意时刻（含要牌后）使用，三档按当前点数（≤16 / 17–20 / 21）；两张开局 21 为天和直接 3× 结算不能收手；③`pushBecomesWin` 把平局改判普通胜（2×倍率，双方天和也改判胜）；④无限牌靴无记忆；⑤破产保护需 `gold < betMin` 且连续 lose/bust ≥ `bankruptStreak` 次、每局 1 次；⑥`multSymbolPct` 只放大宝石正向增量（不放大骷髅扣减），金币按结算前倍率计算（本转宝石不改本转金币）；⑦骷髅三连厄运在下一次 `startWave` 生效，触发时所在波立即获得金币与幸运 +50%；⑧`GAMBLE_BOONS` 仅通过 `openLevelUp` 的 `allowExclusive` 进入三选一（星三连触发的升级同），默认配置/模板暂未挂载（WP9 模板需配置）；⑨chipImp 自爆经 `dieEnemy(noRewards)` 仍计击杀/经验/连杀；cardShark 额外 12 金直接入账；⑩dealerking 阶段 2 轮换只剩 fan/bust、加注交给 8 秒周期计时器（`spiralTimer`）；⑪教学局 `free` 不扣金币；⑫赌桌为 Canvas 内独立面板（非 DOM），手柄：左右（dirX）切押注/结果选项、确认键发牌/停牌/确认选项、Q 要牌、E 翻倍、冲刺收手、暂停/返回跳过·继续·离开；⑬校准结论：21 点全策略 ×1 期望 +0.393/押注（收手 1.2/1.5/2.5 带来正 EV，押 200 期望 +78.6 金/手）、倍率成长在 R8 数值下偏平缓（24 转 E ×1.21、60 转 ×1.39、50 转内到 ×2 仅 7.6%），是否把宝石增量 0.1/0.3 调到 0.3/0.9（24 转 ×1.79）留待 WP9 决定；骷髅三连厄运 0.0003%/转 几乎不可达 |
| WP7 | 完成 | 2026-12-28 17:38 | 重写 `deck.ts`（约 1990 行纯模块：6 枚专属遗物 `DECK_RELICS`/`collectDeckBonus`/`pickDeckBonus`；卡牌 helper `deckCardCost/deckCardValues/deckCardName/deckCardDesc`（默认 24 张逐数字 desc 令牌 + 自定义卡回退）；楼层计划 `deckFloorPlan`（R7 口径：营地与精英重叠只按精英、`bossPool` 末位守 `bossFloor`、前 n−1 位占精英位；默认 1–3 普通 / 4 首领 archivist / 5 营地 / 6–7 普通 / 8 首领 bellkeeper / 9 营地 / 10 普通 / 11 营地 / 12 首领 spirelord，默认无精英战）；整局 `createDeckRun`/`DeckRunState`（牌组/遗物/稀有保底/rngState/楼层计划/加成快照，`DECK_BASE_MAX_HP=100`）与战斗 `deckCreateBattle`/`DeckBattleState`（能量、格挡、手牌/抽牌堆/弃牌堆/消耗堆、力量/易伤/虚弱、能力 battleSpirit/emberEcho/twinBlade/undyingEmber、每回合首次受击/首张攻击标记、bigCardRefunded）；回合流程 `deckStartPlayerTurn/deckDrawCards`（手牌上限 handSize+extraDrawPerTurn、抽牌堆空洗回弃牌堆）/`deckEndTurn`（手牌灼伤结算→弃手牌→敌人依次行动→减益递减→下一回合）；24 卡 + 2 状态牌效果（多段攻击、<30% 翻倍、技能格挡能量失血抽牌力量治疗状态、能力、X 费、附带易伤/虚弱/灼伤、灼伤回合末 2 伤后消耗、伤口不可打出）；意图 `deckIntentPreview`/`executeEnemyIntent`/`advanceEnemyIntent`/`runEnemyAction`（虚弱 ×0.75、易伤 ×1.5、阶段 2 倍率、damageMul；首领 50% 血切表重置意图；A20 阶段 2 每循环追加首招攻击且第二循环起 ×1.15；敌方灼伤 DoT 2×burn 无视格挡；弃牌意图磨抽牌堆顶 1 张入消耗堆）；奖励与保底 `rollDeckRelic/deckRewardWeights/rollDeckCardRewards`（[60,37,3]、精英 [50,40,10]、首领必史诗、牌魂稀有 ×(1+pct) 从普通池扣除、连续未出稀有 ≥2 次后每多 1 次转 5% 权重上限 40%、A18 上限 +25%）；结算 `deckResolveBattle`（普通战金币、跳过金币 base+perFloor×层、精英/首领掉遗物、余烬之书战后回血、末层通关）；`deckChooseReward/deckSkipReward/deckCampHealAmount/deckCampRest/deckCampUpgrade`（休息 `campRestPct×maxHp` 受 A8 修正、升级写 upgradeDelta）；自动 AI `scoreDeckHandCard/deckAutoPlayTurn/deckAutoBattle/deckAutoResolve`（restBelowPct 默认 0.8）/`deckRewardScore/deckSummary`；`deck-content.ts` 校准：spireCultist 24 血 5 伤、mawBeast 30 血 7 伤、knifeThrower 22 血 5×2、archivist 110 血、bellkeeper 170 血、spirelord 240 血、能量核心改每场战斗首次 2 费牌返 1 能量、余烬之书 5%/层；`game.ts` 接入牌组运行时：`isDeckMode/resetDeckState/beginDeckRun`（thornPendant 写入 boons、`syncRuleBonus` 在牌组模式并入 DECK_RELICS、bonusAuto=false、牌组种子 = runSeed ^ 0x9e3779b9）、`syncDeckRelics`（掉落遗物 boons→ruleBonus→run.bonus/battle.bonus）、`syncDeckToPlayer`、`normalizeDeckTarget/cycleDeckTarget/selectDeckTarget`、`handleDeckAction`（endTurn/targetNext/target:/play:/reward:/skip/rest/upgrade:）、`handleDeckKey`（1–9 出牌、空格/回车结束回合、Tab/方向键切目标、奖励数字键与 S 跳过、营地 R 休息与数字键升级）、`playDeckCard/endDeckTurn/chooseDeckReward/skipDeckReward/restDeckCamp/upgradeDeckCamp`、`afterDeckMutation`、`beginMode` deck 分支、`prepareMode/clearRunEntities` resetDeckState、`buildDeckObjective`、`buildHudState` 牌组口径覆盖 hp/maxHp/wave/totalWaves/gold/kills、`endRun` reachedWave 取攀塔层数 + deckSummary/deckSize/deckRelics、`frame` 牌组状态累计 runTime 并跳过环境粒子、`onKeyDown/pollGamepad` 牌组分支、`syncMusicScene` 加入 deck、调试 API `getDeckState/deckKey/deckAction/deckPlay/deckEndTurn/deckChooseReward/deckSkipReward/deckCampRest/deckCampUpgrade/deckSelectTarget/deckAutoTurn/deckAutoResolve/deckSetHp/deckSetEnergy/deckAddRelic` 与 `getState().deck`；`ui.ts` 新增 `DeckCardView/DeckEnemyView/DeckRelicView/DeckRewardView/DeckCampView/DeckView` 与 `EndView.deckSummary/deckSize/deckRelics`、`deckRoot/deckContent/deckPick`、`buildDeck/showDeck/hideDeck/rebuildDeck/drawDeckTopBar/deckIntentColor/makeDeckCard/rebuildDeckBattle`（敌人面板含生命条/格挡/意图徽标/状态层数/目标高亮，玩家状态条含能量珠/格挡/增益/来袭与致命提示/能力/牌堆与回合，手牌 5–10 张自适应卡宽，切换目标与结束回合按钮，底部键位与最近日志）、`rebuildDeckReward`（三选一 + 首领/精英遗物行 + 跳过金币）、`rebuildDeckCamp`（休息块 + 两列自适应升级列表）、`rebuildDeckOutcome`、`resetVisibility/showHud/clearTransient` 隐藏 deckRoot、`formatProgress/objectiveTitleSeed/objectiveSubSeed` 牌组文案、`showEnd` 牌组列名与摘要行；新增 `tests/deck.test.mjs` 55 项、`docs/research/topics/26-deck-numbers.md`（设计原值 A0 自动通关 0% → 校准后 56.0%；A0–A20 阶梯、6 遗物独立/起始测量、策略与休息阈值、结论 D1–D6）；tsc 0 错、`npm test` 182/182、`npm run build` 成功、`check-css` 通过；`?preview=1`（先静音：mute 键 + 双音量置 0）注入 deck 配置实测：开局第 1 层 2 尖塔信徒（bonus.thornOnHit 3）、能量不足提示「能量不足」、Tab 切目标、数字键出牌与日志、清第 1 层 → 三选一（重击/处决/火花，金币 +12，跳过 +13）→ 数字键选牌进第 2 层（牌组 11）、推进至 4 层首领典藏长（110 血、意图 塞入 2 灼伤、阶段 2 标签「首领 · 阶段 II」与 2 张灼伤灰卡）→ 首领奖励（史诗 3 选 + 遗物 余烬之书，bonus 同步 0.05）→ 5 层营地（回复 30：50→80；数字键升级 打击→打击+）→ 6 层 3 敌（来袭 17）→ 10 层 4 敌（来袭 27）→ 倒下于 8 层结算页（攀登层数 第 8/12 层、战斗胜场 6、摘要行）与固定种子（7932）自动通关结算（12/12、牌组 18 张、战斗胜场 9、金币 72、遗物层数 3、格挡大师 2 层加成 blockRetainPct 0.5）；drawCharm 调试授予后 hand 6；控制台无报错；偏差：①R7 默认计划无精英战（eliteFloors [4,8] 被两位首领占用，A1/A14 在默认计划下无可感知效果）；②基础生命 100、首领 110/170/240、小怪 24/30/22、能量核心每场首次/余烬之书 5% 为校准值；③弃牌意图改为磨抽牌堆顶 1 张入消耗堆（手牌已空时退化为手牌顶）；④`aoe` 仅信息标记；⑤A20「攻速 +20%」实现为首领阶段 2 每循环追加一次首招攻击、第二循环起数值 ×1.15；⑥A2 攻击取整用 `Math.round`、A10 首领血 `round(…+1e-6)`；⑦精英 `isElite` 以 `/^elite/` 判定；⑧牌组加成以 boons（初始/掉落遗物）+ `syncRuleBonus(DECK_RELICS)` 为唯一来源，bonusAuto=false 由 `syncDeckRelics` 回写；⑨模板/示例与恩赐授予机制留待 WP9；⑩牌组面板为 Canvas 内独立面板（非 DOM），手柄为左右切手牌/切选项、确认出牌、Q 结束回合；⑪A2 普通敌人 +10% 与 A8 营地 −30% 使进阶阶梯偏陡（A2 27.3%、A8 2.7%、A20 0/300 贪心 AI），未改第 21/23 轮定稿条目；⑫`getDeckState().battle.enemies[].intent` 为预览文本；⑬校准结论 D1–D6 见 `topics/26-deck-numbers.md` |
| WP8 | 完成 | 2026-12-28 18:14 | 新增 `rule-mechanics.ts`（纯逻辑模块：killRush 层数/档位/衰减/攻速移速/拾取/档位冲击波与风暴、curseTrial 诅咒池抽取/契约/跳过回血/等级奖励倍率与幸运/里程碑/诅咒印记/聚合效果、eliteCarnival 词缀数奖励/精英猎手连杀/冲击波/精英之王波次与 3 词缀、gateDraft 稀有度权重与倍率/保底恩赐/去重/史诗后首领/跳过奖励/刷新费用/放逐、challengeScore 连击倍率与里程碑/受击掉档/四维综合评分与 S–D 评级细节、endlessCycle 轮次成长与软上限/词缀轮换/宝箱奖励/撤离评级/终末回廊/出怪修正、survivalTimeline 时间轴事件（补给/精英潮/弹幕/终幕/清场）与补给选项/弹幕角度/同屏上限、escortPush 进度/检查点/争夺/回退/首领/Boss 伏诛/加时/光环/回血、captureScore 三态占点进度/计分/双阵/加时/胜负/首领触发/攻击加成、twinBoss 令牌轮换/遭遇表/伙伴属性/狂暴继承/分离钳制、bossRush 祝福不重复抽取/效果聚合/阶段 2 攻速移速）；`game.ts` 接入全部 11 组机制：新增字段与 `resetRuleMechanicState`，通用弹窗抉择 `openPendingChoice/resolvePendingChoice`（复用祭坛界面与按键，`pendingChoice` 区分连战祝福 / 诅咒试炼 / 生存补给 / 轮回宝箱），`simulate` 派发 `updateKillRush/updateChallengeCombo/slayerTick/生存强化计时/updateBosses`；`startWave` 接入无尽轮次推进与 `densityMul`/诅咒额外精英与数量/精英之王/无尽 `countMul` 与双倍精英/事件率倍率/诅咒试炼弹出；`completeWave` 接入沙漏评分结算、诅咒回血与额外恩赐与清波史诗保底、无尽轮次宝箱；`maxAlive` 接入连杀/无尽同屏上限；`openGateChoice/chooseGate/applyGateEffect` 接入选门强化（稀有度倍率作用于金币/治疗/攻击/生命，恩赐门倍率折算额外金币）与 R 刷新 / B 放逐 / S 跳过按键；`spawnEnemy` 接入诅咒与无尽属性修正、精英狂欢多词缀抽取、诅咒 `extraAffix`、无尽终末回廊普通怪带词缀、迅捷/狂怒倍率与 `affixes/frostT/mortarT/regenHitT` 初始化；`dieEnemy/dropRewards/goldMult` 接入连杀/连击/精英猎手钩子、精英狂欢金币与幸运与经验倍率、诅咒金币与幸运、无尽金币；`killBoss` 接入双王（主王/伙伴均可受击，一方倒下另一方治疗狂暴并继承倒下首领招式写入 `twinInherited`，主王倒下伙伴晋升）、连战祝福三选一与转场延时 `bossTransitionT`、精英之王宝箱、灵火推车首领伏诛奖励；`damagePlayer` 接入伙伴伤害系数、壁垒减伤、无尽承伤倍率、余烬护盾吸收与连杀/连击受击钩子；`fireEnemyBullet/addHazard` 接入 `bossDmgScaleOverride`；`applyRunModifierStats` 接入连杀攻速移速、连战祝福聚合（攻击/攻速/减伤/暴击/技能伤害/冷却）、诅咒生命冷却暴击、生存强化、灵火光环、据点双阵；`updatePickups` 接入连杀吸附范围；`updatePlayer` 接入 `playerSlowT/playerSlowPct` 减速；`updateAffixEffects` 接入精英狂欢再生/冰环（预警后施加减速）/迫击（多落点爆炸圈）；`hitEnemy` 接入再生受击中断计时与多词缀兼容（`enemyHasAffix`）；近战/连锁落雷/天罚溅射/影刃影步/烈焰轨迹/范围伤害/裂空斩/箭矢与剑气弹幕/塔索敌外的全部玩家命中点改为遍历 `activeBosses()` 并可同时命中双王；`clearCombatEntities` 清理双王伙伴；`buildObjective` 为生存时间轴（下一节点预告/护盾/强化）、灵火推车（检查点/进度/状态/剩余或加时）、据点分数（分数目标/各点进度/双阵/加时）、双王同场（令牌持有者/双血线/狂暴继承/场次）、连战祝福层数与阶段 2、无尽轮回词缀名、沙漏连击与承伤、普通玩法连杀层数/诅咒试炼等级写入 HUD；`getState().wp8` 暴露全部机制调试快照；`tests/engine-mechanics.test.mjs` 扩至 20 项（11 个机制断言组，含固定种子模拟、评分边界、时间轴 90 秒事件序列、占点/推车/双王/祝福全流程）；tsc 0 错、`npm test` 193/193、`npm run build` 成功、`check-css` 通过；静音预览（`ember-rift-mute-v1=1` + 双音量 0）注入 8 份配置实测：standard+连杀/诅咒/狂欢（开局弹出诅咒试炼并选血月、击杀精英连杀 3 层/精英猎手 1 杀、第 5 波精英之王登场、击杀后金币 +358/连杀 +8 到 11 层 2 档/恩赐 +1/史诗掉落）、bossrush+双王/祝福（伙伴血量 0.6 倍、4 秒令牌轮换持令牌 1 并射出 14 发干扰弹、主王倒下伙伴晋升并狂暴继承 golem、三选一祝福 bastion 叠层、第二位倒下连胜 2）、gate+选门强化（稀有度与倍率展示、R 刷新扣 10 金、B 放逐 2→1、S 跳过 +19 金回 playing）、challenge+沙漏（连击 1、第 8 波清空结算 80.63 分 A 级→rank 3、四维明细写入 breakdown）、endless+轮回（第 1 轮开局、第 8 波清空弹出轮回宝箱 continue 得 110 金并 chests 1）、survival+时间轴（25 秒弹出补给选护盾 28、精英潮与弹幕均触发、90 秒清场胜利）、escort+推车（进度 0.008→0.048 行进中、后转争夺中）、capture+据点分数（驻点进度 0.42、后续 contested）；偏差：①诅咒 `enemyAttackSpeedPct` 与 `darken` 画面压暗未落地（无敌人攻速字段与前庭暗化实现），`bossAffixCount` 未挂到首领（首领无词缀系统），其余诅咒数值均生效；②精英之王以首领 `eliteking` 登场，不走词缀行为循环（固定 3 词缀仅在 `kingEliteAffixes` 数据中），击杀奖励按精英之王宝箱发放；③无尽 `attackSpeedMul` 仅作用于敌人初始 `attackCd/specialCd`，未改各招式内置冷却；④gateDraft 恩赐门倍率折算为额外金币而非额外恩赐层数；⑤双王同场每波仅触发一次遭遇（双王模板每波有两个首领条目时其余条目跳过），连战祝福对每次首领倒下均弹出一次（双王遭遇共 2 次）；⑥连战祝福阶段 2 于 `phase2AtPct` 触发（覆盖首领内置阶段阈值），阶段 2 移速为向玩家漂移；⑦双王伙伴干扰弹伤害按 `partnerDmgMul` 缩放；⑧沙漏评分超时亦写入 breakdown 并按未通关封顶；⑨ HUD 文本均为副标题追加，不改原目标标题结构（双王/选门/车/据点分数等特例除外） |
| WP9 | 完成 | 2026-12-28 19:15 | 重写 `templates.ts`（17 个主题模板 + blank：余烬远征、无尽回廊、千军割草、首领连战、核心守卫、绝境求生、悬赏猎人、灵火护送、据点争夺、命运之门、沙漏试炼、双王轮影、精英狂欢、诅咒试炼、攻城塔防、命运赌坊、尖塔牌组、空白项目；`GameTemplate` 新增 `version/pillar/signature/features/example/recommendedPreset`；每模板含独立剧情 intro/ending 与胜负文案、规则组与平铺规则、专属波次与首领、玩家/成长/掉落调参、专属恩赐；17 个主题模板共 81 枚专属恩赐：14 个模板 64 枚独立专属 + 搜打撤 5 枚 + 赌坊 6 枚 + 牌组 6 枚遗物，gate 仅 2 枚专属，10 枚共鸣由引擎全局 `RESONANCE_BOONS` 提供并在 `gateDraft.resonanceEnabled` 标记）；重写 `examples.ts`（17 个内置示例，id/标题/字样/模板/主题编号/流派/简介与标语对齐设计表）；`studio.ts` 更新 `TEMPLATE_THEME_INDEX` 与卡片文案；`game.ts` 接入专属恩赐池 `levelUpExclusiveIds`（升级只抽已开启 exclusive 恩赐，赌坊叠加 `GAMBLE_EXCLUSIVE_IDS`）、双王同场支持非 bossrush 玩法（`RULE_GROUPS` twinBoss.modes 扩为 bossrush/standard/gamble，pacing.modes 增加 gamble；`isTwinBossActive/waveBossEntryCount/spawnTwinEncounter` 在含两个首领条目的波次触发同场简版并遵守 `twinBoss.inheritMove`）；`schema.ts` 修复 `tryReadBoonEffect` 规则类效果下限为 -1000（保留负值设计参数）；新增 `tests/templates.test.mjs` 24 项（元数据/校验/templateId/版本/剧情、features 与已启用规则组/新怪新王/阶段 2/专属恩赐一致、专属恩赐 id 与数值、抽池行为、各模板规则与波次断言、塔防与攻城贪心模拟压力≤1.0 且核心满血、blank 全组 false、17 示例一致、17 模板差异化、规则组玩法扩展）；旧测试最小适配：`content.test` 挑战祭坛断言改为不包含余烬祭坛（沙漏试炼默认关闭祭坛）、`rules.test` FEATURE_FLAGS 跳过列表纳入 twinboss/gate/bossrush/challenge/cursetrial 且无尽恩赐数 20→24；`export-smoke` 适配：HARNESS 增加 `app.commandLine.appendSwitch('mute-audio')` 静音运行，塔防建造模板断言改为 `defenseTowers` 与建塔点数，据点分数模板双阵占满后步进 22 秒累计到达标分数，挑战模板写入沙漏连击 32 以验证 S 级，无尽轮回因轮末宝箱多推进 2 波；调试 API 同步补全：`setSurvivalLeft` 同步生存时间轴并跳过途中里程碑、`setEscortProgress` 同步推车状态并把玩家移到灵火旁、`setZoneCaptured` 同步据点分数逻辑与占领次数、新增 `setChallengeCombo`；验证：`npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 217/217 通过、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1085.31 kB / gzip 348.48 kB，standalone 引擎 1429.87 kB / gzip 417.74 kB）；偏差：①喘息波采用 3.2 覆盖值 `breatherAfterWave 5`（第 6 波喘息），设计卡提及 6/11/16 波喘息但引擎仅支持单喘息波，故只保留第 6 波；②塔防与攻城数值校准：掉落金币基线 2–4（设计卡口径），贪心塔防模拟在 defense `bossHpMult 0.8` 时压力超 1.0，校准 defense `bossHpMult 0.5`（最高压力 0.975）、siege `bossHpMult 1.1`（最高压力 0.981 于 S8，S12 0.758），均 12 塔通关且核心满血（WP4 夹具 0.7/1.5 基于默认金币 3–6）；③gate 配置内只写入 20 枚恩赐（18 基础 + gateKeeper + fateChip），10 枚共鸣恩赐由引擎全局提供，避免规范化小写副本与全局 camelCase 同时激活导致双倍效果与属性重复统计；④同场简版双王仅在当前波次含 2 个首领条目时触发（精英狂欢/诅咒试炼/命运赌坊第 10 波），不追加护卫；`inheritMove` 关闭时仅播报狂暴不继承招式；⑤使用 pacing 的模板（standard/bossrush/defense/siege/gate/challenge/elitecarnival/cursetrial/gamble）将旧线性成长 `enemyHpPerWave/enemyDamagePerWave` 置 0，避免与节奏成长叠加；horde 采用 pacing 线性 1/1 并保留 0.10/0.075；twinboss 无 pacing 保留 0.19/0.10；survival/escort/bounty/deck 保留各自线性成长；⑥首领连战第 3 波弓手 2→1，使每波固定 4 名护卫；⑦牌组模板 12 层波次骨架按楼层计划镜像（第 4/8/12 层首领 archivist/bellkeeper/spirelord，第 5/9/11 层营地），仅启用 deck 规则组；⑧旧测试仅做上述最小文案与跳过列表适配，未弱化其他断言 |
| WP10 | 完成 | 2026-12-28 19:56 | 编辑器 `editor.ts`/`editor.css`：玩法规则新增「规则组（v6）」卡片，18 组由 `RULE_GROUPS`/`RULE_FIELD_META` 元数据驱动渲染（启用开关、适用玩法提示、普通参数与「高级参数」折叠、bool/number/percent/select/multiSelect/weights4/list/rareList 控件）；新增「牌组内容」分区（仅 deck 玩法显示）：起始牌组条目增删与张数、与 `rules.deck.startingDeckSize` 不一致时提示并一键同步、卡池折叠卡片编辑（名称/字样/颜色/稀有度/类型/目标/费用/描述/文案/12 项数值，升级增量只读）、意图敌人与意图首领（阶段 2 比例与两段意图预览）；恩赐构筑对 `effect.kind==='rule'` 显示只读效果与规则键；`refreshStats` 摘要覆盖 deck/gamble/extraction/tower/survivalTimeline/escortPush/captureScore/endlessCycle/challengeScore/gateDraft/bossRush/twinBoss/killRush/curseTrial/eliteCarnival 与旧平铺字段回退；「怪物图鉴」「首领设计」分区说明改为全部怪物/首领；CSS 新增规则组/多选/权重/列表/牌组编辑样式（无 gap）；`html-export.ts` 玩法要点重写为按 18 组规则组与 17 模板生成（塔防路径/建塔点/塔种/清波与提前开波、攻城、搜打撤、21 点/老虎机/倍率、牌组手牌/能量/奖励/营地/进阶、推车、据点分数、选门强化、沙漏评分、无尽轮回、生存时间轴、双王/祝福、连杀/诅咒/精英狂欢与旧路径回退）；新增 `coach.ts` 首分钟引导（17 模板各 4 条，按时间/波次/击杀/波间条件触发，无抢占、过期清空、旧路径回退；HUD 底部 `coachText` + 消息栏 `引导 ·`，牌组面板通过 `DeckView.coachTip` 显示在提示行并在引导出现/消失时重建面板）；败因与重试：`getState().defeatReason` 与结算页「败因：…」行覆盖核心被毁、灵火归零、悬赏/撤离/挑战/据点超时、突袭阵亡、牌组倒台等全部失败点，失败主页按钮改为「一键重试」；`studio.ts` 模板卡片展示签名/特征/推荐预设/分组筛选（18 组）与「试玩示例」「用此模板创建」，首页简介改为动态列出 12 种玩法名，`modeStats` 覆盖新规则组与新模式；`daily.ts` `getDailyModifiers` 支持指定抽取数量，挑战模式每日挑战按 `challengeScore.dailyEnabled/dailyModifierCount` 抽取（默认 3 条，关闭为 0）；`rule-meta.ts` 塔防路径选项移除未实现的预留项 `maze` 并补充提示、`dailySingleAttempt` 标注预留；两份 README 更新（12 玩法表、18 规则组表、17 模板 + 17 示例、新系统与操作、13 分区编辑器、v6 配置结构、测试清单）；新增 `tests/coach.test.mjs`（5 项）、`tests/guide.test.mjs`（2 项），更新 `tests/content.test.mjs`（挑战文案与每日词缀数量断言）、`tests/features.test.mjs`（模板说明与旧路径回退断言）；验证：`npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 224/224 通过、`node scripts/check-css.mjs` 通过；静音预览 `?studio=1`（35 张卡片、19 个筛选按钮、deck 分组筛选与模板卡片签名/特征/按钮）、`?editor=1`（13 分区、默认 deck 分区隐藏、规则组 18 张卡与启用切换、deck 分区 24 卡编辑/3 条起始牌组/同步提示、新增卡牌）、`?example=defense`（引导 tower-1 显示于 HUD 与消息栏、`damageCore` 后败因「守护核心被敌人摧毁」与「一键重试」重开）、`?example=deck`（引导 deck-1 显示于操作行、过期后恢复键位提示、deck-2 触发时刷新）均通过、控制台无报错；偏差：①卡池仅提供 12 项常用数值与升级增量只读展示，敌人/首领意图为只读预览（意图字段由模板与内容库提供）；②牌组面板为静态重建，引导计时在每帧推进并在引导出现/消失时触发重建；③`challengeScore.dailySingleAttempt`（默认关闭，设计定位为二期 UI 开关）仅入配置与体检，不限制重复挑战；④塔防 `maze` 路径为设计预留（P2）未实现，已从编辑器可选路径中移除；⑤每日词缀池现为 8 条（含枯血税与轻装疾行，见第十七节）（设计稿中 12+ 扩展池未采纳），挑战模式每日词缀数量改由 `dailyModifierCount` 控制 |
| WP11 | 完成 | 2026-12-28 20:20 | 验收补强：`aim.ts` 新增 `extractionTouchButtonLayout`（搜刮 / 安全箱按钮布局）、`towerMenuLayout` 与 `pointInRect`（塔防建造菜单布局）；`game.ts` 触控层新增「搜刮」「安全箱」按钮（仅搜打撤突袭显示，随左右手布局镜像，点按等同 `F` / `G`）；新增塔防建造菜单图层与 `buildTowerMenuSpec / refreshTowerMenu / handleTowerMenuPointer / activateTowerMenuButton`（空位显示塔种卡片 + 确认 / 取消，已毁位显示重建 / 取消，存活塔显示升级 / 出售 / 切换索敌 / 取消；鼠标、触控、手柄共用，状态键去重），并在 `handleTouchDown` 中让菜单与建塔点 / 防御塔优先于摇杆区响应（修复 lane 路径 12 个建塔点全部落在左手摇杆区导致触控点按被摇杆吞掉的问题）；手柄新增塔防（左摇杆左右切建塔点 / 防御塔、上下切塔种，A 建造 / 重建 / 升级，B 取消选中）与搜打撤（A 开始 / 取消搜刮读条，摇杆向上存入安全箱）操作，`pollGamepad` 方向键状态在塔防 / 搜打撤 playing 期间保持；`tests/input-feedback.test.mjs` 新增搜打撤触控按钮布局与塔防建造菜单布局 2 项（该文件 13 项）；`apps/pixi-arpg/README.md` 操作方式与测试说明更新；删除临时文件 `docs/research/topics/03-extraction-shooter.raw.json`；清理旧 `dist` 后重建（3.2 MB / 19 文件）；新增验收报告 `docs/research/100-acceptance-report.md`；验证：`npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 226/226 通过、`node scripts/check-css.mjs` 通过、`rm -rf dist && npm run build` 成功（index 1111.28 kB / gzip 357.65 kB，standalone 引擎 1465.97 kB / gzip 427.07 kB，editor 120.80 kB，templates 68.77 kB，studio 40.52 kB，examples 8.30 kB）；静音预览实测：塔防（键盘建塔 / 升级 / 切索敌 / 出售 / 撤销；鼠标点按建塔菜单选速射塔并确认建成、出售；触控 667×375 点建塔点弹菜单→选速射塔→确认 160→95→切索敌→升级 Lv2 95→43→出售 43→124；手柄 A 选点、摇杆切点与切塔种、A 建造与升级、B 取消）、搜打撤（键盘 / 触控 667×375「搜刮」「安全箱」按钮：点按开始读条→再按取消→再按完成，背包 3 估值 102 时安全箱存入估值 70 物品；完整三突袭通关 victory 与突袭阵亡败因页；手柄 A 搜刮 / 取消、摇杆向上存安全箱）、赌坊（教学局停牌胜 +20、老虎机符号与三连、波间赌桌落败与离开；手柄确认停牌、再确认继续进入第 1 波）、牌组（出牌、能量不足提示、结束回合、清第 1 层三选一进第 2 层、贪心 AI 自动推进至第 12 层首领失败并显示败因「在尖塔第 12 层生命归零」与统计；手柄摇杆切手牌、确认出防御、X 结束回合）；文案扫描 `src/`、`index.html`、`electron/` 无来源参照字样；偏差/遗留：①功能制作阶段未满 24h（WP11 结束时 11h27m），`start-phase done` 等 2026-12-29 08:51:58 +08 后执行；②`challengeScore.dailySingleAttempt` 仍为预留开关、塔防 `maze` 路径预留并已移除、每日词缀池现为 8 条（含枯血税与轻装疾行，见第十七节）（挑战模式每日数量由 `dailyModifierCount` 控制）、牌组编辑器数值 12 项与意图只读（同 WP10 偏差）；③塔防菜单面板位于中央偏下安全区，打开时会覆盖 lane 的 (636,686) 与 snake 的 (566,644)/(761,644) 等低处建塔点，需先取消或点面板外再选；④赌桌与牌组按钮为 Canvas 内 Pixi `pointertap`（与标题页 / 结算页共用 `makeButton`），触控点按未单独用合成 DOM 事件验证（合成事件不经过 Pixi 命中测试）；⑤牌组贪心 AI 固定种子下倒在第 12 层属实（A0 校准通关率 56%），非缺陷 |

## 十一、后续增强批次（2026-12-29 10:05）

在 17 个模板与第九轮审计收尾（阶段 `done`）之后追加一轮面向可玩性、防卡关与重玩时长的增强，不改变既有模板与规则组结构：

- **余烬援助**：`assist.ts` 实现按作品记录键累计连败（每败 +1 级，上限 3 级，胜利清零）；普通模式每级 +10% 攻击、+15% 生命、+10% 金币/经验、+4% 减伤、+5% 移速；牌组模式改为每级 +25% 开局最大生命与 +25 起始金币。`ControlPrefs` 新增 `assistMode: 'auto' | 'on' | 'off'`（默认自动，手动开启至少 2 级），操控设置新增对应行；`gameDebugApi` 新增援助与印记调试方法。
- **余烬印记**：`marks.ts` 实现 0–10 级轮回难度（每级敌血 +10%、敌伤 +6%、敌移速 +2% 上限 20%、评分 ×1.25、金币 +5%），正式通关（非每日挑战、非预览）+1 级；按作品独立持久化于 `ember-rift-marks-v1`，标题页、暂停、HUD、结算与开局播报展示。
- **防卡关**：`validate.ts` 牌组校验覆盖「无可打出牌 / 无伤害牌 / 伤害牌费用均高于能量」；`autoFixGameConfig` 自动补入攻击牌（必要时从默认牌库补齐）并将能量抬到最低伤害牌费用。全部模式失败结算新增按玩法生成的 `defeatTip`；搜打撤结算三栏与新纪录徽标按摘要实际高度动态排布。
- **内容**：`DEFAULT_BOONS` 18→24 项，新增狂潮、回春、锐眼、战利品、守望者、过载；模板恩赐池相应变为 26–30 项；`MetaProgress` 新增 `emberMarkBest`、`assistClears`，新增 3 项成就使总数达到 17。
- **测试与文档**：新增 `tests/enhancements.test.mjs`（9 项）与 `tests/all-modes-playthrough.test.mjs`（17 个内置示例静音 Electron 离线导出真实通关）；全量测试 332/332 通过；README 与验收报告第十七节同步更新。
