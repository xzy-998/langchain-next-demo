# 验收报告（WP11）

- 日期：2026-12-28 20:18（+08）
- 范围：功能制作阶段 WP0–WP11 全部工作包；本报告对应设计映射文档 `99-design-mapping.md` 第八节验收清单与 WP11 行。
- 阶段状态：功能制作阶段（implementation）已用 11h27m / 24h，剩余 12h33m，截止 2026-12-29 08:51:58 +08。所有计划内工作包已完成并通过验收，但未满最短 24h，尚不能执行 `start-phase done`，阶段继续保持 implementation。
- 说明：全部预览实测均在静音状态下进行（`localStorage['ember-rift-mute-v1']='1'`，`sfxVolume=0`、`musicVolume=0`）。未自动提交或推送，所有改动保留在工作区。

## 一、工程检查（8.1）

| 项目 | 命令 | 结果 |
| --- | --- | --- |
| 类型检查 | `npx tsc --noEmit` | 0 错误 |
| CSS 规范 | `node scripts/check-css.mjs` | 通过（已检查 3 个样式文件及内嵌样式，无 gap / row-gap / column-gap） |
| 自动化测试 | `node --no-warnings --test tests/*.test.mjs` | 226 / 226 通过，0 失败，0 跳过（含 Electron 导出冒烟与离线全流程） |
| 生产构建 | `rm -rf dist && npm run build` | 成功（先执行 check-css 与 tsc，再 vite build，819 个模块，6.63s） |
| 工作区 | `git status --short` | 仅预期改动：30 个已修改文件 + 新增源码模块 20 个 + 新增测试 11 个 + `docs/` + `scripts/task-watchdog.mjs`；无临时文件；未自动提交 |
| 注释与文案 | 抽查新增/修改方法 | 新增方法均有中文注释，设置项与说明为中文 |

### 生产产物体积（dist 3.2 MB，共 19 个文件）

| 文件 | 大小 | gzip |
| --- | --- | --- |
| `assets/index-*.js`（主入口） | 1111.28 kB | 357.65 kB |
| `assets/_virtual_standalone-engine-*.js`（独立 HTML 导出内嵌引擎） | 1465.97 kB | 427.07 kB |
| `assets/editor-*.js`（后台配置器） | 120.80 kB | 39.37 kB |
| `assets/templates-*.js` | 68.77 kB | 23.77 kB |
| `assets/studio-*.js`（小游戏工坊） | 40.52 kB | 14.03 kB |
| `assets/examples-*.js` | 8.30 kB | 4.20 kB |
| `assets/dom-*.js` | 66.22 kB | 24.00 kB |
| 三个样式文件 `index / studio / dom` | 5.87 / 26.40 / 38.67 kB | 1.81 / 5.37 / 7.70 kB |
| 其余渲染器分包（WebGL / WebGPU / Canvas / RenderTarget 等 7 个） | 18.50–78.12 kB | — |

清理说明：构建前删除旧 `dist/`，避免 Vite 未清空输出目录导致的旧哈希分包堆积（清理前目录约 89 MB / 666 个文件，其中含 37 个历史独立引擎分包；清理后为 3.2 MB / 19 个文件）。Vite 对两个 >900 kB 的入口分包给出体积提示，属于主包与导出内嵌引擎的预期体积。

## 二、四个新模式实测（静音预览，调试 API + 真实输入）

预览环境：Vite 开发服务 `http://localhost:33080`，桌面视口 1024×768（逻辑舞台 1440×810 等比缩放），移动端模拟 375×812 与 667×375。

### 2.1 塔防（`?example=defense`）

- 开局：状态 playing，金币 160，12 个建塔点，塔防路径 lane。
- 键盘流程：选中建塔点 0 → 箭塔 → 确认，扣 25 金（首座箭塔半价）得 135 金，`firstArrow=true`、选中该塔；`U` 升级 Lv2（累计投入 65、金币 95）；`T` 切换索敌 最前→最强；`X` 出售返还至 140 金并生成 2 秒撤销快照；`Z` 撤销后恢复 Lv2 塔与 95 金、撤销快照清空。步进 9 秒后出现首次升级三选一、击杀 3、金币 107、第 1 波进行中。
- 建塔菜单（本次补全）：选中建塔点后画布下方弹出建造菜单（4 张塔种卡片 + 确认建造 / 取消），存活塔选中时显示 升级 / 出售 / 切换索敌 / 取消。桌面鼠标（合成 PointerEvent 映射到逻辑坐标）实测：点建塔点 → 选「速射塔」→ 确认，金币 160→95、建成速射塔 Lv1；点出售，金币回到 140、防御塔移除；再选中建塔点 4 菜单正常弹出。截图核对菜单与底部技能栏、地图元素无重叠。
- 手柄（注入模拟标准手柄）：`A` 首次按下选中建塔点 0，左摇杆右移切换建塔点 1、下移切换塔种 箭塔→速射塔，`A` 建成速射塔 Lv1（160→95），再按 `A` 升至 Lv2（95→43）；左移切回建塔点 0，`B` 取消选中，金币不变、已建塔保留。

### 2.2 搜打撤（`?example=bounty`）

- 开局：突袭 1/3、倒计时 210 秒、5 个搜刮点、2 个撤离点、悬赏目标 3、背包 8 格、安全箱 2 格。
- 单点读条：传送到搜刮点后开始普通箱读条 0.8 秒，步进 260ms 进度 0.267；调用打断后按读条时长 50%（0.4 秒）回退、进度夹到 0；再步进 200ms 进度 0.2，继续步进 800ms 完成搜刮，背包 1、该点已搜。
- 一整局：搜刮第 3 个点完成（背包 2）→ `G` 把估值最高物品存入安全箱 → 生成稀有度 4 物品入包 → 成功撤离进入营地（第 1 次撤离、金币 90、生命 386）→ 营地购买保险（-40 金，生效「阵亡返还 50% 流失物品」）→ 出发第 2 突袭 → 撤离成功（营地）→ 出发第 3 突袭 → 撤离成功，状态 victory，撤离 3/3，无败因，金币 110。
- 阵亡：突袭中击杀主角 → 状态 gameover，败因「在突袭中阵亡，未能撤离」，结算页显示三栏带出/损失/保留与「一键重试（Enter）」。
- 触控（667×375 横屏移动端模拟，`touchMode=true`、`showTouchUi=true`）：技能键上方显示「搜刮」「安全箱」专用按钮。真实触控 API 依次点按：搜刮按钮开始读条（0.8s）→ 再次点按取消读条 → 第三次点按并等待 950ms 完成搜刮（第 1 点已搜、背包 2、估值 32）→ 生成稀有度 3 物品（背包 3、估值 102）→ 点按安全箱按钮，估值 70 的物品移入安全箱（背包 2/估值 32，安全箱 1/估值 70）。
- 手柄（注入模拟标准手柄）：靠近搜刮点按 `A` 开始读条，松开后再按 `A` 取消；等待 900ms 搜刮完成；生成稀有度 3 物品后摇杆向上存入安全箱（安全箱 1、估值 70）；到下一搜刮点按 `A` 开始读条、再按 `A` 取消成功。

### 2.3 命运赌坊（`?example=gamble`）

- 开局进入教学局赌桌（状态 gamble，筹码 100，押注 10，玩家 ♠10♥9=19，押注档位 [10,25,50]）。
- 键盘：停牌（`D`）→ 庄家 18 点，玩家胜，赔付 20、净收益 +20、筹码 120；回车继续 → 回到 playing 第 1 波。
- 老虎机：设击杀 7 后强制触发首转，符号 [星,币,心] 散牌无效果；模拟三连宝石（倍率 1.0→1.3）、三连币（筹码 +20，金币 120→188）。
- 赌桌：筹码 300 后打开波间赌桌（押注档位 [30,75,150]），回车发牌（押 30，玩家 ♦4♠Q=14）→ 停牌 → 庄家 25 点落败；随后再开一桌选中「离开」返回 playing（金币 348、开桌 2 次、净 +68、倍率 ×1.3）。
- 手柄（注入模拟标准手柄）：教学局玩家阶段按确认键停牌，结算获胜 +20；再按确认键选择结果首项「继续」，收桌并进入第 1 波。

### 2.4 尖塔牌组（`?example=deck`）

- 开局：状态 deck，第 1/12 层战斗，2 名尖塔信徒（各 24 血，意图「力量 +2」），手牌 5 张（防御/防御/打击/防御/打击），能量 3，生命 100，牌组 10 张；楼层计划为 普通 1–3 / 首领 4 典藏长 / 营地 5 / 普通 6–7 / 首领 8 守钟人 / 营地 9 / 普通 10 / 营地 11 / 首领 12 尖塔之主。首分钟引导 deck-1 显示在牌组面板提示行。
- 出牌与能量：打出打击（c4）使敌人 24→18、能量 3→2、弃牌堆加入打击；能量清零后打重击（c10）被拒绝，理由「能量不足」、提示行显示「能量不足」；补满能量后空格结束回合，进入第 2 回合（能量 3、重新抽 5 张、敌人意图变为「攻击 7」，力量 +2 生效）。
- 整层推进：自动回合 5 回合清掉第 1 层，进入奖励三选一（余烬回响 / 易伤诅咒 / 铁壁），选首张后牌组 11 张并进入第 2 层（尖塔信徒 24 血、巨口兽 30 血）。
- 自动推进（贪心 AI `deckAutoResolve`）：连打到第 12 层首领战失败，结算页状态 gameover、败因「在尖塔第 12 层生命归零」，统计：战斗胜场 8、首领胜场 2、加牌 8、出牌 106、造成伤害 976、金币 72、回合 46、遗物余烬之书 1 层 / 荆棘吊坠 2 层、牌组 18 张、评分 749，「一键重试（Enter）」。该结果为贪心 AI 的真实对局结果（A0 自动通关率校准值 56%），非缺陷。
- 手柄（注入模拟标准手柄）：左摇杆右移选中第 2 张手牌（padIndex 0→1），确认键打出防御（格挡 5、能量 3→2、手牌 4、弃牌堆 +1、默认目标 `spireCultist#0`），`X` 键结束回合进入第 2 回合（能量 3、手牌 5、来袭 14、生命 100）。

## 三、本轮验收补强

1. **搜打撤触控按钮**：`aim.ts` 新增 `ExtractionTouchButtonRole/Layout` 与 `extractionTouchButtonLayout(width, height, mirror)`；`game.ts` 触控层新增「搜刮」「安全箱」按钮（仅在搜打撤突袭中显示，随左右手布局镜像），点按分别等同 `F` 开始/取消搜刮读条与 `G` 存入安全箱。
2. **塔防建造菜单**：`aim.ts` 新增 `towerMenuLayout(width, height, mirror, row1, row2)` 与 `pointInRect`；`game.ts` 新增 `buildTowerMenuSpec / refreshTowerMenu / handleTowerMenuPointer / activateTowerMenuButton` 与独立菜单图层。选中建塔点显示塔种卡片（名称、造价、金币不足红字、当前塔种高亮）+ 确认建造 / 取消；选中已毁塔显示重建 / 取消（攻城）；选中存活塔显示 升级（等级与费用或已满级）/ 出售（返还数额）/ 切换索敌 / 取消。鼠标、触控与手柄共用同一命中区域，状态键去重，金币或塔状态变化时自动刷新。
3. **触控优先响应修正**：塔防模式下点按建塔点/防御塔优先于虚拟摇杆判定（此前 lane 路径 12 个建塔点全部位于左手摇杆区，触控点按会被摇杆吞掉），点空白处先取消选中再按普通触控处理；菜单面板内的点按优先消费，不穿透到地图。
4. **手柄扩展**：塔防（左摇杆左右切换建塔点/防御塔、上下切换塔种，`A` 建造/重建/升级，`B` 取消选中，未选中时仍为闪避）；搜打撤（`A` 开始/取消搜刮读条，摇杆向上存入安全箱）；赌桌与牌组沿用并回归通过。
5. **测试**：`tests/input-feedback.test.mjs` 新增 2 项——搜打撤触控按钮布局（3 种画布 × 左右手，越界/间距 ≥96/热区不重叠/摇杆不遮挡/镜像对称）与塔防建造菜单布局（3 种画布 × 左右手 × 建造/存活塔/重建 3 种模式，越界/行内按钮不重叠/不遮挡摇杆与技能键/避开底部安全区/不压底部技能栏/面板与按钮内部排布镜像一致/命中判定），该文件共 13 项全部通过。
6. **文档**：`apps/pixi-arpg/README.md` 操作方式补充建塔菜单、各玩法手柄操作与触控说明，测试说明更新；根目录 README 保持 12 玩法 / 18 规则组 / 17 模板示例口径。
7. **清理**：删除临时抓取文件 `docs/research/topics/03-extraction-shooter.raw.json`（328 KB，内容已蒸馏进 `03-extraction-shooter.md`）；保留被调研文档引用的 `01-genre-survey.raw.json`。

## 四、验收清单逐项结论

### 8.1 工程
- [x] `npx tsc --noEmit` 0 错误
- [x] `npm test` 全部通过（226/226，含原 45 项基线测试）
- [x] `npm run build` 成功，产物体积已记录（dist 3.2 MB / 19 文件）
- [x] `node scripts/check-css.mjs` 通过
- [x] 无临时文件遗留；`git status` 仅包含预期改动；未自动提交
- [x] 新增/修改方法均有中文注释；设置项与说明为中文

### 8.2 模板差异化
- [x] 17 个模板每个：专属动词在 `getState()` 可观测、专属规则组 `enabled=true` 且生效、至少 1 种专属怪或首领、4–6 枚专属恩赐进入三选一池、17 示例各不相同且一键可玩、首分钟脚本触发 —— 由 `templates.test.mjs`（24 项）、`coach.test.mjs`（5 项）、`engine-mechanics.test.mjs`（20 项）与 `export-smoke.test.mjs` 覆盖；四个重点模式另做运行时实测。
- [x] `blank` 仍可从零创建且新组全 false；旧 v5 配置迁移后行为不变 —— `templates.test.mjs`、`rules-fields.test.mjs`、`rules.test.mjs` 覆盖。
- [x] 用户点名四项重点：塔防路径+建塔（defense/siege）、搜打撤（bounty）、赌坊（gamble 21 点+老虎机+倍率）、牌组（deck 回合/意图/格挡/三选一/营地/3 首领/进阶） —— 自动化测试与静音预览实测均通过（见第二节）。

### 8.3 体验与可读性
- [x] 每模板结算/失败页 5 秒可读（败因、关键数字、一键重试）—— 结算页统一展示败因行、统计项与「一键重试」主按钮；预览核对 defense（核心被毁）、extraction（突袭阵亡）、deck（第 12 层生命归零）三张结算页；其余模板经 `export-smoke` 与 `ui.ts` 结算页模板覆盖。首屏可读性受 1440×810 舞台等比缩放约束。
- [x] 触控（auto 检测）与手柄：新 UI 可操作且按钮不重叠、不超出画布 —— 塔防建造菜单与搜打撤搜刮/安全箱按钮有布局单元测试（3 种画布 × 左右手）与 667×375 横屏移动端实测；塔防/搜打撤/赌桌/牌组手柄均以模拟手柄实测；赌桌与牌组为 Canvas 内 Pixi 交互按钮（与标题页、结算页共用 `makeButton` `pointertap`，对鼠标与触控一视同仁），其触控点按未单独用合成 DOM 事件驱动（合成 PointerEvent 不经过 Pixi 命中测试，无法用于按钮级验证）。
- [x] `reducedMotion` 下 hitstop/屏震关闭或衰减、闪光受限 —— `feedback.ts` 与 `input-feedback.test.mjs` 闪光闸门/命中停顿断言通过。
- [x] 首次进入任一示例 60 秒内出现首个奖励/反馈；2–3 分钟内出现首个「专属动词」体验 —— `coach.test.mjs` 覆盖 17 模板 68 条引导的触发条件与时机；预览中 defense（建塔菜单与塔防提示）、bounty（搜刮读条与首点保底掉落）、gamble（开局教学局）、deck（第 1 层即出牌与意图）均在数秒内出现专属操作反馈。
- [x] 文案检查：无来源参照（不出现「杀戮尖塔/塔科夫/暗黑」等字样）、无错别字、角色叙事统一中文 —— `src/`、`index.html`、`electron/` 全文检索无命中（仅测试文件中断言禁用词的匹配串与注释除外）。

### 8.4 文档
- [x] `README.md` 与 `apps/pixi-arpg/README.md` 更新：12 玩法表、18 规则组表、17 模板表、17 示例、操作方式（键鼠/塔防/搜打撤/赌坊/牌组/手柄/触控）、测试命令与测试清单。
- [x] `docs/research/99-design-mapping.md` 进度表 WP0–WP11 全部完成并记录偏差，第八节清单已勾选。
- [x] 补充轮 28 文档补齐（2026-12-28 21:55）：新增 `docs/research/topics/28-ui-copy-spec.md`（4 个新模式 HUD 与面板布局线框、17 模板 68 条首分钟引导文案、全部败因文案、17 个示例卡片文案核对表与术语检查），`docs/research/00-plan.md` 第五节全部勾选（含第 28 轮）。

## 五、遗留项与已知偏差

1. **阶段门禁**：功能制作阶段未满 24h（当前 11h27m），需等到 2026-12-29 08:51:58 +08 后才能执行 `node scripts/task-watchdog.mjs start-phase done`；期间可继续做验收补强或等待。
2. **预留项**：`challengeScore.dailySingleAttempt`（每日仅一次尝试）仅入配置、体检与编辑器提示，不限制重复挑战；塔防 `maze` 路径为设计预留，已从编辑器路径选项中移除（仅 direct/lane/snake）。
3. **每日挑战词缀池**：维持 6 条（设计稿 12+ 扩展池未采纳）；挑战模式每日词缀数量由 `challengeScore.dailyEnabled / dailyModifierCount` 控制（默认 3 条，关闭为 0 条）。
4. **牌组编辑器**：卡池提供 12 项常用数值，升级增量与敌人/首领意图为只读预览（数据来自模板与内容库）。
5. **塔防菜单遮挡**：菜单面板位于中央偏下安全区，打开时会覆盖 lane 路径个别低处建塔点（如 636,686 与 snake 的 566,644 / 761,644）；需先点取消或点面板外区域后再选其他点，属于面板式菜单的已知取舍。
6. **牌组自动模拟**：贪心 AI 在固定种子下可能倒在第 12 层（A0 校准通关率 56%），不是通关保证；手动操作与营地/加牌策略可提升胜率。
7. **移动端横屏提示**：竖屏时仍显示「建议横屏游玩」提示；自动触控检测按 UA / 指针能力判断，浏览器桌面模式下不会显示触控层（可在操控设置中改为始终显示）。
8. **预览端口**：验收期间使用的 Vite 预览服务在收尾时已停止，未提交任何改动。

## 六、17 个内置示例全量启动冒烟（2026-12-28 20:50 补充验证）

验证方式：静音状态下（`ember-rift-mute-v1=1`，`sfxVolume=0`、`musicVolume=0`）在预览页用同源隐藏 iframe 逐个加载 `/?example=<id>`，等待调试 API 就绪后调用 `api.start()` 并 `api.setInvincible(true)`，先步进 6 秒记录首分钟引导，再以 5 秒为步长步进到约 56 秒（遇到升级 / 选门 / 祭坛弹窗自动选择首项继续；目标列表 / 牌组 / 赌桌为独立状态时保持该状态继续步进），记录状态、引导与专属字段，并监听 iframe 的 `error` 与 `unhandledrejection`。

- 结果：17 / 17 示例调试 API 就绪并成功开局（同源 iframe 加载约 200–367 ms），0 运行时错误，0 控制台错误（`preview_console_logs` 错误级为空）；同一方式回归 `?studio=1`（游戏工坊，标题「游戏工坊」，81 个按钮，正文约 8462 字）与 `?editor=1`（示例配置器，24 个输入框、27 个按钮）均正常渲染且无报错。
- 首分钟引导：16 个示例在开局 6 秒内触发首条引导（其中 8 个模板全部 4 条在 56 秒内触发，其余因依赖击杀 / 后续波次 / 时间条件在空站冒烟中触发 1–3 条，触发条件本身由 `coach.test.mjs` 覆盖）；`gamble` 示例开局停在教学局赌桌（状态 `gamble`），已用调试按键完成教学手（停牌 → 庄家 18 点、净收益 +20、金币 120）并按回车进入第 1 波后，6 秒内触发 `gamble-1`，引导链路正常。
- 专属字段可观测：`endless` 轮次 `cycle=1`；`defense` / `siege` 各 12 个建塔点、路径轨道 1035.8 / 2383.44、核心 1500 / 1800；`bounty` 搜打撤开启（5 搜刮点 / 2 撤离点 / 3 目标）；`escort` 灵火 1000 血；`capture` 2 个据点、剩余 94 秒；`challenge` 挑战词缀 `frenzy`、`elite_invasion`、剩余 154 秒；`twinboss` 双王伙伴 `warden` 4446 血、令牌持有者 1；`cursetrial` 诅咒 `bloodmoon`；`deck` 第 1 层战斗、手牌 5、能量 3、牌组 10、遗物 `thornPendant`；`gamble` 教学桌玩家阶段、筹码 100。

| 示例 id | 玩法 mode | 开局状态 | 56 秒内触发引导 | 关键观测 |
| --- | --- | --- | --- | --- |
| standard | standard | playing | standard-1 | 第 1 波，生命 230 |
| endless | endless | playing | endless-1 | `cycle=1`，第 1 波 |
| horde | standard | playing | horde-1、horde-3 | 第 1 波，生命 260 |
| bossrush | bossrush | playing | bossrush-1..4 | 第 1 波，生命 320 |
| defense | defense | playing | tower-1..4 | 12 建塔点，轨道 1035.8，金币 202，第 3 波，核心 1500 |
| survival | survival | playing | survival-1..3 | 生存剩余 35 秒，第 5 波，生命 280 |
| bounty | bounty | playing | extraction-1..4 | 突袭开启：5 搜刮点 / 2 撤离点 / 3 目标 |
| escort | escort | playing | escort-1..4 | 灵火 1000 血，进度 0 |
| capture | capture | playing | capture-1..4 | 2 据点，剩余 94 秒，第 2 波 |
| gate | gate | playing | gate-1 | 第 1 波，生命 250 |
| challenge | challenge | playing | challenge-1..4 | 剩余 154 秒，词缀 `frenzy`、`elite_invasion` |
| twinboss | bossrush | playing | twinboss-1..4 | 伙伴 `warden` 4446 血，令牌轮换计时 1.28 |
| elitecarnival | standard | playing | elitecarnival-1、3、4 | `wp8.slayer` 连杀 0 / 0 |
| cursetrial | standard | playing | cursetrial-1..4 | 诅咒 `bloodmoon` |
| siege | defense | playing | siege-1、4、2 | 12 建塔点，轨道 2383.44，核心 1800，金币 212，第 2 波 |
| gamble | gamble | gamble（教学桌） | 完成教学手并进入第 1 波后 6 秒内 `gamble-1` | 教学桌玩家阶段，筹码 100，停牌胜 +20 → 金币 120 |
| deck | deck | deck（第 1 层战斗） | deck-1、deck-2 | 手牌 5，能量 3，牌组 10，遗物 `thornPendant` |

说明：无敌模式与 56 秒步进仅用于冒烟观察，不写入任何战绩或存档（`?example=` 使用独立示例存档键）；`elitecarnival` 的 `elitecarnival-2` 依赖击杀条件、`horde` 的 `horde-2/4` 依赖后续波次 / 时间条件，在空站 56 秒的冒烟里未满足触发条件属于设计行为，对应触发条件由 `tests/coach.test.mjs` 覆盖。

## 七、17 个内置示例自动通关冒烟（2026-12-28 22:52 补充验证）

验证方式：静音预览（`ember-rift-mute-v1=1`，`sfxVolume=0`、`musicVolume=0`）下用同源隐藏 iframe 逐个加载 `/?example=<id>`，调用 `api.start()` 与 `api.setInvincible(true)` 后由步进循环自动推进：`levelup` → `chooseBoon(0)`；`gate` → `chooseGate(0)`；`altar` → `chooseAltar(0)`；`camp` → `extractionChooseCamp(99)`；`gamble` → 无桌按 `Escape`、玩家回合按 `KeyD` 停牌、其余按 `Escape` 并步进 600 ms；`playing` → `killAll()`，有首领时 `damageBoss(1e7)`，步进 400 ms（搜打撤改为传送到撤离点后步进 600 ms）。`endless` 以 `cycle >= 2` 停止；`escort` 额外调用一次 `setEscortProgress(0.985)` 并把角色传送到灵火旁；`capture` 调用一次 `setZoneCaptured(0, true)` 与 `setZoneCaptured(1, true)`；`deck` 单独调用 `deckAutoResolve()` 并重开 3 次。全程监听 iframe 的 `error` 与 `unhandledrejection`。

| 示例 id | 玩法 mode | 结果 | 终局数据 | 流程事件（次数） | 模拟耗时 / 实际耗时 | 错误 |
| --- | --- | --- | --- | --- | --- | --- |
| standard | standard | victory | 20/20 波，等级 23，击杀 554，金币 7673，恩赐 16 | 升级 23、祭坛 4 | 405.6 s / 2513 ms | 0 |
| endless | endless | stopped:cycle2 | 第 9 波（单轮 8 波），`cycle=2`，等级 9，击杀 67，金币 1009，恩赐 7 | 升级 9、祭坛 2 | 60.4 s / 550 ms | 0 |
| horde | standard | victory | 16 波，等级 21，击杀 482，金币 5571 | 升级 21、祭坛 3 | — / 1361 ms | 0 |
| bossrush | bossrush | victory | 4/4 波，等级 10，击杀 20，金币 2986 | 升级 10、祭坛 4 | — / 309 ms | 0 |
| defense | defense | victory | 10/10 波，等级 9，击杀 125，金币 1703 | 升级 9、祭坛 2 | — / 470 ms | 0 |
| survival | survival | victory | 第 8 波，`survivalLeft=0`，等级 15，击杀 344，金币 1636 | 升级 15、祭坛 3 | — / 1082 ms | 0 |
| bounty | bounty | victory | 3/3 突袭，等级 6，击杀 14，金币 849，恩赐 5 | 升级 5、营地 2、撤离点传送 36 次；第 2 突袭后进营地，第 3 突袭撤离后通关 | 21.6 s / 267 ms | 0 |
| escort | escort | victory | 4/4 波，灵火 1000/1000，进度 1，等级 1 | 传送至灵火旁并推进至终点，4 步直接结算 | 1.6 s / 140 ms | 0 |
| capture | capture | victory | 4 波骨架，据点 2/2，`captureLeft=130`，等级 5，击杀 24，金币 20 | 升级 4；双据点占满后达标结算 | 21.6 s / 309 ms | 0 |
| gate | gate | victory | 12/12 波，等级 17，击杀 238，金币 5057，恩赐 15 | 升级 22、选门 11 | 214.4 s / 1400 ms | 0 |
| challenge | challenge | victory | 8/8 波，`challengeLeft=157.9`，等级 10，击杀 63，金币 1140 | 升级 9 | 59.2 s / 641 ms | 0 |
| twinboss | bossrush | victory | 6/6 波，等级 16，击杀 30，金币 11790，恩赐 12 | 升级 15、祭坛 12（含双王连战祝福） | 40.0 s / 527 ms | 0 |
| elitecarnival | standard | victory | 10/10 波，等级 17，击杀 84，金币 5252，恩赐 10 | 升级 18、祭坛 3 | 70.0 s / 644 ms | 0 |
| cursetrial | standard | victory | 10/10 波，等级 15，击杀 106，金币 10652，恩赐 12 | 升级 21、祭坛 5 | 77.2 s / 718 ms | 0 |
| siege | defense | victory | 12/12 波，等级 15，击杀 199，金币 3527，恩赐 9 | 升级 14、祭坛 2 | 117.2 s / 678 ms | 0 |
| gamble | gamble | victory | 10/10 波，等级 11，击杀 108，金币 2422，恩赐 8 | 赌桌 / 老虎机状态 11 次（含开局教学桌）、升级 10 | 76.2 s / 794 ms | 0 |
| deck | deck | 3 局：胜 1、第 12 层阵亡 2 | 胜局：第 12/12 层，生命 7，战斗胜场 9，首领胜场 3，金币 72，牌组 18 张，遗物 3 层（卡魂 / 抽牌护符 / 荆棘吊坠）；败局：第 12 层生命 0，战斗胜场 8，首领胜场 2，败因「在尖塔第 12 层生命归零」 | 每局 `deckAutoResolve()` 一次走完战斗、奖励与营地 | 94–101 ms / 局 | 0 |

- 汇总：17 / 17 示例自动冒烟完成，0 运行时错误、0 未处理 Promise 拒绝；16 个动作与专项示例中 15 个到达 `victory`，`endless` 按设计在 `cycle=2` 时停止，`deck` 胜负两种终局页（`victory` 与 `gameover` + 败因）均出现。
- 说明：本冒烟通过调试 API（无敌、清怪、对首领造成大额伤害、传送与直接设定护送 / 据点进度）验证波次流转、升级三选一、选门、祭坛 / 连战祝福、营地、撤离、赌桌与牌组首尾闭环，不代表数值难度或真实操作体验；真实键盘 / 鼠标 / 触控 / 手柄实测见第二节与第四节。
- 牌组补充仿真（Node 直接调用 `createDeckRun` + `deckAutoResolve`，A0，300 个种子随机）：贪心 AI 默认 `restBelowPct=0.8` 通关 163/300（54.3%），平均层数 11.73，倒下楼层分布第 7 层 1 局、第 8 层 14 局、第 10 层 10 局、第 12 层 112 局；`restBelowPct` 取 0.6 / 0.5 / 0.4 时通关 123 / 105 / 84 局，默认 0.8 最优。示例每次开局随机种子，贪心 AI 约半数通关，手动操作与营地策略可提升胜率。

## 八、对抗性静态审计缺陷修复与回归验证（2026-12-29 00:30 补充）

验证方式：以只读对抗性静态审计工作流（7 个维度：塔防、搜刮撤离、赌坊、牌组、规则机制、编辑器与导出、输入生命周期）逐项查找并由独立核实代理复核，共 29 条缺陷（`editor-export` 5 条经两轮核实共 34 条结论）全部核实为 CONFIRMED；以下逐项修复并补充回归测试。修复后 `npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 232/232 通过（原 226，新增 6 组回归用例并在既有 `guide` / `features` 用例追加断言）、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1122.74 kB / gzip 361.00 kB，standalone 引擎 1477.88 kB / gzip 430.29 kB，editor 120.75 kB，templates 68.82 kB）。

### 8.1 缺陷与修复清单

| 维度 | 编号 | 缺陷摘要 | 修复内容 |
| --- | --- | --- | --- |
| 塔防 | T1 | 爆破工引信按 96px（70+26）触发并原地停住，`sapperExplode` 却按 94px（70+24）找塔，正常帧率下永远炸不到塔 | 统一使用 `SAPPER_TRIGGER_RADIUS + DEFENSE_TOWER_BODY_RADIUS`（96px）判定爆炸范围 |
| 塔防 | T2 | `initLaneEnemy` 将 `laneSlowPct` 置 0，导致 `laneSlowPct ?? 0.4` 默认减速失效，主角霜冻对路径怪无效 | 初始化改为 `undefined`，仅在冰霜塔等写入非零减速时覆盖；主角霜冻继续走默认 0.4 减速 |
| 塔防 | T3 | `rebuildCostPct`、`coreDamageTakenPct` 的负值被 `clamp(…,0,…)` 归零，`mortarArmorBonusPct` 未被读取，工兵队、城防要塞、破甲弹三枚专属恩赐无效 | 重建费用改为 `1 + clamp(rebuildCostPct, -0.9, 1)` 再乘基础比例；核心承伤改为 `clamp(1 + coreDamageTakenPct, 0.1, 2)`；迫击炮伤害乘 `1 + max(0, mortarArmorBonusPct)` |
| 塔防 | T4 | 出售撤销快照不保存防御塔当前生命比例，受损塔出售后 2 秒内按 Z 可零成本回满血 | 撤销快照记录出售时 `hpRatio`，撤销恢复传入该比例 |
| 塔防 | T5 | 提前开波只能由调试 API 触发，正式游玩缺少按键入口；`tower.earlyCallBonus` 未参与结算，引导与导出说明却宣传该奖励 | 新增 `KeyN` 提前开波（与自定义键位冲突时让位）与 `earlyCallQuote()` 统一报价：塔防/攻城按 `tower.earlyCallBonus` 乘清波赏金基数（含喘息波倍率），常规玩法按 `pacing.earlyCallBonus` 乘清波金币；同步更新引导、HTML 导出要点与 README |
| 搜刮撤离 | E1 / I1 | 营地购买成功后重建面板未复位 `choiceIndex`，界面高亮第 1 张卡而回车/手柄按旧索引重复购买 | `showExtractionCampPanel` 重建卡片前将 `choiceIndex` 复位为 0 |
| 搜刮撤离 | E2 | 安全箱扩容提示固定按 `safeSlotsBonus=0` 计算，持有保险箱恩赐时容量文案与实际不符 | 提示与容量统一使用 `extractionSafeCap()`（含 `safeSlotsBonus`） |
| 搜刮撤离 | E3 | 搜刮点靠近高亮只在创建/搜刮完成/犬王升格时重绘，走近不亮，升格时若在附近则常亮残留 | 每帧按玩家与搜刮点距离刷新高亮状态并在离开/升格后清理 |
| 赌坊 | G1 | 老虎机滚动期间再次满杀触发会覆写未结算的 `gambleSlotSpin`，上一转的金币/倍率/护盾/恩赐/厄运被静默丢弃 | 新增 `gambleSlotQueue` 队列，在途滚动时入队，`updateGambleTimers` 按顺序出队并启动下一转 |
| 赌坊 | G2 | 波间赌桌在余烬祭坛判定前直接 `return`，同波本应开启的祭坛被跳过，默认赌坊模板整局无祭坛 | 新增 `altarPendingAfterGamble` 标记，赌桌关闭后补开祭坛（`closeGambleTable` → `openAltar`） |
| 赌坊 | G3 | 老虎机结算在赌桌界面打开期间落地时只更新数据不重绘，显示筹码/倍率/档位与实际不符 | `applyGambleSlotResult` 在 `state === 'gamble'` 时调用 `showGambleTable()` 重绘 |
| 牌组 | D1 | 战斗面板顶部生命值取整局 `run.hp` 而非 `battle.playerHp`，受击/治疗后数字、血条与致命提示偏离实际 | `buildDeckView` 战斗分支以 `battle.playerHp` / `battle.maxHp` 覆盖；`buildDeckObjective` 改用 `displayHp/displayMaxHp` |
| 牌组 | D2 | 牌组内容归一化按下标取默认卡补齐数值，删卡或新增卡后卡牌静默继承错位默认数值 | 改为按 `cardId` 匹配默认卡补齐缺失数值，新增卡保持自身配置 |
| 牌组 | D3 | A20 阶段 2 首领被荆棘反伤击杀后仍执行额外攻击，已死亡首领可击杀玩家并判负 | `runEnemyAction` 在首领死亡后立即停止后续行动与额外攻击 |
| 牌组 | D4 | 首领行动中被荆棘反伤跨过阶段 2 阈值时，`advanceEnemyIntent` 把刚重置的 `intentIndex` 从 0 推到 1，阶段 2 首条意图被跳过 | 阶段切换重置意向后不再额外推进一步，保留阶段 2 开场意图 |
| 牌组 | D5 | 编辑器为任意卡牌提供 `values.wound` 字段，但牌组引擎从不读取，填写后无效果 | 编辑器卡牌数值项仅列出引擎实际读取的键，`wound` 从编辑界面移除 |
| 规则机制 | M1 | 模板专属规则恩赐的 `ruleBonus` 键大量未被读取，`killRushAttackSpeedBonus` 漏传 `perStackBonus` | 逐键接线全部 78 个 `RULE_BOON_KEYS`（扫描结果 total 78 / used 78 / unused 0），覆盖 AoE 增伤、技能减速、暴击溅射、处决阈值、护盾转治疗、连杀每层攻速与高叠层吸血、精英血量/击杀回血、首领击杀回血/护盾/攻击增益、首领处决增伤、全局伤害加成等；`refreshStats` 改为先 `syncRuleBonus` 再 `computeStats` / `applyRunModifierStats`，修复新选恩赐延迟一次刷新才生效；`killRushAttackSpeedBonus` 传入 `killRushAttackPerStackBonus` |
| 规则机制 | M2 | 诅咒试炼的 `xpPct` 与 `eliteDropPct` 无消费者，`summary.multiplier` 只乘金币不乘经验 | `addXp` 乘 `(1 + xpPct) × summary.multiplier`；`dropRewards` 中精英物品率乘 `(1 + eliteDropPct)` |
| 规则机制 | M3 | 连战祝福「壁垒」减伤先加入 `stats.damageReduction` 又在 `damagePlayer` 对原始伤害乘一次 `(1 - reduce)`，同一减伤双重结算 | 移除 `damagePlayer` 中的二次减免，仅保留属性面板统一结算 |
| 规则机制 | M4 | 生存时间轴余烬强化 `survivalBuffT` 在 `simulate` 与 `updateSurvivalTimeline` 各扣一次 `dt`，10 秒强化约 5 秒失效 | 删除 `updateSurvivalTimeline` 中的重复递减，仅由 `simulate` 递减一次 |
| 规则机制 | M5 | `bossTransitionT` 只在 `updateBosses` 内递减，而 `updateBosses` 仅在存在存活首领时调用，连战转场计时永不结束导致后续首领不出场、波次无法清空 | `simulate` 在 `boss || twinPartner || bossTransitionT > 0` 时调用 `updateBosses`，确保转场计时推进 |
| 规则机制 | M6 | 额外接线复核：挑战生存分加成 `survivalScorePct`、双王伙伴承伤 `tokenHolderDamageTakenPct`、弹幕承伤 `barrageDamageTakenPct`、低血移速 `lowHpMovePct`、无尽轮次移速、据点双阵/驻点加成、护送光环伤害/推车回退与灵火回血/荆棘反伤、选门金币倍率、刷新费用、清波回血、补给治疗与护盾转治疗、赌桌结算重绘等 | 均在 `game.ts` 运行时对应路径接入并补充单元测试（详见 `tests/engine-mechanics.test.mjs`、`tests/rules-fields.test.mjs` 等） |
| 编辑器/导出 | X1 | `rareList` 字段传入长度不为 5 的数组时，`normalizeField` 用默认值 `null` 执行 `fallbackList.map` 抛出 TypeError，配置导入/备份恢复崩溃 | `normalizeField` 校验回退列表有效性（数组、长度与数值范围合法）再取用，否则整体回退默认；新增非法形状回退测试 |
| 编辑器/导出 | X2 | 编辑器规则组数值列表 `normalizeList` 对所有项 `Math.round`，编辑或增删小数列表会静默取整并夹到边界 | 新增 `normalizeRuleListValue(meta, list)`：按 `itemMin/itemMax` 夹取、保留 4 位小数、升序排序，不再取整；编辑器改用该函数，新增小数列表保留与越界夹取测试 |
| 编辑器/导出 | X3 | `coachTipsForConfig` 对 deck/gamble/escort/capture/bossrush 直接返回规则组专属引导，关闭规则组后仍播放不存在的机制提示 | 引导生成前判断对应规则组是否启用，未启用时回退旧玩法文案；新增关闭规则组引导回退测试 |
| 编辑器/导出 | X4 | `buildModeGuideLines` 的 gamble 与 deck 分支未检查规则组启用状态，关闭后导出 HTML 仍宣称已停用机制 | 导出要点按 `rules.gamble.enabled` / `rules.deck.enabled` 分支生成，关闭时不输出赌坊/牌组条目；`guide.test.mjs` 追加断言 |
| 编辑器/导出 | X5 | 据点争夺模板与示例描述称「拿到 60 分或 150 秒结束时领先即胜」，与运行时达到目标分才获胜、超时进入加时或判负的行为矛盾 | 修正模板卡片与示例描述为达到目标分获胜、超时按规则进入加时或判负 |
| 输入生命周期 | I2 | 命运之门强化版放逐不校验剩余门数，可把候选门全部放逐为空导致软锁且鼠标/触控/手柄无法恢复 | `gateCanBanish` 要求 `choiceCount > 1`，`gateBanish` 在仅剩一扇门时拒绝放逐并保留次数；新增单元测试 |
| 输入生命周期 | I3 | 塔防/搜打撤固定热键在 `onKeyDown` 中先于用户自定义键位拦截，改键冲突检查未保留 F/G/U/X/T/Z/数字键 | 新增 `matchesCustomActionKey` 判定自定义键位优先让位，`KeyN` 等新增键同样让位；改键冲突检查保留模式热键；新增 `features.test.mjs` 断言 |

说明：E1 与 I1 为同一营地索引问题的两个维度记录，修复一次覆盖；M6 为审计后二次扫描 78 个规则键发现的补全接线项，与 M1 同属规则机制维度。

### 8.2 运行时回归实测（静音预览：`ember-rift-mute-v1=1`、`sfxVolume=0`、`musicVolume=0`）

- 标准示例 `/?example=standard`：开局进入第 1 波 → 清波后休整期（第 1 波，`waveActive=false`，金币 24）→ 派发真实 `KeyboardEvent('keydown', { code: 'KeyN' })` 并步进 100ms → 第 2 波开始（`wave=2`，`waveActive=true`，金币 30，提前开波奖励 +6）。
- 攻城示例 `/?example=siege`：清第 1 波后休整期（金币 212）→ 真实 `KeyN` 并步进 150ms → 第 2 波开始（金币 215，按 `tower.earlyCallBonus` 奖励 +3），确认塔防/攻城提前开波奖励与普通玩法采用不同字段。
- 赌坊示例 `/?example=gamble`：关闭教学桌 → `gotoWave(4)` → 清波步进 400ms 后状态 `gamble`（`tableKind=interval`、`altarPendingAfterGamble=true`、`altarChoices=0`）→ 关闭赌桌后进入 `altar`（3 个祭坛选项，标记复位）→ 选取后回到 `playing` 且 `altarsTaken=1`，确认祭坛不再被波间赌桌跳过。
- 赌坊老虎机排队：连续两次 `gambleForceSpin()` 后 `spins=2`、`slotQueued=1`，首轮滚动结束时队列出队并启动第二转（`slotQueued=0`、`slotSpin.first=false`、`t` 递增），确认不再覆写在途滚动结果。
- 牌组示例 `/?example=deck`：第 1 层战斗连续结束回合至 `battle.playerHp=72`（整局 `run.hp` 仍为 100），面板顶部实际显示「生命 72 / 100」，确认战斗生命显示与 `battle.playerHp` 一致。

### 8.3 未解决项

无。29 条审计缺陷均已修复并由单元测试或运行时实测覆盖；审计范围外未发现新的阻断问题。

## 九、第二轮对抗性静态审计缺陷修复与回归验证（2026-12-29 01:40 补充）

验证方式：以只读对抗性静态审计工作流（14 个代理，7 个维度：模式核心战斗、内容与配置结构、界面与输入、工坊编辑器与运行时、HTML 导出、Electron 桌面端、跨模式生命周期）排查第一轮审计未覆盖的区域，共 32 条发现，去重后 31 条（挑战评级 D 级 `||` 兜底在 modes-core 与 cross-mode-lifecycle 各报告一次），全部核实为 CONFIRMED；以下逐项修复并补充回归测试。修复后 `npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 241/241 通过（原 233，新增 8 组回归用例，全部在 `features.test.mjs`：数据目录合并迁移、删除记录写入与备份恢复清除、迁移备份裁剪、本地挑战榜未上榜名次、规则预设基准与起始牌组/塔防等级边界、牌组起始牌组编号清洗、HTML 导出首字与说明公式、手柄确认键只对应 A 键）、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1134.70 kB / gzip 364.56 kB，standalone 引擎 1489.67 kB / gzip 433.51 kB，editor 121.59 kB，templates 68.82 kB，studio 40.61 kB，examples 8.33 kB）。

### 9.1 缺陷与修复清单

| 维度 | 编号 | 缺陷摘要 | 修复内容 |
| --- | --- | --- | --- |
| 模式核心 | C1 | `updateEnemy` / `executeEnemyAttack` 缺少 runner、shieldbearer、sapper（非塔防）、swarmling、leaper、lampkiller、bannerman、hexpriest 分支，8 种新怪在非塔防玩法刷出后原地发呆；`spawnEnemy` 从未读取 `shieldPct` | 补齐 8 种新怪的追击、绕行、蓄力与攻击分支及专属冷却（`specialCd` 按怪种与攻速初始化）；`fireEnemyBullet` 支持 `targetFlame`（熄灯者只打灵火、主角贴近后跃逃离）与 `curseMark`（咒弹命中叠咒痕）；新增 `curseMarks` 参与 `damagePlayer` 易伤（`curseMarkDamageMultiplier`）并清波归零；`spawnEnemy` 按 `def.shieldPct` 为护盾怪叠加开局护盾；`getState().curseMarks` 暴露调试值 |
| 模式核心 | C2 | `endRun` 用 `this.challengeRank || evaluateChallengeRank(...)` 兜底，把综合评分 D 级（映射 0）误当未评级，回退为按剩余时间评出的 C/B/A 级 | 改为按 `challengeCleared` 显式分支：已清场直接采用 `settleChallengeScore` 写入的 `challengeRank`（含 D=0），未清场强制胜利才按剩余时间比例 `evaluateChallengeRank`（与 L1 为同一问题） |
| 模式核心 | C3 | 牌组战斗敌人不经过 `spawnEnemy` / `dieEnemy`，spireCultist、mawBeast、knifeThrower 三种牌组怪从不写入 `enemyKills`，图鉴条目与成就永久锁定 | `afterDeckMutation` 在战斗胜利时遍历本场已阵亡非首领敌人，按 `config.enemies` 校验后计入 `enemyKills` 与 `totalKills`（`WeakSet` 防重复，预览模式不落盘）并触发成就检查 |
| 模式核心 | C4 | `redrawCaptureZone` 把以秒为单位的 `zone.progress` 当 0–1 比例绘制进度环，占点约 1 秒后即画满 | 进度比例改为 `clamp(zone.progress / max(1, captureSeconds), 0, 1)` |
| 模式核心 | C5 | `BossDef.phases` 的 `speedMul`、`hasteMul`、`extraMoves` 从未被运行时代码读取，首领阶段强化失效 | 新增 `bossPhaseScaling`、`bossPhaseMoves`、`updateBossExtraMoves`：matriarch、dealerking、houndmaster 与塔防路径首领按已触发阶段连乘移速倍率、缩放出手冷却与动作进度；`frostRing` 周期冰环与 `splashHammer` 周期锤震（非塔防落点圈、塔防范围伤害防御塔）落地 |
| 内容与配置 | S1 | `presetBaseline` 把 `templateId === 'standard'` 并入默认配置分支，均衡/轻松/硬核预设忽略 `buildStandard` 把线性成长归零的调校，与已启用的 pacing 指数成长双重叠加 | `templateId === 'standard'` 也以模板构建 `template.build` 为基准；带 `templateId` 套预设保留线性成长 0，不带时仍按预设调校 |
| 内容与配置 | S2 | 牌组「起始牌组张数」元数据夹取 5–30，而编辑器允许起始牌组合计 1–4 或 31–1200 张，产生的体检错误无法通过一键修复或同步张数清除 | 元数据范围改为 1–1200，编辑器与自动修复同步夹取 1–1200 |
| 内容与配置 | S3 | 塔防「最高等级」允许 1，但 4 个升级列表 `minItems=1` 且归一化把空列表回退为 2 项，`maxLevel=1` 永远无法通过体检 | 升级列表 `minItems` 改为 0，`autoFixRuleGroups` 按 `maxLevel - 1` 截断或补齐 4 个升级列表 |
| 内容与配置 | S4 | 牌组归一化只清洗 `cards[].id`，不清洗 `startingDeck.cardId`，含中文等字符的卡牌编号导致起始牌组失配并被替换为默认牌组 | `startingDeck.cardId` 使用与卡牌编号相同的 `replace(/[^a-zA-Z0-9_-]/g, '-')` 清洗 |
| 内容与配置 | S5 | `addRunHistory` 在本地榜已满 20 条且本局未进榜时返回 21，结算页显示并不在榜的名次 | 未进榜返回 0，进榜返回真实名次 |
| 界面与输入 | U1 | 手柄确认同时把 Start（键 9）算作 confirm，营地/赌桌/牌组/结算先判 confirm 后判 pause，按 Start 会误触购买、发牌下注、选牌、升级或重开 | `readGamepad` 的 `confirm` 只读取 A 键（`readButtonState(pad, 0)`），Start 仅承担暂停/跳过/离开/收手等返回语义 |
| 界面与输入 | U2 | 操控面板打开并自动暂停或停在标题页时仍持续轮询手柄，面板内改键捕获按 A/Start/Back 会驱动被遮挡的标题页、暂停页或战斗 | 新增 `isControlDockBlocking()`：`.control-dock-open` 或存在 `.control-binding-capturing` 时跳过动作派发，只同步连接状态 |
| 界面与输入 | U3 | 搜打撤模式暂停面板仍按旧悬赏契约显示「当前契约 第 X / 4 份」，与 HUD 突袭口径矛盾 | 启用 `extraction` 时改为「突袭进度 第 X / raidsToWin 次」 |
| 界面与输入 | U4 | 操控面板缺少打击停顿、伤害数字、辅助瞄准、触控死区/摇杆模式/触控震动、手柄灵敏度/震动强度/内死区、屏震强度等偏好入口 | `boot.ts` 操控面板新增 13 项控件：虚拟摇杆模式、触控摇杆死区、触控震动、辅助瞄准、摇杆内死区、手柄灵敏度、手柄震动、震动强度、屏震强度、打击停顿、停顿强度、伤害数字（全部/仅暴击/关闭）、减少动效 |
| 界面与输入 | U5 | 牌组奖励阶段手柄焦点移到「跳过」选项时界面无高亮，按 A 直接跳过并领金币 | `makeButton` 传入 `primary: reward.focusIndex === reward.choices.length`，跳过选项获得焦点高亮 |
| 工坊编辑器 | E1 | 玩法类型切到「尖塔牌组」或「命运赌坊」只改写 `rules.mode`，不启用对应规则组，运行期退化为普通波次战斗 | 点击玩法时同步启用 `deck` / `gamble` 规则组 |
| 工坊编辑器 | E2 | 「一键修复」在只有无关归一化差异时也会出现并把未减少的错误计为已修复，修复后仍存在的 error 还被提示为「提醒」 | `autoFixGameConfig` 返回 `fixed: changed ? fixedErrors : 0`；编辑器仅在 `fixProbe.changed && fixProbe.fixed > 0` 时显示修复按钮，toast 按已修复数与剩余错误/提醒分别提示 |
| 工坊编辑器 | E3 | 牌组「同步起始张数」把规则张数夹在 5–30，起始牌组总张数小于 5 或大于 30 时永远无法同步 | 编辑器同步夹取改为 1–1200 |
| 工坊编辑器 | E4 | 恩赐编辑器从不展示 `extraEffects`，「同步说明」或切换恩赐效果会写出只含主效果或仍是旧效果的说明 | 新增 `boonEffectSummary` 汇总主效果与额外效果，编辑器展示额外效果并在同步说明时一并写入 |
| 工坊编辑器 | E5 | URL 传入空作品标识（`?editor=1&project=`）时 `projectId` 为 `''` 而非 `null`，编辑器进入半作品半本体状态 | `projectId` 经 trim 后为空时置 `null` |
| HTML 导出 | H1 | 封面/图标/启动标记用 UTF-16 `slice(0, 1)` 取标题首字，非 BMP 字符（如 emoji）开头截出孤立代理项，`encodeURIComponent` 抛 `URIError` 导致导出失败 | 新增 `titleFirstGlyph` 用 `Array.from` 取完整字符，封面、图标与启动标记统一使用 |
| HTML 导出 | H2 | 守护核心说明只判断 `rules.tower.enabled`，未校验 path=lane/snake 门槛，path=direct 时仍宣称建塔点与攻城机制 | 改为 `rules.tower.enabled && (path === 'lane' || path === 'snake')`，与引擎 `isTowerMode()` 一致 |
| HTML 导出 | H3 | 波次节奏说明把清波金币写成 `×(波-1)`、喘息波写成第 `breatherAfterWave` 波，塔防清波奖励同样差一波 | 统一改为 `×波` 与 `第 breatherAfterWave + 1 波` |
| HTML 导出 | H4 | 生存时间轴说明在 `eliteSurgeDropSupply` 默认 true 时声称「击杀精英必掉补给」，但引擎无任何消费者 | `dieEnemy` 在生存时间轴精英潮窗口内击杀精英时必掉一份生命补给（`spawnHealthPickup` 与「精英补给」飘字） |
| HTML 导出 | H5 | 攻城机制说明未判断 `bossAttacksTower`，关闭「首领攻城时攻击塔」后仍宣称首领靠近会停下攻击防御塔 | 按 `siege.enabled` 与 `bossAttacksTower` 动态拼接攻城说明，关闭时不输出首领停步攻塔条款，保留爆破工与半价重建说明 |
| Electron 桌面端 | D1 | 切换/恢复数据目录的合并迁移会把旧目录中已删除的作品重新合并回来，与删除确认的「无法恢复」矛盾 | `storage.ts` 新增 `PROJECT_TOMBSTONES_KEY` 删除记录（`deleteProject` 写入、`restoreProjectBackup` 清除）；迁移 `mergeStorageSnapshots` 对已记录删除的作品移除索引、草稿/发布/历史与战绩（含每日挑战键）且不再复活 |
| Electron 桌面端 | D2 | 合并迁移只对作品索引按 `updatedAt` 取较新，草稿/已发布/历史却无条件采用当前目录内容，会用旧内容覆盖较新版本 | 新增 `electron/migrate.cjs`：按作品比较双目录索引更新时间，较新一侧为主内容、另一侧补缺；发布版两侧都存在时取 `publishedAt` 较新者、仅一侧有时保留；索引条目合并最大 `updatedAt`、最大非空 `publishedAt` 与最小 `createdAt` |
| Electron 桌面端 | D3 | 设置页「立即备份」绕过 `runAutoBackup`，未更新最近自动备份时间戳，面板显示旧时间且随后轮询会重复备份挤掉旧备份 | 改为调用 `runAutoBackup(true)`：无改动时提示已跳过，成功时重开设置面板并提示 |
| Electron 桌面端 | D4 | 切换数据目录时把旧目录备份整批复制到目标目录但不裁剪，备份数可超出「最多保留最近 5 份」 | `copyBackupFiles` 只补拷缺失的 `auto-backup-*.json`，按时间戳与序号倒序裁剪到最近 5 份 |
| Electron 桌面端 | D5 | 主窗口被重复挂载导航守卫，`will-navigate` 对外部链接调用两次 `shell.openExternal`，外链被打开两遍 | `attachNavigationGuards` 增加实例幂等标记，移除 `createWindow` 内重复调用 |
| 跨模式生命周期 | L1 | 与 C2 同一问题：沙漏综合评分 D 级经 `||` 兜底被改写为时间评级 | 同 C2，去重后仅计一次修复 |
| 跨模式生命周期 | L2 | 赌桌手柄分支在玩家阶段也把 pause 边沿传给 `handleGambleCommand('leave')` 直接收桌，跳过 `finishGambleHand`，已扣下注与牌局统计/连输状态脱节 | 手柄暂停映射改为 player→`surrender`（收手结算）、teaching→`continue`、其他→`leave` |
| 塔防菜单 | T1 | 塔防建造菜单底部居中布局会遮挡 lane 的 (636,686) 与 snake 的 (566,644)、(761,644) 等低处建塔点，选中后无法直接点选邻近塔位 | `towerMenuLayout` 新增 `avoid` 参数，`towerMenuAvoidPoint()` 传入当前选中建塔点（半径 32）或防御塔（塔身半径 + 6）；底部面板会覆盖时自动翻转到画布上方并受顶部/底部安全区约束；`input-feedback.test.mjs` 新增「塔防建造菜单避让选中塔位」用例覆盖低处塔位翻转、全部 lane/snake 塔位不遮挡、高处保持底部布局与 667×375 小屏约束 |

说明：C2 与 L1 为同一问题的两维度记录，修复一次覆盖；T1 为本轮实测发现的交互遮挡问题，一并补入。去重后共 31 条审计缺陷与 1 条菜单避让修复。

### 9.2 运行时回归实测（静音预览：`ember-rift-mute-v1=1`、`sfxVolume=0`、`musicVolume=0`）

- 千军割草示例 `/?example=horde`（`疾风千军`）：开局清场后在主角旁刷出 runner、shieldbearer、swarmling 并步进 1.8 秒——runner 由 (780,420) 追至 (721,405)、swarmling 由 (760,380) 绕至 (675,406)，shieldbearer 获得 36 护盾并经历 `chase → windup → 命中`，主角生命 260→250，确认近战新怪追击与出手正常。
- 诅咒试炼示例 `/?example=cursetrial`（`血月诅咒`）：清场后在远处刷出 hexpriest 并步进 8 秒——祭司循环 `chase → windup → recover`，毒弹命中后 `curseMarks` 由 0 逐层叠到 1 → 2 → 3，`enemyBullets` 在 1–6 之间，确认咒痕叠层与远程弹正常。
- 灵火护送示例 `/?example=escort`（`余烬护送`）：主角远离灵火时刷出 lampkiller，4 秒内灵火生命 1000→990→976，主角生命保持 240 不变（灯焰只打灵火）；主角贴近至 120px 内后熄灯者由 x=403 后跃至 x=502 并持续后退到 x=533，确认后跃逃离与目标选择正常。
- 据点争夺示例 `/?example=capture`（`影刃夺阵`）：主角站入据点后进度按 0.2/0.4/0.6/0.8 每秒 1 点增长；持旗手进入同一据点后据点变为 `contested=true` 且进度由 0.2 回落到 0，确认持旗手进圈压制。
- 牌组示例 `/?example=deck`（`尖塔攀登`）：重置图鉴进度后开局第 1 层战斗，连续 `deckAutoTurn()` 4 次结束战斗进入 `reward`，`meta.enemyKills.spireCultist=2`、`totalKills=2`，确认牌组战斗击杀计入图鉴与成就进度；另执行一次 `deckAutoResolve()` 整局到 `victory`，无运行时错误。
- 操控面板：打开 `.control-dock` 共 33 行控件，13 项新标签（虚拟摇杆模式、触控摇杆死区、触控震动、辅助瞄准、摇杆内死区、手柄灵敏度、手柄震动、震动强度、屏震强度、打击停顿、停顿强度、伤害数字、减少动效）全部存在；上述多页面实测期间浏览器控制台 0 条错误。

### 9.3 未解决项

无。第二轮审计 31 条去重缺陷与塔防菜单避让均已修复并由单元测试或运行时实测覆盖。
## 十、第三轮对抗性静态审计缺陷修复与回归验证（2026-12-29 03:05 补充）

验证方式：以只读对抗性静态审计工作流（11 个维度：偏好与操控输入、存储备份与每日挑战、工坊、编辑器、内容与成长、规则纯逻辑、对局生命周期与界面、HTML 导出与引导音频、Electron 外壳、第二轮修复代码复核、跨模块资源生命周期）排查前两轮未覆盖的区域，共 85 条发现（83 条 CONFIRMED + 2 条 UNVERIFIED：权重自动修复舍入差、目录合并时已恢复作品被另一目录旧删除记录再次删除）；2 条 UNVERIFIED 经复核均属实并一并修复。本轮同时把目录合并的删除判定从墙钟 `updatedAt` 改为备份恢复写入的 `restoredAt` 标记（`storage.ts`/`migrate.cjs`），避免未来更新时间导致已删作品复活。修复后 `npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 260/260 通过（原 241，新增 `tests/audit-round3.test.mjs` 19 项：规则自动修复与跨字段校验、无伤零权重评分、生存时间轴清场事件、每日词缀相邻日不重复、保留键 Enter、手柄确认键冲突、内存兜底、代理项清洗、恩赐池 40 上限、空白骨架牌组/赌坊规则组、删除记录阻止自动保存与重复发布、备份恢复恢复标记、合并迁移删除与恢复判定、缺 base 备份不清空本体、时钟回拨备份轮换、预览负载归属与过期）、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1150.72 kB / gzip 369.55 kB，standalone 引擎 1505.32 kB / gzip 437.98 kB，editor 124.76 kB，templates 69.24 kB，studio 41.42 kB，examples 8.59 kB）；静音预览（`ember-rift-mute-v1=1`、`sfxVolume=0`、`musicVolume=0`）复核工坊 `?studio=1`（35 张模板/示例卡片、6 个顶栏入口、设置弹窗浏览器存储与桌面端说明正常、0 控制台错误）与 `?example=challenge&debug=1`（标题页「沙漏试炼」、Enter 开局进入 `playing`，`wp8` 暴露 `challengeBreakdown`/`combo`/`curseTrial` 等字段、0 控制台错误）；十种玩法的完整对局流程仍由 Electron 离线导出冒烟（`tests/export-smoke.test.mjs`）在本轮全量测试中通过。

### 10.1 缺陷与修复清单

| 维度 | 条数 | 缺陷摘要 | 修复内容 |
| --- | --- | --- | --- |
| prefs-input | 8 | 停顿强度无消费者；瞄准模态被粘滞标志压过；辅助瞄准对鼠键生效且无锥内限制；浮动摇杆激活区与原点夹取范围不一致；固定摇杆激活区过宽；键位保留表缺 Enter；手柄改键未保留确认键 A；双王伙伴伤害飘字与主王共用 `-2` 聚合键 | `game.ts` 命中停顿按 `hitStopScale`（0–1.5）缩放；`aim.ts` 新增 `gamepadAimAssist` 手柄右摇杆 ±10° 摩擦锥 / >60° 取消并在 `updatePlayer` 按最新输入来源切换瞄准分支，鼠标/键盘不再走触控辅助瞄准，`castE` 剑气偏折仅在锥内（±60°）且按 `aimAssist` 生效；浮动摇杆激活区与原点夹取统一为 `floatMinX/MaxX/MinY(H*0.32+40)/MaxY(H-110)`，固定模式仅在底座热区内启动；`prefs.ts` 保留 `Enter`、`NumpadEnter`；`gamepad.ts` `findGamepadBindingConflict` 对按钮 0 返回 `'confirm'`；双王伙伴目标编号改为 `-3`，飘字聚合按目标编号区分 |
| storage-backup | 8（含 1 UNVERIFIED） | D 级挑战通关不写入最高评级/用时且结算页显示倒下；运行时每日词缀未使用 `rollDailyModifierIds`；缺 `base` 备份恢复时清空本体；备份轮换时钟回拨删掉刚写入文件；标题页跨零点不刷新今日词缀/纪录；删除作品后编辑页自动保存重新写回索引；浏览器存储写失败时内存兜底读不到；合并迁移只按本侧墓碑判定删除导致恢复作品被旧墓碑再次删除 | `game.ts` `endRun` 在 `victory` 时无条件写入 `bestChallengeRank`/`bestChallengeTime` 并按分项更新 `record.challengeBest`，`ui.ts` 结算页 D 级显示「挑战评级 D 级（未达标）」与分项 PB；标题页与开局词缀统一走 `rollDailyModifierIds(dateKey, configVersion, count)`，`frame` 检测本地日期变化后刷新标题；`backup.ts` `MakerBackup.base` 可为 `null` 且缺失时不覆盖本体；`backups.cjs` 轮换始终保留目标文件；`storage.ts` `saveProjectDraft`/`publishProject`/`touchProjectRecord` 拒绝已写入删除记录的作品，`restoreProjectBackup` 写入当前 `updatedAt` 与 `restoredAt` 并清除本侧删除记录；`prefs.ts` `appStorage.getItem` 优先读取内存兜底，`keys()` 合并 localStorage 与内存键；`migrate.cjs` 删除判定改为「有内容且 `restoredAt` 严格晚于删除记录才视为恢复」，合并结果清除已恢复作品的删除记录并保留 `restoredAt` |
| studio | 7 | 空白骨架未启用 deck/gamble 规则组；新建/导入/复制忽略 `saveProjectDraft` 失败；复制标题按 UTF-16 截断切断代理对；千军割草与命运赌坊文案与引擎不符；标准模板描述波次事件波数错误；模板筛选按钮重建后失焦 | `templates.ts` `buildBlank` 对 deck/gamble 玩法调用 `withRules` 启用对应规则组；`studio.ts` 新建向导、导入 JSON、复制作品均检查 `saveProjectDraft` 返回值并提示失败/回滚索引；新增 `truncateCodePoints` 按码点截断副本标题；`templates.ts`/`examples.ts` 修正千军割草连杀档位文案、命运赌坊三连效果文案与标准模板波次事件描述；模板筛选刷新后恢复原焦点按钮 |
| editor | 8 | `resetToBase` 未启用 deck/gamble 规则组；`applyDraft` 在写入成功前替换当前配置；占点时限输入上限 900 而规范化钳制 600；恩赐组合未校验 40 项上限；试玩草稿未写预览负载；`modeRuleTip` 缺 deck/gamble 分支；`refreshStats` 缺 escort/capture 兜底；标准摘要清波金币公式少算一波 | `editor.ts` 新增 `ensureModeRuleGroups` 并在恢复/切换牌组与赌坊玩法时补启规则组；`applyDraft` 仅在 `publishProject`/`saveActiveConfig` 成功后替换 `config` 与 `committedConfig` 并重绘；占点时限输入上限改为 600；`schema.ts` `applyBoonPackToConfig` 达到 40 项即停止追加；`playDraft` 打开新标签前写入带 `projectId` 的预览负载；`modeRuleTip` 增加 deck/gamble 与已启用规则组判断；`refreshStats` 增加 escort/capture 总结分支；标准摘要公式改为 `base+growth×波` |
| content-items | 8 | 共鸣恩赐无视 `gateDraft.resonanceEnabled`；铁匠重铸与定向掉落无运行时入口；`lootLuck` 未叠加到保底与首领掉落；诅咒试炼疾风攻速、无光视野压暗、枯竭回复减免未落地或未覆盖全部回血；首领不携带精英词缀；`challengeScore.mode='time'` 被忽略；连战祝福 `blessingHealOnKillPct`/`phase2TransitionSeconds` 无消费者；无尽宝箱开关无效且导出公式不符 | `game.ts` `levelUpExclusiveIds` 仅在 `resonanceEnabled` 开启时提供共鸣恩赐；新增 `reforgeSelected`（`KeyR`/背包按钮，扣金币、限次数、按原品质重生成词条与套装）与 `lootFarmPreferredSet`（`targetFarmEnabled` 开启时用于掉落生成/锻造/军械库定向）；`dropRewards`/保底掉落/首领掉落统一叠加 `ruleBonus.lootLuck`；新增 `enemyAttackSpeedFactor` 作用于敌人攻击冷却、`darkenOverlay` + `updateCurseDarken` 实现无光压暗、`healPlayerHp` 统一入口对全部主角回血应用枯竭 `healPct`；`spawnBoss` 按精英之王/诅咒试炼首领词缀数为首领生成词缀，`updateBossAffixes`/`applyBossShield`/`hitBoss`/`damagePlayer`/`killBoss` 实现迅捷、护盾、狂怒、自爆、冰环、投石、再生七种首领词缀；`isCompositeChallengeScoreActive` 区分综合评分与纯时间评级，后者不启用连击并用 `evaluateChallengeRank` 结算；`bossrush` 阶段 2 转场读取 `phase2TransitionSeconds`、击杀首领叠加 `blessingHealOnKillPct`；`completeWave` 轮回末仅在 `chestEnabled` 时弹出宝箱；`html-export.ts` 无尽金币公式改为 `base+perCycle×轮次` |
| rules-schema | 8（含 1 UNVERIFIED） | 权重自动修复舍入差只调首项；`tower-upgrade-length` 用未取整 `maxLevel`；精英潮/补给冲突修复固定 +0.01 可能再次撞点；`overtimeTriggerGap` 无消费者；`barrageHitIFrames` 无消费者；`pacing-breather-not-boss` 少算 +1；`weightNoHit=0` 仍计入 S 档达标分项；`supplyChoiceCount` 元数据上限 4 而实际仅 3 种 | `rule-meta.ts` 权重缩放把舍入差按 ±1 逐项摊到合法区间；`tower-upgrade-length` 校验与修复均用 `Math.round(maxLevel)-1`；`survival-elite-supply-conflict` 修复在 0.05–0.95 以 0.01 步长双向搜索非冲突点并在无解时返回 false；`pacing-breather-not-boss` 按 `breatherAfterWave+1` 判定并更新提示；`supplyChoiceCount` 元数据上限改为 3；`rule-mechanics.ts` `tickCaptureScore` 时限到达时仅在剩余分差不大于 `overtimeTriggerGap` 且开启加时才进入加时，否则判负 `reason='gap'`；`category()` 对 `max<=0` 返回 0 分且 S 档达标统计排除零权项；`survivalTimelineTick` 归零按 `clearOnTimer` 分支，关闭时进入 `cleanup` 并只发一次 `cleanup-start` |
| runtime-flow | 9 | 沙漏 D 级通关被当未通关；连击倍率无伤害消费者；共鸣恩赐无视开关；评分 `mode` 未读取；分项 PB 无消费者；祭坛/血誓之门诅咒描述不符；塔防建造标题页仍写自动塔；挑战标题卡与暂停面板仍用纯时间阈值；攻城引导无视 `bossAttacksTower` | `game.ts` D 级通关记录与结算修复（同上）；`onChallengeKill` 里程碑金币与词条掉落按 `comboMultiplier` 结算并写入 `wp8.combo`，HUD 显示「连击倍率 ×」；`isCompositeChallengeScoreActive` 控制连击、综合评分与分项 PB 的结算/记录/展示（标题卡显示四项权重与 S–D，暂停面板显示综合评分中）；`events.ts` 新增 `WAVE_CURSE`/`waveCurseDesc()` 统一祭坛与选门诅咒倍率与描述；`ui.ts` 塔防建造标题卡改为「自由建塔」与起始金币/最高等级、守线说明按建塔模式生成；`coach.ts` 攻城-2 读取 `bossAttacksTower` |
| export-coach-audio | 8 | 防御引导未判断 `path`；攻城导出宣称双王同场；连战导出描述未实现的阶段 2 时长/回血口径；无尽宝箱公式少一轮；多条引导未判断子开关；据点导出写「占领全部据点」；生存导出按未接入的 `clearOnTimer` 分支；预览负载无归属与过期校验 | `coach.ts` 防御分支按 `tower.enabled && lane/snake` 分流， siege-2/bossrush-2/elitecarnival-1~3 分别判断 `bossAttacksTower`/`phase2Enabled`/`slayerEnabled`/`kingEnabled`；`html-export.ts` 攻城文字改为「双王接力登场」、连战阶段 2 与 `blessingHealOnKillPct` 文案改按实际消费者生成、无尽公式修正为按轮次、据点改为「同时占领至少 2 个据点触发双阵」并说明加时分差直接判负、生存按 `clearOnTimer` 开关说明清场结算；`rule-meta.ts` `dualBossFinaleEnabled` 标注为预留开关；`preview-payload.ts` 负载改为 `{at, projectId, config}`，`consumePreviewPayload` 校验 TTL（10 分钟）与 `projectId`，不匹配时保留负载，过期即清理；`editor.ts` 两处写入与 `main.ts` 读取均传入 `projectId` |
| electron-shell | 6 | 子窗口缺少 `setWindowOpenHandler`；删除记录与 `updatedAt` 直接比较且恢复不刷新时间；备份轮换时钟回拨；`openPath` 失败被忽略；自定义目录不可写静默回退且无法恢复默认；页面标题覆盖原生窗口标题 | `main.cjs` `attachNavigationGuards` 幂等并同时对 `browser-window-created` 注册，子窗口同样挂载导航守卫与窗口打开处理器；`restoreProjectBackup` 与 `migrate.cjs` 改为 `restoredAt` 标记判定（见 storage-backup）；`backups.cjs` 始终保留目标备份；新增异步 `pixi-storage:open-dir-async`/`pixi-backup:open-dir-async` 返回 `shell.openPath` 错误，预加载 `openDirAsync` 与 `prefs.ts` `openDesktopDataDirAsync`/`openDesktopBackupDirAsync` 供工坊调用；`resolveDataDir` 与 `createStorage` 透传 `customDirUnavailable`，主进程启动时弹窗提示、设置页显示警告并允许「恢复默认目录」；`page-title-updated` 阻止默认行为并固定窗口标题 |
| round2-fixes | 7 | 第二轮新增/修改代码自身复核：D 级结算文案、停顿强度无消费者、评分模式、喘息波校验、编辑器标准摘要公式、调试 `autoResolveDeck` 中间楼层击杀丢失、咒痕在非波次玩法永不清零 | 上述 D 级、`hitStopScale`、评分模式、喘息波校验、摘要公式已在前述条目修复；`deck.ts` `DeckAutoOptions` 新增 `onBattleResolved` 回调并在 `deckAutoResolve` 每场战斗后触发，`game.ts` 抽出 `recordDeckBattleKills` 供自动结算逐场记录图鉴击杀与成就；`game.ts` 新增 `advanceModeWave`，在生存（旧/时间轴）、悬赏、搜打撤、护送、占点等非波次玩法阶段波次变化时清零 `curseMarks` |
| cross-cutting | 8 | 空白骨架玩法规则组；暂停菜单返回工坊未 `persistMeta`；内存兜底读不到；离开页面/撤销保存失败仍清恢复快照；`?example=` 动态加载无容错；重载链接丢查询参数；预览负载不绑定作品与过期；`damageFloatByTarget` 条目泄漏 | `templates.ts` 空白骨架规则组、`prefs.ts` 内存兜底、`preview-payload.ts` 归属与 TTL 已在前述条目修复；`game.ts` `openStudioPage` 跳转前调用 `persistMeta`；`editor.ts` `beforeunload` 仅 `persistDraft` 成功时才清恢复快照，`applyUndoState` 写入成功才清快照；`main.ts` `?example=` 动态导入包 `try/catch`，失败时显示「示例加载失败」页并提供重试/工坊/游戏入口；`boot.ts` `resolveReloadUrl` 对非单文件页面返回 `resolveAppUrl(window.location.search)` 保留 `project/example/preview`；`FloatText` 记录 `targetId`，飘字过期与挤出上限时同步删除 `damageFloatByTarget` 对应条目 |

### 10.2 未解决项

无。第三轮审计 83 条 CONFIRMED 与 2 条经复核属实的 UNVERIFIED 均已修复，并由 `tests/audit-round3.test.mjs`、既有 241 项测试与 Electron 离线导出冒烟覆盖；静音预览复核工坊与挑战示例启动无控制台错误。

## 十一、第四轮对抗性静态审计缺陷修复与回归验证（2026-12-29 04:05 补充）

验证方式：针对第三轮新增与修改的代码路径运行只读对抗性审计工作流（7 个查找代理 + 8 个核验代理），共 46 条发现（含重复条目，去重后约 40 项问题），核验结论全部 CONFIRMED、0 条被驳回。修复覆盖：战斗数值与规则接线（血包原始回复量先经 `healPlayerHp` 再封顶、`bossAttackSource` 让弹幕/陷阱/直接伤害统一吃狂怒词缀、双王待机首领推进词缀、诅咒试炼首领词缀默认等级 8→7、非精英狂欢模式精英周期词缀恢复生效、焚天剑气与双王晋升改用稳定 `uid`、连战阶段 2 加成仅限连战规则组且尊重 `phase2Enabled`/`phase2AtPct`、连战 HUD/播报与击杀回血统一含祝福 `blessingHealOnKillPct`、无尽宝箱后补开祭坛、生存时间轴同帧事件队列、`survivalSupplyOptions` 按选项数截断导出与引导文案、弹幕预警不超过齐射间隔、门抽卡保底恩赐预留、护送检查点必须小于段数、权重自动修复全 0 均分、每日词缀池 6→8 消除两天一循环、掉落生成统一 `lootGenOptions` 含波次与保底、首领掉落 `bossMinRarity` 生效、定向套装 `targetSetId` 可在背包循环选择、背包手柄重铸映射、共鸣开启时霜噬进入随机池）；界面与文案（综合评分 HUD 不再按剩余时间预估评级、超时/倒下失败结算页展示综合评分四项分项与 `failRankCap` 封顶结果、结算摘要限宽换行防溢出、背包装备/重铸/分解按钮移至面板顶栏且详情区占满整列、塔防标题卡按攻城开关与 `rebuildCostPct` 生成、挑战引导区分综合/纯时间模式与连击开关、精英之王关闭不再宣称狂欢波、编辑器挑战评级与每日词缀条数文案、导出文案按 2 选 1 补给/宝箱开关/末波首领数量/每波重铸涨价公式生成）；存储与桌面端（`restoreProjectBackup` 改为事务式写入，任一步失败回滚草稿/发布/历史/恢复快照/索引/墓碑并返回 `false`，`applyBackup` 新增 `failed` 计数；恢复时草稿与发布一致同步 `publishedAt` 不再误报有更新；自动备份未来时间戳按从未备份处理；编辑器恢复快照、撤销、自动修复、模板重置、规则预设、随机规则、导入、历史恢复与试玩落盘失败均保留恢复快照并提示错误；Electron 重置目录将解析与迁移纳入同一回滚范围）。修复后 `npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 274/274 通过（新增 `tests/audit-round4.test.mjs` 14 项：弹幕周期、保底恩赐不重复、护送检查点、全零权重均分、首领词缀等级 7、每日词缀池 8 条、备份恢复草稿/索引/墓碑失败回滚、发布时间同步、`applyBackup` 失败计数、自动备份未来时间戳、导出文案条件化、命运之门霜噬入池）、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1155.77 kB / gzip 371.68 kB，standalone 引擎 1510.42 kB / gzip 439.85 kB，editor 127.47 kB，templates 69.24 kB）；十种玩法完整对局流程由 Electron 离线导出冒烟（`tests/export-smoke.test.mjs`）在本轮全量测试中通过。

### 11.1 缺陷与修复清单

| 维度 | 条数 | 缺陷摘要 | 修复内容 |
| --- | --- | --- | --- |
| 战斗与规则接线 | 17 | 血包回复量被截断后再乘枯竭倍率重复扣减；狂怒词缀仅对 `'boss'` 来源生效；双王待机首领词缀冻结；首领词缀默认等级 8 不可达；非精英狂欢模式周期词缀死代码；焚天剑气/双王晋升按数组下标记命中；连战阶段 2 加成未校验规则组/玩法/开关且覆盖阈值失真；连战 HUD 与播报缺祝福回血；无尽宝箱吞掉同轮祭坛；生存同帧事件丢失；`barrageWarn>=interval` 拖长周期；保底恩赐门可重复；护送检查点可落在终点；全零权重无法修复；每日 6 池退化两天一循环；掉落生成漏传波次/保底/定向；`bossMinRarity` 恒不生效 | `game.ts` 血包改传原始回复量给 `healPlayerHp`；新增 `bossAttackSource` 在 `updateBoss`/`updateTwinIdle` 期间记录出招首领并在 `damagePlayer`/`fireEnemyBullet`/`addHazard` 应用 ×1.3；`updateTwinIdle` 调用 `updateBossAffixes`；`rule-groups.ts` `bossAffixAtTrialLevel` 默认改 7；`updateAffixEffects` 周期词缀不再限定精英狂欢模式并逐项检查子开关；`BossState.uid` 替代数组下标；`bossRushPhase2Bonus` 与 `updateBosses`/`beginBossPhase` 按规则组、玩法、`phase2Enabled`、`phase2AtPct` 计算阶段 2；新增 `bossRushKillHealPct()` 统一击杀回血、HUD 与播报；`completeWave` 新增 `altarPendingAfterChest` 并在宝箱继续/结算分支处理；新增 `survivalEventQueue` 与 `processSurvivalEvents` 队列化同帧事件；`rule-mechanics.ts` 将预警夹到不超过间隔、`rollGateDraft` 预留恩赐槽并禁止其他门抽恩赐、`rule-meta.ts` 检查点校验 `checkpoints < segments` 且自动修复钳为 `segments-1`、权重全 0 均分、`loot-rules`/`lootGenOptions` 统一波次与保底并接入熔炉/军械库/搜刮点、`dropBossLoot` 首件按 `bossFloor`；`daily.ts` 词缀池扩至 8 条（新增 `blood_tax`/`swift_stride`） |
| 界面与交互文案 | 17 | 综合评分 HUD 仍按剩余时间估算 S/A/B/C；超时/倒下失败结算页丢失综合评分与封顶结果；结算摘要行过长溢出 760 面板；背包装备/重铸/分解按钮压住属性文本且长文本溢出；塔防标题卡无条件宣称半价重建；挑战引导未区分评分模式与连击开关；精英之王关闭仍宣称狂欢波；编辑器挑战评级与每日词缀条数文案过时；导出补给列出未提供的强化、宝箱关闭仍称可存分撤离、单首领末波宣称双王同场、重铸写「每次涨价」；结算摘要未显示分项 PB 之外的文本溢出防护 | `game.ts` 综合评分未清空前不显示预估评级并显示「评分中」，`endRun` 对未结算的挑战失败补调用 `settleChallengeScore(false)`，`EndView.challengeScore` 传入明细；`ui.ts` 摘要行改为顶部对齐限宽 700 自动换行并动态下移故事文案/搜打撤三栏，失败结算展示总分、封顶评级与四项分项；背包三按钮移至面板顶栏（y=51），卡片高度 524→544、属性说明 `wrap 496`，新增定向套装切换按钮与 `KeyT`；塔防标题卡按攻城规则与 `rebuildCostPct` 显示；`coach.ts` `challengeTips` 区分综合/纯时间模式与连击开关，`elitecarnival-3` 按 `kingEnabled` 分支，`survival-2` 按实际选项数与名称生成；`editor.ts`/`modes.ts` 挑战评级与每日词缀条数文案按综合评分与「默认 3 条」更新；`html-export.ts` 补给按 `survivalSupplyOptions` 生成、宝箱关闭提示存分不可用、双王文案按末波首领数≥2 生成、重铸改「每波涨价（基础 + 涨价 × 波次）」；`rule-meta.ts` 字段名改「每波重铸涨价」、`dualBossFinaleEnabled` 提示按末波首领数说明 |
| 存储备份与编辑器 | 13 | `restoreProjectBackup` 忽略各步写入失败仍清墓碑；恢复后 `updatedAt>publishedAt` 误报有更新；自动备份未来时间戳永久跳过；`applyBackup` 无失败计数；`checkRecoveryDraft` 保存失败仍删快照；模板重置/自动修复/规则预设/随机/导入/历史恢复忽略 `persistDraft` 失败；编辑器恢复快照与失败提示与成功混淆 | `storage.ts` `writeHistory`/`saveProjectIndex`/`clearProjectTombstone` 返回布尔值，`restoreProjectBackup` 记录旧值事务式写入并在任一步失败回滚全部键（含索引与墓碑）返回 `false`，草稿与发布一致时同步 `publishedAt=restoredAt`；`backup.ts` `BackupImportResult` 增加 `failed`，`runAutoBackup` 未来时间戳按 0 处理；`studio.ts` 两处恢复提示纳入失败数量与错误文案；`editor.ts` 恢复检查仅在写入成功时清快照，模板重置/自动修复/预设/随机/导入/历史恢复/试玩均按写入结果切换成功或失败提示并落恢复快照 |
| Electron 桌面端与审计自检 | 1 | `reset-dir` 在 `resolveDataDir` 抛错时未恢复原自定义目录配置 | `main.cjs` 将 `resolveDataDir` 与 `migrateStorageTo` 纳入同一 `try/catch`，失败时恢复 `previousDir` 配置或清除配置后再抛错 |
| 补充（增补发现） | 3 | 背包切换定向套装无入口（`targetSetId` 全仓未赋值）；手柄背包缺重铸映射；诅咒试炼测试沿用旧默认等级；门抽卡诅咒门设计复核 | `game.ts` 新增 `cycleTargetSet()`/`targetSetDisplayLabel()`、`KeyT` 与 `UIActions.onCycleTargetSet`，`InventoryView` 暴露 `targetFarmEnabled`/`targetSetLabel`；手柄背包 `dash` 触发 `reforgeSelected()`；`tests/engine-mechanics.test.mjs` 更新默认等级 7 断言；复核确认诅咒门按设计允许多扇替换，回归测试仅约束非诅咒门不重复 |

### 11.2 未解决项

无。第四轮审计 46 条 CONFIRMED 发现（去重后约 40 项）均已修复；`tests/audit-round4.test.mjs` 14 项与既有 260 项测试共 274 项全部通过，Electron 离线导出冒烟覆盖十种玩法完整流程。

## 十二、第五轮对抗性静态审计缺陷修复与回归验证（2026-12-29 04:45 补充）

验证方式：针对第四轮新增与修改的代码路径运行只读对抗性审计工作流（7 个查找代理 + 5 个核验代理），共 67 条发现（含重复条目），核验结论全部 CONFIRMED、0 条被驳回。修复覆盖三层：

- **战斗与规则接线**：双王持令牌出招分支在阶段 2 判定与变招前设置 `twinHolderActing` 与 `bossAttackSource`，待机伙伴推进 `updateTwinIdle` 时按 `partnerDmgMul` 缩放并记录出招者；狂暴继承招式补齐出招上下文、继承陨石陷阱来源改为 `-1`；旧首领阶段 2/3 与通用阶段升降增加转场动作保护并限制单帧最多升一阶，连战阶段 2 不再同帧被阶段 3 覆盖；精英狂欢子开关（冰环/投石/再生）门控首领词缀、精英之王与诅咒试炼首领词缀池、阶段冰环及周期词缀，冰环冷却改为在预警冻结结束后仅设 `frostRingCooldown`；镜影分身记录所属首领 `ownerUid`/`ownerScale`，开火按归属恢复出招上下文，且推进移出 `updateBoss` 改为 `simulate` 每帧独立更新；悬赏契约奖励装备补传 `lootGenOptions()`；营地治疗改走 `healPlayerHp`，生存补给、悬赏、赌坊、连战祝福、跳过试炼、空投补给、轮回宝箱、精英猎手、跳过命门、占点、噬魂护盾、祭坛`healPct`、命门治疗、浴血、恩赐已满与清波补给等全部飘字/播报统一改用 `healPlayerHp` 实际回复量；`skipWave`/`clearCombatEntities` 清理主王与伙伴视图并复位狂暴、继承、令牌、遭遇计数、波次标记与出招上下文；调试 `gotoWave`/`skipWave` 不再泄漏双王状态；攻城规则组 `dualBossFinaleEnabled` 接入末波双王接力判定，`previewEnabled` 可单独开启塔防下一波预告，`waves` 作为预告波次上限；连战祝福弹窗副标题按候选数动态生成；命运之门整组史诗时把最后一扇门降为稀有作为恩赐保底，生存时间轴弹幕改为结转超时的倒计时模型并在触发帧只按超过起始进度点的时间推进，`rollDailyModifierIds` 对 2020 锚点前日期使用固定早期锚点保证相邻两日互斥，护送检查点交叉校验与自动修复按 `Math.round` 口径取整，恩赐抽取按自由建塔 `enabledKinds` 与旧炮塔阵列数量判断核心/霜噬可用性。
- **界面与工坊文案**：`wavePreview` 在波次副标题实际渲染（无预告时回退主题与残余）；搜打撤结算三栏根容器不再额外右移 40px；暂停面板综合评分说明限宽 500 并精简为「综合评分中（时/生/连/伤）」；挑战标题卡四项权重说明缩短到 212px 内不被截断；综合评分 HUD 把连击倍率与承伤前置并将词缀折叠为条数，纯时间模式保持原布局；连战标题卡、HUD 初始副标题、编辑器摘要、工坊指标卡、导出说明统一按「规则组接管 + 祝福额外回血」口径显示；编辑器塔防摘要要求 `tower.enabled && lane/snake`；纯时间评级摘要只显示固定 50%/30%/15% 档位；无尽摘要尊重宝箱开关与轮换词缀起始轮；诅咒池/首条诅咒字段使用 `CURSE_DEFS` 运行时名称（导出同步）；玩法提示按 `gateChoices`、生存时间轴、连战祝福开关生成；内容库精英词缀 8 种与每日词缀 8 条改用常量长度；特色开关提示说明规则组接管；`modes.ts` 挑战描述区分综合评分、纯时间评级与未开启沙漏评分。
- **存储、备份与桌面端**：`appStorage.removeItem`、`saveRecoveryDraft`、`clearRecoveryDraft`、`clearActiveConfig`、`saveDraftHistory` 返回布尔值；`restoreProjectBackup` 检查清除发布版/历史/恢复快照的 `removeItem` 结果，失败即回滚；`clearProjectTombstone` 检查最终移除结果；`restoreBaseBackup` 为示例配置提供事务式恢复与回滚，`applyBackup` 失败时返回 `baseFailed` 并保持 `baseRestored=false`，工坊两处恢复提示区分失败已回滚；`isProjectMeta` 校验 `publishedAt` 有限性与全部时间戳在 Date 有效范围内，工坊 `formatWhen` 对无效日期返回占位符；`publishProject` 检查 `touchProjectRecord` 返回的索引写入结果并在失败时回滚发布键；`saveProjectDraft` 内容未变化时不再推进 `updatedAt`；恢复备份时 `published` 非空但 `publishedAt` 缺失/无效补记恢复时间，`publishedSynced` 同步收敛未来 `updatedAt`；`lastAutoBackupAt` 未来时间戳按 0 展示；`touchProjectRecord` 改为返回 `{ meta, ok }`；Electron `reset-dir` 检测到环境变量 `PIXI_ARPG_DATA_DIR` 实际接管目录时报错并保留原配置；编辑器新增 `persistDraftWithRecovery`，撤销、自动修复、手动保存、模板重置、规则预设、随机规则、导入与历史恢复的失败提示仅在恢复快照确实写入时宣称「已保留恢复快照」，否则提示立即导出。

修复后 `npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 291/291 通过（新增 `tests/audit-round5.test.mjs` 17 项：整组史诗恩赐保底、1/60 步长弹幕精确周期与预警、跨多周期结转、锚点前每日词缀、护送取整校验、恩赐塔防/冰霜筛选、示例配置事务恢复失败回滚与成功返回、恢复快照与清理返回值、旧发布版移除失败回滚、未变草稿不推进更新时间、发布索引失败回滚、恢复发布时间补齐与未来时间收敛、索引时间戳校验、自动备份未来时间、教练提示开关分支、导出文案动态生成；同步更新 `tests/content.test.mjs` 与 `tests/guide.test.mjs` 两处旧文案断言）、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1161.00 kB / gzip 373.29 kB，standalone 引擎 1516.18 kB / gzip 441.38 kB，editor 128.68 kB，templates 69.24 kB）；静音预览复核 `?example=challenge&debug=1`：标题卡「S–D 综合评分」四项权重说明完整显示、HUD 显示「限时挑战 · 评分中」与连击倍率/承伤/残余/词缀条数、暂停面板显示「综合评分中（时/生/连/伤）」，0 控制台错误；`?example=twinboss&debug=1` 可正常进入战斗且无双王残留状态错误。

### 12.1 未解决项

无。第五轮审计 67 条 CONFIRMED 发现（含重复条目）均已修复；`tests/audit-round5.test.mjs` 17 项与既有 274 项测试共 291 项全部通过，Electron 离线导出冒烟覆盖十种玩法完整流程。

## 十三、第六轮对抗性静态审计缺陷修复与回归验证（2026-12-29 05:30 补充）

验证方式：针对第五轮新增与修改的代码路径运行只读对抗性审计工作流（7 个查找代理 + 5 个核验代理），共 50 条发现（含重复条目，去重后约 35 项问题），核验结论全部 CONFIRMED、0 条被驳回。修复覆盖三层：

- **战斗与规则接线**：待机伙伴干扰弹移除重复的 `partnerDmgMul` 乘法，改由 `fireEnemyBullet` 通过 `bossDmgScaleOverride` 只缩放一次；`isTwinBossActive()` 纳入攻城 `dualBossFinaleEnabled`，塔防/攻城终局双王真正同场生成，待机伙伴沿路径推进（`updateLaneBoss`）而非绕玩家游走，移动、词缀与出招分支统一应用迅捷词缀 ×1.2 步长；塔防首领阶段转场动作在 `updateLaneBoss` 中推进并在结束后复位 `idle`，修复手臂与动作长期停在 `phase`；调试 `skipWave` 清理首领词缀陷阱来源 `-900` 与 `bossTransitionT`；下一波预告统一受 `siege.waves` 上限约束，塔防/攻城详细构成预告优先于节奏概览，`completeWave` 播报同口径；弹幕预警播报与预警环时长改用钳制后的 `min(warn, interval)`，并新增 `survival-barrage-warn-window` 交叉校验与自动修复；恩赐抽取的旧炮塔分支增加 `rules.mode === 'defense'` 门控，非防御玩法不再抽到塔芯/霜噬；`rollDailyModifierIds` 对 2020 锚点前日期改为先算锚点当日再逐日反向推导（排除次日结果），接缝与 1970 前后相邻两日均互斥且 2020+ 结果不变；`rollGateDraft` 仅一扇门且首领后强制史诗时保留史诗门不降档；`twinBoss.encounters` 元数据上限改为遭遇表实际长度 6，HUD 场次与导出说明钳制到实际组数；`killrush-tier-order` 增加自动修复抬升 `maxStacks`，`elitecarnival-king-wave` 告警按取整波次比较。
- **界面与工坊文案**：`updateHud` 在存在 `objectiveTitle` 时同样把休整期 `wavePreview` 写入副标题，塔防/节奏下一波预告不再因目标标题恒非空而永不显示；暂停面板把综合评分/评级提示前置，避免 7 条以上词缀被 500px 截断；挑战标题卡权重说明改用短标签并限位两位小数，合法小数权重可在 212px 内完整显示；无尽 HUD 标题缩短为「无尽」，狂暴继承标识在双王幸存者进入狂暴后写入连战标题/副标题/紧凑目标与普通玩法副标题；综合评分副标题压缩为「第X/Y波」「词缀×N」；连杀 15 层播报、教练提示按金币雨/刷新闪避/风暴概率开关生成，牌组教练区分每回合抽牌数与手牌上限，精英狂欢教练按类别上限过滤词缀名与数量、`affixMaxCount=1` 不再出现「1–1 条」、精英之王波次与运行期同样取整，无尽软上限起点统一为「第 softCapCycle+1 轮起」，连战/命运之门教练提示按阶段 2、祝福、选门草案与诅咒门配置分层；编辑器无尽轮换词缀池显示 `ENDLESS_CYCLE_MODIFIERS` 运行期名称，命运之门/攻城摘要与 `modeRuleTip` 按规则组与诅咒门概率动态生成，导出信息条按建塔点/撤离目标显示，工坊卡片塔防指标按 `tower.enabled && lane/snake` 判断；导出说明按诅咒门替换概率、精英狂欢类别上限与新词缀开关、精英之王波次取整与范围、软上限 +1 轮、攻城任一预告开启时的 `waves` 上限、牌组跳过通用精英词缀、双王遭遇实际组数动态生成，终局双王文案统一为同场；精英之王静态行为文案改为不依赖子开关的中性口径。
- **存储、编辑器与桌面端**：`appStorage` 新增 `getPersistedItem` 跳过内存兜底读取已持久化值；`publishProject` 写发布配置失败时按持久化旧值回滚发布键并清理内存兜底，索引失败时同时回滚发布键与索引（内存兜底的 `publishedAt` 也不再残留）；`restoreBaseBackup`/`restoreProjectBackup`/`saveProjectDraft`/`saveDraftConfig` 的回滚基线与变更比较改用持久化值，失败写入后重试成功仍记录真实上一版历史并推进 `updatedAt`；`saveProjectDraft`/`saveDraftConfig` 新增 `forceHistory` 选项，编辑器 `restoreHistory` 强制把当前草稿记入历史跳过 2.5 秒快照冷却；`persistDraftWithRecovery` 检查 `clearRecoveryDraft` 返回值，清理失败时保存成功路径（手动保存、撤销、历史恢复）明确提示；Electron `switch-dir` 复用环境变量 `PIXI_ARPG_DATA_DIR` 判定，环境变量接管时拒绝切换且不写配置不迁移。

修复后 `npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 303/303 通过（新增 `tests/audit-round6.test.mjs` 12 项：2020/1970 锚点接缝每日词缀互斥、单门首领后史诗保护、非防御玩法恩赐塔防门控、双王遭遇上限/连杀档位/弹幕预警窗口校验与自动修复、`getPersistedItem` 跳过内存兜底、失败重试草稿历史与更新时间、强制历史快照绕过冷却、发布写失败与索引失败回滚内存兜底、示例配置回滚持久化基线、教练提示动态分支、导出说明动态生成、运行期接线防回归；同步更新 `tests/audit-round5.test.mjs` 终局双王文案断言）、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1165.00 kB / gzip 374.38 kB，standalone 引擎 1521.21 kB / gzip 442.46 kB，editor 129.87 kB，templates 69.24 kB）；静音预览复核 `?example=siege&debug=1`：第 12 波同时生成 `ramking` 主王与 `overlord` 伙伴（`wp8.twin.partner` 非空、令牌持有者与轮换计时正常、播报「双王同场」「双王伙伴登场」），对首领造成伤害降到 50% 以下后动作先进入 `phase` 再复位 `idle` 且位置沿路径推进（x 114→186、y 恒定 180）；`gotoWave(5)` 并跳波进入休整期后 HUD 显示「守护核心 · 塔防」与「下一波预告 · 第 6 波 · 敌人 ×20」，0 控制台错误，音效与音乐全程静音。

### 13.1 未解决项

无。第六轮审计 50 条 CONFIRMED 发现（含重复条目）均已修复；`tests/audit-round6.test.mjs` 12 项与既有 291 项测试共 303 项全部通过。


## 十四、第七轮对抗性静态审计缺陷修复与回归验证（2026-12-29 06:37 补充）

验证方式：针对第六轮新增与修改的代码路径运行只读对抗性审计工作流（7 个查找代理 + 5 个核验代理，共 12 个代理），58 条候选发现中 57 条 CONFIRMED、1 条被驳回、0 条未核验。修复覆盖三层：

- **战斗与规则接线**：攻城/塔防终局双王接入完整运行期链路——防御塔候选列表纳入 `activeBosses()` 主王与伙伴并按稳定 `uid` 解析目标，`damageBossByTower` 伤害守卫同时接受 `boss` 与 `twinPartner`，重炮溅射与雷霆连锁改用 `activeBosses()` 结算；灵弓 `nearestAimTarget` 与箭矢命中改为遍历 `activeBosses()` 并按最近距离择一结算；伙伴生成时沿路径法线设置 `laneLateral = 46` 并按 `trackPosition` 落位，`updateLaneBoss` 每帧按 `laneProgress/laneLateral` 同步位置并补齐六位旧首领的阶段 2/3 阈值；塔防双王跳过令牌计时刻度、轮换预警/易主与令牌播报，改为「两位首领同时沿路径进攻」提示且 `holder` 恒为进攻方；塔防模式跳过 `twinClampSeparation` 与继承移动，倒下一位首领后幸存者晋升为主王时使用简版参数（不回血、不继承招式、`twinEnraged=false`，播报「双王其一陨落」并继续沿路径进攻）；攻城双王限定末波且需 `dualBossFinaleEnabled`；双王遭遇同波存在 3 个及以上首领条目时按 `twinSkipBossEntries` 排队剩余首领不再静默丢弃；塔防下一波预告收集全部首领名并按「敌人/精英/首领」顺序压缩避免关键计数字段被截断；疾风连杀 5/10/15 层播报、风暴触发、冲击波与最高档提示按开关与零值动态生成；HUD 紧凑目标压缩为「双王 100%/100%」「第12/12波·核心100%·塔12·伙伴100%」「第N/ M波·祝福N·回血X%·狂暴」，默认分支 `objectiveCompact` 暴露「狂暴继承」，无尽标题与综合评分副标题进一步压缩，塔防选中提示优先于休整期预告，标题卡权重去掉「加权」后缀，命运之门门数按草案概率在「六种/七种门扉」间切换；规则校验按运行期取整口径修正「精英波与小数首领波重合」与「连杀最高档 `ceil(tierStacks[2]) <= round(maxStacks)`」及自动修复值；双王遭遇告警改按实际行为分行提示（超出波次的组合不出现、少于波次才循环复用最后一组）；弹幕预警窗口提醒去掉自动修复，仅提示不改值；`drawBoons` 的 `hasBossEncounter` 补充据点达标、护送推车与搜打撤规则组生成的首领来源。
- **界面、编辑器与导出**：新增 `eliteAffixEffectiveMax` 统一按词缀池可用数量与类别上限计算精英狂欢有效词缀条数，教练提示、编辑器摘要与导出说明共用并处理全零上限与第 1 波即进入后期区间；教练末尾特色规则分派补 `mode === 'standard'` 门槛，`standard-4` 提前开波改用 `isRuleGroupActive(pacing)`，精英狂欢 `ec2/ec3/ec4` 在无词缀时改用不携带词缀文案，无尽软上限改称「敌人成长倍率」；导出说明修复搜打撤百分比重复 `%%`、连杀 5/10/15 档与精英猎手额外掉宝按开关数值生成、命运之门保底改为「每 N 次选门至少 1 扇恩赐门」、仅 standard 生效规则组加模式门槛、退化牌组纳入通用精英词缀与波次事件、塔防模式节奏段改用塔防清波金币与提前开波比例并区分核心回复，攻城预告上限仅在真正进入塔防模式时声明；编辑器为自动修复、模板重置、规则预设、随机规则与导入五类整份替换操作传入 `forceHistory=true`，并在成功状态/提示/说明中透传历史快照写入失败与恢复快照清理失败信息，`RULE_OPTION_LABELS` 补充 `normal: '常规权重'`，波次摘要对牌组/赌坊检查规则组启用并在关闭时回退普通波次说明，防御玩法说明按塔防清波回复与旧炮塔核心修复开关生成，核心修复开关说明注明仅旧版炮塔防御生效；工坊 `modeStats` 对牌组/赌坊检查规则组启用，关闭时回退默认统计。
- **存储与测试**：`recordDraftHistory` 把未来时间戳视为冷却已过期，修复时钟回拨或备份恢复未来 `at` 后历史自动记录长期失效；`pushHistory`/`patchHistoryEntry`/`recordDraftHistory` 返回布尔值，新增 `saveDraftConfigDetailed`/`saveProjectDraftDetailed` 暴露 `saved` 与 `historyRecorded`；`persistDraftWithRecovery` 返回 `historyRecorded` 并合并历史快照写入失败与恢复快照清理失败提示；编辑器历史恢复在历史未落盘时明确提示未记入历史并要求导出备份，历史版本备注/固定更新失败时不再误报已保存；`audit-round6` 与 `audit-round5` 的 `beforeEach` 清空 `appStorage` 内存兜底，`gate-4` 改为精确文案断言，弹幕预警测试改为断言提醒保留原值。

修复后 `npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 310/310 通过（新增 `tests/audit-round7.test.mjs` 7 项：规则取整口径与提醒不自动修复、据点/护送/搜打撤首领伤害恩赐保留、精英词缀有效上限与教练零上限/受限词缀池、导出搜打撤/连杀/精英/门扉保底/软上限动态文案、导出塔防与退化玩法口径、历史未来时间戳冷却与写入失败结果、运行期与界面接线防回归；同步更新 `tests/audit-round6.test.mjs` 与 `tests/audit-round5.test.mjs` 夹具和相关断言）、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1169.34 kB / gzip 375.87 kB，standalone 引擎 1526.65 kB / gzip 443.88 kB，editor 132.05 kB，templates 69.24 kB）；静音预览复核 `?example=siege&debug=1`（全程 `ember-rift-mute-v1=1` 且 `sfxVolume/musicVolume=0`）：第 12 波同时生成 `ramking` 主王与 `overlord` 伙伴，步进 1 秒后主王沿路径推进 x 114→160；在建塔点 0 建造箭塔并切至 `mostHp` 索敌，40 帧内伙伴血量 11088→11054 而主王血量保持 3960 不变；将建塔点 1 新塔保持 `first` 索敌并步进 4 秒，主王血量 3960→3824 而伙伴保持 11054 不变；全程令牌计时维持 3.5、`holder=0`、`enraged=false`、`inherited=[]`；以 `setBossHp(0.01)` 压低主王后由主王被箭塔击杀，幸存伙伴晋升为主王且血量保持 11054（未回血至 11088）、`partner=null`、`enraged=false`、`inherited=[]`，新主王位置 (307,226) 沿路径继续推进；控制台 0 错误，预览服务已停止。

### 14.1 未解决项

无。第七轮审计 57 条 CONFIRMED 发现（含重复条目）均已修复；`tests/audit-round7.test.mjs` 7 项与既有 303 项测试共 310 项全部通过。


## 十五、第八轮对抗性静态审计缺陷修复与回归验证（2026-12-29 07:38 补充）

验证方式：针对第七轮新增与修改的代码路径运行只读对抗性审计工作流（5 个查找代理 + 5 个核验代理，共 10 个代理），49 条候选发现中 47 条 CONFIRMED、2 条被驳回、0 条未核验。修复覆盖三层：

- **战斗与规则接线**：塔防休整期预告不再被恒非空的默认建塔提示抑制，`buildHudState` 改为仅在真正选中防御塔或建塔点时隐藏预告；`towerSelectionHint()` 三类提示压缩并改用塔种类简称与塔血百分比，消除 330px 截断（默认提示保留 1–6 号塔种、空位提示保留数字切塔种与 Esc、存活塔提示保留 `T 索敌` 全称与升级/出售值）；双王同场非连战按 `Math.max(0, entry.at)` 与 `buildWave` 同口径配对首领，首次生成时立即从 `spawnQueue` 移除第二条首领条目并保持 `waveTotal` 不变，避免双王提前阵亡后残余多 1 或拖到第二首领出场时刻，队列无第二条时保留逐条跳过兜底；落雷 `triggerThunderStrike` 首领循环同步更新 `best` 选最近首领；双王陨落播报使用 `twinFallenAnnounced` 标志保留塔防「双王其一陨落」与普通「狂暴继承/狂暴」播报，不再被连战或通用「首领已陨落」覆盖；`updateLaneBoss` 旧六王阶段与自定义阶段补齐 `boss.action !== 'phase'` 保护并用 `Math.min(1 + evaluation.triggered, boss.phase + 1)` 限制单帧单阶；塔防清波节奏 `clearHealPct` 只叠加核心回复，不再额外回复主角生命；疾风连杀 5/10 层零值播报改为中性「无额外档位奖励」；默认分支 `objectiveSub` 把残余、首领预告与连杀/试炼机制前置、主题与事件后置，紧凑目标去掉空格并按 `inheritMove` 取「狂暴继承/狂暴」、狂暴时省略事件，攻城紧凑目标压缩为无空格格式并在 200px 内完整显示伙伴血量；`ui.ts` 首领面板只要提供 `objectiveCompact` 即渲染，标准/命运之门/旧赌坊等玩法首领战期间同样可见狂暴标识；双王遭遇数交叉校验限定 `bossrush`、按含首领条目波次数比较并把遭遇数钳制到 6 组；`isPacingEliteWave` 对列表项与波次统一 `Math.round`；`elitecarnival-category-sum` 复用 `eliteAffixEffectiveMax` 取整判断；`hasBossEncounter` 把波次 `boss-` 扫描限定为波次驱动玩法（含关闭规则组的存档牌组），守护核心改为按波次首领判断，占领据点按取整据点数量与占点门槛，搜打撤猎场主需 `houndmasterAt < 1`。
- **文案、教练、编辑器与导出**：教练塔防提示按运行期 `earlyCallQuote` 回退节奏规则提前开波、预告开关纳入攻城与节奏预告、塔防/攻城提示补充清波核心回复（叠加节奏 `clearHealPct`）；千军割草教练区分拾取范围与移速，余烬风暴按概率与伤害比例双条件生成，最高档零值改中性「达到最高档位」；精英狂欢教练按 `minWaveFor3` 生成词缀区间、全部波次早于 `minWaveFor3` 时有效上限按 2 封顶、`slayerHealPct=0` 不再承诺回复生命、零上限限定为「常规精英词缀」并注记双生契约额外词缀与精英之王固定词缀；旧版赌坊/牌组关闭规则组并启用节奏或掉落规则组时回退通用波次引导；双王教练改写为不带无实现标记的播报/攻击行为描述，攻城/编辑器/导出塔名统一为「毒雾塔/雷电塔」；攻城导出终局双王说明改为「不回复生命、不继承招式，继续沿路径进攻至核心」，连杀零值导出改中性表述，塔防指南补充 `coreHealOnClearPct`，精英狂欢导出与编辑器摘要按总波数不足 `minWaveFor3` 封顶并限定常规精英；命运之门静态描述改为条件措辞，编辑器规则说明节点在 `touch()` 中通过 `refreshModeTip()` 原地刷新，塔防摘要 `previewCapOn` 纳入节奏预告开关，旧炮塔核心修复关闭说明反映 `coreRegen` 每秒回复。
- **存储与编辑器恢复流程**：`recordDraftHistory` 冷却只参考已到期条目（`at <= now`），未来时间戳不再让连续普通保存永久绕过冷却；`pushHistory` 重复条目仅当持久化历史确实包含该版本时才可忽略写回失败，内存兜底重复条目必须真实写回；`DraftSaveOutcome` 新增 `recordUpdated` 并透传 `saveProjectDraftDetailed` 中 `touchProjectRecord` 的索引更新结果，`persistDraftWithRecovery` 提示「作品索引更新失败」；新增 `recordDraftSnapshotToHistory` 与 `rollbackHistoryMemory`，`restoreHistory` 在 `replaceConfig` 前预记录当前草稿且失败时中止恢复，历史更新失败先回滚内存兜底再重绘；`checkRecoveryDraft` 改用 `persistDraftWithRecovery(true)` 并透传历史/快照异常，`playDraft` 与 `applyDraft` 改用 `persistDraftOutcome` 消费 `historyRecorded/recordUpdated`。

修复后 `npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 316/316 通过（新增 `tests/audit-round8.test.mjs` 6 项：规则校验范围与取整、首领伤害恩赐按玩法来源判定、教练与导出动态口径、导出文案与 HUD、存储内存兜底重复条目与索引结果透传、运行期接线防回归；同步更新 `tests/audit-round6.test.mjs` 与 `tests/audit-round7.test.mjs` 的旧预告/紧凑目标/连杀/历史冷却/精英零上限断言）、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1171.80 kB / gzip 376.85 kB，standalone 引擎 1529.07 kB / gzip 444.75 kB，editor 134.70 kB，templates 69.24 kB）；静音预览复核 `?example=siege&debug=1`（全程 `ember-rift-mute-v1=1` 且 `sfxVolume/musicVolume=0`）：清空第 1 波进入休整期且未选中时 HUD 副标题显示「下一波预告 · 第 2 波 · 敌人 ×18」；点击建塔点 #1 后副标题改为完整的「建塔点 #1 · 箭塔 25 金 · 再点确认 · 数字切塔种 · Esc 取消」且预告隐藏；再次点击建成箭塔后副标题完整显示「箭塔 Lv1 · 血100% · T 索敌：最前 · U 升级 40 金 · X +17」无省略号，建塔菜单显示「毒雾塔」「雷电塔」；`gotoWave(12)` 第 145 帧生成 `ramking` 主王与 `overlord` 伙伴，首领面板紧凑目标完整显示，推进至 5.4 秒后击杀场上全部普通怪，残余数 `remaining=2` 仅为双王，不带第二首领队列残留；控制台 0 错误，预览服务已停止。

### 15.1 未解决项

无。第八轮审计 47 条 CONFIRMED 发现（含重复条目）均已修复；`tests/audit-round8.test.mjs` 6 项与既有 310 项测试共 316 项全部通过。


## 十六、第九轮对抗性静态审计缺陷修复与回归验证（2026-12-29 08:30 补充）

验证方式：针对第八轮新增与修改的代码路径运行只读对抗性审计工作流（4 个查找代理 + 2 个核验代理，共 6 个代理），共 25 条候选发现并逐项修复；核验阶段 12 条 CONFIRMED、13 条因对应修复已落地不再复现而驳回。修复覆盖三层：

- **战斗与规则接线**：双王同场非连战只在当前波次原始首领条目按出场时间排序后的首位出场时触发，按原始条目类型与出场时间精确匹配并移除第二位原始条目，配对改用实际触发的两位首领 `pairOverride`；追加首领（精英之王）早于原始双王首位出场时先进入 `bossQueue` 排队，待双王遭遇生成后再补出，避免覆盖已有主王导致精英之王精灵残留；攻城/塔防选中塔提示在索敌标签为较长的「当前生命最高」时省略塔血段，保证 Lv2 及六塔种下 330px 副标题完整保留 `T 索敌`/`U 升级`/`X 出售`；新增 `pendingBlessingQueue` 暂存同帧双杀（Q 裂空斩或暴击溅射）产生的后续连战祝福候选组，当前祝福结算后依次弹出，重置对局时清空；`applyPlayerAreaDamage` 新增 `excludeBoss` 选项，天罚落雷主目标为任意首领时排除该首领后仍对周围其他首领（含双王伙伴）结算 50% 溅射；双王狂暴攻速 `enrageHaste` 在 `updateBosses` 中每帧叠加缩减幸存者出招冷却，倒下瞬间仅在 `haste>0` 时压缩一次冷却且不再用 `0.4` 下限抬高冷却；狂暴播报按继承招式、实际回复量、是否提升攻速拼装，零效果显示「无额外强化」；连战目标标题/副标题/紧凑目标统一按 `inheritMove` 显示「狂暴继承/狂暴」；赌坊目标面板紧凑目标在双王幸存者狂暴时追加「狂暴继承/狂暴」标识。
- **文案、教练、编辑器与导出**：教练新增 `formatCoachPct` 保留最多一位小数，塔防/攻城清波核心回复 0.5% 不再显示为 1% 或 0%，旧炮塔防御 `coreRegen>0` 时 `defense-legacy-2` 改为持续回复说明，标准玩法仅在节奏 `earlyCallBonus>0` 时承诺提前开波金币，连战 `bossrush-3`/`bossrush-legacy-1` 按总回血比例是否大于 0 生成，双王 `twinboss-3` 按 `enrageHealPct`/`enrageHaste`/`inheritMove` 非零项拼装，精英狂欢零词缀上限时仍说明精英猎手回血/刷新技能/连杀冲击波与掉宝；导出精英狂欢早波封顶时标题上限改用 `runMax` 消除「至多 4 条（1–2 条）」矛盾；导出塔防模式由防御塔分支统一输出下一波预告与提前开波奖励，节奏块跳过重复项，清波核心回复按塔防与节奏叠加总量展示「10%（塔防 5% + 节奏 5%）生命」，旧防御路径保留节奏块；双王与连战导出在回血比例为 0 时不再输出「回复 0% 生命」；编辑器 `modeRuleTip` 塔防说明按 `enabledKinds` 动态列出塔种，旧防御 `coreRegen` 先判原始值再用一位小数展示；`persistDraftWithRecovery`/`applyDraft`/`playDraft` 合并历史快照、作品索引与恢复快照清理的并存失败提示，试玩写入失败时检查 `saveRecoveryDraft` 返回值再决定安全提示；`flushSave` 改为返回 `DraftSaveOutcome | null`，`saveDraft`/`persistDraftWithRecovery` 透传 `recordUpdated` 与内容变化标记 `changed`，新增 `pendingHistoryWarn`/`pendingIndexWarn` 保留自动保存失败待提示并在内容变化且保存成功后清除，`applyDraft` 与 `playDraft` 同时合并自动保存、本次保存与待提示的历史/索引失败提示，避免第二次同文保存把首次历史写入失败覆盖成成功；命运之门 `modeDescription` 的诅咒门条件纳入 `gateDraft.enabled` 与 `curseGateChance`，`modes.ts` 静态描述改为中性措辞；教练精英狂欢零上限统一限定「常规精英」；同步更新规则表 G12 的早波封顶校验与生成算法说明、UI 文案规范中塔防选中提示的塔血清空条件。
- **存储、schema 与测试**：`readDeckContent` 对未知编号敌人/首领改用中性兜底（新敌人 24 生命、空意图；新首领 110 生命、阶段 2 阈值 0.5、空意图），缺失或非法意图保留空列表交由 `validateGameConfig` 报错，不再按数组下标继承默认敌人/首领；`readBoons` 仅在编号命中默认恩赐时补齐缺省效果，未知编号使用中性名称、图字、颜色、层数与占位效果，不再按下标继承其他默认恩赐；`pushHistory` 新条目的 `at` 取 `max(Date.now(), newestAt + 1)`，保证同一毫秒多条快照可独立固定/备注，并避免未来时间戳条目占满普通容量后把新快照裁掉；`elitecarnival-category-sum` 校验纳入全部波次早于 `minWaveFor3` 时按 `min(2, effective)` 封顶的实际可达上限，与运行期/教练/编辑器/导出一致。

修复后 `npx tsc --noEmit` 0 错、`node --no-warnings --test tests/*.test.mjs` 322/322 通过（新增 `tests/audit-round9.test.mjs` 6 项：牌组敌人/首领与未知恩赐中性兜底、历史时间戳单调与未来条目容量、精英狂欢早波封顶校验、教练百分比与零值口径、导出塔防去重与双王零回血、运行期与编辑器接线防回归；同步更新 `tests/audit-round7.test.mjs` 与 `tests/audit-round8.test.mjs` 的旧断言）、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1174.71 kB / gzip 377.72 kB，standalone 引擎 1533.06 kB / gzip 445.61 kB，editor 136.84 kB，templates 69.24 kB）；静音预览复核 `?example=siege&debug=1`（全程 `ember-rift-mute-v1=1` 且 `sfxVolume/musicVolume=0`）：第 12 波第 150 帧生成 `ramking` 主王与 `overlord` 伙伴，推进至 6.2 秒后击杀场上全部普通怪，残余数 `remaining=2` 仅为双王，控制台 0 错误，预览服务已停止。

### 16.1 未解决项

无。第九轮审计 25 条候选发现均已逐项核对并修复（核验 12 条 CONFIRMED、13 条修复落地后驳回）；`tests/audit-round9.test.mjs` 6 项与既有 316 项测试共 322 项全部通过。

### 16.2 阶段收尾记录

- 2026-12-29 08:49 最终校验：`npx tsc --noEmit` 0 错误、`node --no-warnings --test tests/*.test.mjs` 322/322 通过、`node scripts/check-css.mjs` 通过、`npm run build` 成功（index 1174.71 kB / gzip 377.72 kB，standalone 引擎 1533.06 kB / gzip 445.61 kB，editor 136.84 kB，templates 69.24 kB）。
- 2026-12-29 08:52:17 功能制作阶段实测 24h00m19s（截止 2026-12-29 08:51:58，满最短 24 小时），已执行 `node scripts/task-watchdog.mjs start-phase done`，看门狗阶段推进为 `done`；未执行 git 提交或推送。

## 十七、全模板测试、防卡关与内容增强批次（2026-12-29 10:05 补充）

目标：在不改变已验证核心玩法的前提下，对全部 17 个内置示例再做一轮可玩性测试，增强关键界面信息，堵住可能导致卡关的配置与数值缺口，并补充可长期重玩的内容。全部测试与预览均关闭声音（Electron 附加 `mute-audio` 并在本地存储写入 `ember-rift-mute-v1=1`、`sfxVolume=0`、`musicVolume=0`）。

### 17.1 全部游戏测试结果

- **静音浏览器预览逐模板实测**：在 `http://localhost:33080/?example=<id>&debug=1` 中依次加载 17 个内置示例并开局，使用清波/推进计时/撤离/占点/牌组自动战斗驱动真实结算路径（未调用 `forceVictory`）。16 个可通关示例全部到达 `victory`（标准 20 波、千军割草 16 波、首领连战 4 场、核心守卫 10 波、命运之门 12 波、沙漏试炼 8 波、双王轮影 6 场、精英狂欢 10 波、诅咒试炼 10 波、攻城塔防 12 波、命运赌坊 10 波、绝境求生、悬赏猎人 3 次撤离、灵火护送、据点争夺、尖塔牌组）；无尽回廊完成首轮进入第 2 轮（`cycle=2, wave=9, state=playing`）；所有页面控制台 0 错误。
- **新增静音 Electron 离线全模板通关测试** `tests/all-modes-playthrough.test.mjs`：将 17 个内置示例逐一用 `buildStandaloneHtml` 打包为独立 HTML，在隐藏 Electron 窗口（`mute-audio`）中以真实流程完成并校验状态与存档：
  - 标准玩法示例（standard / horde / elitecarnival / cursetrial）先演练一次失败，校验连败计数为 1、下局自动启用余烬援助 Lv.1；通关后连败清零、援助生效通关累计成就「绝境余烬」、余烬印记提升到 Lv.1，回到标题后再开局读取印记 Lv.1 且不再自动启用援助。
  - 尖塔牌组首局自动战斗可能失败（A0 基础模拟 60 个种子 23 胜），测试通过连续重试验证连败计数与援助逐级提高（Lv.0→Lv.1→Lv.2→Lv.3，最高 3 级），最终在援助生效下通关第 12 层并清零连败、提升印记。
  - 其余模式一次通关并校验通关分、成就、印记持久化；无尽模式校验首轮结束进入第 2 轮。
- 既有 `tests/export-smoke.test.mjs`（10 种玩法离线导出流程、触控、手柄、图鉴、祭坛、命运之门等）继续通过；全量 `node --no-warnings --test tests/*.test.mjs` 共 332 项全部通过（`PIXI_ARPG_SKIP_ELECTRON_SMOKE=1` 时 330 通过 / 2 跳过）。

### 17.2 防止卡关

- **余烬援助**（`src/game/assist.ts` + `prefs.ts` / `boot.ts` / `game.ts` / `ui.ts`）：自动模式下按作品记录键累计连败，每败 +1 级（上限 Lv.3），胜利清零；每级提供攻击 +10%、生命 +15%、金币获取 +10%、经验获取 +10%、减伤 +4%、移速 +5%，并同步强化守护核心与灵火生命。操控设置新增「余烬援助」行（自动 / 开启 / 关闭；手动开启至少 Lv.2），状态在标题页、开局播报、HUD 种子行、暂停面板与结算页展示。
- **牌组专用援助**：牌组战斗使用独立于角色属性的战斗数值，原援助攻击/减伤不生效；改为每级 +25% 开局最大生命（Lv.3 为 175，原为 145）与 +25 起始金币，并在文案中明确标示「余烬援助 Lv.X（牌组）」。离线模拟 80 个随机种子：原 145 生命 +75 金币在 Lv.3 下仍有 2 个种子失败，调整到 175 生命后 80/80 全部自动通关。
- **牌组起始牌组体检与一键修复**：`validate.ts` 新增三类阻断错误：全部为状态/诅咒牌无可打出牌、没有任何可造成伤害的牌、伤害牌费用全部高于当前能量（即使有低费防御牌也无法击杀敌人）；`autoFixGameConfig` 自动补入攻击牌（模板牌表缺失伤害牌时从默认牌库补齐）并把能量抬高到最低伤害牌费用，修复后牌组错误归零。
- **失败结算改进建议**：按玩法生成针对性 `defeatTip`（牌组、塔防、生存、搜打撤、护送、占点、挑战、连战、无尽、命运之门、赌坊与通用），失败时与连败/援助提示共同显示，帮助玩家针对下一局调整。

### 17.3 UI 增强

- 标题页增加余烬援助与余烬印记信息行（今日词缀 / 余烬援助 / 余烬印记），紧凑文案控制在 256px 宽度内不出现单字折行。
- HUD 底部种子行追加「援助 Lv.X」「印记 Lv.X」标记并按状态高亮；暂停面板显示当前援助与印记加成；结算页显示援助摘要、印记提升提示、失败建议与新成就。
- 修复搜打撤结算页在新增失败建议/援助摘要折行后三栏明细与「新的最佳战绩」徽标相互挤压的问题：搜打撤摘要不再拼接长失败建议，三栏与新纪录徽标按摘要实际高度动态下移，空间不足时隐藏新纪录徽标。
- 操控设置面板新增余烬援助模式行；图鉴成就页扩展至 17 项并验证 5 行卡片布局完整可读。

### 17.4 内容丰富与重玩时长

- **六项新基础恩赐**（`schema.ts` `DEFAULT_BOONS` 18→24 项，均 4 层上限、带独立附加效果）：狂潮（攻击 ×1.08/层、攻速 +0.06/层）、回春（生命 +30/层、击杀回复 0.4%/层）、锐眼（暴击 +5%/层、暴伤 +12%/层）、战利品（金币 +10%/层、经验 +10%/层）、守望者（减伤 +3%/层、生命 ×1.06/层）、过载（技能伤害 ×1.12/层、冷却缩减 +4%/层）。标准模板 28 项、无尽/赌坊/牌组 30 项、命运之门 26 项、空白模板 24 项；相关模板与规则测试同步更新。
- **余烬印记轮回难度**（`src/game/marks.ts`）：按作品独立持久化 0–10 级；正式通关（非每日挑战）后 +1；每级敌人生命 +10%、伤害 +6%、移速 +2%（移速上限 +20%）、评分 ×1.25、金币获取 +5%。接入 `spawnEnemy`、`spawnBoss`、`damagePlayer`、`applyRunModifierStats`、`endRun`、`refreshTitle` 与调试接口 `getEmberMarkState` / `setEmberMark` / `clearEmberMarks`。每日挑战与预览沙盒固定 Lv.0，避免破坏每日公平性。
- **新成就与进度字段**（`achievements.ts`）：`emberMarkBest` 与 `assistClears` 纳入 `MetaProgress` 归一化与持久化；新增「绝境余烬」（援助生效时通关）、「印记淬炼」（印记 Lv.3）、「十重余烬」（印记 Lv.10），成就总数 14→17。
- 调试接口新增 `getAssistState` / `setAssistMode` / `clearAssistStreak` / `getEmberMarkState` / `setEmberMark` / `clearEmberMarks`，`getState().meta` 暴露新进度字段，供自动化测试读取。

### 17.5 校验结果与未解决项

- `npx tsc --noEmit` 0 错；`node scripts/check-css.mjs` 通过；`node --no-warnings --test tests/*.test.mjs` 332/332 通过（新增 `tests/enhancements.test.mjs` 9 项与 `tests/all-modes-playthrough.test.mjs` 1 项）；`npm run build` 成功（index 1186.97 kB / gzip 382.08 kB，standalone 引擎 1548.94 kB / gzip 450.13 kB，editor 136.84 kB，templates 69.24 kB）。
- 静音预览人工复核：标题页（Lv.0 与 Lv.1 印记文案）、操控设置余烬援助行切换与持久化、失败结算建议与援助提示、援助通关结算（新成就与印记提升）、暂停面板援助行、HUD 援助/印记标记、图鉴 17 项成就布局、搜打撤失败结算三栏布局、尖塔牌组面板与牌组专用援助数值；预览服务已停止并清理本地测试数据（仅保留静音相关偏好）。
- 未解决项：无。未执行 git 提交或推送。
