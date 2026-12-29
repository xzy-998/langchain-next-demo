# 第 11 轮：无尽模式与难度曲线专题（循环叠加 / 指数成长 / 死亡螺旋规避）

- 调研时间：2026-12-26 08:58（调研阶段第 11 轮）
- 对应模板：无尽回廊（endless）
- 检索关键词：`Risk of Rain 2 endless loop scaling monsters HP damage design analysis`、`Diablo 3 greater rifts infinite scaling difficulty design endless mode progression analysis`、`无尽模式 设计 难度曲线 指数增长 死亡螺旋 设计分析 游戏`

## 一、来源清单

- [How Risk Of Rain Increases Difficulty Over Time — Rock Paper Shotgun](https://www.rockpapershotgun.com/risk-of-rain-difficulty)
- [Risk of Rain 2 Loop Guide — All Stages and When to Loop](https://game.lb-product.com/en/games/risk-of-rain-2/guides/risk-of-rain-2_stages-loop-guide)
- [Risk of Rain 2 Director / 难度系数 — procedural-generation-guidelines](https://github.com/depuschm/procedural-generation-guidelines/tree/main/examples/risk-of-rain-2)
- [《雨中冒险2》的难度设计是好的设计吗？— GameRes](https://www.gameres.com/880634.html)
- [雨中冒险2的核心设计分析 — 机核 GCORES](https://www.gcores.com/articles/213055)
- [Difficulty Ramping（D_21）— raduacg/game-mechanics-optimizations](https://github.com/raduacg/game-mechanics-optimizations/blob/main/D_21_difficulty_ramping.md)
- [Wave Survival（D_22，CoD 僵尸公式与 Brotato 无尽）— raduacg/game-mechanics-optimizations](https://github.com/raduacg/game-mechanics-optimizations/blob/a9879ba63aab7e464f14c3de142b90a99c3a3469/D_22_wave_survival.md)
- [Diablo 3 Greater Rift cap will stay at 150 — Blizzard Watch](https://blizzardwatch.com/2020/01/29/diablo-3-greater-rift-cap/)
- [Developer Chronicles: Rift Fishing — Icy Veins 论坛](https://www.icy-veins.com/forums/topic/28535-developer-chronicles-rift-fishing/)
- [The Endless Ending of Diablo 3 — Game Developer](https://staging.gamedeveloper.com/design/the-endless-ending-of-diablo-3)
- [Graf 2012：无尽模式分析（学术）— OvGU](http://fuzzy.cs.ovgu.de/wiki/uploads/Mitarbeiter.Held/Graf2012.pdf)
- [《枪炮、公主与勇者》开发日志：无尽模式研发 — TapTap](https://www.taptap.cn/moment/808666486674558716?group_id=1000446)
- [game design: difficulty, flow, pacing — LumaBrowser](https://raw.githubusercontent.com/amurgola/lumabrowser/fddb7c311b8e4cc0c33627d3dce6fed5ec913429/extensions/game-mode/docs/game-design-difficulty-and-pacing.md)
- [Infinite map and infinite difficulty 讨论 — Path of Exile 论坛](https://www.pathofexile.com/forum/view-thread/3810794/page)
- [Brotato Endless Mode Guide — GameGeeks](https://gamegeeks.net/games/brotato/wiki/endless-mode/)

## 二、核心循环与代表作品

- 无尽模式：在有限内容上通过**循环 + 持续缩放**延长玩法；目标从“通关”变成“撑到第几轮 / 拿多少分”。核心是让每一轮都比上一轮更难、但也更有收获，同时避免“单调数值爬升”变成无聊或死墙。
- **Risk of Rain 2**：时间驱动的难度系数，关卡循环（loop）按同一规则复利；后期敌方成长 > 玩家成长，最终拼的是位移、防御与叠乘道具。
- **Diablo 3 大秘境**：计时 + 无限层数缩放，设硬上限 150 层；后期变成装备检查而非技术检查。
- **CoD 僵尸**：回合数驱动，第 9 回合后 HP 公式 `150 + ((round−9)×100)×1.1^(round−9)`，指数成长；每 10 回合可撤离。
- **Brotato 无尽**：第 20 波后每 10 波一循环，用 endless factor 同时放大敌人 HP/伤害与商店价格（第 30 波 HP 约 +248%、第 40 波约 +1418%），收获每波衰减 20%、掉落率下降，% 生命伤害效果递减。
- **《枪炮、公主与勇者》无尽日志**：等差血量（6→8/12/18/26，再 8/14/26/46）追不上玩家构筑，改成指数（后一波是前一波的 1.x 倍）后约 30 波形成血墙；但第 21 波构筑就位后到第 30 波开始“平静无聊”，结论是“与其让玩家无聊打到 100 波，不如在最爽点后几波结束”。

## 三、关键机制拆解

### 1. 缩放公式与曲线（Risk of Rain 2）

- 难度系数随时间线性增长（约 `coeff ∝ 0.0506 × difficulty_value × time × players^0.2`）；季风难度约每分钟 +15.2%，20 分钟时敌人 HP/伤害约 +303%；多人加速（4 人约 ×1.32）。
- 敌人等级 `= 1 + (coeff − playerFactor) / 0.33`（阶梯式跳跃）；每过一关系数 ×1.15，因此“循环”不是特殊跳变，而是同一关卡步进的复利。
- 单人雨暴示例：第 6 关 30 分钟 → coeff≈8.1、等级≈23；第 11 关 60 分钟 → coeff≈28.6、等级≈85；第 16 关 90 分钟 → coeff≈82、等级封顶 99。封顶后系数继续驱动**刷怪预算与精英密度**而非纯数值。
- 经济不对称：金币随 coeff 线性增长，但宝箱价格按 `coeff^1.25` 增长 → 每轮能买的箱子越来越少，“攒钱”追不上缩放。
- 导演预算：快/慢导演每秒 `0.75 × (1 + 0.4×coeff) × (players+1)/2` 信用点；精英约 6 倍成本；Boss 导演一次性 `600 × √coeff × (1 + 山脉神龛数)`；同屏上限约 40–45；第 6 阶段起出现二阶段精英（18× 生命、6× 伤害）。
- 设计张力：玩家成长是**阶跃/随机**的（道具拾取与叠乘），敌方成长是**平滑/时间绑定**的；循环奖励百分比与乘法道具，固定数值道具后期失效；后期“不是你秒它就是它秒你”。无尽的正反馈循环没有上界 → 最终要么麻木要么死亡。

### 2. 难度增长方式（RPS 对 Risk of Rain 的总结）

- 界面每 5 分钟跳一档，但内部**每分钟**加一次，避免明显阶梯感。
- **非对称缩放**：怪物血量半指数增长（匹配道具带来的玩家输出指数增长），怪物伤害半对数增长（匹配升级带来的玩家生命对数增长），刻意避免“你能秒它它也能秒你”的一击必杀后期。
- 靠道具/升级带来“突然变强”的爆发，制造强弱交替的节奏；时间=难度同时充当压力源，逼玩家推进而不是刷经验。

### 3. 无限层数的代价（Diablo 3 大秘境）

- 大秘境 = 计时 + 无限层数缩放；层数越高敌人 HP/伤害越高、奖励越高。
- 暴雪在 2020 年把层数上限固定为 150，理由：不断攀升的难度“带来的问题多于解决的问题”，不健康；转向广度（更多套装/流派）而非深度（无限数值）。
- 大秘境设计目标：Power（装备）+ Execution（操作）+ Adaptability（地形/怪种/守护者）三者混合；但到后期 Power 与 Execution 封顶，只剩地形随机与“完美局”。
- 批评：70 级后掉落表停止、没有新敌人/新区域/Boss，高难度只乘数字 → “装备检查而非技术检查”；全民单流派内卷；数值膨胀到 4 人 GR150 Boss 约 2×10^18 HP；优点是有排行榜竞速作为终局。
- 启示：无尽模式必须有**阶段性上限或软上限**、**新机制/新词缀**作为“内容”，而不是单纯乘数字。

### 4. 无尽模式的实战教训（《枪炮、公主与勇者》开发日志）

- 等差与“套娃等差”血量曲线都太弱（乘数 6→8/12/18/26→8/14/26/46），玩家构筑强度远超；改用指数（后一波 ≈ 前一波 ×1.x），约 31–32 波形成难以逾越的血墙。
- 真正的问题不是“太难”而是“太无聊”：第 21 波地块开满、构筑 80–90% 稳定后，到第 30 波只是按开战按钮；“该在最爽点后几波结束”。
- 不能只加血量：数量、移速、攻速、**抗击退力**要一起缩放，否则后期敌人摸不到场上单位或被满屏子弹“定住”。
- 流派差距被放大：防御流、中毒流能过 30 波，激光/子弹/爆炸/寒冰后期无力；目标是把各流派在 20 波前调平衡（局外成长可能让玩家第 18 波就成型）。
- 性能爆炸：满屏子弹/激光/果实/飘字需要底层重写与上限控制；无尽设计要提前考虑心流、流派平衡、性能。

### 5. 锯齿节奏与多拨盘

- 波次/回合间要有喘息（商店、升级、恢复）；CoD 僵尸公式与 Brotato 无尽都在每 10 波给一次“循环结算/商店”。
- LumaBrowser 设计文档：无上限的数值爬升会让游戏“像坏了而不是难”；建议多拨盘（数量、速度、词缀、精英、事件）+ 行为多样性替代纯数值，避免单调上升。

## 四、节奏与数值经验

- 每轮循环（cycle）长度：5–10 波或 4–6 分钟；每轮结束给一次大奖（恩赐/装备/回血/金币）并展示“强度倍率”。
- 缩放曲线：血量每轮 ×1.18–1.25（指数），伤害每轮 ×1.08–1.15（半对数/低指数），移速每轮 +3–5% 且封顶 +30%；数量/精英每轮递增但设同屏上限。
- 阶梯点示例：RoR2 每分钟 +15.2%、每关 ×1.15；Brotato 每 10 波因子放大；CoD 第 9 回合后指数；D3 硬上限 150。
- 经济要跟上缩放或有意落后：宝箱价格 `coeff^1.25` 让后期每轮买得更少；若希望玩家持续成长，则奖励按 coeff 线性或更高。
- 每轮加入 1 个新“变化”（轮换词缀/新怪/精英变体/Boss 轮换），避免纯数字；每 2–3 轮一个新 Boss。
- 无尽收益：轮次分 + 击杀分 + 金币分；提供“到此为止/主动撤离”结算点，保住已得奖励（降低挫败）。
- 数值安全：浮点防溢出（封顶在 1e12 级别），性能上限（同屏敌人数、弹幕上限、飘字合并）。

## 五、常见设计陷阱

1. **等差缩放太弱**：构筑成型后无聊碾压；需要指数或至少几何增长。
2. **只加血量**：变成海绵怪；数量、速度、攻速、抗击退与词缀一起上。
3. **纯数值无新内容**：后期只是换更大的数字；每轮加机制/词缀/新敌。
4. **死亡螺旋**：指数血量要求玩家同样指数成长；Build 成型封顶或玩家失误后伤害不足 → 打不死 → 被围 → 死亡；用喘息波、每轮奖励、半对数伤害、防御/位移价值与主动撤离缓解。
5. **一击必杀后期**：血量半指数但伤害也指数 → 互相秒；伤害应增长更慢。
6. **装备检查而非技术检查**：没有操作空间、只剩战力门槛（D3 批评）。
7. **没有上限/没有终点**：玩家麻木或数值溢出；设软上限、硬上限或“见好就收”的结算点。
8. **流派内卷**：只有乘法/叠乘流派能活；需要让多种流派在 20 波前可用。
9. **性能爆炸**：子弹、飘字、敌人数量无上限；做对象池与上限。
10. **无聊的 100 波**：当构筑稳定后只剩按按钮，应把周期压短、在爽点后进入“血墙”或给新的变化。

## 六、对《余烬裂隙》的落地建议（无尽回廊模板）

> 现有：8 波一轮循环（`buildEndless`）；规则 `endlessExtraPerCycle`（每轮为每个普通出怪组追加数量）、`endlessElitePerCycle`（每轮追加精英数）、`endlessBossEnabled`（每轮末波轮换首领）；模板额外 2 个恩赐（insight/aegis）。

### 1. 循环结构与缩放（指数 + 多拨盘）

- 保持 8 波循环；每完成一轮（8 波）系数 `cycle` +1：
  - 敌人生命与伤害：在现有波次线性缩放基础上，再乘 `endlessCycleHpMult^(cycle−1)`（建议 1.22）与 `endlessCycleDamageMult^(cycle−1)`（建议 1.12，半对数、避免一击必杀）。
  - 移速：每轮 +3%，封顶 +30%；攻速（若适用）+2%/轮，封顶 +20%。
  - 数量：每轮每个普通出怪组 + `endlessExtraPerCycle`（现值 2）；精英每轮 + `endlessElitePerCycle`（现值 1）；同屏敌人上限 `endlessEnemyCap`（建议 140）防止失控。
  - 第 1–2 轮沿用标准节奏（让玩家成型），第 3 轮起每轮加 1 个**轮换词缀**（见 2）。
- 软上限：第 12 轮后生命乘数改用 `^0.85` 次幂（增长变缓），同时把压力转到词缀/新敌上，避免数字膨胀与电脑卡顿；数值做安全封顶（1e12）。

### 2. 轮换词缀（每轮新变化，核心特色）

- 每轮开始时从词缀池抽 1 个并在 HUD 显示「本轮词缀」：
  - 第 1 轮：无；第 2 轮：迅捷（敌人移速 +12%）；第 3 轮：精英年代（精英数量翻倍、精英词缀必带 1 条）；第 4 轮：军备（敌人攻速 +15%）；第 5 轮：双王（首领波变双 Boss，或 Boss 血量 +30%）；第 6 轮：余烬风暴（波次事件频率翻倍）；第 7 轮：狂潮（出怪数量 +30%）；第 8 轮：诅咒回廊（玩家受伤 +10% 但金币 +30%）。
- 词缀池循环随机、不与上一轮重复；每轮词缀只在本轮生效，轮次结束后清除并进入下一轮的新词缀（可叠加 1 条「回廊常驻」效果）。

### 3. 每轮奖励与主动结算

- 每轮结束（第 8 波清场）弹出「回廊宝箱」：金币（`80 + 30×cycle`）+ 一次恩赐三选一 + 回复 25% 最大生命；若 `endlessBossEnabled` 有首领轮换，首领后额外掉落 1 件高稀有度装备。
- **到此为止（主动撤离）**：每轮结束时可选择“结束本轮回廊并结算”——按到达轮次、击杀、金币计算评分与评级（S/A/B/C 按轮次阈值，如 5/8/12+ 轮），并保留本局最好成绩；继续则进入下一轮（风险是死亡丢本局分数，但不丢已存档的最佳记录/成就）。
- 记录：`bestEndlessCycle`、`bestEndlessScore`，结算显示“到达第 N 轮 · 强度倍率 ×X”与历史最佳对比。

### 4. 避免死亡螺旋与无聊期

- 玩家成长机会：每轮宝箱恩赐 + 精英/Boss 掉落，保证每轮至少有 1 次构筑变化；每轮开始给 3 秒喘息与回血 10%。
- 压力自检（可用调试模拟验证）：第 1–3 轮敌人 HP 乘数 1.0/1.22/1.49，玩家 DPS 理论成长（每轮约 +25–35%）略高于 1.22 曲线；第 10 轮后若玩家 DPS 明显落后（可由测试计算），把第 12 轮软上限提前或提高宝箱质量，而不是继续乘数值。
- 防止“无聊 100 波”：轮次 12 后进入“终末回廊”——所有敌人带 1 条词缀、每轮双 Boss 轮换；若玩家仍能通过，则以评分竞速为主，不再追求无限数值。
- 经济：金币产出随 cycle 线性增长（×（1 + 0.15×cycle）），商店价格略快于金币（×（1 + 0.22×cycle）），形成 RoR2 式的“后期箱子变少”的压力但不会直接破产。

### 5. 专属恩赐与模板差异化

- 专属恩赐（在现有 insight/aegis 基础上扩充 4 个）：「回廊行者」（每完成一轮循环攻击 +8%，最多 5 层）、「不屈余烬」（每轮开始回复 12% 生命，叠 3 层）、「贪婪之心」（金币获取 +12%，叠 4 层）、「破界者」（对首领伤害 +15%，叠 3 层）。
- 模板参数：`mode: 'endless'`、`endlessExtraPerCycle: 2`、`endlessElitePerCycle: 1`、`endlessBossEnabled: true`、`combatStyle: 'ember'`、8 波 1 轮、12 波后终末回廊（相对模板：其他模板没有循环缩放与轮换词缀）。
- HUD：显示「第 N 轮 · 强度 ×X · 本轮词缀」、下一轮词缀预告（提前 1 轮显示）、“结束并结算”按钮（仅在轮次结束的休整期出现）。

### 6. 自动化测试关注点

- 轮次推进：8 波清场后 cycle+1，HP/伤害/移速/数量/精英与公式一致；第 12 轮后进入软上限。
- 词缀：每轮 1 个、相邻不重复、只在本轮生效、结束清除；HUD 状态正确。
- 轮次宝箱：金币、恩赐三选一与回血正确；主动撤离保留最佳记录并结束本局（胜利结算而非失败）。
- 无尽模板 30 轮模拟（调试 API 快进）不出现 NaN/Infinity；同屏敌人不超过上限；内置示例可正常完成前两轮。
