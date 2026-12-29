# 第 06 轮：首领连战与双首领专题（Boss Rush / Dual Boss）

- 调研时间：2026-12-25 23:08（调研阶段第 6 轮）
- 对应模板：首领连战（bossrush）与双王轮影（twinboss）
- 检索关键词：`boss rush game design boss gauntlet healing blessings between bosses pacing Furi Hades design analysis`、`dual boss fight design two bosses same time aggro positioning telegraph gank fight design lessons`、`首领连战 双BOSS 设计 机制 阶段转换 仇恨 恢复 祝福 惩罚 设计分析 动作游戏`、`Ornstein and Smough dual boss design analysis attack alternation phase two heal punish spacing`

## 一、来源清单

- [What Is A Boss Rush? Modes, Examples, And Why The Fights Keep Coming — Pudgy Cat](https://pudgycat.io/what-is-boss-rush-explained/)
- [Boss rush, le plaisir d'enchaîner les combats de boss — Pudgy Cat](https://pudgycat.io/fr/quest-ce-quun-boss-rush-modes-exemples-et-combats-a-la-chaine/)
- [The Importance Of Dark Souls' Ornstein And Smough Boss Battle — TechRaptor](https://techraptor.net/gaming/features/dark-souls-ornstein-and-smough-boss-importance)
- [Dark Souls: Ultraharte Lösung（走位、治疗惩罚与柱子的用法）— GameStar](https://www.gameswelt.de/dark-souls/komplettloesung/ultraharte-loesung-149215/36)
- [Ornstein and Smough — Dark Souls Wiki / IGN](https://rc.www.ign.com/wikis/dark-souls/Ornstein_and_Smough)
- [Qué jefe de Dark Souls Remastered deberías matar primero — 3DJuegos](https://www.3djuegospc.com/guias-y-trucos/que-jefe-dark-souls-remastered-deberias-matar-primero-ornstein-smough)
- [双 boss 一定是粪设计吗？打影之刃的沐小葵有感 — Stage1st](https://stage1st.com/2b/thread-2293542-2-1.html)
- [这视频说的挺好，这游戏双 boss 就是教科书级的优秀 — NGA](https://ngabbs.com/read.php?tid=41512080)
- [Forebrothers Signis & Gron — Hollow Knight Wiki](https://hollowknight.wiki/mw/index.php?title=Forebrothers_Signis_%26_Gron)
- [Onimusha: Way of the Sword 攻略：全 Boss 擊敗指南 — games.gg](https://games.gg/zh-Hant/onimusha-way-of-the-sword/guides/onimusha-way-of-the-sword-%E6%94%BB%E7%95%A5%E5%85%A8-boss-%E6%89%93%E6%B3%95%E8%A9%B3%E8%A7%A3/)
- [Honing the Blade: Evolving Combat（GDC）— GDC Vault](https://gdcvault.com/play/1035687/Honing-the-Blade-Evolving-Combat)
- [Hades 腾跃评测（祝福与 Boss 循环）— 17173](https://newgame.17173.com/content/10022020/080039017.shtml)
- [Hades 新游速递（构筑与战斗分析）— NGA](https://ngabbs.com/read.php?tid=19600608)
- [Hades 敌人预警时间研究（~800ms 前摇与 400–500ms 有效感知）— Theseus 论文](https://www.theseus.fi/bitstream/handle/10024/900621/Thesis_Minenko_Egor.pdf?sequence=2)
- [Boss 范式扩展（多体共生/伪 KO 反转）— act-combat-design](https://github.com/koisama0411/act-combat-design)

## 二、首领连战（Boss Rush）的设计原则

### 1. 结构与定位

- Boss rush 把 Boss 战密集排在一起，减少探索与杂兵，把时间集中在“一系列重大考验”上：`less time finding the next challenge, more time learning how to survive it`。
- 形态：终盘 boss 重赛（Megaman / Sekiro Reflections）、独立挑战模式（Dead Cells Boss Rush、Sekiro Gauntlets）、整个游戏围绕 Boss 构建（Furi、Cuphead）。
- 关键吸引力是“去掉赶路后的精通快感”：原来不可能的招式变得能认出，险过变成干净闪避；玩家接着追求更快、少受伤或用更苛刻的配装。

### 2. 连战间的恢复规则

- 两种主流：**每场之间满血**（每场都是独立的新鲜考验）与**伤害继承**（变成耐力挑战，早期马虎会在后期付账）；没有哪种天然更好，关键是规则清晰、玩家理解、有可行提升途径。
- **Furi 的“回合/命数”系统**：玩家有 3 条命，Boss 的命数等于它的阶段数；玩家死亡时不是整场重来，而是**当前阶段重启**；每当 Boss 掉一条命（进入下一阶段），玩家回满血并恢复一条命。于是每个阶段大致有一次“免费死亡”，把学习曲线切成线性小块，降低整场重试的挫败。
- **Sekiro Gauntlets**：必须连续通过、失败即重来，同时调整攻击力并说明消耗品如何处理；Reflections 可单独练习某场 Boss。练习模式的价值是省去走到战场的时间。
- 失败检查点设计：Furi 按阶段重启；我们的连战模板可用“每击败一位首领回复 `bossRushHealPct`（30%）” + 连战祝福作为恢复节奏。

### 3. 连战间的资源与祝福

- 有限次数的强力攻击/资源带来取舍：现在用掉会改变之后的选项；若每场之间全部重置，焦点转向用现有工具解决单场。
- **Hades** 的波间奖励房：`+25 生命 / 神祇祝福 / 升级 / 商店`，构成反复出现的风险抉择（残血时选稳妥回血，还是赌一个可能出稀有/史诗的祝福）；祝福与武器组合带来深度构筑，常被比作《杀戮尖塔》的牌组构筑。
- 我们的 `bossRushBlessingEnabled` 连战祝福与之对应：每个首领后三选一，选项要有真实取舍而非纯数值堆叠，例如：
  - 「余烬回复」回复 35% 最大生命；「狂怒」本局攻击 +12%；「疾速」攻速 +10%；「壁垒」受伤 −10%；「寒霜之心」技能冷却 −15%；「猎手」暴击率 +8%。
- 建议连战祝福仅在 `bossrush` 模式生效，并可叠加（显示层数）。

### 4. 节奏、难度与变化

- 连战不必越打越难，**节奏变化**（一个考耐心、一个考走位、一个考不慌）比单纯叠血量更能保持趣味；文章比喻“Five identical health bars wearing different hats”是反例。
- 顺序设计：固定顺序可推向高潮；自选顺序让玩家规划路线；随机化带来不确定性。我们的 `bossrush` 用固定顺序（巨像→霜狱→主母→君王）。
- 呼吸空间：快速切换适合重复挑战为主的模式；叙事战役则需要停顿。Furi 的 Boss 间步行段是刻意留白（给故事、音乐与情绪恢复），但被批评为不可跳过时拖节奏；因此转场应 ≤ 1.5 秒并可跳过。
- 难度模式：Furi 的 Furier 难度不是单纯加数值，而是重做招式模式与遭遇内容（甚至增加 Boss）。对应我们的“模板/难度档”应改变机制（新词缀、双王、新弹幕）而非只乘 HP。
- 可加“再战/练习”入口（标题页或结算页），让玩家重打已遇到的 Boss——不强制，但很契合连战主题。

## 三、双首领（Dual Boss）的设计原则

### 1. 常见失败模式（玩家批评最多的）

- **真 2v1 自由攻击**：两个 Boss 同时无约束地压上来，只能靠给玩家超模或偷偷削弱 Boss 伤害来补偿（“把一管血分给俩人”），玩家能察觉。
- **打断输出窗口**：破防/硬直奖励的窗口被另一位 Boss 的攻击打断；甚至被破防的不是当前锁定的目标。
- **锁定/镜头失效**：锁定无法切到屏幕外 Boss，或 Boss 在屏幕外攻击。
- **画面过载**：两个 Boss + 小怪 + 岩浆/机关 + 小场地叠加，信息过密。
- **场地拥挤**：小场地让走位选择消失。

### 2. 被称赞的设计模式

1. **轮流进攻（1v1 + 场边干扰）**：同一时间只有一位 Boss 进攻，另一位待机/走位或只释放有预告的场地干扰；交接有明确提示（语音/音效/图标）。例子：黑神话悟空的多组双 Boss、鬼武者风雷兄弟、仁王部分双人战。
2. **互补角色而非复制品**：一个负责压制、一个负责制造破绽；或一个近战快速、一个远程/重击。Ornstein & Smough：Ornstein 快速灵活、追击玩家，Smough 缓慢沉重、用大锤覆盖破绽；玩家必须利用速度差把两人分开。
3. **同步/不可应答窗口的预告**：影之刃零沐小葵战——两人的蓝光同步出现，红光一次只来一个，确保“没有无法应对的组合”；并有合体终结技。
4. **击杀顺序的后果**：先杀谁决定后续体验。O&S：一方阵亡后，幸存者**吸收力量、回满血并获得新招式**（Super Smough 或 Super Ornstein），付出不同回报（更容易的 Boss vs 特定戒指）；Silksong 双兄弟：第二阶段召出另一人，一方倒下后幸存者回血至 350 且岩浆地形变化，因此玩家倾向集火一个。
5. **仇恨交替 / 团队机制**：WoW 双子皇帝需要坦克“仇恨乒乓”并处理仇恨清零。
6. **友军伤害与环境利用**：DMC3 双刀 Boss 可引两人互砍；黑神话部分敌人之间也有友伤判定，可风筝一个去吃另一个的攻击。
7. **清晰的站位与安全区**：攻略共识——永远先看清另一个在做什么；只在两者都在远处或隔着柱子时治疗；把柱子/地形当隔断。游戏侧要提供可用的隔断与明确的地面预告（危险区边界与实际命中区一致、固定轨道而非追踪、测试中被边缘擦到就延长预告）。
8. **数值回调**：每个 Boss 的 HP 约为单人 Boss 的 55–65%，伤害约 0.75×；惩罚窗口不少于 0.8 秒且不应被另一位 Boss 的普通攻击覆盖。

### 3. 关键数值参考

- O&S：Ornstein 1,640 HP → Super Ornstein 2,646；Smough 2,981 HP → Super Smough 3,900（第二阶段回满并增强约 +60% 生命）。
- Silksong 双兄弟：第二阶段幸存者回复至 350 HP。
- Furi：玩家 3 命、Boss 阶段数 = Boss 命数，阶段重启。
- Hades 预告：平均约 800ms 前摇；颜色渐变式预告（逐渐变白）实际可感知时间约 400–500ms（受注意力与反应延迟影响）→ 前摇应 ≥ 0.6–0.8 秒并用颜色/缩放双重强调。

## 四、常见设计陷阱

1. 连战全部“同一个 Boss 换皮”：应让每个 Boss 考察不同能力（耐力、走位、爆发、读招）。
2. 连战没有恢复规则或不清晰：玩家带着残血进入下一场却不知道为什么；应明确显示“连战祝福/回复百分比”。
3. 双 Boss 真 2v1 且无换手：改为“一次只放一个强攻招，另一个给有预告的干扰”。
4. 锁定与屏幕外攻击：双王应保持两者都在可达/可见范围内，或在屏幕边缘给出方向指示。
5. 击杀顺序无意义（先杀谁都一样）：应让幸存者形态不同或触发不同奖励。
6. 阶段转换无提示、无缓冲：转换瞬间清场击退并给 1.5–2 秒新阶段亮相连招。
7. 双 Boss 血量不降：两倍血量 + 两套招式会让战斗拖成耐力战，应降低单体 HP 到 55–65%。
8. 转场过长或不可跳过：超过 2 秒的对话/演出会破坏连战节奏。

## 五、对《余烬裂隙》的落地建议

> 目标：首领连战强化“一鼓作气 + 祝福构筑 + 阶段推进”的节奏；双王轮影从“轮流出场”升级为“同场双王 + 轮流进攻 + 击杀顺序后果”，且两套配置都可通过规则字段在编辑器调节。

### 1. 首领连战（bossrush 模板）

- 保持 4 波固定顺序（巨像→霜狱→主母→君王），波次间给 1.2 秒转场播报；首领登场台词沿用 `bossDef.entrance`。
- **连战祝福**（强化现有 `bossRushBlessingEnabled`）：每位首领陨落后弹出三选一祝福（同时回血 `bossRushHealPct` 30%）：
  - 余烬回复：立即回复 35% 最大生命；
  - 狂怒：本局攻击力 +12%；
  - 疾速：本局攻击速度 +10%；
  - 坚壁：本局受到的伤害 −10%；
  - 猎手：本局暴击率 +8%；
  - 余烬共鸣：本局技能伤害 +15%、冷却 −10%。
  - 6 个选项按不重复随机抽 3 个；可叠加显示层数；选择后进入下一波。
- **阶段推进**：每位首领在 50% 生命时进入第二阶段（不变身也行，至少换招：攻速 +10%、加入一个此前没用过的技能或弹幕），并做一次无伤转场（清掉当前弹幕、击退玩家、1.2 秒亮相连招）。
- **再战入口**：标题页/结算页提供「首领再战」按钮，直接从第一位首领开始（不保存进度），方便练习。
- 模板参数：`bossRushHealPct: 0.3`、`bossRushBlessingEnabled: true`、`altarEnabled: false`、`waveEventsEnabled: false`（避免和连战祝福重叠）。

### 2. 双王轮影（twinboss 模板）

- 新增规则组 `twinBossEnabled`（或复用 `bossRushBlessingEnabled` 旁的新字段）：
  - `twinBossMaxSeparation`：两位首领距玩家的最大距离（建议 620），超出则向玩家/场地中心靠拢；
  - `twinBossTokenSeconds`：攻击令牌轮换间隔（建议 3.5 秒）；
  - `twinBossEnrageHealPct`：幸存者狂暴回复比例（建议 30%）；
  - `twinBossPartnerHpMult`：双王同场时各单位 HP 倍率（建议 0.6）、伤害倍率 0.75。
- **同场出生**：每波双王在场地两侧同时登场（左右各一），HUD 显示两位首领血条；屏幕边缘给离屏首领方向指示（箭头 + 色点）。
- **轮流进攻（攻击令牌）**：
  - 同一时间只有持有令牌的首领可以释放强攻/冲锋/弹幕；另一位处于“游走/蓄力”状态，只做走位或以 0.7 秒前摇释放可躲避的场地干扰（如落点火圈，同一时间最多 1 个）。
  - 令牌每 3.5 秒或当前首领完成一次长招后交换，交换时先由另一位播放 0.5 秒明显的“接手”预告（颜色闪烁 + 音效 + 短台词），保证没有无法应对的组合。
  - 复合攻击（如双人合击）只在双方距离近且玩家可见时出现，且至少留 1.2 秒前摇与固定轨道。
- **互补角色搭配**：每波由互补类型组成，例如：
  - 巨像（慢重击）+ 霜狱（冻结弹幕）；主母（召唤/瞬移）+ 君王（冲撞/弹幕）；裁决者（机关弹幕）+ 幻后（分身/突袭）。
  - 近战型始终贴近玩家、远程型保持 300–420 距离；确保速度差让玩家能把两人拉开（Ornstein & Smough 原则）。
- **击杀顺序后果**：
  - 任一首领阵亡后，幸存者立即**狂暴**：回复 30% 最大生命、体型 +10%、攻速 +15%，并解锁 1 个新招式（如巨像获得地震波、霜狱获得冰环）；击杀顺序不同 → 留场者不同 → 体验不同（先杀快攻手 vs 先杀坦克）。
  - 击杀时给出 1.5 秒清场击退 + 播报“×× 陨落，×× 狂暴”。
- **血量与平衡**：双王同场时每位 HP ×0.6、伤害 ×0.75；狂暴后按单人 Boss 的 0.9 倍处理。转场/死亡动画 ≤1.5 秒。
- **祝福**：保留 `bossRushBlessingEnabled`（双王波之间也弹三选一祝福），回复 `bossRushHealPct` 25%。
- **专属恩赐**：如「王者克星」（对首领伤害 +15%）、「双生共鸣」（同时命中两个目标时伤害 +20%）、「破阵」（击杀首领后 8 秒攻速 +25%）、「余烬护盾」（狂暴阶段受伤 −15%）。
- **模板参数**：模式 `bossrush`、流派 `frost`、6 波、`bossRushHealPct: 0.25`、`bossRushBlessingEnabled: true`、`altarEnabled: false`、`waveEventsEnabled: false`；波次 1–6 依次为 2 个首领组合（第 1 波入门双王，第 6 波为君王 + 主母的最终双王）。

### 3. 可读性与测试

- 前摇 ≥ 0.6 秒（重招 ≥ 0.9 秒），用颜色渐变 + 缩放 + 地面危险区三重提示；危险区边界与命中判定一致；危险区用固定轨道而非追踪。
- 自动化测试关注：
  - 连战祝福在每次首领击败后弹出且数值正确生效（attackMult/attackSpeed/damageReduction 等统计进入 `stats`）；
  - 双王同场：同一时间只有持令牌者释放强攻招；令牌按 `twinBossTokenSeconds` 交换；
  - 击杀一位后幸存者回血、狂暴并解锁新招；先杀 A 与先杀 B 的幸存者不同；
  - 双王各单体 HP 符合倍率；两位首领都在场地范围内且不会同帧同时释放不可躲避的合击；
  - 连战/双王模板生成配置校验无错误，内置示例可正常进入第 1 波。
