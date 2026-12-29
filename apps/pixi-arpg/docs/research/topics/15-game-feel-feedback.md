# 第 15 轮：战斗手感、反馈与操作体验专题（打击感 / 飘字 / 屏震 / 音效提示 / 可读性）

- 调研时间：2026-12-26 10:55（调研阶段第 15 轮）
- 对应范围：`src/game/game.ts` 的命中反馈、飘字、摄像机震动、全屏闪光、音效触发；`src/game/prefs.ts` 的画面偏好；`src/game/audio.ts` 的音效限频
- 检索关键词：`Vlambeer Art of Screenshake 30 things game feel juice hitstop screen shake recoil`、`hit stop hitstop frames fighting game impact feedback design how many frames`、`damage numbers floating text design readability ARPG Diablo Borderlands`、`game accessibility guidelines camera shake screen flash photosensitivity reduce motion option`
- 现状基线（读代码确认，供后续落地对照）：
  - 飘字：`FloatText`/`FLOAT_STYLES`，`addFloatText(x, y, content, kind)`，种类含 `enemy`/`crit`/`player`/`heal`/`info`；`spawnDamageNumber(x, y, amount, crit)` 暴击显示 `暴击 ${amount}` 且用更大金色字号；`floats` 上限 72 条（超出丢最旧），节点池复用。
  - 屏震：`addShake(magnitude, duration)` 线性衰减 `magnitude × (shakeT / shakeDur)`，`updateCamera(dt)` 每帧用 `Math.random()` 取 ±magnitude 像素抖动（白噪声抖动）；世界容器 `this.world.position` 偏移；`controlPrefs.screenShake === false` 或 `reducedMotion === true` 时跳过。
  - 全屏闪光：`flashScreen(alpha, color)`，`reducedMotion` 时 alpha × 0.35，`flashRate` 下限 0.5（约最长 0.5 秒衰减到 0），叠加取最大 alpha。
  - 偏好：`ControlPrefs` 含 `screenShake`(bool)、`reducedMotion`(bool，默认跟系统 `prefers-reduced-motion`)、`sfxVolume`、`musicVolume`；无“打击停顿/飘字显示/屏震强度”选项。
  - 音频：`SfxName` 25 种（swing / hit / crit / enemyDie / playerHurt / dash / skillQ / skillE / wave / pickup / gold / rare / levelup / boon / heal / bossRoar / slam / shoot / explode / portal / click / select / bossDie / victory / gameover）；`SFX_MIN_INTERVAL` 高频限频（hit 35ms、crit 45ms、enemyDie 70ms、gold 45ms、pickup 60ms、portal 120ms、shoot 80ms、swing 60ms、explode 90ms、slam 90ms、click/select 25ms），80ms 窗口内总触发上限 `SFX_BURST_LIMIT = 8`。
  - 主循环：`app.ticker` 回调里 `dt = min(0.05, max(0.001, deltaMs/1000))`；`simulate(dt)` 推进世界；`updateParticles/Effects/Floats(dt)`、`updateCamera(dt)`、`updateScreenFlash(dt)`、`ui.update(dt)` 独立于模拟；**没有命中停顿（hitstop）或慢动作机制**。
  - 缺口：无 hitstop；屏震为白噪声线性衰减、无强度分档；飘字无合并/聚合、无“仅显示暴击/关闭”选项、无命中闪白；全屏闪光无“每秒不超过 3 次”的全局闸门；缺少打击反馈强度设置。

## 一、来源清单

- [Vlambeer co-founder shares advice on building better action games（The Art of Screenshake 报道）— Game Developer](https://www.gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games)
- [Vlambeer: The Art of Screenshake — YouTube（2013 演讲）](https://www.youtube.com/watch?v=AJdEqssNZ-U)
- [GxD-10 Game Feel 课件（30 项改动清单）— Universität Bayreuth](https://medienwissenschaft.uni-bayreuth.de/wp-content/uploads/GxD-10-Game-Feel.pdf)
- [Game feel and juice 参考（hitstop / 屏震数值与无障碍）— HKUDS/Game-Anything](https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md)
- [game-feel 设计规则（Celeste 停帧等）— with-pebbly/aseprite-ai-artist](https://github.com/with-pebbly/aseprite-ai-artist/blob/main/rules/81-impacts-and-game-feel.md)
- [Hitstop — The Weight of a Hit（game-design-ai-practice-en 第 14 章）— GitHub](https://github.com/eremes81/game-design-ai-practice-en/blob/41d4700385ae29da89e81b02e2eef53c617c3cb0/manuscript/part04-combat-design/chapter-14-look-and-feel.md)
- [用 Unity 探究 2D 游戏的打击感 — GameRes](https://www.gameres.com/847380.html)
- [アクションゲームにおける画面振動演出の研究（J-STAGE，2026）](https://www.jstage.jst.go.jp/article/digrajprocsummer/2026/0/2026_11/_pdf/-char/en)
- [What Features Influence Impact Feel? A Study of Impact Feedback in Action Games（arXiv:2208.06155）](https://ar5iv.labs.arxiv.org/html/2208.06155)
- [Making Fluid and Powerful Animations For 'Skullgirls'（GDC 演讲索引）](https://gameindustrylibrary.com/documents/making-fluid-and-powerful-animations-for-skullgirls)
- [Engineering Diablo III's Damage Numbers — Blizzard（原帖已迁移，内容见检索摘要）](https://us.diablo3.blizzard.com/en-us/blog/19996041/)
- [Are Diablo 4's Many, MANY Damage Numbers Becoming a Visual Problem? — Icy Veins](https://www.icy-veins.com/wow/news/are-diablo-4s-many-many-damage-numbers-becoming-a-visual-problem/)
- [Ich habe eine Option in Diablo 4 deaktiviert…（GameStar 飘字开关评论）](https://www.gamestar.de/artikel/siablo-4-schadenszahlen-deaktivieren,3445436.html)
- [poe2 没有伤害数字，感觉少一大爽点 — NGA](https://ngabbs.com/read.php?page=1&tid=42701046)
- [Xbox Accessibility Guideline 117: Visual distractions and motion settings — Microsoft Learn](https://learn.microsoft.com/sl-si/xbox/accessibility/xbox-accessibility-guidelines/117)
- [Motion Sensitivity and Camera Comfort — lihfolk-cy/v2-vault](https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/42%20Accessibility%20and%20Inclusive%20Design/Motion%20Sensitivity%20and%20Camera%20Comfort.md)
- [visual-cognitive-motion 无障碍参考 — shinyobjectz/raea](https://github.com/shinyobjectz/raea/blob/main/skills/bevy/pack/bevy-a11y/references/visual-cognitive-motion.md)

## 二、Vlambeer《The Art of Screenshake》：30 项“手感微调”

- 做法：拿一个“相当乏味”的横版射击游戏，**机制完全不变**，只加 30 个很小的调整，每一项目测都让游戏变得更好。核心理念是“手感来自大量单独看微不足道的反馈叠加”。
- 30 项清单（Bayreuth 课件整理，第三方转述）：基础动画与音效 → 降低敌人血量 → 增加射击与敌人数量 → 更大的子弹 → 枪口火焰（第一帧是圆形）→ 更快的子弹 → 降低精度 → 命中特效 → 敌人受击动画 → 敌人击退 → 永久残留（尸体）→ 摄像机缓动 → 摄像机位置 → 屏幕震动 → 玩家后坐 → “睡眠”（命中时短暂暂停游戏 = **hitstop**）→ 枪械延迟 → 横移 → 更多永久残留（弹壳）→ 音效增加低频 → 更快的敌人 → 与射击方向相反的镜头后坐 → 更大的爆炸 → “意义”（结算/结束画面）。
- 具体例子：屏幕沿枪口反方向轻微震动；敌人死亡 33% 概率产生无害爆炸；Raven Software 的轶事——把一把“没手感”的枪只加低频低音就修好了。
- 启示：先保证**机制与判定清晰**，再用反馈层叠出“爽”；“永久残留”（尸体、弹壳、弹坑）是性价比最高的廉价手感来源之一；反馈的方向要**有物理因果**（后坐、反方向镜头抖动）。

## 三、打击停顿（Hitstop）

- 定义：命中瞬间冻结/近乎冻结双方（或攻击方/受击方）若干帧，制造“打到实物”的节奏和轻重区分。
- 业界数值：
  - 街霸 4：攻击方 14 帧（≈0.23 秒）、受击方 16 帧（≈0.26 秒），作者称为见过最长；通用上限 **不超过 0.3 秒**，再长画面会“奇怪”而非有力。
  - Guilty Gear Xrd：轻攻击约 7 帧、重攻击约 10 帧。
  - Celeste：轻 3 帧（50ms）、强 6 帧（100ms）、极少数上限 9 帧（150ms）；曾把 0.1 秒砍到 0.05 秒，因为“太长了”。
  - 格斗游戏普通技一般 2–4 帧；击杀可到 100–200ms。
  - 通用 60fps 约定：轻击 1–2 帧（16–33ms）、中击 3–5 帧（50–83ms）、重击/终结 6–12 帧（100–200ms），暴击额外 +2–3 帧；**所有人用同一数值会抹平轻重差异**。
  - Smash 4 / Ultimate 的停帧公式参考：`floor(伤害 × 0.3846 + 5)` / `floor(伤害 × 0.65 + 6)`，上限 30 帧——即停帧随伤害增长、封顶。
- 冻结对象：只冻结攻击方（有动作感）、只冻结受击方（利于连段）、双方都冻结（格斗传统）；我们以“双方都停但世界继续”或“整个世界短暂减速”实现更简单。
- 实现要点：不把时间缩放设成 0（避免除零/卡输入），用 `timeScale = 0.05–0.1` 或小帧数计数；**抖动时长要短于停帧**（GameRes：抖动时间应小于顿帧时间）；不要把 hitstop 用在每一次普通命中上，否则整体显得拖沓；留给有意义的命中（暴击、技能、精英、击杀、Boss 受击）。
- 实证：
  - arXiv:2208.06155 调查 96 款 Steam“格斗”标签游戏、28 万条中文评论（人工标注 5000 条，19 项特征框架），结论：**hitstop、音画一致、镜头控制**是影响打击感的三大因素；缺少任意一项体验显著下降（无 hitstop 的游戏被评“发软、像没打中”）。
  - J-STAGE（2026）测试：hitstop 最佳区间约 **0.1–0.2 秒**；超过 0.1 秒后好感迅速下降，到 0.4 秒时评价**比不加还差**；慢动作最佳 0.2–0.4 秒；主观强度排序：屏震 > 慢动作 > hitstop。
  - LMU 论文：hitstop + 屏震 + 镜头回弹呈现“先饱和后下降”的曲线；过短显得没分量、过长打断节奏；hitstop 必须和屏震一起评价。

## 四、屏幕震动（Screen Shake）

- 推荐模型：**创伤值（trauma）**——命中时 `trauma += amount`（夹到 0–1），每秒衰减约 1.5–2.0；`offset = maxOffset × trauma² × 噪声(t)`；平方让小幅震动保持克制、大事件才强烈（Eiserloh GDC 2016 “Juicing Your Cameras With Math”）。
- 数值经验（社区/参考文档汇总）：常规命中 2–4 px、重击/暴击 ≤12 px；单次持续 100–300ms；大事件才用大震动；不要整屏白噪声抖动，用平滑噪声/正弦叠加；**只震游戏世界，不震 HUD**。
- 震动要有来源方向（后坐反向），并与 hitstop 联动（先停帧再抖动，抖动短于停帧）。
- 无障碍：必须可通过设置关闭或降低幅度（见第七节）。

## 五、闪白 / 命中闪光

- 受击方单帧白闪或红闪（最常见红/白）1–3 帧，不影响碰撞体；暴击可用金色/橙色区分。
- 全屏闪光只用于 Boss 登场、阶段切换、重击，并受**闪光频率闸门**约束（每秒不超过 3 次，见第七节）；减少动效模式下应大幅减弱或关闭。

## 六、伤害数字（飘字）

- 暗黑 3 工程博客的规则（最系统的公开案例）：
  - 问题：战斗节奏快时数字铺满屏幕，大数字失去情绪冲击力。
  - 解决：可切换缩写数字（1.2M）与**橙色高亮“极大暴击”**。
  - 高亮规则：只有伤害 **> 10,000** 才参与；新数字必须**超过上一个橙色数字**才变橙；记录的最大值**每秒衰减 3%**；开局前 10 个大数字忽略（校准期）；10 秒没有造成伤害则重置。
  - 用颜色而非字号/闪烁/延长停留时间做区分，是出于**色盲可访问性**（橙色在 HSL 色轮上与其他职业颜色区分明显）。
  - 本地化数字格式（千分位/小数点），且刻意**不全缩写**——`1,000,000` 比 `1M` 更有满足感。
- 暗黑 4：为避免“十亿血量”与巨大的飘字，改用怪物护甲吸收伤害，让显示数字保持小且可读；玩家可分别开关普通命中/暴击/压制数字。Icy Veins 批评后期问题是**数量而非大小**：几十个微小伤害源“就是纯 clutter”，建议合并（aggregate）；GameStar 评论认为飘字把战斗变成“看表格”，遮挡受击动画与怪物设计；RPG Codex 争论：飘字是“最低成本的反馈”，也有人更偏好战斗日志、受击反应、音效、手柄震动等替代。
- 流放之路 2：没有全屏伤害数字，只在 Boss 血条等位置给少量数字；玩家讨论中有人指出“只有当敌人不是一两下就死时，你才真的需要数字”。
- 设计规则总结：
  1. 数字是**可选信息层**，必须能关/分级（全部 / 仅暴击 / 关闭）。
  2. 同一敌人短时间多次命中应**聚合**（如 0.15–0.25 秒窗口内合并为一个累加数字），避免割草类模板刷屏。
  3. 暴击/高伤用**颜色 + 大小 + 短标签**多重编码，不依赖单一颜色。
  4. 数字不要遮挡预警（前摇、地面提示）与受击动画；等级/层级上预警在飘字之上。
  5. 数值过大时用缩写（万/亿）但 Boss 或大事件可显示完整数字。
  6. 淡出/上浮时间约 0.6–0.9 秒；同一敌人同时最多 1–2 条飘字。

## 七、音效一致性与音频限频

- arXiv:2208.06155 把“音画一致性”列为三大因素之一：延迟或不匹配的音效会造成“不自然感”；单调的音乐/有限音效会拉低评价。
- 做法：同一类命中有 2–3 个音高/音色变体（随机 pitch ±5%）；重击加低频、轻击更短；暴击音与普通命中区分；Boss 技能有独立提示音并与其他音效错开；击杀、拾取类高频音效保留限频与突发上限（现有 `SFX_MIN_INTERVAL`、`SFX_BURST_LIMIT = 8/80ms` 是正确方向）。
- 音乐场景（标题/战斗/首领/胜利/失败）与音效要分轨，闪避/技能音不能盖住敌人前摇音；重要提示音（Boss 怒吼、弹幕发射）给予更高优先级与更低限频。

## 八、可读性与无障碍（Accessibility）

- **Xbox 无障碍指南 117（视觉干扰与动态设置）**：避免镜头震动、镜头晃动、动态模糊、鼠标模糊，或**提供关闭选项**；提供镜头灵敏度与关闭自动回中的能力；示例：Halo Infinite 对径向模糊、屏幕震动、全屏特效、速度线提供 0–100% 滑块；赛博朋克 2077 提供附加镜头运动量；上古卷轴 OL 提供第一人称头部晃动强度滑块。
- 实践模式：
  - 独立开关优于单一总开关：屏震、头部晃动、动态模糊、景深、色差、FOV 冲击、缩放、视差、屏幕扭曲、粒子、UI 动画。
  - “减少动效”总开关（对应 WCAG 2.1 `prefers-reduced-motion`）可覆盖滑块：震动归零、关闭 hitstop 与闪白等；需在进入游戏前可用并说明效果。
  - 减少动效时要**保留玩法信号**：FOV 冲击可保留 50% 幅度；用 UI/边缘暗角替代震动；不要在瞄准与朝向中绑定镜头运动。
  - **光敏性癫痫是安全问题而非舒适度问题**：遵循 WCAG 通用与红色闪烁阈值——内容闪烁不超过 **每秒 3 次**（大面积、高饱和红色最危险）；风险源包括全屏受击帧、稀有度揭晓频闪、闪电、枪口火焰、多人技能闪光叠加。应设置**全局闪光闸门（flash gate limiter）**，而不是靠单个特效自行约束。
  - 设置界面本身要安全：确认前不要演示强烈闪光/震动；提供即时取消/回退。
- 与现状对照：`reducedMotion` 已经用于跳过屏震（`addShake` 直接 return）与把全屏闪光 alpha × 0.35；`screenShake` 布尔开关已有；需要补的是：hitstop 是否受 `reducedMotion` 控制（应关闭）、飘字显示选项、屏震强度分档、闪光频率全局闸门。

## 九、常见设计陷阱

1. **每次普通命中都加 hitstop**：节奏拖沓；只给有意义的命中。
2. **hitstop 过长（>0.3 秒）**：超过 0.1 秒好感就开始下降，0.4 秒比不加还差；统一数值抹平轻重差异。
3. **时间缩放设为 0**：卡输入、除零、暂停问题；用 0.05–0.1 的缩放或计帧。
4. **屏震过大/过长/白噪声**：不适、画面糊、高帧率下不一致；改用 trauma² + 平滑噪声，2–4px 常规、≤12px 大事件、100–300ms。
5. **震到 HUD**：界面阅读困难；只震世界层。
6. **全屏闪光过频**：光敏风险；每秒 ≤3 次，红色大面积最危险；做全局闸门。
7. **飘字刷屏**：割草类几十个小数字变纯噪音；合并、限量、可关。
8. **只靠颜色区分暴击**：色盲不友好；颜色 + 大小 + 标签。
9. **没有减少动效/关闭选项**：违背 Xbox 117；默认值跟随系统 `prefers-reduced-motion`。
10. **音效叠加爆音/单调**：没有限频、没有变体、没有优先级；保持限频 + 突发上限 + 变体。
11. **反馈遮挡预警**：伤害数字盖住前摇/地面提示；预警层级必须最高。
12. **帧率相关反馈**：用帧数写死时长而非 dt 或秒；高刷/低帧表现不一致。

## 十、对《余烬裂隙》的落地建议

### A. 命中停顿（hitstop，新增）

- 在 `game.ts` 增加 `private hitStopT = 0` 与按“伤害等级”计算的停帧：
  - 普通命中：0–1 帧（≈16ms，仅当 `damage ≥ 敌人最大生命 15%` 或触发 `crit` 时给 1 帧；小怪密集普通命中不触发，避免拖沓）。
  - 暴击 / 技能命中：3–4 帧（50–66ms）。
  - 重击（重武器、E 技能、炮塔炮弹）：5–8 帧（83–133ms）。
  - 击杀 / 精英击杀 / 暴击击杀：6–10 帧（100–166ms），击杀 Boss 可用 0.2 秒慢动作（0.2–0.3 时间缩放）而非硬停。
  - 总上限 0.2 秒（`HITSTOP_MAX = 0.2`）；同帧多目标命中取最大值不叠加。
- 实现方式：在主循环里 `const simDt = this.hitStopT > 0 ? dt * 0.08 : dt;`——世界模拟（`simulate(simDt)`、粒子/特效/飘字、冷却、计时器）走缩放后的 `simDt`，而 `updateCamera`、`ui.update`、`updateScreenFlash`、音乐、输入保持真实 `dt`（或在 `simulate` 内部统一缩放需要暂停的计时）。`hitStopT -= dt`（按真实时间递减）。不要设置 0，避免除零与输入卡死；暂停/弹窗时清空 `hitStopT = 0`。
- `controlPrefs.reducedMotion` 为真时跳过 hitstop；新增可选偏好 `hitStop`（bool，默认 true）以便玩家单独关闭。
- 新增 `addHitStop(seconds)` 私有方法（中文注释）并在 `spawnDamageNumber` 调用方或 `damageEnemy` 的关键路径调用；推荐在 `damageEnemy(...)` 返回实际伤害后按“是否暴击 / 是否击杀 / 来源”决定停帧。

### B. 屏震升级（trauma 模型）

- 新增 `private trauma = 0`、`private shakeTime = 0`，把现有 `addShake(magnitude, duration)` 内部改为 `trauma = min(1, trauma + magnitude / 12)`（或保留接口、用 `magnitude` 映射 trauma）；`updateCamera(dt)`：
  - `trauma = max(0, trauma - dt * 1.8)`；
  - `offset = MAX_SHAKE_PX × trauma² × noise`（`MAX_SHAKE_PX = 10`；噪声用两路不同频率的正弦叠加 `sin(t*37) + 0.5*sin(t*61 + 1.3)` 之类，或小型平滑噪声，不再每帧 `Math.random()` 白噪声）；
  - 强度分档：常规命中 trauma +0.15（≈1.5–2px）、暴击/精英 +0.3（≈3–4px）、Boss 技能/重击 +0.55（≈6–7px）、大事件上限 +0.8（≤10px）；时长由 trauma 自然衰减（约 0.3–0.6 秒内归零）。
  - `screenShake === false` 或 `reducedMotion === true` 时 `trauma = 0` 并归位；新增 `shakeScale`（0–100%，默认 100%）可选设置，作用于 `MAX_SHAKE_PX`。
  - 只偏移 `this.world.position`，不动 `textLayer`/HUD。
- 保留现有 `addShake(magnitude, duration)` 的调用点并逐一复核力度是否合理（可先统一按 trauma 走）。

### C. 飘字（伤害数字）

- 新增偏好 `damageNumbers: 'all' | 'crit' | 'off'`（默认 `all`），`ControlPrefs` 增加字段与持久化；`reducedMotion` 不强制关闭，但默认 `all`。
- 聚合：`spawnDamageNumber` 增加同目标聚合——在 `0.18` 秒窗口内对同一敌人（用 `enemy.id` 或弱引用）的普通伤害合并为一条，数值累加并更新文本；暴击单独显示不合并（或暴击触发时把当前聚合数立刻结算并显示暴击）。
- 视觉：暴击保留“暴击 + 金色 + 更大字号”，再叠加一个简短符号（如 `★` 或 `！`）避免只靠颜色；伤害超过敌人最大生命 25% 或暴击时用更大字号；高伤高亮仅在“大于该敌人近期最大数字”时点亮（参考 D3 的橙色高亮与 3%/秒衰减，简化实现为“同一敌人 8 秒内递增最大值的 1.05 倍才高亮”）。
- 数量：保留 72 条总上限；割草/千军模板建议模板级或自动规则“普通伤害每 0.25 秒每敌人最多 1 条”，Boss/精英数字优先级更高；把 `textLayer` 放在预警图层之上但低于 HUD。
- 现有 `FLOAT_STYLES` 的 `enemy / crit / player / heal / info` 五类保持；补充“高亮”样式（`crit` 已是金色，可加 `bigCrit`）。

### D. 闪白与闪光闸门

- 敌人受击：在受击敌人精灵上叠加 1–2 帧白色 tint（`setTintFill` 或短时叠加 flash），暴击用金色/橙色 tint；不要全屏闪。
- 全屏闪光：`flashScreen(alpha, color)` 增加全局闸门 `private lastFlashAt = 0`，最小间隔 `0.34` 秒（对应每秒 ≤3 次）；大面积红色/白色闪光 `alpha` 上限 0.35；`reducedMotion` 时 alpha × 0.35 或直接跳过（除 Boss 阶段切换可保留极低 alpha）。
- 所有新增模板特效（塔防爆炸、怪物弹幕、卡牌出牌等）的闪光统一走 `flashScreen`，由闸门兜底。

### E. 音效提示

- 保持 `SFX_MIN_INTERVAL` 与 `SFX_BURST_LIMIT`；为新模板新增音效时沿用同一限频表：塔防 `towerShoot`(60ms)/`towerBuild`/`towerUpgrade`/`towerSell`、搜打撤 `lootTick`/`extractStart`/`extractDone`、赌坊 `dice`/`coin`/`chip`/`cardDraw`/`cardPlay`、试炼 `cursePick` 等；爆炸/全屏类（`explode`/`slam`/`bossRoar`）给更高限频（≥90–120ms）。
- 音效变体：`hit`/`crit`/`enemyDie` 等用随机 pitch ±5% 或 2 个采样交替（在 `AudioKit` 中实现）；重击叠加低频（参考 Vlambeer 的“加低频”）。
- 重要提示（Boss 前摇、弹幕发射、祭坛出现）优先级高于普通命中；同一帧多个提示音时只播最高优先级，其余丢弃或延迟。
- 音频设置已有 `sfxVolume`/`musicVolume`；保持 `mute` 快捷键。

### F. 设置与偏好（`prefs.ts` 的 `ControlPrefs` 新增字段）

- `hitStop: boolean`（默认 true）。
- `damageNumbers: 'all' | 'crit' | 'off'`（默认 `all`）。
- `shakeScale: number`（0–1，默认 1）。
- 现有 `screenShake`、`reducedMotion` 保留；`reducedMotion` 时：跳过 hitstop、震屏归零、全屏闪白 ×0.35（已有）、“减少动效”可在设置页说明涵盖范围。
- 解析与持久化沿用 `parseControlPrefs`（`src/game/prefs.ts` 第 621–641 行附近）：非法值回退默认，新字段缺省值兼容旧存档。
- 设置页（`src/ui` 或游戏内设置面板）加入以上开关与滑块，中文标签：“打击停顿”“伤害数字（全部 / 仅暴击 / 关闭）”“屏幕震动强度”。

### G. 自动化测试关注点

- hitstop：`addHitStop` 设置秒数并封顶 0.2；`hitStopT > 0` 时模拟 `dt` 被缩放、真实时间照常递减；`reducedMotion` 或 `hitStop=false` 时不生效；暂停/重开清零。
- 屏震：trauma 叠加封顶 1、按 `dt × 1.8` 衰减；偏移幅度与 `trauma²` 成正比且 `screenShake=false`/`reducedMotion` 时恒为 0；`shakeScale` 线性生效；世界层偏移不影响 HUD 层。
- 飘字：`damageNumbers='off'` 不生成伤害数字（治疗/金币等其它飘字保留）；`'crit'` 只显示暴击；同敌人 0.18 秒内普通伤害合并累加；暴击不合并；总条数不超过 72。
- 闪光闸门：0.34 秒内第二次全屏闪光被忽略或降至 0；`flashScreen` 的 alpha 上限生效；`reducedMotion` 下 alpha 缩放。
- 音效：新音效都登记在 `SFX_MIN_INTERVAL` 或默认值兜底；突发上限仍为 8/80ms；`mute` 时 AudioKit 不播放（若已有测试则复用）。
- 偏好：旧 `ControlPrefs`（无新字段）解析后得到默认值；非法 `damageNumbers` 值回退 `all`；`shakeScale` 夹在 0–1。
- 模板冒烟：现有 45 项测试与新增测试全部通过，`npx tsc --noEmit` 与 `npm run build` 无报错。
