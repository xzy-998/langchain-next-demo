# 第 18 轮：模板系统与低代码配置设计专题（模板差异化 / 配置 schema 演进 / 迁移与校验）

- 调研时间：2026-12-26 17:58（调研阶段第 18 轮）
- 对应范围：`src/game/schema.ts`（`CURRENT_GAME_VERSION`、迁移、默认配置与规范化）、`src/game/types.ts`（`GameConfig`/`ModeRules`/`GameTemplate` 相关）、`src/game/validate.ts`、`src/game/presets.ts`、`src/studio/templates.ts`（16 个模板）、`src/studio/examples.ts`、`src/editor/editor.ts`
- 检索关键词：`JSON schema versioning migration best practices config schema evolution backward compatibility`、`data-driven game design architecture data definitions validation defaults modding`、`Zod schema validation default values migrations auto-fix invalid config TypeScript pattern`、`low-code game builder template system preset configuration form generation schema-driven UI`
- 现状基线（读代码确认，供后续落地对照）：
  - 配置版本 `CURRENT_GAME_VERSION = 5`（`src/game/schema.ts:33`）；`GameConfig` 顶层为 `version, meta, theme, player, scaling, enemies, bosses, waves, boons, loot, rules`（`createDefaultGameConfig` 约 1013 行，`normalizeGameConfig` 约 1383 行、返回 1622 行）。
  - 迁移：`migrateGameConfig(raw)`（1292–1376 行）是一条按 `rawVersion` 逐段（<2、<3、<4、<5）手工补字段的函数；缺 version 时按 1 处理；之后再 `normalizeGameConfig`。没有独立的迁移步骤表、没有逐版本测试夹具、没有 `fromVersion` 返回。
  - 校验：`validateGameConfig(config)` 返回 `ConfigIssue[]`，分区 `meta | rules | player | scaling | enemies | bosses | waves | boons | loot`，严重级别 `error | warn`；`autoFixGameConfig(input)` 返回 `{ config, issues, ... }`（`AutoFixResult`，187–212 行）。`summarizeIssues` 统计错误/警告数。
  - 规则：`ModeRules`（`types.ts:318` 起）是一个约 60 个字段的扁平对象（10 个玩法模式共享），默认值在 `DEFAULT_MODE_RULES`（`modes.ts:177`），另有 `GAMEPLAY_MODES`（10 种）、`COMBAT_STYLES`（5 种）等定义。
  - 预设：`RULE_PRESETS` 三档 `balanced | relaxed | hardcore`，`applyRulePreset(config, presetId, templateId?)`，`randomizeGameplay(config, rng)`。
  - 模板：`GAME_TEMPLATES` 16 项（`blank` + 15 个主题模板，`TemplateId` 联合类型）；`GameTemplate = { id, name, tagline, description, glyph, highlights, mode, build(options) }`。各 `buildXxx` 全部从 `createDefaultGameConfig()` 起步，再 `Object.assign(config.player / scaling / loot, …)`、`applyRules(config, mode, patch)`、替换 `config.waves`、挑部分 `config.boons`、改 `meta` 文案与 `theme`；共享同一套敌人类型、首领、恩赐池与装备系统。这是“16 个模板像一个模子刻出来”的结构性根源（第 20 轮会逐模板展开）。
  - 编辑器：`src/editor/editor.ts` 的分区面板是手写的（规则面板等），新增字段需要在多处同步（类型、默认值、迁移、校验、编辑器、HTML 导出说明、文档）；没有规则字段元数据表。
  - 缺口：模板没有能力清单/专属内容/版本号；`ModeRules` 扁平且无元数据；迁移无步骤化与逐版本夹具；校验分区没有 template/examples；示例与模板的绑定关系未在数据结构里声明（现有 5 个内置示例）。

## 一、来源清单

- [如何为 JSON Schema 实现语义化版本控制并校验配置数据的版本兼容性 — 火山引擎](https://www.volcengine.com/article/136370)
- [schema-versioning.md（URL/URI 版本化、目录版本化）— CoPilot-For-Consensus](https://github.com/Alan-Jowett/CoPilot-For-Consensus/blob/5069807169e9ee5f4706edb4a476f24cb8ffcee1/docs/schemas/schema-versioning.md)
- [ADR-0024：配置 schema 版本策略 — NewsSentry](https://github.com/XucroYuri/NewsSentry/blob/b7d24b54e9f64ba58b1419c3b231b3716fbe3f57/docs/adr/adr-0024.md)
- [Add semantic version to configuration JSON schema（PR #765）— awslabs/palace](https://github.com/awslabs/palace/pull/765)
- [pyrmute 0.4.0（Pydantic 迁移链与 schema diff）— PyPI](https://pypi.org/project/pyrmute/0.4.0/)
- [@pasblin/versioned-json（versionField 与迁移）— npm](https://www.npmjs.com/package/@pasblin/versioned-json?activeTab=versions)
- [andvari 0.6.0（确定性 schema diff 与迁移脚手架）— PyPI](https://pypi.org/project/andvari/0.6.0/)
- [版本化 schema + 历史严格 schema + 隔离损坏数据（Zod 实践）— 鸿蒙心迹](https://ai6s.net/6abf455005257b0857145e82.html)
- [zod-migrations（schema 迁移链与默认值）— Socket](https://socket.dev/npm/package/zod-migrations/files/0.1.23/README.md)
- [@tonerow/zod-migrate — npm](https://www.npmjs.com/package/@tonerow/zod-migrate?activeTab=versions)
- [zod-file（version + migrations + default 回退）— npm](https://www.npmjs.com/package/zod-file/v/0.1.0?activeTab=readme)
- [Default Values & Nullability（默认值的单一事实来源）— Cherry Studio 文档](https://atomgit.com/ffffender/cherry-studio/blob/main/docs/references/data/best-practice-default-values-and-nullability.md)
- [Zod 4 `.partial()` Applies Defaults — RAITHub](https://www.raithub.com/blog/zod-4-partial-keeps-default-values)
- [Data and Config Pipeline — Spreadsheets to Game — lihfolk-cy/v2-vault](https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/17%20Pipelines/Data%20and%20Config%20Pipeline%20-%20Spreadsheets%20to%20Game.md)
- [unity-data-driven 技能指南 — Nice-Wolf-Studio](https://github.com/nice-wolf-studio/unity-claude-skills/blob/a149d3e995420432f52b0899092daa4b069f441f/skills/unity-game-loop/SKILL.md)
- [Data-Driven Design in Unreal Engine — quodsoler/unreal-engine-skills](https://github.com/quodsoler/unreal-engine-skills/blob/f3742d7b688690810df369802b90430324e380b9/skills/ue-data-assets-tables/references/data-driven-design.md)
- [Building Scalable Data-Driven Gameplay Architecture In UE5 — 80.lv](https://80.lv/articles/building-scaleable-data-driven-gameplay-architecture-in-ue5-using-c)
- [Thinking in Hiro（定义与状态分离、Personalizer 覆盖管线）— Heroic Labs](https://heroiclabs.com/docs/hiro/concepts/introduction/thinking-in-hiro/)
- [组合式游戏机制架构（组件 schema ID、版本、稳定字段 ID、默认值、迁移函数、热重载）— EVEngine](https://raw.githubusercontent.com/EVEngine/EVEngine/refs/heads/main/docs/dev/%E7%BB%84%E5%90%88%E5%BC%8F%E6%B8%B8%E6%88%8F%E6%9C%BA%E5%88%B6%E6%9E%B6%E6%9E%84.md)
- [Spreadsheet Rules to Data-Driven Game Prototype — Seele](https://www.seeles.ai/resources/blogs/how-to-turn-spreadsheet-game-rules-into-a-playable-data-driven-game-prototype-with-ai)
- [project-forge（Starter System Bundles 模板包与命令式构建）— GitHub](https://github.com/Tristan578/project-forge)
- [AIVERSE Game wizard（WizardSpec / game_make_options / game_make_plan）— GitHub](https://raw.githubusercontent.com/chromealex/AIVERSE/refs/heads/main/docs/game-wizard.md)
- [Web3D 无代码交互设计统一模型与同构双视图（CN121560308B）— Google Patents](https://patents.google.com/patent/CN121560308B/en)
- [星火编辑器：类型编辑器使用指南（类型继承、字段、默认值、模板）](https://doc.sce.xd.com/Manual/TriggerEditor/Advanced/TypeEditor/)
- [dsh-inputbox-game DESIGN.md（纯 JSON 关卡、无代码执行、调色板 + 预览 + 参数面板）— GitHub](https://github.com/Xingkong42/dsh-inputbox-game/blob/main/DESIGN.md)

## 二、配置 schema 的版本化与迁移

- 两种版本识别流派：① 配置内显式 `version` / `schemaVersion` 字段（整数或 semver），完整校验前先校验版本；② 在 schema URI/`$id` 里嵌入不可变版本（如 `.../schemas/config/0.1.0/...`、`schemas/v1/`、`urn:...:0.1.0`），每个历史版本永久可解析。
- 兼容规则（广泛共识）：
  - **向后兼容（minor/patch）**：新增可选字段、放宽约束、增加枚举值、纯文档变更。
  - **破坏性（新 major）**：删除/重命名字段或枚举值、改变类型、收紧约束、可选改为必填。必填字段的晋升流程应是“先可选 → 标记弃用过渡期（示例约 6 个月）→ 下个 major 才必填”。
  - 待删除 schema 标 `deprecated: true`；解析端对未知字段保持宽容（`additionalProperties: true`），新可选字段不会让旧读取方报错。
  - 已发布的版本目录/schema 文件**不可修改**。
- 迁移实践：
  - 纯前向迁移 `v(n) → v(n+1)`，自动串联从任意旧版本到最新；不跳步；注册表缺少某一步应在构建/启动时报错。
  - 迁移输出必须能通过目标 schema 校验（迁移后再校验；失败时问题指向迁移函数）；双向/降级迁移便于回滚；`ConfigMigrator` 风格的部分更新保留未触碰的键。
  - 没有版本字段的旧数据：`assumeVersion` 指定历史起点，`minSupportedVersion` 软淘汰，`strictSource` 捕获畸形旧结构。
  - 工具参考（不引入依赖，借鉴思路）：pyrmute 自动迁移链 + schema diff/导出；andvari 确定性 diff 与严重级别（required→breaking、类型放宽→compatible、新增枚举值→warning）与迁移脚手架；versioned-json 的 `versionField` 可配置（避免与业务 `version` 冲突）。
  - 测试：回归、迁移、兼容性、逐版本 schema 校验；配置到 schema 的版本映射要显式；schema 变更不一定发版，应用发版可固定 schema 版本。
- 历史严格 schema 的 TS/Zod 经验（我们手写校验也可照搬）：
  - 不要把 `.optional()` 堆在当前 schema 上，而是每个历史版本一个严格 schema；流程 `identify(raw)`（逐版本 safeParse 得到版本）→ 纯函数 `migrateVn` → 用当前 schema 再校验一次，失败抛 `MIGRATION_OUTPUT_INVALID`。
  - 连自身旧 schema 都通不过的损坏数据进入**隔离区**，不要强行 clamp/coerce；默认值只填补“明确允许缺失”的字段，默认值不是所有错误的消音器。
  - 返回 `fromVersion` 等元信息用于审计。
  - 最大坑：类型定义与 schema 漂移——必须同步改；每个破坏性变更都要有迁移条目。
  - 默认值单一事实来源：避免在多个 schema（Create/Update/Entity）各自 `.default()` 导致输入输出不对称、绕过迁移路径；Zod 4 的 `.partial()` 会保留并应用 `.default()`，做 PATCH 时会把默认值写进存量记录。
- 我们的现状对照：`CURRENT_GAME_VERSION = 5` + 单函数 `migrateGameConfig` 已是前向迁移雏形，但缺步骤化、逐版本夹具、`fromVersion` 元信息、迁移后显式再校验（`normalizeGameConfig` 承担了部分）；后续 v6 应改为 `MIGRATIONS` 步骤表 + `runMigrations(raw)` + 逐版本测试夹具。

## 三、数据驱动设计：定义与状态分离、稳定 ID、校验

- **定义（data definitions）与运行状态（player state）分离**：配置/表数据描述“存在什么”（物品、规则、价格），玩家状态描述“这一局发生了什么”；两者不要混写在同一结构里。
- 稳定 ID：小写、永不随显示名变化；显示名与 ID 分开（改名不破坏引用）；带类型的列名（`power:int`、`rarity:enum(...)`、`icon:asset`）便于校验器检查；注释列以 `#` 开头、导出时丢弃。
- 校验清单：
  - 重复 ID、枚举拼写错误、缺失资源引用、概率之和不为 1、除零数值。
  - 错误信息必须指明行/字段，而不是笼统“数据无效”；**不要静默把缺失值替换成 0**（除非明确、可见且有记录）。
  - 测试：至少 1 条合法行 + 故意非法用例（空 ID、负花费、未知动作、重复 ID、悬空引用）；跨文件引用检查。
- 管线：表格/JSON → 校验 → 派生计算列 → 生成类型化数据 → 安全安装 → 读回并与源比对（diff）。
- 类型化生成（Charon 等）避免 `data["X"]["stats"]["hp"]` 这类字符串查找与过期魔法字符串；CI 每次提交做数据 diff 与校验。
- 分工：程序员定 schema（结构/类型），策划/用户定值（编辑器/JSON），程序负责加载。Hiro：配置即 JSON + 合理默认值，用 Personalizer 中间件管线逐层覆盖（后层覆盖前层）。
- 默认与夹取集中在子系统层（UE5 的分层模型：表现 → 变换 → 校验 → 编排 → 接口），从单一 `UDataDefinition` 读取；默认值必须“开箱即用”，并且默认/夹取/合并的语义可追踪。
- 覆盖链（override layering）：基础行 + DLC/平台覆盖；我们的对应物是 **默认配置 → 模板 build → 规则预设 → 用户编辑器修改 → 每日/挑战词缀 → 运行时修正**，每层只覆盖自己负责的字段，后层覆盖前层，最终经 `validateGameConfig` 校验并持久化。
- 编辑器元数据（EVEngine）：字段名、类型、默认值、描述、数值范围、枚举/标志、引用目标、资源路径类型、数组/对象/变体/可选、编辑器提示（只读、运行时可改、需重建）、带路径与错误码的结构化校验错误。把这些做成元数据表，就能同时驱动校验、预设、随机化、编辑器渲染与文档。

## 四、低代码构建器与 schema 驱动 UI

- 声明式构建：AIVERSE 的 `WizardSpec`（题材、类型、关卡、地图预设、货币/商店/升级、外观/调色板）从回答 + 种子确定性地生成完整项目；配套 `game_make_options`（枚举可选值）、`game_make_plan`（干跑预览）、`rules_schema` 数据块。
- 统一模型 + 同构双视图（CN121560308B）：单一的声明式逻辑模型作为唯一数据源，表单视图与蓝图视图双向实时同步、切换无损；并内置预设模板快速复用逻辑组。
- 类型驱动的数据编辑器（星火编辑器类型编辑器）：自定义节点类别、类型继承父类型、字段类型（string/number/link/enum/struct）、数组维度、模板级默认值——本质是“schema 编辑器自动生成数据表/表单”。
- 纯 JSON 关卡（dsh-inputbox-game）：不执行代码、安全可校验；配套参数面板 + 元素面板 + 预览画布。
- project-forge：11 套 Starter System Bundles（5 个 3D + 6 个 2D）作为打包好的系统配置，命令驱动（每个操作一条 JSON 命令）。
- 对模板系统的含义：
  - 模板 = 声明式的配置包（基础配置 + 专属规则值 + 专属内容引用 + 主题/文案），由同一构建器确定性生成，避免每个模板复制粘贴整段 build 代码。
  - 模板应该带一份**能力/功能清单**，编辑器和校验器据此决定显示哪些面板、需要哪些字段、哪些字段必填。
  - 模板选择页展示的 `highlights` 应来自模板实际声明的专属内容，而不是手写文案。

## 五、模板差异化：从“换皮”到“换玩法”

- 同质化的结构根源（对照我们现有实现）：16 个模板都从同一个默认配置起步，只改数值（player/scaling/loot）、规则开关与波次表，再换主题与文案；玩家每一步操作（移动、普攻、Q、E、闪避）与成长路径（波次 → 三选一恩赐 → 装备）在所有模板中完全一致。
- 差异化的六个层面（从弱到强）：
  1. **数值/主题差异**：同一玩法换皮、改难度曲线与配色（最弱，易同质化）。
  2. **规则开关差异**：同一引擎加开关（如现有 `towerCount`、`survivalSeconds`），玩家动作未变。
  3. **专属内容差异**：该模板专属的敌人、首领、恩赐、事件、装备/卡牌/骰子/塔种。
  4. **专属经济差异**：金币的来源与出口不同（建塔/押注/撤离/抽牌/试炼倍率）。
  5. **专属胜负条件差异**：守护核心/存活 90 秒/撤离/完成契约/爬塔。
  6. **专属核心动词差异**：玩家每一波都在做一个其他模板没有做的决策（建塔选位与升级、押注与收手、搜刮读条与撤离、抽牌出牌与能量分配、选诅咒与试炼等级、切目标与双王令牌……）。——用户要的“每个模板都有自己独立的特色”就是第 4–6 层。
- 设计准则：
  - 每个模板必须能用一句话说清“**只有这个模板才需要做的决策**”（signature verb）；写不出来就还是换皮。
  - 共享核心循环（移动/攻击/技能/拾取）没问题，但每个模板要有 1 个支柱机制 + 2–4 个专属内容 + 1 套专属经济/胜负条件；其余差异（主题、剧情、敌人组合）围绕支柱服务。
  - 专属恩赐/卡牌/骰子等要真正影响决策（第 09 轮：构筑分化、风险换收益），而不是纯数值加成。
  - 模板数量控制：17–18 个主题模板 + 空白即可；宁缺毋滥，每个模板的“一句话怪点”不得重复。
  - 引擎侧用通用扩展点（事件钩子、模式状态机、规则字段组、专属内容表）承载差异，而不是在每个机制里堆 `if (templateId === 'xxx')`；模板差异落在数据（规则值 + 内容引用 + 能力清单），共享逻辑留在引擎。
  - 模板更新要**版本化**（`templateVersion`）：已保存项目记录生成时的模板版本，模板后续改数值不悄悄改变用户旧作品。

## 六、常见设计陷阱

1. **模板只改数值与主题**：玩家在不同模板做同一套动作 → 同质化体感（当前核心问题）。
2. **`if (templateId === …)` 写进引擎核心**：模板越多分支越乱、测试组合爆炸；用规则字段/能力清单/数据驱动。
3. **扁平规则对象无元数据**：新增字段要改 6 处（类型、默认、迁移、校验、编辑器、文档），漏一处就漂移；没有范围/描述/分组就难渲染编辑器。
4. **迁移函数是长 if 链**：版本一多不可读、跳版本无保护、无逐版本夹具；某一步写错会静默丢数据。
5. **迁移后不再校验**：迁移输出不符合当前 schema，加载时才炸或悄悄使用脏数据。
6. **默认值多处重复**：`createDefaultGameConfig`、`DEFAULT_MODE_RULES`、模板、编辑器各自写默认，慢慢不一致。
7. **静默零填充/静默回退**：缺失的波次、数量、枚举拼错被悄悄变成 0/默认值，问题被藏起来；应 error/warn 并指明字段。
8. **校验与规范化顺序打架**：validate 认为合法但 normalize 把字段丢掉，或 autoFix 改了用户没看到的字段且不报告。
9. **未知字段被丢弃**：导入新版本配置到旧应用时丢数据；应提示版本过高或保留未知字段。
10. **模板/示例数量虚胖**：多个模板共享同一支柱机制、示例只是换皮；用户一眼看出“一个模板刻出来的”。
11. **编辑器与 schema 不同步**：新规则字段不出现在编辑器里，用户无法配置。
12. **示例不校验/不可通关**：内置示例过不了 `validateGameConfig` 或开局即卡死（第 13 轮：每波保底与可完成性）。
13. **概率/权重不归一**：掉落权重、稀有度权重、词缀池改了不加和校验，造成空池或永远某一项。
14. **共享数组引用被模板修改**：多个 build 共享同一默认对象/数组，一个模板的修改污染另一个（现有 `cloneWave` 已注意，但新增专属内容时仍需小心）。

## 七、对《余烬裂隙》的落地建议

### A. Schema v6 与迁移步骤化

- 新规则字段（第 04、10、12、13、14、16、17 轮汇总）需要一次 schema 升版：`CURRENT_GAME_VERSION: 5 → 6`。
- 把 `migrateGameConfig` 拆为纯步骤表，便于测试与审计：
  ```ts
  const MIGRATIONS: Array<{ from: number; to: number; migrate(raw: UnknownRecord): UnknownRecord }> = [
    { from: 1, to: 2, migrate: migrateV1ToV2 },
    { from: 2, to: 3, migrate: migrateV2ToV3 },
    { from: 3, to: 4, migrate: migrateV3ToV4 },
    { from: 4, to: 5, migrate: migrateV4ToV5 },
    { from: 5, to: 6, migrate: migrateV5ToV6 },
  ];
  ```
  - `runMigrations(raw)`：`version` 缺失按 1；从 `version` 起按顺序找 `from === current` 的步骤执行（不允许跳过）；若 `version > CURRENT_GAME_VERSION` 抛/返回“配置版本过高”错误（导入时提示用户升级应用）；迁移后 `normalizeGameConfig` 再校验一次；返回值附带 `fromVersion`（如 `{ config, fromVersion }`）。
  - `migrateV5ToV6`：对所有新规则字段补默认值（`modeRules` 补 `towerPath: 'direct'`、`eliteAffixRules`、`curseTrial`、`wavePacing`、`luckSoftCap`、`aimAssist` 等），不动已有字段；对旧 `mode: 'defense'` 保持 `towerPath: 'direct'` 以兼容现有行为。
  - `normalizeGameConfig` 中集中做所有默认/夹取（唯一事实来源），`DEFAULT_MODE_RULES` 与 `createDefaultGameConfig` 不再各自重复字面量。
- 逐版本夹具测试：在 `tests/fixtures/`（或测试内的常量）中保存 v1–v5 的最小合法配置（可从现有迁移逻辑反推），测试 `runMigrations` 每一步输出可被 `normalizeGameConfig` 与 `validateGameConfig` 通过且无 error；对同一 v5 夹具在改造前后的输出做 deepEqual（回归保护）。
- 导入/导出：JSON 导出包含 `version`；导入时 `version > CURRENT_GAME_VERSION` 明确报错（“配置来自更新版本”）；`version < CURRENT` 自动迁移并提示“已从 vN 升级到 v6”；迁移后仍可被 `validateGameConfig` 检查。

### B. 规则字段元数据表（单一事实来源）

- 新增 `src/game/rule-meta.ts`：`RULE_FIELD_META: Record<keyof ModeRules, { label: string; group: RuleGroup; type: 'number'|'boolean'|'enum'|'string'|'array'; min?: number; max?: number; step?: number; options?: string[]; description: string; since: number; default: unknown; templateTags?: string[] }>`。
  - `RuleGroup`: `'global' | 'wave' | 'tower' | 'elite' | 'curse' | 'draft' | 'endless' | 'challenge' | 'survival' | 'escort' | 'capture' | 'bounty' | 'boss' | 'gamble' | 'deck' | 'extraction' | 'input' | 'loot'`，用于编辑器分组、校验分区信息与文档生成。
  - 测试：`RULE_FIELD_META` 的键集合与 `DEFAULT_MODE_RULES` 的键集合完全一致（新增字段漏元数据会挂测试）；每个 `type: 'number'` 的 `min ≤ default ≤ max`；每个 enum 的 `default` 在 `options` 内。
- `validateGameConfig` 的 `rules` 分区改为部分由元数据驱动（范围、枚举、布尔类型），保留自定义跨字段规则（如 `towerSpotCount` 与地图容量、`challengeSeconds` 与波次总数）。
- `autoFixGameConfig` 用元数据夹取/回退，并在 `issues` 里返回修复项（保留现有 `AutoFixResult` 结构）。
- `randomizeGameplay`、`applyRulePreset` 从元数据读 min/max/options，避免第 5 处硬编码。
- 编辑器：规则面板按 `group` 分组显示新字段（塔防、命运赌坊、尖塔牌组、试炼、波次节奏等），新字段加“模板专属”徽标（由模板 `features` 决定）。

### C. 模板清单扩展（`GameTemplate`）

- 在 `src/studio/templates.ts` 的 `GameTemplate` 上新增：
  - `version: number`（模板内容版本，初始 1；模板数值/波次调整时递增）。
  - `pillar: TemplatePillar`（如 `'standard' | 'tower' | 'extraction' | 'gamble' | 'deck' | 'horde' | 'bossrush' | 'survival' | 'bounty' | 'escort' | 'capture' | 'draft' | 'challenge' | 'endless' | 'twinboss' | 'elite' | 'curse'`）。
  - `signature: string`（一句话写清“只有这个模板才做的决策”，如塔防：“在出怪路径旁选位建塔、升级并决定索敌优先级”）。
  - `features: FeatureId[]`（能力清单：`'towerBuild' | 'towerPath' | 'extraction' | 'gamble' | 'deck' | 'killRush' | 'curseTrial' | 'twinBoss' | 'eliteSlayer' | 'survivalTimeline' | 'escortPush' | 'captureZones' | 'wishGate' | 'timeRating' | 'endlessCycles' | 'dailySeed' | 'bossBlessing' | …`），校验器可检查 `features` 与 `rules` 一致性（如声明 `deck` 则 `rules.deck*` 必须开启）。
  - `example: { title: string; tagline: string; description: string; coverGlyph?: string }` 或直接由 `examples.ts` 按 `templateId` 绑定；确保每个模板至少 1 个内置示例。
  - `recommendedPreset: RulePresetId`（默认 `balanced`）。
- 在 `build` 产物 `meta` 中写入 `templateId` 与 `templateVersion`（`GameMeta` 可选字段，缺省视为 `'standard'` / 0），旧配置迁移时补默认。
- 抽出共享助手减少 build 贴代码：`applyPlayer(config, patch)`、`applyScaling`、`applyLoot`、`applyRulesPatch`、`cloneBoons`、`pickEnemies`、`makeExclusiveBoons`、`themeFor(templateId)`、`storyFor(templateId)`；每个 build 只写本模板的差异（规则值 + 专属内容 + 波次 + 文案）。
- 17 个主题模板 + 空白（按 00-plan 的编号）：现有 15 个逐一升级为“支柱机制 + 专属内容 + 专属经济/胜负条件”，新增 16 命运赌坊（gamble）与 17 尖塔牌组（deck），再加 18 空白。各模板的映射、专属恩赐、敌人/首领在第 21 轮给出完整表。
- 模板选择页与示例：卡片显示 `signature` 与 `highlights`（由 `features` 生成关键标签：如“建塔/选位/升级”“押注/收手/爆牌”“抽牌/能量/意图”），并直接提供“用此模板创建”与“试玩示例”。

### D. 示例与校验

- `src/studio/examples.ts`：从现有 5 个示例扩展到 **17 个模板示例 + 现有自定义示例**；每个示例由对应模板 build 生成后再做成品化调整（标题、剧情、恩赐搭配、已预设的波次），示例元数据增加 `templateId` 字段（可空）。
- 测试：遍历 `GAME_EXAMPLES`：`validateGameConfig(example.config)` 的 errors 为 0；`normalizeGameConfig` 幂等；每个示例 `meta.templateId` 指向存在的模板；每个主题模板至少有一个示例。
- 可完成性冒烟（离线、确定性）：为每个示例提供 headless 模拟（若引擎依赖 Pixi 容器，可抽出纯数值模拟或使用现有 `DebugApi`/`simulate` 的无渲染路径；至少校验波次非空、每波条目至少 1 个、敌人类型存在、首领出现在预设波次、Boss 波存在、金币经济为正）。
- `validateGameConfig` 新增分区 `template`：模板能力清单与规则一致性（如 `towerBuild` 需要 `towerPath !== 'direct'` 或有建塔点数据）；示例缺 `templateId` 仅 warn。
- 文档：根 README 与 `apps/pixi-arpg/README.md` 的“配置结构”补充 v6 新字段分组、迁移规则、模板能力清单。

### E. 自动化测试关注点

- 迁移：v1–v5 夹具全部迁移到 v6 且 `validateGameConfig` 0 error；每步 `MIGRATIONS[i].to === MIGRATIONS[i+1].from` 且首尾覆盖 1→6；v6 配置不变；未来版本（v7）被拒绝并给出明确错误；迁移后 `fromVersion` 正确。
- 元数据：`RULE_FIELD_META` 键集合 === `Object.keys(DEFAULT_MODE_RULES)`；所有 min/max/default/enum 自洽；`validateGameConfig` 能捕获每个字段越界/错误枚举（可用循环批量断言）；`autoFixGameConfig` 对每个字段的越界值都能修复并通过校验。
- 模板：16（后将 18）个 `GAME_TEMPLATES` 的 id 唯一；每个模板 `build()` 产出通过 `validateGameConfig` 0 error；`signature` 非空且互不相同；`features` 中声明的规则字段确实生效；`pillar` 互不重复（除 blank）；`meta.templateId/templateVersion` 写入正确。
- 示例：每个模板至少 1 个示例；所有示例 0 error；示例 id 唯一。
- 预设/随机化：`applyRulePreset` 对每个模板输出合法；`randomizeGameplay` 在固定种子下可复现且结果为合法配置。
- 编辑器：新规则字段能在编辑器中找到对应输入（可通过检查 DOM 或配置面板定义数组长度与字段数一致）。
- 回归：现有 45 项测试、`npx tsc --noEmit`、`npm run build`、`node scripts/check-css.mjs` 通过。
