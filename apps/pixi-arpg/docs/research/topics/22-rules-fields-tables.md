# 第 22 轮：规则字段与数值表设计（新增规则、默认值、校验约束、编辑器入口）

- 编写时间：2026-12-26 20:40（调研阶段第 22 轮）
- 依据：第 01–17 轮各专题的落地字段建议、第 13 轮波次骨架、第 14 轮掉落规则、第 16 轮输入偏好、第 18 轮 schema v6/`RULE_FIELD_META`/迁移、第 20 轮实现审计、第 21 轮模板机制映射。
- 结论先行：**v6 新增规则不采用约 200 个平铺字段，而是 18 个嵌套规则组（`rules.<group>`）**，每组带 `enabled` 开关与完整默认值；旧 55 个平铺字段保持不变（兼容旧配置与旧测试）。第 21 轮附录 D 的平铺名按“去掉前缀 → 驼峰”一一对应到组字段（见第三节对照表）。编辑器由 `RULE_GROUPS` + `RULE_FIELD_META` 数据驱动渲染，校验与自动修复由同一份元数据生成。
- **注意：本稿字段表中若干默认值、范围与字段名已被第 23 轮修订（`topics/23-cross-validation.md` R1–R80）覆盖；最终字段与数值以第 24 轮 `docs/research/99-design-mapping.md` 为准。**

## 一、总体约定

### 1.1 字段分层

| 层 | 位置 | 说明 |
| --- | --- | --- |
| 旧平铺规则 | `config.rules.<flat>`（55 个） | **不动**；仅在对应新组 `enabled=false` 时生效（`tower.enabled=false` 用旧 `towerCount/towerKindMode/...`；`survivalTimeline.enabled=false` 用旧 `survivalSeconds/...`；`extraction.enabled=false` 用旧 `bountyContracts/...`；`escape` 等旧模式逻辑原样保留）。 |
| 新规则组 | `config.rules.<group>.<field>`（18 组） | 每组一个 TypeScript 接口 + `DEFAULT_RULE_GROUPS` 单一默认值来源；`normalizeGameConfig` 逐组 `normalizeRuleGroup(defaults, raw)` 合并；`validateGameConfig` 由元数据生成范围校验并追加跨字段检查；`autoFixGameConfig` 对应 clamp/修复。 |
| 牌组内容 | `config.deck`（新增顶层段） | 牌组模板的卡牌、意图敌人、首领数据（`DEFAULT_DECK_CONTENT`），独立归一化/校验/编辑器分区。 |
| 偏好 | `ControlPrefs`（`prefs.ts`） | 手感与输入偏好只存本地，不进 `GameConfig`。 |
| 元数据 | `config.meta.templateId` / `templateVersion` | 字符串，默认 `''`/`1`，v5→v6 迁移补齐。 |

### 1.2 命名与单位

- 组名小写驼峰；字段名 `xxxPct` 表示**比例（0–1）加算值**，`xxxMul` 表示乘数，`xxxSeconds`/`xxxSec`/`xxxRadius` 带单位后缀；布尔字段一律 `Enabled` 后缀或 `xxxEnabled`；列表字段用复数。
- 每个组都含 `enabled: boolean`（默认 `false`），运行时**只在 `enabled === true` 且 `rules.mode` 属于该组 `modes` 时**读取（双闸门，杜绝“默认开关外溢”）。
- 模板 `build()` 只启用自己支柱的组并覆盖少量字段；`blank` 与自定义作品默认全部 `false`，旧行为 100% 不变。
- 百分比编辑器控件：`control:'percent'` 读写 0–1 值，UI 显示为 `×100` 加 `%`；`step` 以 UI 百分比计（如 `1` 表示 1%）。

### 1.3 运行期结构建议（`types.ts`）

```ts
export interface ModeRules {
  // …旧 55 个平铺字段保持不变…
  pacing: PacingRules;
  lootRules: LootRules;
  tower: TowerRules;
  siege: SiegeRules;
  extraction: ExtractionRules;
  gamble: GambleRules;
  deck: DeckRules;
  bossRush: BossRushRules;
  twinBoss: TwinBossRules;
  killRush: KillRushRules;
  curseTrial: CurseTrialRules;
  eliteCarnival: EliteCarnivalRules;
  gateDraft: GateDraftRules;
  challengeScore: ChallengeScoreRules;
  escortPush: EscortPushRules;
  captureScore: CaptureScoreRules;
  survivalTimeline: SurvivalTimelineRules;
  endlessCycle: EndlessCycleRules;
}
export type RuleGroupId = keyof Omit<ModeRules, LegacyRuleKey>; // 18 个组
export type GameState = /* 旧 11 态 */ | 'gamble' | 'camp' | 'deck'; // 新增 3 态
export type BoonEffect =
  | { kind: 'stat'; key: StatKey; mode: 'add' | 'multiply'; value: number }
  | { kind: 'special'; key: SpecialKey; value: number }
  | { kind: 'rule'; key: RuleBoonKey; value: number };
export interface BoonDef {
  // …旧字段…
  exclusive?: boolean;        // 模板专属（仅模板配置内出现）
  requires?: [string, string]; // 共鸣前置两枚恩赐 id
  extraEffects?: BoonEffect[]; // 多效果补充（如「冰核」两个 key）
}
```

> 第 21 轮提到的 `kind:'trigger'` 不引入：触发型恩赐统一用 `kind:'rule'`，由各引擎钩子读取 `ruleBonus`（见第四节），实现更简单、可测。

### 1.4 元数据与编辑器（`src/game/rule-meta.ts` 新增）

```ts
export type RuleControl = 'number' | 'percent' | 'toggle' | 'select' | 'multiSelect' | 'numberList' | 'weights4';
export interface RuleFieldMeta {
  path: string;                    // 组内字段名，如 'startGold'
  group: RuleGroupId;
  label: string;                   // 编辑器标签
  control: RuleControl;
  unit?: string;                   // 's' | 'px' | 'HP' | '枚' | '波'…
  min?: number; max?: number; step?: number;
  options?: { value: string; label: string }[];
  hint: string;                    // 编辑器说明
  error?: string;                  // 校验错误文案（含范围占位）
  advanced?: boolean;              // 折叠在“高级参数”里
  since: 6;
}
export interface RuleGroupMeta {
  id: RuleGroupId; label: string; glyph: string; caption: string;
  modes: GameplayMode[];           // 在哪些玩法类型的规则面板展示
  templates: TemplateId[];         // 默认启用该组的模板（仅用于编辑器提示与测试）
  engine: string;                  // 引擎接入点（实现注释用）
}
export const RULE_GROUPS: RuleGroupMeta[];
export const RULE_FIELD_META: RuleFieldMeta[];
export const RULE_CROSS_CHECKS: Partial<Record<RuleGroupId, (g: any, add: AddIssue, mode: GameplayMode) => void>>;
```

编辑器 `buildRulesSection`（`editor.ts` 现状 1137–1300 行）：保留玩法类型页签、战斗流派、现有各 mode 硬编码字段；在其后追加「特色规则组」卡片：按 `RULE_GROUPS` 过滤 `modes.includes(rules.mode)` 后渲染，每组卡片头为组名 + `enabled` 开关（写入对应组），开启后由 `RULE_FIELD_META.filter(f => f.group === id && !f.advanced)` 自动渲染字段行（`numberField/percentField/selectField/toggle` 复用现有控件），高级项折叠在「高级参数」按钮下；每次修改 `this.touch()`。未启用时卡片只显示说明与开关。`validate.ts` 加 `validateRuleGroups(rules, add)`：遍历 `RULE_FIELD_META`（仅当所在组 `enabled`）检查范围、枚举、列表长度/升序/和，再跑 `RULE_CROSS_CHECKS`；`autoFixGameConfig` 加 `autoFixRuleGroups(rules)`。`presets.ts` 的 `applyRulePreset`/`randomizeGameplay` 只动旧平铺字段与 `pacing`/`lootRules` 的数值系数，**不改任何 `enabled`**。

---

## 二、18 个规则组字段总表

> 表格列：字段｜类型｜默认｜范围/枚举｜校验（E=错误 W=警告）｜编辑器（标签 · 控件 · 提示）。`W` 级问题进入 `ConfigIssue` 的 warn 列表，不阻止导出。

### G1 `pacing` 波次节奏（modes: standard / defense / bossrush / challenge / gate / endless；engine: 波次缩放、清波金币、开波预告）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 卡片开关「启用波次节奏」 |
| hpGrowthPerWave | number | 1.14 | 1.0–1.4 | E <1.0 | 敌人生命每波倍率 · 数字(0.01) · 调研区间 1.12–1.18 |
| dmgGrowthPerWave | number | 1.08 | 1.0–1.3 | E <1.0 | 敌人伤害每波倍率 · 数字(0.01) |
| speedGrowthPerWave | percent | 0.015 | 0–0.05 | — | 敌人移速每波增幅 · 百分比(0.5%) |
| speedGrowthCap | percent | 0.25 | 0–1 | — | 移速成长上限 · 百分比(5%) |
| clearGoldBase | number | 20 | 0–300 | — | 清波金币基础 · 数字(1) |
| clearGoldGrowth | number | 4 | 0–50 | — | 清波金币每波增量 · 数字(1) |
| breatherEnabled | bool | true | — | — | 喘息波开关 |
| breatherAfterWave | number | 6 | 2–30 | E 不在范围 | 喘息波位置（第 N 波）· 数字(1) |
| breatherBudgetMul | number | 0.8 | 0.3–1.2 | E 不在范围 | 喘息波预算倍率 · 数字(0.05) |
| breatherGoldMul | number | 1.2 | 1–3 | E <1 | 喘息波金币倍率 · 数字(0.05) |
| eliteWaves | numberList | [4, 9, 14] | 1–50 升序，≤6 项 | E 非升序/越界 | 精英波次列表 · 列表输入 |
| bossWave | number | 10 | 1–50 | E 不在范围 | 首领波次 · 数字(1) |
| budgetBase | number | 6 | 1–30 | E ≤0 | 每波预算基数（高级） · 数字(0.5) |
| budgetGrowth | number | 1.15 | 1.02–1.4 | E <1.02 | 每波预算成长（高级） · 数字(0.01) |
| previewEnabled | bool | true | — | — | 波次预告开关 |
| earlyCallEnabled | bool | true | — | — | 提前开波开关 |
| earlyCallBonus | percent | 0.2 | 0–1 | — | 提前开波奖励比例 · 百分比(5%) |

- 跨字段：`eliteWaves` 不含 `bossWave`（W）；`breatherAfterWave` 不等于 `bossWave`（W）。
- 波次缩放公式（运行时）：`pacing.enabled` 时敌人生命/伤害改用指数式 `pow(hpGrowthPerWave, wave−1)` / `pow(dmgGrowthPerWave, wave−1)`，忽略 `scaling.enemyHpPerWave/enemyDamagePerWave`（避免双乘）；移速 = `base × (1 + min(speedGrowthCap, speedGrowthPerWave × (wave−1)))`；`pacing.enabled=false` 时沿用现有线性成长，旧行为不变。清波金币 = `clearGoldBase + clearGoldGrowth × wave`（开启提前开波时 ×`(1+earlyCallBonus)`）；喘息波（波号 = `breatherAfterWave`）金币 ×`breatherGoldMul`、敌人数量预算 ×`breatherBudgetMul`。

### G2 `lootRules` 掉落与经济（modes: 全部波次类；engine: `items.ts` 掷稀有度/词缀、`game.ts` 掉落、背包铁匠重铸）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用掉落强化 |
| affixTierEnabled | bool | true | — | — | 词缀档位开关 |
| affixTierMax | number | 5 | 1–5 | E 越界 | 最高词缀档位 · 数字(1) |
| affixTierWaveStep | number | 2 | 1–5 | E越界 | 每几波提升一档 · 数字(1) |
| compoundAffixMinTier | number | 4 | 2–5 | E越界 | 复合词条起始档位 · 数字(1) |
| affixCountByRarity | numberList | [0,1,2,3,4] | 5 项 0–5 非降序 | E 长度≠5/下降 | 各稀有度词缀数（普通→传说） · 列表 |
| luckSoftCap | number | 60 | 0–200 | E越界 | 幸运软上限 · 数字(5) |
| luckSoftCapRate | percent | 0.25 | 0–1 | — | 超上限折算比例 · 百分比(5%) |
| luckSecondCap | number | 150 | 0–500 | E < luckSoftCap | 第二软上限 · 数字(10) |
| luckSecondCapRate | percent | 0.1 | 0–1 | — | 第二上限折算比例 · 百分比(5%) |
| waveDropGuaranteed | bool | true | — | — | 每波保底掉落 |
| bossMinRarity | number | 3 | 0–4 | E越界 | 小首领最低稀有度 · 下拉(普通/魔法/稀有/史诗/传说) |
| finalBossMinRarity | number | 4 | 0–4 | E < bossMinRarity(W) | 终局首领最低稀有度 · 下拉 |
| eliteWaveDropBonus | number | 1 | 0–3 | E越界 | 精英波额外掉落次数 · 数字(1) |
| legendaryPityEnabled | bool | true | — | — | 传奇词缀保底 |
| legendaryPityCount | number | 2 | 1–5 | E越界 | 连续几次史诗后必出 · 数字(1) |
| forgeReforgeEnabled | bool | true | — | — | 铁匠重铸开关 |
| forgeReforgeCostBase | number | 60 | 0–1000 | E越界 | 重铸基础费用 · 数字(10) |
| forgeReforgeCostGrowth | number | 25 | 0–500 | E越界 | 每次重铸涨价 · 数字(5) |
| forgeReforgeMax | number | 3 | 0–10 | E越界 | 每局重铸次数 · 数字(1) |
| targetFarmEnabled | bool | true | — | — | 祭坛定向套装掉落 |
| luckTooltipEnabled | bool | false | — | — | 背包显示幸运与掉率（高级） |

- 跨字段：`bossMinRarity > finalBossMinRarity` 时 W。
- 档位公式：`tier = clamp(1 + floor((wave−1)/affixTierWaveStep), 1, affixTierMax)`；T 档数值倍率 = `1 + (tier−1) × 0.09`（T5 ≈ +36%）；T4+ 50% 概率追加复合词条（第 14 轮）。

### G3 `tower` 塔防建造（modes: defense；engine: 新 `src/game/towers.ts` 建塔/升级/出售/索敌 + 路径移动 + 点击建造输入）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用自由建塔（关闭则用旧炮塔布置） |
| path | select | 'lane' | direct/lane/snake/maze | E 非法值 | 出怪路径 · 下拉 |
| pathHalfWidth | number | 36 | 16–80 | E越界 | 路径半宽 · 数字(2) · 障碍物与建塔点避让走廊 |
| spotCount | number | 12 | 8–24 | E越界 | 建塔点数量 · 数字(1) · 12 单路 / 16 蛇形 |
| spotCoverageMin | number | 200 | 0–600 | E越界 | 每点最低路径覆盖 · 数字(10) · 射程内覆盖的路径长度 |
| startGold | number | 160 | 0–2000 | E越界 | 起始金币 · 数字(10) |
| upgradeCostPct | numberList | [0.6, 1.0] | 1–3 项 0–3 升序 | E 非升序 | 升级费用比例（占造价） · 列表 |
| sellRefundPct | percent | 0.7 | 0–1 | — | 出售返还比例 · 百分比(5%) |
| maxLevel | number | 3 | 1–5 | E越界 | 最高等级 · 数字(1) |
| upgradeDamageMul | numberList | [1.55, 2.3] | 1–4 项 ≥1 | E 下降 | 各级伤害倍率 · 列表 |
| upgradeRangeBonus | numberList | [0.1, 0.2] | 1–4 项 0–1 | E越界 | 各级射程加成 · 列表 |
| clearBonusBase | number | 20 | 0–300 | E越界 | 清波金币基础 · 数字(1) |
| clearBonusGrowth | number | 4 | 0–50 | E越界 | 清波金币每波增长 · 数字(1) |
| earlyCallBonus | percent | 0.2 | 0–1 | — | 提前开波奖励 · 百分比(5%) |
| playerDamageScale | number | 0.6 | 0.1–1 | E越界 | 主角伤害倍率 · 数字(0.05) · 塔防中以塔为主力 |
| previewEnabled | bool | true | — | — | 波次预告 |
| enabledKinds | multiSelect | ['arrow','rapid','cannon','frost'] | 见 `TOWER_KINDS` | E 空或非法 | 可用塔种 · 多选（siege 模板为 6 种全开） |
| damageMul | number | 1 | 0.2–5 | E越界 | 全局塔伤害倍率 · 数字(0.05) |
| intervalMul | number | 1 | 0.2–5 | E越界 | 全局射击间隔倍率 · 数字(0.05) |
| rangeMul | number | 1 | 0.2–5 | E越界 | 全局射程倍率 · 数字(0.05) |
| coreHealOnClearPct | percent | 0 | 0–0.2 | — | 清波回复核心比例 · 百分比(0.5%) |
| mazeCell | number | 48 | 32–64 | E越界 | 迷宫格尺寸（仅 maze，高级） |
| mazeCols | number | 27 | 12–36 | E越界 | 迷宫列数（高级） |
| mazeRows | number | 12 | 8–20 | E越界 | 迷宫行数（高级） |
| mazeRocks | number | 14 | 0–40 | E越界 | 迷宫岩石数量（高级） |

- `TOWER_KINDS` 常量（`src/game/towers.ts`，6 种）：`arrow` 基础箭塔（glyph 箭，cost 50，dmg 34，interval 0.8，range 360，color 0xffd27a）；`rapid` 速射塔（速，65，18，0.35，320，0x9be37a）；`cannon` 重炮塔（炮，90，55，1.6，340，溅射 90，0xff8a5c）；`frost` 冰霜塔（霜，75，14，1.0，330，减速 40% / 1.6s，0x8fdcff）；`poison` 毒雾塔（毒，85，9，0.9，330，毒 6/s / 3s / 可叠 2 层，0xa7d36b）；`thunder` 雷电塔（雷，110，40，1.3，360，连锁 3 目标每跳 ×0.75，0xffe066）。塔数值受 `damageMul/intervalMul/rangeMul` 统一乘算。
- 跨字段：`upgradeCostPct.length === maxLevel−1`，`upgradeDamageMul.length === maxLevel−1`，`upgradeRangeBonus.length === maxLevel−1`（E）；`path === 'maze'` 时检查 `mazeCols×mazeCell ≤ 1440 && mazeRows×mazeCell ≤ 816`（E）。
- 建塔点生成：`computeTowerSpots(path, spotCount, FIELD)` 沿路径等弧长取点、向路径两侧偏移 `pathHalfWidth + 28` 生成候选，校验射程覆盖 ≥ `spotCoverageMin`、候选间距 ≥ 64、避开障碍与核心 64；不足数量时回退到第 17 轮手写坐标表（lane 12 点 / snake 16 点）。

### G4 `siege` 攻城强化（modes: defense；engine: 塔受击/被毁/重建、Boss 攻城状态、`sapper` 行为、终局双王）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用攻城机制 |
| towerHp | number | 300 | 50–5000 | E越界 | 防御塔生命 · 数字(10) |
| rebuildCostPct | percent | 0.5 | 0–1 | — | 重建费用比例 · 百分比(5%) |
| bossAttacksTower | bool | true | — | — | 首领攻城时攻击塔 |
| bossTowerDps | number | 18 | 1–200 | E越界 | 首领拆塔每秒伤害 · 数字(1) |
| bossTriggerRadius | number | 90 | 20–300 | E越界 | 攻城触发半径 · 数字(5) |
| sapperTowerDamagePct | percent | 0.4 | 0–1 | — | 爆破工自爆扣塔比例 · 百分比(5%) |
| waves | number | 12 | 4–30 | E越界 | 波次上限（用于预告） · 数字(1) |
| dualBossFinaleEnabled | bool | true | — | — | 终局双王同场简版 |
| previewEnabled | bool | true | — | — | 攻城目标预告 |

### G5 `extraction` 搜打撤（modes: bounty；engine: 新 `src/game/extraction.ts` 搜刮点/背包/撤离点/营地，`GameState` 新增 `'camp'`）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用搜打撤（关闭则用旧悬赏契约） |
| raidSeconds | number | 210 | 30–600 | E越界 | 突袭时限 · 数字(10) · 单位 s |
| channelTiers | numberList | [0.8, 1.6, 2.6] | 3 项 0.1–10 升序 | E 非升序/长度≠3 | 三档搜刮读条（普通/稀有/传说） · 列表 |
| channelInterruptPct | percent | 0.25 | 0–1 | — | 搜刮受击回退比例 · 百分比(5%) |
| bagCap | number | 8 | 4–20 | E越界 | 背包格数 · 数字(1) |
| safeSlots | number | 2 | 0–6 | E越界 | 安全箱格数 · 数字(1) |
| points | number | 2 | 1–4 | E越界 | 撤离点数量 · 数字(1) |
| channelSeconds | number | 6 | 1–20 | E越界 | 撤离读条秒数 · 数字(0.5) |
| extractInterruptPct | percent | 0.5 | 0–1 | — | 撤离受击回退比例 · 百分比(5%) |
| deathDropPct | percent | 0.7 | 0–1 | — | 阵亡背包掉落比例 · 百分比(5%) |
| deathGoldLossPct | percent | 0.2 | 0–1 | — | 阵亡金币损失比例 · 百分比(5%) |
| insureCost | number | 40 | 0–500 | E越界 | 保险费用 · 数字(5) |
| insureReturnPct | percent | 0.5 | 0–1 | — | 保险返还比例 · 百分比(5%) |
| lootPoints | number | 6 | 2–12 | E越界 | 搜刮点数量 · 数字(1) |
| lootItemsPerPoint | numberList | [1, 2] | 2 项 ≥0 | — | 每搜刮点掉落件数范围 · 列表 |
| raidsToWin | number | 3 | 1–10 | E越界 | 通关所需撤离次数 · 数字(1) |
| campEnabled | bool | true | — | — | 营地商店 |
| bagUpgradeCost | numberList | [80, 140] | 2 项 ≥0 升序 | E 非升序 | 背包扩容费用（+2/+4 格） · 列表 |
| safeUpgradeCost | number | 120 | 0–2000 | E越界 | 安全箱扩容费用（+2 格） · 数字(10) |
| campHealCost | number | 25 | 0–500 | E越界 | 营地回血药价格 · 数字(5) |
| houndmasterAt | percent | 0.6 | 0–1 | — | 猎场主登场进度 · 百分比(5%) |
| extractGoldBase | number | 30 | 0–500 | E越界 | 撤离结算基础金币 · 数字(5) |
| extractGoldPerRarity | number | 15 | 0–200 | E越界 | 每稀有度金币加成 · 数字(5) |
| extractXpPerItem | number | 12 | 0–200 | E越界 | 每件带回装备经验 · 数字(1) |
| bossMinRarityOnKill | number | 3 | 0–4 | E越界 | 猎场主必掉最低稀有度 · 下拉 |
| contractorKeep | bool | true | — | — | 悬赏目标保留（高级） |

- 跨字段：`bagCap + upgrades` 与 `safeSlots` 上限 ≤ 20（W）；`deathDropPct ≥ 1` 时 W「阵亡将失去全部背包物品」。
- 旧字段 `bountyContracts/bountyTargets/bountySeconds/bountyModifierCount/bountyModifierStrength/bountyModifierEnabled/bountyLootEnabled` 保留，`extraction.enabled=false` 时走旧实现。

### G6 `gamble` 赌坊（modes: gamble；engine: 新 `src/game/gamble.ts` + 21 点/老虎机 UI，`GameState` 新增 `'gamble'`）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用赌坊机制 |
| tableInterval | number | 2 | 1–10 | E越界 | 每几波开放赌桌 · 数字(1) |
| betSteps | numberList | [0.1, 0.25, 0.5] | 1–4 项 0.01–1 升序 | E 非升序 | 押注档位（占当前金币） · 列表 |
| betMin | number | 10 | 1–100 | E越界 | 最低押注 · 数字(1) |
| betMax | number | 200 | 10–5000 | E < betMin | 最高押注 · 数字(10) |
| dealerStandsOn | number | 17 | 15–21 | E越界 | 庄家停牌点数 · 数字(1) |
| blackjackPayout | number | 2.5 | 1–5 | E < winPayout(E) | 黑杰克返还倍率 · 数字(0.1) |
| winPayout | number | 2 | 1–5 | E ≤1 | 普通胜返还倍率 · 数字(0.1) |
| pushRefund | number | 1 | 0–2 | E越界 | 平局返还倍率 · 数字(0.1) |
| surrenderLowMax | number | 16 | 1–21 | E越界 | 收手低档上限点数 · 数字(1) |
| surrenderLowPayout | number | 1.2 | 1–3 | E越界 | 收手低档赔率 · 数字(0.1) |
| surrenderMidPayout | number | 1.5 | 1–3 | E越界 | 收手中档赔率（LowMax+1–20） · 数字(0.1) |
| surrenderHighPayout | number | 2.5 | 1–5 | E越界 | 收手 21 点赔率 · 数字(0.1) |
| slotEveryKills | number | 8 | 1–50 | E越界 | 每几次击杀转老虎机 · 数字(1) |
| slotWeightsEarly | weights4 | {common:68, rare:30, epic:1.5, legendary:0.5} | 4 项 ≥0 且和 >0 | E 全 0 | 前期符号权重（普通/稀有/史诗/传说） · 4 输入框 |
| slotWeightsLate | weights4 | {common:56, rare:37.5, epic:5, legendary:1.5} | 同上 | E 全 0 | 后期符号权重 · 4 输入框 |
| slotWeightLateAfter | number | 16 | 0–200 | E越界 | 切换到后期权重的击杀数 · 数字(1) |
| multStart | number | 1 | 1–3 | E <1 | 初始倍率 · 数字(0.1) |
| multMax | number | 5 | 1–20 | E < multStart | 倍率上限 · 数字(0.5) |
| bankruptProtection | bool | true | — | — | 破产保护 |
| bankruptGold | number | 30 | 0–500 | E越界 | 破产救济金 · 数字(5) |
| bankruptStreak | number | 2 | 1–5 | E越界 | 连输几次触发 · 数字(1) |
| teachingHandEnabled | bool | true | — | — | 开局无风险教学 21 点 |
| bombMultPenalty | number | 0.3 | 0–2 | — | 炸弹符号扣除倍率 · 数字(0.05) |

- `GAMBLE_SYMBOLS` 常量（`src/game/gamble.ts`，8 种）：`copper` 铜币（common，+8 筹码）、`silver` 银币（common，+14 筹码）、`gold` 金币（common，+22 筹码）、`bell` 铃铛（rare，攻击 +10% 8 秒）、`dice` 骰子（rare，随机 1–6 ×5 筹码）、`gem` 宝石（epic，倍率 +0.1）、`star` 星星（epic，免费重转 1 次）、`bomb` 炸弹（legendary，无奖励且倍率 −0.3 但不低于 `multStart`）。三格组合：三连相同 → 基础效果 ×3；`star` 不参与三连。稀有度权重来自 `slotWeightsEarly/Late`，稀有度内等概率。
- 跨字段：`surrenderLowMax < 20`（E）；`winPayout ≤ blackjackPayout`（E）；`slotWeights` 四元组和 0 报 E。

### G7 `deck` 牌组战斗 + `config.deck` 内容（modes: deck；engine: 新 `src/game/deck.ts` 回合状态机/意图执行/牌堆，`GameState` 新增 `'deck'`）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用牌组战斗 |
| handSize | number | 5 | 1–10 | E越界 | 手牌上限 · 数字(1) |
| energy | number | 3 | 1–10 | E越界 | 每回合能量 · 数字(1) |
| drawPerTurn | number | 5 | 1–10 | E越界 | 每回合抽牌 · 数字(1) |
| startingDeckSize | number | 12 | 5–30 | E 与 `config.deck.startingDeck` 总张数不一致 | 起始牌组张数 · 数字(1) |
| cardRewardChoices | number | 3 | 2–5 | E越界 | 战后选牌数量 · 数字(1) |
| skipRewardGoldBase | number | 10 | 0–200 | E越界 | 跳过选牌金币基础 · 数字(1) |
| skipRewardGoldPerFloor | number | 3 | 0–50 | E越界 | 每层金币增量 · 数字(1) |
| goldPerFloor | number | 12 | 0–200 | E越界 | 普通战胜利金币 · 数字(1) |
| rarityWeights | numberList | [60, 37, 3] | 3 项 ≥0 和 >0 | E 全 0/长度≠3 | 卡牌稀有度权重（普通/稀有/史诗） · 列表 |
| rarePityEnabled | bool | true | — | — | 稀有保底 |
| rarePityThreshold | number | 2 | 1–5 | E越界 | 连续几次未出稀有触发 · 数字(1) |
| rarePityStep | percent | 0.05 | 0.01–0.2 | E越界 | 每次保底加概率 · 百分比(1%) |
| rarePityMax | percent | 0.4 | 0.1–1 | E < rarePityStep | 保底概率上限 · 百分比(5%) |
| campRestPct | percent | 0.3 | 0–1 | — | 营地休息回复比例 · 百分比(5%) |
| campUpgradePct | percent | 0.4 | 0.1–1 | — | 卡牌升级数值增幅 · 百分比(5%) |
| floors | number | 12 | 8–20 | E越界 | 总层数 · 数字(1) |
| eliteFloors | numberList | [4, 8] | 1–6 项 1–floors 升序 | E 越界/非升序 | 精英层 · 列表 |
| campFloors | numberList | [5, 9, 11] | 1–6 项 1–floors 升序 | E 越界/非升序 | 营地层 · 列表 |
| bossFloor | number | 12 | 1–20 | E > floors 或 < 4 | 首领层 · 数字(1) |
| bossPool | multiSelect | ['archivist','bellkeeper','spirelord'] | 见 `DECK_BOSS_IDS`，≥1 | E 空 | 首领池 · 多选 |
| ascension | number | 0 | 0–20 | E越界 | 进阶等级 A0–A20 · 数字(1) |
| ascensionMax | number | 20 | 固定 20（只读） | — | 最高进阶（只读） |
| potionEnabled | bool | false | — | — | 药水系统（二期，默认隐藏） |
| combatTimerEnabled | bool | false | — | — | 回合计时（二期，默认隐藏） |

- 跨字段：`eliteFloors/campFloors` 不得包含 `bossFloor`（E）；`bossFloor ≤ floors`（E）；`campFloors` 与 `eliteFloors` 不重叠（W）。
- **`config.deck` 顶层内容段**（`DeckContent`）：`{ cards: DeckCardDef[]; startingDeck: { cardId: string; count: number }[]; enemies: DeckEnemyDef[]; bosses: DeckBossDef[] }`。`DeckCardDef = { id, name, glyph, color, rarity: 0|1|2, type: 'attack'|'skill'|'power'|'status'|'curse', cost: number|'X', target: 'enemy'|'all'|'self'|'none', values: { damage?, hits?, block?, draw?, energy?, heal?, strength?, vulnerable?, weak?, burn?, wound?, upgradeDelta? }, desc, flavor }`；`DeckEnemyDef = { id, name, hp, intents: DeckIntent[] }`，`DeckIntent = { kind: 'attack'|'attackMulti'|'block'|'buff'|'debuff'|'addStatus'|'charge'|'unknown', value?, times?, status?, count? }`；`DeckBossDef` 同构但 `intents` 分 `phase1/phase2` 并带 `phase2AtPct`。默认内容 `DEFAULT_DECK_CONTENT`：卡池 24 张（6 攻击 + 6 技能 + 4 能力 + 4 史诗 + 4 状态/诅咒，升级为同一张牌的升级版数值而非新增卡）、起始牌组 12 张（5 打击 + 4 防御 + 1 重击 + 1 横扫 + 1 余烬护盾）；意图敌人 5 种（spireCultist、mawBeast、knifeThrower、eliteKnight、eliteWitch）；首领 3 位（archivist、bellkeeper、spirelord）。`normalizeGameConfig` v5→v6 为所有配置补齐 `deck: DEFAULT_DECK_CONTENT` 深拷贝（即使非 deck 模式，保证字段总存在）；`validateGameConfig` 新增 section `'deck'` 校验：卡牌 id 唯一、`startingDeck` 引用存在、卡牌数值非负、`cost` 为 0–5 或 `'X'`、意图敌人 `hp > 0`、`intents.length ≥ 1`。
- **`DECK_ASCENSION` 常量**（`src/game/deck.ts`，`ascension` 等级达到门槛即生效，可叠加）：A1 精英血量 +10%；A2 普通敌人伤害 +10%；A4 普通敌人血量 +10%；A6 初始牌组 +1 张「伤口」；A8 营地休息回复 −30%；A10 首领血量 +15%；A12 敌人血量再 +10%；A14 精英伤害 +15%；A16 战斗金币 −20%；A18 稀有保底上限降为 +25%；A20 首领获得第 2 阶段强化（攻速 +20%、第二循环意图数值 +15%）。示例默认 A5（生效 A1/A2/A4）。
- 编辑器：新增分区 `'deck'`（`SectionId` 扩展）「牌组内容」：卡牌表（id/名称/类型/稀有度/费用/数值/描述）、起始牌组计数、意图敌人表（意图序列编辑）、首领表（phase1/phase2 意图序列）；分区仅在 `rules.mode === 'deck'` 或有内容修改时高亮。`validateGameConfig` section 枚举加 `'deck'`，`ConfigIssue.section` 类型同步。

### G8 `bossRush` 连战祝福与阶段 2（modes: bossrush；engine: 首领击杀结算、阶段 2 触发、祝福候选抽取）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用连战祝福 |
| blessingEnabled | bool | true | — | — | 击杀首领弹出祝福 |
| blessingChoiceCount | number | 6 | 2–9 | E越界 | 祝福候选数（6 选 1） · 数字(1) |
| blessingExclusiveCount | number | 3 | 0–9 | E > blessingChoiceCount | 候选中的专属池数量 · 数字(1) |
| phase2Enabled | bool | true | — | — | 首领阶段 2（50% 血量） |
| phase2AtPct | percent | 0.5 | 0.1–0.9 | E越界 | 阶段 2 触发血量 · 百分比(5%) |
| phase2Haste | percent | 0.2 | 0–1 | — | 阶段 2 攻速加成 · 百分比(5%) |
| phase2Move | percent | 0.15 | 0–1 | — | 阶段 2 移速加成 · 百分比(5%) |
| blessingHealOnKillPct | percent | 0 | 0–1 | — | 祝福额外回血（高级） |

- 击杀回血仍读旧平铺 `bossRushHealPct`（bossrush 0.3 / twinboss 0.25）；`twinBoss.enabled` 时双王同场击杀任一王触发一次击杀回血与祝福。

### G9 `twinBoss` 双王同场（modes: bossrush / standard / gamble；engine: 首领 AI 调度 `/bossQueue` 旁路、令牌、狂暴与继承招式；塔防终局简版由 `siege.dualBossFinaleEnabled` 触发，不轮换令牌、不回血、不继承）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用同场双王（关闭走旧顺序 bossQueue） |
| tokenInterval | number | 3.5 | 1–10 | E越界 | 令牌轮换间隔 · 数字(0.1) · 单位 s |
| tokenWarnTime | number | 0.5 | 0–2 | E ≥ tokenInterval | 轮换预警时长 · 数字(0.1) · 单位 s |
| partnerHpMul | number | 0.6 | 0.1–1 | E越界 | 伙伴生命倍率 · 数字(0.05) |
| partnerDmgMul | number | 0.75 | 0.1–1 | E越界 | 伙伴伤害倍率 · 数字(0.05) |
| enrageHealPct | percent | 0.3 | 0–1 | — | 狂暴回血比例 · 百分比(5%) |
| enrageHaste | percent | 0.15 | 0–1 | — | 狂暴攻速加成 · 百分比(5%) |
| inheritMove | bool | true | — | — | 狂暴继承倒下者招式 |
| encounters | number | 6 | 1–6（遭遇表上限） | W 多于首领波次数（仅 bossrush，遭遇数按 6 钳制） | 双王场次 · 数字(1) |
| encounterList | multiSelect? | — | 常量 `TWIN_BOSS_ENCOUNTERS`（6 对） | — | 场次编排（只读展示，二期可配） |

- `partnerSkillFreqMul` 已移除，伙伴招式频率由统一双王调度与 `partnerGimmickEnabled` 控制。
- `TWIN_BOSS_ENCOUNTERS` 常量：`[ ['golem','warden'], ['arbiter','mirage'], ['golem','matriarch'], ['warden','arbiter'], ['mirage','matriarch'], ['overlord','matriarch'] ]`，护卫小怪数 `[2,2,3,3,4,4]`；继承招式映射 `INHERIT_MOVES`（6 王各 1 招，见第 21 轮第 12 节）。
- 跨字段：`tokenWarnTime < tokenInterval`（E）；遭遇数交叉校验仅对 `bossrush` 生效，非连战玩法由包含两位及以上首领的波次触发同场简版（`siege` 另需末波且 `dualBossFinaleEnabled`）。`cursetrial` 模板启用本组并覆盖 `tokenInterval 4、inheritMove false、encounters 1、enrageHealPct 0`（终局简版）。

### G10 `killRush` 疾风连杀（modes: standard；engine: 击杀回调、层数衰减、档位效果、冲击波）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用疾风连杀 |
| normalKills | number | 1 | 0–5 | E越界 | 普怪击杀加层 · 数字(1) |
| eliteKills | number | 3 | 0–20 | E越界 | 精英击杀加层 · 数字(1) |
| bossKills | number | 8 | 0–50 | E越界 | 首领击杀加层 · 数字(1) |
| maxStacks | number | 15 | 5–50 | E越界 | 层数上限 · 数字(1) |
| attackPerStack | percent | 0.02 | 0–0.2 | E越界 | 每层攻速 · 百分比(0.5%) |
| movePerStack | percent | 0.01 | 0–0.1 | E越界 | 每层移速 · 百分比(0.5%) |
| decaySeconds | number | 3.5 | 0.5–15 | E越界 | 断连时间 · 数字(0.1) · 单位 s |
| tierStacks | numberList | [5, 10, 15] | 3 项 ≤ maxStacks 升序 | E 越界/非升序 | 档位层数 · 列表 |
| tier5PickupPct | percent | 0.3 | 0–2 | — | 5 层拾取范围加成 · 百分比(5%) |
| tier5MovePct | percent | 0.05 | 0–1 | — | 5 层额外移速 · 百分比(1%) |
| tier10ShockwavePct | percent | 0.2 | 0–2 | — | 10 层冲击波伤害（攻击力比例） · 百分比(5%) |
| tier10ShockwaveDuration | number | 0.4 | 0.1–2 | E越界 | 10 层冲击波时长 · 数字(0.1) |
| tier10ShockwaveInterval | number | 5 | 1–20 | E越界 | 10 层冲击波间隔 · 数字(0.5) · 单位 s |
| tier15GoldRain | number | 1 | 0–5 | E越界 | 15 层精英金币雨数量 · 数字(1) |
| tier15ResetDash | bool | true | — | — | 15 层刷新闪避 |
| enemyCap | number | 90 | 20–200 | E越界 | 同屏敌人上限 · 数字(5) |
| densityMul | number | 1.6 | 1–3 | E越界 | 每波数量倍率 · 数字(0.1) |
| waveCount | number | 16 | 5–40 | E越界 | 模板波次数 · 数字(1)（模板构建用） |

- 跨字段：`tierStacks[0] < tierStacks[1] < tierStacks[2] ≤ maxStacks`（E）；`decaySeconds < 1.5` 时 W「断连过快」。

### G11 `curseTrial` 诅咒试炼（modes: standard；engine: 试炼祭坛选择、诅咒效果结算、试炼等级与倍率、里程碑、本地记录）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用诅咒试炼 |
| choiceInterval | number | 2 | 1–10 | E越界 | 每几波弹出试炼祭坛 · 数字(1) |
| choices | number | 3 | 2–5 | E越界 | 候选诅咒数 · 数字(1) |
| skipHealPct | percent | 0.2 | 0–1 | — | 跳过回复生命 · 百分比(5%) |
| rewardPerLevel | percent | 0.2 | 0–1 | E越界 | 每级奖励倍率 · 百分比(5%) |
| luckPerLevel | number | 5 | 0–50 | E越界 | 每级幸运加成 · 数字(1) |
| multMin | number | 0.5 | 0–1 | E > multMax | 总倍率下限 · 数字(0.1) |
| multMax | number | 3.0 | 1–10 | E < multMin | 总倍率上限 · 数字(0.5) |
| milestones | numberList | [5, 10, 15] | 3 项 1–50 升序 | E 非升序 | 里程碑等级 · 列表 |
| poolIds | multiSelect | ['bloodmoon','gale','thinarmor','barren','twin','surge','drought','unlight'] | 8 条见 `CURSE_DEFS` ≥1 | E 非法/空 | 诅咒池 · 多选 |
| recordEnabled | bool | true | — | — | 记录最高试炼等级 |
| firstCurseId | select | 'bloodmoon' | `poolIds` 内 | E 不在池内 | 开局首条诅咒 · 下拉 |

- `CURSE_DEFS` 常量（`src/game/curse.ts`，8 条）：`bloodmoon` 血月契约（敌人伤害 +15%；金币/经验 +20%；level +1）；`gale` 疾风诅咒（敌移速 +15%、攻速 +10%；幸运 +20；+1）；`thinarmor` 薄甲契约（最大生命 −15%；每波清场额外 1 次恩赐三选一；+2）；`barren` 贫瘠契约（金币 −30%；清波必掉史诗+；+2）；`twin` 双生契约（精英 +1 且词缀 +1；精英掉落 +50%；+1）；`surge` 狂潮契约（每波敌人 +25%；本波金币 +40%；+1）；`drought` 枯竭契约（回复 −30%；技能冷却 −15%；+1）；`unlight` 无光契约（敌伤 +10%、画面变暗；暴击率 +12%；+1）。
- 跨字段：`firstCurseId` 必须在 `poolIds`（E）；`multMin ≤ 1 ≤ multMax`（E）。

### G12 `eliteCarnival` 精英狂欢（modes: standard；engine: 精英生成词缀分配、3 条新词缀行为、精英击杀回馈与连杀冲击波、精英之王）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用精英词缀强化 |
| affixMaxCount | number | 3 | 1–4 | E越界 | 精英最高词缀数 · 数字(1) |
| minWaveFor3 | number | 5 | 1–20 | E越界 | 出现 3 词缀的最低波 · 数字(1) |
| offenseMax | number | 2 | 0–4 | E越界 | 进攻类上限 · 数字(1) |
| defenseMax | number | 1 | 0–4 | E越界 | 防御类上限 · 数字(1) |
| controlMax | number | 1 | 0–4 | E越界 | 控制/召唤类上限 · 数字(1) |
| luckPerAffix | number | 10 | 0–100 | E越界 | 每词缀幸运加成 · 数字(1) |
| goldPerAffixPct | percent | 0.15 | 0–2 | — | 每词缀金币加成 · 百分比(5%) |
| xpPerAffixPct | percent | 0.2 | 0–2 | — | 每词缀经验加成 · 百分比(5%) |
| frostRingEnabled | bool | true | — | — | 词缀「冰环」 |
| frostRingWarn | number | 0.8 | 0.1–3 | E越界 | 冰环预警 · 数字(0.1) · s |
| frostRingRadius | number | 90 | 20–300 | E越界 | 冰环半径 · 数字(5) · px |
| frostRingFreeze | number | 1.2 | 0.2–5 | E越界 | 冰冻时长 · 数字(0.1) · s |
| frostRingCooldown | number | 12 | 1–60 | E越界 | 冰环冷却 · 数字(1) · s |
| mortarEnabled | bool | true | — | — | 词缀「投石」 |
| mortarCount | number | 3 | 1–8 | E越界 | 投石落点数 · 数字(1) |
| mortarRadius | number | 70 | 20–300 | E越界 | 落点半径 · 数字(5) · px |
| mortarDamageMul | number | 1.2 | 0.1–5 | E越界 | 落点伤害倍率 · 数字(0.1) |
| mortarWarn | number | 0.9 | 0.1–3 | E越界 | 投石前摇 · 数字(0.1) · s |
| mortarCooldown | number | 6 | 1–60 | E越界 | 投石冷却 · 数字(1) · s |
| regenEnabled | bool | true | — | — | 词缀「再生」 |
| regenPctPerSec | percent | 0.02 | 0–0.2 | E越界 | 每秒回复比例 · 百分比(0.5%) |
| regenInterruptSec | number | 3 | 0.5–10 | E越界 | 受击中断时长 · 数字(0.5) · s |
| slayerEnabled | bool | true | — | — | 精英击杀回馈（精英猎手） |
| slayerHealPct | percent | 0.12 | 0–1 | — | 击杀精英回复生命 · 百分比(1%) |
| slayerChainWindow | number | 6 | 1–20 | E越界 | 连杀判定窗口 · 数字(0.5) · s |
| slayerShockwavePct | percent | 0.3 | 0–2 | — | 连杀冲击波伤害 · 百分比(5%) |
| slayerShockwaveDuration | number | 0.6 | 0.1–2 | E越界 | 冲击波持续 · 数字(0.1) · s |
| kingEnabled | bool | true | — | — | 精英之王 |
| kingWave | number | 5 | 1–20 | E越界 | 精英之王波次 · 数字(1) |

- 跨字段校验（`elitecarnival-category-sum`）：先取 `want = clamp(round(affixMaxCount), 1, 4)` 与 `effective = eliteAffixEffectiveMax(r)`（按各类别 `min(round(类别上限), 该类别可用词缀池数量)` 求和后再与 `want` 取小）；若全部编排波次早于 `minWaveFor3`，实际可达上限再按 `runMax = min(2, effective)` 封顶。`effective < want` 时 W「当前类别上限与可用词缀最多只能携带 `${effective}` 条词缀（词缀数上限 `${want}`），部分组合无法生成」（早波封顶时同句注明全部波次早于第 `minWaveFor3` 波实际最多 `runMax` 条）；`effective >= want` 但早波封顶使 `runMax < want` 时 W「全部波次早于第 `minWaveFor3` 波，精英实际最多携带 `runMax` 条词缀（词缀数上限 `want`），更高条数组合不会出现」；`round(kingWave)` 超过波次数时 W。
- 生成算法：`eliteAffixCount` 取 `maxCount = clamp(round(affixMaxCount), 1, 4)`；`wave < minWaveFor3` 时在 1–`min(2, maxCount)` 随机，`wave >= minWaveFor3` 时在 `min(2, maxCount)`–`maxCount` 随机；`rollEliteAffixes` 按类别上限与词缀池可用数量不放回抽样，最终条数不超过实际有效上限 `eliteAffixEffectiveMax`（全部波次早于 `minWaveFor3` 时不超过 `min(2, effective)`；测试：批量 200 只精英均满足类别与数量约束且不含重复词缀）。

### G13 `gateDraft` 命运之门强化（modes: gate；engine: `rollGates` 门稀有权重、跳过/刷新/放逐状态、共鸣判定）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用选门强化 |
| skipEnabled | bool | true | — | — | 允许跳过 |
| skipGoldBase | number | 15 | 0–200 | E越界 | 跳过金币基础 · 数字(1) |
| skipGoldPerWave | number | 4 | 0–50 | E越界 | 每波金币增量 · 数字(1) |
| skipHealPct | percent | 0.04 | 0–0.5 | — | 跳过回复生命 · 百分比(1%) |
| refreshEnabled | bool | true | — | — | 允许刷新 |
| refreshBaseCost | number | 10 | 0–200 | E越界 | 刷新基础费用 · 数字(1) |
| refreshStepCost | number | 6 | 0–100 | E越界 | 每次刷新涨价 · 数字(1) |
| banishCount | number | 2 | 0–10 | E越界 | 每局放逐次数 · 数字(1) |
| rarityTier1 | numberList | [70, 26, 4] | 3 项 0–100 和 = 100 | E 和≠100 | 1–3 波稀有度权重（普通/稀有/史诗） · 列表 |
| rarityTier2 | numberList | [55, 35, 10] | 3 项 0–100 和 = 100 | E 和≠100 | 4–7 波权重 · 列表 |
| rarityTier3 | numberList | [40, 40, 20] | 3 项 0–100 和 = 100 | E 和≠100 | 8 波起权重 · 列表 |
| rarityTier2StartWave | number | 4 | 2–20 | E 越界 | 第二档起始波 · 数字(1) |
| rarityTier3StartWave | number | 8 | 3–30 | E ≤ tier2Start | 第三档起始波 · 数字(1) |
| resonanceEnabled | bool | true | — | — | 共鸣恩赐（双重） |
| weakSkipBonusEnabled | bool | false | — | — | 连续跳过加成（高级，二期） |

- 旧平铺 `gateChoices/gateCurseEnabled` 继续生效；稀有度按波次取对应权重；门类型池常量 `GATE_KINDS`（boon/wealth/heal/armory/power/vitality/bloodpact）在 `events.ts`。

### G14 `challengeScore` 沙漏评分（modes: challenge；engine: 评分计算、连击倍率、评级、每日词缀、PB 分项）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用综合评分 |
| comboEnabled | bool | true | — | — | 连击倍率 |
| comboStepKills | number | 10 | 1–50 | E越界 | 每几次连击升一档 · 数字(1) |
| comboStep | number | 0.1 | 0.01–0.5 | E越界 | 每档倍率增量 · 数字(0.05) |
| comboMax | number | 2.0 | 1–5 | E < 1 | 倍率上限 · 数字(0.1) |
| comboDecayDelay | number | 3 | 0.5–10 | E越界 | 断连开始衰减延迟 · 数字(0.5) · s |
| comboDecayPerSec | number | 0.2 | 0–2 | E越界 | 每秒衰减 · 数字(0.05) |
| comboHurtPenalty | number | 0.3 | 0–2 | E越界 | 受伤扣减 · 数字(0.05) |
| weightTime | number | 40 | 0–100 | E 四项和≠100 | 时间分权重 · 数字(1) |
| weightSurvival | number | 25 | 0–100 | 同上 | 生存分权重 · 数字(1) |
| weightCombo | number | 20 | 0–100 | 同上 | 连击分权重 · 数字(1) |
| weightNoHit | number | 15 | 0–100 | 同上 | 无伤分权重 · 数字(1) |
| noHitPartialScore | number | 8 | 0–100 | E > weightNoHit | 受伤未死得分比例（占无伤分权重） · 数字(1) |
| rankS | number | 90 | 0–100 | E 非降序 | S 评级阈值 · 数字(1) |
| rankA | number | 75 | 0–100 | E 非降序 | A 阈值 · 数字(1) |
| rankB | number | 58 | 0–100 | E 非降序 | B 阈值 · 数字(1) |
| rankC | number | 40 | 0–100 | E 非降序 | C 阈值 · 数字(1) |
| dailyEnabled | bool | true | — | — | 每日试炼词缀 |
| dailyModifierCount | number | 3 | 0–6 | E越界 | 每日词缀数量 · 数字(1) |
| pbBreakdownEnabled | bool | true | — | — | 记录分项 PB |

- 评分公式（满分 100）：`time = weightTime × remaining/total`；`survival = weightSurvival × hp/maxHp`；`combo = weightCombo × clamp((peakMult − 1)/(comboMax − 1), 0, 1)`；`noHit = 无伤 ? weightNoHit : noHitPartialScore`；`total = round0.1(time+survival+combo+noHit)`；评级取满足 `total ≥ threshold` 的最高档。跨字段：`rankS > rankA > rankB > rankC`（E）；四项权重和 = 100（E）；`noHitPartialScore ≤ weightNoHit`（E）。

### G15 `escortPush` 灵火推车（modes: escort；engine: 灵火推进/回滚/检查点/加时/拦截首领）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用推车护火 |
| pushRadius | number | 160 | 40–400 | E越界 | 推车判定半径 · 数字(5) · px |
| contestRadius | number | 120 | 20–300 | E 越界 | 敌人阻挡半径 · 数字(5) · px |
| rollbackDelay | number | 3 | 0–15 | E越界 | 离开后回滚延迟 · 数字(0.5) · s |
| rollbackRate | number | 0.25 | 0–1 | — | 回滚速率倍率 · 数字(0.05) |
| flameRegenPct | percent | 0.015 | 0–0.1 | E越界 | 推进时灵火每秒回复 · 百分比(0.5%) |
| hasteAuraPct | percent | 0.1 | 0–1 | — | 灵火光环攻速加成 · 百分比(1%) |
| hasteAuraRadius | number | 220 | 40–500 | E越界 | 光环半径 · 数字(10) · px |
| checkpointHealPct | percent | 0.2 | 0–1 | — | 检查点回复灵火比例 · 百分比(5%) |
| overtimeEnabled | bool | true | — | — | 超时加时 |
| overtimeSeconds | number | 20 | 5–120 | E越界 | 加时时长 · 数字(5) · s |
| segments | number | 3 | 1–6 | E 越界 | 推进段数 · 数字(1) |
| checkpoints | number | 2 | 0–5 | E ≥ segments | 检查点数 · 数字(1) |
| bossAtSegment | number | 2 | 1–6 | E > segments | 拦截首领段 · 数字(1) |
| bossKind | select | 'warden' | `BossKind` | E 非法 | 拦截首领 · 下拉 |
| bossHpScale | number | 0.6 | 0.1–2 | E越界 | 拦截首领血量倍率 · 数字(0.05) |
| bossProgressBonus | percent | 0.15 | 0–0.5 | — | 击杀后推进进度加成 · 百分比(5%) |
| bossFlameHealPct | percent | 0.1 | 0–0.5 | — | 击杀后回复灵火比例 · 百分比(5%) |

- 旧 `escortDuration`（75 秒）仍作全程推进基准时长与加时判定基准；`checkpoints < segments` 时检查点分布在段末；`bossAtSegment ≤ segments`。跨字段：`contestRadius ≥ pushRadius` 时 W「阻挡半径不小于推车半径，可能要清光全场敌人才推进」。

### G16 `captureScore` 据点分数（modes: capture；engine: 占点进度/分数/加时/双阵 Buff/反扑与持旗手）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用分数制据守 |
| scorePerSecond | number | 1 | 0.1–10 | E ≤0 | 每据点每秒得分 · 数字(0.5) |
| targetScore | number | 60 | 1–1000 | E ≤0 | 目标分数 · 数字(5) |
| contestPause | bool | true | — | — | 敌人在圈内暂停进度（关闭=反向推进） |
| decayRate | percent | 0.5 | 0–1 | — | 无人时进度回落速率 · 百分比(5%) |
| overtimeEnabled | bool | true | — | — | 加时赛 |
| overtimeSeconds | number | 20 | 5–120 | E越界 | 加时时长 · 数字(5) · s |
| overtimeTriggerGap | number | 5 | 0–50 | E越界 | 进入加时的分差阈值 · 数字(1) |
| zoneBuffPct | percent | 0.1 | 0–1 | — | 双阵时攻击加成 · 百分比(1%) |
| doubleZoneBonus | number | 1.5 | 1–3 | E <1 | 双阵得分倍率 · 数字(0.1) |
| bossAtCaptures | number | 2 | 1–4 | E越界 | 第几次占点后首领登场 · 数字(1) |
| bossKind | select | 'arbiter' | `BossKind` | E 非法 | 首领 · 下拉 |
| bossHpScale | number | 0.6 | 0.1–2 | E越界 | 首领血量倍率 · 数字(0.05) |
| bannermanReversePerSec | percent | 0.25 | 0–1 | — | 持旗手每秒反向进度 · 百分比(5%) |
| captureWaveOnCapture | bool | true | — | — | 每次占点触发反扑波 |

- 旧平铺 `captureZones/captureSeconds/captureRadius/captureTimeLimit/captureSpawnInterval` 保留；`captureZones` 默认 2（模板可 1–4）。跨字段：`targetScore / scorePerSecond` 应小于 `captureTimeLimit`（W「目标分数在时限内不可能达到」）。

### G17 `survivalTimeline` 绝境求生（modes: survival；engine: 时间轴调度（补给/精英潮/弹幕）、接触上限、归零清场、补给三选一 UI）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用生存时间轴 |
| supplyAtPct | numberList | [0.28, 0.5] | 1–6 项 0.05–0.95 升序 | E 非升序/越界 | 空投补给进度点 · 列表 |
| supplyChoiceCount | number | 3 | 2–4 | E越界 | 补给选项数 · 数字(1) |
| supplyHealPct | percent | 0.25 | 0–1 | — | 回复选项比例 · 百分比(5%) |
| supplyDamageCutPct | percent | 0.3 | 0–1 | — | 减伤选项比例 · 百分比(5%) |
| supplyDamageCutSeconds | number | 8 | 1–30 | E越界 | 减伤持续 · 数字(1) · s |
| supplyHastePct | percent | 0.25 | 0–2 | — | 攻速选项比例 · 百分比(5%) |
| supplyHasteSeconds | number | 8 | 1–30 | E越界 | 攻速持续 · 数字(1) · s |
| eliteSurgeAtPct | percent | 0.5 | 0.05–0.95 | E越界 | 精英潮进度点 · 百分比(5%) |
| barrageAtPct | numberList | [0.89, 0.96] | 1–6 项 0.05–0.99 升序 | E 非升序 | 弹幕波进度点 · 列表 |
| barrageCount | number | 12 | 4–48 | E越界 | 每波弹幕数量 · 数字(1) |
| barrageGapDeg | number | 45 | 10–180 | E越界 | 弹幕缺口角度 · 数字(5) · ° |
| barrageBulletDamage | number | 18 | 1–200 | E越界 | 弹幕子弹伤害 · 数字(1) |
| barrageInterval | number | 0.5 | 0.1–3 | E越界 | 弹幕发射间隔 · 数字(0.1) · s |
| contactCap | number | 4 | 0–20 | E越界 | 贴身近战同屏上限 · 数字(1) |
| clearOnTimer | bool | true | — | — | 倒计时归零清场获胜 |

- 旧 `survivalSeconds/survivalInterval/survivalBatch/survivalEnemyCap/survivalSupply*/survivalElite*/survivalBarrageEnabled` 在 `enabled=false` 时生效；`enabled=true` 时视为覆盖式时间轴（同屏上限仍读 `survivalEnemyCap`，刷怪间隔/批量读旧字段 `survivalInterval/survivalBatch`）。跨字段：`eliteSurgeAtPct` 不得与 `supplyAtPct` 项重复（E）；`barrageAtPct` 最后一项 ≤ 0.99（E）。弹幕子弹带 `pierce=false`，缺口方向每波旋转 90°。

### G18 `endlessCycle` 无尽轮回（modes: endless；engine: `endlessWaveMeta`、轮换词缀、轮回宝箱与撤离选择、软上限）

| 字段 | 类型 | 默认 | 范围/枚举 | 校验 | 编辑器 |
| --- | --- | --- | --- | --- | --- |
| enabled | bool | false | — | — | 启用无尽轮回强化 |
| hpMul | number | 1.22 | 1–2 | E <1 | 每轮生命倍率 · 数字(0.01) |
| dmgMul | number | 1.12 | 1–2 | E <1 | 每轮伤害倍率 · 数字(0.01) |
| speedAdd | percent | 0.03 | 0–0.2 | E越界 | 每轮移速增加 · 百分比(1%) |
| speedCap | percent | 0.3 | 0–1 | E越界 | 移速增加上限 · 百分比(5%) |
| modifierEnabled | bool | true | — | — | 每轮 1 条轮换词缀 |
| modifierPool | multiSelect | ['horde','elite','swift','bloodmoon','thinarmor','twinaffix'] | 6 项 ≥1 | E 空 | 轮换词缀池 · 多选 |
| chestEnabled | bool | true | — | — | 轮回宝箱 |
| chestHealPct | percent | 0.25 | 0–1 | — | 宝箱回复比例 · 百分比(5%) |
| chestGoldBase | number | 40 | 0–1000 | E越界 | 宝箱金币基础 · 数字(5) |
| bankEnabled | bool | true | — | — | 主动撤离存分 |
| softCapCycle | number | 12 | 3–50 | E越界 | 软上限起始轮 · 数字(1) |
| softCapRate | number | 0.5 | 0.1–1 | E越界 | 软上限超出部分折算指数 · 数字(0.05) |

- 轮换词缀常量 `ENDLESS_CYCLE_MODIFIERS`（6 条）：`horde` 狂潮（本波敌人 +20%）、`elite` 精英狂欢（本波精英 +2）、`swift` 疾风（敌移速 +10%）、`bloodmoon` 血月（敌伤 +10%，金币 +20%）、`thinarmor` 薄甲（本波主角最大生命 −10%，金币 +25%）、`twinaffix` 双生（本波首领 +1 条词缀）。每轮从已启用池循环抽取（第 n 轮取池内 `(n−1) mod len` 或每局随机洗牌后循环，实现用“每局洗牌后循环”，种子可复现）。
- 软上限公式：`effHpMul = cycle ≤ softCapCycle ? hpMul^(cycle−1) : hpMul^softCapCycle × (1 + (hpMul−1) × (cycle−softCapCycle)^softCapRate × softCapScale)`，其中 `softCapScale` 取 1（实现时以测试固定期望值）。`dmgMul` 同步放缓同式。
- 旧平铺 `endlessExtraPerCycle/endlessElitePerCycle/endlessBossEnabled` 保留，与本组叠加生效（额外敌人/精英在轮换词缀前结算）。

---

## 三、第 21 轮平铺名 → 组字段对照（例外）

| 第 21 轮平铺名 | 定稿字段 |
| --- | --- |
| towerBuildEnabled / towerPath / towerPathHalfWidth / towerSpotCount / towerSpotCoverageMin / towerStartGold / towerUpgradeCostPct / towerSellRefundPct / towerMaxLevel / towerClearBonus / towerEarlyCallBonus / towerDefensePlayerScale / towerWavePreviewEnabled | `rules.tower.enabled / path / pathHalfWidth / spotCount / spotCoverageMin / startGold / upgradeCostPct / sellRefundPct / maxLevel / clearBonusBase(+clearBonusGrowth) / earlyCallBonus / playerDamageScale / previewEnabled` |
| towerKindMode（平铺旧字段保留）；新增 `enabledKinds` | `rules.tower.enabledKinds` |
| siegeEnabled / towerRebuildCostPct / towerHp / siegeBossAttacksTower / siegeBossTowerDps / siegeBossTriggerRadius / sapperTowerDamagePct / siegeWaves / siegePreviewEnabled | `rules.siege.enabled / rebuildCostPct / towerHp / bossAttacksTower / bossTowerDps / bossTriggerRadius / sapperTowerDamagePct / waves / previewEnabled` |
| extractionEnabled / extractionRaidSeconds / … / extractionHoundmasterAt | `rules.extraction.enabled / raidSeconds / … / houndmasterAt`（去掉 `extraction` 前缀） |
| gambleEnabled / gambleTableInterval / … / gambleBankruptStreak | `rules.gamble.enabled / tableInterval / … / bankruptStreak` |
| deckEnabled / deckHandSize / deckEnergy / … / deckAscensionMax | `rules.deck.enabled / handSize / energy / … / ascensionMax` |
| killRushEnabled / killRushNormalKills / … / hordeWaveCount | `rules.killRush.enabled / normalKills / … / waveCount` |
| eliteAffixMaxCount / … / eliteKingEnabled | `rules.eliteCarnival.affixMaxCount / … / kingEnabled`（旧 `eliteAffixEnabled`、`eliteAffixCount?` 平铺不动） |
| curseTrialEnabled / curseChoiceInterval / … / curseTrialRecordEnabled | `rules.curseTrial.enabled / choiceInterval / … / recordEnabled` |
| bossRushBlessingChoiceCount / bossPhase2Enabled / bossRushEnrageAtPct | `rules.bossRush.blessingChoiceCount / phase2Enabled / phase2AtPct` |
| twinBossEnabled / twinBossTokenInterval / … / twinBossEncounters | `rules.twinBoss.enabled / tokenInterval / … / encounters` |
| gateSkipEnabled / gateSkipGoldBase / … / gateResonanceEnabled | `rules.gateDraft.enabled(缺省 true when used) / skipEnabled / skipGoldBase / … / resonanceEnabled` |
| challengeScoreMode / challengeCombo* / challengeScoreWeights / challengeRankThresholds / challengeDaily* | `rules.challengeScore.enabled / combo* / weightTime…weightNoHit / rankS…rankC / dailyEnabled / dailyModifierCount` |
| escortPushRadius / … / escortBossKind | `rules.escortPush.enabled / pushRadius / … / bossKind` |
| captureScorePerSecond / … / captureBossAtCaptures | `rules.captureScore.enabled / scorePerSecond / … / bossAtCaptures` |
| survivalTimelineEnabled / survivalSupplyAtPct / … / survivalClearOnTimer | `rules.survivalTimeline.enabled / supplyAtPct / … / clearOnTimer` |
| endlessCycleHpMul / … / endlessSoftCapCycle | `rules.endlessCycle.hpMul / … / softCapCycle` |
| waveHpGrowth 等（第 13/21 轮） | `rules.pacing.hpGrowthPerWave` 等（见 G1） |
| affixTierEnabled 等（第 14/21 轮） | `rules.lootRules.affixTierEnabled` 等（见 G2） |

---

## 四、恩赐效果扩充：`RuleBoonKey` 总表（`kind:'rule'`）

运行时在 `progression.ts` 计算 `ruleBonus: Partial<Record<RuleBoonKey, number>>`（已拥有恩赐的 rule 效果按层数加算，`value × stacks`；`extraEffects` 一并累加）；`game.ts` 各钩子读取 `getRuleBonus(key)`。键命名统一为“作用点 + 单位”，值均为加算比例或绝对值。

| 键 | 含义 | 使用模板 | 主要钩子 |
| --- | --- | --- | --- |
| healOnWaveClearPct | 清波回复最大生命比例 | standard、cursetrial | 清波结算 |
| lootLuck | 掉落幸运加值 | standard、bounty | `rollRarity` 幸运 |
| killRushDecayBonus | 断连时间 +秒 | horde | 连杀衰减 |
| killRushAttackPerStackBonus | 每层攻速额外加成 | horde | 连杀层数 |
| lifestealAtStacksPct | 连杀 ≥10 层时吸血 | horde | 命中回血 |
| killRushShockwaveRadiusPct | 15 层冲击波范围加成 | horde | 冲击波 |
| bossKillAttackPct | 击杀首领后短时攻击加成 | bossrush、twinboss | 击杀首领 |
| bossKillHealExtraPct | 击杀首领额外回血 | bossrush | 击杀首领 |
| bossKillShieldPct | 击杀首领护盾（最大生命比例） | bossrush | 击杀首领 |
| bossExecuteDamagePct | 对低血首领增伤 | bossrush | 伤害计算 |
| postKillDamagePct | 击杀一位双王后短时增伤 | twinboss | 双王击杀 |
| tokenHolderDamageTakenPct | 持令牌者对你减伤 | twinboss | 受击计算 |
| enrageAttackSpeedPct | 伙伴狂暴时你的短时攻速 | twinboss | 狂暴触发 |
| aoeDamagePct | 范围技能伤害加成 | twinboss | 技能伤害 |
| eliteDamagePct | 对精英伤害加成 | elitecarnival | 伤害计算 |
| antiShieldDamagePct | 对护盾/再生目标增伤 | elitecarnival | 伤害计算 |
| eliteGoldPct | 精英掉落金币加成 | elitecarnival | 掉落 |
| eliteKillHealPct | 击杀精英额外回复 | elitecarnival | 击杀精英 |
| eliteHpPct | 精英血量加成（风险项） | elitecarnival | 精英生成 |
| eliteDamageTakenPct | 精英受伤加成（风险项） | elitecarnival | 精英受击 |
| trialAttackPerCursePct | 每层诅咒攻击加成 | cursetrial | 属性计算 |
| trialLevelDamageTakenPct | 试炼等级 ≥3 减伤 | cursetrial | 受击计算 |
| trialCritDamagePct | 试炼等级 ≥5 暴伤加成 | cursetrial | 暴击计算 |
| endlessMovePerCyclePct | 每通过一轮移速加成 | endless | 属性计算 |
| endlessChestGoldPct | 轮回宝箱金币加成 | endless | 宝箱结算 |
| endlessChestHealPct | 轮回宝箱回血加成 | endless | 宝箱结算 |
| towerDamagePct | 塔伤害加成 | defense、siege | 塔伤害 |
| towerRangePct | 塔射程加成 | defense、siege | 塔射程 |
| clearGoldPct | 清波金币加成 | defense、siege | 清波金币 |
| frostSlowPct | 冰霜塔减速比例加成 | defense、siege | 冰霜塔命中 |
| frostSlowDurationPct | 冰霜塔减速时长加成 | defense、siege | 冰霜塔命中 |
| mortarArmorBonusPct | 重炮对护盾/护甲增伤 | defense、siege | 塔伤害 |
| towerHasteOnBossPct | 首领出现时塔攻速加成 | siege | 塔射速 |
| rebuildCostPct | 重建费用减免（负值） | siege | 重建扣费 |
| poisonTowerDamagePct | 毒雾塔伤害加成 | siege | 塔伤害/毒伤 |
| chainTargetsBonus | 雷电塔连锁目标 +N | siege | 雷电链 |
| coreDamageTakenPct | 核心受伤减免（负值） | siege、defense | 核心受击 |
| supplyHealPct | 补给回复加成 | survival | 补给结算 |
| barrageDamageTakenPct | 弹幕伤害减免（负值） | survival | 弹幕受击 |
| lowHpMovePct | 低血移速加成 | survival | 属性计算 |
| finalWindowDamagePct | 最后 15 秒增伤 | survival | 伤害计算 |
| channelSpeedPct | 搜刮读条速度加成 | bounty | 搜刮读条 |
| safeSlotsBonus | 安全箱 +N 格 | bounty | 背包容量 |
| extractChannelSpeedPct | 撤离读条速度加成 | bounty | 撤离读条 |
| extractGoldLossPct | 阵亡金币损失减免（负值） | bounty | 阵亡结算 |
| extractGoldPct | 撤离结算金币加成 | bounty | 撤离结算 |
| escortPushRadiusPct | 推车半径加成 | escort | 推进判定 |
| escortFlameRegenPct | 灵火回血加成 | escort | 推进回血 |
| escortEnemySlowPct | 灵火附近敌人减速 | escort | 敌人移速 |
| escortCheckpointHealPct | 检查点额外回血 | escort | 检查点 |
| captureZoneAttackSpeedPct | 占点期间攻速加成 | capture | 属性计算 |
| doubleZoneDamagePct | 双阵期间增伤 | capture | 伤害计算 |
| captureDecayPct | 进度衰减减免（负值） | capture | 进度回落 |
| captureZoneMovePct | 据点内移速加成 | capture | 属性计算 |
| gateGoldPct | 门内金币加成 | gate | 门结算 |
| gateRefreshDiscountPct | 刷新费用减免（负值） | gate | 刷新扣费 |
| skillSlowPct | 技能命中附加减速（共鸣·冰火） | gate | 技能命中 |
| critSplashPct | 暴击溅射比例（共鸣·雷霆） | gate | 暴击 |
| shieldGainHealPct | 获得护盾时回复比例（共鸣·噬魂） | gate | 护盾获取 |
| executeThresholdBonus | 处决阈值 +比例（共鸣·猎王） | gate | 伤害计算 |
| bonusTimeSec | 挑战剩余时间 +秒 | challenge | 计时初始化 |
| comboMaxBonus | 连击倍率上限加成 | challenge | 连击计算 |
| survivalScorePct | 生存分加成 | challenge | 评分 |
| slotRareWeightPct | 老虎机稀有以上权重加成 | gamble | 老虎机权重 |
| pushBecomesWin | 21 点平局改判胜（0/1） | gamble | 21 点结算 |
| slotGoldPct | 老虎机金币结算加成 | gamble | 老虎机结算 |
| multSymbolPct | 倍率类符号效果加成 | gamble | 老虎机结算 |
| cashOutKeepPct | 收手保留押注比例 | gamble | 收手结算 |
| bankruptBonus | 破产救济金 +筹码 | gamble | 破产保护 |
| thornOnHit | 每回合首次受击反伤 | deck | 牌组受击 |
| refundEnergyOnBigCard | 2 费以上牌返还能量 | deck | 出牌 |
| healAfterBattlePct | 战斗胜利回复比例 | deck | 战斗胜利 |
| extraDrawPerTurn | 每回合额外抽牌 | deck | 回合开始 |
| blockRetainPct | 回合开始保留格挡比例 | deck | 回合开始 |
| rareWeightPct | 稀有牌权重加成 | deck | 选牌权重 |

- `StatKey`/`SpecialKey` 复用说明：`maxHp`/`crit`/`critDamage`/`moveSpeed`/`attackSpeed`/`bossDamage`/`lifesteal` 直接走 `stat`；`xpGain`/`goldGain`/`executeDamage`/`towerPower` 走 `special`。新增 `RuleBoonKey` 共 72 个，全部有对应钩子。
- 共鸣恩赐 `requires: [a, b]`：`progression.ts` 计算 `activeBoons` 后，仅当两个前置 id 均在已拥有集合中时启用该恩赐的 `effect`；HUD 在图鉴与恩赐栏显示“共鸣激活”。
- 专属恩赐写入对应模板 `config.boons`（`exclusive: true`）；模板构建函数统一用 `boon(...)` 帮助函数；`validateGameConfig` 的 `boons` 段校验：id 唯一、`effect.kind === 'rule'` 时 key 属于 `RULE_BOON_KEYS`、`requires` 长度 2 且引用存在（W 若前置不在 `config.boons`）。
- 编辑器：恩赐编辑区 `defaultEffectText`/`BOON_EFFECT_PRESETS` 增加 `rule` 分支——读只读文案 `RULE_BOON_TEXT[key]` 与数值，不再提供下拉改 key（专属恩赐由模板构建），用户自建恩赐仍可用 stat/special 预设。

---

## 五、内容常量（不进 rules 字段，放对应模块常量表）

### 5.1 新普通怪（`schema.ts` 默认 `enemies` 与 `types.ts` `EnemyType`）

| id | 名称 | hp | speed | damage | radius | 备注 |
| --- | --- | --- | --- | --- | --- | --- |
| runner | 疾行蛛 | 26 | 175 | 6 | 11 | 快速低血 |
| shieldbearer | 持盾卫 | 90 | 70 | 12 | 16 | 护盾 40%（`shieldPct: 0.4`，新 EnemyDef 可选字段 `shieldPct`/`armor`） |
| sapper | 爆破工 | 45 | 120 | 0 | 12 | 冲向最近塔（≤70px）自爆 |
| scavenger | 拾荒鼠 | 35 | 150 | 0 | 10 | 偷地上掉落 |
| hound | 猎犬 | 55 | 165 | 9 | 12 | 读条打断 |
| gunner | 枪手 | 70 | 80 | 8 | 14 | 远程射程 360、间隔 1.4s |
| chipImp | 骰子小鬼 | 42 | 100 | 6 | 12 | 每 2.5s 掷骰 1–6 |
| cardShark | 牌桌恶棍 | 80 | 90 | 9 | 14 | 远程 1.5s、掉 12 金币 |
| swarmling | 虫群幼体 | 18 | 155 | 5 | 9 | 成群 6–10 |
| leaper | 跃击者 | 58 | 110 | 10 | 13 | 每 3s 跃击 120px |
| lampkiller | 熄灯者 | 48 | 95 | 10 | 12 | 远程打灵火，靠近 120px 跃 90px 逃 1.2s |
| bannerman | 持旗手 | 75 | 85 | 8 | 14 | 圈内进度 −25%/s |
| hexpriest | 咒术祭司 | 60 | 75 | 7 | 12 | 命中叠咒痕（上限 5） |
| spireCultist | 尖塔信徒 | 28 | — | 6 | — | 牌组：意图 仪式→攻击 6 |
| mawBeast | 巨口兽 | 42 | — | 11 | — | 牌组：攻击 11 / 格挡 6 |
| knifeThrower | 投刃贼 | 30 | — | 7×2 | — | 牌组：攻击 7×2 / 弃 1 牌 |

- `EnemyDef` 增加可选字段：`shieldPct?: number`（护盾上限比例）、`armor?: number`（固定减伤）、`attackRange?: number`、`attackInterval?: number`、`behavior?: 'default' | 'runner' | 'sapper' | 'scavenger' | 'hound' | 'gunner' | 'dice' | 'swarm' | 'leaper' | 'lampkiller' | 'bannerman' | 'hexpriest'`；缺省 `'default'`（旧 9 种不受影响）。牌组敌人（`spireCultist/mawBeast/knifeThrower`）只在 `config.deck.enemies` 中使用，也可作为 `EnemyType` 出现在 `config.enemies`（供牌组普通战渲染），但 `deck` 模式战斗只读 `config.deck.enemies`。
- 默认 `enemies` 数组：`createDefaultGameConfig` 可保持旧 9 种不变（兼容旧测试），新类型通过 `DEFAULT_ENEMY_LIBRARY` 在编辑器“添加敌人”时可选、在模板 `build()` 中按需追加到 `config.enemies`；`normalizeGameConfig` 对 `enemies[].behavior` 做白名单校验（非法回退 `'default'`）。

### 5.2 新首领（`types.ts` `BossKind` + `schema.ts` 默认 `bosses`）

`BossKind` 新增 7：`eliteking` 精英之王、`houndmaster` 猎场主·犬王、`dealerking` 庄家·无面荷官、`archivist` 典藏长·伊瑟琳、`bellkeeper` 钟楼夫人·薇拉、`spirelord` 尖塔之主·奥瑞恩、`ramking` 破城之王·格罗姆。数值与招式见第 21 轮附录 B；新增 `BossDef` 可选字段：`phases?: BossPhaseDef[]`（阶段 2 招式参数，`speedMul`/`hasteMul`/`extraMoves`）、`intents / phaseIntents`（仅牌组 Boss 由 `config.deck.bosses` 承载）。`BossDef` 默认模板中 7 位新王不加入旧配置（保持旧配置 `bosses` 不变），模板 `build()` 通过 `ensureBoss(config, 'ramking')` 追加；`normalizeGameConfig` 对 `bosses[].kind` 白名单接受新 7 种。

### 5.3 精英词缀扩展（`affixes.ts` 5 → 8）

| id | 名称 | 类别 | 效果 | 数值 |
| --- | --- | --- | --- | --- |
| frostRing | 冰环 | control | 0.8s 预警 → 90 半径冻结 1.2s | 冷却 12s |
| mortar | 投石 | offense | 0.9s 前摇 → 3 发固定落点 70 半径、1.2× 伤害 | 冷却 6s |
| regen | 再生 | defense | 每秒 2% 最大生命，受击中断 3s | — |

现有 5 条归类：爆裂（offense）、狂怒（offense）、迅捷（offense）、护盾（defense）、分裂（control）。`AFFIX_META: Record<affixId, { name, category: 'offense'|'defense'|'control', desc }>`。

---

## 六、`ControlPrefs` 新增（`prefs.ts`，本地偏好，不进 `GameConfig`）

| 字段 | 类型 | 默认 | 范围 | 设置项标签/提示 | 接入点 |
| --- | --- | --- | --- | --- | --- |
| hitStop | bool | true | — | 打击停顿（开关） | `simulate` 时间缩放 |
| hitStopScale | number | 1 | 0–1.5 | 打击停顿时长倍率 | 同上 |
| damageNumbers | select | 'all' | all/crit/off | 伤害数字显示：全部 / 仅暴击 / 关闭 | `spawnDamageNumber` |
| shakeScale | number | 1 | 0–1.5 | 屏震强度 | `addShake`（`reducedMotion` 时仍为 0） |
| aimAssist | number | 0.6 | 0–1 | 辅助瞄准强度（触控/手柄） | `pickAimTarget` |
| touchDeadzone | number | 0.1 | 0.05–0.25 | 摇杆死区 | 触控摇杆输入 |
| touchJoystickMode | select | 'floating' | floating/fixed | 摇杆模式：浮动 / 固定 | 触控摇杆 |
| touchHaptic | bool | true | — | 触控震动反馈 | 命中/受伤时 `navigator.vibrate` |
| gamepadSensitivity | number | 1 | 0.5–1.5 | 手柄灵敏度 | 右摇杆/移动 |
| gamepadVibrateStrength | number | 0.7 | 0–1 | 手柄震动强度 | `pulseGamepad` |
| gamepadInnerDeadzone | number | 0.08 | 0.04–0.2 | 手柄内死区 | `readGamepad` 径向死区 |

- 归一化在 `normalizeControlPrefs`（现有）里按表 clamp；设置页（`boot.ts` 的局内设置弹层）新增 6 个控件：打击停顿、屏震强度、伤害数字、辅助瞄准、摇杆模式/死区、手柄灵敏度/震动。
- `prefersTouchControls` 的自动识别逻辑（上一批未提交改动）保持不变，并在其测试旁补 `aimAssist` 仅对触控/手柄生效的断言。

---

## 七、校验与自动修复规则汇总（新增代码建议放 `src/game/rule-meta.ts` + `validate.ts` 调用）

1. **范围校验（E）**：`RULE_FIELD_META` 中带 `min/max` 的字段（仅 `enabled` 的组）越界 → `ConfigIssue { section:'rules', level:'error', path:'rules.<group>.<field>', message }`。`ConfigIssue` 若无 `path` 字段则新增可选 `path?: string`（向后兼容）。
2. **枚举校验（E）**：`select/multiSelect` 值不在 `options` 白名单。
3. **列表校验（E）**：长度、升序、每项范围；`rarityTier*` 和为 100；`affixCountByRarity` 长度 5 非降序；`upgradeCostPct/upgradeDamageMul/upgradeRangeBonus` 长度 = `maxLevel − 1`。
4. **跨字段校验**：`RULE_CROSS_CHECKS`（如 `bossMinRarity ≤ finalBossMinRarity`、`betMin < betMax`、`winPayout < blackjackPayout`、`surrenderLowMax < 20`、`eliteFloors/campFloors` 与 `bossFloor` 关系、`checkpoints < segments`、`bossAtSegment ≤ segments`、`tokenWarnTime < tokenInterval`、`tierStacks` 升序 ≤ `maxStacks`、`rankS > rankA > rankB > rankC`、`weights` 和 100、`noHitPartialScore ≤ weightNoHit`、`eliteSurgeAtPct ∉ supplyAtPct`、`targetScore/scorePerSecond < captureTimeLimit`（W）、`hpGrowthPerWave ≥ 1` 等）。
5. **警告（W）**：不阻止导出，只在体检显示（如「防御塔数量为 0」「同屏敌人上限 >60」「目标分数在时限内不可能达到」「剑走偏锋的幸运软上限为 0」）。
6. **`autoFixGameConfig`**：对每个 `enabled` 组按元数据 `clamp(min,max)` + 列表修复（去重/排序/截断/补默认）；跨字段用 `RULE_CROSS_CHECKS` 的 fix 回调（如 `betMin > betMax` 时 `betMax = betMin + 10`；权重和 ≠100 时按比例归一化并取整到最后一个字段）。修复后再跑一次校验，返回 `fixed` 列表（现有 `AutoFixResult` 结构不变，issues 里能看出已修复）。
7. **测试**：`tests/rules-fields.test.mjs`（新增）：每组默认值存在且通过校验；每个带 min/max 字段越界必报 E；每对互斥字段报错；`autoFix` 后 0 错误；`randomizeGameplay` 后各项仍在范围；旧 v5 配置迁移 v6 后 `enabled` 全 false 且校验 0 误差；`RULE_FIELD_META` 覆盖所有字段（`Object.keys(DEFAULT_RULE_GROUPS[g])` 与 meta 一致，除只读/隐藏字段白名单）。

---

## 八、v5 → v6 迁移与类型清单（`schema.ts`）

- `CURRENT_GAME_VERSION = 6`；`migrateGameConfig` v5→v6：为 `rules` 补 18 组默认值（若原配置已有部分组则逐组浅合并）、`meta.templateId ?? ''`、`meta.templateVersion ?? 1`、`deck = DEFAULT_DECK_CONTENT`（深拷贝）。迁移为纯增量，不改旧字段值。
- 新增类型：`RuleGroupId`（18）、`RuleBoonKey`（72）、`EnemyType` +16（16 个新 id）、`BossKind` +7、`GameState` +3（`'gamble' | 'camp' | 'deck'`）、`DeckCardDef/DeckEnemyDef/DeckIntent/DeckBossDef/DeckContent`、`AFFIX_META`、`TOWER_KINDS`、`GAMBLE_SYMBOLS`、`CURSE_DEFS`、`ENDLESS_CYCLE_MODIFIERS`、`TWIN_BOSS_ENCOUNTERS`、`DECK_ASCENSION`、`RULE_GROUPS`、`RULE_FIELD_META`。
- 新增/修改文件（实现期）：`types.ts`、`modes.ts`（DEFAULT_RULE_GROUPS 引用、新 mode `gamble`/`deck` 的 `GAMEPLAY_MODES` 条目）、`schema.ts`、`rule-meta.ts`（新）、`validate.ts`、`presets.ts`、`towers.ts`（新）、`extraction.ts`（新）、`gamble.ts`（新）、`deck.ts`（新）、`curse.ts`（新）、`affixes.ts`、`events.ts`、`progression.ts`、`game.ts`、`ui.ts`、`html-export.ts`（说明文案）、`prefs.ts`、`boot.ts`、`editor.ts`、`studio.ts`（卡片），`templates.ts`、`examples.ts`。

---

## 九、本轮结论与遗留

- 本轮定稿了 18 个规则组约 250 个字段（含布尔/列表/权重对象）的名称、类型、默认值、范围、校验与编辑器入口，以及 `RuleBoonKey` 72 个与 11 个 `ControlPrefs` 字段；平铺 vs 分组的取舍采用“旧平铺不动 + 新分组双闸门”，可直接消除第 20 轮审计的 R3（默认开关外溢）并降低 `normalizeGameConfig` 膨胀。
- 遗留到第 23 轮核对：gamble 21 点赔率/收手赔率与第 02 轮文档的一致性；extraction 读条/背包/保险字段与第 03 轮 12 条字段建议的逐条对照；tower 经济数值与第 04 轮表格的逐项对照；deck 起始牌组/卡池/进阶条目与第 01 轮文档核对；curse 8 条的倍率是否与第 12 轮一致；以及第 16 轮触摸/手柄偏好名称是否已在第 16 轮文档出现差异。
