# 第 07 轮：生存竞技场专题（倒计时压力 / 补给投放 / 精英潮 / 弹幕密度）

- 调研时间：2026-12-26 07:45（调研阶段第 7 轮）
- 对应模板：绝境求生（survival）
- 检索关键词：`Gears of War Horde mode Call of Duty zombies round design supply drop elite wave boss wave pacing analysis`、`Risk of Rain 2 time scaling difficulty director design analysis enemies over time`、`生存竞技场 玩法 设计 倒计时 补给箱 精英潮 弹幕密度 设计拆解`

## 一、来源清单

- [Horde 2.0 — Gears of War Wiki](https://gearsofwar.fandom.com/wiki/Horde_2.0)
- [Every Boss Wave from Gears of War 4's Horde Mode — IGN](https://me.ign.com/en/pc/124137/every-boss-wave-from-gears-of-war-4s-horde-mode)
- [Getting to wave 50 in Gears of War 4's Horde mode is brutally hard — IGN](https://za.ign.com/gears-of-war-4-1/101512/getting-to-wave-50-in-gears-of-war-4s-horde-mode-is-brutally-hard)
- [Gears of War: E-Day's new Horde Siege impressions — Eurogamer](https://www.eurogamer.net/gears-of-war-e-day-horde-siege-impressions)
- [Gears of War Was Supposed to Be Microsoft's Helldivers — Deconstructor of Fun](https://www.deconstructoroffun.com/blog/gears-of-war-microsofts-helldivers)
- [Risk of Rain 2（Director 与难度系数）— procedural-generation-guidelines](https://github.com/depuschm/procedural-generation-guidelines/tree/main/examples/risk-of-rain-2)
- [《雨中冒险2》的难度设计是好的设计吗？— GameRes](https://www.gameres.com/880634.html)
- [雨中冒险2的核心设计分析 — 机核 GCORES](https://www.gcores.com/articles/213055)
- [Arena Survival — Arcade Whale](https://arcadewhale.com/games/arena-survival/)
- [Survivors Arena guide: how to survive all twenty minutes — GamesLink](https://gameslink.online/guides/survivors-arena/)
- [竞技场生存游戏波次设计与测试 — Seele AI（中文）](https://www.seeles.ai/resources/blogs/zh/how-to-build-wave-based-progression-for-an-original-game-inspired-by-brotato-with-ai)
- [Wave Progression for Arena Survival Games: Build & Test — Seele AI](https://www.seeles.ai/resources/blogs/how-to-build-wave-based-progression-for-an-original-game-inspired-by-brotato-with-ai)
- [How to Make a Survivors-Like Game — EvonX](https://evonx.ai/games/how-to/make-a-survivors-like-game)
- [WarZZombieHunt 配置文档（倒计时/同屏上限/休整商店）— 语雀](https://www.yuque.com/daqingtian-3ob8x/warz/na7v6er1ynhlvmpg)

## 二、核心循环与代表作品

| 作品 / 模式 | 结构 | 关键机制 |
| --- | --- | --- |
| Gears of War Horde（2–5） | 50 波，每 10 波一个区块；每 10 波 Boss 波 | 分区块阶梯式难度：11–20 波敌人 2× 生命；21–30 波 +2× 命中；31–40 波 +2× 伤害；41–50 波三项 2.5×；第 31 波是公认的难度墙 |
| Gears 4/5 Horde | 4 波一次奖励波；第 15/25/35/45 波小 Boss；职业、技能、Fabricator、Power Taps | 建造防御工事；侦察兵收集能量（波中 2×）；弹药紧缺迫使玩家冒险离开掩体 |
| Gears E-Day Horde Siege | 12 人 3 队，20–30 分钟开放地图 | 可呼叫直升机撤离带走经验（借鉴 COD 僵尸的每 10 波 exfil）；3 分钟坚守；Supply Caches（复活/升级）；小队生命；Boss 入侵可阻断撤离或禁用补给 |
| Risk of Rain 2 | 传送器 Boss + 关卡循环 | 时间驱动难度系数（越拖越难）；导演系统按预算刷怪，廉价弱怪随预算增长变少、精英与 Boss 变常客 |
| Arena Survival | 时钟驱动整局 | 顶部时钟预览事件；每个 Boss 前 30 秒刷精英；Boss 每 90 秒一个；精英掉小补给箱、Boss 掉大箱（3 或 5 件物品）；箱子是武器进化的唯一途径；最多 3 次可选补给任务（短窗口，错过无惩罚） |
| Survivors Arena | 20 分钟生存到 20:00 通关 | 同屏怪 40 → 700；Boss 在 5:00 / 10:00 / 15:00 / 19:00；Boss 环形弹幕 14 发每 3.4 秒，留缺口可穿过；同屏接触伤害上限 4 个敌人 |
| COD 僵尸 | 回合制清怪 + 每 10 回合撤离选择 | 每 10 回合 exfil 抉择：撤离锁定收益 vs 继续冒险；补给箱与神秘箱抽奖；技能汽水；倒地与复活 |

- 生存竞技场的核心张力：**倒计时期间的持续压力 + 限时内明确可见的“活下来就是胜利”**，而不是清空所有敌人。
- 玩家决策：站位与走位、何时吃补给、保留技能给精英潮/Boss、要不要冒险捡补给箱、最后阶段的弹幕躲避。
- 与幸存者割草的区别：割草强调“成长滚雪球 + 自动攻击”，生存竞技场强调“**限时压力 + 节点事件（补给/精英潮/弹幕/Boss）** 的节奏编排”。

## 三、关键机制拆解

### 1. 倒计时与节奏编排

- 整局由一个**时钟**驱动：时钟条在 HUD 顶部预览即将到来的事件（补给、精英潮、Boss、弹幕）；事件按时间点触发而非波次触发，玩家可提前规划。
- 典型时间节点（Arena Survival）：每 90 秒一个 Boss；Boss 前 30 秒刷精英；击杀 Boss 掉大补给箱（3 或 5 件物品）；精英掉小补给箱。
- 另一参考（Survivors Arena 20 分钟局）：Boss 在 5:00 / 10:00 / 15:00 / 19:00；后一个 Boss 血量比前一个高 55%；击杀 Boss 掉箱（+1 升级卡与 +30 生命）；15:00 与 19:00 为最难节点。
- 波次契约（Seele 指南）：每波声明持续时间、生成计划（开始时间、敌人组、数量、间隔）、敌人预算、允许的职责、奖励规则、完成条件；数据与创建敌人的代码分离。完成规则分计时波次、歼灭波次、混合波次（计时结束停止生成后清场）；若倒计时归零仍有敌人，必须明确其消失、继续战斗或必须击败。
- 四段节奏节点：**开场**（引入威胁、留反应空间）→ **升级**（换进攻角度/组合/加密）→ **高潮**（逼玩家决定移动与目标优先级）→ **缓和**（明确提示最后威胁已处理或计时将尽）。
- 局末处理：倒计时归零立即结算胜利并清场（或按规则处理残余敌人），避免“明明活下来了却被残留怪打死”的挫败。
- 时间与难度耦合：Risk of Rain 2 用 `coeff = (playerFactor + minutes × timeFactor) × stageFactor`（playerFactor = 1 + 0.3×(players−1)；timeFactor = 0.046 × difficultyValue × players^0.2；每过一关 ×≈1.15），敌人等级 = 1 + (coeff − playerFactor)/0.33，宝箱价格按 `coeff^1.25` 缩放。设计意图是“**收集资源 vs 赶时间**”的张力；玩家成长是阶跃的（拾取物品），难度是连续增长的。

### 2. 补给投放（Supply Drop）

- 补给是倒计时中的重要“喘息点”与正向反馈：
  - 固定/可预期投放：按时间表掉落（如每 20 秒一次），在 HUD 时钟条上有预告图标与落点光柱，落地后有冷却时间与拾取范围。
  - 击杀触发投放：精英必掉、Boss 掉大箱。Arena Survival 的箱子分大小（小箱 1 件、大箱 3 或 5 件），是解锁进化的唯一途径，迫使玩家离开安全位置去拿。
  - 可选补给任务：每局最多 3 个短窗口（如 8 秒内击杀标记目标或站在指定区域），完成给单件补给箱，错过无惩罚（EvonX / Arena Survival）。
- 补给内容要有决策价值：回血、立即刷新 Q/E 冷却、临时 Buff（攻击/攻速/护盾/移速）、一次恩赐三选一、稀有装备；而不是单纯金币。
- Brotato 的经验：未拾取资源不要直接消失——可暂存并在下一波双倍返还（若做拾取物，应避免“漏捡即惩罚”）。

### 3. 精英潮（Elite Surge）

- 固定时间节点触发（如剩余 50% 时间或到达时间阈值 `survivalEliteAtPct`），一次性刷出 3–5 名精英（可带词缀），并伴随播报与屏幕提示。
- 精英承担“打断节奏、迫使玩家使用技能/走位”的作用；击杀精英给补给或高价值掉落，形成“风险—回报”循环。
- 精英波的数量与强度要随难度档位变化（简单档 2 名、普通 3 名、困难 4 名），但不应与常规刷怪同时海啸般叠加（e.g., 精英潮期间暂停或降低常规刷怪 30%）。
- Gears 系列的难度阶梯：按区块提升（生命 → 命中 → 伤害 → 三项同时），而非线性微调；第 31 波（伤害翻倍）是明显难度墙，说明“阶段性的难度陡增点”比“每波平滑变难”更容易被玩家记住与讨论。

### 4. 弹幕密度（Barrage / Bullet Density）

- **可躲避原则**：弹幕密度上限取决于“玩家是否总能找到解法”。Survivors Arena 的 Boss 弹幕是每 3.4 秒 14 发旋转弹环，解法是“从弹环缺口穿过”，而不是跑得比子弹快。
- **上限与可读性**：
  - 同屏敌人 40 → 700 的同时，**同一时刻最多 4 只敌人能造成接触伤害**（远程弹幕与 Boss 弹幕不计入此上限），避免被怪群瞬间叠死；
  - 远程敌人保持约 11 m、每 2.3 秒开火一次；冲锋敌人追到 8.5 m 停下、蓄力 1 秒后直线冲刺，落点在蓄力结束瞬间锁定，侧移即可躲开，冲刺后有停顿作为输出窗口；
  - 弹幕用固定规律（环形、扇形、旋转）而非全程追踪，让“侧移一步”成为稳定解法。
- **预告与节奏**：大招前 1 秒提示（音效/闪光/地面圈）；弹幕持续阶段暂停或减少近战怪刷新；弹幕结束后给 1.5–2 秒喘息。
- **数量与伤害的取舍**：增加弹幕密度时，同时降低单发伤害或命中判定半径，保持“总压力”可控；优先减少视觉杂乱再增加弹幕预算（Seele 指南：如果画面拥挤但难度不高，先减视觉杂乱再谈预算）。
- **性能**：敌人数百可行，上千不行；弹幕对象池与及时回收是必须的。

### 5. 敌人职责与波次组合

- 三种职责：**缓慢耐打者**占位、**快速脆弱者**迫使玩家切换目标、**远程攻击者**逼出安全角落；仅在组合后行为仍易理解时才混合职责。
- 三阶段难度表：

| 阶段 | 遭遇目标 | 压力变化 | 学习点 |
| --- | --- | --- | --- |
| 前期 | 教授移动与基础威胁 | 密度低、间隔长 | 判断安全区与攻击范围 |
| 中期 | 组合已熟悉的职责 | 增加进攻角度或缩短间隔 | 选目标、规划路线 |
| 后期 | 在压力下检验构筑 | 提高密度或加入独特威胁 | 运用升级、优先处理危险 |

- 调整优先序：若玩家觉得难是因为“伤害同时从四面八方袭来”，**先缩小同时攻击窗口或调整生成角度，再考虑加血量**；若熟练玩家无需移动，改职责或场地压力而非加血；始终保留至少一种解法（闪避通道、重新定位时机、清除最紧迫威胁的办法）。

### 6. 每波结束的间歇与预览

- 间歇用于收集掉落、升级、恢复、预览下一波；需明确可选动作与时长，不可撤销选项先展示代价。
- 预览要“足够准确到能支持规划”，随机部分需说明哪些是固定的。
- 升级要面向不同构筑（伤害 / 移动与防御 / 资源经济），避免只换措辞强化同一属性。
- 状态边界按事务处理：应用一次奖励 → 关闭生成计划 → 接收升级 → 初始化下一波。

## 四、节奏与数值经验

- 单局 90–120 秒（我们的 survival 已有 90 秒基准）：前 1/3 建立节奏、中 1/3 出现精英潮、最后 1/4 弹幕/高压冲刺、末 10 秒大倒计时反馈。
- 时间节点参考：开场 0–20% 低密度；20–50% 混合职责 + 第一次补给投放；50% 精英潮；70–90% 弹幕或双精英；90–100% 最后一波并清场结算。
- 同屏上限：普通生存 45–120；割草类 250+ 需网格分区。生存竞技场建议同屏 40–80（含精英、Boss）。
- 接触伤害上限：同一时刻 4–6 只敌人可造成接触伤害；其余只推挤不扣血（或伤害减半）。
- Boss 血量递增：每个后续 Boss 比前一个约 +55%（Survivors Arena 的 4 个 Boss 曲线）；或使用 `1 + (coeff − playerFactor)/0.33` 的关卡系数。
- 补给节奏：每 15–25 秒一次常规补给；精英必掉小箱；Boss 掉大箱（3 选 1 恩赐/装备）；每局 2–3 次可选补给任务。
- 弹幕样本：环形 14 发 / 3.4 秒（缺口约 40°）；扇形 5 发 / 1.2 秒；冲锋 1 秒蓄力 + 0.4 秒冲刺 + 0.8 秒恢复。

## 五、常见设计陷阱

1. 倒计时归零与残余敌人处理不明确：应明确结算规则（归零即胜并清场）。
2. 四方向同时开火导致“无法定位受伤来源”：先减同时攻击窗口/生成角度，再加血。
3. 补给投放没有预告或落点随机：玩家无法围绕补给做规划；应有时钟预告与落点标记。
4. 弹幕全程追踪：只能靠数值硬吃；应固定弹道与缺口，侧移可躲。
5. 接触伤害无上限：被怪群瞬间叠死，挫败感强；需要接触伤害上限。
6. 精英潮与常规刷怪叠加：屏幕过载；精英潮期间降低常规刷怪。
7. 只有倒计时没有事件节奏：90 秒纯刷怪会单调；应编排“补给 / 精英 / 弹幕 / Boss”节点。
8. 升级选项只强化同一属性：应覆盖伤害、生存、经济三类构筑。
9. 局后无差异：生存模式应有可比较的成绩（击杀、承伤、补给收集、通关评级）。

## 六、对《余烬裂隙》的落地建议（绝境求生模板）

> 现有规则已具备：`survivalSeconds`、`survivalInterval`、`survivalBatch`、`survivalEnemyCap`、`survivalSupplyEnabled/Interval/Packs/HealPct`、`survivalEliteSurgeEnabled/EliteAtPct`、`survivalBarrageEnabled`。本轮建议在保留这些字段的前提下补齐“节点预告 + 弹幕可读性 + 接触上限”。

### 1. 倒计时与时间轴（HUD + 事件编排）

- 顶部 HUD 增加一条“生存时间轴”，标出：常规补给（每 `survivalSupplyInterval` 秒）、精英潮（剩余时间达到 `survivalEliteAtPct` 时）、弹幕阶段（最后 20 秒或 75% 时间点）、最终冲刺（最后 10 秒）。
- 90 秒基准时间轴建议：
  - 0–25 秒：低密度（每 1.05 秒 3 只，只用近战与爬行者），让玩家稳住节奏；
  - 25–45 秒：加入远程/冲刺混合，第一次补给箱（25 秒）与第二次（45 秒）；
  - 45 秒（50%）：**精英潮**——3 只带词缀精英同时出场（0.8 秒全屏提示 + 播报），期间常规刷怪间隔 ×1.4；
  - 60–80 秒：高压段，混合精英，第三次补给（65 秒）必掉一个临时 Buff；
  - 80–90 秒：**弹幕阶段**——每 3.5 秒发射 12 发环形弹幕（留 45° 缺口），弹幕期间刷怪间隔 ×1.3；最后 10 秒大倒计时与音效。
- 倒计时归零：立即判定胜利、清空残余敌人与弹幕、停止刷怪（避免“活下来还被摸死”），进入结算并显示存活时间、击杀数、收集补给数。规则字段可加 `survivalFinaleSeconds`（默认 10）与 `survivalClearOnEnd`（默认 true）。

### 2. 补给投放

- 现有补给箱保留并增强为“三选一补给”：拾取后弹出轻量三选一（无需暂停或仅短暂暂停）：① 回复 `survivalSupplyHealPct`（如 25%）最大生命 + 护盾；② 攻击/攻速临时 +15% 持续 10 秒；③ 立即刷新 Q/E 冷却并减半下次冷却。每次补给只选一项。
- 精英必掉一个小补给（回血 15% + 刷新冲刺）；30%/50%/70% 时间点各投放一个带光柱与 3 秒落点预告的补给箱。
- 可加“可选补给任务”：精英潮出现时随机在一个区域刷出“余烬信标”，10 秒内击杀信标守卫得额外补给；错过无惩罚。

### 3. 精英潮

- 在剩余时间到达 `survivalEliteAtPct`（默认 50%）时触发：同时刷新 3 只精英（数量可由规则 `survivalEliteSurgeCount` 控制），精英带词缀（`eliteAffixEnabled`），出场有 0.8 秒全屏警告与音效；期间常规刷怪减少 30%，避免叠加过载。
- 精英潮触发前 5 秒，时间轴上的事件标记闪烁 + HUD 文字提示“精英潮即将到来”，给玩家准备时间（留技能/找血包）。
- 精英击杀必掉补给箱与高价值掉落，让玩家愿意主动迎战而不是逃跑拖时间。

### 4. 弹幕阶段（`survivalBarrageEnabled`）

- 可读性优先：环形弹幕 12 发、每 3.5 秒一轮，留出 45° 缺口；弹幕速度约 220–260 px/s，固定方向旋转而非追踪；每轮前 0.6 秒地面/角色周围出现预警光环。
- 若弹幕与敌人同时在屏，弹幕单发伤害为敌人普通攻击的 40–50%，并给玩家 0.4 秒受击无敌帧；同屏弹幕上限约 36 发，超出先回收最早生成的。
- 弹幕阶段期间，停止远程敌人刷新 2 秒，优先让玩家专注射认缺口。
- 规则字段建议：`survivalBarrageInterval`（默认 3.5 秒）、`survivalBarrageBullets`（默认 12）、`survivalBarrageGapDeg`（默认 45）。

### 5. 接触伤害上限与敌人职责配比

- 同一时刻最多 4 只敌人可对玩家造成接触伤害；其余敌人只产生推挤与阻挡（不扣血），避免被淹没瞬间秒杀。按优先级取与玩家距离最近的 4 只。
- 刷怪配比：前期 100% 近战；中期 60% 近战 / 25% 快速 / 15% 远程；后期 50% 近战 / 25% 快速 / 25% 远程/冲刺。始终保留可绕开的走位通道。
- 敌人生成角度：前期与中期只从 2–3 个方向刷新，后期才四面；如果玩家觉得“难在四面八方同时来”，优先降低同时进攻方向而不是加血。

### 6. 专属恩赐与模板差异化

- 专属恩赐示例：「求生本能」（生命低于 30% 时受伤 −15%，叠 3 层）、「补给专家」（补给效果 +25%，叠 4 层）、「弹幕克星」（弹幕与远程伤害 −12%，叠 3 层）、「绝境反击」（最后 10 秒伤害 +25%，叠 2 层）、「余烬护盾」（每 20 秒获得一层护盾，叠 3 层）。
- 模板参数：`survivalSeconds: 90`、`survivalInterval: 1.05`、`survivalBatch: 3`、`survivalEnemyCap` 与 `survivalSupplyEnabled/EliteSurgeEnabled/BarrageEnabled` 全开；`combatStyle: 'ember'`；专属恩赐 5 个；`altarEnabled: false`（生存局内不打断），`waveEventsEnabled: false`。

### 7. 自动化测试关注点

- 倒计时归零即胜利、清场、停止刷怪，不会在被残余怪击杀后判负。
- 精英潮在 `survivalEliteAtPct` 对应时间触发，数量正确且触发前有预告标记；精英击杀掉补给。
- 弹幕按间隔生成、数量与缺口角度正确、命中伤害与无敌帧正确；同屏弹幕不超过上限。
- 补给拾取后三选一生效且属性/冷却正确；`survivalSupplyEnabled` 关闭时不生成补给。
- 接触伤害上限：同帧超过 4 只敌人贴身时，仅最近 4 只计入伤害。
- 模板：绝境求生生成配置校验无错误；内置示例可正常开始并通关 90 秒（用调试 API 快进时间验证）。
