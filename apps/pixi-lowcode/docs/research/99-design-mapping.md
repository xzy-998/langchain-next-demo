# 设计定稿与实现映射：课件游戏化与多动画升级

> 文档编号：`docs/research/99-design-mapping.md`　｜　对应计划：`docs/research/00-plan.md`（第六节规定了本文必须包含的 10 项内容）
> 定位：把第 01–11 轮调研与第 12 轮（20 套模板与运行时逐项评审）的结论，收敛为可以直接开工的改造设计定稿、配置字段、动效清单、20 套模板映射与 8 步实现计划。

## 目录

1. [PPT 感诊断](#1-ppt-感诊断)
2. [设计原则](#2-设计原则)
3. [机制清单](#3-机制清单)
4. [动效与转场清单](#4-动效与转场清单)
5. [20 套模板改造映射表](#5-20-套模板改造映射表)
6. [运行时新增能力与数据结构](#6-运行时新增能力与数据结构)
7. [性能与体积预算](#7-性能与体积预算)
8. [可访问性](#8-可访问性)
9. [实现步骤清单](#9-实现步骤清单)
10. [验收标准与测试方法](#10-验收标准与测试方法)

## 调研基础与证据来源

| 轮次 | 主题 | 文献方向 | 去重来源 | 案例 | 落地建议（高优先级） |
| --- | --- | --- | --- | --- | --- |
| 00 | 全景调研（`01-landscape-survey.md`） | 12 | 394 | 99 | 168（87） |
| 01 | 游戏化机制与动机设计 | 6 | 200 | 50 | 74（37） |
| 02 | 即时反馈与游戏手感 | 6 | 182 | 51 | 74（40） |
| 03 | 场景转场与镜头语言 | 6 | 192 | 46 | 87（42） |
| 04 | 多动画编排与时间线 | 6 | 196 | 54 | 76（39） |
| 05 | 互动题型与玩法机制 | 6 | 187 | 46 | 89（52） |
| 06 | 叙事与角色引导 | 6 | 264 | 49 | 97（46） |
| 07 | 进度、奖励与结算可视化 | 6 | 215 | 52 | 94（45） |
| 08 | 课堂竞争与多人 / 团队模式 | 6 | 234 | 60 | 92（48） |
| 09 | 声音与音乐反馈设计 | 6 | 177 | 49 | 89（43） |
| 10 | 动效技术实现与性能预算 | 6 | 150 | 47 | 81（34） |
| 11 | 优秀案例拆解与去 PPT 感套路 | 6 | 164 | 50 | 85（39） |
| 12 | 现有 20 套模板与运行时逐项评审 | 7 个评审代理 | 读码评审 | 20 套模板 + 3 组运行时 | 本文第 1、5、6 节 |
| **合计** | 第 01–11 轮 | **66 个方向** | **2161** | **554** | **938 条（465 条高优先级）** |

> 说明：来源为各轮 `.raw.json` 中的去重 URL 数量；每轮原始文档见 `docs/research/topics/NN-*.md`，结构化数据见同名 `.raw.json`；第 12 轮评审结果见本文第 1、5、6 节。

### 调研速览（逐轮一句话）

- **01 游戏化机制**：课堂 40 分钟版 5 次升级、累计阈值 0/60/150/280/450/660 XP；连击 3/6/9 三档 ×1.5/×2/×3 只作用于 Score；反馈编排让每次答对在 100ms 内叠加 5–8 个微响应；课堂默认不公开个人排名（政策红线）。
- **02 即时反馈手感**：juice 的配方化——粒子三档、飘字 600–900ms、弹性缩放 180–250ms、屏震克制使用；首反馈视觉 ≤85ms / 声音 ≤70ms / 整体 ≤100ms；同批错峰 30–80ms、上限 12 项。
- **03 场景转场与镜头语言**：13 种转场按关系语义选择；fade 260 / slide 300 / zoom 380 / 章节 480ms；进入减速退出加速，退出比进入快 60–75%；可中断、可跳过。
- **04 多动画编排与时间线**：按拍编排（Beat 模型：同时/顺序/错峰）；step 30–80ms、support 组 ≤300ms、首屏 ≤800ms、退出比进入快 60–75%；优先级 Exit > Emphasis > Enter > Loop；环境动效 3–4.5s 周期；自研时间线不引 GSAP。
- **05 互动题型与玩法机制**：10 秒闭环（读题 1–2s → 操作 2–4s → ≤100ms 首反馈 → 300–600ms 收束）；3 次尝试 100/70/40/0；三级提示阶梯；内容型反馈优于仅对错；进度只增不减。
- **06 叙事与角色引导**：角色按「名册 + 状态机 + 表情矩阵」；气泡每行 14–18 字、默认手动推进/可跳过可回看、自动停留 1.0s + 0.22s×字数；前 60 秒钩子；叙事效应量小到中等（d≈0.30–0.54），必须绑定知识目标。
- **07 进度、奖励与结算**：学习路径 5–7 节点、3–4 个任务化单元；1★ 完成、2★/3★ 质量且准确率与完成度分轨；徽章只奖励质量型证据、核心 5–10 枚；结算四幕（小节 2–3s / 整课 4–8s、全屏庆祝每课一次）；XP 滚动 0.35 + 0.22·log10(gain) 封顶 1.8s；错题复习闭环。
- **08 课堂竞争**：课堂竞答把「答对」翻译成持续运转的资源系统；团队模式重写互赖结构（回合归属 + 角色卡 + 编号抽答）；倒计时按题型分级；揭晓拆成锁定—悬念—揭晓两拍；无终端课堂四种形态（轮流制 / 全员抢答锁存 / 两人分屏 / 大屏 + 私人控制器）；「单机大屏离线为必选、多设备联机为可选增强」。
- **09 声音与音乐**：零素材 Web Audio 合成（单例 AudioContext + 三总线 + 共享压缩器 + 12–24 条 cue ≤4KB 源码）；音频时钟与关键帧同源、|偏差| ≤40ms、严禁抢拍；WCAG 1.4.2 需独立音量控制；课堂 BGM 第一原则是可控与克制；连击音阶递增、错误音下行不刺耳；并发 ≤12、同 cue 40ms 节流。
- **10 动效技术与性能**：继续自研 Timeline（GSAP 许可禁止无代码动画工具且 +80KB）；滤镜=每节点每帧一次离屏渲染并打断合批，全屏模糊须预烘焙/缩放替代；导出 HTML 实测 1.24–1.57MB（运行时 825KB 占 52–66%）；现有 214 页中 48% 因循环动画持续跑 ticker，需帧采样 + 三档降级。
- **11 案例拆解**：Duolingo 的「像游戏」来自毫秒级固定因果的分层反馈（CHECK 后 27–29ms 变色、14–15ms 出声、5 通道同帧触发）；反馈金字塔把最响的反馈留给最稀有事件；课堂开场只做 ≤1 屏「今日目标卡」；课堂平台骨架是「一份题库 + 多种玩法外壳」；去 PPT 感五层机制：互动闭环、空间叙事、对象连续性、游戏结构、节奏与课堂社交。

---

---

## 1. PPT 感诊断

诊断依据分三层：① 第 12 轮 3 位运行时评审（shared / core / nodes）的 findings 与 newCapabilities（`docs/research/12-review-runtime.raw.json`）；② 第 12 轮 4 位模板评审对 20 套模板、214 页、8821 个节点的逐页 `pptFeels`（`docs/research/12-review-templates.raw.json`）；③ 对 `apps/pixi-lowcode` 源码的逐条 Grep / Read 复核（下表的行号均按当前工作树核实，路径相对 `apps/pixi-lowcode/`）。第 10 轮审计基线：214 页全部有转场，均长 544ms（460–760ms）；901 个节点开启实时模糊阴影；102/214 页（48%）因热点脉冲或 loop 粒子永不进入空闲暂停。第 11 轮去 PPT 感五层框架（互动闭环、空间叙事、对象连续性、游戏结构、节奏与课堂社交）作为分类依据。本节证据同时落盘在 docs/research/12-review-templates.raw.json 与 12-review-runtime.raw.json。

| 编号 | 表现 | 现状与证据（文件:行 / 模板名） | 对应调研结论（轮次） | 改造方向 |
| --- | --- | --- | --- | --- |
| D01 | 转场逐页换花样、无语义、时长偏长 | 20 套模板 214 页全部配置转场，实测 460–760ms（中位 540ms、P90 620ms）；`annual-review` 11 页 10 种、`pulse-3-dashboard` 11 页 9 种（520–680ms）、`component-gallery` 11 页 11 种 560–760ms、`flowpilot-quickstart` 10 页 9 种 540–560ms、`chemistry-neutralization` 10 页 9 种；`DEFAULT_TRANSITION` = fade 420ms / easeInOutCubic（`src/shared/defaults.ts:90-94`）；13 种视觉共用同一 duration/easing（`src/runtime/player.ts:1544-1664`） | 第 03 轮：转场是「页面关系」的语法，全篇 ≤2–3 种；fade 260 / slide 300 / zoom 380 / 章节 480；花哨转场只宣告「翻页发生」 | 在 `src/shared/transitionOptions.ts` 新增 `TRANSITION_SPECS`（13 种 + `chapter` 的语义默认时长 / 进出缓动 / exitRatio），建 `src/runtime/transitions.ts`（新建）承接进入 / 退出双段数学；每套模板收敛到 ≤3 种（fade / slide / zoom / chapter 按需）；逐模板重写 |
| D02 | 转场单向、无「退出更快」、无章节过场与关卡标牌 | `PageTransition` 只有 `{type,duration,easing}`（`src/shared/types.ts:876-880`）；`gotoPage` 进入 pending 分支即 `next.animator.start()`，旧页没有退出动画（`src/runtime/player.ts:1464-1484`）；`deactivateCurrent` 只跑 pageLeave 交互（`src/runtime/player.ts:1427-1434`）；无章节过场层 | 第 03 轮：进入减速、退出加速，退出比进入快 60–75%（exitRatio 0.25–0.4）；章节过场 480ms + 标题卡、可跳过；第 04 轮：退场时长为入场 ×0.6–0.75 | 新增 `PageTransition.exitRatio?: number`；TransitionDirector 拆 enter / exit 双段；`chapter` 转场 + `Page.chapter` 章节卡（转场 480ms + `holdMs` 默认 600ms = 1080ms，≥300ms 可跳过）；章节编号与名称进 `Page.chapter`（index / total / title / subtitle） |
| D03 | 转场期间锁输入、不可跳过 / 中断，画面与读屏错位 | `handleKeyDown` 在 `pending` 时直接 `return`（`src/runtime/player.ts:2240`）；`transitionLocked` 时 `world.interactiveChildren = false`（`src/runtime/player.ts:1465-1466`）；`completeTransition(false)` 不调用 `finishActivation`（`src/runtime/player.ts:1685-1706`），快速连按会跳过中间页的 pageEnter / 读屏；`updateAccessiblePageSummary` 用 `this.current?.index`（`src/runtime/player.ts:1043-1071`），画面已是新页而读屏仍是旧页 | 第 03 轮：转场必须可打断、≥300ms 后可跳过、读屏摘要即时同步；第 11 轮：任何庆祝输入阻塞 ≤1s；第 05 轮：判定后输入锁 ≤300ms | TransitionDirector 提供 `skip()` / `canSkip()` / `interrupt()`；≥300ms 后 Esc / Space / Enter 或 `S` 跳过并落终态；转场开始即更新 sr-status |
| D04 | 入场长链、首屏可操作晚 | 新入场片段默认 `afterPrev + 80ms`（`src/shared/animationPresets.ts:729-737`）；`scheduleEnterClips` 只有 previousStart / previousEnd 的链式接续（`src/shared/animation.ts:429-464`）。实例：`flowpilot-quickstart` 封面 15–27 条串行、全页 10.7s 才出齐、P3 11.9s；`component-gallery` P4 16.1s、P5 10.8s；`water-cycle` 封面 17 条 3.3s；`optics-lens` 封面约 3.2s；`annual-review` 8/11 页最后元素 1.0–1.76s；`photosynthesis` 总览错峰到约 1.74s；`poem-mountain-autumn` 封面约 2.5s | 第 04 轮：首屏预算 400–800ms、step 30–80ms、整页入场 ≤2.5s、>600ms 只给 hero / 奖励；第 06 轮：前 60 秒首次可操作；第 11 轮：≤1 屏目标卡 | `Page.beat` 按拍错峰 + 首屏 800ms 预算封顶 + 编辑器超预算告警；长链拆拍或改为点击后揭示 |
| D05 | 缺少按拍编排、焦点导演、镜头感与退场编排 | `scheduleEnterClips` 无拍 / 组 / 角色 / 阅读方向（`src/shared/animation.ts:429-464`）；`AnimationTrigger` 只有 `enter / click / hover / manual`（`src/shared/types.ts:88`），没有 `exit`；退场预设 trigger 全为 manual（`src/shared/animationPresets.ts:398-480`）；`PageAnimator.isBusy` 只判断 `!instance.done`（`src/runtime/animator.ts:193-197`），无 layer 抢占 / seek / pause / cue；全模板无镜头推拉 / 视差 / focusOn，zoom 只是整页 0.9→1 淡入（`player.ts:1569-1579`） | 第 04 轮：Beat 模型（每拍 1 个 lead + 0–2 个 support；层级 Exit > Emphasis > Enter > Loop；每页 2–3 个 lead 跨拍、同屏 1 个；退场反序）；第 03 轮：镜头感来自关系一致的推近 / 聚焦（zoom 380ms、局部焦点 ≤300ms），不做多轴旋转 | 建 `src/shared/choreography.ts`（新建）`compileBeatSchedule` / `sampleBeatTimeline` / `collectBeatCues` / `compileExitSchedule` / `resolveEnterSchedule` 等纯函数；PageAnimator 消费编译轨道；`Page.beat` 关闭时原逻辑逐字节不变；镜头只保留 zoom 语义（4.1） |
| D06 | 判题只有静态变色 + 文案，无即时反馈 | `quizView.evaluate` 写变量后 `rebuild()` 整体重建（`src/runtime/quizView.ts:232-242`）；选项反馈只有底色 + 2px 描边与 ✓ / ✗（`quizView.ts:146-170`）、底部文案与解析（`255-330`）；`fillBlankView.ts:341-359` 仅输入框边框 + 文案（294-306）；`sortableView.ts:303-476` 仅条目描边与勾叉；`matchingView.ts:376-382` 仅连线颜色；均无缩放、粒子、飘字、音效 | 第 02 轮：100ms 首反馈；答对 scale 1.0→1.12→1.0 180ms、6–8 粒子、飘字 700ms、tick 音；第 11 轮：Duolingo 27–29ms 变色、5 通道同帧；第 05 轮：解释型反馈 EF 0.49 vs 仅对错 0.05 | FeedbackDirector + juiceFx + audioEngine；四类判题节点统一发 `GameEvent`；选项动画走 fx 容器，不与 animator 的 root 写入冲突 |
| D07 | 无尝试次数、重试与三级提示阶梯 | quiz 一次判题即 `answered = true` 并锁定（`src/runtime/quizView.ts:233`、`140`、`209`），`resetState` 只能整题「再做一次」（244-253）；fillBlank / sortable / matching 无 attempt 计数；节点类型无 `hints` 字段（`src/shared/types.ts:421-433` 的 QuizChoiceNode 等） | 第 05 轮：10 秒闭环（读题 1–2s → 操作 2–4s → ≤100ms 首反馈 → 300–600ms 收束）；3 次尝试 100/70/40/0；三级提示阶梯；进度只增不减；第 07 轮：重试 ≤1s、失败不扣分 | 建 `src/shared/questionSession.ts`（新建）+ `behavior?: QuizBehavior`（attempts / hints / autoHintAfterWrong / revealAnswer / allowRetry / scored / required / timeLimitSec / scoreWeight）；四类视图接入 |
| D08 | 无得分、连击、XP、星级、结算等游戏目标 | `ProjectSettings` 只有 `defaultTransition`（`src/shared/types.ts:929-931`）；`normalizeSettings` 只读 `raw.defaultTransition`（`src/shared/validation.ts:1164-1169`）；`createProject` 内联写 settings（`src/shared/defaults.ts:811-813`）；现有「计分」全靠模板变量手拼：`photosynthesis.ts:1806` 的 `quiz_score`、`opticsLens.ts:2369` 与 `2401-2417` 的「查看结果」分支、`pythagoras.ts:881` setVar 点亮徽章 | 第 01 轮：XP 5 级 660、连击 3/6/9 ×1.5/×2/×3、首答计分、重答递减；第 07 轮：星级与结算四幕；第 11 轮：反馈金字塔（最响的留给最稀有事件） | 新增 `ProjectSettings.game?: GameSettings`（缺省 undefined，`game.enabled` 默认 false）；`src/shared/gameRules.ts`（新建）+ `src/runtime/gameState.ts`（新建）；不改现有 `variableName` 语义，游戏态用只读 `game.*` 变量暴露（§6.5.2） |
| D09 | 奖励薄：只有 confetti，无 XP / 连击 / 星级 / 徽章 / 四幕结算 | `photosynthesis.ts:2214-2220` 末页单个 confetti 40 + 点赞；`poemMountainAutumn.ts` 学习星可无限加、confetti 仅末页；`fireSafety` / `pythonBasics` / `flowpilot-quickstart` 彩带进页即 autoPlay（与是否答对无关）；播放器没有结算层，只有「演示已结束」浮层（第 07 轮摘要指出是典型「死胡同结算」） | 第 07 轮：小节结算 2–3s、整课 4–8s、全屏庆祝每课一次；XP 滚动 `0.35 + 0.22·log10(gain)` 封顶 1.8s；第 01 轮：空心奖励与过度庆祝；第 11 轮：唯一 CTA | 建 `src/runtime/results.ts`（新建）四幕结算；彩纸只在里程碑与结算；升级 / 星级 / 徽章有节制的三档强度 |
| D10 | 无引导角色与开场钩子 | 封面普遍是「标题 + 图标 + 按钮 + 自动提示卡」（`photosynthesis.ts` 371-545）；`flowpilot-quickstart.ts` 封面 3 秒看不到标题；`water-cycle.ts` 封面只有按钮与装饰、无 10 秒可做的动作；`editor-onboarding.ts` 封面 12 条入场 4.3s、无角色无情境；无 `Page.guide` 与对话气泡；现有 text 打字机由 animation progress 切片 `raw.slice` 驱动（`src/runtime/textView.ts:38-46`） | 第 06 轮：前 60 秒（0–3s 钩子、≤10s 控制权、10–20s 首个有意义动作、≤60s 首次成功）；气泡 28 字/秒（≈36ms/字）、自动停留 1.0+0.22×字数 ms、默认手动推进可跳过；第 11 轮：≤1 屏「今日目标卡」 | 建 `src/runtime/guide.ts`（新建）+ `Page.guide?: GuideConfig`；开场钩子台词走 `Page.guide.steps`（`pageEnter` / `afterMs` 触发）；开场目标卡 `game.hud.goalCard` |
| D11 | 模板 11 页同构的「标题 + 卡片 + 底部导航」 | `poemMountainAutumn.ts:212-241` `addFooter` 全页同构；`pulseDashboard.ts:187` `addHeader` / `312` `addFooterNav`，每页 pageEnter 500–700ms 后弹操作提示；`chemistryNeutralization.ts:109-230` pageKicker / pageTitle / pageNum / navButtons；`fractionIntro.ts:169-211, 256-294`；`fireSafety.ts:122-244`；`waterCycle.ts:169-200`；`englishAirport.ts:3072-3116`；`annualReview` 底部「下一节」+ 页码；`deliverySop` 每页 pageEnter 600–700ms 后弹 hintTip；`pythonBasics.ts:145-302` header / footer / navPair | 第 11 轮：去 PPT 感五层机制（互动闭环、空间叙事、对象连续性、游戏结构、节奏与课堂社交）；第 04 轮：每页 3–5 拍、1 个主焦点；第 07 轮：常驻 HUD 替代页脚导航 | 删页脚页码与上下页，改常驻 HUD + 唯一主 CTA「完成挑战 → 下一站」；每页 1 个主动作；概念卡改「先答后揭」；每页至少 1 个 10 秒闭环任务 |
| D12 | 热点 / 翻卡 / 标签页只是「点开看说明」，无完成度与记录 | `basicViews.ts:524-546` 热点只调 `showHotspotTip` + 脉冲，无「已发现」计数；`basicViews.ts:654-727` 翻牌只 440ms 翻转，无事件；`tabsView.ts:205-260` 只 190ms 淡入、无访问完成；`stepperView.ts:273-321` 只写索引；`sliderView.ts:204-284` 每次 move 都写变量、无目标区间；`timerView.ts:172-212` 到点只改边框与文案；`MatchingNode.mode='drag'` 有字段（`src/shared/types.ts:685-698`）但 `matchingView` 从未读取；`flowpilot` 2 页、`chemistry` 一半页面以「读卡片 / 点热点」为主 | 第 05 轮：交互格式按认知过程选择（热点=图上定位 / 找隐患、滑块=预测—验证、排序须配非拖拽替代）；第 06 轮：探索要有收集反馈；第 08 轮：每页 1 个 10 秒闭环 | 操作型节点统一发 `reveal` / `buttonPress` 事件（§6.5.1）与完成度；交互改进在视图 / 模板层处理，不新增游戏化配置字段；matching 实现 drag 或在编辑器禁用 |
| D13 | 首答 / 重答与「自报得分」假闭环 | `fireSafety.ts:4561-4568` 的 toggle「标记四关完成」→ submit 只看 `fire_challenge_done`；`pythonBasics.ts:4508-4522` 的 addBtn 手动 +1 分、submit 只看 `py_score >= 3`；`fireSafety.ts` 隐患热点每次点击追加 +1、连点 5 次即 5/5；`flowpilotQuickstart.ts:4788-4806` 点开始 → 点完成即写已完成 + 徽章；`flowpilot.ts:2474` 进页 420ms 无条件 pop 徽章；`editorOnboarding.ts` 通关只校验 `onb_check_order` | 第 01 轮：首答计分、重答递减，防止「再做一次」刷分；奖励必须来自真实证据；第 07 轮：徽章只奖励质量型证据；第 11 轮：没有真实挑战就是空心奖励 | 计分、XP、徽章只能由 GameSession 从真实作答 / 完成事件推导；同一题只计分一次（`QuestionRecord.completed` 去重）；模板删除自报按钮与演示按钮 |
| D14 | 无音效合成：只有 HTMLAudio 素材与少数手动按钮音 | `src/runtime/player.ts:149-157, 271-282` 只有 `audioEl`（旁白）与 `effectAudioEl`（单轨交互音效）；`playTrack` 只是 `pause + src + load + play`（1076-1100）；`toggleMute` 只设置两个 HTMLAudio 的 muted、按钮无 aria-pressed（602-610）；`playAudio` 动作只接受素材 assetId（1945-1950）；模板答对音依赖内嵌 WAV；`flowpilotQuickstart.ts:4280` 声音开关是假开关（只 toggle 变量） | 第 09 轮：零素材 Web Audio 合成、12–24 条 cue、MAX_VOICES 12、同 cue 40ms 节流、首次用户手势解锁、WCAG 1.4.2；第 11 轮：音画同帧（变色 27–29ms、出声 14–15ms） | 建 `src/shared/sfxPresets.ts` + `src/runtime/audioEngine.ts`（均新建）；sfx / voice 总线 + master + 压缩器；静音 / 音量偏好持久化；mute 按钮加 aria-pressed 与动态 label |
| D15 | 无课堂玩法与学习路径 | 模板只有「点赞」「投票」等演示（`photosynthesis.ts:2214` 点赞计数；`poemMountainAutumn.ts:1283-1497` 投票只显示写死点评）；无分组 / 团队 / 匿名代号；进度只有页级 `.plc-progress` 细条（`src/runtime/styles.ts:30-46`）；无 5–7 节点学习路径、无里程碑、无路径节点绑定 | 第 08 轮：课堂默认不公开排名；小组榜、前 3 名、匿名代号；倒计时按题型分级；揭晓两拍；第 01 轮：进度条预填 15–20%、永不倒退、带终点名 | 新增 `game.classroom`（leaderboard / teamMode / teams / anonymousCode / accuracyFirst / timerByType / hostControls / projectionMode）与 `game.learningPath.nodes`（5–7 节点）+ `src/runtime/hud.ts`（新建）；默认 `leaderboard: 'off'` |
| D16 | 无错题回顾与掌握度维度 | `quizView.ts:287-305` 判错只有解析；没有作答账本、没有「需巩固」维度、没有错题复习入口；`opticsLens.ts:2401-2417` 查看结果只给「待巩固」文案；无跨页「错题再练」闭环 | 第 07 轮：掌握度三档（≥85% 已掌握、60–84% 熟练、<60% 需巩固；可升可降、不带负分音效）；错题复习闭环；第 05 轮：允许修正 + 错题间隔再现 | GameSession 用 `QuestionRecord` 记录每题账本（attempts / bestAttempt / firstTryCorrect / hintsUsed / completed / revealed / score / xp）；结算第 1 幕 `report` 的错题回顾列表（`showWrongList`）+ 跳转对应页；掌握度只升不扣分 |
| D17 | 无 reduced-motion 分级与性能降级 | `src/runtime/accessibility.ts:9-55` 只有二值 `prefers-reduced-motion`；`player.ts:1453` 转场直接跳过、`1345` 入场 `finishEntrancesImmediately`；`styles.ts:534-542` 全局禁 CSS 过渡；`effectView.ts:264-273` reduced 停清粒子；无 motionLevel 分级、无用户覆盖与持久化、无震屏 / 闪光独立开关；`player.ts:250-262` 无 maxFPS；`effectView.ts:207-262` 单个 Graphics 每帧 clear 重绘最多 400 粒、无对象池；第 10 轮审计 102/214 页（48%）永不空闲 | 第 10 轮：60fps = 16.7ms；三档降级；治理 ticker 永不空闲；粒子 / 滤镜预算；第 02 轮：reduced-motion 下震屏 0、顿帧 0、粒子 0、转场 ≤200ms；第 04 轮：循环 ≤2–3 个、周期 2–5s | 建 `src/runtime/perf.ts`（新建）PerformanceGovernor；`game.motion.level`（auto / full / calm / off）；每页循环 ≤3；活跃粒子 ≤200；反馈活跃时 `wakeTicker` 并计入 `isRenderIdle` |
| D18 | 键盘 / 读屏 / 对比度 / 触控目标缺口 | `player.ts:2188-2327` 快捷键只覆盖翻页 / 全屏 / 备注等，画布内选项、拖拽、填空没有 Tab 焦点与键盘作答（`quizView` 只绑 pointertap，140-222）；仅 `quizView.ts:357-374` 与 `tabsView.ts:230-242` 覆盖 accessibleText；fillBlank / sortable / matching 无 accessibleText；对错 / 连击 / 结算不进 aria-live；`toggleMute` 无 aria-pressed（602-610）；热点默认 56×56、模板多为 48×48 设计像素 | 第 02 轮：不靠颜色 / 声音单独传意（✓✗ + 文案 + 音高）；闪光 ≤3 次/秒；第 05 轮：WCAG 2.5.8 ≥24 CSS px、重要控件 44px、排序须有非拖拽替代；第 09 轮：WCAG 1.4.2；第 06 轮：气泡读屏 | 键盘作答（Tab / 数字键 / Enter / Esc）+ focus-visible 焦点环；aria-live=polite + role=status 播报；HUD / 结算 / 引导走 DOM 覆盖层；触控目标 ≥44 CSS px |
| D19 | 编辑器缺游戏化配置入口 | `src/components/editor/InspectorPanel.vue:76-87` 页面模式只有「页面属性 / 页面交互」；`178-197` 节点模式只有「属性 / 动画 / 交互」；`src/stores/editor.ts:84` InspectorTab 只有 `'props' / 'animation' / 'interaction'`；`PagePropsEditor.vue:96-251` 只有页面信息 / 背景 / 切换过渡 / 备注 / 自动翻页 / 旁白；`ProjectSettingsDialog.vue:112-200` 只有项目信息 / 画布 / 默认过渡 / 变量；QuizFields / FillBlankFields / SortableFields / MatchingFields 无尝试、提示、计分字段 | 第 12 轮 shared 评审：项目级「游戏化设置」+ 页面级「关卡与引导」+ 节点级「作答与反馈」三层落点；第 01 / 06 / 07 轮：参数可调、可关闭 | ProjectSettingsDialog 新增「游戏化设置」分区（或独立 GameSettingsDialog）；PagePropsEditor 新增「节奏与引导」分区（beat / guide / 路径节点）；四类题型字段面板加「作答与反馈」折叠区；`normalize*` 同步 |
| D20 | 数据模型无扩展点，白名单校验会静默丢字段 | `ProjectSettings` 单字段（`src/shared/types.ts:929-931`）；`normalizeSettings` 只构造 `defaultTransition`（`src/shared/validation.ts:1164-1169`）；`normalizeTransition` 仅 type / duration / easing（1084-1091）；`defaults.ts:811-813` 内联 settings；`tests/validation.test.ts:107-110` 用 deepEqual 断言默认 settings 只有 defaultTransition；`tests/exportHtml.test.ts:253-263` 精确断言 toBootOptions 恰好 6 键；`exportHtml.test.ts:397-405` 断言导出 HTML 无外链、无 `url(`；`nodeOps.ts:117-201` cloneNodeDeep、`search.ts:170-333`、`variableRefs.ts:137-166` 都需同步 | 第 12 轮 shared / core 评审：任何新字段必须穿过「类型 → 默认值 → 校验 → 克隆 → 搜索 → 面板 → 导出」链路 | 新增 `normalizeGameSettings` / `normalizeQuizBehavior` / `normalizePageBeat` / `normalizeGuideConfig` / `normalizeChapterCard` / `normalizeGameHooks` 与 `DEFAULT_QUIZ_BEHAVIOR`；`normalizeSettings` 只在原始数据显式带 `game` 时写出 `game`；保证 `normalizeProject(normalizeProject(x))` 幂等；旧项目缺省 `game` 保持 `undefined`；同步更新敏感断言 |
| D21 | 计时器 / 倒计时是摆设 | `timerView.ts:172-212` 到点只改边框和文案，不写变量、不发事件、无最后 N 秒提示；`pythonBasics.ts:2356` 的 60 秒计时 `autoStart:false` 且未绑定变量；`opticsLens` 180 秒仅展示；`fireSafety` / `fractionIntro` 也以「计时器陈列」为主 | 第 08 轮：倒计时按题型分级（概念 30s、计算 60–90s、高阶不限时）；无终端课堂不做自动失败倒计时；第 05 轮：10 秒闭环不强制限时 | 计时器接入 `timerTick` / `timerEnd` 事件与 cue（§6.5.1），限时由 `QuizBehavior.timeLimitSec`（0 = 不限时）与 `classroom.timerByType` 控制；倒计时只作可选挑战、不锁内容；超时只揭示答案（`revealed{reason:'timeout'}`）不判失败 |
| D22 | 静态内容节点不参与反馈，注意力无焦点 | `textView.ts:31-98` 只在动画 progress / 变量刷新时更新；`tableView.ts:35-162` 全静态；`codeBlockView.ts:1-4` 注释写明「不绑定交互，静态创建一次即可」；`chartView.ts` 只 progress 展开；答题对错不改变页面其余元素的注意力分配 | 第 04 轮：focusOn 焦点导演、每拍 1 个 lead、其余降权；第 02 轮：单事件单通道主导、不全局闪 | FeedbackDirector 以 `feedback.flash` 做节点级高亮 80–120ms（不做全屏白闪）；页面级 focus / dim 不作为本轮配置字段；同帧最多 1 个主事件进入视觉通道 |
| D23 | 页面重建导致跨页状态无法累计，刷新即丢 | `player.ts:1437-1499` 返回上一页一律重建、`1486-1493` 旧页 `scene.destroy()`；变量只是内存 Map（`player.ts:143`），仅 `restart` 时空重置（1728 起）；模板靠动态文本插值显示 `{{quiz_score ...}}`（`photosynthesis.ts:1832`），无跨页账本、无持久化、无恢复 | 第 07 轮：进度只增不减、刷新 / 重开从 localStorage 恢复；第 01 轮：进度永不倒退 | GameSession 独立保存整课账本（按 `QuestionRecord.nodeId` 去重）与快照；`restart` 清空，`resetPage` 只清当前页题目记录、不清 XP / 总分（§6.4.1）；整课账本持久化不在 §6 本轮范围，仅音频 / 动效偏好写 localStorage（§6.4.4） |
| D24 | 导出体积与素材依赖风险 | 第 10 轮实测：20 套模板导出 HTML 1.24–1.57MB（pythagoras 1,243KB → component-gallery 1,574KB，中位 1,335KB），距 2MB 告警线仅 0.46–0.79MB；答对音依赖内嵌 WAV 素材；`src/shared/exportHtml.ts` 序列化整个 project；`tests/exportHtml.test.ts:397-405` 禁止外链与 `url(` | 第 10 轮：运行时已压到 825KB / gzip 236KB，增量必须受控、不引 GSAP 等第三方库；第 09 轮：合成音效 0 字节素材 | 合成音效零素材；运行时增量目标 ≤40KB minified / ≤12KB gzip；新增 CSS / 图标只走内联 SVG 与纯 CSS，不出现 `url(`；不新增依赖 |

**诊断小结**

当前「PPT 感」不是单个动效缺失，而是四个层面同时缺位：**结构层**（每页独立、页脚导航、没有关卡与学习路径）、**节奏层**（入场长链 1–16s、转场 460–760ms 且逐页换花样、无章节过场、无退出更快、无按拍编排与焦点）、**反馈层**（判题只有静态变色和文案，没有 100ms 级多通道反馈、没有尝试 / 提示阶梯、没有音效）、**目标层**（没有 XP、连击、星级、徽章、结算，奖励只有进页即播的 confetti，还有大量「自报得分」「点一下即通关」的假闭环）。模板评审的共性 `pptFeels` 在 20 套中高度一致：11 页同构的「眉标 + 标题 + 卡片 + 底部导航」、封面无钩子、热点 / 翻卡点开即读说明、首屏可操作晚、转场像 PPT 切换特效库。运行时侧则有三条硬约束：`isRenderIdle` 连续 2 帧静止即停 ticker（`player.ts:2081-2147`），新反馈必须登记 `isBusy` 并 `wakeTicker`；`quizView.evaluate` 会 `rebuild()` 清空子树（`quizView.ts:232-253`），反馈动效必须放在播放器级 fx 层；`validation` 与导出选项是白名单（`validation.ts:1164-1169`、`exportHtml.ts` 的 `toBootOptions`），新字段必须走完整链路。

因此改造不追求「更多特效」，而是：以 `ProjectSettings.game`（默认关闭）为总开关，用统一 GameSession + FeedbackDirector + 9 个运行时模块（gameState / feedback / juiceFx / audioEngine / transitions / hud / results / guide / perf）把「10 秒闭环 → 即时反馈 → 连击 / XP → 星级 / 徽章 → 结算」串起来；转场按语义收敛到 2–3 种并补齐章节过场与退出段；入场按拍错峰、首屏 ≤800ms；所有动效受 `reduced-motion` 与三档性能降级约束。逐套模板的改造映射见第 5 节。

---

## 2. 设计原则

10 条原则贯穿第 3、4 节和全部实现步骤；每条附「可验证口径」，供第 10 节验收直接引用。凡本文使用「必须 / 应当 / 禁止」时：**必须** = 违反即视为缺陷、需阻塞合入；**应当** = 默认做法，偏离需写明理由；**禁止** = 任何情况下不得出现。

### 2.1 少而准：反馈配额制，不是更花哨

- **一句话定义**：每页、每屏、每次事件都有反馈配额与强度上限，用稀缺性换取意义；宁可少做一个动效，也不做不服务学习目标的动效。
- **调研依据**：第 01 轮（「每次答对都全屏庆祝」会形成空心奖励、对强信号脱敏；反馈金字塔：最响的反馈留给最稀有事件）；第 02 轮（Kao 2020，N=3,018：juice 呈倒 U 型，无 juice 与极端 juice 都显著拉低表现；常规反馈一律 <500ms；每屏同时动画元素 ≤20）；第 04 轮（每拍 1 个 lead、每页 2–3 个 lead 跨拍、同屏活动元素 ≤1/3）；第 11 轮（全屏庆祝只在里程碑 / 整课结算，每课一次）。
- **落地约束**：
  - 必须：常规单题反馈配方时长 ≤600ms（`correct` / `wrong` 飘字 600ms、弹性 180–250ms），里程碑 / 升级 / 徽章 ≤900ms；全屏级庆祝每课最多 1 次（结算 `fullscreenCelebration`，首次打开结算时播放）；每页循环动画 ≤3 个；每一拍 hero 角色 ≤1 个（§6.3.3）。
  - 应当：粒子按轻 6–8 / 中 10–20 / 重 30–40 三档取用（默认 8 / 16 / 32）；飘字同屏 ≤12 条（`floatText.maxActive = 12`）、同一 `nodeId + event` 100ms 内合并（`feedback.throttleMs`）；streak 到 9 连封顶后不再跳数字，只转边框 / 背景呼吸。
  - 禁止：每个答对都放彩纸 / 全屏闪白；同时叠加震屏 + 顿帧 + 闪白 + 缩放四个强通道；「为了热闹」给装饰元素加循环动画（每页装饰类循环 ≤1 个且仅 opacity / 小幅位移）。

### 2.2 反馈即时：100ms 内必见首反馈

- **一句话定义**：从用户提交（pointerup / Enter）到首个可感知反馈（更新后的颜色 / 描边 / 音头 / 飘字）≤100ms；视觉 ≤85ms、声音 ≤70ms；迟到的反馈视为没有反馈。
- **调研依据**：第 11 轮 Duolingo 实测（CHECK→变色 27–29ms、出声 14–15ms、DOM 12ms，5 通道同帧；CONTINUE→下一题 34ms）；第 02 轮（Nielsen 0.1s 阈值；首反馈按 0 / 20 / 50 / 100ms 多通道错峰叠加、约 600ms 收束）；第 05 轮（判定同步 ≤50ms，结果首帧 ≤100ms，判定后输入锁 300ms）；第 09 轮（音画同步目标 |偏差| ≤40ms，音频不抢拍，Web Audio 同帧调度）。
- **落地约束**：
  - 必须：选项 / 输入框的「对错颜色 + 形状 + 文案」在判定当帧同步切换（不等缩放或飘字播完）；Web Audio 在首次手势内 `resume()` 并预建节点，声音调度与判定同帧（偏差 ≤40ms）；判定后 300ms 内忽略同一节点的重复提交，防止双击连判。
  - 应当：弹性缩放 180–250ms 从 100ms 内起跳（即用 `T0 ≤ 1 帧`）；飘字在 0–50ms 出现；粒子在 0–50ms 首帧出现。
  - 禁止：用 400ms 以上的过渡 / 横幅「入场完成」才算响应；把 `setTimeout` 当首反馈；在 `editorMode` 或元素已销毁后继续调度反馈（`editorMode` 下 hooks 为空、安全无操作）。

### 2.3 节奏起伏：按拍编排 + 稀缺高潮

- **一句话定义**：一页 = 2–3 拍（主焦点 → 支撑 → 细节），首屏 ≤800ms、单段 100–450ms、错峰 30–80ms；「安静 → 小高潮 → 收束」交替，高潮来自里程碑与结算而非每答。
- **调研依据**：第 04 轮（step 30–80ms，大组 20–40ms；support 组窗口 ≤300ms；首屏预算 400–800ms；拍间 hold 100–200ms；退场 0.6–0.75×、ease-in；loop 2–5s 小幅）；第 03 轮（普通页转场上限 600ms；进入减速 / 退出加速）；第 01 轮（每 30–60 秒至少 1 次小反馈、每 5–8 分钟 1 个里程碑或小结算、整课 4–6 个里程碑与 1 次大结算）；第 07 轮（结算四幕、每课一次全屏庆祝）。
- **落地约束**：
  - 必须：`Page.beat.enabled = true` 时首屏总时长 ≤ `firstScreenBudgetMs`（默认 800ms，[300,2000]）；超限时按 §6.3.3 压缩步长 `step = clamp(floor((预算 − 最大单段时长) ÷ max(1, n − 1)), 15, staggerMs)`，仍超限时压缩单段时长（不低于 `segmentMinMs` 100ms）并标记 `budget-capped`；同拍错峰条目数上限 `maxStaggerItems`（默认 6，[2,12]），超出者共享最后一个起点；退场按同拍逆序、时长 × `exitAcceleration`（默认 0.65）、错峰步长 ×0.6。
  - 应当：教学页用 3 拍，产品 / 汇报页 2 拍；每页留 1 个点击 gate 或答案揭示作为「第二拍」；关键结论后 hold 1–3s 再进入下一步（用下一拍的 `delay` 锚点表达）。
  - 禁止：全页 `afterPrev` 串行长链（>12 项或 >2.5s）；用连续同强度大字 / 大图轰炸；把章节过场做成每页都播。

### 2.4 可控可跳过：不强制等待，不锁死用户

- **一句话定义**：任何超过 300ms 的演出都要可打断 / 可跳过 / 可静音 / 可关闭；用户始终掌握节奏，且系统记住其偏好。
- **调研依据**：第 03 轮（转场可打断、≥300ms 后可跳过；读屏与画面同步；三档动效模式）；第 07 轮（结算可跳过、终值停稳 ≥1.5s 后才允许导航；自动继续 3–5s）；第 09 轮（WCAG 1.4.2：自动播放 >3s 的音频必须有暂停 / 停止或独立音量控制；BGM 默认关）；第 06 轮（对话默认手动推进，首按补全整句、再按下一句；可跳过可回看）；第 11 轮（输入阻塞 ≤1s）。
- **落地约束**：
  - 必须：转场 ≥300ms 后可跳过（Esc / Space / Enter 或 `S` 键，跳过即落终态并恢复输入；新的 `gotoPage` 调用 `interrupt()` 结束当前转场）；结算打开后 ≥300ms 起可跳过（Esc / Space / Enter / 点击遮罩 → `skip()` 到 CTA，再次 Enter 触发 CTA），跳过直接呈现终值 + 全部星级 / 徽章 + CTA；静音按钮在 `hasAudio || (game?.enabled && game.sound.enabled)` 时始终渲染，状态写 `aria-pressed` 并持久化到 `pixi-lowcode:audio:v1:<projectId>`；引导气泡可跳过、可回看。
  - 应当：跳过键在演出期间常驻可见（不是藏进菜单）；`?motion=off` / `?motion=calm` 与 `localStorage` 偏好（键 `pixi-lowcode:motion:v1:<projectId>`）优先级高于模板默认；自动推进默认关闭（`GuideStep.autoAdvanceMs = 0`）。
  - 禁止：超过 1s 的不可跳过阻塞（如把转场 / 结算做成模态且无退出）；用 `wait` 动作强行拖 2–3s 再给反馈；把跳过做成隐藏快捷键或只支持鼠标。

### 2.5 可访问性降级：默认尊重系统，不靠单一通道传意

- **一句话定义**：`prefers-reduced-motion` 与应用内动效档位（`full` / `calm` / `off`，`auto` 跟随系统）共同决定动效强度；键盘可完成全部作答；读屏能获得与视觉对等的信息；对错不靠颜色或声音单独表达。
- **调研依据**：第 02 轮（reduced-motion：震屏 0、顿帧 0、粒子 0、转场 ≤200ms，保留颜色 / 文字 / 读屏；频闪 ≤3 次/秒；对错必须 ✓✗ 形状 + 文案 + 音高 + 亮度多通道）；第 03 轮（三档动效模式；Canvas 不走 CSS，必须 JS `matchMedia` + change 监听）；第 05 轮（WCAG 2.5.8 ≥24 CSS px、重要控件 44px；drag 必须配非拖拽替代）；第 09 轮（WCAG 1.4.2）；第 06 轮（气泡 14–18 字/行、对比度 ≥4.5:1、台词进读屏）；第 10 轮（低端三档降级）。
- **落地约束**：
  - 必须：`calm`（含 `auto` + 系统 `prefers-reduced-motion: reduce`）下所有转场映射为 150ms fade，章节卡显示静态卡并停留 `holdMs`（可按任意键 / 点击立即跳过，无动画）；`off` 下 0ms 直接切页、章节卡不显示、入场直达终态、粒子 0、震屏 0、弹性 0、循环停、XP 滚动直接显示终值、打字机即时全显；新增的每种动效在 4.7 节都有降级映射；键盘可用 Tab / 方向键 / 数字键 1–9 / Enter / Esc 完成选择、填空、排序（提供「上移 / 下移」按钮或点选放置）；`aria-live="polite"` + `role="status"` 播报对错、连击、结算摘要；正文对比度 ≥4.5:1、大字 ≥3:1、非文本（描边 / 焦点环）≥3:1；触控目标 ≥44 CSS px。
  - 应当：`focus-visible` 使用 2px 实线 accent + 2px offset 的焦点环；动效档位持久化到 `localStorage`（键 `pixi-lowcode:motion:v1:<projectId>`，不可用时内存降级）；导出 HTML 继承同一档位。
  - 禁止：只靠红 / 绿区分对错；用动画作为唯一的信息载体（答案、进度、状态必须有文字或静态符号）；把 `prefers-reduced-motion` 当静音开关使用（不存在 `prefers-reduced-sound`，静音必须由用户显式控制）。

### 2.6 学习指标与表现分轨：准确率优先，默认不公开排名

- **一句话定义**：学习指标（首次正确率、完成度、掌握度、提示使用）与表现分（Score / 连击倍率）分轨记录、分轨展示；星级只由首次作答与完成度决定，表现分只是激励外壳；课堂默认不公开个人排名。
- **调研依据**：第 01 轮（XP 只驱动成长，连击只给小额 XP 奖励且 ≤总 XP 20%；Score 仅挑战 / 抢答模式；Mastery 只看准确率 / 完成度；课堂默认不公开排名；教育部与地方文件不得用教育 App 公布成绩排名、不得与评优挂钩；班级优化大师 2023 年 6 月取消全部排名）；第 05 轮（目标正确率 75–85%，最优错误率 15.87%；低先验知识者需脚手架）；第 07 轮（准确率与完成度分轨，学习指标只看首次作答；掌握度三档不带负分）；第 08 轮（排行榜只显示前 3、不显示倒数、不显示个人负分；匿名代号；准确率优先、速度仅同分判定）。
- **落地约束**：
  - 必须：`首次正确率 = firstTryCorrect ÷ requiredTotal`（首答即对的必答节点数 ÷ 必答节点数）；完成度 = `requiredCompleted ÷ requiredTotal`；星级判定只用 `firstTryCorrect`、`requiredCompleted` 与 `hintsUsed`（`starRating` 的 `StarInput`，§6.3.1），不得把 Score 倍率、用时、连击计入 3★；`leaderboard` 默认 `'off'`，可选 `'top3'` / `'top5'` / `'selfOnly'`，永不显示倒数与个人负分；答错只清连击、不扣 XP、不清进度、不锁内容（R1：`scoring.hintPenalty = 0`，用提示不扣分，只影响 3★ 的 `threeStarNoHint`）；设置页 / 导出说明中提示「课堂使用请遵守当地教育主管部门关于成绩排名的规定」。
  - 应当：`hud.showScore` 默认 false（课堂默认不常驻显示表现分）；`results.showScore` 保持 true（结算页只向本人显示得分，不是公开排名，R3）；掌握度可升可降，但「需巩固」不带负分音效与降级动画；小组模式下以小组为计分单位（`teamMode` + `teams` 2–6 组）。
  - 禁止：把公开个人排行榜、扣分、扣命作为默认；把速度奖混入 XP 或 3★；用「再做一次」反复刷 XP / Score（同一题只计一次）。

### 2.7 渐进增强与零改动兼容：`game.enabled` 默认关闭

- **一句话定义**：游戏化是可选增强层；老项目、旧模板、旧导出 HTML、未打开的 `game` 配置一律零改动兼容；所有新字段可选、缺省即不启用或走旧逻辑。
- **调研依据**：第 12 轮 shared / core 评审（`ProjectSettings` 只有一个字段、`normalizeSettings` 白名单、`validation.test.ts:108-110` 的 deepEqual 断言、`exportHtml.test.ts:253-263` 的 6 键精确断言、`animation.test.ts:590-700` 的 scheduleEnterClips 深度覆盖）；第 04 轮（`beat` 关闭时原逻辑逐字节不变）；第 10 轮（不引入新依赖、保持 `webglOnlyRuntimePlugin`）。
- **落地约束**：
  - 必须：`ProjectSettings.game?: GameSettings` 可缺省，`game.enabled` 默认 false；`normalizeSettings` 对缺省 `game` 保持 `undefined`（不补默认对象），保证现有 deepEqual 断言不变；`Page.beat` 缺省 / `enabled:false` 时 `scheduleEnterClips` 走原逻辑；`PageTransition.exitRatio` 缺省时按 `TRANSITION_SPECS[type].exitRatio` 取值且不写入规范化结果、不改变既有项目的时间线；`Page.chapter` / `Page.guide` / `Page.gameHooks` 缺省不写出；新增字段必须同步 defaults / validation / cloneNodeDeep / search / 面板 / 导出 / 模板，漏一处即视为缺陷；新增代码 100% 进 `src/shared`（纯逻辑可 node:test）与 `src/runtime`，不新增依赖、不引外部 URL、导出 CSS 不得出现 `url(`；不新增 `Action` / `InteractionEvent` / `AnimationTrigger` / 动画预设（§6.1）。
  - 应当：每个新字段先有默认值 + 校验，再有 UI；`normalizeProject(normalizeProject(x))` 必须 deepEqual（幂等）；内置 20 套模板在改造中显式开启 `game.enabled` 并逐套配置（第 5 节映射）。
  - 禁止：修改现有 `variableName` 的取值语义（quiz 写 `correct / wrong`，fillBlank / sortable / matching 写 `1 / 0` —— 已有模板依赖，`opticsLens.ts:2369`、`photosynthesis.ts:1806`、`pythagoras.ts:881`）；扩 Action / InteractionEvent 联合类型而不更新白名单与模板测试；给旧项目自动写入 game 配置。

### 2.8 性能与体积预算意识：每帧 16.7ms，每个字节有账

- **一句话定义**：60fps（16.7ms / 帧）是交互帧的硬线；低端机按 tier 0–3 自动降级；导出 HTML 单模板 ≤2.0MB，本次运行时增量 ≤40KB minified / ≤12KB gzip；预算是设计输入，不是事后优化。
- **调研依据**：第 10 轮（60fps = 16.7ms；30fps 可接受于环境动效；60 帧滑动窗口采样、连续 2s avg >14ms 或 P95 >16ms 降档、连续 5s avg <11ms 回升；降级顺序 分辨率 → 粒子 → 滤镜；导出实测 1.24–1.57MB、运行时 825KB / gzip 236KB；200 粒子 / 12 飘字 / 3 循环；不引 GSAP）；第 02 轮（对象池、ParticleContainer、同屏并发生命周期）；第 12 轮（`isRenderIdle` 2 帧停 ticker、`pixiPools.ts` 清理、滤镜的离屏成本）。
- **落地约束**：
  - 必须：活跃粒子 ≤200、飘字 ≤12（tier 2 时飘字 ×0.75）、每页循环 ≤3、同屏弹性 / 闪色补间 ≤8、音频复音 ≤12（投影 8）；降级顺序固定为 tier 1 分辨率 ×0.85 → tier 2 分辨率 ×0.7 + 粒子 ×0.6 + 飘字 ×0.75 → tier 3 粒子 ×0.35 + 关动态滤镜 + `maxFPS` 30（§6.4.9 / §7.5）；粒子 / 飘字 / 提示气泡走对象池（容量与计数暴露给 `window.__plcPerf`）；静止 2 帧停 ticker 的现有机制保留，但反馈 / 粒子 / 飘字 / 震屏 / 引导打字 / 转场期间 `isBusy` 为真并 `wakeTicker`；导出单模板 ≤2.0MB（黄区 1.0–2.0MB 告警，红区 >2MB 阻断）。
  - 应当：静态阴影 / 光晕优先预烘焙，不给每个节点挂实时 BlurFilter；低端档 `ticker.maxFPS = 30`（tier 3）；`visibilitychange` 隐藏时暂停 ticker、自动翻页、旁白计时与 `perf` 采样；`?debug=perf` 面板与 `window.__plcPerf` 供 e2e 断言。
  - 禁止：新增运行时依赖（GSAP / pixi-ease / Rive 等）；全屏模糊；在 `tick` 里创建对象 / 分配数组（用池与预分配）；无上限粒子或 `loop:true` 粒子常驻导致 ticker 永不休眠。

### 2.9 内容为王：动画服务知识目标，避免 seductive details

- **一句话定义**：每个动效必须能回答「它帮助学习者记住 / 理解 / 诊断了什么」；知识准确性与认知负荷优先于观感，装饰性动效让位于反馈类动效。
- **调研依据**：第 05 轮（诱人细节必须剔除：移除 seductive details 效应 g=1.00；解释型反馈 EF 0.49 vs 仅对错 KR 0.05；交互粒度到步骤级即触顶 step-based 0.76 vs answer-based 0.31）；第 06 轮（叙事与对话语气效应量 d≈0.30–0.54，须绑定知识目标；头像本身几乎不提升学习 d=0.20）；第 11 轮（「一份题库 + 多种玩法外壳」：玩法换壳不换知识内核）；第 07 轮（奖励与结算服务于掌握度和错题回看，不迎合排行榜）。
- **落地约束**：
  - 必须：模板改造只包装玩法外壳（关卡、角色、徽章、转场），不删改知识点、公式、解析与答案；每页至少 1 个可判分 / 可完成的 10 秒闭环任务（或明确标注为「阅读页」并给一个轻互动）；反馈文案给「为什么 + 下一步」（正确答案 + 一句原因），不是只有「答错了」；「今日目标卡」≤1 屏（`goalCard.points` ≤3 条）。
  - 应当：动画预算向「判定反馈、错题回顾、提示阶梯、结算」倾斜；角色对白每句 ≤54 字（每行 14–18 字、最多 3 行）、每屏 ≤2 句、每屏 ≤1 个问句，用「你 / 我」对话式；装饰性环境动效 ≤1 个 / 页。
  - 禁止：为炫技添加与知识点无关的转场 / 粒子 / 弹跳；把动画做成唯一信息通道（关键概念必须有静态文字 / 图示）；用花哨转场掩盖「没有互动」的页面；用「点击即通关」「自报得分」替代真实作答。

### 2.10 证据驱动奖励：奖励必须来自真实作答

- **一句话定义**：XP、星级、徽章、结算数据只能由真实的作答 / 完成事件（题目进入终态、探索项真正被点击、任务真正完成）推导；同一题 / 同一收集项只计一次。
- **调研依据**：第 01 轮（首答计分、重答递减，防止「再做一次」刷分；外在奖励须与表现 / 信息性反馈挂钩）；第 07 轮（徽章只奖励质量型证据：准确率、无提示、连击峰值、探索完成，不奖励「参与」；徽章获得率目标 5–30%）；第 11 轮（空心奖励与无意义徽章会反噬动机）；第 08 轮（准确率优先）。
- **落地约束**：
  - 必须：GameSession 以 `QuestionRecord.completed` 防重复计分（同一 `nodeId` 二次提交返回 `ignored`；`scored = false` 的节点只反馈不计分不计进度）；徽章采用 §6.2.1 的结构化 `BadgeCriterion` 联合（`completeAll` / `firstTryAccuracy` / `firstTryStreak` / `comboPeak` / `noHintPerfect` / `retryRecovery` / `scoreAtLeast` / `hintFreeChapter` / `levelAtLeast`），由 `evaluateBadges(stats, badges, alreadyEarned)` 只读 `BadgeStats` 求值；只读变量以 §6.5.2 为准（`game.accuracy`、`game.peakCombo`、`game.hintsUsed`、`game.xp`、`game.level`、`game.stars` 等），模板自定义的探索变量（如 `explore.*`）属于模板变量，不属于 `game.*`；删除模板中的「+1 分」「标记完成」「直接 pop 徽章」等演示按钮。
  - 应当：每题进入终态（`correct` 或 `revealed`）才结算一次；徽章每套模板 6–8 枚（`badges.items` 全局 5–10 枚，`maxPerSession` 默认 10）；隐藏徽章（`hidden: true`）未获得时不在结算前展示。
  - 禁止：把「完成 1 题」「参与了」「点了按钮」写成徽章条件；把「查看结果」按钮的 branch 文案当作分数；在徽章提示里显示虚假获得率百分比。

---

## 3. 机制清单

**总开关与数据流**：`ProjectSettings.game?: GameSettings`（可缺省；`game.enabled: boolean = false`；`game.version: 1`）。开启后的数据流固定为（§6.4.10）：节点作答 → `QuestionSession`（`questionSession.ts` 状态机）→ `RuntimeHooks.reportOutcome` → `GameSession.submitOutcome`（`gameState.ts`，用 `gameRules.ts` 纯函数计算）→ `GameEvent` 队列（§6.5.1，队列化、防重入）→ 固定顺序订阅者：① `ProgressHUD`（先刷新数值）→ ② `FeedbackDirector`（查 `feedbackPresets.ts` 配方，分发给 `juiceFx.ts` 粒子 / 飘字 / 弹性 / 闪色 / 震屏、`audioEngine.ts` 查 `sfxPresets.ts`、`.plc-sr-hud` 播报）→ ③ `GuideDirector`（气泡）→ ④ `ResultsOverlay`（结算）→ ⑤ 外部（`Page.gameHooks` 执行器、`window.__plcGame` 调试监听）→ `player.refreshVariableViews()`（`{{game.*}}` 文本与 `Condition` 同步）→ `wakeTicker()`；`transitions.ts` 负责页面切换与章节过场；`perf.ts` 每帧采样并驱动 tier 0–3 降级；`themePresets.ts` 提供主题令牌。**命名约定**：下文所有 `game.*` 字段都位于 `ProjectSettings.game` 之下；新增文件标「新建」；页面级字段为 `Page.beat`、`Page.guide`、`Page.chapter`、`Page.gameHooks`、`PageTransition.exitRatio`，四类判题节点为 `behavior?: QuizBehavior`。`GameEvent` 名以 §6.5.1 为准；`Page.gameHooks` 的 `GameHook.event` 取值为 `'correct' | 'wrong' | 'levelUp' | 'sessionEnd' | 'pathComplete'`（§6.2.4，注意区分 `GameEvent` 的 `pathNodeComplete`）；只读变量名以 §6.5.2 为准（`game.score` / `game.combo` / `game.peakCombo` / `game.xp` / `game.level` / `game.levelProgress` / `game.accuracy` / `game.answered` / `game.required` / `game.stars` / `game.pathDone` / `game.pathTotal` / `game.badges` / `game.elapsed` / `game.lastCorrect` / `game.hintsUsed`）。

**子配置索引**（与第 6 节字段表一致）：`scoring`（3.2）、`combo`（3.3）、`xp`（3.4）、`stars`（3.5）、`badges`（3.7）、`hud`（3.8 / 3.11，含 R14 的 `hud.goalCard`）、`learningPath`（3.8）、`results`（3.6 / 3.9）、`guide`（3.10 / 3.11）、`sound`（3.12）、`feedback`（3.1）、`motion`（3.15）、`classroom`（3.13）、`theme`（3.14）；页面级：`Page.beat`（4.2）、`Page.guide`（3.10）、`Page.chapter`（3.17）、`Page.gameHooks`（3.1 / 3.16）、`PageTransition.exitRatio`（4.1）、四类节点 `behavior`（3.2）。凡 §3 / §4 与 §6 重复之处，字段名、默认值、校验范围、公式、函数签名、cue 名、事件名一律以 §6.2–§6.5 为准；R1–R14 的例外裁决（`hintPenalty = 0`、`attemptFactors = [1, 0.7, 0.4, 0]`、`hud.showScore = false`、`fullscreenCelebration` 无星级门槛、星级节奏 220 / 300ms、章节过场 `duration + holdMs`、引导 28 字/秒、6 个 `ThemePresetId`、偏好键 `pixi-lowcode:*:v1:<projectId>`、`hud.goalCard` 五字段等）已直接写在下面各节。

### 3.1 即时反馈（正确 / 错误 / 连击 / 揭晓 / 升级）

**一句话**：每次判定在 100ms 内同帧点亮多通道反馈，配方由 §6.3.5 `FEEDBACK_RECIPES` 唯一给出，强度按事件分 `light / medium / heavy` 三档，同一帧最多 1 个主事件进入视觉通道。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | 四类判题节点提交 → `QuestionSession` → `RuntimeHooks.reportOutcome` → `GameSession.submitOutcome` → `GameEvent`（§6.5.1）：`questionAttempt` / `questionCorrect` / `questionWrong` / `questionHint` / `questionReveal` / `comboMilestone` / `levelUp` / `starEarned` / `badgeEarned` / `pathNodeComplete` / `buttonPress` / `reveal` / `timerTick` / `timerEnd` / `transitionStart` / `transitionEnd` / `chapter` / `guideSay` / `resultsOpen` / `resultsSkip` / `sessionEnd` / `pageEnter` / `pageLeave` |
| 反馈形式 | `FeedbackDirector.dispatch(event, ctx)` → `resolveFeedbackRecipe(event, { intensity, projectionMode, enabled })` → 视觉（`JuiceFx`：粒子 `burst` / 飘字 / 弹性 / `flash` / 屏震）、声音（`AudioEngine.play(cue)`，与 dispatch 同帧调度）、HUD（`ProgressHUD.update` / `toast`）、读屏（`.plc-sr-hud`，仅里程碑类事件，节流 ≥400ms） |
| 数值规则 | 首反馈预算：整体 ≤100ms（视觉 ≤85ms、声音 ≤70ms，`?debug=perf` 记录 `plc-feedback-start` / `plc-feedback-visual` / `plc-feedback-sound` 差值）；同一 `nodeId + event` 100ms 内合并（`feedback.throttleMs`）；同一帧最多 1 个主事件进入视觉通道，连续同通道事件按 80–120ms 错峰；三档粒子默认 8 / 16 / 32（轻 6–8 / 中 10–20 / 重 30–40）；飘字 600–900ms、上浮 36–60px（`correct` 44px、`wrong` 36px、连击 52 / 52 / 60px）、同屏 ≤12；弹性 180–250ms（配方值 ×0.94 回弹 / ×1.05–1.18）；屏震默认关，开启时 `shake = trauma² × 0.7`、`maxOffsetPx` 4–18、`decayPerSec` 1.2；`flash` 80–120ms 节点高亮，不做全屏白闪；`calm`：粒子 0、飘字原地 150ms 淡入淡出（不位移）、弹性 0、屏震 0；`off`：全部为 0 且不生成节点（保留 HUD 与读屏文本更新） |
| 代码落点 | `src/shared/feedbackPresets.ts`（新建：`FEEDBACK_RECIPES` / `resolveFeedbackRecipe` / `comboFeedbackCue`，§6.3.5）、`src/runtime/feedback.ts`（新建：`FeedbackDirector`，§6.4.2）、`src/runtime/juiceFx.ts`（新建：`JuiceFx`，§6.4.3）、`src/runtime/audioEngine.ts`（新建，§6.4.4）、四类视图 `quizView.ts:229-242` / `fillBlankView.ts` / `sortableView.ts` / `matchingView.ts` 改为 `QuestionSession.submit` + `hooks.reportOutcome`（§6.3.2、§6.4.10）、`src/runtime/types.ts:11-26` `RuntimeHooks` 新增 `reportOutcome`（替代旧的 emit 口径）、`src/runtime/player.ts:267-269` 为 `app.stage.addChild(world, fxLayer, guideLayer, tipLayer)`、`handleTick` 2126-2147、`isRenderIdle` 2081-2096、`wakeTicker` 2110-2120 |

**配置字段**（§6.2.1 `FeedbackSettings`）
- `game.feedback.enabled: boolean = true`（`game.enabled = false` 时整个反馈层不创建）
- `game.feedback.intensity: 'auto' | 'light' | 'heavy' = 'auto'`（`auto` 按事件轻重分档；`light` 整体降档、`heavy` 整体升档）
- `game.feedback.particles: { enabled: boolean = true; maxActive: number = 200; scale: number = 1 }`
- `game.feedback.floatText: { enabled: boolean = true; maxActive: number = 12 }`
- `game.feedback.elasticScale: boolean = true`
- `game.feedback.screenShake: { enabled: boolean = false; maxOffsetPx: number = 12（4–18）; decayPerSec: number = 1.2 }`
- `game.feedback.flash: boolean = true`（80–120ms 节点高亮，不做全屏白闪）
- `game.feedback.firstFeedbackBudgetMs: number = 100`（60–200）；`soundBudgetMs: number = 70`（30–120）；`visualBudgetMs: number = 85`（30–120）；`throttleMs: number = 100`（50–300）
- `game.feedback.showFloatingXp: boolean = true`

### 3.2 尝试次数、三级提示阶梯与 10 秒闭环

**一句话**：四类判题节点共享 `QuestionSession` 状态机（`src/shared/questionSession.ts`）：最多 3 次尝试、按 `attemptScores` 阶梯计分（100 / 70 / 40 / 0）、答错逐级解锁提示、用尽次数并 `revealAnswer = true` 时揭示答案；提示默认不扣分（R1：`hintPenalty = 0`），只影响 3★ 的 `threeStarNoHint`。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | 节点首次提交进入 `idle → answering`；答错未用尽 → `wrong`，可继续作答并按 `autoHintAfterWrong` 自动展示下一级提示（`hintTier` 增加）；答对 → `correct`（`locked = true`，`firstTryCorrect` 仅在首次 submit 写入）；用尽次数且 `revealAnswer = true` → `revealed{ reason: 'attempts' }`；`timeLimitSec > 0` 且计时到点 → `revealed{ reason: 'timeout' }`；`allowRetry = true` 时答对后可 `retry()`（保留 attempt、不计分、不覆盖首答记录）；`reset(full)` 清空或只回 `answering` |
| 反馈形式 | 动画：错误节点抖动 80ms + 高亮 120ms；正确项高亮描边 + 弹性 ×1.14（首答）/ ×1.10（重试答对）；粒子：正确按 3.1 配方（首答 spark 16，重试 spark 8），错误 0；音效：`correct`（重试答对 gain ×0.8）/ `wrong` / `hint` / `reveal`；文字：剩余次数（「还有 2 次机会」）+ 题面提示卡 + 解析；布局：提示卡在节点反馈区展开，不遮挡选项 |
| 数值规则 | 尝试上限 `attempts` 3（1–3）；得分阶梯 `attemptScores` `[100, 70, 40, 0]`（每项 0–100，长度 2–4，非递增；第 1 / 2 / 3 次答对分别取第 1 / 2 / 3 项，用尽次数后揭示取末项，即 0 分）；`attemptScoreFactor(attempt, scoring)` 返回 0–100 的百分比；`questionPoints` 再乘连击倍率、`scoreWeight` 与 `(1 − hintPenalty × hintsUsed)`（R1：`hintPenalty = 0`，提示不扣分；用提示只影响 3★，见 3.5）；`hints` 最多 3 条（每条 ≤60 字），逐次揭示；10 秒闭环时间盒：读题 1–2s → 操作 2–4s → 判定 ≤100ms → 收束 300–600ms → 进展 0.2–0.4s；单题闭环 8–15s，每页 1–3 个可判分活动；答错不清空进度、不扣 XP |
| 代码落点 | `src/shared/questionSession.ts`（新建：`QuestionPhase` / `QuestionEvent` / `QuestionState` / `QuestionOutput` / `stepQuestion` / `createQuestionState` / `QuestionSession`，§6.3.2）、`src/shared/gameRules.ts`（`attemptScoreFactor` / `questionPoints`，§6.3.1）、`src/shared/types.ts` 四类节点增加 `behavior?: QuizBehavior`（§6.2.2）、`src/shared/defaults.ts` 的 `typeDefaults` 与 `DEFAULT_QUIZ_BEHAVIOR`、`src/shared/validation.ts` 的 `normalizeNode` 白名单归一、`src/runtime/quizView.ts` / `fillBlankView.ts` / `sortableView.ts` / `matchingView.ts` 接入 `QuestionSession` 并把输出交给 `hooks.reportOutcome`、`src/components/editor/inspector/fields/{QuizFields,FillBlankFields,SortableFields,MatchingFields}.vue` 的「答题行为」折叠区 |

**配置字段**
- 节点级 `behavior?: QuizBehavior`（`DEFAULT_QUIZ_BEHAVIOR`，§6.2.2）：
  - `attempts: number = 3`（1–3）；`hints: string[] = []`（0–3 条，每条 ≤60 字）；`autoHintAfterWrong: boolean = true`
  - `hintPenalty?: number = undefined`（0–0.5；缺省时用 `game.scoring.hintPenalty`）
  - `revealAnswer: boolean = true`；`scoreWeight: number = 1`（0.25–2）；`scored: boolean = true`（false = 练习 / 投票题，只反馈不计分不计进度）
  - `timeLimitSec: number = 0`（0–600；概念 30 / 计算 60–90 / 高阶 0）；`required: boolean = true`；`allowRetry: boolean = true`
  - `correctText? / wrongText? / explanation?: string`（空串 = 沿用节点自身 `correctText` / `wrongText` / `explanation`）
- 项目级兜底（§6.2.1 `ScoringSettings`）：`game.scoring.maxAttempts: number = 3`（1–3）；`game.scoring.attemptScores: number[] = [100, 70, 40, 0]`（长度 2–4，每项 0–100，非递增）；`game.scoring.hintPenalty: number = 0`（R1；0–0.5）；`game.scoring.defaultWeight: number = 1`（0.25–2）；`game.scoring.defaultRequired: boolean = true`

### 3.3 得分与连击（表现分 Score）

**一句话**：Score 只做瞬时表现分：答对按 `questionPoints` 得 `basePoints × 阶梯 × 连击倍率 × scoreWeight`（R1 后提示不扣分），连对 3 / 6 / 9 档乘 ×1.5 / ×2 / ×3；答错清连击但不清进度；XP 不吃倍率（只给 `xpMilestones` 的小额奖励，见 3.4）。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | 题目进入 `correct` 时按本次尝试档位记分并 `advanceCombo` 推进连击；`wrong` 用尽次数 / `revealed` 时 `advanceCombo(..., false)` 清零；连击恰好命中 `tiers[].threshold` 时发 `comboMilestone`；首答或重试答对均 +1 连击；`carryAcrossPages = true` 跨页保留，`restart` 或章节切换时清零 |
| 反馈形式 | 动画：连击角标按 `hud.comboDisplay`（`chip` / `flame`）显示，`combo` 配方弹性 ×1.14 / ×1.14 / ×1.18、210 / 210 / 250ms；粒子：中 16 / 24 / 32（重档 30–40）；音效：`combo3` / `combo6` / `combo9`（`comboFeedbackCue` 按阈值选 cue）、`correct` / `wrong`；飘字：`×1.5 · 连击 3` 等（720 / 720 / 900ms，上浮 52 / 52 / 60px）；布局：`ProgressHUD` 连击角标与连击 Toast |
| 数值规则 | `questionPoints({ attempt, hintsUsed, comboMult, scoreWeight, scoring, behaviorHintPenalty? }) = round(basePoints × attemptScoreFactor/100 × comboMult × scoreWeight × (1 − hintPenalty × hintsUsed))`，下限 0；`attemptScoreFactor(attempt, scoring)`：attempt 从 1 起，取 `attemptScores[attempt − 1]`，超过手动 `attempts` 时取末项；`comboMultiplier(comboCount, combo)` 命中最高档 `multiplier`，未命中或 `combo.enabled = false` 返回 1；`advanceCombo(prevCombo, correct, combo)` 返回 `{ combo, milestone, multiplier }`；连击只乘 Score，不乘 XP；默认 `hud.showScore = false`（R3）不常驻显示表现分，`results.showScore = true` 仅在结算页向本人显示；`hintPenalty = 0`（R1）时 `hintsUsed` 不影响得分 |
| 代码落点 | `src/shared/gameRules.ts`（新建：`questionPoints` / `attemptScoreFactor` / `comboMultiplier` / `advanceCombo` / `comboMilestoneXp` / `clampComboXp`，§6.3.1）、`src/runtime/gameState.ts`（新建 `GameSession`：维护 `score` / `combo` / `peakCombo`，发 `questionCorrect` / `comboMilestone`，§6.4.1）、`src/runtime/feedback.ts`、`src/runtime/hud.ts`、`src/shared/defaults.ts`、`src/shared/validation.ts` |

**配置字段**
- `game.scoring.basePoints: number = 100`（10–1000，步长 5）；`game.scoring.attemptScores` / `hintPenalty` / `defaultWeight` / `defaultRequired` 见 3.2
- `game.combo.enabled: boolean = true`
- `game.combo.tiers: ComboTier[] = [{ threshold: 3, multiplier: 1.5 }, { threshold: 6, multiplier: 2 }, { threshold: 9, multiplier: 3 }]`（阈值升序、互不重复，1–5 档；倍率 1–5）
- `game.combo.resetOnWrong: boolean = true`；`game.combo.carryAcrossPages: boolean = true`
- `game.combo.xpMilestones: { threshold: number; xp: number }[] = [{ threshold: 3, xp: 8 }, { threshold: 6, xp: 14 }, { threshold: 9, xp: 20 }]`（阈值升序，xp 0–50）
- `game.combo.xpCapRatio: number = 0.2`（0–0.5）
- 展示开关：`game.hud.showScore: boolean = false`（R3）、`game.hud.comboDisplay: 'chip' | 'flame' = 'chip'`（见 3.8）

### 3.4 XP 与等级

**一句话**：XP 是线性、可预期、按题累积的成长线：累计阈值 `[0, 60, 150, 280, 450, 660]` → Lv.1–Lv.6（5 次升级）；单题首次答对 XP 由 `perQuestionXp` 自适应算出，按尝试系数 `[1, 0.7, 0.4, 0]` 发放（R2）；连击只给 `xpMilestones` 的小额奖励且累计 ≤ 基础总 XP 的 `xpCapRatio`（0.2）。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | 题目进入 `correct` 时由 `xpForAttempt` 发 XP（第 1 / 2 / 3 次答对取 `attemptFactors[0..2]`；用尽次数揭示取 `attemptFactors[3]`；完成后重做 0）；恰好命中 `combo.xpMilestones` 阈值时追加连击 XP，经 `clampComboXp` 封顶；累计 XP 跨过 `thresholds` 即发 `levelUp`；整课完成时一次性加 `completionBonus`；结算汇总到 `SessionSummary` |
| 反馈形式 | 动画：HUD XP 条 320ms `easeOutCubic` 填充，等级徽章 `1→1.12→1` 180–240ms（1s 内最多 1 次）；粒子：`levelUp` 配方 heavy confetti 32、720ms；音效：`levelUp`（700ms，priority 3）；飘字：`+XP`（`showFloatingXp`）；文字：等级 toast「升级到 Lv.n，当前 x 经验」；布局：`ProgressHUD` 左上等级 + XP 条（16–20px 高，tabular-nums，`role="progressbar"`） |
| 数值规则 | 阈值 `[0, 60, 150, 280, 450, 660]`（级差 60 / 90 / 130 / 170 / 210，5 次升级）；`levelForXp(xp, xp)` 返回 `{ level, threshold, next, xpIntoLevel, xpForNext, progress }`，超出末级时 `level = 6`、`progress = 1`；`perQuestionXp(scorableCount, xp) = clamp(round(round(maxThreshold × targetRatio / N / 5) × 5), perQuestionMin, perQuestionMax)`，N = 可判分节点数（`scored = true`，≥1）；默认 `targetRatio = 1.15` → 目标总 XP ≈ 660 × 1.15 = 759（落在 660 × 1.1–1.25 = 726–825）；示例 N = 4→190、6→125、9→85、13→60、19→40；`xpForAttempt({ attempt, revealed, alreadyCompleted, perQuestionXp, xp })`：`attemptFactors = [1, 0.7, 0.4, 0]`（R2），第 1 / 2 / 3 次答对分别 100% / 70% / 40%，用尽次数后揭示答案再答对记 0 分 0 XP，`alreadyCompleted = true` 时 0；连击 XP：`comboMilestoneXp(comboCount, combo)` 恰好命中阈值返回该档 `xp`（8 / 14 / 20），`clampComboXp(baseXpTotal, comboXpRaw, combo)` 上限 `min(累计, floor(基础总 XP × xpCapRatio))`；XP 不吃连击倍率；`xpRollDurationMs(gain, xp) = round(min(capSec, baseSec + perDecadeSec × log10(max(1, gain))) × 1000)`，默认 `roll = { baseSec: 0.35, perDecadeSec: 0.22, capSec: 1.8 }`：gain = 1→350ms、100→790ms、660→970ms、1e6→1800ms |
| 代码落点 | `src/shared/gameRules.ts`（新建：`perQuestionXp` / `xpForAttempt` / `levelForXp` / `xpRollDurationMs` / `comboMilestoneXp` / `clampComboXp`，§6.3.1）、`src/runtime/gameState.ts`（XP / 等级 / `levelUp`）、`src/runtime/hud.ts`（新建 `ProgressHUD`，§6.4.6）、`src/runtime/results.ts`（新建 `ResultsOverlay`，第 3 幕 XP 滚动，§6.4.7） |

**配置字段**
- `game.xp.thresholds: number[] = [0, 60, 150, 280, 450, 660]`（长度 2–8，首项 0，严格递增）
- `game.xp.targetRatio: number = 1.15`（1.1–1.25）；`game.xp.attemptFactors: number[] = [1, 0.7, 0.4, 0]`（R2；长度 4，每项 0–1，非递增）
- `game.xp.perQuestionMin: number = 25`（5–100）；`game.xp.perQuestionMax: number = 200`（25–500）
- `game.xp.completionBonus: number = 0`（0–100）；`game.xp.zeroAfterCompleted: boolean = true`
- `game.xp.roll: { baseSec: number; perDecadeSec: number; capSec: number } = { baseSec: 0.35, perDecadeSec: 0.22, capSec: 1.8 }`（范围 0.1–1 / 0–0.5 / 0.5–3）
- 连击 XP 字段见 3.3（`game.combo.xpMilestones`、`game.combo.xpCapRatio`）

### 3.5 星级评价

**一句话**：星级是学习质量的收束：1★ 完成全部必答节点、2★ 首次正确率 ≥70%、3★ 首次正确率 ≥85% 且全程未揭示任何提示（`threeStarNoHint`）；与完成度分轨，不看 Score 倍率与用时；R1 后提示不扣分，只通过 `hintsUsed` 影响 3★。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | 结算（`game.results` 打开前）与 `starEarned` 时由 `starRating` 计算；星级随 `GameSnapshot.stars` 在结算前即可读（只读变量 `game.stars`）；答案揭示后锁定，重做整页只重置页面记录，不刷新已记录星级 |
| 反馈形式 | 动画：三颗星逐颗弹出，单颗 pop 220ms、间隔 300ms（R5）；粒子：每颗 `star` 配方 spark 16、600ms；音效：`star` ×3（逐颗）；文字：★×n + 首次正确率 + 掌握度文案；布局：结算第 2 幕 `stars` 卡面 |
| 数值规则 | `starRating(input: StarInput, stars: StarsSettings): StarResult`，`StarInput = { requiredTotal, requiredCompleted, firstTryCorrect, hintsUsed }`；`accuracy = firstTryCorrect / requiredTotal`，`completion = requiredCompleted / requiredTotal`；1★：`requireAllRequired = true` 时 `requiredCompleted === requiredTotal`（`false` 时必需节点完成比例 ≥0.8）；2★：`accuracy ≥ twoStarAccuracy`（0.70）；3★：`accuracy ≥ threeStarAccuracy`（0.85）且（`threeStarNoHint = true` 时 `hintsUsed === 0`）；`hintsUsed` 为全程揭示提示次数（任意题，含 R1 后不扣分的提示）；未完成全部必答显示「未完成」不给星；设计目标分布：1★ 通关 70–80%、2★ 30–50%、3★ 10–25% |
| 代码落点 | `src/shared/gameRules.ts`（新建：`starRating`、`StarInput` / `StarResult`，§6.3.1）、`src/runtime/gameState.ts`（`stars` 快照与 `starEarned`）、`src/runtime/results.ts`（第 2 幕）、`src/runtime/hud.ts`（可选小星标） |

**配置字段**
- `game.stars.enabled: boolean = true`；`game.stars.requireAllRequired: boolean = true`
- `game.stars.twoStarAccuracy: number = 0.70`（0.5–0.95）；`game.stars.threeStarAccuracy: number = 0.85`（0.7–1）；`game.stars.threeStarNoHint: boolean = true`

### 3.6 正确率、掌握度与错题回顾

**一句话**：结算不只给分数，还给出「首次正确率 / 完成度 / 掌握度文案」与错题回顾（`results.showWrongList`，固定在第 1 幕 `report` 展示，先列 3–5 条、可展开全部，R5）；用户点条目跳回对应页再练；掌握度只展示、不扣分。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | 每题进入终态时 `GameSession.submitOutcome` 写 `QuestionRecord` 账本；结算打开时按 `GameSnapshot` 生成报告；第 1 幕 `report` 展示统计卡与错题列表；用户点错题条目 → `gotoPage(pageId)`；重做后快照刷新 |
| 反馈形式 | 动画：列表条目展开 220ms `easeOutCubic`；粒子：0；音效：`click`；文字：题号 / 题干摘要 /「第 2 次答对 · 用了 1 条提示」/「建议复习」；布局：结算层内手风琴列表 + 「去复习」按钮（≥44px）；数字带文字标签，不靠颜色传意 |
| 数值规则 | 账本 `QuestionRecord = { nodeId, pageId, nodeType, attempts, bestAttempt, firstTryCorrect, hintsUsed, completed, revealed, score, xp, bestScoreFactor }`；`GameSnapshot` 提供 `requiredTotal`、`requiredCompleted`、`firstTryCorrect`、`firstTryAccuracy`、`hintsUsed`、`retryRecovered`、`elapsedMs`、`wrongNodeIds`、`perNode`；首次正确率 = `firstTryCorrect ÷ requiredTotal`，完成度 = `requiredCompleted ÷ requiredTotal`；掌握度文案（展示用，非配置字段，阈值复用 `stars`）：`accuracy ≥ threeStarAccuracy` 为「已掌握」、`≥ twoStarAccuracy` 为「熟练」、其余为「需巩固」；`scored = false` 的节点不计入 `requiredTotal` 与正确率分母；`wrongNodeIds` 列出错题，先列 3–5 条，可展开全部；掌握度仅展示与建议，不扣分、不降级动画 |
| 代码落点 | `src/runtime/gameState.ts`（`QuestionRecord` / `GameSnapshot` / `submitOutcome` / `summary()`，§6.4.1）、`src/runtime/results.ts`（第 1 幕错题列表 + 跳转）、`src/runtime/player.ts:1437-1500` 的 `gotoPage` 复用、`src/shared/gameRules.ts` 的 `starRating`（掌握度阈值复用） |

**配置字段**
- `game.results.showWrongList: boolean = true`（R5：固定在第 1 幕 `report` 展示，先列 3–5 条，可展开全部）
- `game.results.showAccuracy: boolean = true`；`game.results.showCombo: boolean = true`；`game.results.showTime: boolean = true`；`game.results.showScore: boolean = true`（R3，结算页向本人显示）；`game.results.showBadges: boolean = true`
- 掌握度阈值不设独立字段，复用 `game.stars.twoStarAccuracy` / `threeStarAccuracy`（见 3.5）

### 3.7 徽章（5–10 枚，只奖励质量型证据）

**一句话**：徽章只奖励质量型学习证据（首答正确率、无提示、连击峰值、错后改对、章节全对等），采用 §6.2.1 的结构化 `BadgeCriterion` 模型；每套模板 6–8 枚、全局 5–10 枚（`badges.items`），单课最多 `maxPerSession` 10 枚，toast 默认 2200ms。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | 每次 `GameEvent`（`questionCorrect` / `questionWrong` / `comboMilestone` / `levelUp` / `pathNodeComplete` 等）后，`GameSession` 调 `evaluateBadges(stats, badges, alreadyEarned)` 求值；只返回本次新达成的 id（`earned`）与未达成（`nextEarned`）；达成时发 `badgeEarned`；同一徽章一次会话只发一次；单课超过 `maxPerSession`（10）不再发放；结算第 2 幕汇总展示 |
| 反馈形式 | 动画：`badge` 配方 heavy：弹性 ×1.18、250ms；粒子：spark 32、720ms；飘字：900ms；音效：`badge`（520ms，priority 3）；文字：徽章 toast「获得徽章 · 名称」+ `ProgressHUD.toast('badge', text)`；布局：结算徽章墙 + HUD / 右上 toast（`toastMs` 2200ms）；播报 `badgeEarned` 进 `.plc-sr-hud`；`hidden = true` 的徽章未获得时不在结算前展示 |
| 数值规则 | `badges.items` 全局 5–10 枚、每套模板 6–8 枚；`BadgeCriterion` 结构化联合 9 种：`completeAll` / `firstTryAccuracy{ min, minQuestions? }` / `firstTryStreak{ count }` / `comboPeak{ count }` / `noHintPerfect{ minQuestions? }` / `retryRecovery{ count }` / `scoreAtLeast{ points }` / `hintFreeChapter{ chapterId }` / `levelAtLeast{ level }`；`evaluateBadges(stats: BadgeStats, badges: BadgeDefinition[], alreadyEarned: ReadonlySet<string>): BadgeEval` 纯函数，只读 `BadgeStats`（`requiredTotal` / `requiredCompleted` / `firstTryCorrect` / `firstTryAccuracy` / `hintsUsed` / `currentCombo` / `peakCombo` / `longestFirstTryStreak` / `retryRecovered` / `totalScore` / `totalXp` / `level` / `stars` / `elapsedMs` / `hintFreeChapters` / `chapterCompletion`）；不奖励「参与 / 完成 1 题」；获得率设计目标 5–30%（不显示在界面）；首枚徽章 90–180s 内可得、前 5 分钟最多 1 枚 |
| 代码落点 | `src/shared/gameRules.ts`（新建：`evaluateBadges`、`BadgeStats`、`BadgeEval`，§6.3.1）、`src/shared/types.ts` 的 `BadgeCriterion` / `BadgeDefinition` / `BadgeSettings`（§6.2.1）、`src/runtime/gameState.ts`（发放与 `badgeEarned`）、`src/runtime/feedback.ts`、`src/runtime/hud.ts`（toast）、`src/runtime/results.ts`（徽章墙） |

**配置字段**
- `game.badges.enabled: boolean = true`；`game.badges.items: BadgeDefinition[] = []`（5–10 枚，每套模板 6–8 枚）
- `game.badges.toastMs: number = 2200`（1200–4000）；`game.badges.maxPerSession: number = 10`（1–20）
- `BadgeDefinition = { id: Id; name: string（≤8 字）; description: string（≤24 字）; icon: string（`src/shared/icons.ts` 的 ICONS 键）; criterion: BadgeCriterion; hidden?: boolean }`

### 3.8 学习路径与 HUD 进度

**一句话**：把一节课的 5–7 个关键节点配成学习路径（`game.learningPath.nodes`），用 DOM 覆盖层 `ProgressHUD` 替代每页重复的页脚 / 页码，显示 XP 条、等级、连击、得分与路径进度（`已完成 x / y`）；路径节点 `pageId` 对应页面必答节点全部完成时标为 `pathDone` 并发 `pathNodeComplete`。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | 进入页面时 `gameState.onPageEnter` 把 `learningPath.nodes` 中 `pageId === 当前页` 且该页必答节点全部完成的节点标为 `pathDone`（单调不回退，回看旧页不倒退），发 `pathNodeComplete`；`hud.setPage` 更新当前节点与显隐；`hud.update(snapshot, reason)` 的 reason 为 `init` / `answer` / `levelUp` / `combo` / `page` / `reset`；`hideOnCover = true` 时封面 / 纯展示页与 `hidePages` 不显示 HUD；`.plc-blank-active`（空白屏）整体隐藏 |
| 反馈形式 | 动画：XP 条填充 320ms `easeOutCubic`（`transform: scaleX`），等级徽章跨级 `1→1.12→1` 180–240ms（1s 内最多 1 次），`pathComplete` 配方 spark 16 / 600ms / 飘字 720ms / 弹性 ×1.14 / cue `unlock`；数字滚动时长由 `xpRollDurationMs(gain)` 给出，`tabular-nums`；文字：`Lv.n` / `x / y 经验` / `×1.5 连击 3` / `已完成 x / y`；布局：`.plc-hud`（`z-index: 30`，`pointer-events: none`，内部按钮单独 `pointer-events: auto`），顶部安全区 `top: calc(12px + env(safe-area-inset-top))`；`< 3` 个路径节点时 HUD 退化为「已完成 x / y」文字 |
| 数值规则 | 路径节点 5–7 个（`< 3` 时 HUD 退化；`nodes[].label` ≤6 字，`pageId` 必须指向存在的页面）；`groupBy: 'chapter' ｜ 'none'` 默认 `'chapter'`（有 chapter 页时按章聚合为 3–4 段）；`showLabels` 默认 false（投影模式可开）；HUD 缩放 `setScale(clamp(0.75, stageTransform.scale, 1.5))` 写 `--plc-hud-scale`；关键数字 28–32 设计 px、XP 条高 16–20、宽 280–360、Lv 徽章 40–44、标签 18–20；1280×720 下关键数字 ≥18px，投影模式关键字号 ×1.15；进度只增不减；`pathNodeComplete` 与 `GameHook.event='pathComplete'` 分属事件与钩子两套命名（§6.5.1 / §6.2.4） |
| 代码落点 | `src/runtime/hud.ts`（新建 `ProgressHUD`：`update` / `setPage` / `toast` / `advance` / `isBusy` / `setScale` / `reset` / `dispose`，§6.4.6）、`src/runtime/styles.ts`（`.plc-hud-*`，禁 `gap`）、`src/runtime/player.ts`（`buildDom` 317-423、`finishActivation` 1336-1358、`deactivateCurrent` 1427-1435、`restart` 1728-1735、`handleResize` 2149-2186）、`src/runtime/gameState.ts`（路径状态）、`src/runtime/types.ts` 与 `src/components/ProjectSettingsDialog.vue`（学习路径编辑） |

**配置字段**
- `game.hud.enabled: boolean = true`；`game.hud.position: 'top-left' ｜ 'top-center' ｜ 'top-right' = 'top-left'`
- `game.hud.showXp: boolean = true`；`showLevel: boolean = true`；`showScore: boolean = false`（R3）；`showCombo: boolean = true`；`showProgress: boolean = true`；`comboDisplay: 'chip' ｜ 'flame' = 'chip'`
- `game.hud.scale: number = 1`（0.75–1.5）；`game.hud.hideOnCover: boolean = true`；`game.hud.hidePages: Id[] = []`
- `game.learningPath.enabled: boolean = true`；`game.learningPath.nodes: LearningPathNode[] = []`（5–7 个；`{ id, label（≤6 字）, pageId, required?（缺省 true） }`）；`game.learningPath.groupBy: 'chapter' ｜ 'none' = 'chapter'`；`game.learningPath.showLabels: boolean = false`

### 3.9 关卡结算四幕与 XP 滚动

**一句话**：把「演示已结束」浮层升级为四幕加冕演出：`report → stars → xp → cta`（默认 2200 / 1400 / 1500 / 900ms = 6000ms，范围 4000–8000ms），可跳过、焦点进入 CTA，全屏庆祝每课最多一次（首次打开结算时播放，不设星级门槛，R4）。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | `game.results.trigger`：`end`（进入末页 `delayMs` 600ms 后且 `requiredCompleted >= 1`）、`page`（打开到 `pageId` 指定页）、`manual`（`R` 键 / 按钮 / `Page.gameHooks`）；`autoOpenOnce = true` 时每课自动弹一次；`reopenShortcut` 默认 `'r'` 可重新打开；打开时暂停 `autoAdvanceSec` 与翻页键；无计分节点时不触发 |
| 反馈形式 | 动画：遮罩纯色 `rgba(4,10,11, scrimAlpha 0.82)`（不用 `backdrop-filter`）；四幕内容在 DOM 中；第 1 幕统计卡 + 错题 3–5 条（可展开）；第 2 幕星星逐颗 + 徽章每枚 280ms 依次亮起（最多 8 枚）；第 3 幕 XP 数字按 `xpRollDurationMs(summary.xp)` 滚动、等级环 / 条填充；第 4 幕唯一主按钮（`ctaText`，默认「再挑战一次」→ `ctaAction`）；粒子：全屏庆祝 confetti 40–60、1000ms（`complete` / `resultsOpen` 配方 heavy）；音效：`star` ×3、`badge`、`levelUp`（若升级）、`resultsOpen`（仅首次打开）、`complete`；文字：统计卡「总 XP / 首次正确率 / 最高连击 / 用时」；布局：`.plc-results` DOM 覆盖层 `role="dialog" aria-modal="true" aria-labelledby="plc-results-title"`，`z-index: 68–70`（高于 `.plc-ended` 65），进入时聚焦 CTA、关闭恢复焦点 |
| 数值规则 | 默认四幕 `[{ report, 2200 }, { stars, 1400 }, { xp, 1500 }, { cta, 900 }]`，合计 6000ms（范围 4000–8000ms，每幕 `durationMs` 120–4000ms，`enabled` 可关闭单幕）；`ResultsActId = 'report' ｜ 'stars' ｜ 'xp' ｜ 'cta'`；stars 幕：单颗 pop 220ms、间隔 300ms（R5）；xp 幕：`xpRollDurationMs(gain) = round(min(1.8, 0.35 + 0.22 × log10(max(1, gain))) × 1000)`，用 tabular-nums，禁止弹簧过冲；`open` 后 ≥300ms 起 `isSkippable() === true`，Esc / Space / Enter / 点击遮罩 → `skip()` 到 CTA（再次 Enter 触发 CTA），跳过不吞掉 `.plc-sr-hud` 最终播报；全屏庆祝 R4：`fullscreenCelebration = true` 时每课最多一次、首次打开结算时播放、不设星级门槛（`celebrateOnce()`）；`trigger = 'end'` 的判定点：`finishActivation` 进入末页后等 `delayMs`（600ms）且 `requiredCompleted >= 1` |
| 代码落点 | `src/runtime/results.ts`（新建 `ResultsOverlay`：`open` / `advance` / `skip` / `isOpen` / `isSkippable` / `close` / `dispose`，§6.4.7）、`src/runtime/styles.ts`（`.plc-results-*`）、`src/runtime/gameState.ts`（`summary()` / `SessionSummary`）、`src/shared/gameRules.ts`（`xpRollDurationMs`）、`src/runtime/player.ts`（`buildDom` 317-423、`finishActivation` 1336-1358、`handleKeyDown` 2188-2327、`restart` 1728-1735、`destroy` 2350-2452）、`src/runtime/feedback.ts`、`src/shared/types.ts`（`ResultsActId` / `ResultsActSettings` / `ResultsSettings`，§6.2.1） |

**配置字段**（§6.2.1 `ResultsSettings`）
- `game.results.enabled: boolean = true`；`game.results.trigger: 'end' ｜ 'page' ｜ 'manual' = 'end'`；`game.results.pageId?: Id`
- `game.results.delayMs: number = 600`（0–3000）
- `game.results.acts: ResultsActSettings[] = [{ id: 'report', enabled: true, durationMs: 2200 }, { id: 'stars', enabled: true, durationMs: 1400 }, { id: 'xp', enabled: true, durationMs: 1500 }, { id: 'cta', enabled: true, durationMs: 900 }]`（固定 4 项，每项 120–4000ms，合计 4000–8000ms）
- `game.results.skippable: boolean = true`（打开后 300ms 固定可跳过）
- `game.results.fullscreenCelebration: boolean = true`（R4：每课最多一次，首次打开结算时播放，不设星级门槛）
- `game.results.showScore: boolean = true`（R3；向本人显示，不是公开排名）；`showAccuracy: boolean = true`；`showCombo: boolean = true`；`showTime: boolean = true`；`showWrongList: boolean = true`（R5：第 1 幕展示）；`showBadges: boolean = true`
- `game.results.autoOpenOnce: boolean = true`；`game.results.ctaText: string = '再挑战一次'`；`game.results.ctaAction: 'restart' ｜ 'nextPage' ｜ 'none' = 'restart'`
- `game.results.scrimAlpha: number = 0.82`（0.5–0.95）；`game.results.reopenShortcut: string = 'r'`

### 3.10 引导角色与对话气泡

**一句话**：每页可配 `Page.guide`（`GuideConfig`，≤8 步）引导角色（`GuideCharacter`：name ≤8 字、title ≤12 字、avatarKind emoji / icon / image、accent 默认 #F4B740、position、size 96、expression）+ 对话气泡（`GuideStep`，每句 ≤54 字，每行 14–18 字、最多 3 行）；打字速度 `typingSpeed = 28 字/秒`（≈36ms/字，R7），`autoAdvanceMs` 默认 0（手动推进），>0 时停留 `1000 + 220 × 字数` ms。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | `GuideStep.trigger`（`GuideTrigger`）支持 `pageEnter`、`click{ nodeId?, key? }`、`afterMs{ ms }`、`afterAnswer{ correct }`、`manual`；`GuideDirector.enterPage(page, ctx)` 收集 `trigger.kind === 'pageEnter'` 的步骤入队；`player` 在交互、答对 / 答错后调 `notify('click' ｜ 'answer', ...)`；每页最多 8 步；`once = true` 的步骤记入会话内 `seenSteps`，本课不再重复；`hideOnPages` 中的页面不显示；`Page.guide` 存在时覆盖 `game.guide` 的项目默认 |
| 反馈形式 | 动画：角色 + 气泡在 `guideLayer`（Pixi：圆形底 + `getIconTexture` 或 emoji `createText`；气泡 `Graphics` 圆角矩形 + `createText` 换行，行高 1.35）；打字机按 `typingSpeed` 逐字；`guide` 配方弹性 ×1.06 / 140ms、cue `guide`；文字：角色名 + 台词，DOM 下一步按钮 `.plc-guide-next`（≥44px，显示「下一步（2/5）」）；布局：气泡不抢 `tipLayer`，避让选项 / 解析 / 结算 / CTA；读屏：气泡文本写 `.plc-sr-hud`（前缀「引导：…」），不进页面摘要（§8.5） |
| 数值规则 | `typingSpeed = 28 字/秒`（≈36ms/字；0–60；0 = 关闭逐字，R7）；`autoAdvanceMs = 0` 默认手动推进（Enter / Space 或点击 `.plc-guide-next`；Esc 关闭）；`autoAdvanceMs > 0` 时由 `guideAutoMs(text, configuredMs) = 1000 + 220 × 字数` 毫秒自动进入下一步；单句 ≤54 字（每行 14–18 字 × 最多 3 行）；`skippable = true` 时右上 × 与 `Esc` / `S` 跳过；`calm` 下气泡与角色只做 150ms 淡入、无弹跳、无逐字；`off` 下直接显示静态气泡；`characters` ≤4 个自定义角色 |
| 代码落点 | `src/runtime/guide.ts`（新建 `GuideDirector`：`enterPage` / `notify` / `say` / `next` / `dismiss` / `advance` / `isBusy` / `setCalm` / `clear` / `dispose`，§6.4.8）、`src/runtime/player.ts`（`init` 的 `guideLayer`、`finishActivation` 1336-1358、`deactivateCurrent` 1427-1435、`handleResize` 2149-2186、`restart` 1728-1735、`destroy` 2350-2452）、`src/runtime/styles.ts`（`.plc-guide-*`、`.plc-guide-next`）、`src/runtime/textures.ts`（`getIconTexture`）、`src/runtime/draw.ts`（`roundRectPath` / `createText`）、`src/shared/types.ts`（`Page.guide`、`GuideConfig`、`GuideStep`、`GuideCharacter`，§6.2.1 / §6.2.3）、`src/shared/gameRules.ts`（`guideAutoMs`，§6.3.1） |

**配置字段**
- `game.guide.enabled: boolean = false`（game 开启时模板可置 true）；`game.guide.defaultCharacter: GuideCharacter`（默认「小帧」🧭，left，96，accent `#F4B740`）；`game.guide.characters: GuideCharacter[] = []`（≤4 个自定义角色）
- `GuideCharacter = { id: Id; name: string（≤8 字）; title: string（≤12 字，可为空）; avatarKind: 'emoji' ｜ 'icon' ｜ 'image' = 'emoji'; avatar: string（emoji 或 ICONS 名，image 时为 assetId）; accent: string = '#F4B740'; position: 'left' ｜ 'right' ｜ 'top' ｜ 'bottom' = 'left'; size: number = 96（48–200 设计像素）; expression: 'neutral' ｜ 'happy' ｜ 'thinking' ｜ 'cheer' = 'neutral' }`
- `game.guide.bubble: { background: '#FFFFFF'; color: '#16211F'; border: '#DCE6E3'; radius: 18（8–32）; maxWidth: 420（240–720）; fontSize: 20（14–32） }`
- `game.guide.typingSpeed: number = 28`（字/秒，0–60；0 = 关闭逐字，R7）；`game.guide.skippable: boolean = true`；`game.guide.hideOnPages: Id[] = []`
- `Page.guide?: GuideConfig = { enabled: true; characterId: 'default'; steps: GuideStep[]（≤8 步/页）; bubbleSide: 'auto' ｜ 'left' ｜ 'right' ｜ 'top' ｜ 'bottom' = 'auto'; yOffset: 0（-400–400） }`
- `GuideStep = { id: Id; trigger: GuideTrigger; text: string（≤54 字）; emotion: 'neutral' ｜ 'happy' ｜ 'thinking' ｜ 'cheer' = 'neutral'; autoAdvanceMs: number = 0（0–8000；0 = 手动）; skippable: boolean = true; once: boolean = false; anchorNodeId?: Id }`

### 3.11 前 60 秒钩子与开场目标卡

**一句话**：首屏 0–3 秒给出一个钩子问题 + 唯一主按钮，≤1 屏「今日目标卡」（`game.hud.goalCard`，≤3 条 `points`）说明本课目标；≤10s 拿到控制权、10–20s 完成第一个有意义动作、≤60s 出现第一次成功与奖励。钩子台词按 §6 由 `Page.guide.steps`（`pageEnter` / `afterMs`）承载，不另设独立钩子字段。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | 进入首屏且 `game.enabled = true`：`Page.guide` 的 `pageEnter` 步骤在 0–300ms 弹出钩子气泡，或由 `page.guide.steps` 的 `afterMs` 延迟到 0–3s；`game.hud.goalCard` 由页面交互（`show` / `hide` 动作或 `Page.gameHooks`）在钩子之后展示，`enabled = false` 时不显示；用户首次点击 / 按键接管节奏（跳过钩子） |
| 反馈形式 | 动画：首屏主按钮 / 标题按 `Page.beat` 入场（`firstScreenBudgetMs` 800ms 内完成）；钩子气泡按 §4.6 的 `guide` 配方；目标卡用 `ProgressHUD` 的 DOM 覆盖层展示（不新增动画预设）；音效：`guide` / `click`；文字：`goalCard.title` 标题、`goalCard.points`（≤3 条）、`goalCard.minutes`（预计分钟）、`goalCard.rewardPreview`（奖励预览）；布局：目标卡 ≤1 屏，不遮挡主 CTA |
| 数值规则 | 0–3s 出现标题 / 问题钩子与唯一主按钮；开场动画 ≤4s 且可跳过；≤10s 拿到控制权；10–20s 第一个有意义动作；≤60s 第一次成功与奖励（目标 40s）；引导总时长 ≤3 分钟；首次可操作不晚于第 3 屏；首次成功前不插入信息收集 / 设置页；目标卡 ≤3 条 `points`（§2.9「今日目标卡 ≤1 屏（≤3 条）」） |
| 代码落点 | `src/runtime/guide.ts`（钩子台词：`GuideDirector.enterPage` 的 `pageEnter` / `afterMs` 步骤）、`src/runtime/hud.ts`（`ProgressHUD` 渲染 `game.hud.goalCard`，与 §6.4.6 同一 `.plc-hud` 覆盖层体系）、`src/runtime/feedback.ts`、`src/shared/types.ts`（`HudSettings.goalCard`，§6.2.1，R14）、`src/shared/defaults.ts`、`src/shared/validation.ts`、20 套模板封面页改造（第 5 节） |

**配置字段**
- `game.hud.goalCard: { enabled: boolean = false; title: string; points: string[]; minutes: number; rewardPreview: string }`（R14：§6.2.1 `HudSettings` 新增的 5 个字段）
- 钩子台词：复用 `Page.guide.steps` 的 `pageEnter` / `afterMs` 触发（§6.2.1 `GuideStep`），不另设独立钩子配置字段；主按钮文案由模板页面内容承载

### 3.12 音效合成器与静音策略

**一句话**：零素材、零依赖的 Web Audio 合成音效：单例 `AudioContext` 在首次用户手势（pointerdown / keydown / touchend）后解锁，sfx / music 总线汇入 master 与共享压缩器；21 条 `SfxCueId` cue，同 cue 40ms 节流、复音 ≤12（满员偷最低优先级中最旧者），静音与音量偏好写 `pixi-lowcode:audio:v1:<projectId>`。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | `GameEvent` / 配方映射到 cue（§6.3.5）：`correct` / `wrong` / `combo3` / `combo6` / `combo9` / `levelUp` / `star` / `badge` / `reveal` / `hint` / `click` / `transition` / `chapter` / `timerTick` / `timerEnd` / `guide` / `resultsOpen` / `countdown`（3-2-1 拍点，可选，默认不启用）/ `skip` / `complete` / `unlock`；同一 cue 40ms 内合并（`throttleMs`）；同 1s 最多 3 个 one-shot；`visibilitychange` 隐藏时 `suspend()`、可见恢复；`destroy` 时 `dispose()`（`close()` 加 catch） |
| 反馈形式 | 音效：按 `SFX_CUE_SPECS` 的 `notes[]`（wave / freq / freqEnd? / startMs / durMs / gain / attackMs / releaseMs）、`totalMs`、`gain`、`priority`、`throttleMs`、`jitterSemitones`、`filter?`、`noise?` 合成；视觉等价物必须同时存在（颜色 / 文字 / 形状）；文字：静音按钮 `aria-label`（「静音」/「取消静音」）+ `aria-pressed` 动态切换，音量滑块 `aria-label="音量"`；布局：控制条静音按钮在 `hasAudio` 或 `game.enabled && game.sound.enabled` 时渲染（`buildDom` 321 行声明、361 行使用）；HUD 设置小面板 `.plc-audio-panel` 放音量滑块（≥44px） |
| 数值规则 | 21 条 `SfxCueId` 与默认参数（`standard` 主题）：`correct` triangle 523(0/110/.26)→784(180/120/.24) 300ms；`wrong` triangle 392(0/130/.20)→330(140/150/.18) lowpass 1100Hz 300ms；`combo3` triangle 659→784→988 290ms；`combo6` triangle 659→784→988→1175 480ms；`combo9` triangle 659→784→988→1175→1319 + sparkle 620ms；`levelUp` sine 523→659→784→1047 + sparkle 700ms；`star` sine 1047(0/120/.24)+1568(80/160/.16) 380ms；`badge` triangle 784→988→1319 + sparkle 520ms；`reveal` 噪声 whoosh 260ms；`hint` sine 440→554 230ms；`click` triangle 660 60ms；`transition` 噪声 whoosh 180ms；`chapter` triangle 392→523 + swell 480ms；`timerTick` square 1000 40ms；`timerEnd` triangle 660→440→330 320ms；`guide` sine 220→330 140ms；`resultsOpen` sine 523→659→784→1047 520ms；`countdown` square 660 70ms；`skip` triangle 440→330 140ms；`complete` sine 784→988→1175 + sparkle 480ms；`unlock` triangle 523→659 220ms；混音链 `sfxBus(1.0) → master = volume × 0.6 → DynamicsCompressor(threshold −12, knee 20, ratio 8, attack 3ms, release 200ms) → destination`，`musicBus(Gain 0.12)` 独立接入 master；旁白 / 结算时 `duck(0.5, 50ms)`；复音上限 12（`projectionMode` 时 8），满员偷最低优先级中最旧者（60ms 淡出）；`jitterSemitones` 0–2（`freq × 2^(rand/12)`）；包络 `linearRamp → exponentialRampToValueAtTime(0.0001)`（绝不写到 0）；主题覆盖 `SFX_THEMES` 由 `game.theme.preset` 映射（§6.4.4） |
| 代码落点 | `src/shared/sfxPresets.ts`（新建：`SFX_CUE_IDS` / `SFX_CUE_SPECS` / `SFX_THEMES` / `validateCueSpec`，§6.3.4）、`src/runtime/audioEngine.ts`（新建 `AudioEngine`：`unlock` / `play` / `startMusic` / `stopMusic` / `setMuted` / `setVolume` / `duck` / `suspend` / `resume` / `dispose`，§6.4.4）、`src/runtime/feedback.ts`、`src/runtime/player.ts:602-612` 的 `toggleMute` 改为 `audio.setMuted(next)` 并更新 `aria-pressed`、`handleVisibilityChange` 597-600、`src/runtime/styles.ts` 静音按钮 aria 样式、`src/runtime/export-entry.ts` / `src/shared/exportHtml.ts`（不新增导出键，导出复用内嵌 `settings.game`） |

**配置字段**（§6.2.1 `SoundSettings`）
- `game.sound.enabled: boolean = true`（仅 `game.enabled` 时生效）；`game.sound.volume: number = 0.6`（0–1）；`game.sound.mutedByDefault: boolean = false`
- `game.sound.throttleMs: number = 40`（0–120）；`game.sound.maxVoices: number = 12`（4–16；课堂投影可配 8）
- `game.sound.music: { enabled: boolean; volume: number } = { enabled: false, volume: 0.12 }`（背景音乐默认关闭；开启时由 `audioEngine` 按 theme 合成 8–12s 循环音床）
- `game.sound.cues: Partial<Record<SfxCueId, { enabled?: boolean; gain?: number; pitchSemitones?: number }>> = {}`（仅存覆盖项，不重复整张参数表）
- `game.sound.unlockOnFirstGesture: boolean = true`；`game.sound.persistPreference: boolean = true`
- 偏好键：`localStorage` 的 `pixi-lowcode:audio:v1:<projectId>` 存 `{ muted, volume }`，读写 try/catch，不可用时退化为实例内存字段（R9）

### 3.13 课堂模式（默认不公开排名）

**一句话**：面向「教师单机大屏 + 全班」的课堂形态，默认 `leaderboard: 'off'`（不公开任何个人排名）；可选 `'top3'` / `'top5'` / `'selfOnly'`、小组模式（`teamMode` + `teams` 2–6 组）、匿名代号（`anonymousCode`）、按题型分级倒计时（`timerByType`）与大屏投影（`projectionMode`）。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | 设置即生效（以 §6.2.1 `ClassroomSettings` 为准，无 `mode` 字段）：`leaderboard !== 'off'` 时在 HUD / 结算展示前 3 / 前 5 / 仅本人名次；`teamMode = true` 时按 `teams` 聚合 Score / XP；`anonymousCode = true` 时以匿名代号替代姓名；`hostControls = true` 时主持模式可暂停 / 揭晓 / 跳过；`timerByType` 提供概念 / 计算 / 高阶的分级限时（节点 `behavior.timeLimitSec` 可覆盖） |
| 反馈形式 | 动画：小组榜条目滑入 240ms（DOM）；粒子：小组里程碑按 3.1 配方；音效：`star` / `badge`（按主题覆盖）；文字：小组名 + 前 3 名 + 本人 / 本组名次（`selfOnly` 仅显示本人）；布局：HUD 可折叠榜 / 名次条；不出现个人倒数、负分；`projectionMode` 下正文字号 ×1.15、粒子 ×0.6、音效 −3dB、震屏禁用、复音上限 8（§6.4.4 / §8.3） |
| 数值规则 | `leaderboard` 默认 `'off'`，可选 `'top3'` / `'top5'` / `'selfOnly'`；排名依据 `accuracyFirst = true`：先比首次正确率，再比正确题数，最后才比用时；`teamMode` 时 `teams` 2–6 组，以小组为计分单位；匿名代号不采集姓名；倒计时分级 `timerByType = { conceptSec: 30, calcSec: 60, advancedSec: 0 }`（0 = 不限时）；超时走 `QuestionSession` 的 `revealed{ reason: 'timeout' }`，不判失败、不扣分；政策依据：教育部及地方规定「不得用教育 App 公布学生成绩排名、不得与评优挂钩」；「班级优化大师」2023 年 6 月取消全部排名服务；CITE Journal 对 63 名职前教师的 ClassDojo 分析中 44% 提及羞耻 / 尴尬、40% 竞争 / 嫉妒、21% 隐私风险（合规提示在设置页固定显示，不设配置字段） |
| 代码落点 | `src/runtime/gameState.ts`（小组聚合与匿名代号，§6.4.1）、`src/runtime/hud.ts`（小组榜 / 名次条）、`src/runtime/results.ts`（小组结算）、`src/runtime/feedback.ts`、`src/runtime/audioEngine.ts`（投影模式 −3dB / 复音 8）、`src/shared/defaults.ts`、`src/shared/validation.ts`、`src/components/ProjectSettingsDialog.vue` |

**配置字段**（§6.2.1 `ClassroomSettings`）
- `game.classroom.leaderboard: 'off' ｜ 'top3' ｜ 'top5' ｜ 'selfOnly' = 'off'`
- `game.classroom.teamMode: boolean = false`；`game.classroom.teams: { id: Id; name: string }[] = []`（`teamMode` 时 2–6 组）；`game.classroom.anonymousCode: boolean = false`
- `game.classroom.accuracyFirst: boolean = true`；`game.classroom.timerByType: { conceptSec: number; calcSec: number; advancedSec: number } = { conceptSec: 30, calcSec: 60, advancedSec: 0 }`
- `game.classroom.hostControls: boolean = true`；`game.classroom.projectionMode: boolean = false`

### 3.14 主题包装与动效强度

**一句话**：用 6 个 `ThemePresetId`（`classroom` / `playful` / `calm` / `contrast` / `tech` / `custom`，其中 `custom` 为自定义、内置非 custom 预设 5 套）+ 可覆盖的颜色 / 圆角 / HUD 形态 / 动效强度倍率，让 20 套模板各有世界观而不改知识内核；主题令牌以 CSS 变量注入，导出内联、零 `url(`。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | 项目加载 / 进入页面时把 `game.theme` 写入 `.plc-root` 的 CSS 变量（由 `themePresets.ts` 生成，`--plc-hud-scale` 等变量由 §6.4.6 约定）；HUD / 结算 / 引导 / toast 统一读取变量；模板改造时按第 5 节的世界观选 preset 并微调 |
| 反馈形式 | 动画：`motionIntensity`（0–1.25）只缩放粒子数量、位移幅度与振幅（0 等同 off，>1 仅放大弹性与粒子，仍受上限约束），不改变首反馈 ≤100ms 与核心时长；`SFX_THEMES` 4 套音效主题（`standard` / `soft` / `playful` / `calm`）由主题映射；文字：HUD 形态 `hudStyle`（`pill` / `card` / `minimal`）；布局：圆角与间距随变量变化；导出时内联 CSS，不得出现 `url(` |
| 数值规则 | 6 个 `ThemePresetId`：`classroom` / `playful` / `calm` / `contrast` / `tech` / `custom`（R8）；`classroom` 默认令牌 `accent #1D5C54` / `accent2 #F4B740` / `surface #FFFFFF` / `text #16211F` / `radius 14` / `hudStyle 'pill'`；其余 4 套内置预设的令牌由 `src/shared/themePresets.ts` 的 `THEME_PRESETS` 给出（§6.1），`contrast` 用于投影 / 低视力（纯黑底白字 + 金色强调，≥7:1，§8.3）；`custom` 使用显式覆盖的 `accent` / `accent2` / `surface` / `text`；主题不得降低正文对比度：正文 ≥4.5:1、大字 ≥3:1、非文本 ≥3:1；`motionIntensity` 0–1.25（默认 1） |
| 代码落点 | `src/shared/themePresets.ts`（新建：`THEME_PRESETS` 与 6 个 `ThemePresetId` 的令牌 / 对比度注释）、`src/runtime/styles.ts`（CSS 变量与 `.plc-hud-*` / `.plc-results-*` / `.plc-guide-*`）、`src/runtime/hud.ts`、`src/runtime/results.ts`、`src/runtime/guide.ts`、`src/shared/validation.ts`（hex 小写化 + 枚举回退） |

**配置字段**（§6.2.1 `ThemeSettings`）
- `game.theme.preset: ThemePresetId = 'classroom'`（`'classroom' ｜ 'playful' ｜ 'calm' ｜ 'contrast' ｜ 'tech' ｜ 'custom'`）
- `game.theme.accent: string = '#1D5C54'`；`accent2: string = '#F4B740'`；`surface: string = '#FFFFFF'`；`text: string = '#16211F'`（均按 hex 小写归一）
- `game.theme.radius: number = 14`（0–40）；`game.theme.hudStyle: 'pill' ｜ 'card' ｜ 'minimal' = 'pill'`；`game.theme.motionIntensity: number = 1`（0–1.25）

### 3.15 性能降级与 reduced-motion 总闸

**一句话**：帧预算由 `PerformanceGovernor`（`src/runtime/perf.ts`）每帧采样、按 tier 0–3 自动降级，并与 `game.motion.level`（`auto` / `full` / `calm` / `off`，`respectSystem = true`）总闸共同决定动效强度；降级阈值、滞回与档位效果以 §6.4.9 与 §7.5 为唯一口径（R10）。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | `handleTick`（2126-2147）开头调用 `perf.sample(dtMs, rawDeltaMs)`，用 `performance.now()` 记录真实帧间隔，60 帧滑动窗口计算 `avgFrameMs` 与 `p95FrameMs`（每 30 帧计算一次）；`prefers-reduced-motion` 变化（`accessibility.ts:9-55`）、`?motion=`、`localStorage` 偏好（`pixi-lowcode:motion:v1:<projectId>`，R9）、`game.motion.level` 用户切换时经 `handleReducedMotionChange`（1024-1041）立即重算 `resolveMotionLevel(motion, systemReduced, userOverride)`；`visibilitychange`（597-600）调用 `perf.onVisibility(hidden)` 并暂停 ticker / 音频 |
| 反馈形式 | 动画：按 4.7 节映射表逐项替换；粒子按 tier 系数缩放；音效不受降级影响（静音单列）；文字：`?debug=perf` 显示 `.plc-perf-hud`（`z-index: 72`，等宽字体：fps / avg / p95 / tier / 活跃粒子 / 飘字 / 复音 / 首反馈 visual·sound ms / 本页入场总时长 / 最大转场时长 / 当前页循环数）；布局：无感（不弹提示）；`<html>` / `.plc-root` 写 `data-motion="full｜calm｜off"` |
| 数值规则 | 帧预算 16.7ms（60fps），低端目标 30fps（33.3ms）；降级：连续 2s `avg > 14ms` 或 `p95 > 16ms` → `tier = min(3, tier + 1)`；回升：连续 5s `avg < 11ms` → `tier = max(0, tier - 1)`；两次档位变化间隔 ≥2s；降级顺序固定：tier 1 分辨率 ×0.85 → tier 2 分辨率 ×0.7 + 粒子上限与单次爆发 ×0.6 + 飘字上限 ×0.75（`projectionMode` 下粒子再 ×0.6）→ tier 3 粒子 ×0.35 + 关闭动态滤镜（`applyFilters` 跳过 Blur / ColorMatrix）+ `app.ticker.maxFPS = 30`；初始档位：`hardwareConcurrency <= 4` 或 `deviceMemory <= 4` 或 `navigator.connection?.saveData === true` → 初始 tier 2，`?perf=low` → tier 2，`?perf=high` → tier 0，`window.__plcPerf.forceTier(n)` 运行时强制；上限：活跃粒子 ≤200、飘字 ≤12、每页循环 ≤3、复音 ≤12（投影 8）、动态 BlurFilter ≤2 / 页且半径 ≤8px、不做全屏模糊；`isRenderIdle`（2081-2096）连续 2 帧静止停 ticker（保留），但 `feedback.isBusy()`、`juice.isBusy()`、`guide.isBusy()`、`hud.isBusy()`、`transitions.isActive()` 任一为真时 `isRenderIdle` 为 false 且 `wakeTicker()`；`window.__plcPerf = { snapshot(), forceTier(n), reset() }` |
| 代码落点 | `src/runtime/perf.ts`（新建 `PerformanceGovernor`：`sample` / `getTier` / `forceTier` / `getResolutionScale` / `getParticleFactor` / `getFloatTextFactor` / `getMaxFps` / `filtersDisabled` / `setProjectionMode` / `onVisibility` / `snapshot` / `dispose`，§6.4.9）、`src/shared/gameRules.ts`（`resolveMotionLevel`，§6.3.1）、`src/runtime/accessibility.ts:9-55`、`src/runtime/player.ts`（`init` 230-314、`handleTick` 2126-2147、`handleVisibilityChange` 597-600、`handleResize` 2149-2186、`handleReducedMotionChange` 1024-1041、`destroy` 2350-2452）、`src/runtime/juiceFx.ts`、`src/runtime/styles.ts:534-543`、`src/shared/validation.ts` |

**配置字段**
- `game.motion.level: 'auto' | 'full' | 'calm' | 'off' = 'auto'`（`auto` = 跟随系统 `prefers-reduced-motion`：reduce → `calm`，否则 `full`）
- `game.motion.respectSystem: boolean = true`
- 阈值 / 档位参数来自 `game.perf`（`PerfSettings`，§6.2.1，默认 `enabled: true`；默认值见 §6.4.9 / §7.5），运行时可由 `PerformanceGovernor` 构造函数 `settings?: Partial<PerfSettings>` 覆盖
- 偏好键：`localStorage` 的 `pixi-lowcode:motion:v1:<projectId>`（`MotionLevel`，R9；不可用时内存降级）；URL 覆盖 `?motion=off｜calm`、`?perf=low｜high`、`?debug=perf`（优先级：URL > 本地偏好 > 项目设置，§8.6）

### 3.16 操作型节点事件化与完成度

**一句话**：热点、翻卡、标签页、步骤条、滑块、计时器、按钮不新增游戏化配置字段，而是把「揭晓 / 按下 / 计时」映射为 §6.5.1 已有的 `GameEvent`（`reveal` / `buttonPress` / `timerTick` / `timerEnd`），经 `GameSession.dispatch` 统一进入事件队列，供 `FeedbackDirector`、`Page.gameHooks` 与读屏消费。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | 热点点击、翻卡翻开、标签页切换等「揭晓类动作」→ `reveal{ nodeId }`；按钮按下 → `buttonPress{ nodeId, pageId }`；计时器最后 10 秒每秒 `timerTick{ nodeId, remainingMs }`、到点 `timerEnd{ nodeId }`；翻页类节点仍走既有交互；所有事件由 `player` / 视图经 `GameSession.dispatch` 派发（§6.5.1）；不新增 Action 联合、不新增 InteractionEvent、不新增 AnimationTrigger、不新增动画预设（§6.1） |
| 反馈形式 | 动画：节点既有交互保持（热点脉冲、翻牌 440ms 翻转、标签页 190ms 淡入）；粒子 / 飘字 / 音效按 `FeedbackDirector` 的 `reveal` / `buttonPress` / `timerTick` / `timerEnd` 配方；文字：计时器最后 10 秒心跳提示、到点「时间到」；布局：HUD / 页内状态由节点本身展示 |
| 数值规则 | 同一 `nodeId` 的重复 `reveal` / `buttonPress` 由 `FeedbackDirector` 的 `nodeId + event` 100ms 节流合并；收集类去重由模板变量承载（模板自定义探索变量如 `explore.*` 属于模板变量，不属于 `game.*`，R11）；完成度以 `GameSnapshot.requiredCompleted / requiredTotal` 与 `learningPath.nodes` 为准；计时器限时由节点 `behavior.timeLimitSec`（0 = 不限时）或 `classroom.timerByType` 给出，超时走 `QuestionSession` 的 `revealed{ reason: 'timeout' }`，不判失败、不扣分 |
| 代码落点 | `src/runtime/basicViews.ts:524-546`（热点）、`654-727`（翻牌）、`288-331`（按钮）、`src/runtime/tabsView.ts:205-260`、`stepperView.ts:273-321`、`sliderView.ts:204-284`、`timerView.ts:172-212`、`matchingView.ts:270-299`、`src/runtime/types.ts:11-26`（`RuntimeHooks` 仅新增 `reportOutcome`，不新增事件联合）、`src/runtime/gameState.ts` 的 `dispatch(GameEvent)` 与 `Page.gameHooks` 执行器（§6.5.1） |

**配置字段**
- 无新增节点字段；复用 `Page.gameHooks?: GameHook[]`（`{ id, event: 'correct' | 'wrong' | 'levelUp' | 'sessionEnd' | 'pathComplete', enabled, condition, actions }`，§6.2.4）、`behavior.timeLimitSec`（§6.2.2）与 `classroom.timerByType`（§6.2.1）

### 3.17 章节过场与关卡标牌（chapter，480ms）

**一句话**：`PageTransition.type === 'chapter'` 且 `Page.chapter.enabled` 时播放章节标牌：转场本体 `PageTransition.duration`（chapter 默认 480ms）+ `Page.chapter.holdMs`（默认 600ms，[0, 2000]），合计默认 1080ms；同一 chapter 页只播一次（重看不重播，R6）；`calm` 显示静态章节卡并停留 `holdMs`（可按任意键 / 点击立即跳过），`off` 不显示章节卡直接切页。

| 要素 | 规定 |
| --- | --- |
| 触发时机 | 当目标页 `PageTransition.type === 'chapter'` 且 `Page.chapter.enabled = true`（缺省 true）；进入该页时由 `TransitionDirector.begin` 播放；同一 chapter 页在本次会话内只播一次（重看不重播）；`type !== 'chapter'` 或 `Page.chapter.enabled = false` 时不显示 |
| 反馈形式 | 动画：章节卡 DOM `.plc-chapter`（在 `ui.root` 内，`z-index: 46`，`aria-hidden="true"`）：进入 280ms `easeOutBack`（y+24→0、scale 0.96→1）→ 停留 `holdMs`（默认 600ms）→ 退场 220ms `easeInCubic`；转场本体按 fade 处理（新页在最后 60% 从 0.15→1 淡入，§6.4.5）；粒子：0；音效：`chapter`（480ms，priority 2）；文字：`index / total` + `title` + `subtitle`（标题字号 ≥32 设计 px），同时 `.plc-sr-hud` 播报「第 2 章 光反应」；布局：全画布居中章节卡 |
| 数值规则 | 总时长 = `PageTransition.duration`（chapter 默认 480ms，`TRANSITION_SPECS.chapter.defaultDurationMs`）+ `Page.chapter.holdMs`（默认 600ms，[0, 2000]），默认合计 1080ms；`chapter` 的 `exitRatio = 0.25`、`enterEasing = easeOutCubic`、`exitEasing = easeInCubic`（§6.2.3）；`skipAfterMs = 300`（≥300ms 后 Esc / Space / Enter 可跳过）；`calm`：显示静态章节卡、停留 `holdMs`、可按任意键 / 点击立即跳过、无动画；`off`：不显示章节卡、直接切页；完整动效（`full` / `auto` 且系统未 reduce）：转场 480ms + 停留 `holdMs`（600ms）后可跳过 / 自动进入；小节结算通过 `game.results.trigger = 'page'` + `pageId` 指定页触发（§6.2.1），不使用 `chapterEnd` 枚举 |
| 代码落点 | `src/runtime/transitions.ts`（新建 `TransitionDirector`：`begin` / `advance` / `skip` / `canSkip` / `interrupt` / `isActive` / `activeElapsed` / `dispose`，章节卡在 `begin` 内渲染，§6.4.5）、`src/runtime/player.ts`（`gotoPage` 1437-1500、`handleTick` 2126-2147、`handleKeyDown` 2188-2327 的 2240 前插入跳过、`destroy` 2350-2452）、`src/shared/transitionOptions.ts`（`TRANSITION_SPECS` 与 `TRANSITION_OPTIONS` 加 `chapter`）、`src/shared/types.ts`（`TransitionType` 增 `'chapter'`、`Page.chapter?: ChapterCard`，§6.2.3）、`src/shared/validation.ts`（`normalizeChapterCard`、`TRANSITION_TYPES`）、`src/runtime/styles.ts`（`.plc-chapter`） |

**配置字段**
- `PageTransition.type: TransitionType`（13 种 + `'chapter'`）；`PageTransition.duration: number`（0–10000）；`PageTransition.easing: EasingName`；`PageTransition.exitRatio?: number`（0.25–0.4，缺省取 `TRANSITION_SPECS[type].exitRatio`，仅原数据显式存在时写入规范化结果）
- `Page.chapter?: ChapterCard = { enabled: boolean = true; index: string（≤4 字符）; total: string（≤4 字符）; title: string（≤12 字）; subtitle: string（≤24 字）; holdMs: number = 600（0–2000） }`

---

## 4. 动效与转场清单

**通用约定**：① 全文时长单位 ms；② 缓动名沿用 `src/shared/animation.ts:92-130` 已有枚举（easeOutCubic / easeInCubic / easeInOutCubic / easeOutBack / easeOutElastic / easeOutBounce / easeInOutSine 等），不新增动画预设（§6.1）；③ 除特别注明外，全部动效都受 3.15 节总闸（`game.motion.level`）与 4.7 节映射表约束；④ 所有反馈 / 转场 / 结算在 `deactivateCurrent`、`restart`、`destroy` 时必须强制复位（`feedback.clear`、`juice.clear`、`guide.clear`、`results.close`、`transitions.dispose`），避免串页；⑤ 数值一律以 §6.2.3 / §6.3 / §6.4 为准，下述 `player.ts` 行号为当前工作树核实值。

### 4.1 页面转场

#### 4.1.1 13 种 TransitionType 的语义默认时长与退出段

`PageTransition` 只有 `type / duration / easing / exitRatio?`（§6.2.3），没有自造的语义名表，转场一律写成「`type` + 预设时长」；`exitRatio` 含义：整段转场 `duration` 内，旧页退出段占 `duration × exitRatio`（默认 0.3–0.35，范围 0.25–0.4，即退出段比进入段短 60–75%）；进入段自 `duration × exitRatio × 0.5` 起（与退出段重叠 50%，§6.4.5）。缺省 `exitRatio` 按 `TRANSITION_SPECS[type].exitRatio` 取值；`DEFAULT_TRANSITION`（fade 420ms easeInOutCubic）保持不变以兼容现有测试与项目；`TRANSITION_SPECS` 是语义默认建议值（编辑器在切换类型且旧时长等于旧类型默认值或 420 时自动带入），运行时始终以页面存储的 `duration` 为准。

| TransitionType | 分组 | 默认时长 | 进入缓动 / 退出缓动 | exitRatio | 退出 / 进入表现（§6.4.5） | 适用场景 | calm / off |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `none` | basic | 0 | linear / linear | 0.3 | 立即切换 | 同页状态切换、调试 | 0ms |
| `fade` | basic | 260 | easeOutCubic / easeInCubic | 0.35 | 旧页 `alpha = 1 − pOld`，新页 `alpha = pNew` 交叉淡入 | 常规续页、无方向关系、结算返回、回看 | calm 150ms fade；off 0ms |
| `slideLeft` | directional | 300 | easeOutCubic / easeInCubic | 0.30 | 新页自右进（`width × (1 − pNew)`）；旧页整页左移出（`−width × pOld`） | 同章节下一页、线索推进 | calm 150ms fade；off 0ms |
| `slideRight` | directional | 300 | easeOutCubic / easeInCubic | 0.30 | 新页自左进；旧页整页右移出 | 返回上一页、回看 | calm 150ms fade；off 0ms |
| `slideUp` | directional | 300 | easeOutCubic / easeInCubic | 0.30 | 新页自下进；旧页整页上移出 | 纵向流程下一步 | calm 150ms fade；off 0ms |
| `slideDown` | directional | 300 | easeOutCubic / easeInCubic | 0.30 | 新页自上进；旧页整页下移出 | 纵向返回 | calm 150ms fade；off 0ms |
| `push` | directional | 320 | easeOutCubic / easeInCubic | 0.30 | 新页自右进 + 旧页整页左移出 | 同层关卡间推进 | calm 150ms fade；off 0ms |
| `zoom` | spatial | 380 | easeOutCubic / easeInCubic | 0.30 | 沿用现有 centered 变换，缩放拆成 old 退出与新入两段 | 进入关卡 / 实验室 / Boss / 模拟 | calm 150ms fade；off 0ms |
| `flip` | spatial | 360 | easeOutCubic / easeInCubic | 0.30 | 沿用现有 centered 变换，旋转拆成 old 退出与新入两段 | 仅展馆 / 演示类；课堂默认禁 | calm 150ms fade；off 0ms |
| `cube` | spatial | 400 | easeOutCubic / easeInCubic | 0.32 | 沿用现有 centered 变换；不做真 3D 透视 | 仅展馆 / 演示；课堂默认禁 | calm 150ms fade；off 0ms |
| `wipe` | mask | 360 | easeOutCubic / easeInCubic | 0.30 | 旧页不动，新页遮罩按 `pNew` 展开（遮罩 `prepare` 预建一次） | 章节转折、检测、主题转变 | calm 150ms fade；off 0ms |
| `circle` | mask | 360 | easeOutCubic / easeInCubic | 0.30 | 旧页不动，新页圆遮罩按 `pNew` 展开 | 从热点 / 答案锚点展开 | calm 150ms fade；off 0ms |
| `blinds` | mask | 360 | easeOutCubic / easeInCubic | 0.30 | 旧页不动，新页遮罩按 `pNew` 展开（不每帧重建路径） | 仅展馆 / 演示；课堂默认禁 | calm 150ms fade；off 0ms |
| `chapter` | chapter | 480 | easeOutCubic / easeInCubic | 0.25 | 转场本体按 fade（新页从 0.15→1 在最后 60% 淡入）+ DOM 章节卡（见 4.1.3） | 进入新章节 / 学习路径节点 | calm 静态章节卡 + holdMs；off 不显示章节卡、0ms 切页 |

- **转场数学（§6.4.5）**：`total = max(1, config.duration)`（`none` 或 `duration <= 0` 不做）；`exitRatio = clamp(config.exitRatio ?? TRANSITION_SPECS[type].exitRatio, 0.25, 0.4)`；旧页退出 `pOld = ease(exitEasing, clamp(t / exitRatio))` 在 `t ∈ [0, exitRatio]` 完成；新页进入 `pNew = ease(enterEasing, clamp((t − exitRatio × 0.5) / (1 − exitRatio × 0.5)))`；`fade`：旧页 `alpha = 1 − pOld`、新页 `alpha = pNew`；`slide` / `push`：旧页位移 `−width × pOld`（按方向）、新页位移 `width × (1 − pNew)`；`zoom` / `flip` / `cube`：沿用现有 centered 变换，缩放 / 旋转拆成 old 退出与新入两段；`wipe` / `circle` / `blinds`：旧页不动，新页遮罩按 `pNew` 展开（遮罩在 `prepare` 预建一次，不重建）；`chapter`：转场本体按 `fade` 处理（新页从 0.15→1 在最后 60% 淡入），另叠加 DOM 章节卡。
- **全篇收敛目标**：每套模板普通转场 ≤3 种（常规 `fade`、同章 `slide`、关卡 `zoom` / `chapter`），删除逐页轮换的 cube / blinds / flip / circle / push（仅 `component-gallery` 可保留 flip / cube 作为演示内容）。
- **镜头运动约束（镜头感）**：允许的「镜头」只有两类——① `zoom` 语义的整页推近（380ms，easeOutCubic，旧页退出 / 新页进入）；② 节点级 `flash` 高亮 80–120ms（§6.2.1 `feedback.flash`）。页面级 focus / dim 不作为本轮配置字段（§6.2.1 无对应字段）；禁止整页持续漂移、滚动劫持、多轴旋转、景深模拟与动态模糊；`flip` / `cube` 不做真 3D 透视（只用现有 scaleX / skewY 近似），`calm` 下统一降级为 150ms fade。
- **可中断与跳过（§6.4.5）**：`skipAfterMs = 300`，`canSkip()` 在 `activeElapsed() >= 300` 时为真；`handleKeyDown`（2188-2327）在 `if (this.pending) return;`（2240）之前插入 `if (this.pending && this.transitions.canSkip() && (event.key === 'Escape' || event.key === ' ' || event.key === 'Enter')) { event.preventDefault(); this.transitions.skip(); return; }`；`step()`（1709）与 `gotoPage`（1437）里原来的 `if (this.pending) this.completeTransition(false)` 改为 `this.transitions.interrupt()`；`skip()` 立即写终态并 `onActivated`（复用 `finishActivation` 1336-1358），保证可中断、可跳过、跳过必恢复输入、焦点与计时；转场开始即播报（`announce` / `updateAccessiblePageSummary` 1043-1073）到目标页。
- **事件**：转场开始时发 `transitionStart{ from, to, transitionType }`、结束时发 `transitionEnd{ to }`（§6.5.1）。
- **代码落点**：`src/runtime/transitions.ts`（新建：`TransitionDirector`，`begin / advance / skip / canSkip / interrupt / isActive / activeElapsed / dispose`）、`src/runtime/player.ts:1437-1500, 1516-1542, 1544-1664, 1667-1683, 1685-1707, 2240`（迁移 `TransitionState` 57-67、`prepareTransition`、`applyTransitionVisual`、`clearTransitionMasks`、`completeTransition` 到 `transitions.ts`）、`src/shared/types.ts:861-880`（`TransitionType` 增 `'chapter'`、`PageTransition.exitRatio`）、`src/shared/transitionOptions.ts`（`TRANSITION_SPECS`、`TRANSITION_OPTIONS` 加 `chapter`）、`src/shared/validation.ts:82-96, 1084-1091`、`src/shared/defaults.ts:90-94`、`src/components/editor/inspector/PagePropsEditor.vue:191-210`（类型 + 时长 + 缓动 + exitRatio 输入）

#### 4.1.2 转场期间的读屏、焦点与输入规则

| 阶段 | 输入 | 读屏 | 旧页 | 新页 |
| --- | --- | --- | --- | --- |
| 0–300ms | `canSkip()` 为 false：Esc / Space / Enter 不触发跳过；新的 `gotoPage` 调 `interrupt()` 结束当前转场 | `begin` 的 `announce` 与 `updateAccessiblePageSummary` 切到目标页摘要 | 走退出段（`duration × exitRatio`，`pOld`） | 开始入场（`next.animator.start()` 与 `notifyEnter()` 1479-1480 / 1495-1496） |
| 300ms–结束 | Esc / Space / Enter（及 `S` 键）→ `skip()` 落终态；新 `gotoPage` → `interrupt()` | 保持目标页摘要 | 退出段结束即释放（`old.scene.destroy()` 1492 / 1699） | 继续入场 |
| 结束 | 正常交互 | 播报页内状态（摘要） | 已释放 | `finishActivation`（1336-1358）并回调 `onActivated` |

#### 4.1.3 章节过场（chapter，480ms）与关卡标牌 / 幕间

R6 口径：转场总时长 = `PageTransition.duration`（chapter 默认 480ms，转场本体）+ `Page.chapter.holdMs`（默认 600ms，[0, 2000]，可配），合计默认 1080ms；只有 `Page.chapter.enabled` 且 `transition.type === 'chapter'` 时显示；同一 chapter 页只播一次（重看不重播）；`calm` 显示静态章节卡并停留 `holdMs`（可按任意键 / 点击立即跳过，无动画）；`off` 不显示章节卡直接切页；完整动效（`full` / `auto` 且系统未 reduce）→ 转场 480ms + 停留 `holdMs`（600ms）后可跳过 / 自动进入。

| 时间 | 内容 | 动效（§6.4.5） | 音效 | 可跳过 |
| --- | --- | --- | --- | --- |
| 卡片进入 280ms | 章节卡 `.plc-chapter`（`index / total` + `title` + `subtitle`，标题 ≥32 设计 px） | y+24→0、scale 0.96→1，`easeOutBack` 280ms | `chapter`（480ms，priority 2） | ≥300ms 后可跳过 |
| 停留 `holdMs`（默认 600ms） | 章节卡保持；同时转场本体按 fade 推进（新页在最后 60% 从 0.15→1 淡入） | 无额外位移 | 无 | Esc / Space / Enter 可跳过；同一 chapter 页只播一次 |
| 卡片退场 220ms | 章节卡淡出 | `easeInCubic` 220ms | 无 | 立即落终态 |
| 之后 | 进入页面并执行 `Page.beat` 入场 | — | — | — |
| `calm` 降级 | 静态章节卡，停留 `holdMs` | 无动画（无位移 / 缩放） | 无 | 任意键 / 点击立即跳过 |
| `off` 降级 | 不显示章节卡，直接切页 | 0ms 直达 | 无 | — |

- **时长说明**：`TRANSITION_SPECS.chapter = { group: 'chapter', defaultDurationMs: 480, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.25 }`；总时长按 `duration + holdMs`（默认 480 + 600 = 1080ms，§6.4.5）；`Page.chapter.holdMs` 默认 600（0–2000）。
- **幕间 / 小节结算**：不再使用 `chapterEnd` 枚举；小节结算通过 `game.results.trigger = 'page'` + `pageId` 指定页触发（§6.2.1 `ResultsSettings`），各幕时长按 `results.acts` 配置；全屏庆祝遵循 R4（每课最多一次，首次打开结算时播放）。
- **代码落点**：`src/runtime/transitions.ts` 的 `begin` 内渲染 `.plc-chapter`（在 `ui.root` 内，`z-index: 46`，`aria-hidden="true"`，同时用 `.plc-sr-hud` 播报「第 2 章 光反应」）；`src/runtime/player.ts`（`gotoPage` 1437-1500、`handleTick` 2126-2147）；`src/shared/transitionOptions.ts`、`src/shared/types.ts`（`Page.chapter?: ChapterCard`）、`src/shared/validation.ts`（`normalizeChapterCard`）；`src/components/editor/inspector/PagePropsEditor.vue` 的「章节过场」分区（index / total / title / subtitle / holdMs）。

### 4.2 节点入场按拍编排

#### 4.2.1 拍、角色与三种编排模式

`Page.beat.enabled = true` 时由 `src/shared/choreography.ts` 的 `compileBeatSchedule(nodes, beat, opts)` 把 `trigger === 'enter'` 的现有片段编译为 `BeatTimeline`（§6.3.3）；`beat.enabled = false` 或缺省时 `resolveEnterSchedule` 回退现有 `scheduleEnterClips`（`animation.ts:429-464`），旧行为逐字节不变。

| 概念 | 规定（§6.3.3） |
| --- | --- |
| 分拍 | 按 `flattenNodes`（`animation.ts:403-410`）文档顺序遍历 `enabled && trigger === 'enter'` 的片段；`startMode === 'delay'` 且 `delay` 与当前拍锚点差 ≥1ms 时开新拍，锚点 = `delay`；`afterPrev` / `withPrev` 一律并入当前拍（把「afterPrev + 80ms」长链压成一拍错峰） |
| 角色 | `role: 'hero' ｜ 'support' ｜ 'ambient'`；hero 由 `heroNodeIds` 指定，缺省取拍内首个片段，固定 `orderInBeat = 0`；其余按文档顺序；ambient 只做 opacity / 极小位移 |
| 拍内错峰 | `start = anchor + min(orderInBeat, maxStaggerItems) × staggerMs`；同拍超过 `maxStaggerItems`（默认 6，[2,12]）的条目共享最后一个起点；`staggerMs` 默认 50（30–80） |
| 单段钳制 | `effectDurationMs = clamp(clip.duration, segmentMinMs, segmentMaxMs)`，默认 100–450ms（[60,200] / [250,800] 可配）；`schedule` 中给 `{ ...clip, duration: effectDurationMs, delay: 0, startMode: 'delay' }` 浅拷贝，原 `clip` 不变 |
| 拍间关系 | `PageBeat` 无 `holdMs` 字段；需要「拍间呼吸」时由作者通过下一拍的 `delay` 锚点表达（例如下一拍 `delay` 多 100–200ms 即形成拍间停顿） |
| 退场 | `compileExitSchedule` 取入场轨道逆序重新排布：`start` 从 0 起按 `staggerMs × 0.6`（默认 50 × 0.6 = 30ms）递增，`duration = effectDurationMs × exitAcceleration`（默认 0.65） |
| 确定性采样 | `sampleBeatTimeline(timeline, timeMs)` 只依赖 `timeline` 与 `timeMs`，同一 timeMs 多次调用结果相等，越界返回终态 `done: true, progress: 1`；`collectBeatCues(timeline, fromMs, toMs)` 采集半开区间 `(fromMs, toMs]` 的 cue 用于音效同帧对齐 |
| 动效档位 | `calm` / `off` 返回 `immediate: true` 且 `tracks = []`，播放器沿用 `finishEntrancesImmediately()`（`animator.ts:272-295`） |

**编排原则**：每页 2–3 拍（主焦点 → 支撑 → 细节）；每拍恰好 1 个 hero，support 若干，ambient 只做 opacity / 极小位移；同屏同时运动的元素 ≤1/3；拍内错峰 30–80ms（默认 50）；单段 100–450ms；首屏（首拍）完成时间 ≤ `firstScreenBudgetMs`；关键结论后留 100–450ms 停顿（用下一拍 `delay` 或 `Page.guide` 的 `afterMs` 步骤表达）；教学页 3 拍、产品 / 汇报页 2 拍。

| 编排模式 | 用途 | 起始差 / 起点 | 时长 | 每拍数量 |
| --- | --- | --- | --- | --- |
| `simultaneous` 同时 | 同一语义事件（按钮 + 标签、图标 + 计数、成功反馈） | 同起点（≤33ms，上限 50ms） | 150–300ms | 1 组 |
| `sequence` 顺序 | 因果 / 推导 / 流程 / 状态依赖 | 下一段在前一段 60–80% 处启动（重叠 20–40%） | 单段 200–400ms，3 段链 400–800ms，链尾停顿 100–200ms | 每拍 ≤3 段 |
| `stagger` 错峰 | 并列卡片、列表、网格、图上节点 | `start_i = anchor + min(i, maxStaggerItems) × step` | 单段 100–450ms | 同拍错峰上限 `maxStaggerItems`（默认 6，[2,12]），超出者共享最后一个起点 |

#### 4.2.2 `Page.beat` 字段与预算封顶公式

| 字段 | 类型 / 默认 | 范围 | 说明 |
| --- | --- | --- | --- |
| `Page.beat.enabled` | `boolean = false` | — | false / 缺省时完全走旧的 `scheduleEnterClips`（`animation.ts:429-464`），`animation.test.ts:590-700` 不受影响 |
| `Page.beat.staggerMs` | `number = 50` | 30–80 | 同拍内相邻条目的错峰步长 |
| `Page.beat.firstScreenBudgetMs` | `number = 800` | 300–2000 | 首屏（首拍）完成预算；超出时自动压缩步长与单段时长 |
| `Page.beat.exitAcceleration` | `number = 0.65` | 0.6–0.75 | 退场单段时长相对入场的倍率（退场比入场短 35%） |
| `Page.beat.maxStaggerItems?` | `number = 6` | 2–12 | 同拍最多错峰条目数，超出者共享最后一个起点 |
| `Page.beat.segmentMinMs?` | `number = 100` | 60–200 | 单段入场时长下限（仅影响编排计算，不改写 clip.duration 存储值） |
| `Page.beat.segmentMaxMs?` | `number = 450` | 250–800 | 单段入场时长上限 |
| `Page.beat.heroNodeIds?` | `Id[]` | — | 焦点节点（hero）：默认取本页首个有入场片段的节点；hero 先入、support 后入 |
| 常量 `BEAT_DEFAULTS` | `{ staggerMs: 50, firstScreenBudgetMs: 800, exitAcceleration: 0.65, maxStaggerItems: 6, segmentMinMs: 100, segmentMaxMs: 450 }` | — | `src/shared/choreography.ts` 导出（§6.3.3） |

**预算封顶公式（`compileBeatSchedule`，§6.3.3）：**

```text
n = 同拍参与错峰的项数
start_i = anchor + min(i, maxStaggerItems) × staggerMs
maxEnd = max_i(start_i + effectDurationMs_i)
若 anchor === 0 且 maxEnd > firstScreenBudgetMs（默认 800）：
    step = clamp(floor((firstScreenBudgetMs − maxDur) / max(1, n − 1)), 15, staggerMs)
    其中 maxDur = max_i(effectDurationMs_i)；用压缩后的 step 重算 start_i
    仍超出 → 继续压缩 effectDurationMs（不低于 segmentMinMs = 100ms），标记 budgetCapped，penalties += 'budget-capped'
退场：取入场 track 逆序，start 从 0 起每项递增 staggerMs × 0.6（默认 30ms），duration = effectDurationMs × exitAcceleration（默认 0.65）
达标条件：max_i(start_i + effectDurationMs_i) ≤ firstScreenBudgetMs
```

**示例（首屏预算 800ms，`maxStaggerItems = 6`）：**

| 场景 | n | 最大单段 `maxDur` | `staggerMs` | 计算 step | 各项起点 | 末项结束 | 是否达标 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 标题 + 3 张支撑卡（hero 360ms，support 300ms） | 4 | 360 | 50 | `min(50, floor((800−360)/3)=146) = 50` | 0 / 50 / 100 / 150 | `max(360, 150+300) = 450` | ✔ ≤800 |
| 6 项卡片（hero 450ms，support 450ms） | 6 | 450 | 80 | `clamp(floor((800−450)/5)=70, 15, 80) = 70` | 0 / 70 / 140 / 210 / 280 / 350 | `350 + 450 = 800` | ✔ 压缩步长后 ≤800（penalty `stagger-compressed`） |
| 8 项列表（hero 400ms，support 300ms） | 8 | 400 | 60 | 不压缩（`maxStaggerItems = 6`，1–6 项按 60 递增，第 7、8 项共享 `6×60 = 360`） | 0 / 60 / 120 / 180 / 240 / 300 / 360 / 360 | `max(400, 360+300) = 660` | ✔ ≤800 |
| 退场（6 项，单段 450ms，`staggerMs = 80`） | 6 | — | 退场错峰 = `staggerMs × 0.6 = 48` | 逆序：首项 0，之后每项 +48ms | 0 / 48 / 96 / 144 / 192 / 240 | `240 + 450×0.65 = 532.5` | ✔ 退场 532.5 < 入场 800 |

- **判定与编排约定**：hero 必须是「当前页知识目标相关」的元素（标题 / 核心问题 / 主交互），禁止把装饰当 hero；同屏同时运动的元素 ≤1/3；编辑器 `PagePropsEditor.vue` 的「节奏编排」分区实时提示 `compileBeatSchedule` 的「首屏 Xms / 总时长 Yms / 是否超预算」（超 800ms 告警）；`beat.enabled = false` 时 `compileBeatSchedule` 返回 `enabled: false`、旧 `scheduleEnterClips` 原样运行；`BeatTimeline` 字段（`enabled / tracks / beats / totalMs / firstScreenMs / budgetCapped / penalties / immediate / schedule`）见 §6.3.3。
- **代码落点**：`src/shared/choreography.ts`（新建：`compileBeatSchedule`、`sampleBeatTimeline`、`collectBeatCues`、`compileExitSchedule`、`resolveEnterSchedule`、`BEAT_DEFAULTS`，§6.3.3）、`src/shared/animation.ts:429-464`（保留原函数，`resolveEnterSchedule` 回退到它）、`src/runtime/animator.ts`（`isBusy` 193-198、`scheduleOverride` 消费编译轨道）、`src/runtime/player.ts`（`finishActivation` 1336-1358、`handleTick` 2126-2147）、`src/stores/editor.ts:294-302` 的 `scheduleItems` / `timelineDuration` 改用 `resolveEnterSchedule`、`src/components/editor/inspector/PagePropsEditor.vue:84-105, 191-210`、`src/components/editor/TimelinePanel.vue`（36 / 105 行用 `store.scheduleItems`，自动反映错峰结果）。

### 4.3 强调与循环动效

#### 4.3.1 交互态反馈

数值以 §6.3.5 配方与 §6.4.3 `JuiceFx` 为准；`JuiceFx.elastic` 只写 `view.fxScale`（不改 `root.scale`，以免与 `PageAnimator.applyNodeState` 的 `root.scale.set(state.scaleX, state.scaleY)` 互相覆盖；`applyNodeState` 改为 `root.scale.set(state.scaleX * fx, state.scaleY * fx)`，`fx = view.fxScale ?? 1`）。

| 名称 | 触发 | 数值（§6.3.5 / §6.4.3） | 用途 | 代码落点 | calm / off |
| --- | --- | --- | --- | --- | --- |
| 按压 `buttonPress` | 按钮按下 / 选项按下 | 弹性 ×1.05、120ms；cue `click` | 游戏化按钮 / 选项 | `juiceFx.elastic` + `feedback.ts` | calm 弹性 0，保留 150ms 高亮；off 保留高亮或直接切换 |
| 首答正确 | `questionCorrect`（firstTry） | 弹性 ×1.14、210ms；`flash` 高亮 80–120ms；粒子 spark 16、600ms、360° | 选项 / 输入框 / 连线 | `feedback.ts` 的 `correct` 配方 | calm 弹性 0；off 直接切换 |
| 重试答对 | `questionCorrect`（非首答） | 弹性 ×1.10、180ms；粒子 spark 8、600ms | 同上 | `feedback.ts` | 同上 |
| 答错 | `questionWrong` | 节点抖动 80ms + 高亮 120ms；弹性 ×0.94 回弹 180ms | 选项 / 输入框 / 连线 | `juiceFx` + 视图 | calm 无位移；off 只变色 |
| 连击 3 / 6 / 9 | `comboMilestone` | 弹性 ×1.14 / ×1.14 / ×1.18，210 / 210 / 250ms；粒子 16 / 24 / 32 | 连击角标 / Toast | `feedback.ts` | calm 无弹性；off 静态 |
| 升级 | `levelUp` | 弹性 ×1.18、250ms；粒子 confetti 32、720ms | HUD 等级徽章 | `feedback.ts` | calm 无弹性 |
| 星级（逐颗） | 结算 `stars` 幕 | 单颗 pop 220ms、间隔 300ms（R5）；弹性 ×1.14、210ms；粒子 spark 16、600ms | 结算星 | `results.ts` + `feedback.ts` | calm 一次全显 |
| 徽章 | `badgeEarned` | 弹性 ×1.18、250ms；粒子 spark 32、720ms | 徽章 toast / 徽章墙 | `feedback.ts` | calm 无弹性 |
| 路径完成 | `pathNodeComplete`（配方事件名 `pathComplete`） | 弹性 ×1.14、210ms；粒子 spark 16、600ms；cue `unlock` | HUD 路径 / toast | `feedback.ts` | calm 无弹性 |
| 引导气泡 | `guideSay` | 弹性 ×1.06、140ms；cue `guide` | 气泡弹出 | `guide.ts` / `feedback.ts` | calm 150ms 淡入；off 静态 |
| 节点高亮 `flash` | 判对 / 判错 / 揭示 / 徽章 | 80–120ms 描边或提亮，不做全屏白闪；`feedback.flash = true` | 目标节点 | `juiceFx.flash(view, color, durationMs)` | calm 保留 150ms 高亮；off 保留高亮或直接切换 |
| 揭示 | `reveal` | 粒子 ring 10、600ms；cue `reveal` | 答案 / 翻牌 / 热点揭晓 | `feedback.ts` | calm 粒子 0 |
| 提示 | `hint` | cue `hint`；提示区更新 | 提示卡 | `feedback.ts` | 同左 |
| 焦点可见 | Tab / 方向键聚焦 | 2px 实线 accent + 2px offset（对比度 ≥3:1） | 所有新 DOM 控件 | `styles.ts` `:focus-visible` | 保留（非运动） |

#### 4.3.2 环境循环与停顿

- 循环动画只使用现有动画片段的 `repeat` / `yoyo` 语义，不新增动画预设（§6.1）；每页循环 ≤3 个（§7.2），超出由 `validateGameSettings` 告警。
- 每页循环 ≤3 的原因：`PageAnimator.isBusy`（`animator.ts:193-198`）对 `repeat: -1` 的入场实例返回 true（入场实例永不 done），循环会让 ticker 常亮（§7.4）；静止 2 帧停 ticker 的现有机制保留；`calm` / `off` 下不启动循环（停在终态 / 静态帧，§8.1）；`tier 3` 时 `app.ticker.maxFPS = 30`（§6.4.9），仅循环动画的页面也受此节流。
- 反馈 / 粒子 / 飘字 / 震屏 / 引导打字 / HUD 数字滚动 / 转场活跃时，`isRenderIdle`（2081-2096）返回 false 并 `wakeTicker()`（2110-2120），否则会被冻结在中间帧（§7.4、§6.4.10）。
- 热点脉冲、计时器心跳等沿用各视图现有实现（`basicViews.ts:531-546`、`timerView.ts:172-212`），不新增字段；`timerTick` 在最后 10 秒每秒 1 次、到点 `timerEnd`。
- HUD 数字滚动用 `xpRollDurationMs`（§6.3.1）、进度条填充 320ms `easeOutCubic`、引导打字机 28 字/秒（0 关闭逐字）见 3.4 / 3.8 / 3.10。

### 4.4 反馈手感配方表

首反馈预算：`firstFeedbackBudgetMs = 100`、`visualBudgetMs = 85`、`soundBudgetMs = 70`（`FeedbackDirector` 在 dispatch 时打 `performance.mark('plc-feedback-start')`，在首帧 spawn 时打 `plc-feedback-visual`，在 `audioEngine.play` 调度时打 `plc-feedback-sound`，`?debug=perf` 显示差值）；同一 `nodeId + event` 100ms 内合并（`feedback.throttleMs`）；同一帧最多 1 个主事件进入视觉通道，连续同通道事件按 80–120ms 错峰；`a11y` 只对里程碑事件写 `.plc-sr-hud`，节流 ≥400ms；`feedback.enabled = false` 时 `resolveFeedbackRecipe` 返回 null。下表为 §6.3.5 `auto` 分档默认值（`projectionMode` 下粒子 ×0.6、音效 −3dB、震屏禁用；`intensity` 可整体降 / 升档）。

| 事件 | 档位 | 粒子 | 飘字 | 弹性 | 屏震（默认关） | 音效 | HUD / 播报 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `correct`（首答） | medium | spark 10–20（默认 16）、360°、600ms | 600ms、上浮 44px、✓ +XP | ×1.14、210ms | trauma 0.35 / 10px | `correct` | 更新 XP / 连击；播报节流 |
| `correct`（重试答对） | light | spark 8、600ms | 600ms、上浮 44px | ×1.10、180ms | trauma 0.18 / 4px | `correct`（gain ×0.8） | 更新进度 |
| `wrong` | light | 0（仅节点抖动 80ms + 高亮 120ms） | 600ms、上浮 36px、✗ 再想想 | ×0.94 回弹、180ms | 0 | `wrong` | 播报提示 / 剩余次数 |
| `hint` | light | 0 | — | — | 0 | `hint` | 提示区更新 + 读屏 |
| `reveal` | medium | ring 10、600ms | — | — | 0 | `reveal` | 揭示答案与解析 |
| `combo` 3 / 6 / 9 | medium | 16 / 24 / 32（重档 30–40） | 720 / 720 / 900ms、上浮 52 / 52 / 60px | ×1.14 / 1.14 / 1.18、210 / 210 / 250ms | 0.35 / 0.5 / 0.5；10 / 14 / 18px | `combo3` / `combo6` / `combo9` | 连击 Toast + 里程碑播报 |
| `levelUp` | heavy | confetti 32、720ms | 900ms、上浮 60px | ×1.18、250ms | 0.5 / 18px | `levelUp` | 等级 Toast + 播报「升级到 Lv.n」 |
| `star` | medium | spark 16、600ms | — | ×1.14、210ms | 0 | `star` | 结算内，不重复播报 |
| `badge` | heavy | spark 32、720ms | 900ms | ×1.18、250ms | 0.5 / 18px | `badge` | 徽章 Toast + 播报 |
| `pathComplete`（对应 `pathNodeComplete`） | medium | spark 16、600ms | 720ms | ×1.14、210ms | 0 | `unlock` | 路径进度更新 + 播报 |
| `complete` / `resultsOpen` | heavy | confetti 40–60（首次结算一次）、1000ms | — | — | 0 | `resultsOpen` / `complete` | 结算覆盖层 + 播报 |
| `buttonPress` | light | 0 | — | ×1.05、120ms | 0 | `click` | — |
| `pageEnter` | light | 0 | — | — | 0 | `transition`（仅发生转场时） | 复用 `.plc-sr-status` |
| `chapter` | medium | 0 | — | — | 0 | `chapter` | 章节卡 + 播报 |
| `timerTick` / `timerEnd` | light / medium | 0 / 0 | — / — | — / — | 0 | `timerTick` / `timerEnd` | 最后 10 秒 tick |
| `guide` | light | 0 | — | ×1.06、140ms | 0 | `guide` | 气泡文本进读屏 |
| `skip` | light | 0 | — | — | 0 | `skip` | — |

**配方约束**：① 同一事件只能选一档（`light / medium / heavy`），由 `src/shared/feedbackPresets.ts` 的 `FEEDBACK_RECIPES` 定义，节点只上报事件与 attempt，不自己选粒子数；② 三档粒子数（轻 6–8 / 中 10–20 / 重 30–40）默认取 8 / 16 / 32，同屏活跃粒子 ≤200、飘字 ≤12（`JuiceFx` 池上限与 `FeedbackDirector` 丢弃策略共同保证）；③ 飘字 600–900ms（配方 600 / 720 / 900ms）、上浮 36–60px（`wrong` 36px、`correct` 44px、连击 52 / 52 / 60px、`levelUp` / `badge` 60px，`easeOutCubic`，末 30% 淡出）、同屏 ≤12；④ 屏震默认关（`screenShake.enabled = false`），开启时 `shake = trauma² × 0.7`、`maxOffsetPx` 4–18、`decayPerSec` 1.2，只改 `world.position`、不震 HUD / 飘字，绝不做每答必震；⑤ `flash` 80–120ms 节点高亮，不做全屏白闪；⑥ `calm` 列：粒子 0、飘字改为 `static`（150ms 淡入淡出、不位移）、震屏 0、弹性 0；`off` 全部为 0 且不生成节点；⑦ `JuiceFx` 粒子池 220（200 活跃 + 20 余量），初速 200–400 设计 px/s、重力 600–1200 px/s²、阻尼 0.98/帧、旋转 ±180–360°/s、寿命 0.6–1.2s、末 25–30% 淡出；飘字 `Text` 池 16、激活 ≤12；`Shake` 位移 `dx = maxOffsetPx × shakeAmt × sin(t × 1.7)`、`dy = maxOffsetPx × 0.8 × shakeAmt × sin(t × 2.3)`。
**代码落点**：`src/shared/feedbackPresets.ts`（新建：`FEEDBACK_RECIPES` / `resolveFeedbackRecipe` / `comboFeedbackCue` / `FeedbackRecipe` / `FeedbackEventType`，§6.3.5）、`src/runtime/feedback.ts`（`FeedbackDirector`：`dispatch` / `advance` / `isBusy` / `clear` / `setSettings` / `stats` / `dispose`，§6.4.2）、`src/runtime/juiceFx.ts`（`JuiceFx`，§6.4.3）、`src/runtime/audioEngine.ts`（§6.4.4）、`src/shared/sfxPresets.ts`（§6.3.4）。

### 4.5 结算与奖励演出

#### 4.5.1 四幕时间线（整课默认 6.0s，可配 4–8s）

| 幕 | 默认时间 | 时长 | 内容 | 动效 | 音效 | 备注 / 降级 |
| --- | --- | --- | --- | --- | --- | --- |
| ① 报告 `report` | 0–2200ms | 2200 | 4 张统计卡（总 XP / 首次正确率 / 最高连击 / 用时）+ 错题回顾 3–5 条（可展开全部，`showWrongList`，R5） | 遮罩 + 统计卡；列表条目展开 220ms `easeOutCubic` | `resultsOpen`（仅首次打开） | calm：无位移缩放，淡入 150ms；off：直接显示全部内容 |
| ② 星级 / 徽章 `stars` | 2200–3600ms | 1400 | 三颗星逐颗弹出 + 徽章墙（每枚 280ms 依次亮起，最多 8 枚） | 星级：单颗 pop 220ms、间隔 300ms（R5）；徽章 280ms / 枚 | `star` ×3、`badge` | calm：一次全显；off：全显 |
| ③ XP 滚动 `xp` | 3600–5100ms | 1500 | XP 数字滚动 + 等级环 / 条填充 + 升级提示（若升级） | 滚动时长 `xpRollDurationMs(summary.xp)` = `min(1.8, 0.35 + 0.22 × log10(max(1, gain)))` 秒，tabular-nums，无弹簧过冲 | `levelUp`（若升级）或 done | calm / off：直接显示终值 |
| ④ CTA `cta` | 5100–6000ms | 900 | 唯一主按钮（`ctaText`，默认「再挑战一次」→ `ctaAction`） | CTA 聚焦；全屏庆祝彩纸 40–60 片、1000ms 仅首次打开结算时播放（R4） | `complete` | calm：无彩纸；off：CTA 直接可点 |

- **可配范围**：`results.acts` 固定 4 项 `ResultsActSettings = { id: ResultsActId; enabled: boolean; durationMs: number }`，每幕 120–4000ms、合计 4000–8000ms；默认 `[{ report, 2200 }, { stars, 1400 }, { xp, 1500 }, { cta, 900 }]` = 6000ms；`enabled = false` 可关闭单幕；小节结算用 `trigger = 'page'` + `pageId` 指定页（§6.2.1），不设独立「小节结算」字段。
- **触发**：`trigger = 'end'` 时由 `finishActivation` 在进入末页后检查：`delayMs`（默认 600ms，[0, 3000]）到点且 `requiredCompleted >= 1` → 打开；`page` → 到达 `pageId`；`manual` → `reopenShortcut`（默认 `'r'`）/ 按钮 / `Page.gameHooks`；`autoOpenOnce = true` 时每课自动打开一次。
- **跳过**：`skippable = true` 时 `open` 后 300ms 起 `isSkippable() === true`；Esc / Space / Enter / 点击遮罩 → `skip()` 到 CTA（再次 Enter 触发 CTA）；跳过不重播音效、不吞掉 `.plc-sr-hud` 最终结果播报；发 `resultsSkip`；跳过阈值固定 300ms，无独立字段。
- **每课一次（R4）**：`fullscreenCelebration = true` 时每课最多一次、首次打开结算时播放、不设星级门槛（`celebrateOnce()`）；再次打开（如按 `R` 重开）不播全屏彩纸，四幕仍按 `acts` 推进且可跳过。
- **XP 滚动公式与示例**：`xpRollDurationMs(gain, xp) = round(min(capSec, baseSec + perDecadeSec × log10(max(1, gain))) × 1000)`；默认 `roll = { 0.35, 0.22, 1.8 }`：gain = 1 → 350ms；100 → 790ms；660 → 970ms；1,000,000 → 1800ms（封顶 1.8s）。数值用 tabular-nums 防抖，禁止弹簧过冲。
- **星级与彩纸**：星级单颗 pop 220ms、间隔 300ms（R5；3 颗起 0 / 300 / 600ms，单颗 220ms）；彩纸 40–60 片、1000ms（仅首次打开结算）、同屏 ≤60、粒子池 ≤200；彩纸不遮挡 CTA 与文字；R5 错题回顾固定第 1 幕 `report`（先 3–5 条，可展开全部）。
- **可访问性**：结算层 `role="dialog" aria-modal="true" aria-labelledby="plc-results-title"`；打开时焦点移到主 CTA、关闭恢复焦点到打开前元素；向 `.plc-sr-hud` 播报一次摘要（如「本课完成：得分 860，首次正确率 83%，2 星，获得 2 枚徽章」，≤80 字，单条不按幕重复）；Esc 跳过；按钮 ≥44 CSS px（CTA 触控高度 ≥48px）；结算打开时暂停 `autoAdvanceSec` 与翻页键；遮罩为纯色 `rgba(4,10,11, scrimAlpha)`（默认 0.82，[0.5, 0.95]），不使用 `backdrop-filter`。
- **代码落点**：`src/runtime/results.ts`（新建 `ResultsOverlay`：`open` / `advance` / `skip` / `isOpen` / `isSkippable` / `close` / `dispose`，§6.4.7）、`src/runtime/styles.ts`（`.plc-results-*`，`z-index: 68–70`）、`src/runtime/gameState.ts`（`summary()` / `SessionSummary`）、`src/runtime/player.ts`（`buildDom` 317-423、`finishActivation` 1336-1358、`handleKeyDown` 2188-2327、`restart` 1728-1735、`destroy` 2350-2452）、`src/shared/gameRules.ts`（`xpRollDurationMs`）。

### 4.6 引导角色与对话气泡动效

| 阶段 | 数值 / 规定（§6.4.8、§6.2.1、R7） | calm / off |
| --- | --- | --- |
| 角色入场 | `GuideCharacter.size` 96（48–200）；`position` left / right / top / bottom（默认 left）；`avatarKind` emoji / icon / image；角色在 `guideLayer`（Pixi 圆形底 + `getIconTexture` 或 emoji `createText`） | calm：仅 150ms 淡入、无弹跳；off：直接显示 |
| 气泡 pop | 气泡 `Graphics` 圆角矩形 + `createText` 换行（行高 1.35）；`bubble.radius` 18（8–32）、`maxWidth` 420（240–720）、`fontSize` 20（14–32）、`background` #FFFFFF、`color` #16211F、`border` #DCE6E3；尾巴指向角色；`guide` 配方弹性 ×1.06 / 140ms | calm：150ms 淡入；off：静态直接显示 |
| 打字机 | `typingSpeed = 28 字/秒`（≈36ms/字；0–60；0 = 关闭逐字，R7） | calm / off：不逐字，直接全显 |
| 停留 | `autoAdvanceMs = 0`（默认手动推进）：Enter / Space 或点击 `.plc-guide-next`（≥44px，文案「下一步（2/5）」）；`autoAdvanceMs > 0` 时 `guideAutoMs(text, configuredMs) = 1000 + 220 × 字数` ms 后自动进入下一步 | 同左（手动优先） |
| 文本与布局 | 每句 ≤54 字、每行 14–18 字、最多 3 行；`bubbleSide` auto / left / right / top / bottom；`yOffset` -400–400；避让：不遮挡选项 / 解析 / 结算 / CTA；不抢 `tipLayer`（与 `showHotspotTip` 共存但不同层） | 同左 |
| 触发与队列 | `GuideTrigger`：pageEnter / click{nodeId?, key?} / afterMs{ms} / afterAnswer{correct} / manual；`enterPage` 收集 `pageEnter` 步骤入队；`player` 在交互与答对 / 答错后调用 `notify`；每页 ≤8 步；`once = true` 记入 `seenSteps`；`hideOnPages` 不显示 | 同左 |
| 跳过 / 关闭 | `skippable = true` 时右上 × 与 `Esc` / `S` 跳过；`.plc-guide-next` 可 Tab 到达；`dismiss()` 关闭本页全部引导 | 同左 |
| 读屏 | 气泡文本写 `.plc-sr-hud`（前缀「引导：…」），不进页面摘要（§8.5）；`onStepChange` 同步 DOM 按钮文案 | 同左 |
| 退场 | `next()` / `dismiss()` / 切页 `clear()` 时移除当前气泡 | 同左 |

**约束**：① 出现时暂停 `Page.autoAdvanceSec` 自动翻页与计时器；② 引导台词与模板 `notes` 分离，避免污染教师备注；③ 代码落点：`src/runtime/guide.ts`（新建 `GuideDirector`，§6.4.8）、`src/runtime/styles.ts`（`.plc-guide-*`、`.plc-guide-next`）、`src/runtime/player.ts`（`init` 的 `guideLayer`、`finishActivation` 1336-1358、`deactivateCurrent` 1427-1435、`handleResize` 2149-2186、`restart` 1728-1735、`destroy` 2350-2452）、`src/shared/accessibleText.ts`（气泡不入摘要，§8.5）、`src/shared/types.ts` 的 `Page.guide`、`src/shared/gameRules.ts` 的 `guideAutoMs`。

### 4.7 reduced-motion 与低端降级映射表

**总闸优先级（高 → 低）**：`resolveMotionLevel(motion, systemReduced, userOverride)`（§6.3.1 / §8.1）——① `userOverride`（本地偏好 / URL `?motion=`）优先；② `game.motion.level = 'off'` → off；③ `auto` + 系统 `prefers-reduced-motion: reduce` → calm；④ `full` + 系统 reduce 且 `respectSystem = true` → calm（`respectSystem = false` 时保留 full）；⑤ 其余按 `game.motion.level`。`<html>` / `.plc-root` 写 `data-motion="full|calm|off"`；偏好写 `localStorage` 的 `pixi-lowcode:motion:v1:<projectId>`（R9，不可用时内存降级）；URL `?motion=off|calm`、`?perf=low|high`、`?debug=perf`。`calm` 下所有转场统一映射为 150ms fade；`off` 下 0ms 直达终态，但保留颜色 / 描边 / 焦点 / 文字；判定必须由 JS（Canvas 不走 CSS 媒体查询）。

| 动效 / 元素 | 标准（`full`） | 精简（`calm`，含系统 reduced-motion） | 关闭（`off`） |
| --- | --- | --- | --- |
| 页面转场 | 语义时长 260–480ms（§6.2.3 `TRANSITION_SPECS`） | 150ms fade | 0ms 直接切换 |
| 章节过场（R6） | `chapter` 转场 480ms + 停留 `holdMs` 600ms（合计 1080ms），≥300ms 可跳过 | 静态章节卡、停留 `holdMs`（可按任意键 / 点击立即跳过）、无动画 | 不显示章节卡，直接切页 |
| 入场编排 | beat 错峰 50ms、首屏 ≤800ms（§6.3.3） | `finishEntrancesImmediately()`（立即终态） | 同 calm |
| 退场反序 | 逆序、时长 ×0.65、错峰 ×0.6 | 跳过 | 跳过 |
| 弹性 / 闪色 | 弹性 180–250ms（×0.94–1.18）；`flash` 80–120ms 高亮 | 弹性 0；保留 150ms 高亮 | 弹性 0；保留高亮或直接切换 |
| 粒子 | 8 / 16 / 32（轻 6–8 / 中 10–20 / 重 30–40），同屏 ≤200 | 0 | 0 |
| 飘字 | 600–900ms、上浮 36–60px、同屏 ≤12 | 150ms 淡入淡出、无位移（static） | 不显示（文本仍写 DOM / 读屏） |
| 屏震 | 默认关；开启时 trauma² × 0.7、maxOffsetPx 4–18、decayPerSec 1.2 | 0（强制） | 0 |
| 闪光 | `flash` 80–120ms 节点高亮，不做全屏白闪 | 保留 150ms 高亮 | 保留高亮或直接切换 |
| 循环（环境 / 热点脉冲） | ≤3 个 / 页（§7.2） | 停在终态 / 静态帧（不启动 loop） | 静态终态 |
| HUD 数字滚动 | `xpRollDurationMs` 滚动 | 直接落最终值 | 直接落最终值 |
| 打字机（引导） | 28 字/秒（≈36ms/字） | 无逐字，150ms 淡入 | 静态直接显示 |
| XP 滚动 | `min(1.8, 0.35 + 0.22·log10(gain))` 秒 | 直接显示终值 | 终值 |
| 星级弹出 | 单颗 pop 220ms、间隔 300ms（R5） | 一次全显 | 全显 |
| 彩纸 | 首次结算 40–60 片、1000ms（R4） | 0 | 0 |
| 引导角色 / 气泡 | 逐字 + 弹入（`guide` ×1.06 / 140ms） | 150ms 淡入、无弹跳 | 静态直接显示 |
| 结算四幕 | 四幕 4–8s（默认 6000ms） | 各幕保留、无位移缩放（淡入 150ms）、总时长不缩短、可跳过 | 直接显示全部内容（等同跳过到 CTA） |
| 焦点环 / 颜色 / 文字 | 保留 | 保留 | 保留 |

**低端三档降级（`PerformanceGovernor`，§6.4.9 / §7.5）**：

| 档位 | 判定（60 帧滑动窗口，每 30 帧计算一次） | 分辨率 | 粒子 | 飘字 | 滤镜 | `maxFPS` |
| --- | --- | --- | --- | --- | --- | --- |
| tier 0 | 默认；`?perf=high` 强制；`window.__plcPerf.forceTier(0)` | 1.0 | 100% | 100% | 开 | 0（不限） |
| tier 1 | 连续 2s `avg > 14ms` 或 `p95 > 16ms` | ×0.85 | 100% | 100% | 开 | 0（不限） |
| tier 2 | 再次触发；或初始低端（`hardwareConcurrency <= 4` / `deviceMemory <= 4` / `connection.saveData`）；`?perf=low` 初始为 tier 2 | ×0.7 | 上限与单次爆发 ×0.6（`projectionMode` 下再 ×0.6） | ×0.75 | 开 | 0（不限） |
| tier 3 | 再次触发 | ×0.7 | ×0.35 | ×0.5（即 ≤6） | 关闭动态滤镜（`applyFilters` 跳过 Blur / ColorMatrix） | 30 |

- **滞回与回升**：连续 5s `avg < 11ms` → `tier = max(0, tier − 1)`；两次档位变化间隔 ≥2s；降级顺序固定，不跳档（§7.5）。
- **初始档位与调试**：`hardwareConcurrency <= 4` 或 `deviceMemory <= 4` 或 `navigator.connection?.saveData === true` → 初始 tier 2；`?perf=low` → tier 2；`?perf=high` → tier 0；`window.__plcPerf = { snapshot(), forceTier(n), reset() }` 始终可用；`?debug=perf` 显示 `.plc-perf-hud`（`z-index: 72`，fps / avg / p95 / tier / 活跃粒子 / 飘字 / 复音 / 首反馈 visual·sound ms / 本页入场总时长 / 最大转场时长 / 当前页循环数），不写 `aria-live`、不进读屏摘要。
- **档位接口**：`getResolutionScale()` 按 §7.5 的降级顺序：tier 0 为 1、tier 1 为 0.85、tier 2 / 3 为 0.7；`getParticleFactor()`：tier 0 / 1 为 1、tier 2 为 0.6、tier 3 为 0.35；`getMaxFps()`：tier 0–2 为 0（不限）、tier 3 为 30；`filtersDisabled()` 仅 tier 3 为 true；`setProjectionMode(true)` 时粒子上限 ×0.6（不降档）。
- **资源上限（§7.2）**：活跃粒子 ≤200、飘字 ≤12、每页循环 ≤3、同屏弹性 / 闪色补间 ≤8、音频复音 ≤12（投影 8）、动态 BlurFilter ≤2 / 页且半径 ≤8px、不做全屏模糊、转场同时动画全屏层 ≤2、结算遮罩纯色 `rgba` 不用 `backdrop-filter`。
- **冻结防护**：`isRenderIdle`（2081-2096）把 `feedback.isBusy()`、`juice.isBusy()`、`guide.isBusy()`、`hud.isBusy()`、`transitions.isActive()` 计入；所有新动效触发时调用 `wakeTicker()`（`FeedbackDirector.dispatch`、`JuiceFx.burst/floatText/elastic/shake`、`ProgressHUD.toast`、`GuideDirector.say`、`TransitionDirector.begin/skip`）；粒子 / 飘字 / 气泡提示使用对象池，页面切换 `clear()` 不销毁池；`handleVisibilityChange` 隐藏时暂停 ticker、`audio.suspend()`、`perf.onVisibility(true)`。
- **代码落点**：`src/runtime/perf.ts`（新建 `PerformanceGovernor`，§6.4.9）、`src/runtime/player.ts`（`handleTick` 2126-2147、`handleVisibilityChange` 597-600、`handleResize` 2149-2186、`handleReducedMotionChange` 1024-1041、`destroy` 2350-2452）、`src/runtime/juiceFx.ts`、`src/runtime/feedback.ts`、`src/runtime/guide.ts`、`src/runtime/results.ts`、`src/runtime/hud.ts`、`src/runtime/styles.ts:534-543`、`src/runtime/viewUtils.ts:69-110`（`applyFilters`）、`src/runtime/textures.ts`、`src/runtime/pixiPools.ts`、`src/shared/gameRules.ts`（`resolveMotionLevel`）。


---

## 5. 20 套模板改造映射表

本节由第 12 轮 4 位模板评审代理对现有 20 套模板（`src/templates/*.ts`，共 214 页）逐套评审后汇总：先给出 20 套总览表（玩法包装、叙事线/关卡划分、优先级与预估工作量），再逐套列出保留的教学内容要点、现有基础、去 PPT 感问题与修法、新增互动与玩法、多动画段落（motionPlan）以及奖励/结算设计。

共性改造件（GameSession、FeedbackDirector、音效合成器、HUD、引导角色、结算四幕、按拍编排、语义转场等）见第 3、4、6 节；各模板条目只列出自身的玩法包装与差异化的互动/动效安排，实施时共用同一套运行时能力，避免逐套重复造轮子。

### 5.0 口径约定（实施时以第 3、6 节为准）

本节由第 12 轮模板评审逐套生成，保留了每套的玩法包装（theme）、叙事线（narrativeArc）、新增互动与多动画创意；其中的等级阈值、星级判据、连击/XP 数值、徽章数量、转场时长、结算节奏与导出增量等数字均为评审时的提议，实施时一律采用第 3、6 节的统一口径：

- **XP 等级**：6 级，默认阈值 0/60/150/280/450/660（可自定义 6 个等级名）。
- **单题 XP**：由 `gameRules` 自适应公式给出（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]；实现引用 `game.xp.thresholds` 与 `perQuestionXp`），不由模板手算；分关评星如需要则用 `game.stars.perPage`。
- **星级**：1★ 完成全部必答；2★ 首次正确率 ≥ 70%；3★ 首次正确率 ≥ 85% 且未用提示（不得把连击、用时或尝试次数纳入 3★）。
- **连击**：3/6/9 对应 ×1.5/×2/×3，只乘 Score（表现分），不乘 XP；XP 只拿 `xpMilestones` 的 8/14/20 小额奖励（累计 ≤ 基础总 XP 的 20%）。
- **徽章**：每套 6–8 枚，采用 `BadgeCriterion` 结构化条件。
- **转场**：只用 `TRANSITION_SPECS` 的语义时长——fade 260 / slide 300 / push 320 / zoom 380 / flip 360 / wipe·circle·blinds 360 / cube 400 / chapter 480 + holdMs 600；逐套条目中的转场毫秒写法一律以语义名或 TRANSITION_SPECS 为准。
- **结算节奏**：四幕 `[report 2200, stars 1400, xp 1500, cta 900]` 共 6000ms；小节结算 2–3s、整课结算 4–8s，全程仅一次全屏庆祝，彩纸 40–60 片；星级间隔 300ms、单颗 pop 220ms；XP 滚动按 `0.35 + 0.22·log10(gain)` 封顶 1.8s。
- **运行时统一承担**：模板不再用 `addVar` / `branch` 手写 combo、xp、星级或 HUD；这些由运行时 `GameSession` / `FeedbackDirector` / `ProgressHUD` / `ResultsOverlay` 统一提供（可读 `game.*` 变量）。模板只需配置 `settings.game` 字段、节点 `behavior`、`Page.beat`、`Page.guide`、`Page.chapter` 与 `gameHooks`。
- **导出增量**：项目 JSON 增量 ≤10KB，不含运行时代码。

若逐套条目文字与上述口径有出入，以本节口径约定与第 3、6 节为准。

### 5.1 总览表（20 套）

| # | 模板 | 类别 | 页数 | 优先级 | 玩法包装 / 世界观（theme） | 叙事线 / 关卡划分（narrativeArc） | 预估工作量 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 光合作用：把阳光变成养分（`photosynthesis`） | 教学课件 | 11 | high | 「叶绿体能量工厂 · 绿叶工程师」：学生作为绿叶工程师入职能量工厂，围绕太阳、水、CO₂ 管理两条生产线并考取工程师认证 | 5 关 7 节点：①入职简报（封面+目标+总览，钩子：只有阳光一个能源如何造出养分）②车间巡检（光反应+暗反应+对比）③产能调参实验室（影响因素+探究室）④温室顾问（农业三应用任务）⑤资格认证与结算（测验→小结，分层作业作课后任务簿） | 中偏大：约 3–4 小时（加探究室第三滑块与四幕结算约 4–5 小时） |
| 2 | 勾股定理：直角三角形三边的关系（`pythagoras`） | 教学课件 | 10 | high | 「勾股密室 · 毕达哥拉斯的几何探险」：学生化身几何探险家，用面积拼图与赵爽弦图机关破解直角三角形的千年密码 | 7 节点：入口简报→机关一面积密室（探究一）→机关二弦图密室（探究二）→回廊应用与勾股数→密室史料馆（数学史提前）→终极试炼（分层闯关+随堂测验）→结算；演示台移为附录 | 大：约 4–6 小时（含页序重排、演示台降级与关卡/结算新增） |
| 3 | 山居秋暝：在王维的诗里看见一幅画（`poem-mountain-autumn`） | 教学课件 | 11 | high | 「诗境寻宝 · 王维的月光画师」：学生作为画师学徒在水墨长卷中穿行，收集 6 枚意象印章点亮「诗中有画」长卷 | 6 关 7 节点：①入境（封面+作者背景，钩子：一幅没有颜色的画只留 40 字，你能找出月光吗）②吟诵台（朗读节奏+情感曲线）③意象秘境（6 印章收集）④画境拼图（诗中有画 + 连线 + 动静）⑤手法解码（手法+主旨）⑥诗心试炼（检测）+ 诗与远方→结算月下画师 | 中：约 3–4 小时 |
| 4 | At the Airport：机场出行英语情景课（`english-airport`） | 教学课件 | 11 | high | 「SKYWAY 航空通关挑战 · 从值机到起飞」：学生作为首飞旅客/实习地勤，手持 PVG→LHR 登机牌集齐 6 枚通关章换取金色登机牌 | 6 关：①出发大厅（封面+词汇登机牌，钩子：航班 EN-2026 30 分钟后起飞，登机牌信息对吗）②值机柜台（值机对话+信息读取）③安检通道（安检情景三任务）④登机口（登机广播+自评）⑤登机（时间线+角色扮演）⑥到达与转机（到达对话+检测）+ 结算金色登机牌 | 中偏大：约 3–5 小时 |
| 5 | 探究凸透镜成像规律（`optics-lens`） | 教学课件 | 11 | medium | 「暗室光学实验室 · 小小光学工程师认证」：学生作为光学实验员领取器材、通过安全考核、搭建光路、调物距找规律、分析误差并考取工程师证书 | 5 关 7 节点：①实验室报到（封面+器材与目的+步骤安全）②光路入门（概念图）③核心探究（4 区间+u=f+数据与规律）④误差诊所（误差分析与记录）⑤生活应用（三镜头+眼睛眼镜）⑥结业考核（易错辨析与检测）→结算光学工程师证书 | 中：约 2.5–4 小时（探究链已强，主要在反馈层、收集目标与结算） |
| 6 | 酸碱中和反应探究（`chemistry-neutralization`） | 教学课件 | 10 | high | 《中和实验室：酸蚀清除行动》——学生扮演「见习化验员」，跟随滴定管精灵「小滴」，用滴定、pH 校准与化学方程式修复三个被酸侵蚀的现场（胃酸警报→胃药、酸雨土壤→熟石灰、印染废水→NaOH）。沿用深靛蓝 + 实验青 + 琥珀橙的实验室手册风，只增加关卡卡、XP 徽章和印章三层游戏化视觉。 | 序章·红与无色（封面 3 秒钩子）→ 关卡 1「识别酸蚀」生活情境三连 → 关卡 2「微观破案」H⁺ 与 OH⁻ 结合生成 H₂O + 三重表征 → 关卡 3「精准校准」pH 滑块 + 滴定曲线 → 关卡 4「除酸行动」虚拟实验台 → 关卡 5「配方工坊」应用连线 + 方程式填空 + 盐与复分解 → 终章「随堂检测 + 结算四幕」。 | 大：约 6–8 小时（10 页模板内改 100+ 处：XP/连击变量串 10 页、5 张关卡过场卡、结算页重做、实验台三档分支） |
| 7 | 分数的初步认识（`fraction-intro`） | 教学课件 | 10 | high | 《分数王国·公平分披萨》——学生化身分数王国的「公平分配小助手」，跟着向导精灵「小分」走进披萨店、月饼铺、巧克力工厂、分数墙与比大小擂台，用「平均分」解决分东西难题，集齐 7 枚「平均分徽章」。沿用暖橙/奶油底 + 青绿/莓红点缀的童趣配色，只加关卡卡、XP 飘字与徽章槽三层游戏视觉。 | 序章·披萨告急（封面：披萨 8 等分、3 块飞走 → 1/8 弹出，60 秒内抛问题）→ 关卡 1 分苹果与分月饼（为什么需要分数·平均分）→ 关卡 2 1/2 魔镜（分子/分母/分数线）→ 关卡 3 折纸工坊（1/n，份数越多每份越小）→ 关卡 4 巧克力工厂（几分之几·5/12）→ 关卡 5 比大小擂台（1/2 与 1/n）→ 关卡 6 生活寻宝（食物/时间/测量）→ Boss 四关闯关（选择→选择→填空→连线，逐关解锁）→ 演示台自由练习 → 结算四幕。 | 中：约 4–5 小时（10 页模板内改 60+ 处：闯关逐关化与计分、三个滑块升级、结算页重做） |
| 8 | 火场逃生：校园消防安全情景课（`fire-safety`） | 教学课件 | 11 | high | 《火场逃生·黄金 90 秒》——学生扮演「校园安全小卫士」，进入「消防模拟训练营」，在 6 个副本关完成隐患排查、报警、灭火、脱险、疏散与防火任务，集齐 7 枚安全徽章，在情景闯关中通关并做出安全承诺。沿用深炭黑 + 警示红 + 逃生绿的视觉，增加「副本进度卡 + 安全徽章 + 倒计时 HUD」。 | 序章·警报响起（封面）→ 副本 1 识险·火源隐患大搜查 → 副本 2 报警·119 接线（四要素）→ 副本 3 控火·灭火器五字诀 → 副本 4 脱险·逃生姿势与路线（门温 + 浓烟）→ 副本 5 疏散·90 秒演练 → 副本 6 防火·家庭计划与误区 → Boss·情景闯关（四关连闯、自动判分）→ 终章·安全承诺与结算四幕。 | 大：约 8–10 小时（11 页模板内改 150+ 处：5 处自报计数改一次性状态、通关聚合校验、7 级奖励与结算页重做） |
| 9 | Python 入门：条件与循环（`python-basics`） | 教学课件 | 11 | medium | 《代码训练营·小机的一天》——学生扮演「见习代码训练师」，帮机器人「小机」用 if / 循环指令解决问题，闯过 6 个训练关卡（判断信号灯、条件门、分支迷宫、for 跑道、while 迷宫、综合工坊、调试诊所），最后在「六关竞技场」自动计分通关。沿用深蓝黑代码编辑器底 + Python 黄/薄荷绿，增加「关卡进度 + XP + 连击」HUD。 | 序章·小机卡住了（封面代码窗口 typewriter 开场）→ 关卡 1 判断信号灯（生活情境）→ 关卡 2 条件表达式（比较运算符）→ 关卡 3 分支迷宫（if/elif/else·命中即停）→ 关卡 4 for 循环跑道 → 关卡 5 while 迷宫（break/continue）→ 关卡 6 综合工坊（成绩等级 + 乘法表 + 猜数字）→ 关卡 7 调试诊所（找 bug）→ Boss 六关竞技场（自动计分）→ 结算四幕。 | 中：约 4–6 小时（11 页模板内改 80+ 处：六关自动计分与逐关推进、猜数字升级、结算页重做） |
| 10 | 丝绸之路：一条路，连接东西方（`silk-road`） | 教学课件 | 11 | medium | 《丝路使者·驼铃远征》——学生化身「丝路使者」，带商队从长安出发到罗马，沿途经过 7 个驿站（凿空、路线、张骞、时间轴、交流、人物、意义/互鉴），每站完成小任务收集「丝路印记」，最终带回物产与文明并结算。沿用敦煌沙色/赭石/青绿的卷轴风，增加「驿站进度 + 印记槽 + 驼队行进」三层游戏化元素。 | 序章·长安启程（封面：落日 + 路线 drawLine + 驼铃）→ 驿站 1 缘起·凿空西域 → 驿站 2 核心路线图（三条丝路 + 城市行进解锁）→ 驿站 3 张骞通西域（前 138 / 前 126 / 前 119 / 前 60）→ 驿站 4 历史时间轴（7 个瞬间）→ 驿站 5 交流清单（双向物产）→ 驿站 6 人物群像（四位行者）→ 驿站 7 丝路意义（数字 + 雷达）→ 检测站（随堂检测·学习报告）→ 终章 文明互鉴（今日丝路 + 古今对比）→ 结算四幕。 | 大：约 6–8 小时（11 页中 6 页阅读页需补互动，路线/时间轴/意义/互鉴页重做计分与状态，结算页重做） |
| 11 | 水循环：一滴水的环球旅行（`water-cycle`） | 教学课件 | 11 | high | 「水滴阿澈的环球通行证」：学生是水滴领航员，护送一滴海水阿澈走完 7 站、集齐 7 枚环节印章；三种循环对应三条航线，海绵城市是城市关卡，检测是通行证终考 | 11 页重组为 7 站：①启程·家底(P1+P2) ②七站环游·循环图(P3) ③三条航线·三循环(P4+P5) ④雨季侦探·数据(P6) ⑤植被实验室·模拟(P7) ⑥城市挑战·人类与海绵(P8+P9+P10) ⑦通行证终考·检测(P11)；每站 1 主任务＋1 印章＋1 次星级 | 高：约 6–8 小时（11 页重排动画时序＋新增全局 XP/结算与 3 个新互动段） |
| 12 | FlowPilot 产品功能演示（`flowpilot`） | 功能演示 | 11 | high | 「FlowPilot 上线评审·流程指挥官」：观众是新上任的流程指挥官，在 6 个评审关口查清一家 200 人公司的流程堵点，用证据说服评审团，最后签发《上线令》；FlowPilot 是逐关解锁的武器库 | 6 关＋终局：①诊断关·找回 4.5 小时(P1+P2) ②体验关·工作台与三步机制(P3+P4) ③实证关·数字说话(P5+P6+P7) ④决策关·选对套餐(P8) ⑤落地关·安全接入与答疑(P9+P10) ⑥签发关·上线令(P11) | 中高：约 5–6 小时（11 页转场与入场重排＋关卡化与结算四幕） |
| 13 | FlowPilot 快速上手：30 分钟落地第一个项目（`flowpilot-quickstart`） | 功能演示 | 10 | high | 「FlowPilot 30 分钟上线训练营·五个任务舱」：学员是实习流程工程师，依次通过 5 个任务舱领取“上线芯片”，集齐 5 枚启动 30 分钟终局挑战，签发“首个项目上线”徽章 | 5 舱＋1 终局：①简报与导览(P1+P2) ②任务舱 01 建项目(P3+P4) ③舱 02 拆任务(P5) ④舱 03 规则引擎(P6) ⑤舱 04 看板取证(P7) ⑥舱 05 发布复盘(P8+P9) 终局·30 分钟挑战(P10) 结算；每舱 1 主任务＋1 次打分＋1 枚芯片 | 高：约 6–8 小时（10 页入场链重排＋五舱门闩＋结算四幕） |
| 14 | 编辑器新手引导：5 步做出第一个演示（`editor-onboarding`） | 功能演示 | 10 | medium | 「帧演工坊·编辑实习生入职训练营（Edit Camp）」：学员是新来的课件编辑实习生，由角色“阿编”带你认领 6 个工位（顶栏、工具轨、左侧面板、画布、属性面板、时间线），完成 5 项入职任务，到急诊室值一次班，最后通过上岗考核拿转正徽章 | 7 节点：①入职·60 秒找工位(P1+P2) ②任务 1 起稿(P3) ③任务 2 排版(P4) ④任务 3 动画(P5) ⑤任务 4 交互(P6) ⑥任务 5 发布(P7+P8) ⑦选修·排错急诊室(P9)＋终局·上岗考核(P10) | 中：约 3–4 小时（10 页转场与封面钩子重排＋五步门闩与结算四幕） |
| 15 | 组件奇境：21 类节点与交互动效体验馆（`component-gallery`） | 功能演示 | 11 | medium | 「组件奇境·九馆集章挑战」：学员是见习策展人，在 9 个展馆各完成 1 个策展任务＋1 个选修体验，集齐 9 枚展馆印章解锁“首席策展人证书”；沿用现有展馆视觉，把“逛展看说明”改成“进馆做题、动手验证、盖章离馆” | 4 章 7 节点：①入馆·选路线(P1+P2) ②基础三馆·文本形状/图表/题型(P3+P4+P5) ③玩转·媒体/布局(P6+P7) ④动效与速查·动效/动画/速查(P8+P9+P10) 终局·创作挑战与结算(P11)；每馆=1 必做挑战＋1 选修＋1 印章 | 中：约 4–5 小时（11 页入场与转场重排＋九馆集章门闩＋统一结算） |
| 16 | 2026 年度业务复盘（`annual-review`） | 内容汇报 | 11 | high | 「年度经营复盘官」：把年度刊物/档案室世界观做成 5 个档案关卡——观众是刚接手经营数据的复盘官，要在一页页档案里验真数据、解码结构、推演 2027、达成投入共识。保留深松绿+象牙纸+芥末黄的年度刊物视觉，把页码/刊头升级为 HUD 与关卡编号，用“印章”“目标卡”做徽章外观。 | 五章 6 节点：序章·开卷（封面→年度概览，先猜后揭 2026 成绩单）→ 第一章·数字验真（收入与增长→业务结构→区域对比）→ 第二章·增量拆解（重点项目→关键里程碑）→ 第三章·2027 推演（增长模拟→优先级投票）→ 终章·口径与承诺（数据口径→明年规划）。每章首屏 480ms 章节卡过场，章末结算 1 次小奖励，形成 5–7 节点学习路径。 | 大：约 5–7 小时（11 页中 7 页需补题型互动，HUD/学习路径、转场语义、反馈层与四幕结算需整体改） |
| 17 | Pulse 3.0 产品更新与运营数据大屏（`pulse-3-dashboard`） | 内容汇报 | 11 | high | 「深空指挥中心 · Pulse 3.0 发布指挥舱」：观众是值班指挥官，11 页 = 5 个控制舱（版本舱 / 数据舱 / 发布舱 / 推演舱 / 问答舱），每舱 1 个操作任务与状态灯。沿用深空蓝、网格、扫描线、等宽数字与霓虹青绿，把现有提示音/全屏/重置工具栏收成指挥舱顶栏，用“舱门过场 + 状态灯”形成关卡感。 | 五舱 6 节点：发射准备（封面→What's New）→ 基本盘巡检（核心 KPI→增长分析→用户结构）→ 发布与口碑（版本发布→用户之声）→ 增长推演（增长模拟→路线图）→ 口径与行动（现场问答→总结）。每舱对应 1 个舱门过场 + 1 个主任务 + 1 次状态灯翻转，路径节点 6 个。 | 大：约 4–6 小时（11 页 11 张图表要补任务层，另需 HUD、5 舱章节、反馈层与结算） |
| 18 | 2026 新茶饮消费趋势调研（`tea-consumer-insight`） | 内容汇报 | 11 | medium | 「新茶饮趋势侦探社 · 观察员试炼」：观众是待转正的消费观察员，通过样本关→价格关→人群关→竞争关→答辩关收集贴纸与印章，最终交出一份品牌机会企划。波普信息图、贴纸、几何奶茶杯直接作为关卡道具与徽章，封面奶茶杯热点变成“线索拆解”。 | 五章 6 节点：接案·读懂样本（调研背景与方法）→ 看盘·市场与价格（市场规模→价格带与品类）→ 读人·人群与场景（人群画像→消费动机与场景→消费场景与价格带）→ 竞对·竞争与机会（竞争格局→品牌机会与人群洞察）→ 结案·趋势与答辩（趋势与建议→调研方法与口径问答）。每过一章盖一枚贴纸印章，最后在趋势页领《品牌机会企划书》并结算。 | 中：约 3–4 小时（4 页纯阅读需补任务，另需章节过场、HUD 与四幕结算） |
| 19 | 星火计划：A 轮融资路演（`seed-pitch`） | 内容汇报 | 11 | medium | 「星火计划 · 投决会通关」：观众是坐在投委会的观察席，全程为一次 A 轮尽调——每章收集一枚“尽调证据”（痛点证据 / 产品证据 / 单位经济证据 / 增长证据 / 交易证据），最后在融资页投出结论。保留深空墨蓝 + 珊瑚橙 + 暖金与星火升空意象，用“火种→升空→轨道”做章节标识。 | 五章 7 节点：火种·为什么是现在（封面→机会与痛点）→ 引擎·怎么做到（解决方案→产品演示）→ 账本·怎么赚钱（商业模式→市场与竞争）→ 推力·数据验证（增长与运营数据→客户案例→团队与里程碑）→ 点火·交易承诺（融资计划→总结与问答）。每章收集一枚尽调证据，最终在融资页做出投决结论。 | 中：约 3–4 小时（11 页压延迟与转场重排是主要工作量，另补 4 页 checkpoint 与结算） |
| 20 | 项目交付 SOP：从签约到验收的 7 步（`delivery-sop`） | 功能演示 | 10 | low | 「项目交付训练营 · 交付特种兵」：学员以“见习交付员”身份进入训练营，沿 7 步流程完成筹备、执行、验收三阶段的工单与通关演练，拿到“交付官”称号。沿用工程蓝图网格、安全橙与纸白卡片，加“工牌 / 任务卡 / 审批章”作为关卡与徽章元素。 | 三阶段 6 节点：准备阶段（流程全景→角色分工→启动前检查清单）→ 执行阶段（执行要点→验收标准→交付数据看板）→ 验收与异常阶段（异常处理→演练与小结→通关演练）。沿用现有 7 步流程作为 7 个检查点，前 6 节点为学习路径，第 10 页四关为终局考核。 | 中：约 2–3 小时（已是互动最成体系的一套，主要是补 3 页任务、转场语义、音效反馈与结算） |

### 5.2 逐套改造要点

#### 5.2.1 光合作用：把阳光变成养分（`photosynthesis`，教学课件，11 页，优先级 high）

- **文件**：`src/templates/photosynthesis.ts`
- **保留的教学内容要点**：反应式 6CO₂+6H₂O→C₆H₁₂O₆+6O₂ 及光能、叶绿体条件；光反应（类囊体薄膜）与暗反应（叶绿体基质）场所、条件、物质变化、能量变化与阶段联系；光补偿点/饱和点、CO₂ 与温度（最适约 25℃）曲线含义；农业措施与原理对应及 ATP、C₃ 答案；分层作业与课堂小结内容不删
- **现有基础（优点）**：反应式→光暗反应→影响因素→农业应用→检测的学科逻辑完整，11 页覆盖必修一核心知识点；已有滑块+三层 branch 的探究室与农业三任务汇总判定，具备可玩化底子；内嵌 SVG 大棚/叶绿体与 chime/success/click 音效，离线可运行；分层作业、教学流程与 richNotes 教师备注齐全
- **现有互动概括**：以翻转卡、热点、滑块+三层 branch 探究、填空/连线/排序三连任务、即时 quiz、步进器与条件分支为主；全部为单次点选或一次性判定，缺尝试/连击/收集进度。
- **去 PPT 感问题与修法**：
  - 问题：11 页均为「眉标+标题+卡片/表格+底部上下页」同构版式，并列卡片换内容，无场景、角色或关卡目标（位置：photosynthesis.ts 371-2256 行（各页 pageTitle/add；对比 647-795、798-928、931-1093、1096-1282））→ 改造：包装为「叶绿体能量工厂」，按入职简报→车间巡检→调参实验室→温室顾问→资格认证重排，关卡标牌过场 + HUD 替代常驻导航
  - 问题：入场长链、首屏可操作晚，转场 460-560ms 均一（位置：photosynthesis.ts 494-504（封面错峰至 960ms）、711-730（总览错峰至约 1740ms）、931-1093（afterPrev 长链）；转场 375/552/651/802/935/1100/1304/1529/1777/1933/2124 行）→ 改造：首屏 ≤800ms，其余 30-80ms 错峰；同关 slide、关卡 zoom、章节 chapter、结算 fade（按 TRANSITION_SPECS 语义时长），退场快 60-75%
  - 问题：quiz 一次定论，无 3 次尝试、三级提示与 attemptFactors [1, 0.7, 0.4, 0] 分数档（位置：photosynthesis.ts 1773-1906（bio-quiz）、1300-1522（photo_lab_quiz）、1525-1770（农业汇总仅一次性判定））→ 改造：增加 attempt 变量与三级提示卡，按统一 attemptFactors [1, 0.7, 0.4, 0] 由 gameRules 计分（不手写 xp）；答对自动合成音效 + 粒子飘字
  - 问题：热点/翻转卡/因素切换只「点开看说明」，探究室无记录与解锁目标，互动不影响流程（位置：photosynthesis.ts 647-795（hotspot）、798-928（flip）、1096-1282（切换按钮）、1300-1522（分析按钮））→ 改造：加入已收集/已发现变量与勾选册：热点全点、3 面板全开、探究室记录 3 组最优参数、4 区间发现，达成解锁徽章与 XP
  - 问题：奖励薄：末页仅 4 小结卡 + 点赞计数 + confetti 40，无 XP/连击/星级/徽章；success 音仅少数按钮手动触发，无叙事与 60 秒钩子（位置：photosynthesis.ts 2120-2256（bio-summary）、1525-1770（农业 success 音）、371-545（封面仅 icon+按钮+自动提示卡）、548-644（目标并列卡））→ 改造：建 XP 6 级（默认阈值 0/60/150/280/450/660）、连击 3/6/9 ×1.5/×2/×3（仅乘 Score，不乘 XP）、星级与 6-8 枚徽章，末页四幕结算（小节结算 2–3s / 整课结算 4–8s + XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s）；新增叶绿体角色气泡与 0/300/800ms 钩子提问
- **新增互动与玩法**：
  - 角色引导：group('factory-guide') 叶绿体小绿+太阳气泡，pageEnter wait(300) 后 rise 显示，台词按 xp/关卡用 {{if}} 切换
  - 3 次尝试：quiz/photo_lab_quiz 用节点 behavior 记录 attempt，答错按 when(try,eq,1/2/3) 显示一/二/三级提示卡；单题 XP 由 gameRules 的 attemptFactors [1, 0.7, 0.4, 0] 统一计算，不手写 xp 变量
  - 连击与 HUD：连击与 HUD 由运行时 GameSession / ProgressHUD 统一提供（可读 game.combo、game.xp 等 game.* 变量）；连击 3/6/9 时 Score×1.5/×2/×3（仅乘 Score，不乘 XP），答错清零；模板不手写连击/XP 变量，也不做 xp 倍率
  - 探究室任务化：新增 photo_temp 滑块（0-50℃）与光照/CO₂ 联动，「记录产能」按钮 addVar('lab_records',1)，≥3 触发调参大师徽章 + XP
  - 农业三任务进度板：fillBlank/matching/sortable 各自写 agri_blank/match/sort=1 并点亮勾；全 1 时显示徽章 + success 音 + 飘字 + confetti 小礼花
  - 光暗配对挑战：bio-light 增加 matching（光反应↔暗反应 场所/条件/产物 3 对），或 sortable 把 6 张过程卡分入两栏，答对 +1 连击与 XP
  - 先猜后看：photo-compare 增加 quiz（叶绿体基质进行的阶段等 2 题），答对 show('table','fade') 解锁对照表
  - 结算四幕：bio-summary 由运行时 ResultsOverlay 统一演出（报告卡→星级/徽章→XP 滚动→行动按钮，彩纸 40–60 片、全程仅一次全屏庆祝）；星级按统一口径（1★ 完成全部必答 / 2★ 首次正确率 ≥70% / 3★ ≥85% 且未用提示）给出，模板只把节点编入 Page.beat；点赞保留为离线小互动不公开排名
- **多动画段落（motionPlan）**：
  - 开场钩子：封面改为太阳光线 drawLine 0-600ms + 叶片 zoomIn 呼吸 + 标题 riseIn 0/160/320ms，pageEnter 0/300/800ms 三角色气泡，首屏 800ms 内可点开始
  - 页面转场：封面→入职 fade；关卡间 zoom/circle 配关卡标牌；同关 slide；结算 fade（按 TRANSITION_SPECS 语义时长），替换 460-560ms 均一值
  - 章节过场：每关 overlay「第一关·入职简报」按 chapter 语义时长入场（holdMs 600）→fade 退场，配关卡音；调参关用能量充能条
  - 入场错峰：所有页面首屏 ≤800ms、错峰 30-80ms，去 afterPrev 长链；表格/图表/面板第二拍并行；退场比入场快 60-75%
  - 强调与循环：太阳 spinLoop 24-32s、halo pulseLoop 1.8s；答对 pop+粒子+飘字+轻屏震，答错 sway；滑块读数 pop 反馈
  - 结算演出：小节结算 2–3s 报告落位 / 整课结算 4–8s 星级/徽章滑入（统一四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms；星级 300ms 间隔、单颗 220ms pop）→XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s→彩纸 40–60 片+按钮；全程仅一次全屏庆祝；用对象池/单次 effect，音效改 Web Audio 合成控体积
- **奖励 / 结算设计**：XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名：见习→绿叶→光能技师→产能主管→首席工程师→光合大师）；单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出；连击 3/6/9 ×1.5/×2/×3（仅乘 Score，不乘 XP）；星级 1★ 完成全部必答、2★ 首次正确率 ≥70%、3★ 首次正确率 ≥85% 且未用提示；徽章 8 枚（蓝图解读员、双线巡检员、曲线读图师、调参大师、大棚顾问、连击达人、零提示学者、光合认证，采用 BadgeCriterion 结构化条件）；结算四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s），XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s；默认不公开排名
- **预估工作量**：中偏大：约 3–4 小时（加探究室第三滑块与四幕结算约 4–5 小时）

#### 5.2.2 勾股定理：直角三角形三边的关系（`pythagoras`，教学课件，10 页，优先级 high）

- **文件**：`src/templates/pythagoras.ts`
- **保留的教学内容要点**：a²+b²=c² 及「直角三角形、直角边 a/b、斜边 c」前提与逆定理；面积法 9+16=25、赵爽弦图与三种证明思路；勾股数 3,4,5/5,12,13/6,8,10/8,15,17 及梯子/旗杆应用；数学史人物与史实、分层闯关三层与填空 10、12 答案、全部 richNotes 讲解
- **现有基础（优点）**：面积法→赵爽弦图→三种证明→应用→数学史的数学逻辑完整，可分层；已有 3-4-5 方格、弦图关键帧与探索标记 explore_done，具备解谜化基础；内嵌网格、封面主视觉、赵爽弦图 SVG 与音效，离线可跑；分层闯关与史海拾贝小测为游戏化提供现成素材
- **现有互动概括**：翻卡、热点、tabs、sortable、matching、quiz、fillBlank、无变量滑块与 progress 手动重播；演示台集中展示全部动作；缺尝试/提示/计分闭环与关卡收集。
- **去 PPT 感问题与修法**：
  - 问题：页序断裂：课堂小结在第 8/10 页，后面还有数学史与分层闯关（位置：pythagoras.ts 1958-1969（createPythagorasTemplate 页序 pyth-summary→pyth-history→pyth-challenge））→ 改造：重排为入口→面积→弦图→应用→史料馆→分层闯关→结算，小结移末并与结算合并
  - 问题：第 7 页交互演示台是产品功能演示（13 动作/6 事件），偏离教学且 PPT 味最重（位置：pythagoras.ts 977-1182（pyth-lab））→ 改造：降级为封面/结算页的「教师工具箱」入口，内部 tabs 收纳；主线删除该页
  - 问题：封页式版式：每页眉标+标题+卡片网格+底部导航，无连续场景（位置：pythagoras.ts 495-508（封面/探究一长入场与版式）、pyth-apply 与 pyth-history 各页布局）→ 改造：以「勾股密室」机关场景重构：空格可点亮合并、弦图可旋转拼合、勾股数点选、史料馆集章，每页 1 个通关动作
  - 问题：检测与闯关无尝试/提示/计分闭环：quiz 一次判题，计分演示按钮 setVar 即可点亮徽章；提升关滑块无 variableName 仅展示（位置：pythagoras.ts pyth-quiz 页、1691-1704（提升关 slider）、pyth-challenge 挑战关与庆祝 branch）→ 改造：quiz/填空接入 3 次尝试+三级提示+attemptFactors [1, 0.7, 0.4, 0]；slider 加 variableName:'challenge_b' 与动态 c、branch 判勾股数；删除计分演示按钮，庆祝按钮改四幕结算
  - 问题：首屏慢、长等待多、转场均一 480-560ms；无 XP/连击/星级/徽章与角色，仅 confetti 32 与 demo_likes（位置：pythagoras.ts 495-508（长入场、chartReveal 1100ms×2）、pyth-history wait 700/2800、pyth-challenge wait 650/2800、pyth-summary）→ 改造：首屏 ≤800ms；长 wait 改 300ms 气泡；章节 zoom、同关 slide（按 TRANSITION_SPECS 语义时长）；建 XP 6 级（默认阈值 0/60/150/280/450/660）、连击 3/6/9（仅乘 Score，不乘 XP）、星级、7 徽章与毕达哥拉斯/赵爽角色气泡
- **新增互动与玩法**：
  - 角色引导：group('pyth-guide') 毕达哥拉斯+赵爽气泡，pageEnter 依次显示关卡目标与钩子（9+16 为何恰好等于 25？）
  - 面积拼图：3 个 squareBlock 点击收集 explore_blocks，满 2 后合并按钮 toggle 覆盖层 + counterUp 9+16=25 + success 音 + 飘字
  - 证明进度：三种证明 tabs 各含 3 步（H 键步骤升级为 3 个顺序按钮或 sortable），完成一种 addVar('proof_done',1) 给 XP；弦图 3 关键帧加播放/暂停
  - 勾股数生成器：line chart 旁加 slider('b_len',1-20) + 动态 c 与 branch（3,4,5/5,12,13/6,8,10/8,15,17）判定，配 table 点选「找出 3 组勾股数」写 triple_found
  - 数学史任务化：sortable 排序与 matching 人物配对全对才盖章「史料馆馆长」；史海拾贝小测接 3 次尝试与三级提示写 quiz_score
  - 挑战关重做：4 步 stepper 改为基础→提升→挑战→领奖；提升关 slider 加 challenge_b 动态读数与验收计分；基础填空与挑战 quiz 接尝试/提示/attemptFactors [1, 0.7, 0.4, 0]；庆祝按钮接四幕结算
  - 测验与结算：pyth-quiz 改真实提交计分（删除计分演示按钮）；末页由 ResultsOverlay 统一展示星级、7 徽章与最高连击（星级按统一口径，不再手算）
- **多动画段落（motionPlan）**：
  - 开场钩子：封面 1.7s 错峰压到 ≤800ms：3-4-5 主视觉 0ms→公式卡 160ms→三方块 240/320/400ms；pageEnter 600ms 悬念气泡；halo/float/pulseLoop 降频
  - 页面转场：封面→入口 fade；机关间 zoom（机关开启感）+ 标牌；同关 slide；终极试炼 cube；结算 fade（按 TRANSITION_SPECS 语义时长）
  - 章节过场：每关「机关一·面积密室」石门/钥匙 overlay 按 chapter 语义时长入场（holdMs 600）→slide 退场，配解锁音
  - 入场错峰：首屏 ≤800ms、错峰 30-80ms；chartReveal 1100ms×2 改 400-500ms 并行；弦图循环限幅；长 wait 提示改 300ms 气泡；退场快 60-75%
  - 强调与循环：方块合并 pop+粒子飘字+轻屏震；弦图 card-flip/zoom 表达拼合；热点 pulse 低频；progress 改 autoPlay 或答题驱动
  - 结算演出：小节结算 2–3s 成就墙 / 整课结算 4–8s 星级/徽章滑入（统一四幕共 6000ms；星级 300ms 间隔、单颗 220ms pop）→XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s→彩纸 40–60 片+行动按钮；全程仅一次全屏庆祝；复用现有 SVG/音效，新增音效走 Web Audio 合成
- **奖励 / 结算设计**：XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名）；单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出；连击 3/6/9 ×1.5/×2/×3（仅乘 Score，不乘 XP） 跨题累计、答错清零；星级 1★ 完成全部必答、2★ 首次正确率 ≥70%、3★ 首次正确率 ≥85% 且未用提示；7 徽章（面积侦探、弦图解密者、赵爽之印、勾股数猎人、史料馆馆长、连击达人、密室大师，采用 BadgeCriterion 结构化条件）；结算四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s）+ XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s；默认不公开排名
- **预估工作量**：大：约 4–6 小时（含页序重排、演示台降级与关卡/结算新增）

#### 5.2.3 山居秋暝：在王维的诗里看见一幅画（`poem-mountain-autumn`，教学课件，11 页，优先级 high）

- **文件**：`src/templates/poemMountainAutumn.ts`
- **保留的教学内容要点**：《山居秋暝》全诗原文、顺序、颔联/颈联划分与「松间照」「石上流」填空；生字词暝(míng)、浣女、歇；王维字号、「诗佛」「诗中有画」与山水田园背景；意象（明月、松、清泉、石、竹、莲、渔舟）与手法（以动衬静、视听结合、情景交融）；感官分布保留并标注教学示意；主旨情感、诗人对比表、迁移默写（人语响/来相照/石上流）答案；全部 richNotes 讲解与易错提醒
- **现有基础（优点）**：从作者背景→诵读节奏→意象→画面→手法→主旨→检测→迁移的古诗赏析路径完整；已有意象拼景、意境大图 hotspot、情感双滑块与四层 branch 点评，具备寻宝式改造素材；水墨宣纸视觉与锣/提示音/古风音效辨识度高；颔联/颈联、迁移默写与写作支架等语文要素扎实
- **现有互动概括**：意象热点、翻转卡、tabs、滑块+分支、matching、quiz、fillBlank、sortable 与投票按钮；投票点评为写死文本，朗读滑块不驱动进度条，作答无尝试/提示/分值。
- **去 PPT 感问题与修法**：
  - 问题：全 11 页共用「眉标+标题+诗卷/卡片+固定页脚导航」模板，线性平推无章节关卡（位置：poemMountainAutumn.ts 212-241（addFooter 全页同构）、2670-2715（页序））→ 改造：按入境→吟诵台→意象秘境→画境拼图→手法解码→诗心试炼→远方分 6 关，卷轴/印章过场 + HUD 进度，减少常驻页脚
  - 问题：伪互动：主旨投票只显示写死点评，意象 6 热点仅换名称，诗中有画 5 热点只切注记，不影响进度（位置：poemMountainAutumn.ts 1283-1497（poem-theme 投票与四层 branch talk）、874-1133（poem-imagery）、2131-2353（poem-painting））→ 改造：意象热点改为 6 枚印章收集（seals≥6 点亮长卷+XP）；画面 5 细节收集后才解锁注记与 matching；投票后加理由配对 + quiz 才解锁点评，票数仅本机不公开
  - 问题：朗读环节无真实反馈闭环：4 个切换按钮、情感滑块不驱动 75% 进度条，建议靠写死，emotion_quiz 一次判定（位置：poemMountainAutumn.ts 661-871（poem-recite）、1842-2128（poem-emotion slider/progress/建议/quiz））→ 改造：滑块区间用 branch 切换 3 段 progress 显隐并给方案星级；quiz 接 3 次尝试+三级提示；加拍手节拍点顺序点击任务
  - 问题：检测一次定论无尝试/提示/分值：quiz 与 fillBlank 即时判，迁移默写与 sortable 无提示（位置：poemMountainAutumn.ts 1500-1628（poem-quiz）、2356-2609（poem-distant fillBlank/sortable））→ 改造：统一接入 attempt 变量、三级提示卡（诗句定位/首字）与 attemptFactors [1, 0.7, 0.4, 0] 计分；答对自动 success 音 + 墨点粒子 + 加分飘字
  - 问题：奖励薄且无意义：学习星可无限加、confetti 仅末页、无 XP/连击/星级/徽章；音效靠双击或手动按钮；封面约 2.5s 入场、点评 wait 700、转场 480-620ms 均一（位置：poemMountainAutumn.ts 1631-1838（poem-summary 学习星/confetti）、292-452（封面入场）、1283-1497（wait 700）、2670-2715（转场））→ 改造：学习星改条件点亮并入 XP 6 级（默认阈值 0/60/150/280/450/660）、连击 3/6/9（仅乘 Score，不乘 XP）、星级与 6-8 徽章、四幕结算；首屏 ≤800ms；章节 wipe/zoom、同关 slide、结算 fade（按 TRANSITION_SPECS 语义时长）；全部作答自动挂合成音效
- **新增互动与玩法**：
  - 角色引导：group('poem-guide') 王维/月色精灵气泡，封面 0/300/800ms 三段钩子，pageEnter 显示关卡目标，结算按徽章数 {{if}} 换结语
  - 集印册：poem-imagery 6 个 hotspot 各自 addVar('seals',1) + show('seal-x','pop')；seals≥6 显示 scroll-complete（zoom+success 音+小 confetti（≤60 片）+ 由 gameHooks / GameSession 统一记分，不手写 XP 120）
  - 节拍任务：poem-recite 加 pulse 600ms 节拍按钮与 4 个顺序节拍点（btn 或 sortable），完成 addVar('rhythm_ok',1) 给 XP
  - 情感方案判定：滑块 read_pace/emotion_level 后点「提交朗读方案」，branch 判 emotion_level 55-75 且 read_pace 2-3 给 3 星方案，否则给建议；progress 按区间切显隐
  - 画面解锁与主旨论辩：5 hotspot 计数 paint_found≥5 才解锁 painting_note 与 matching；主旨加 3 对诗句↔情感 matching 与 1 题 quiz，通过才显示 talk；票数仅本机
  - 检测与迁移：quiz/fillBlank（松间照、石上流）与 distant 默写（人语响/来相照/石上流）、sortable 接入 3 次尝试+三级提示+attemptFactors [1, 0.7, 0.4, 0]，答对自动 success 音
  - 结算四幕：poem-summary 由运行时 ResultsOverlay 统一演出星级与 7 徽章（1★ 完成全部必答 / 2★ 首次正确率 ≥70% / 3★ ≥85% 且未用提示），模板只把节点编入 Page.beat（不再按模板变量手算星级）；学习星改为条件点亮
- **多动画段落（motionPlan）**：
  - 开场钩子：封面约 2.5s 压到 ≤800ms：月晕 0→明月 zoomIn 120→远山 200→标题 riseIn 280→印章 pop 420ms；pageEnter 一条角色钩子气泡替代长提示
  - 页面转场：封面→入境 fade；关卡间 zoom 或 wipe（画卷展开 overlay）；同关 slide；诗与远方→结算 circle+月轮收拢（按 TRANSITION_SPECS 语义时长）
  - 章节过场：每关卷轴/印章 overlay scaleX 0→1 按 chapter 语义时长展示关卡名（如第二关·吟诵台）→停 holdMs 600→slideUp 退场，配锣声
  - 入场错峰：首屏 ≤800ms；诗句 typewriter 首行 ≤1.2s、其余 80ms 错峰并行；卡片 30-80ms；移除 wait 700 类长等待（改 300ms 内）；barFill 1500ms 改 600ms 或答题驱动
  - 强调与循环：明月 breathe/月晕 pulseLoop 4-6s；意象热点 sway + hover 放大；答对 pop+墨点粒子+飘字「意象+1」，答错 sway+提示音；选中卡 hoverLift+pulse
  - 结算演出：小节结算 2–3s 月轮升起长卷展开 / 整课结算 4–8s：4 要点卡+星级逐亮（300ms 间隔、单颗 220ms pop）+徽章滑入→XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s→彩纸 40–60 片+金句 typewriter+按钮；全程仅一次全屏庆祝；退出比入场快 60-75%
- **奖励 / 结算设计**：XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名：书童→画师学徒→吟诵者→意象画师→月下画师→诗境宗师），HUD 称「诗心值」；单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出；连击 3/6/9 ×1.5/×2/×3（仅乘 Score，不乘 XP） 称「诗兴」；星级 1★ 完成全部必答、2★ 首次正确率 ≥70%、3★ 首次正确率 ≥85% 且未用提示；7 徽章见上（采用 BadgeCriterion 结构化条件）；结算四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s）+ XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s；投票仅本机、默认不公开排名
- **预估工作量**：中：约 3–4 小时

#### 5.2.4 At the Airport：机场出行英语情景课（`english-airport`，教学课件，11 页，优先级 high）

- **文件**：`src/templates/englishAirport.ts`
- **保留的教学内容要点**：6 核心词 boarding pass/passport/gate/luggage/security check/departure 与 4 组连线答案；3 幕对话文本与 9 个高频句型（Could you...? / Here you are. / May I see...? 等）；登机牌信息 PVG→LHR、EN-2026、登机口 B12、座位 18A 及 4 个 label；安检 4 步排序与 liquids/laptop/belt 答案；到达与转机对话、到达填空（EN-2026/B12/18A）与排序答案、分层口语作业与全部 richNotes 讲解
- **现有基础（优点）**：机场动线（值机→安检→登机→到达）与 6 核心词、9 句型、登机牌信息教学准确完整；三幕对话、安检三任务综合校验与到达转机填空可作为关卡底稿；内嵌 SECURITY/TERMINAL SVG 与 chime/success 音效，离线可跑；分层口语作业、活动流程与 richNotes 备注齐全
- **现有互动概括**：翻转卡、三幕对话、热点、matching、fillBlank、sortable、quiz、自评滑块与进度打卡；口语打卡与角色扮演为点按钮即完成的伪任务，全部判定一次性、无尝试/提示/计分。
- **去 PPT 感问题与修法**：
  - 问题：11 页均为「眉标+标题+导语+插画/卡片+底部上下页」同构版式，机场主题未包装成连续动线（位置：englishAirport.ts 3072-3116（页序）、555-727（封面）、768-880（词汇）、2099-2419（安检）、2690-3069（到达））→ 改造：以「SKYWAY 登机通关」主线分 6 关（出发大厅/值机/安检/登机口/登机/到达），护照集章 + 关卡标牌过场，常驻导航改推进/盖章按钮 + HUD
  - 问题：伪任务：时间线 4 个打卡按钮点一下即加 20%，角色扮演 4 任务卡点「完成」即 tasks_done+1 并领徽章（位置：englishAirport.ts 1267-1484（air-timeline，约 1381-1395）、1521-1744（air-roleplay，约 1669-1686））→ 改造：打卡前置 quiz（选正确英文表达）或 fillBlank，答对才推进并给 tick；每张任务卡改选回应 2 选项 quiz 或 4 句 sortable，写 rp_q1..q4，答对才完成并给 XP
  - 问题：检测与情景校验无尝试/提示/计分：随堂 2 题 quiz、安检 quiz、到达 quiz 与填空均为即时或一次性汇总，checkBtn 仅 ok/retry 文本（位置：englishAirport.ts 1748-1877（air-quiz，约 1839-1851）、2099-2419（安检 checkBtn 三层 branch）、2690-3069（到达打卡 branch））→ 改造：所有作答接 attempt 变量+三级提示（关键词/首字母/句型）+attemptFactors [1, 0.7, 0.4, 0]；checkBtn 改分步进度面板与星级；答对自动合成音效+粒子飘字
  - 问题：示例数据与自评写死：掌握度柱状图固定 88/84/80/86，自评滑块 syncFromVariable:false 且不显示数值，热点只换 label（位置：englishAirport.ts 2423-2686（air-boarding slider 与 bar chart）、1105-1263（air-info 4 热点））→ 改造：掌握度图按真实作答变量用 branch 切换 chart 显隐；slider 加 variableName 与 {{brd_score}}% 动态文本；信息热点改「核验登机牌」收集 + 2 题小测（航班 EN-2026/登机口 B12/座位 18A）
  - 问题：奖励单一且无叙事：仅 confetti 60 与单枚起飞徽章，无 XP/连击/星级；音效需双击卡或按按钮；封面无角色钩子且 routePlane 延迟 2600ms（位置：englishAirport.ts 1915-2095（air-summary，约 2049-2067）、1521-1744（起飞徽章）、555-727（封面 audioBtn 与 routePlane））→ 改造：建 XP 6 级（默认阈值 0/60/150/280/450/660）、连击 3/6/9（仅乘 Score，不乘 XP）、星级与 6-8 徽章并做四幕结算；全部作答/盖章自动合成音效；新增地勤 Nina/旅客 Leo 角色 0/300/800ms 钩子对话，routePlane 800ms 内飞过
- **新增互动与玩法**：
  - 角色引导：group('air-guide') 地勤 Nina/旅客 Leo 气泡，封面 pageEnter 0/300/800ms 三段钩子，各关入口显示角色任务台词
  - 护照集章：变量 stamps(0-6) 与 6 个 hidden 印章 group；通关于 addVar('stamps',1)+show('stamp-x','zoom')+success 音+飘字「+1 章 +XP」，HUD 显示 3/6
  - 对话角色扮演：每幕对话加 1 题 quiz（选正确回应），答对气泡变绿推进，答错显示关键词提示；9 个句型 hotspot 点击 addVar('phrases',1) 集齐给 XP
  - 核验登机牌：air-info 4 热点 addVar('info_checked',1) 点亮字段勾，加 2 题 quiz 核验航班号/登机口/座位/登机时间，全对盖章
  - 安检分步进度：sec_fill/sec_sort/sec_quiz 各写变量点亮 3 项勾并接入 3 次尝试+三级提示（首字母/关键词/步骤）+attemptFactors [1, 0.7, 0.4, 0]；听力 quiz 加「重听」按钮
  - 时间线真打卡：每个打卡按钮前置 quiz/fillBlank，答对才 addVar('speak_done',20)、显示下一条 progress 与 tick；4 步到 100% 显示 speakDone+success
  - 角色扮演真任务：4 任务卡改为 2 选项 quiz 或 4 句 sortable，写 rp_q1..q4，3 次尝试+三级提示，答对才 tasks_done+1；≥4 触发起飞徽章与 XP 结算
  - 到达转机与结算：fillBlank(EN-2026/B12/18A)、sortable、quiz 接尝试/提示/分值；air-summary 增加四幕结算（登机牌翻面汇总→6 印章+星级→XP 滚动→confetti 60+按钮），活动流程折叠为作业说明
- **多动画段落（motionPlan）**：
  - 开场钩子：封面入场压到 ≤800ms：登机牌 slideInLeft/zoomIn 0→条码 wipeIn 150→航线 float-x 260→标题/startBtn 400ms；routePlane 提前到 800ms；pageEnter 加广播式钩子气泡
  - 页面转场：封面→值机 fade；值机→安检→登机口 slideLeft；登机/起飞 zoom 或 push；到达→结算 cube；替换 500-620ms 均一值（按 TRANSITION_SPECS 语义时长）
  - 章节过场：每关指示牌式 overlay「安检通道 · SECURITY」+ 盖章图标 按 chapter 语义时长入场（holdMs 600）→slideUp 退场，配盖章音；6 关按值机蓝/安检橙/登机绿/到达青区分
  - 入场错峰：首屏 ≤800ms、错峰 30-80ms；安检 pageEnter wait 400 保留但首屏可交互；时间线 5 条 progress 改顺序 barFill 300ms 或打卡驱动；退场快 60-75%
  - 强调与循环：答对选项 pop+粒子+飘字「Perfect! +XP」+轻屏震，答错 sway 抖动+红闪；印章 zoomIn；对话气泡 riseIn 80ms 错峰；进度条 barFill
  - 结算演出：小节结算 2–3s 登机牌翻面汇总 / 整课结算 4–8s：6 印章逐个盖章+星级（300ms 间隔、单颗 220ms pop）→XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s→彩纸 40–60 片+登机成功收尾；全程仅一次全屏庆祝；退出比入场快 60-75%
- **奖励 / 结算设计**：XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名：初次乘机→登机新手→安检小达人→通关旅客→SKYWAY 金卡会员→SKYWAY 荣誉会员）；单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出；连击 3/6/9 ×1.5/×2/×3（仅乘 Score，不乘 XP）；星级 1★ 完成全部必答、2★ 首次正确率 ≥70%、3★ 首次正确率 ≥85% 且未用提示；8 徽章（值机小能手、登机牌核验员、安检通关、广播达人、时间线打卡王、角色扮演之星、连击达人、金色登机牌，采用 BadgeCriterion 结构化条件）；结算四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s）+ XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s；默认不公开排名
- **预估工作量**：中偏大：约 3–5 小时

#### 5.2.5 探究凸透镜成像规律（`optics-lens`，教学课件，11 页，优先级 medium）

- **文件**：`src/templates/opticsLens.ts`
- **保留的教学内容要点**：u>2f 倒立缩小实像(f<v<2f)、u=2f 倒立等大(v=2f)、f<u<2f 倒立放大实像(v>2f)、u=f 不成像、u<f 正立放大虚像(同侧、光屏承接不到)；f=10cm、2f=20cm、1/f=1/u+1/v 与「一倍焦距分虚实，二倍焦距分大小」「物近像远像变大」；实像/虚像判断标准（能否光屏承接、异侧/同侧）；4 区间边界 20/10 与 u_cm 5-30cm 光路准确性；误差分析：多次测量取平均、像最清晰+视线垂直、u 近 f 时像距敏感、15.2/14.8 平均 15.0 与 u=15→30.6 示例；安全规范、6 器材、相机 4 部件（取景器不参与成像）、近视凹/远视凸；richNotes 全保留
- **现有基础（优点）**：凸透镜成像规律探究主线（光路→概念→4 区间→数据→误差→应用→眼睛→检测）物理逻辑严密；核心探究的滑块 5-30cm + 四层 branch 自动判区间与 u=f 特例，是全套模板中最强的互动底座；内嵌光具座/眼睛 SVG 与 chime/success/alert 音效，离线可跑；误差表、平均/偶然填空与 4 对现象↔原因连线体现实验严谨性
- **现有互动概括**：热点、翻转卡、tabs、5 项排序、u_cm 滑块+四层 branch 自动判断、眼睛滑块+三层 branch、填空/连线/quiz 与查看结果嵌套 branch；探索链已强，但缺尝试/提示/收集目标，热点只弹说明，奖励仅 confetti 36。
- **去 PPT 感问题与修法**：
  - 问题：11 页同构「眉标+标题+导语+并排面板卡+固定底栏」，实验被切成知识卡片；opt-eye 一页并排光路图/三标签/滑块卡/连线/选择/作业 6 块，信息过载（位置：opticsLens.ts 1839-1991（opt-apps）、1994-2313（opt-eye）、2316-2501（opt-quiz））→ 改造：以暗室实验室连续场景重构：每页 1 个主动作 + 1 个辅助面板；opt-eye 拆为诊断任务卡 + 光路舞台用 branch 切换；opt-quiz 易错 flip 改结算前提示层；关卡标牌过场 + HUD 替代常驻底栏
  - 问题：入场串行过长、首屏互动晚：封面约 3.2s；误差页 afterPrev 串 10 余项（含 barFill 1100ms）；audioBtn 延迟 900-950ms（位置：opticsLens.ts 602-616（封面入场）、1800-1817（opt-error 入场）、1963-1972（opt-apps）、2470-2482（opt-quiz））→ 改造：首屏 ≤800ms：标题 0 + 主交互卡 80-200ms；长链拆两拍并行 30-80ms 错峰；barFill 1100ms→400ms 或任务驱动；audioBtn 600ms 内；退场快 60-75%
  - 问题：检测无尝试/提示/计分档：fillBlank 与 quiz（checkMode:'instant'）、eye_quiz、step_quiz 一次定论，查看结果仅全对/待巩固文本（位置：opticsLens.ts 2332-2350（fillBlank）、2359-2379（quiz）、2187-2206（eye quiz）、约 897-917（step_quiz）、2404-2417（查看结果 branch））→ 改造：全部作答接 attempt 变量+三级提示卡+attemptFactors [1, 0.7, 0.4, 0] 计分；查看结果按分值显示 1-3 星与错题回看（goto opt-inquiry）；答对自动合成音效+粒子+轻屏震
  - 问题：强互动缺任务目标：器材 6 热点、概念 5 热点、安全 3 热点只弹说明/切状态；核心探究判完区间无记录无收集；record 按钮只是演示累加 4 组（位置：opticsLens.ts 器材页（约 700-900 行前）、概念页 5 hotspot、opt-inquiry（约 1000-1200）、1731-1770（recordBtn））→ 改造：热点收集计数（gear_found/safety_done）集齐给奖章；探究页加 found_cases 印章（4 区间+u=f 共 5 枚）与「记录这组数据」写 4 行记录卡，≥4 组才 chartReveal 解锁曲线；record 改 4 段 progress 点亮
  - 问题：奖励与音效不闭环、无叙事：末页仅 confetti 36、规律卡 hoverLift 与 counterUp，无 XP/连击/星级/徽章；chime/success 需点按钮或双击标题；封面无角色，welcome 只是 280×48 文字条（位置：opticsLens.ts 2504-2662（opt-summary）、2450-2454 与 2436-2437（手动 success 音）、1784/1789-1795（welcome wait 450）、opt-steps pageEnter wait 500）→ 改造：建 XP 6 级（默认阈值 0/60/150/280/450/660）、连击 3/6/9（仅乘 Score，不乘 XP）、7 项星级与 7 徽章、四幕结算；作答反馈自动挂 Web Audio 合成音效，封面改静音开关；新增小光/AI 角色气泡与 0/300/800ms 钩子（30cm 与 5cm 会成同一个像吗）
- **新增互动与玩法**：
  - 角色引导：group('opt-guide') 研究员小光/AI 助手气泡，封面 0/300/800ms 钩子（30cm 与 5cm 会成同一个像吗），每关 pageEnter 显示任务目标，welcome 改 300ms 气泡
  - 器材清单：6 个 spot 点击 addVar('gear_found',1) 点亮清单勾，≥6 给奖章+XP；加 1 题多选题 quiz（multi）核验所需器材
  - 安全考核：3 安全热点写 safety_done 并动态显示「已自查 {{safety_done}}/3」，满 3 才可提交；5 项 sortable 错时给一级提示；step_quiz 接 3 次尝试+三级提示+attemptFactors [1, 0.7, 0.4, 0]；timer 180s≤120s 加 XP
  - 4+1 区间发现：自动判断首次判出区间时 show('case-found-x','pop') 与 addVar('found_cases',1)，≥5 给「四区发现者」徽章+XP 150；加「记录这组数据」按钮写 4 行记录卡，≥4 组才 chartReveal 解锁曲线与洞察卡
  - 误差诊所：err_blank 与 err_match 接尝试/提示/分值；recordBtn 改 4 段 progress 依次点亮（25/50/75/100%）+ record_count，满 4 显示达标+success 音+数据严谨之星
  - 眼睛诊断任务：eye_focus 滑块+判断按钮 branch 保留，改为诊断 3 位病人（近视/远视/正常），每诊断对 addVar('eye_done',1) 切病例卡，3 位全对给眼科小医生徽章；eye_quiz 接 3 次尝试
  - 检测与结算：blank_score/quiz_score 接尝试/提示/attemptFactors [1, 0.7, 0.4, 0]，查看结果按分值显示星级与错题回看；flip 翻面写 flip_read；opt-summary 四幕结算（报告单→星级/徽章→XP 滚动→confetti 60+证书），全部作答自动挂合成音效
- **多动画段落（motionPlan）**：
  - 开场钩子：封面三条光线与提示等约 3.2s 压到 ≤800ms：主光轴与透镜 wipeIn 0→三光线 drawLine 120/220/320 并行→标题 400→startBtn pop 520ms；coverTip 改角色气泡，首屏可点开始
  - 页面转场：封面→报到 fade；同关 slide；关卡间 zoom + 标牌；进考核 push；结算 fade；替换 480-560ms 均一值（按 TRANSITION_SPECS 语义时长）
  - 章节过场：每关「第二关·光路入门」实验标牌/光阑 overlay 按 chapter 语义时长入场（holdMs 600）→fade 退场，配解锁音；探究关用光屏亮起白闪过场
  - 入场错峰：全页首屏 ≤800ms、错峰 30-80ms；重点改 opt-error（表+填空首拍，matching/flip/record 第二拍并行，barFill→400ms）；audioBtn 600ms 内；welcome wait 500→300；退场快 60-75%
  - 强调与循环：答对 pop+粒子+飘字+轻屏震，答错 sway；区间切换 case 光路 zoom + 结论卡 riseIn；热点 pulse 降频；计数器/进度条由操作驱动；flip card-flip 与徽章 pop
  - 结算演出：小节结算 2–3s 实验报告单落位 / 整课结算 4–8s：星级与 7 徽章滑入（300ms 间隔、单颗 220ms pop）→XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s→彩纸 40–60 片+证书卡；counterUp 1300ms 缩到 700ms；退出比入场快 60-75%
- **奖励 / 结算设计**：XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名：实验助手→见习实验员→光学实验员→光学研究员→光学工程师→首席光学工程师）；单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出；连击 3/6/9 ×1.5/×2/×3（含自动判断首次正确；仅乘 Score，不乘 XP）；星级 1★ 完成全部必答、2★ 首次正确率 ≥70%、3★ 首次正确率 ≥85% 且未用提示；7 徽章（安全操作员、器材管家、光路绘图师、四区发现者、数据严谨之星、眼科小医生、光学工程师，采用 BadgeCriterion 结构化条件）；结算四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s）+ XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s；默认不公开排名
- **预估工作量**：中：约 2.5–4 小时（探究链已强，主要在反馈层、收集目标与结算）

#### 5.2.6 酸碱中和反应探究（`chemistry-neutralization`，教学课件，10 页，优先级 high）

- **文件**：`src/templates/chemistryNeutralization.ts`
- **保留的教学内容要点**：化学准确性：酚酞遇碱变红、逐滴加酸红色恰好褪去；中和反应实质 H⁺ + OH⁻ = H₂O；中和反应放热、通常不需加热；生成盐和水的反应不一定是中和反应（如 CO₂ + 2NaOH = Na₂CO₃ + H₂O）。；pH 与指示剂：pH<7 酸性（石蕊红、酚酞无色）、pH=7 中性、pH>7 碱性（石蕊蓝、酚酞红）；pH 试纸使用禁忌（不先润湿、不直接浸入）。；滴定曲线：约 10 mL 处 pH 由约 12 骤降到约 2（示例数据），酚酞恰好褪色即滴定终点。；方程式与微粒观：NaOH + HCl = NaCl + H₂O；Ca(OH)₂ + 2HCl = CaCl₂ + 2H₂O；H⁺ + OH⁻ = H₂O；Na⁺、Cl⁻ 为旁观离子。；盐与复分解：Na₂CO₃（纯碱/苏打，溶液显碱性）、NaHCO₃（小苏打）；复分解反应条件为生成沉淀、气体或水。；实验操作规范：护目镜、胶头滴管垂直悬空、逐滴加入并振荡、防止局部过量；虚拟实验台记录单与重置实验；分层作业（基础/提升/挑战）与 richNotes 板书/过渡；全部现有 SVG 与 WAV 素材保留。
- **现有基础（优点）**：教学主线完整：生活情境 → 实验现象 → 微观本质 → pH 定量 → 生活应用 → 盐与复分解 → 检测 → 虚拟实验，符合初中化学「宏观—微观—符号」三重表征。；化学表述准确：H⁺+OH⁻=H₂O 实质、中和放热、pH<7/=/ >7、酚酞与石蕊变色、滴定曲线突跳、复分解反应条件、Na₂CO₃ 与 NaHCO₃ 俗名及用途。；虚拟实验台（取碱—滴酸—记录）、pH 三档 branch、检测三题聚合 branch 已是可复用的状态机/条件分支范式。；题型覆盖广：选择、填空（含多写法答案）、连线、排序、步骤条、滑块、翻转卡、标签页、热点。；内嵌 3 张原创 SVG（滴定装置、微观示意、pH 色阶）+ 3 段 WAV（click/success/alert），离线可用且体积可控。；每页 richNotes 含时间、目标、要点、提问与答案、操作、板书与过渡，教师可直接照讲。
- **现有互动概括**：现有互动覆盖：滑块 1 个（pH 0–14，写 chem_ph）、选择题 4 道（3 道检测 + 1 道投票）、填空 2 组、连线 1 组（4 对）、拖拽排序 1 组（5 步）、可点步骤条 1 个、60 秒计时器 2 个、热点 10 个、翻转卡 5 张、标签页 2 组、进度条 1 个、粒子特效 1 个（confetti），以及虚拟实验台（取碱、滴酸、记录、重置、动画、音效）和大量 keyDown（F/1/2/R）与点击空白收起交互。玩法主线是「看装置/翻卡 → 点热点 → 做一题 → 点『统计结果』看一条全对/再检查提示」；判题结果写在 chem_q1/chem_q2/chem_blank/chem_fill/chem_match/chem_sort 等变量里，但无尝试次数、无得分、无跨页进度，计时器与结果无联动。虚拟实验台用 chem_sim_state / chem_sim_drops + 嵌套 branch，已是可复用的状态机雏形。
- **去 PPT 感问题与修法**：
  - 问题：全套 10 页共用同一张幻灯片骨架：眉标 + 大标题 + 副标 + 卡片 + 右下「上一页/下一页」+ 页码 + 页脚，页与页之间只是翻页。（位置：chemistryNeutralization.ts L109-230（pageKicker/pageTitle/pageNum/navButtons 模板），各页 add(...prev,next,num,footer)，如 L3284-3287、L5080-5102）→ 改造：把 10 页重组成「5 个关卡 + 终测」，页顶改为「关卡进度 x/5 + 当前 XP」，删掉每页固定页脚与页码；关卡间插入 chapter 过场卡（holdMs 600；隐藏 group + show/wait/hide），若新增过场页需同步 meta.ts 的 pages 数。
  - 问题：每页换一种转场特效（fade→slideLeft→slideUp→zoom→slideRight→blinds→cube→push→circle→fade），是 PPT 切换特效库而非「转场语义」。（位置：各页 page() 第 4 参数：L495、L1000、L1401、L1856、L2258、L2781、L3077、L3333、L3737、L4549）→ 改造：只保留 3 种语义转场：推进 slideLeft、进入实验室/终测 zoom、回溯 fade（按 TRANSITION_SPECS 语义时长）；删掉 blinds/cube/circle/push（L2781、L3077、L3333、L3737）。
  - 问题：入场节奏每页一套，关键入口出现太晚：翻页键延迟 880–920ms、页脚 960ms、pH 曲线 0.38s+1.1s（约 1.48s）、结课寄语 1020ms 起，超过首屏 ≤800ms 的标准。（位置：L1825-1828、L2747、L3706-3707、L5135-5137 等 animate(prev/next/footer/ending) 片段）→ 改造：首屏核心（标题 + 当前任务）250ms 内到位，卡片 30–60ms 错峰，所有按钮 0–120ms 可见；整体入场 ≤800ms，退出 180–220ms（比进入快 60–75%）；chartReveal 拆成先出坐标轴再逐条画线。
  - 问题：「读卡片/点热点」占一半页面：目标页仅 3 个 interact（翻卡、打卡 toggle、跳转），微观页只有 tabs + 3 热点 + 翻卡，应用页/盐页以表格与标签阅读为主，没有决策与得分。（位置：L995-1395（第 2 页）、L1851-2252（第 4 页）、L2776-3071（第 6 页）、L3072-3327（第 7 页））→ 改造：把翻卡/热点/标签改成「先答后揭」小任务：翻卡前加二选一按钮（判断用什么原理），点对显 +XP 飘字；热点改成「找出 3 个关键粒子」并计数；标签页每次切换配 1 道即时判断题（隐藏 quiz 节点 + branch 出结果）。
  - 问题：判题无成本、可无限重试：「统计结果」只能给出「全对/再检查」两条提示且可重复点；pH 判断按钮无限点无代价；quiz 判错后点「再做一次」重新来过，全程不记尝试次数。（位置：L3661-3682、L2694-2722，各 quiz checkMode:'instant'（如 L3262、L3358））→ 改造：加「提交本题」按钮 + 尝试计数（chem_q1_tries 等）：按统一 attemptFactors [1, 0.7, 0.4, 0] 由 gameRules 计 XP，正确后写 done 变量防重复；失败给 shake + 提示；三级提示（求助小滴，扣 20/40 XP）让 10 秒闭环成立。注意运行时 quiz 的「再做一次」是内置重置、不会触发模板交互，尝试次数需靠额外按钮或引擎补答题回调。
  - 问题：计时器是装饰：60 秒限时观察（L1493）与 60 秒检测（L3456）都 autoStart:false，没有变量接收超时，也不影响任何结果。（位置：L1493-1508、L3456-3470（timer 节点））→ 改造：把计时接入计分：开始按钮启动后「按时完成」给时间加成；检测页改 10 秒/题节奏，超时锁定并进入提示；TimerNode 没有 variableName（不会写变量），若需自动超时分支要引擎补 timer 结束事件，否则用「交卷」按钮人工截止。
  - 问题：奖励与表现脱钩：进入小结页彩带即自动播放（autoPlay:true），「领取学习徽章」一键点亮，与此前答题成绩无关；「我记住了」只是 toggle 一个变量。（位置：L4553-4567（confetti autoPlay:true）、L5109（badgeBtn show）、L1351（chem_gl_ok toggle））→ 改造：把彩带/徽章/音效改成条件触发：结算按钮/ResultsOverlay 读取 GameSession 统一统计的 xp、正确题数与尝试档位；6–8 枚徽章按 BadgeCriterion 条件逐枚解锁（未达成显示暗色槽 + 提示）；「我记住了」与目标页小测绑定。
  - 问题：虚拟实验台 1 滴就必到终点：滴加分支只判断 state==base 就切 neutral，没有「滴过量变酸」的边界，也没有滴数手感。（位置：L4440-4458（hclBtn 分支）、L4462-4474（记录分支））→ 改造：用 chem_sim_drops 做三档：1 滴=恰好 / 2 滴=略过量提示 / ≥3 滴=滴过头（溶液回红、shake、显示「滴过头了」），把「误差」变成可玩的教学点；再加滴落 dropIn 与杯体变色 flash。
- **新增互动与玩法**：
  - 【尝试计分·防重复】每道 quiz/fill/matching/sortable 旁加「提交本题」btn：用节点 behavior 记录 attempt 与 done（如 chem_q1_done），先 branch(when('chem_q1_done','neq','yes')) 防重；单题 XP 由 gameRules 的 attemptFactors [1, 0.7, 0.4, 0] 统一计算（模板不手写模板级 XP 变量），并 setVar('chem_q1_done','yes')；答对 show 隐藏飘字节点（+XP，riseIn+pop）+ 音效，答错题目 group play 'shake'。
  - 【三级提示】每题配「求助小滴」btn：按 chem_hint_lv 依次 show 提示 1/2/3（三个隐藏文本节点）并 setVar('chem_hint_lv','1'/'2'/'3')；1 级免费、2/3 级给思路并记入 hint 次数（影响 3★「未用提示」判定），不手写 XP 扣分（文案复用现有 explanation 与备注要点）。
  - 【连击与等级】连击、XP 与等级由运行时 GameSession 统一统计（可读 game.combo、game.score、game.xp、game.level 等 game.* 变量）：连击 3/6/9 时 Score×1.5/×2/×3（仅乘 Score，不乘 XP），答错清零并 show 连击徽章（pop + sparkles）；HUD 由 ProgressHUD 统一显示 {{game.xp}} / 660 与 Lv.，模板只配置 settings.game，不新增模板级连击/XP 变量。
  - 【虚拟实验台·准度挑战】按 chem_sim_drops 做 1/2/≥3 滴三档：1 滴恰好、2 滴略过量、≥3 滴滴过头（溶液回红、shake）；「记录现象」按钮按档位 branch 出实验证书 + 星级（星级按统一口径：1★ 完成全部必答、2★ 首次正确率 ≥70%、3★ ≥85% 且未用提示）；实验台结果计入 GameSession 的任务成绩，由 gameRules 统一折算 XP，不在模板里手写 +150/+90/+30。
  - 【关卡过场卡】新增 5 组 group（关卡编号 + 名称 + 目标 + 图标，visible:false）；上一关「下一关」goto 后，下一关 pageEnter 执行 show('xx-gate','zoom') → wait(600)（holdMs）→ hide('xx-gate','fade')，转场按 TRANSITION_SPECS 语义时长。
  - 【配方工坊】把 chem-app-match 的 4 对配对与 chem-app-fill 的 3 空串成一条线：每条连线正确与填空全对计入 GameSession 任务成绩（由 gameRules 统一折算 XP，不在模板里写 +20/+80），汇总成「除酸配方卡」。
  - 【课堂竞速（可选）】检测页 timer 60 秒 + 「抢答」按钮；只显示本组连击与剩余时间，结算页给本组成绩自查卡；默认不公开排名、不投屏。
  - 【结算四幕】第 10 页改为结算：新增隐藏节点（蒙层、三颗星、XP 文本、徽章墙、称号），由「查看战绩」按钮启动 4 段 wait 序列（见 motionPlan）。
- **多动画段落（motionPlan）**：
  - 开场钩子（前 3 秒）：封面 pageEnter → 滴管下滴 dropIn 260ms → 红液 hide + 无色 show（叠 flash）→ 飘字「恰好褪色！」pop → 主标题 riseIn → 气泡 effect 轻量循环（count 12、speed 0.5）；前 60 秒内用「小滴」对话气泡（文本 + 头像 icon）在每关开头说一句引导。
  - 页面转场只留 3 种：推进 slideLeft、进入实验台/终测 zoom、回看 fade（按 TRANSITION_SPECS 语义时长）；删掉 blinds/cube/circle/push（替换 L2781/3077/3333/3737）。
  - 章节过场：5 张关卡卡按 chapter 语义时长转场 + holdMs 600 留守（show zoom → wait → hide fade），卡上显示「关卡 x/5 · 目标 · 可得分」。
  - 入场错峰：首屏标题 0、任务卡 40、核心交互 60–120ms；prev/next 从 880–920ms 改到 0–120ms；整体 ≤800ms；退出用 riseOut/fadeOut 180–220ms（比进入快 60–75%）。
  - 强调与循环：滑块把手、滴定管热点、当前步骤常态 pulseLoop/breathe；答对 pop + sparkles + success 音；答错 shake + flash；滴数/XP 用动态文本 + counterUp；chartReveal 先画轴再逐点。
  - 结算演出四幕：① 蒙层 fade + sparkles；② 三颗星逐颗 pop（300ms 间隔、单颗 220ms pop）；③ XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s；④ 徽章墙 + 称号 + 条件彩带 + success 音；全程可点「跳过」立即收束。
  - 性能与体积：新增动效全部用现有 shape/group/effect（ParticleContainer 路径）与动画预设（pop/shake/flash/pulse/sparkles），不引入位图；音效复用 chime 变体并申请 1 个 combo 变体，项目 JSON 增量 ≤10KB，不含运行时代码。
- **奖励 / 结算设计**：XP 满级 660；单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出，不由模板手算。XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名：见习化验员→滴定学徒→中和技师→酸碱专家→中和大师→首席化验师）。连击：连续答对 3/6/9 次 → ×1.5/×2/×3（仅乘 Score，不乘 XP），答错归零（显示连击条 + 音效），XP 只拿 xpMilestones 的 8/14/20 小额奖励。星级：1★ 完成全部必答；2★ 首次正确率 ≥70%；3★ 首次正确率 ≥85% 且未用提示。徽章 7 枚：第一滴、精准控滴、方程式书写者、酸蚀克星、火眼金睛、连击达人（combo≥6）、中和大师（满星），采用 BadgeCriterion 结构化条件。结算四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s），展示 XP/等级/星级/徽章墙/各关正确率；离线单机、默认不公开排名；保留课堂投票作兴趣调查（不计分）。音效复用 chime-click/success/alert + 连击音 + 静音开关。
- **预估工作量**：大：约 6–8 小时（10 页模板内改 100+ 处：XP/连击变量串 10 页、5 张关卡过场卡、结算页重做、实验台三档分支）

#### 5.2.7 分数的初步认识（`fraction-intro`，教学课件，10 页，优先级 high）

- **文件**：`src/templates/fractionIntro.ts`
- **保留的教学内容要点**：「平均分」是分数的前提：不平均分（随便掰开）不能用 1/2 表示——翻转卡、选择、填空继续考这一点。；分数的读写与各部分名称：分母表示平均分成的份数，分子表示取的份数，分数线表示平均分；先读分母再读分子。；几分之一与几分之几：平均分成 n 份取 1 份是 1/n，取 k 份是 k/n（如 5/12）。；大小比较：分子相同分母越大每份越小；分母相同分子大的分数大；分数墙/直条图直观。；生活实例：月饼 1/4、4/4=1、披萨 1/8、巧克力 12 格、时间、测量。；分层作业三档（★/★★/★★★）与课堂小结四要点；全部原创 SVG 图示与 WAV 提示音（click/chime/success）保留。
- **现有基础（优点）**：小学三年级直观图示丰富：原创 SVG 披萨、月饼、圆形/长方形/条形模具、分数墙、巧克力方格，全部内嵌、离线可用。；「平均分」核心概念贯穿始终：翻转卡、选择、填空、分数墙都在重复强化这一前提。；题型多样：滑块、连线、排序、选择、填空、步骤条、热点、标签页，且多为即时反馈。；页面结构清楚，有学习路线、四项目标、分层作业（★ 难度）与课堂投票。；多数页面入场动画紧凑（≤500–600ms），比其余模板轻快；「闯关练习」「互动演示台」已是天然的游戏化容器。；演讲者备注含完整课堂语言、提问与答案、操作提示，教师可直接照讲。
- **现有互动概括**：现有互动：滑块 3 个（份数 2–12，写 frac_parts / frac_cmp_den / frac_lab_parts）、选择题 5 道（含 1 道投票多选题）、填空 3 组、连线 2 组、拖拽排序 1 组、可点步骤条 1 个、计时器 2 个（30s/90s）、热点 14 个、翻转卡 3 张、标签页 1 组、进度条 1 个（25）、粒子特效 1 个；「闯关练习」用嵌套 branch 按 q1/q2/blank/match 给 win/good/retry 三档结果卡，可重来；「互动演示台」可切换三种模具 + 滑块 + 判断 + 操作计数。所有判题即时判对错，但无计分、无尝试次数、无跨页 XP；3 个滑块与 2 个判断按钮玩法趋同。
- **去 PPT 感问题与修法**：
  - 问题：幻灯片骨架：每页 kicker + 大标题 + 导语 + 页码 + 上一页/下一页 + 页脚提示，10 页彼此独立，是线性翻页课件。（位置：fractionIntro.ts L169-211（pageKicker/pageTitle/pageLead/pageNum）、L256-294（navPrev/navNext）、各页 add(...prev,next,hint)）→ 改造：改为「6 个关卡 + Boss 闯关 + 结算」结构：页顶换「关卡进度 + 当前 XP」，删除每页页码与页脚；关卡入口插 chapter 过场卡（holdMs 600），闯关页加逐关推进。
  - 问题：转场玩具化：每页一种转场（fade→slideLeft→zoom→circle→slideUp→blinds→slideRight→cube→wipe→fade），像 PPT 切换特效库，没有「推进/回看/章节」语义。（位置：各页 page() 第 4 参数：L583、L1025、L1418、L1713、L2082、L2360、L2764、L3077、L3424、L3958）→ 改造：统一 slideLeft（前进）、zoom（关卡/Boss）、fade（回看）（按 TRANSITION_SPECS 语义时长）；删掉 circle/blinds/cube/wipe（L1713、L2360、L3077、L3424）。
  - 问题：页面以「读 + 翻卡 + 看表」为主：why 页只有 2 热点 + 2 翻卡 + 打卡按钮；more 页是表格 + 排序 + 连线；life 页是标签页 + 填空；热点/翻卡点开即读文字，没有决策。（位置：L1020-1412（第 2 页）、L2077-2354（第 5 页）、L2759-3071（第 7 页））→ 改造：翻卡/热点/标签改成「先答后揭」：如翻卡前加二选一按钮，答对给 +XP、答错 shake；热点改成寻宝计数（找分子/分母/分数线）；标签页切换配 1 道即时判断。
  - 问题：闯关结果只有三档结果卡，没有分数、没有星级、没有每关独立反馈；「查看闯关结果」可无限次点击，失败不付代价也无重来次数限制。（位置：L3268-3312（checkActions 嵌套 branch）、L3286-3299（win/good/retry 分支）、L3335-3364（结果弹窗））→ 改造：拆成 4 个「提交本关」按钮：每关按变量 branch 出 1–3 星 + 对错提示 + XP；失败允许 3 次（attemptFactors [1, 0.7, 0.4, 0]）；4 关全过才显示「领取奖励/结算」，下一关按已通过关卡用 branch 控制显隐。
  - 问题：计时器是装饰：30 秒小测与 90 秒闯关均 autoStart:false，没有变量接收超时，倒计时不影响结果，也不触发反馈。（位置：L2923-2940（frac-life-timer）、L3239-3250（frac-ch-timer））→ 改造：闯关改为限时挑战：开始按钮启动计时（显示），完成时按用时给时间加成星；TimerNode 无 variableName，若要自动超时分支需引擎补 timer 结束事件，否则用「交卷」按钮截止。
  - 问题：奖励与表现脱钩：小结页 confetti 进入即自动播放；「我准备好了」只是 toggle 一个变量；无 XP/等级/徽章。（位置：L3962-3976（confetti autoPlay:true）、L1339-1340（frac_why_ready toggle））→ 改造：把 confetti 改为 visible:false、autoPlay:false，结算按钮 branch 达标才 show；「我准备好了」与 2 道热身题绑定；新增 XP / 等级 / 星级 / 徽章墙。
  - 问题：玩法重复：3 个滑块（份数 2–12）都只是「调份数→动态文本+柱图」，2 个判断按钮（fold L1770-1790、compare L2400-2410）逻辑相似；演示台 8 个按钮更像教具而非游戏操作。（位置：L1735、L2556、L3614（三个滑块）；L1770-1790、L2400-2410（判断分支））→ 改造：把三个滑块升级成递进挑战：fold 限时判断 1/n、compare 连对计分、lab 出题三选一；演示台加「我来出题」与 5 次点亮徽章，让同一控件承载不同关卡目标。
- **新增互动与玩法**：
  - 【找一找分数三兄弟】frac-half 的 4 个热点改为寻宝：点中「分子/分母/分数线」各记入节点 behavior 并由 GameSession 统一记分（不写模板级 XP 变量）+ show 点亮标签 + pop 音；点「平均分」给口诀提示不计分；用 frac_found_num/den/line 三变量 + branch 防重复，3 个全亮弹「1/2 达人头衔」气泡。
  - 【分数墙比大小】fold 页 1/2、1/8 两热点旁加二选一按钮（「1/2 大」「1/8 大」）：点对由 GameSession 记连击（game.streak）+ pop，连对 3 次 show 连击火焰；点错提示「份数越多，每份越小」。
  - 【限时快答】把 fold 的「判断几分之一」、compare 的「比一比」改成挑战按钮：点击显示 60 秒计时 + 记 frac_q_done，答对由 GameSession 统一记分并记连击（可读 game.score / game.streak，不写模板级 XP/连击变量）；branch 按 frac_parts / frac_cmp_den 校验。
  - 【逐关解锁的闯关】4 张关卡卡各加「提交本关」btn：按 frac_ch_q1 / frac_ch_q2 / frac_ch_blank / frac_ch_match 分支判对错；对则 show 本关 3 星（逐颗 pop）并 addVar('frac_ch_passed','1')，错则 show 提示 + 题目 group play shake；用 branch 按 frac_ch_passed 控制下一关按钮显隐，4 关全过才出现「领取奖励」。
  - 【尝试计分 + 三级提示】每道题用节点 behavior 记录 attempt；单题 XP 由 gameRules 的 attemptFactors [1, 0.7, 0.4, 0] 统一给出；「提示」btn 按 frac_hint_lv 逐级 show 三级提示并记入 hint 次数（影响 3★「未用提示」判定）；用 *_done 变量防重复提交。
  - 【演示台·我来出题】保留 3 种模具 + 份数滑块；加「每份是几分之几？」三选按钮（1/n、n、1/(n+1)）→ branch 校验 frac_lab_parts → 对则由 GameSession 统一记分并点亮 frac-labor 进度小星；累计 5 次点亮「分数魔术师」徽章。
  - 【结算四幕】小结页改为结算：新增隐藏节点（蒙层、3 星、XP 文本、徽章墙、称号）+「查看战绩」按钮启动 4 段 wait 序列；frac-sm-confetti 改 visible:false、autoPlay:false，仅达标 show。
  - 【（可选）不公开排名】只显示本组数据；课堂投票保留但不计分。
- **多动画段落（motionPlan）**：
  - 开场钩子（<1.5s）：封面 pageEnter → 披萨 zoomIn 0.38s → 8 个扇区依次 pop（错峰 60ms）→ 3 块飞走 → 1/8 徽章 rubber-band → 欢迎气泡 pop；欢迎语从 wait(650) 提前到 200ms。
  - 页面转场：统一 slideLeft（前进）、zoom（进关卡/Boss）、fade（回看）（按 TRANSITION_SPECS 语义时长）；删掉 circle/blinds/cube/wipe（L1713/2360/3077/3424）。
  - 章节过场：3 张关卡卡（关卡名 + 目标 + 图标）按 chapter 语义时长过场（show zoom → wait 600（holdMs）→ hide fade）；页顶加 7 段小星进度。
  - 入场错峰：首屏标题/主图 ≤400ms；卡片 40–60ms 错峰；prev/next 0–120ms 出现；整体 ≤800ms；退出 160–200ms。
  - 强调与循环：滑块把手、当前关卡星、当前热点 pulseLoop/breathe；答对 pop + sparkles effect；答错 shake + flash；分数数字 counterUp；float 只留给正在拖动的分数（缩短 L2054 的 1600ms 延迟）。
  - 结算演出四幕：蒙层 fade → 三颗星逐颗 pop（300ms 间隔、单颗 220ms pop）→ XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s → 徽章墙 + 称号「分数小数学家」+ 条件彩带 + success 音；可点击跳过。
  - 性能与体积：新增动效全部复用既有 SVG/形状/effect 与预设，无新位图；音效复用 frac-audio-click/chime/success + 1 个连击音变体；项目 JSON 增量 ≤10KB，不含运行时代码。
- **奖励 / 结算设计**：XP 满级 660；单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出，不由模板手算。XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名：分数学徒→分数小能手→分数探险家→分数达人→分数小数学家→分数大数学家）。连击 3/6/9 → ×1.5/×2/×3（仅乘 Score，不乘 XP），答错清零。星级：1★ 完成全部必答；2★ 首次正确率 ≥70%；3★ 首次正确率 ≥85% 且未用提示。徽章 8 枚：公平分小法官、1/2 达人、折纸小能手、分数墙探险家、比大小冠军、生活寻宝者、四关通关、满星小数学家，采用 BadgeCriterion 结构化条件。结算四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s），展示 XP/等级/星级/徽章墙/各关对错；离线单机、默认不公开排名；保留课堂投票（不计分）。彩带与徽章只按条件触发（关闭 autoPlay，彩纸 40–60 片）。
- **预估工作量**：中：约 4–5 小时（10 页模板内改 60+ 处：闯关逐关化与计分、三个滑块升级、结算页重做）

#### 5.2.8 火场逃生：校园消防安全情景课（`fire-safety`，教学课件，11 页，优先级 high）

- **文件**：`src/templates/fireSafety.ts`
- **保留的教学内容要点**：火警 119 与报警四要素：起火地点（具体到楼栋楼层）、火情与燃烧物、有无人员被困、留下姓名电话并到路口引导；报警后不要先挂电话。；灭火器五字诀「提、拔、握、压、扫」：先看压力表、拔销、握管、压把、对准火焰根部左右扫射（上风口）；干粉与二氧化碳灭火器的区别（CO₂ 喷筒结霜、密闭空间防窒息）。；逃生要领：湿毛巾折叠捂口鼻、弯腰低姿、沿疏散楼梯、不乘电梯、不逆行、不跳楼、不贪财、不返火场；手背试门温，门烫时退回堵门缝、泼水降温、到窗口呼救。；火场三大杀手：浓烟（CO 与有毒颗粒）、高温、浓烟遮蔽；烟气约占致死八成（标注为教学示例数据）。；不同火情处置：油锅盖锅盖、电器先断电再干粉、身上着火就地打滚或用厚重衣物压灭。；疏散演练三要三不要、90 秒体验计时、到达集合点清点人数；家庭消防检查清单、集合点、器材（灭火器/灭火毯/过滤式呼吸器/强光手电）。；安全承诺与课后任务；所有示例数据继续标注为教学示例，不夸大、不恐吓；全部 SVG 与 WAV 素材保留。
- **现有基础（优点）**：情景化最彻底的一套：隐患排查、报警 119、灭火器五字诀、逃生路线、90 秒疏散演练、家庭计划、误区辨析、情景闯关——天然就是一张关卡地图。；素材完整：5 张原创 SVG（疏散插画、隐患场景、疏散路线、家庭平面图、灭火器构造）+ 5 段 WAV（警报、通关、点击、课堂铃、集合锣）。；安全知识表述严谨：119 与报警四要素、湿毛巾低姿、不乘电梯、不跳楼、不贪财、不返火场、手背试门温、关门堵缝、油锅/电器/身上着火处置、干粉与 CO₂ 区别。；已有「隐患计数/进度条」「门温分支」「烟雾滑块分支」「到达打卡」等状态机原型，升级为游戏机制成本低。；演讲者备注写了课堂语言、提问与答案、操作提示，教师可直接用。；有「安全承诺」与家庭延伸任务，情感收束好；示例数据标注为教学示例。
- **现有互动概括**：现有互动：热点约 17 个（隐患 5、路线 3、致命因素 3、家庭 4、误区 3、灭火器构造 1、封面 1 等）、选择题 7 道、填空 3 组、连线 3 组、拖拽排序 4 组、可点步骤条 1 个（灭火器五步）、滑块 1 个（烟雾 0–100）、计时器 3 个（60/30/90s）、翻转卡 5 张（误区 4 张）、标签页 1 组、进度条 2 个、粒子特效 3 个（封面余烬、小结星光、闯关彩带）；另有门温二选一分支（fire_door）、烟雾分支（fire_smoke ≥60）、清点核对、疏散到达 +1、闯关提交。多数反馈是成功/失败两条结果条 + 音效；无分数、无星级、无连击、无徽章。
- **去 PPT 感问题与修法**：
  - 问题：统一幻灯片模板 + 每页固定「pageEnter 自动弹提示条 → 3 秒后收起」：wait 500 出现、wait 3000–3400 消失，像自动播放的讲解字幕；11 页是 11 张幻灯片。（位置：fireSafety.ts L122-244（pageKicker/pageTitle/pageSub/pageNum/navButtons），pageEnter 提示条见 L1065、L1521、L1961、L2191、L2621、L3351、L3837、L4134、L4461、L4913、L5473）→ 改造：把 11 页重组成「6 个副本 + Boss + 结算」；删掉自动弹出的提示条，改为关卡开头角色一句对话（气泡 + 头像），或放到任务卡里；页顶改副本进度 x/6 + 当前 XP。
  - 问题：转场特效大杂烩：11 页用了 fade / slideLeft / zoom / slideUp / slideRight / circle / cube / blinds / flip / wipe / fade 十种转场，无语义、像 PPT 切换动画列表。（位置：各页 page() 第 4 参数：L731、L1117、L1570、L2010、L2237、L2679、L3402、L3884、L4184、L4510、L4961）→ 改造：只留 3–4 种语义：前进 slideLeft、副本入口 zoom、Boss 进入 wipe、回看 fade（按 TRANSITION_SPECS 语义时长）；删掉 L2679 circle、L3402 cube、L3884 blinds、L4184 flip。
  - 问题：闯关通关不校验作答：fire_challenge_done 由按钮 toggleVar 手动置位，submitBtn 只看这个变量——点一下「标记四关完成」就通关，四关答没答对无关。（位置：L4561-4568（toggleBtn toggleVar）、L4594-4608（submitBtn 分支））→ 改造：删除自报 toggle；submitBtn 用嵌套 branch 聚合校验 fire_challenge_quiz1 == correct、quiz2 == correct、fill == '1'、sort == '1'、match == '1'，全过才通关 + 彩带 + success 音，否则按第一项未过显示对应关卡提示。
  - 问题：可无限刷进度：隐患热点每次点击都 addVar('fire_hazard_found','1')，连点同一处 5 次即 5/5；疏散演练「到达 +1」同样每次 +1，连点 4 次就「全员到齐」。（位置：L1663（隐患热点点击）、L3529-3534（到达 +1）、L3565-3570（核对 >=4 判定））→ 改造：给每个热点/小组按钮建一次性标记（fire_hz_f1..f5、fire_dr_g1..g4）：点击时 branch(when('fire_hz_fX','neq','1')) 才 setVar 1 + addVar 计数 + hide 自己；计数改用 5 个变量之和的表达式或文本，杜绝连点。
  - 问题：计时器不产生压力：60 秒体验、30 秒五字诀挑战、90 秒疏散演练全部 autoStart:false，没有变量接收超时，超时无后果。（位置：L1202（60s）、L2404（30s）、L3411（90s）timer 节点）→ 改造：把计时接入挑战：开始按钮启动、计入星级（如 90 秒内完成加星）；TimerNode 没有 variableName，若需自动超时分支需引擎补 timer 结束事件，否则用「交卷/核对」按钮人工截止并显示剩余时间。
  - 问题：读得多、判得少：第 6 页（逃生）有 50 个文本节点、9 个分组，第 11 页有 39 个文本节点，交互仍以热点/翻卡/标签页读文字为主；真正的决策点只有门温二选一与烟雾滑块。（位置：L2674-3396（第 6 页）、L4956-5518（第 11 页）；对比 L1663、L3104、L3130）→ 改造：把阅读内容改造成「先判断后揭示」：门温/浓烟做成答题链、热点改成一次性寻宝、标签页每切一次配一道快速判断；长文本移入可展开的「要点卡」，默认折叠。
  - 问题：奖励与表现脱钩：小结页星光粒子常驻 autoPlay 循环；承诺按钮直接 toggle；无 XP/星级/徽章，没有结算。（位置：L4966-4978（sparkles autoPlay）、L5473 起 pageEnter、承诺按钮交互）→ 改造：把星光/彩带改为条件触发；新增 XP / 等级 / 星级 / 徽章墙与结算四幕；承诺按钮用 branch 校验已完成的副本数，全关完成才点亮「安全小卫士」徽章。
  - 问题：页面内嵌大量「操作提示」：每页 tipPill 小贴士 + 页脚「点击…按 F 全屏…」说明，课堂投影时像教师操作手册贴在了画面上。（位置：如 L4531 起提示条、L4536-4340 附近的 tipPill 与各页 footerBrand）→ 改造：操作说明收起到「? 帮助」按钮（hover 显示），页脚只留关键快捷键；把省下的版面换成关卡进度条与奖励槽。
- **新增互动与玩法**：
  - 【隐患一次性计数】给 5 个 hotspot 各设 fire_hz_f1..f5：点击执行 branch(when('fire_hz_fX','neq','1')) → [setVar('fire_hz_fX','1'), addVar('fire_hazard_found','1'), hide(自身,'pop')]；动态文本用 {{fire_hz_f1 + fire_hz_f2 + fire_hz_f3 + fire_hz_f4 + fire_hz_f5}} / 5 求和，杜绝连点；再配 45 秒挑战计时显示（超时仅取消满星）。
  - 【疏散打卡一次性】4 个小组按钮设 fire_dr_g1..g4：点击 setVar 为 1 + hide 自己 + show 头像；核对按钮用 branch 判断 4 个变量均为 1，否则列出「还有 x 组未到」；进度改用 4 段小星点亮或动态文本（ProgressNode 不能绑变量，value 是静态的）。
  - 【通关自动校验】删除 toggleBtn 的「标记四关完成」自报（L4561-4568）；submitBtn 用嵌套 branch 依次检查 quiz1/quiz2 == correct、fill == '1'、sort == '1'、match == '1'：全过 → show passBanner + confetti + success 音；否则按第一项未过显示对应关卡提示（5 条提示条分支）。
  - 【三次尝试计分】每关加「提交本关」btn + fire_tries_k 变量：branch 按正确/错误与尝试次数给 attemptFactors [1, 0.7, 0.4, 0]，成功后 setVar('*_done','yes') 防重复，答对 pop + 飘字 '+XP'，答错题目 group play shake + 提示。
  - 【灭火器顺序校验】stepper 变量 fire_ext_step：点击步骤时 branch 判断是否等于下一步；对则由 GameSession 统一记分（可读 game.score）+ 当前步 pulse + click 音；错则 shake + show「顺序不对，先看五字诀」；保留 30 秒挑战。
  - 【门温 → 浓烟连锁】fire_door 二选一保留；答对 +XP，答错 shake + 正确做法；接 fire_smoke 滑块分支（≥60 浓烟 → 退回房间堵门缝、泼水降温；<60 → 低姿撤离），两张隐藏结果卡 show/hide + 对应音效。
  - 【误区打假】在 4 张 flipCard 上叠「这是误区吗？」二选按钮：选对 addVar('fire_myth_found','1') 并 show 翻转背面揭示；选错 shake + flash；全对点亮「谣言粉碎机」徽章。
  - 【承诺解锁】pledgeBtn 用 branch(when('fire_levels_done','gte','6')) 判断：全关完成才显示「安全小卫士」徽章 + 星光，否则提示还差几关。
- **多动画段落（motionPlan）**：
  - 开场钩子（≤2s）：封面 pageEnter → 警报 icon flash 0.6s + 余烬 fireflies 加速 → 文字「警报响起！90 秒内出发」riseIn → 主标题 riseIn → 开始按钮 pop；前 60 秒用「小卫士」对话气泡（文本 + 头像 icon）抛出任务。
  - 页面转场：前进 slideLeft、副本入口 zoom、Boss 进入 wipe、回看 fade（按 TRANSITION_SPECS 语义时长）；删 L2679 circle、L3402 cube、L3884 blinds、L4184 flip 等装饰转场。
  - 章节过场：5 张副本卡（副本编号 + 名称 + 目标 + 图标）按 chapter 语义时长过场（show zoom → wait 600（holdMs）→ hide fade），显示「副本 x/6」。
  - 入场错峰：场景图/主卡 160ms → 热点 60ms 错峰 → 面板 40ms；prev/next 从 780–840ms 改到 0–120ms；整体 ≤800ms；退出 160–200ms。
  - 强调与循环：隐患/路线热点常态 pulseLoop；点中 pop + sparkles + 计数 counterUp；错误 shake + flash；灭火器当前步高亮；烟雾滑块联动烟雾层透明度（已有分支）。
  - 结算演出四幕：蒙层 fade → 3 星逐颗 pop（300ms 间隔、单颗 220ms pop）→ XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s → 7 徽章墙逐个 pop + 「安全小卫士」称号 + 条件彩带 + 音效；可跳过。
  - 性能与体积：新增全部用现有形状/分组/effect 与动画预设；新增音效只扩 chime 变体（连击/倒计时滴答用小 WAV 或引擎合成），不新增位图，项目 JSON 增量 ≤10KB，不含运行时代码。
- **奖励 / 结算设计**：XP 满级 660；单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出，不由模板手算。XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名：安全萌新→隐患排查员→灭火小能手→逃生达人→安全小卫士→首席安全官）。连击 3/6/9 → ×1.5/×2/×3（仅乘 Score，不乘 XP），答错归零。星级：1★ 完成全部必答；2★ 首次正确率 ≥70%；3★ 首次正确率 ≥85% 且未用提示。徽章 8 枚：隐患雷达、119 接线员、五字诀大师、冷静判门者、90 秒疏散官、谣言粉碎机、零失误消防员、安全小卫士，采用 BadgeCriterion 结构化条件。结算四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s），展示 XP/等级/星级/徽章墙/正确率；离线单机、默认不公开排名（教师可选投屏模式）；保留安全承诺、课堂投票与家庭任务。音效复用 alert/success/click/chime/gong + 连击与倒计时音。
- **预估工作量**：大：约 8–10 小时（11 页模板内改 150+ 处：5 处自报计数改一次性状态、通关聚合校验、7 级奖励与结算页重做）

#### 5.2.9 Python 入门：条件与循环（`python-basics`，教学课件，11 页，优先级 medium）

- **文件**：`src/templates/pythonBasics.ts`
- **保留的教学内容要点**：Python 语法准确：if/elif/else 条件后冒号、冒号下一行缩进 4 空格、同一层对齐、不能写 else if；== 比较、= 赋值；>= 含等号。；循环：for 变量 in 序列；range(1, n+1) 生成 1..n（终点不含）；while 条件为真继续；循环体必须更新循环变量（i = i + 1）；break 结束整个循环、continue 跳过本轮。；错误类型与原因：SyntaxError（缺冒号）、IndentationError（缩进不对齐/混用 Tab 与空格）、NameError（变量名拼错/未赋值）、TypeError（数字与字符串相加）。；综合案例：成绩等级 90/80/60 边界与 85→B 的跟踪；九九乘法表 i 行 j 列共 45 个算式、range(1, i+1)。；猜数字小游戏逻辑：目标数字 7、大小提示、尝试次数。；全部代码块示例（grade_if.py、for_demo.py、while_break_continue.py、grade_report.py、times_table.py、grade_debug.py）、3 张 SVG 示意图、3 段提示音，以及原文讲稿与分层作业保留。
- **现有基础（优点）**：编程课内容结构完整、语法细节准确：冒号、缩进 4 空格、== 与 =、>= 含等号、range(1, n+1) 终点不含、break/continue 区别、四类错误类型。；6 个真实 Python 代码块（含文件名）+ 3 张原创 SVG（终端窗口、if-elif-else 流程图、九九乘法表输出）+ 3 段音效，全部内嵌可离线。；已有明显游戏胚胎：猜数字（if/elif/else 即时判断与尝试计数）、六关闯关、for 循环「运行循环」三档分支。；动态文本会用表达式（{{py_times * (py_times + 1) / 2}}）计算累加和，具备做 XP/连击文本的基础。；入场动画整体最长约 500–760ms，是 5 套里节奏最紧凑的，首屏体验基础好。；演讲者备注完整，含代码朗读、答案、板书与过渡。
- **现有互动概括**：现有互动：选择题 9 道、填空 5 组、连线 3 组、排序 2 组、可点步骤条 2 个、滑块 1 个（循环次数 1–10，联动动态文本与「运行循环」三档分支）、计时器 3 个（各 60s）、代码块 6 个、热点 13 个、翻转卡 6 张、标签页 1 组、进度条 1 个、粒子特效 2 个；猜数字小游戏（数字按钮 → py_guess_val/py_attempt → py_guess_msg，带大小提示与尝试次数）；「六关闯关」同屏陈列 2 选择 + 2 填空 + 1 连线 + 1 排序，60 秒计时，但得分靠手动点「答对 +1 分」（py_score），≥3 分即通关。无自动计分、无连击、无星级、无徽章。
- **去 PPT 感问题与修法**：
  - 问题：11 页同构「例题幻灯」：header + 代码块 + 题型 + footer + navPair；每页 H 键「速记卡」覆盖层像把小抄贴在屏幕上。（位置：pythonBasics.ts L145-302（header/footer/navPair 模板），速记卡 toggle 见 L2051、L2922、L3342、L4150、L4652、L5066 等 pageEnter/keyDown）→ 改造：按「关卡」重组：把条件（第 3–4 页）、循环（5–6 页）、综合（7–8 页）、调试（9 页）、竞技场（10 页）分为 4 章，页顶改为章节进度 + XP；速记卡改为「提示」阶梯（扣分三级提示）而不是一直可看的答案。
  - 问题：转场每页各异：fade / slideLeft / slideUp / zoom / circle / blinds / cube / slideRight / wipe / flip / fade，cube、blinds、flip 全是 PPT 切换特效。（位置：各页 page() 第 4 参数：L467、L847、L1483、L1783、L2098、L2643、L2968、L3390、L3817、L4201、L4705）→ 改造：只留 slideLeft（下一关）、zoom（进循环/竞技场）、fade（回看）（按 TRANSITION_SPECS 语义时长）；删掉 circle/blinds/cube/wipe/flip（L2098、L2643、L2968、L3817、L4201）。
  - 问题：六关闯关是「摆一屏 + 自报得分」：六关同屏陈列；点「答对 +1 分」手动加 py_score，提交只看 py_score >= 3——点三次 +1 就通关，且无逐关推进、无每关反馈。（位置：L4223-4231（导语「六关连闯…限时 60 秒」）、L4508-4522（addBtn 手动加分）、L4550-4565（submitBtn 只看 py_score））→ 改造：删除 addBtn；submitBtn 用嵌套 branch 读取 py_q_arena1/py_q_arena2（correct）、py_blank_arena1/py_blank_arena2（'1'）、py_match_final/py_sort_final（'1'）自动计分；加 py_cur 逐关推进与逐关反馈。
  - 问题：计时器是摆设：60 秒探究、60 秒找错、60 秒闯关均 autoStart:false，未绑定任何变量/分支，超时不失败、不影响评分。（位置：L2356（py-for-timer）、L3975（py-dbg-timer）、L4463（py-ar-timer））→ 改造：闯关改为限时挑战：开始按钮启动、按时完成加星；TimerNode 无 variableName，若需自动超时分支需引擎补 timer 结束事件，否则用「提交」按钮截止并显示剩余时间。
  - 问题：猜数字是唯一真正的即时反应玩法，却被埋在乘法表页角落：只有 py_guess_msg 文本与 py_attempt 计数，没计分、没奖励、没连击。（位置：L3561-3602（数字按钮分支）、L3589、L3602（结果与尝试次数文本））→ 改造：升级为独立小关卡：剩余机会文本 {{3 - py_attempt}}、按最少尝试次数套用 gameRules 的 attemptFactors [1, 0.7, 0.4]、猜中 pop + sparkles、猜错 shake；过关点亮「猜数达人」徽章。
  - 问题：题目可无限重做、无代价：quiz 是 instant 判题，答后点「再做一次」可重来，全程不记尝试次数；提示只有整页 H 速记卡，没有针对本题的三级提示。（位置：各 quiz checkMode:'instant'（如 L4251）；运行时 quizView 的「再做一次」为内置重置，不触发模板交互）→ 改造：每题旁加「提交本题」btn + tries 变量，按统一 attemptFactors [1, 0.7, 0.4, 0] 由 gameRules 计 XP，正确写 done 变量防重复；三级提示按钮逐级 show 提示节点（0 / -20 / -40 XP）；若要让「再做一次」也计数需引擎补答题回调。
  - 问题：奖励弱且失真：小结页 py-sm-effect 进入即 autoPlay 撒彩带；py_level 只是「通关成功/继续加油」文字；无 XP/等级/星级/徽章。（位置：L4709-4721（py-sm-effect autoPlay:true）、L4555-4561（py_level 文本分支））→ 改造：彩带改为条件触发；新增 XP / 等级 / 星级 / 徽章墙与结算四幕；py_level 改为按 XP 计算的 6 级等级文本（XP 6 级默认阈值 0/60/150/280/450/660）。
  - 问题：页面里大量「操作说明」文字，如「拖动滑块 → 点击『运行循环』→ 观察…」「F 全屏 · H 速记卡 · R 重置 · 点击空白收起」，投影时像教师操作手册。（位置：L2457-2463（py-for-shortcut）、L2488-2492（py-for-navhint）及同类 shortcut 提示）→ 改造：操作说明收进「? 帮助」或首屏 3 秒自动淡出；页面上只保留任务目标与当前 XP。
- **新增互动与玩法**：
  - 【删自报得分·闯关自动计分】删除 addBtn 的 addVar('py_score','1')（L4520）；submitBtn 点击时用嵌套 branch 读取 py_q_arena1/py_q_arena2（'correct'）、py_blank_arena1/py_blank_arena2（'1'）、py_match_final/py_sort_final（'1'），每对一关由 GameSession 统一记分（可读 game.xp，模板不写模板级 XP 变量），展示进度 {{py_cur}}/6；4 关正确显示「通关」、6 关全对显示 3 星 + show py-ar-effect + success 音；未过列出未过关卡提示。
  - 【逐关推进】新增 py_cur（1..6）：用 branch 按 py_cur 控制 6 张关卡卡 show/hide；「提交本关」通过后 addVar('py_cur','1') + 下一关 show + 当前关 hide；页顶用 6 段小星（shape/文本）或 {{py_cur}}/6 动态文本（ProgressNode 的 value 静态、不能绑变量，别用 progress 期待动态）。
  - 【3 次尝试 + 三级提示】每关用节点 behavior 记录尝试与 hint 次数，并加「提示」btn（三级提示节点：免费 / 思路 / 答案）；单题 XP 由 gameRules 的 attemptFactors [1, 0.7, 0.4, 0] 统一给出，通过后 setVar('*_done','yes') 防重复；答错 shake + 错误提示。
  - 【for 循环单步执行器】加变量 py_i 与「单步执行」btn：click → addVar('py_i','1') → 按 py_i=1..10 的嵌套 branch 显示对应行高亮（py-for-line-1..10），累加和用动态文本 {{py_i * (py_i + 1) / 2}}，进度用 barFill；当 py_i >= py_times 时分支显示「循环结束」+ 音效。
  - 【成绩边界滑块】成绩页把 85 常量换成 slider 0–100 step 5（var py_score_input）：动态文本 {{py_score_input >= 90 ? 'A' : py_score_input >= 80 ? 'B' : py_score_input >= 60 ? 'C' : 'D'}}；加「边界挑战」btn：滑块到 90/80/60 时弹题「这里该输出什么？」，答对 +XP。
  - 【调试找 bug 计数】3 个易错行热点改为「报告 bug」btn：点击 addVar('py_bugs','1') + 点亮标记（防重复用 py_bug1..3）；集齐 3 个 → branch 显示「修复成功」+ sparkles + success 音；配合 60 秒限时给「神速调试」徽章。
  - 【猜数字升级】保留 py_guess_val / py_attempt / py_guess_msg 分支；猜中次数作为尝试档位由 gameRules 统一折算 XP（不写 py_guess_best 手算档位）；剩余机会用文本 {{3 - py_attempt}} 显示，猜中 pop + sparkles，猜错 shake + click 音。
  - 【连击 + XP 全局】连击、XP 与等级由运行时 GameSession 统一统计（可读 game.combo / game.xp / game.level 等 game.* 变量）；连击 3/6/9 时 Score×1.5/×2/×3（仅乘 Score，不乘 XP），答错清零；HUD 由 ProgressHUD 统一显示 XP/660 + 等级，模板只配置 settings.game，不新增模板级连击/XP 变量。
- **多动画段落（motionPlan）**：
  - 开场钩子：封面 pageEnter → 代码窗口逐行 typewriter（每行 220ms）→ 终端输出 pop → 「开始学习」pulse；前 60 秒用「小机」对话气泡引出「if / for 能让小机做判断和重复」。
  - 页面转场：统一 slideLeft（下一关）、zoom（进循环/竞技场）、fade（回看）（按 TRANSITION_SPECS 语义时长）；删掉 blinds/cube/flip/wipe/circle（L2643/2968/3390/3817/4201）。
  - 章节过场：3 张章节卡（第一章·判断 / 第二章·循环 / 第三章·综合与闯关）按 chapter 语义时长过场（holdMs 600）；顶部显示关卡进度。
  - 入场错峰：沿用现有紧凑入场（多数 ≤760ms，是优点）；确保 prev/next 与 footer 不晚于 800ms；退出 160–200ms。
  - 强调与循环：当前代码行 flash、循环变量 counterUp、当前步骤/按钮 pulseLoop；答对 pop + sparkles；答错 shake；py-ar-effect 只在通关时 show。
  - 结算演出：四幕（星级 → XP 滚动 → 徽章 → 称号「代码小工程师」+ 条件彩带 + 音效）；py-sm-effect 改为条件触发（关闭 autoPlay:true）。
  - 性能与体积：新增全部复用形状/分组/effect 与预设；音效复用 py-audio-click/success/sparkle + 1 个连击音；项目 JSON 增量 ≤10KB，不含运行时代码。
- **奖励 / 结算设计**：XP 满级 660；单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出，不由模板手算（猜数字同样按该公式按尝试次数计）。连击 3/6/9 → ×1.5/×2/×3（仅乘 Score，不乘 XP），答错清零。XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名：语法学徒→条件新手→循环能手→调试专家→代码小工程师→代码架构师）。星级：1★ 完成全部必答；2★ 首次正确率 ≥70%；3★ 首次正确率 ≥85% 且未用提示。徽章 8 枚：缩进守护者、冒号侦探、循环大师、边界测试员、猜数达人、调试医师、六关通关、满星程序员，采用 BadgeCriterion 结构化条件。结算四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s），展示 XP/等级/星级/徽章/正确率；离线单机、默认不公开排名；保留投票题做「最想再学什么」。音效复用 click/success/sparkle + 连击音。
- **预估工作量**：中：约 4–6 小时（11 页模板内改 80+ 处：六关自动计分与逐关推进、猜数字升级、结算页重做）

#### 5.2.10 丝绸之路：一条路，连接东西方（`silk-road`，教学课件，11 页，优先级 medium）

- **文件**：`src/templates/silkRoad.ts`
- **保留的教学内容要点**：时间线与史实：张骞前 138 年首使西域、被匈奴扣留十余年、前 126 年归汉、前 119 年再使乌孙；前 60 年西域都护设立；司马迁称其「凿空」。；丝路概念：不是单一路线，而是陆上、海上、草原多条通道构成的交流网络；长安 → 河西走廊 → 西域 → 中亚 → 西亚 → 地中海（罗马）。；人物与事迹：张骞、班超（经营西域三十余年、派甘英出使大秦）、玄奘（629 年西行、口述《大唐西域记》）、马可·波罗（1275 年来华）。；物产双向：丝绸、瓷器、茶叶、造纸术西传；葡萄与苜蓿、香料、玻璃器皿、良马、乐舞东传；宗教、艺术、科技沿线传播。；现代关联：2013 年「一带一路」倡议（共商、共建、共享）；2014 年「丝绸之路：长安—天山廊道的路网」列入世界遗产。；继续标注「数字与雷达图为概数/教学示意」；保留分层作业、课堂讨论与 richNotes；全部 SVG 与 WAV 素材保留。
- **现有基础（优点）**：历史线索清楚、结构成熟：缘起→路线→张骞→时间轴→交流→人物→意义→检测→互鉴→小结，时间与人物组织成体系。；有原创 SVG（驼队、长安/罗马城市图）与古风 WAV（锣、提示音），沙金/赭石/青绿视觉风格统一。；视觉素材丰富：数字 counterUp、雷达图、打字机、drawLine 路线绘制、事件卡展开、三条丝路 tabs、双向物产表，都是可复用的交互组件。；史实严谨：张骞四次关键年份、班超/甘英、玄奘与《大唐西域记》、马可·波罗、一带一路 2013、2014 年世界遗产；明确标注数字与雷达图为概数/教学示意。；演讲者备注含讨论问题与参考答案，适合课堂；分层作业与再走一遍/回封面等收束动作完整。；全课所有 SVG 与音频均为数据 URL，离线可用。
- **现有互动概括**：现有互动：选择题 2 道（张骞出使、一带一路 2013）、填空 1 组（张骞 / 西域都护）、拖拽排序 2 组（各 4 项）、连线 2 组（4 对人物、4 对物产）、滑块 1 个（年度贸易量 0–100，联动运输方式分支）、可点步骤条 2 个（张骞历程 5 步、时间轴 7 步）、计时器 2 个（各 60s）、进度条 1 个（固定 85）、翻转卡 4 张、热点 12 个（缘起 3 + 路线 5 + 张骞 4）、标签页 1 组；另有「知识打卡 +1」（自由加分）、「生成学习报告」（只看选择题结果）、「判断运输方式」分支、「查看检测反馈」分支。多数页面的 interact 只是 hover 提示条、press 脉冲、双击音效与快捷键；无得分、无连击、无星级、无徽章。
- **去 PPT 感问题与修法**：
  - 问题：最像「翻页读本」：11 页里 6 页（缘起/路线/时间轴/交流/人物/意义）主要靠阅读——如丝路意义页除了双击听锣没有任何互动，时间轴只有展开详情，交流页是表格 + 翻转卡。（位置：silkRoad.ts L1911-2110（意义）、L1329-1560（时间轴）、L1561-1749（交流）、L1750-1909（人物））→ 改造：按驿站重排任务：意义页加数据对比答题（雷达图两代数据）、时间轴改成限时事件排序/问答、交流页加物产双向归类、人物页把连线改成三试计分；每个驿站至少有 1 个可判分的决策点。
  - 问题：统一「卷轴标题 + 眉标 + 导语 + 页码 + 上一页/下一页」模板，11 页彼此独立，是典型的一页一主题 PPT 结构。（位置：L171-264（kicker/pageNum/pageTitle/lead/footerHint/prevNav/nextNav），各页 add(...prev,next,hint)）→ 改造：页顶改为「驿站 x/7 + 印记槽 + XP」，去掉固定页码与页脚；驿站入口用 chapter 过场卡（holdMs 600）；把整门课包装成「商队从长安到罗马」的连续旅程。
  - 问题：入场过长：封面最后标签到 2.7s、意义页 typewriter 1100→2400ms、张骞页约 2.6s、互鉴页约 1.76s；prev 按钮在意义页 1100ms、多处 760–820ms 才出现，基本不满足首屏 ≤800ms。（位置：L536（罗马标签 2220ms→2.7s）、L2078-2079（typewriter 1100+1300ms）、L771/956/1233/1532/1719/1879/2079/2303/2585（prev 延迟）等）→ 改造：首屏标题 + 主图 ≤600ms；prev/next 统一 ≤120ms 出现；typewriter 提前到 200ms 且 ≤800ms；封面的drawLine 从 3 段 ×200ms + 120ms 间隔压到 ≤1.8s；退出 160–200ms。
  - 问题：转场像 PPT 特效库：11 页用了 9 种转场（fade→slideLeft→circle→wipe→blinds→slideUp→flip→zoom→cube→push→fade），语义零散。（位置：各页 page() 第 4 参数：L384、L576、L815、L992、L1334、L1566、L1755、L1915、L2116、L2341、L2687）→ 改造：统一 3 种语义：驿站推进 slideLeft、检测/终章 zoom、回溯 fade（按 TRANSITION_SPECS 语义时长）；删 circle/wipe/blinds/flip/cube/push（L815/992/1334/1755/1915/2116/2341）。
  - 问题：假进度与假打卡：进度条 value 固定 85（ProgressNode 不能绑变量），「知识打卡 +1」点击即加，和任何答题无关；小结页彩带进入即 autoPlay；「打卡成功提示」只取决于是否离开过第 10 页。（位置：L2362（value: 85）、L2637（pointBtn addVar('silk_points','1')）、L2692-2694（confetti autoPlay:true）、L2650（pageLeave 设 silk_civ_done））→ 改造：进度改用 7 段印记小星/动态文本 {{silk_points}}/7，只按真正完成的小任务解锁印记；彩带改 visible:false、autoPlay:false，达标才 show；打卡成功改为「集齐 7 印记 + 检测完成」才触发。
  - 问题：学习报告只算一半：「生成学习报告」只检查 silk_quiz1，排序题结果 silk_order 完全没纳入；「重置本页作答」也不重置进度/打卡。（位置：L2235-2258（reportBtn 分支）、L2269-2278（resetBtn））→ 改造：报告 branch 同时检查 silk_quiz1 与 silk_order（sortable 变量为 '1'），出四档报告（全对/只对一题/未答/全错）；重置时一并清空印记与报告变量，并写 silk_quiz_done 防重复计分。
  - 问题：计时器孤立：60 秒排序挑战与 60 秒检测均 autoStart:false，不影响评分，也无超时反馈。（位置：L1071（silk-zq-timer）、L2185（qz-timer））→ 改造：把计时改为挑战开关：点「开始挑战」才启动；按用时给时间加成星；TimerNode 无 variableName，自动超时分支需引擎补 timer 结束事件，否则用「交卷」按钮截止。
  - 问题：检测闭环太薄且反馈只有文字：全课 11 页仅 2 道选择 + 1 填空 + 2 排序 + 2 连线，读完一页就翻下一页，页面上几乎没有粒子/飘字/屏震等即时手感。（位置：全文件交互计数：quiz×2（L2125、L2452）、fillBlank×1（L1099）、sortable×2（L1144、L2155）、matching×2（L1829、L2429）；反馈均为文本 toast/报告文字）→ 改造：每驿站至少加 1 个判分点（共 7 个），并统一即时反馈：答对 pop + sparkles + 飘字「+XP」，答错 shake + flash；倒计时与连击条常驻页顶。
- **新增互动与玩法**：
  - 【商队行进·路线顺序解锁】silk-route 的 5 个城市 hotspot 改为顺序目标：新增 silk_travel（0..5）；点下一站城市 → branch(when('silk_travel','eq','N')) 命中：addVar('silk_travel','1') + play 对应路线段 drawLine + 点亮城市 + 由 GameSession 统一记分（可读 game.score）；点错城市 → 题目 group shake + 提示「先到河西走廊」；到罗马显示「已到罗马」徽章。
  - 【丝路印记】新增 7 个隐藏印记槽（icon + 文本 group，初始暗色）：完成每站 setVar('silk_stamp_X','yes') + show('stamp-X','pop') + chime 音；页顶用动态文本 {{silk_points}} / 7 显示；把现有「知识打卡 +1」（L2637）改为只按已解锁印记求和/显示，不再自由 +1。
  - 【时间轴快问快答】silk-timeline 的 7 步 stepper 已 clickable；每点一步用 branch 弹出一道隐藏 3 选小按钮（或复用隐藏 quiz）：「这个时间点发生了什么？」；答对 +XP，答错 shake + 显示事件要点（复用现有展开卡内容）。
  - 【张骞排序三试】silk-zq-sort（4 事件）与 silk-zq-fill（张骞/西域都护）加「提交」btn：按结果变量 + silk_tries_* 给 attemptFactors [1, 0.7, 0.4, 0]；「60 秒排序挑战」按钮才启动 timer（默认不自动开始）。
  - 【人物连线 + 物产连线三试】pp-match / silk-civ-match 加提交校验（variableName 已写 silk_match / silk_match2）：branch 判断 == '1' 给分，答对 pop + sparkles；答错提示重连（保留匹配节点内置反馈）。
  - 【意义页数据题】silk-meaning 在雷达图（汉/唐宋两组数据）旁加 2 hotspot + 选择按钮「哪个维度增幅最大？」（答案：文化交流 68→92），答对 +XP；保留数字 counterUp 与打字机。
  - 【检测报告全量汇总】报告按钮 branch 同时检查 silk_quiz1（correct）与 silk_order（'1'）：全对给「报告满分」+ 徽章；只对一题给对应提示；未答提示先作答；用 silk_quiz_done 防重复加分。
  - 【文明互鉴·运输决策】保留滑块 + 分支；答对加 XP、用 counterUp 显示 {{silk_trade}} 万吨；再加一道「古今丝路差异」二选一给终章徽章。
  - 【结算解锁】silk-sm-return-badge 已有 pageEnter 条件（silk_civ_done == yes，L2849）；扩展为必须集齐 7 枚印记 + 检测完成才显示「丝路使者」满星称号；sm-confetti 改 visible:false、autoPlay:false，达标才 show。
- **多动画段落（motionPlan）**：
  - 开场钩子（≤1.8s）：保留「落日先亮 → 路线 drawLine → 长安/罗马点亮」；把现行 2.7s（L536）压到 ≤1.8s（路线 3 段，每段 200ms、间隔 120ms）；补 pageEnter 自动「驼铃」音 + 标题 pop；「启程」按钮 pulse 常驻。
  - 页面转场：统一 3 种语义——驿站推进 slideLeft、进入检测/终章 zoom、回溯 fade（按 TRANSITION_SPECS 语义时长）；删 circle/wipe/blinds/flip/cube/push（L815/992/1334/1755/1915/2116/2341）。
  - 章节过场：驿站卡（驿站 x/7 + 名称 + 目标 + 图标）按 chapter 语义时长过场（show zoom → wait 600（holdMs）→ hide fade）；页顶由固定页码改为「印记 x/7」进度。
  - 入场错峰：首屏标题 + 主图 ≤600ms；卡片 40–60ms 错峰；prev/next 从 760–1100ms 收到 ≤800ms（L771/956/1233/1532/1719/1879/2079/2303/2585）；退出 160–200ms；silk-meaning 的 typewriter 提前到 200ms 起、时长 ≤800ms。
  - 强调与循环：路线热点 pulse 已有；路线到达逐段 drawLine；答对 pop + sparkles；答错 shake；数字 counterUp；当前步骤/驿站 breathe；指北针轻量 sway。
  - 结算演出四幕：印记逐枚 flip/pop（每枚 160ms）→ 星级逐颗 pop（300ms 间隔、单颗 220ms pop）→ XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s → 称号「丝路使者」+ 达标彩带 + 音效；可跳过。
  - 性能与体积：新增全部用现有形状/分组/effect 与预设；音效复用 silk-gong / silk-chime + 1 个连击音；不新增位图，项目 JSON 增量 ≤10KB，不含运行时代码。
- **奖励 / 结算设计**：XP 满级 660；单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出，不由模板手算。连击 3/6/9 → ×1.5/×2/×3（仅乘 Score，不乘 XP），答错清零。XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名：丝路学徒→商队向导→丝路使者→文明传播者→丝路大师→丝路传奇）。星级：1★ 完成全部必答；2★ 首次正确率 ≥70%；3★ 首次正确率 ≥85% 且未用提示。徽章/印记 8 枚：凿空印记、路线印记、时间轴印记、人物印记、物产印记、互鉴印记、检测满分、满星使者，采用 BadgeCriterion 结构化条件。结算四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s），展示 XP/等级/星级/印记墙/正确率；离线单机、默认不公开排名；保留课堂讨论与分层作业；音效复用 gong/chime + 连击音。
- **预估工作量**：大：约 6–8 小时（11 页中 6 页阅读页需补互动，路线/时间轴/意义/互鉴页重做计分与状态，结算页重做）

#### 5.2.11 水循环：一滴水的环球旅行（`water-cycle`，教学课件，11 页，优先级 high）

- **文件**：`src/templates/waterCycle.ts`
- **保留的教学内容要点**：水数据：海洋约 97%、淡水约 3%（冰川 2%、地下水 1%、湖河与大气<0.1%）、地表约 71% 被水覆盖（教学示意）；水的三态与相变；7 环节及顺序：蒸发、植物蒸腾、水汽输送、降水、地表径流、下渗、地下径流；三种循环：海陆间（环节最完整、淡水更新关键）、陆地内、海上内（水量最大约 86%，教学示意）；双折线结论：5 月入汛、10 月出汛、7 月约 268mm；三大影响（塑造地貌、调节气候、更新淡水）；植被覆盖率越高下渗越多、径流越少；裸地/草地/森林下渗 15%/40%/55%；人均 180L 阈值与 52% 生活用水示例；海绵城市四设施作用、六字诀“渗、滞、蓄、净、用、排”、探究五步与“教学示意/示例数据”声明、richNotes 讲稿
- **现有基础（优点）**：知识主线完整准确：水家底（97%/3%/71%）→7 环节→三种循环→双折线→植被模拟→用水 180L→海绵城市→检测，层级递进且标注教学示意；P3 用 39 个形状自绘循环图＋7 热点（蒸发、水汽输送、降水、植物蒸腾、地表径流、下渗、地下径流），是最扎实的图解探索设计；题型贴合知识点：3 张三态翻卡、3+4 张循环/海绵翻卡、2 组连线、2 组排序、2 道选择、1 道填空、2 滑块＋2 处条件分支；教学支持完备：每页 richNotes 讲稿（目标/要点/提问/答案/操作/过渡）、F/1/2/H/R 快捷键、重做本页重置变量；素材离线自足：2 张原创 SVG＋2 段 WAV 内嵌，封面已有“跟着水滴出发”叙事钩子
- **现有互动概括**：11 页、17 变量：7 热点写 wc_cycle_topic、tabs/stepper、3+4+1 张翻转卡、2 组连线、2 道选择、2 组排序、1 道两空填空、2 个滑块（植被 0-100%、用水 60-260L）＋条件分支（≥60%、≥180L）、3 根进度条、2 个计时器（60s/45s）。每题结果变量只写不读，无 XP/连击/星级/徽章；提示为单级自动浮层，无三级提示与 3 次计分；无全局静音。
- **去 PPT 感问题与修法**：
  - 问题：页页同构的幻灯片外壳：固定栏目眉标/标题/导语/页脚/页码/上一页下一页，每页 4-9 个导航提示类 chrome 节点（位置：waterCycle.ts:169-200（页脚/navButtons helper）、P2-P11 的 page() 751/1002/1397/1590/1830/2094/2525/2905/3114/3567）→ 改造：删页脚页码与上下页，换常驻 HUD（7 站进度＋XP＋连击＋静音），底部只留一个“完成挑战→下一站”主 CTA
  - 问题：转场又慢又装饰：11 页 11 种转场 480-620ms，内容页用 cube/flip/blinds/wipe/circle，无章节语义且慢于 fade260/slide300/zoom380/章节480（位置：waterCycle.ts:355/755/1006/1401/1594/1834/2098/2529/2909/3118/3571（fade540→cube560→circle620→flip560→blinds560→wipe560））→ 改造：语义转场：同站内容 slide、模拟/实验室 zoom、章节关卡 chapter（按 TRANSITION_SPECS 语义时长），删除 cube/flip/blinds/wipe/circle
  - 问题：首屏钩子慢且没有问题：封面 17 条入场串行 3.3s、主标题 1.42s 才完成；只有按钮与浮动装饰，无角色台词与 10 秒可做的动作（位置：waterCycle.ts:711-735（封面 animate）；419 bubbles 循环；704 pageEnter 提示）→ 改造：首屏≤0.8s：0-0.3s 水滴角色 bounceIn＋气泡 pop，0.5s 弹“海水回家先到哪一站”三选一，答后立即 +XP 并进站
  - 问题：答题结果只写不读：wc_loop_score/wc_lab_score/wc_score 只被组件写，无跨页 XP/连击/星级/徽章；通关彩带进检测页即 autoPlay，与答对无关（位置：waterCycle.ts:1721、3203、3637；4262-4273 仅重置；3877-3889 confetti autoPlay:true）→ 改造：由运行时 GameSession / ProgressHUD 统一提供 xp/streak/level（XP 6 级，默认阈值 0/60/150/280/450/660）与 HUD；单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出，连击只乘 Score（表现分）；星级按统一口径（1★ 完成必答 / 2★ 首次正确率 ≥70% / 3★ ≥85% 且未用提示）；彩带只在通关成功分支触发（彩纸 40–60 片）
  - 问题：反馈手感单薄：仅 2 个静态粒子节点，无飘字/屏震；仅 2 段 WAV 且多为双击触发，无全局静音与合成音（位置：waterCycle.ts:419、3582 bubbles、3877 confetti；如 2689 打卡单击仅 chime；无 muted 变量）→ 改造：答对局部 sparkles/confetti（≤60 片）＋飘字「+XP」＋pop；答错 shake＋低音；按钮统一 hoverScale；Web Audio 合成四类音＋wc_muted 开关
  - 问题：提示是自动弹出又自动消失的单级小贴士：pageEnter 等 400-600ms 弹、2.6-3.2s 后强收，无三级提示与尝试计分（位置：waterCycle.ts:704、958、1353、1551、1786、2048、2481、2864、3073、3521、3909）→ 改造：改题目旁“提示 1/2/3”按钮，按 wc_attempt_* 分支展开方向/步骤/答案；初始不自动弹，页顶只留本关目标卡
  - 问题：只有入场一条龙：每页 13-21 条 enter 自动播完 2.4-3.8s，计数器 1.9-2.1s 才起跑、chartReveal 1000ms；无分段揭示、无答后强调、无离场（位置：waterCycle.ts:971、973（counterUp 1900/2100ms）、966、2056（chartReveal 1000ms）、3920（倒计时 delay 1000ms））→ 改造：三段化：首屏 0-0.8s→同组 30-80ms 错峰且≤1s（counter 延迟≤0.4s×500ms）→作答后分段 reveal；离场 manual 160-200ms 再 goto
  - 问题：11 页线性长课件：只有页码 01/11，无关卡地图、完成状态与难度分层，超过 5-7 节点路径（位置：meta.ts:148-163（pages 11, 38 分钟）；各页页码与上下页，如 704、3909 行）→ 改造：合并为 7 站路径，stepper 展示已通关节点；检测改 Boss 关并按正确率分星、给“回错题站”跳转
- **新增互动与玩法**：
  - 开场钩子三选一：封面 3 个 button 写 wc_hook_ans，branch 判对错→show 阿澈气泡＋由 GameSession 统一记分＋sparkles，错则 shake；首屏 0-0.8s 出现
  - 七环节集章：P3 每个 hotspot click 追加 addVar wc_visited 1＋hoverScale；branch wc_visited>=7 → show 印章组＋sparkles＋audio＋徽章 badge_cycle
  - 三级提示＋3 次尝试：每题型加「提示 1/2/3」按钮与 wc_attempt_*，错误提交 addVar 后 branch 依次 show 方向/步骤/答案＋讲解；得分 attemptFactors [1, 0.7, 0.4, 0]
  - 植被实验报告：P7 保留地表切换与滑块，按 veg_cover>=80（优秀+20）、>=60（合格+12）、否则提示调到 60% 再用 branch 分支，成功结果卡 pop＋barFill＋sparkles
  - 雨季侦探：P6 先出“哪月入汛/出汛”两个可点判定按钮，branch 校验 wc_rain_guess 正确才揭示 5/10 月热点并 +10 XP
  - 海绵工坊：P9/P10 把设施作用 matching 与“渗→滞→蓄→用”sortable 汇总为 wc_sponge_ok，全对解锁海绵工程师徽章＋20 XP
  - 检测页四幕结算：由运行时 ResultsOverlay 按统一星级口径演出（1★ 完成全部必答 / 2★ 首次正确率 ≥70% / 3★ ≥85% 且未用提示）→星→XP 滚动→徽章墙→错题/再走一遍；模板不再按 wc_accuracy branch 分星
  - 全局 HUD＋静音：group 固定显示 Lv/XP/连击/关卡进度；静音按钮 toggleVar wc_muted，所有音频走合成器统一读取
- **多动画段落（motionPlan）**：
  - 开场钩子：P1 重排 0ms 角色 bounceIn 360ms＋气泡 pop 200ms，0.4s 钩子题 zoomIn 0.24s，0.6s 主标题 riseIn 420ms；背景循环只留 2 个低频（12-24s），删 48s 太阳旋转
  - 页面转场：同站 slideLeft/Up；进入模拟/实验室 zoom；章节关卡 chapter（fade+zoom）；删 cube560/flip560/blinds560/wipe560/circle620（按 TRANSITION_SPECS 语义时长）
  - 章节过场：每站入口 1 张全屏站牌（站号＋阿澈台词＋目标），按 chapter 语义时长进（holdMs 600）、slideOutLeft 退场进内容；台词 typewriter 0.8s，可点击跳过
  - 入场错峰：标题/导语/主互动 0-0.6s；同组 30-80ms 错峰且总长≤0.9s；chartReveal 1000→600ms；counterUp 延迟 1900/2100→≤400ms、时长 500ms；次级说明点击后 show(rise)
  - 强调与循环：答对结果卡 pop 320ms＋数字 counterUp 450ms＋sparkles/confetti 0.8s；答错 shake 300ms；当前热点 pulseLoop 1.4s；印章 hoverLift 160ms
  - 结算演出：星逐颗 300ms 间隔、单颗 220ms pop（按统一星级口径）→XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s＋升级 pop＋彩纸 40–60 片→徽章 zoomIn 60ms 错峰→CTА riseIn；整课结算 4–8s，可点击跳过
- **奖励 / 结算设计**：单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出，不由模板手算；上限 660，XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名：水滴学徒→领航员→环流行者→水循环专家→通行证持有人→水循环大师）。连击：3/6/9 连对 ×1.5/×2/×3（由运行时 GameSession 统计 game.streak / game.maxStreak；仅乘 Score，不乘 XP），答错清零，XP 只拿 xpMilestones 的 8/14/20 小额奖励。星级：1★ 完成全部必答、2★ 首次正确率 ≥70%、3★ 首次正确率 ≥85% 且未用提示。徽章 6 枚：七环节集章/植被实验员/雨季侦探/节水达人/海绵工程师/一次通关（采用 BadgeCriterion 结构化条件）。结算四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s）；不公开排名，只显示本机最佳；Web Audio 合成音（上行三音/连击升调/低音/点击）＋wc_muted 持久化，原 2 段 WAV 降级
- **预估工作量**：高：约 6–8 小时（11 页重排动画时序＋新增全局 XP/结算与 3 个新互动段）

#### 5.2.12 FlowPilot 产品功能演示（`flowpilot`，功能演示，11 页，优先级 high）

- **文件**：`src/templates/flowpilot.ts`
- **保留的教学内容要点**：三步机制：触发（表单/邮件/Webhook/定时/第三方）→编排（分支/并行审批/超时提醒）→交付（回写 CRM/报表/留痕与断点重试）；痛点数据：6 个交接点、4.5 小时→18 分钟、效率 15 倍（示例）；成效：自动化率 78%、周期 -62%、满意度 4.8/5；柱状图 6.3→4.5 vs 5.2→2.0 天；市场/财务/客服 72%/74%/79%；客户案例：华东精密-68%、星野零售+3.4 倍、云帆科技 18 分钟与演示示例口径声明；定价：起步 1-10 人 ¥16+¥0.18(最低¥299)、团队 11-50 ¥14+¥0.12(最低¥899)、企业 51+ ¥12+¥0.1；30 人 1500 条→团队版；安全接入与 FAQ：四周路线、Webhook 回调地址＋X-Api-Key、SSO/角色权限/审计、60+ 集成、先试运行查日志、五步上手路线
- **现有基础（优点）**：产品叙事完整：定位→痛点→界面→机制→数据→客户→案例→价格→安全→FAQ→CTA，每页为 600-900 字讲稿，可直接照讲；界面与数据硬：P3 用 29 文本＋6 组＋3 进度条＋3 热点搭工作台；P5 指标/图/表口径自洽（78%、-62%、4.8/5；6.3→4.5 vs 5.2→2.0 天；72%/74%/79%）；价格页可动手决策：双滑块驱动动态文本，branch 按 ≤10/≤50/>50 人推三档套餐，配选型小测与核对分支；题型覆盖广：翻转卡、连线、排序、填空、选择、步骤条、滑块、计时器、代码块、标签页、热点，全部附解析；已有条件反馈原型：P11 按 fp_trial_clicked 弹试用 chip、fp_faq_quiz=correct 播通关音＋pass chip（4218-4222）；关键按钮有 pressDown pop 与双击音效；提示开关会 stopAudio；示例网址 example.com、数据标注演示示例；2 SVG＋2 WAV 内嵌离线可用
- **现有互动概括**：11 页、13 变量：热点 12+、标签页、翻转卡 9、连线 2、排序 1、填空 1、选择 2、双滑块（1-120 人、100-5000 条）＋嵌套 branch 推荐三档套餐、60s 计时、步骤条、代码块、提示开关、试用 CTA 写 fp_trial_clicked。按钮有 pressDown pop 26 条，无 hover 动画；每题无三级提示与 3 次计分；无累计 XP/连击/星级/徽章；结尾条件 chip 是唯一结算原型。
- **去 PPT 感问题与修法**：
  - 问题：装饰化转场且无章节语义：11 页 11 种转场 480-560ms，内容页也用 cube/blinds/push/circle，既慢又像 PPT 翻页（位置：flowpilot.ts:549 fade520、885 slideLeft480、1233 zoom520、1506 push500、1740 slideUp500、2000 slideRight500、2231 circle560、2546 blinds540、3169 cube560、3523 wipe540、3968 fade500）→ 改造：章节入口 zoom/fade，内容页 slideLeft/Up，同页切换 fade（按 TRANSITION_SPECS 语义时长）；删 push/circle/blinds/cube/wipe
  - 问题：只有入场无分段：173 条 enter 自动连播（P2 2.5s、P5 2.2s、P7 2.3s），counterUp 1.0-1.1s 才起跑×1.2-1.5s；无答后强调与离场（位置：flowpilot.ts:1194-1206（P2）、1964-1966（P5 520-680×1500ms）、2513-2516（P7 900-1080×1200ms）、841-859（封面））→ 改造：首屏 0-0.8s＋点击/作答后分段揭示；counter delay≤0.4s×500ms；答对 pop 320ms＋counterUp 450ms；离场 manual 160-200ms
  - 问题：答题变量只写不用、无跨页成长：fp_cases_match/fp_pricing_quiz/fp_sec_blank/fp_sec_match/fp_faq_order 只在 variableName 与重置表；P7 进页 420ms 无条件 pop 徽章；无关卡地图（位置：flowpilot.ts:2444、2718、3283、3428、3622；2474 无条件徽章；4295-4304 仅重置；仅 4218-4222 消费两变量）→ 改造：建 xp/streak/accuracy＋HUD；11 页压成 6 关（诊断/机制/实证/定价/落地/签发）＋终局；每关按正确率结算星与徽章
  - 问题：反馈手感薄且文案与实现不符：仅 2 个静态 effect（confetti 进 CTA 页无条件 autoPlay），无飘字/屏震/答对粒子；hover 仅弹提示无动画，notes 1221 行却写“悬停按钮有弹跳”；无全局静音（位置：flowpilot.ts:810 sparkles、3978 confetti、787-799 pressDown pop、1221 行 notes；无 muted 变量）→ 改造：答对 sparkles/confetti＋飘字 XP＋pop，答错 shake＋低音；按钮补 hoverScale 160ms；Web Audio 合成＋fp_muted 全局静音
  - 问题：长句卡片＋热点说明书：P2 17 文本、P3 29 文本、P5 14、P8 20、P11 21，每页靠 2-4 个热点/按钮承载大段解释，投影变读稿（位置：flowpilot.ts:881-1220（P2）、1229-1500（P3）、2542-3160（P8）、3964 起（P11））→ 改造：每页只留 1 主问题＋1 核心数字；长解释进点击展开详情或翻卡背面；每页加 1 个必须动手的动作
  - 问题：热点与提示是静态百科：热点只 show tip、无任务；题目无限重试、无 attemptFactors [1, 0.7, 0.4, 0]；计时器 autoStart:false 摆设；核对分支只有 ok/retry 无计分（位置：flowpilot.ts:789-799 等 hover 提示；P9 计时器（约 3250 行）；2797-2807 仅 ok/retry）→ 改造：每题加提示 1/2/3 按钮与 fp_attempt_*，按次数分支并衰减得分；计时器改答题触发 10 秒闭环
  - 问题：页脚＋快捷键提示条＋“查看xxx”按钮构成幻灯片导航：11 页均重复页脚/navHint，靠 1/2 键与下一页推进；结尾仍以重播/官网收尾而非学习结算（位置：flowpilot.ts:841-859、1203-1206 等 navHint/foot；P11 3964-4230）→ 改造：底部改关卡进度条＋下一关主 CTA；去 navHint/页脚；结尾改四幕结算（星/XP/徽章/下一步）后再放重播与官网
- **新增互动与玩法**：
  - 交接点猎人：P1 加角色台词＋3 个 hotspot（6 个交接点中任选 3），click→addVar fp_hook_found 1＋pop＋sparkles；branch >=3 → show +10 XP 并解锁开始评审 CTA
  - P2 先判后揭：加 2 选 1 quiz 写 fp_diag_guess，答对才由 branch 播 4.5h→18min counterUp＋数据条 pulse；答错 shake＋提示“看 6 个交接点”
  - P3 界面找茬：3 热点改为任务，每点 setVar fp_ui_found＋1 并变绿；>=3 → branch show “工作台考察通过”＋界面侦探徽章
  - P4 三步排序：新增 3 项 sortable（触发→编排→交付），正确 branch 解锁详情＋由 GameSession 统一记分（含连击，XP 由 gameRules 给出）；错误 shake＋方向提示
  - P8 预算挑战：保留双滑块与推荐分支，新增“¥500/月 调出团队版”：branch 判 fp_plan 与 fp_team_size 11-50 → 记入 GameSession 任务成绩（XP 由 gameRules 给出），否则给三级提示
  - P9/P10 限时接入：Webhook 填空 3 次机会（fp_sec_attempt，attemptFactors [1, 0.7, 0.4, 0]）＋逐级提示；排序接 120s timer；仅 fp_faq_quiz correct 且排序正确才亮上线令徽章
  - P11 四幕结算：由 ResultsOverlay 按统一星级口径（1★ 完成全部必答 / 2★ 首次正确率 ≥70% / 3★ ≥85% 且未用提示）演出；星→XP 滚动（按 0.35+0.22·log10(gain) 公式、封顶 1.8s）→6 枚徽章墙→领取试用/再听一次 CTA；confetti 只在成功分支（彩纸 40–60 片）；保留 fp_trial_clicked 作试用资格徽章
  - 全局 HUD＋提示＋静音：常驻显示 Lv/XP/连击/关卡 x/6；每题提示 1/2/3 按 fp_attempt_* 分支；右上角静音 toggleVar fp_muted，合成器统一读取
- **多动画段落（motionPlan）**：
  - 开场钩子：P1 0ms 角色气泡 pop 200ms＋主标题 riseIn 420ms；0.4s 弹入“找出 3 个交接点”任务卡；0.6s 出 CTA；链路图/箭头/页脚推到 0.8-1.4s；pulseLoop 周期 2.4s 只亮当前点
  - 页面转场：章节入口（P1/P3/P5/P8/P9/P11）zoom 或 fade；同章节内容 slideLeft/Up；同页切换 fade（按 TRANSITION_SPECS 语义时长）；删 push500/circle560/blinds540/cube560/wipe540
  - 章节过场：每关入口全屏评审关卡（关号＋指挥官台词＋目标），按 chapter 语义时长 zoom 入（holdMs 600）、slideOutLeft 退场；台词 typewriter 0.8s；可跳过
  - 入场错峰：现有 40-80ms 压到 30-60ms；主内容 0-0.8s、次级 ≤1.0s；counter delay 1000/1100→≤300ms、时长 500ms；P5 counter 缩到 600ms；chartReveal 1200→600ms
  - 强调与循环：答对卡片 pop 300ms＋counterUp 450ms＋sparkles＋飘字；答错 shake 300ms＋低音；当前热点 pulseLoop 1.4s；展开面板 show(rise) 200ms；常驻 breathe 降频或删
  - 结算演出（P11，整课结算 4–8s）：三星逐颗 300ms 间隔、单颗 220ms pop（按统一星级口径）→XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s＋等级 pop→六徽章 zoomIn 60ms 错峰→CTA riseIn；点击空白跳过；confetti 仅通关成功（彩纸 40–60 片）
- **奖励 / 结算设计**：单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出，不由模板手算；上限 660，XP 6 级（默认阈值 0/60/150/280/450/660，等级名见模板配置）。连击：3/6/9 连对 ×1.5/×2/×3（由运行时 GameSession 统计 game.streak / game.maxStreak；仅乘 Score，不乘 XP）。星级：1★ 完成全部必答、2★ 首次正确率 ≥70%、3★ 首次正确率 ≥85% 且未用提示。徽章 6 枚：交接点猎人/界面侦探/数据听诊师/定价精算师/安全接入官/一次通关（上线令），采用 BadgeCriterion 结构化条件。结算四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s）；不公开排名，仅本机团队成绩；Web Audio 合成音＋fp_muted 持久化，原 2 段 WAV 降级
- **预估工作量**：中高：约 5–6 小时（11 页转场与入场重排＋关卡化与结算四幕）

#### 5.2.13 FlowPilot 快速上手：30 分钟落地第一个项目（`flowpilot-quickstart`，功能演示，10 页，优先级 high）

- **文件**：`src/templates/flowpilotQuickstart.ts`
- **保留的教学内容要点**：五步主线：创建项目并导入→拆解任务与分配角色→搭建自动化规则→查看数据看板→发布与复盘；命令与配置：flowpilot init/import/status、季度上线、项目经理；CSV 四列与 --dedupe 去重；任务与角色：优先级（阻塞上线>阻塞开发>影响验收>可并行）、拆解三问、1 天颗粒度、WIP≤3、四角色最小权限、三视图适用场景；规则三要素与顺序：触发→条件→动作；P0 超时 4h 通知值班人并建确认子任务；≤4h 严格/>4h 宽松；看图结论：24→31→39→48（第 4 周多 24 项）、成员 12/9/7/5、来源 46/34/20、按时完成 92% 与口径；发布与复盘：三项确认、iframe、对外只读＋密码＋有效期、10 分钟复盘三问；生态：集成配对/上线三步/规则没触发三查/模板三看；全部示例声明与讲稿
- **现有基础（优点）**：五步路径清晰可复现：建项目→拆任务→搭规则→看看板→发布复盘，用同一 stepper 与 fpq_step 动态文本贯穿；每步都有可动手任务且贴合工具：CLI 三命令、配置填空、优先级排序、角色权限连线、规则三要素排序、阈值滑块分支、读图题、发布确认、发布方式小测、集成配对；已有最完整的关卡闭环原型：30 分钟挑战（timer 1800s＋状态＋未开始提醒＋完成徽章＋成功音）与“累计确认 3 次出徽章”；变量分支示例丰富：阈值严格/宽松、发布 <3/≥3、挑战三态、聚焦模块与视图切换驱动动态文本，为改造提供骨架；内容准确克制：规则三要素、WIP≤3、对外只读＋密码＋有效期、先试运行查日志、CSV 四列、规则没触发三查、模板三看；全部标注教学示例；3 张 SVG＋4 段 WAV 内嵌；bash/json/html 代码块带文件名与高亮；每页 500-900 字讲稿与操作提示
- **现有互动概括**：10 页、22 变量、7 素材：步骤条×3、滑块（阈值 1-24h→严格/宽松分支＋警示/星光音）、计时器×3（300/600/1800s）、填空×3、排序×4、配对×2、选择×4、翻转卡 4、热点 9、标签页 2、代码块 2；发布清单累计 3 次出“可以发布”；挑战状态 branch（未开始点完成→警示）。按钮 pressDown pop 220ms、下一页 hoverLift、每页进页 700ms 自动弹提示。局限：答题变量只写不汇总；音效开关不静音；confetti 进页自动；挑战与五步练习无关。
- **去 PPT 感问题与修法**：
  - 问题：整页入场默认 afterPrev 串行排队：15-27 条 enter 一条接一条，封面主标题 2.98s 才出现、全页 10.7s 才出齐，P3 11.9s、P2 10.0s；打开 3 秒看不到标题（位置：flowpilotQuickstart.ts:970-989（封面）、1424-1441（P2）、1819 起（P3 27 条）；helpers.ts:189-199 默认 afterPrev+80ms）→ 改造：首屏 0-0.6s 出标题/主互动/CTA（同组 withPrev 并发），其余 30-80ms 错峰且≤0.9s；长链拆为点击/提交后 show 或 playAnimation
  - 问题：每页 540-560ms 装饰转场且无章节语义：circle/slideLeft/slideUp/zoom/blinds/cube/flip/slideRight 全用一遍，一页一屏仍是 PPT 翻页（位置：flowpilotQuickstart.ts:628、1103、1495、1906、2294、2687、3164、3545、4120、4583）→ 改造：任务舱头页 zoom，舱内 slide，同页切换 fade（按 TRANSITION_SPECS 语义时长）；删 blinds/cube/flip/circle；每舱入口加 chapter 过场卡
  - 问题：“通关”是假挑战：11 个答题变量只写不用；总结页点开始→点完成就直接写已完成＋徽章＋成功音，与五步练习无关；彩带进页即自动播放（超上限，改彩纸 40–60 片）（位置：flowpilotQuickstart.ts:5200-5217（仅重置）、4788-4806（完成分支）、4596-4603（confetti autoPlay）、5143（pageEnter 重置挑战））→ 改造：五步各设 fpq_m1_done…m5_done（由题目结果 branch 写入）；fpq_challenge 完成条件=5 个 done 全真；由 ResultsOverlay 按统一口径分星（1★ 完成必答 / 2★ ≥70% / 3★ ≥85% 且未用提示，不手算 fpq_accuracy）；彩带只在成功分支触发（彩纸 40–60 片）
  - 问题：音效开关是假开关：只 toggle fpq_sound_on 并把 true/false 显示在动态文本，不静音任何音频；无全局 mute，无 Web Audio 合成（位置：flowpilotQuickstart.ts:4280（click→toggleVar＋audio）、4325（动态文本）、4549（进页 reset）；无 muted 变量）→ 改造：用 fpq_muted 为全局静音，声音按钮 toggle 并切图标；audio 动作置于 branch fpq_muted falsy 内或由合成器统一读取，偏好持久化
  - 问题：提示是进页自动弹的提示条而非三级提示：每页 pageEnter 700ms 自动 show，不自动收；题目无 3 次尝试与 attemptFactors [1, 0.7, 0.4, 0] 计分（位置：flowpilotQuickstart.ts:1461、1873、2261、2653、3511、4549、5143；5200-5217 仅答题变量无 attempt）→ 改造：每题加提示 1/2/3 按钮与 fpq_attempt_*，branch 依次展开方向/步骤/答案；得分 attemptFactors [1, 0.7, 0.4, 0]；页顶自动提示改为“本舱目标卡”
  - 问题：按钮墙与信息堆叠：P3 8 按钮/30 顶层节点、P8 6 按钮、P10 8 按钮/26 文本/展开 51 节点；每页再叠眉标/标题/页码/页脚/上下页/提示条/快捷键提示（位置：flowpilotQuickstart.ts:1491（P3）、3541（P8）、4579（P10）；chrome 统计 P10 为 10）→ 改造：每页只留 1 主任务＋1 主按钮；操作按钮按阶段显隐；导航收拢为 stepper 关卡路径＋下一舱单一 CTA；工具按钮折叠
  - 问题：回头即丢进度：P2 去重? 各页 pageEnter 重置本地变量（焦点/步骤/视图/挑战），按上一页回看再回来要重做（位置：flowpilotQuickstart.ts:1873、2261、2653、5143、5146）→ 改造：答题与关卡进度放全局变量，只在重新学习时清零；pageEnter 仅重置本页 UI 状态；HUD 显示 5 舱完成勾
- **新增互动与玩法**：
  - 首屏钩子「选一条路线」：P1 加 3 选 1（看文档 95 分钟/集中培训 60 分钟/用模板 18 分钟），答对 branch 揭示五步＋10 XP（fpq_hook），0-0.8s 出现
  - 五舱门闩：定义 fpq_m1_done…m5_done；每舱下一舱按钮初始 visible:false，当本舱题变量满足（config_blank correct、task_order+role_match、auto_order+quiz_auto、quiz_chart、quiz_publish+checks>=3）→ branch 写 done=1＋显示按钮＋pop＋XP＋芯片
  - 规则引擎调试（P6）：保留阈值滑块与三要素排序，加边界测试（4h 严格、5h 宽松）写 fpq_auto_done；答错日志红显＋shake＋提示 1
  - 看板三连问（P7）：读图题升级为 3 问（趋势 24/对比 12·9·7·5/结构 46·34·20）＋10 秒 timer 与 attempt 变量；全对计入 GameSession（含连击，XP 由 gameRules 给出）
  - 模拟发布（P8）：累计确认扩展为 0/33/67/100 进度；第 3 次 branch show 发布成功＋sparkles/confetti＋发布官徽章；发布方式小测错 2 次给提示
  - 三级提示＋3 次计分：每题加提示 1/2/3 与 fpq_attempt_*，branch 逐级展开；得分 attemptFactors [1, 0.7, 0.4, 0] 折算 XP
  - 真通关门控（P10）：开始 30 分钟挑战按钮只在 5 个 done 全真时 branch 显示；挑战完成→四幕结算（星/XP 滚动/5 芯片＋徽章/行动 CTA）；完成按钮仍校验门控
  - 全局 HUD＋静音：常驻 Lv/XP/连击/芯片 x/5；右上角声音按钮 toggleVar fpq_muted，合成器统一读取
- **多动画段落（motionPlan）**：
  - 开场钩子：P1 重排（现 20 条串行、标题 2.98s、全页 10.7s）→0-0.4s 标题 riseIn 420ms＋“30 分钟”counterUp 600ms 并发；0.4-0.8s 三选一钩子卡＋CTA；五步路径合并为 1 个 group slideInLeft 0.5s
  - 页面转场：舱门头页 zoom；舱内 slideLeft/Up；同页 fade（按 TRANSITION_SPECS 语义时长）；删 circle560/slideLeft540/blinds560/cube560/flip560（1103/1495/1906/2294/2687/3164/3545）
  - 章节过场：5 个任务舱入口加舱门开启过场（舱号 01-05＋目标＋角色台词），按 chapter 语义时长进（holdMs 600）、slideOut 退场；typewriter 0.8s；可跳过
  - 入场错峰：首批≤6 元素 30-80ms 错峰且≤0.8s；图表/计数 delay≤300ms、时长 500ms（现 1400-1500ms，1424-1441）；后续步骤用 show(rise) 或 playAnimation 在作答后分批出现
  - 强调与循环：答对题卡 pop 300ms＋sparkles 0.8s＋飘字＋连击；答错 shake 300ms＋低音；当前步骤/舱 pulseLoop 1.4s；常驻 pulse 降频
  - 结算演出（P10，整课结算 4–8s）：5 枚芯片 5×160ms 点亮→三星逐颗 300ms 间隔、单颗 220ms pop（按统一星级口径）→XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s＋等级 pop＋彩纸 40–60 片→CTA riseIn；点击跳过
- **奖励 / 结算设计**：单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出，不由模板手算；上限 660，XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名：见习操作员→流程助理→自动化工程师→流程架构师→上线指挥官→首席流程官）。连击：3/6/9 连对 ×1.5/×2/×3（由运行时 GameSession 统计 game.streak；仅乘 Score，不乘 XP）。星级：1★ 完成全部必答、2★ 首次正确率 ≥70%、3★ 首次正确率 ≥85% 且未用提示。徽章 7 枚：建项目好手/拆解大师/规则工程师/读图达人/发布官/30 分钟挑战者/一次通关，采用 BadgeCriterion 结构化条件。结算四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s）；不公开排名，仅本机成绩与最高纪录；Web Audio 合成音＋fpq_muted 持久化，原 4 段 WAV 降级
- **预估工作量**：高：约 6–8 小时（10 页入场链重排＋五舱门闩＋结算四幕）

#### 5.2.14 编辑器新手引导：5 步做出第一个演示（`editor-onboarding`，功能演示，10 页，优先级 medium）

- **文件**：`src/templates/editorOnboarding.ts`
- **保留的教学内容要点**：六区域职责：顶栏/工具轨/左侧面板/画布/属性面板/底部时间线；排版：X/Y 坐标、Shift 多选、框选、对齐与分布、金色吸附线、Alt 忽略吸附、安全边距 96px、Ctrl+G、图层显隐锁定；动画：首片段 delay0、afterPrev 80ms、withPrev；enter/click/hover/manual；repeat=-1 与 yoyo；停止动画；关键帧 0%–100%、0.01/Shift 0.05；入场 480-640ms、强调 300-500ms、循环 1800-3000ms；交互：6 节点事件＋4 页面事件＋8 运算符＋15 动作；动作按顺序执行、等待、条件分支；起稿与复用：模板 vs 空白＋16 套版式四类、.plc.json 导入、5 个内置组件、我的组件与模板及 ID/动画/交互重映射；导出与排错：自动保存、预览快捷键、导出 6 选项、体积拆分、单文件 HTML、iframe、排错五查与现象→原因→处理表；检查顺序“内容→表现→交互→交付”
- **现有基础（优点）**：编辑器知识体系完整准确：六区域职责、五步工作流、时间线规则（首片段 delay0、afterPrev 80ms、withPrev）、事件-条件-动作（6+4 事件/8 运算符/15 动作）、16 套版式、我的组件与模板重映射、导出选项、排错五查；每步都有可动手练习：4 组配对、4 空填空、时长滑块＋节奏分支（≥800 舒缓/<800 利落）、交互四步排序、发布清单排序与 6 道选择；5 张原创示意图（18KB 封面、20KB 六区域、对齐吸附、时间线、分发流程）＋6+4+3 个热点解释，讲解颗粒度细；通关页已有“排序门控→成功音＋奖励文案”分支原型（4049-4056）与完整收尾控制（重学/封面/重置/停止音频/全屏）；动画较克制：104 条 enter、标题 0.48-0.94s、全页 3.7-5.3s；39 条 manual pop 200ms 按压反馈；讲稿 400-800 字/页，教师可直接照讲；示例链接 example.com 与教学演示声明克制；3 SVG＋3 WAV 内嵌离线可用
- **现有互动概括**：10 页、20 变量：6 区域热点（onb_tips 累加）、4 组配对（起稿/事件用途/排错）、2 填空（4 空＋2 空）、6 道选择、8 张翻卡、滑块（200-1200ms→节奏建议分支）、2 排序（交互四步/发布清单）、60s 计时、tabs、代码块、试听。通关仅校验 onb_check_order eq 1（4049-4056），其余 9 题只写不读；无 XP/连击/星级/徽章，无三级提示/尝试计分，无静音变量，0 条 hover 动画（仅 manual pop 200ms）。
- **去 PPT 感问题与修法**：
  - 问题：封面没有钩子：P1 12 条入场串行 4.3s，主标题 1.36-1.84s 才完成，只有欢迎语与三按钮，无角色、情境或 10 秒可做的事（位置：editorOnboarding.ts:976-1118（封面 animate；title 1017、start 1116）、P1 25 文本）→ 改造：首屏≤0.8s：0-0.4s 出“实习生阿编”角色＋“60 秒找出 3 个区域”任务，0.6s 出主标题与开始按钮；装饰延后到 0.8-1.2s
  - 问题：10 页固定眉标/标题/导语/上一页下一页的幻灯片版式，配 460-600ms 转场与 cube/blinds/circle/wipe 装饰转场，翻页感强（位置：editorOnboarding.ts:960/1288/1569/1845/2141/2519/2801/3197/3461/3718；转场 964/1292/1573/1849/2145/2523/2805/3201/3465/3722；导航 helper 484-485）→ 改造：步骤页 zoom，区域切换 fade（按 TRANSITION_SPECS 语义时长），删 cube/blinds/circle/wipe；每页只留“完成本步”CTA，导航改常驻五步 stepper
  - 问题：互动结果不累计不通关：onb_tips 只累加不兑换，10 个答题变量只写不读（仅重置）；通关只校验 onb_check_order，其余 9 题答对无反馈；confetti 进通关页自动播放（超上限，改彩纸 40–60 片）；无 XP/星级/徽章（位置：editorOnboarding.ts:1391、1989、2301、2757（tips）；4049-4056（门控）；3733-3740（confetti）；4143-4157（仅重置））→ 改造：建 onb_accuracy 汇总与 XP/streak；每题答对 addVar＋连击＋sparkles＋飘字；通关由 ResultsOverlay 按统一星级口径（1★ 完成必答 / 2★ 首次正确率 ≥70% / 3★ ≥85% 且未用提示）判定；confetti 只在庆祝成功分支；加 7 枚徽章
  - 问题：反馈手段单一：0 条 hover 动画，仅 39 条 manual pop 200ms；3 段 WAV 按钮触发，无 Web Audio 合成、无粒子/飘字/屏震、无一键静音（位置：editorOnboarding.ts 触发统计 enter104/manual39/hover0；音效动作见 4048 doubleAudio、4088 stopAudio 等）→ 改造：按钮 hoverScale 160ms＋保留 pop；答对 sparkles 0.8s＋卡 pop 300ms＋飘字；答错 shake 300ms＋低音；onb_muted 全局静音＋合成音
  - 问题：说明文档腔与信息密度：P2 6 热点＋标签页＋无强因果的“操作占比”柱状图；P5/P7 各 5-7 按钮＋代码块＋图片＋计时器；P10 24 节点 8 按钮（位置：editorOnboarding.ts:1288（P2）、2141（P5）、2801（P7）、3718（P10））→ 改造：每页收成“1 任务＋1 图＋1 答案卡”；删操作占比示意 chart 换“找 3 个区域”任务；按钮按阶段显隐、工具条收纳
  - 问题：线性 10 页无关卡与解锁：五步只存在于文案与局部 stepper，onb_step 未驱动跳转或锁定，页码替代进度，无选修补习（位置：editorOnboarding.ts:1569-1845（onb_step 仅写变量）、3718 起；pageNav next 恒可用 484-485）→ 改造：五步变 5 关＋P9 急诊选修＋P10 终局；stepper 常驻且只允许已解锁关；完成 branch 显示“解锁下一关”按钮；HUD 显示 5 步进度与徽章
- **新增互动与玩法**：
  - 60 秒找工位钩子：P1 加角色气泡与「领任务」按钮，复用工位热点；点击 3 个 → addVar onb_found 1；branch >=3 → show“工位认领完成 +10 XP”＋sparkles＋解锁任务 1
  - 五步解锁链：定义 onb_m1_done…m5_done；完成条件：P3 match_start eq1 且 pick correct；P4 blank eq1＋4 热点；P5 节奏正确＋anim_step 走完；P6 match_fx eq1＋order eq1；P7 步骤/填空完成。满足 → branch 写 done=1＋显示下一关按钮（初始隐藏）＋XP＋工位徽章
  - 对齐微挑战（P4）：3 个形状＋「一键对齐」按钮，branch 读 onb_align_ok；或在示意图加 2 处故意错位，点错位处 +10 XP，点正确处提示“这里没问题”
  - 时间线模拟（P5）：保留滑块与节奏分支；新增 4 步 sortable（选节点→加片段→调时序→试播），正确后自动 playAnimation onb-s3-demo，错误时样张 shake
  - 急诊室三张故障卡（P9）：导出图不显示/动画不播/条件不生效，先选原因再选处理，branch 判定；全对亮绿灯＋急诊室徽章＋15 XP；错则给排查口诀提示 1/2
  - 三级提示＋3 次尝试：每题加提示 1/2/3 与 onb_attempt_*，错误提交后 branch 展开方向/步骤/答案；得分 attemptFactors [1, 0.7, 0.4, 0]
  - 终局四幕结算（P10）：由 ResultsOverlay 按统一星级口径（1★ 完成必答 / 2★ 首次正确率 ≥70% / 3★ ≥85% 且未用提示）演出四幕：7 枚徽章依次点亮→三星→XP 滚动＋等级 pop＋彩纸 40–60 片→导出我的第一个 Demo/重学 CTA；庆祝按钮保留，但成功分支才 show confetti
  - 全局 HUD＋静音：常驻 Lv/XP/连击/任务 x/5；右上角声音按钮 toggleVar onb_muted，合成器统一读取
- **多动画段落（motionPlan）**：
  - 开场钩子：P1 现 12 条串行 4.3s、主标题 1.84s → 0-0.4s 角色气泡 pop 200ms＋主标题 riseIn 0.38s 并发；0.5s 任务卡 zoomIn 0.24s；0.7s 开始按钮；装饰环延后 0.8-1.2s
  - 页面转场：工位间 zoom；同工位状态 fade；P9 急诊 fade（按 TRANSITION_SPECS 语义时长）；删 circle520/blinds560/cube600/wipe500（2145/2523/2805/3201 行）
  - 章节过场：5 个工位入口加“工位门牌”过场（图标＋任务名＋阿编台词），按 chapter 语义时长进（holdMs 600）、slideOut 退场；台词 typewriter 0.7s；可跳过
  - 入场错峰：40-100ms 改 30-80ms；标题/任务 0-0.6s；图片/翻转/题目改为答完上一题再 show(rise) 分段；chartReveal 1000→600ms、barFill 1000→700ms
  - 强调与循环：答对卡 pop 300ms＋sparkles 0.8s＋飘字；答错 shake 300ms；当前工位 stepper 点 pulseLoop 1.4s；P5 样张保留 manual 520ms 并加停止复位
  - 结算演出（P10，整课结算 4–8s）：7 枚徽章 zoomIn 120ms 间隔→三星逐颗 300ms 间隔、单颗 220ms pop→XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s＋等级 pop＋彩纸 40–60 片（成功分支）→CTA riseIn；点击跳过
- **奖励 / 结算设计**：单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出，不由模板手算；上限 660，XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名：实习生→助理编辑→内容编辑→高级编辑→主编→首席编辑）。连击：3/6/9 连对 ×1.5/×2/×3（由运行时 GameSession 统计 game.streak；仅乘 Score，不乘 XP）。星级：1★ 完成全部必答、2★ 首次正确率 ≥70%、3★ 首次正确率 ≥85% 且未用提示。徽章 7 枚：工位通/起稿达人/排版师/时间线大师/交互配置官/发布官/转正徽章，采用 BadgeCriterion 结构化条件。结算四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s）；不公开排名，仅本机成绩与最佳；Web Audio 合成音＋onb_muted 持久化，原 3 段 WAV 降级
- **预估工作量**：中：约 3–4 小时（10 页转场与封面钩子重排＋五步门闩与结算四幕）

#### 5.2.15 组件奇境：21 类节点与交互动效体验馆（`component-gallery`，功能演示，11 页，优先级 medium）

- **文件**：`src/templates/componentGallery.ts`
- **保留的教学内容要点**：21 类节点三组速查表：展示与数据 7、交互与容器 7、题型与媒体 7；8 种图表适用场景与口径：五城 35/30/27/22/18 合计 132；一季度 18/14/12/9/7 合计 60；hbar 适合长类别排行；交互模型与示例：6+4 事件、8 运算符、15 动作；wait(800)+branch 积分≥3；滑块三级分支（≥80 挑战/≥50 进阶/兜底入门）；动画五类用途与示例（bounceIn/typewriter/counterUp/float repeat -1/pulse/spin/flash/pop）；13 种转场与四类归组速查；媒体规范：alt 必填、素材 ID 唯一、声明必须被引用、data URL 内嵌、5 段 WAV 试听与停止；布局容器：group children 独立显隐/播放、tabs、table、codeBlock highlightLines、hbar；双大括号变量语法与 21 节点/8 图表记忆点
- **现有基础（优点）**：覆盖度最高：21 类节点、6+4 事件、15 动作、8 图表（含 hbar/pie）、五类动画用途全可操作演示，是极佳“活体说明书”；展馆世界观已成形：九大展区＋封面＋挑战 11 页、四段路线 stepper、十一站地图、打卡、积分、通行证翻卡、投票、徽章、彩带、重逛——游戏化底子最好；三张速查表＋四道巩固题＋作答状态动态文本＋重置，天然是结业考结构；P11 通关填空（21 节点/8 图表）可直接并入结算；交互演示真实且有按压手感：84 条 manual pop 300-360ms、5 条 hoverScale/Lift、25 条 click pop；动画馆可手动播放/停止；wait(800)+branch(gal_score≥3) 与滑块三级分支是现成分支模板；媒体规范扎实：alt 必填、素材 ID 唯一、声明素材必须引用、data URL 内嵌、5 段 WAV 试听与停止全部、3 条引用进度；快捷键与导览完整：3/5/7/9/0、v/g/c、F/H；导览 10 行表列清每站必玩与高频节点；口径一致（35/30/27/22/18 合计 132；一季度 18/14/12/9/7 合计 60）
- **现有互动概括**：11 页、22 变量、9 素材：三张速查表＋4 题；题型馆 7 类同屏（选择/2 空填空/4 组配对/4 项排序/5 步步骤条/滑块三级 branch/90s 计时）；动效馆 6 事件＋15 动作控制台（click/双击/悬停/按住/toggle/wait800+branch 积分≥3）；动画馆 6 实验位手动播放停止；媒体馆 5 段试听＋停止全部；布局馆分组显隐；导览步条/跳站/键盘多键；投票、徽章 toggle→branch、条件欢迎语、彩带重播。问题：答题变量不汇总；gal_fill 被 P3/P5 共用；gal_badge 只是手动开关；gal_visited 只记导览页离开；无 XP/连击/星级与三级提示。
- **去 PPT 感问题与修法**：
  - 问题：入场链全场最长：30 条 enter 串行（P4 16.1s、P5 10.8s、P2 10.4s、P10 9.6s、P6 9.5s），chartNodes.forEach 未传 startMode 默认 afterPrev+80ms（位置：componentGallery.ts:1765（6 图 forEach）、1073/1492/1761/2023/2328/2619/3032/3385/3608/3943（标题链）；helpers.ts:189-199）→ 改造：组批入场：首屏 0-0.8s 出标题＋核心互动；六图 30-60ms 错峰、chartReveal 500ms、一批≤1.2s；读图说明在点击后 show(rise)
  - 问题：转场最慢且炫技：11 页 11 种 640-760ms，展区之间 flip/cube/blinds/wipe/push 全上，像 PPT 特效演示（位置：componentGallery.ts:626 fade560、888 circle680、1134 zoom640、1546 slideLeft640、1822 slideUp660、2083 flip720、2384 blinds700、2671 cube760、3108 wipe760、3433 slideDown700、3670 push720）→ 改造：门厅→展区 zoom；展区内 fade；章节 chapter（按 TRANSITION_SPECS 语义时长）；删 flip/cube/blinds/wipe/push/slideDown
  - 问题：控件陈列墙而非玩法：P8 展开 89 节点/15 按钮/53 文本，P9 61 节点/16 按钮，P3 70 节点、P4 37 节点 8 热点，玩家不知先做什么（位置：componentGallery.ts:2667（P8 shape20/text53/button15/group10）、3104（P9）、1130（P3）、1542（P4））→ 改造：每馆 1 个必做挑战＋1 个选修；“事件→动作”配对后逐个 show 控制台；6 实验位按题逐个显示；按钮初始 visible:false 按步骤揭示
  - 问题：通关与奖励是演示性假闭环：gal_badge 只手动 toggle 再 branch，不读任何题；9 个答题变量只写不读；gal_visited 只记导览页离开；彩带进 P11 即 autoPlay；无 XP/连击/星级（位置：componentGallery.ts:3716-3746、4026-4043（仅重置）、1091（gal_visited）、3911-3920（confetti autoPlay））→ 改造：汇总 gal_accuracy 与 gal_zone_done 驱动结算；gal_badge 改为全部核心题通过的分支结果；四幕结算；彩带只在成功分支或主动点击
  - 问题：变量冲突/状态污染：P3 与 P5 的填空共用 gal_fill（后答覆盖前答）；多个入口加 gal_score 又能一键清 0；90s 计时不参与计分形同摆设（位置：componentGallery.ts:1393、1894（gal_fill 重复）、1155/2425/2718/2807、2896-2900（清 0）、P5 timer（1900 行区域））→ 改造：每题独立变量→汇总 gal_accuracy；积分只在答对/完成任务时写入；计时器接入计分（剩余时间加成或超时扣分）
  - 问题：反馈无 juice 且音效管理散：唯一 effect 是 P11 confetti 且进页即播；答对只有组件文字；无飘字/屏震/答对粒子；无全局静音与合成音（位置：componentGallery.ts:3911-3920（唯一 effect）、2080 区域试听/停止全部；无 muted 变量（4025-4044））→ 改造：每馆答对 sparkles＋飘字＋连击＋pop；答错 shake＋低音；gal_muted 全局静音＋合成音；5 段 WAV 仅作音效库试听
  - 问题：导览页是目录 PPT：P2 10 行表＋4 段 stepper＋路线图＋5 热点＋4 跳站＋打卡（28 顶层/34 展开）；每展区又重复 6-11 个 chrome 节点（位置：componentGallery.ts:884-1130（P2）；chrome 统计 P2 7、P8 11、P10 8）→ 改造：导览改选路线 2 选 1（速览/深度），长表折进 tabs；展区 HUD 显示当前馆＋集章 n/9；用“完成本馆→下一馆”CTA 替代上下页
- **新增互动与玩法**：
  - 今日推荐展区钩子：P1 3 选 1（查节点→速查表/动手玩→题型馆/学动画→动画馆），写 gal_route_pick，branch goto 对应页并 +10 XP；0-0.8s 出现；保留开始逛展默认路线
  - 九馆集章门闩：定义 gal_zone1_done…zone9_done（由各馆必做题变量换算，如 text_quiz correct、chart_quiz correct、type_quiz+match、试听≥3、显隐操作≥3、积分≥3、anim_quiz correct、sheet 四题全对、通关填空）；满足 branch 写 done=1＋点亮导览该站印章＋XP；HUD 显示印章 n/9
  - 图表馆“图表配对闯关”：新增 matching（看占比/趋势/相关/多维/排行/规模 ↔ 六图），全对才解锁读图热点（初始 visible:false）；错 2 次给“同一组数据六种看法”提示
  - 动效馆“事件→动作”匹配：matching 6 事件↔动作/反馈，完成后再逐题 show 控制台按钮；答对一题 +8 XP；控制台保留为自由模式
  - 动画馆 6 实验位挑战：每实验位前 1 道 2/3 选 1（如持续漂浮→float），答对 show 实验位与按钮可手验，错给提示 1；6 题全对给动画达人徽章
  - 速查表结业考：P10 四题接 3 次尝试 attemptFactors [1, 0.7, 0.4, 0]＋提示 1/2/3；全对给速查达人徽章并解锁去 P11 的 CTA；状态文本改“已答对 x/4”
  - 创作挑战结算（P11）：投票只记个人选择不作对错评分；徽章由 BadgeCriterion 结构化条件自动判定（按 gal_zone_done 与统一首次正确率，≥7 馆且 ≥70% 点亮策展人证书）＋四幕；加“直达薄弱馆”；彩带仅成功分支/主动点击
  - 全局 HUD＋提示＋静音：常驻 Lv/XP/连击/印章 n/9；每题提示 1/2/3 按 gal_attempt_*；右上角声音按钮 toggleVar gal_muted，合成器统一读取
- **多动画段落（motionPlan）**：
  - 开场钩子：P1 现 21 条串行 6.0s、标题 1.1s → 0-0.4s 主视觉 zoomIn 420ms＋标题 riseIn 400ms 并发；0.5s 推荐展区三选一卡；0.7s 开始 CTA；亮点说明合并 1 group 延迟 0.5s；循环留 1 个低频 2.4s
  - 页面转场：门厅→展区 zoom；展区内 fade；导览/挑战章节 chapter（按 TRANSITION_SPECS 语义时长）；删 flip720/cube760/blinds700/wipe760/push720/slideDown700（2083/2384/2671/3108/3433/3670）
  - 章节过场：四章入口加馆牌过场（章名＋1 句目标），按 chapter 语义时长 zoom 入（holdMs 600）、slideOut 退场；台词 typewriter 0.7s；可跳过
  - 入场错峰：按组入场——标题/导语 0-0.5s、核心互动 0.3-0.6s、次级 0.6-0.9s；同组 30-80ms；六图 chartReveal 900→500ms 且 30-60ms 错峰（P4 16.1s→≤1.4s）；说明在点热点/答对后 show(rise)
  - 强调与循环：答对卡 pop 300ms＋sparkles 0.8s＋飘字；答错 shake 300ms＋低音；当前任务卡 pulseLoop 1.4s；实验位 manual 时长缩短 20%（bounceIn 700/typewriter 1100/counterUp 900）；删常驻循环或留 1 个低频
  - 结算演出（P11，整课结算 4–8s）：九馆印章 9×120ms 依次点亮（未得灰章）→三星逐颗 300ms 间隔、单颗 220ms pop（按统一星级口径）→XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s＋等级 pop＋彩纸 40–60 片（成功分支）→推荐/重逛/直达薄弱馆 CTA；点击跳过
- **奖励 / 结算设计**：单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出，不由模板手算；上限 660，XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名：见习策展人→展区助理→讲解员→策展人→首席策展人→荣誉馆长）。连击：3/6/9 连对 ×1.5/×2/×3（由运行时 GameSession 统计 game.streak；仅乘 Score，不乘 XP）。星级：1★ 完成全部必答、2★ 首次正确率 ≥70%、3★ 首次正确率 ≥85% 且未用提示。徽章 8 枚：文本形状馆、图表馆、题型馆、媒体馆、布局馆、动效馆、动画馆、首席策展人（一次通关证书），采用 BadgeCriterion 结构化条件（九馆集章 n/9 作为关卡进度，不计徽章数）。结算四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s）；人气投票只记个人选择、不公开排名；Web Audio 合成音＋gal_muted 持久化，5 段 WAV 作音效库试听
- **预估工作量**：中：约 4–5 小时（11 页入场与转场重排＋九馆集章门闩＋统一结算）

#### 5.2.16 2026 年度业务复盘（`annual-review`，内容汇报，11 页，优先级 high）

- **文件**：`src/templates/annualReview.ts`
- **保留的教学内容要点**：核心数字与口径：全年营收 3.84 亿元（同比 +22.6%，目标 3.62 亿，达成 106%）；付费客户 2,860 家（+31.4%）；客户留存率 94.2%；NPS 71 分（+9）；合并报表口径、不含税、剔除内部交易不可改。；结构数据：企业版 1.62 亿 / 专业版 1.18 亿 / 增值服务 0.68 亿（17.7%，+48.6%）/ 生态合作 0.36 亿（9.4%，+35.2%），新业务合计 27.1%；区域口径与华东 1.42 亿（37.0%，+18.4%）、海外 0.26 亿（6.8%，+52.4%）。；季度与项目：Q1–Q4 营收 0.78/0.91/1.02/1.13 亿元、环比 +16.7%/+12.1%/+10.8%；Top5 项目合计 1.46 亿；项目平均交付周期 9 天（缩短 36%）、客户满意度 4.8、回款率 93%+。；2027 推演与目标：四档目标 4.42/4.68/4.92/5.18 亿（阈值 22/28/35）；三条主线（增长：新业务占比 30%、新签大客户 60 家；效率：续约率 95%+、交付周期再缩短 20%；组织：内部晋升 18%、核心团队保留率 96%）。；数据口径与问答：四项指标口径、区域归属（签约主体、海外含港澳台与东南亚、联合项目 50% 分摊）、新业务口径、口径四步流程（采集→清洗校验→口径复核→汇总发布）与四对指标—口径配对。；所有“示例数据”“增长情景为示例模型”的声明、风险清单按影响×概率季度滚动更新，以及演讲者备注中的提问与参考答案（3.84 亿、1.46 亿、缩短 36%）必须保留。
- **现有基础（优点）**：内容闭环完整：年度概览→收入与增长→业务结构→区域对比→重点项目→关键里程碑→增长模拟→优先级投票→口径问答→明年规划，符合经营复盘的真实叙事顺序。；数据自洽且可交叉验证：3.84 亿 = 四条业务线 1.62+1.18+0.68+0.36；106% = 3.84÷3.62；季度 0.78/0.91/1.02/1.13 加总一致；Top5 合计 1.46 亿；每页均有“示例数据”标注。；口径意识强：达成率公式、四项指标口径、区域归属口径、新业务口径、四步口径流程与四对“指标—口径”连线，为课堂追问与“口径答辩”打好底。；已有可交互的推演与共识工具：四档目标增长模拟（4.42/4.68/4.92/5.18 亿）、优先级投票 + 排序 + 目标填空 + 附议 +1 票，具备向玩法升级的骨架。；演讲者备注质量高：每页含目标、要点、互动提问与参考答案、操作提示、过渡语与板书补充，11 页合计约 38 分钟，可直接照稿授课。；视觉统一且离线可用：年度刊物排版（深松绿+象牙纸+芥末黄）、原创 SVG 插图（增长版图、奖杯仪表盘）、内嵌 2 段 WAV 提示音，11 页转场各异。
- **现有互动概括**：11 页共 3 道单选（ar-plan 营收快问快答 L3135、annual-vote 优先级“投票” L4150、annual-data 口径问答 L4702）、1 道三空填空（L4188）、1 个四方向排序（L4380）、1 个四对口径连线（L4664）、1 个四步口径步骤条（L4739）、2 个滑块（增速 L3582 / 新业务占比 L3605）、3 组翻转卡（项目底线、风险底牌、3 张 Q&A）、1 个标签页（L2334）、4 张图表、4 张表格与约 5 个热点/多张提示卡；主线是「点热点/提示卡看说明 + 最后三页答题」。另有双击播提示音、悬停提示、全屏、重置本页、快捷键 F/H/1/2、pageEnter 自动弹提示等演示型交互；变量（ar_growth、ar_newshare、ar_tier、ar_target_rev、ar_share_note、ar_vote_pick、ar_likes、ar_vote_order、ar_blank_ok、ar_match、ar_qa_quiz、ar_data_step）各自孤立，无跨页总分与奖励。
- **去 PPT 感问题与修法**：
  - 问题：前 7 页没有任何题型互动：第 2–7 页（年度概览～关键里程碑）只有热点看说明、翻转卡、标签页与“下一节”翻页，第一道选择题要到第 9 页 annual-vote（L4150），学习者在长达 6 页里只能“看”。（位置：annualReview.ts L471–2956（ar-kpi、ar-revenue、ar-structure、ar-region、ar-projects、ar-milestones 六页）；首个 quiz 在 L4150）→ 改造：每页插入 1 个 10 秒闭环任务（预测区间、找异常、金额排序、区域配对、时间轴拼图等），答对即加 XP/连击并触发粒子与飘字，让 2–7 页也有“操作—反馈”节拍。
  - 问题：入场太长：8/11 页的最后出场元素在 1.0–1.76 秒才出现（关键里程碑 1760ms、年度概览 1160ms、明年规划 1160ms、封面 1200ms），首屏远超 800ms 预算，像 PPT 自动动画在慢慢播。（位置：annualReview.ts 各页 animate 延迟：ar-cover 1200、ar-kpi 1160、ar-milestones 1760、ar-plan 1160（如 L689、L819、L2613 附近及各页页脚））→ 改造：首屏压到 ≤800ms、错峰改成 30–80ms，拆成“结论先到 → 细节后到”两拍；长延迟的细节改成点击/作答后再揭示。
  - 问题：转场是炫技而非语义：11 页把 fade/slideLeft/push/slideRight/zoom/slideUp/wipe/blinds/cube/circle 各用了一遍（520–620ms），没有章节概念，也没有离场动画，页与页只是“换幻灯片”。（位置：annualReview.ts 各页 page() 定义 L136、L471、L989、L1380、L1828、L2172、L2541、L2958、L3518、L4080、L4604）→ 改造：按 13 种转场语义重排：常规 fade、同章顺序 slide、推演/模拟 zoom、章节 chapter（按 TRANSITION_SPECS 语义时长）；补 pageLeave 退场且比入场快 60–75%。
  - 问题：翻页器式导航：每页底部固定“下一节：xxx”按钮 + 页码“03 / 11”，加上 F/H/1/2 快捷键与隐藏提示文本，整体像演示者模式。（位置：annualReview.ts 按钮标签 L842、L1244、L1710、L2048、L2494、L2911、L4499、L5072；隐藏提示 L347–357 与 pageEnter wait(1000) L440）→ 改造：改为 6 节点学习路径 HUD（progress + 动态文本）与“关卡完成→进入下一关”的情境推进；快捷键与提示收进顶栏，正文留给任务与反馈。
  - 问题：音效是“演示功能”而非反馈：封面 4 个按钮里 2 个是播放/停止提示音（L309/392/420），全篇大量 doubleClick 播提示音（L330、L409–410、L4510、L5016–5017），答对/答错却不发声，也没有全局静音偏好。（位置：annualReview.ts L302–445（封面按钮组）、L4510（附议）、L5016–5017（数据页））→ 改造：声效只绑定结果：答对 success、答错 alert、连击 sparkle、结算 gong；用全局静音变量与顶栏图标替代每页的播放/停止按钮。
  - 问题：“投票”被设成有标准答案：annual-vote 的 voteQuiz 把“增值服务与行业模板包”标为 correct: true，并用 ar_vote_pick == correct/wrong 分支给结论，与“现场投票、无对错”的课堂意图冲突，也在暗示只有一种答案正确。（位置：annualReview.ts L4150–4170（quiz 选项与 correct:true）、L4516–4535（按 ar_vote_pick 分支））→ 改造：改成无对错投票：四个方向按钮各用 addVar 计票 + progress/条形显示分布 + 动态文本展示当前共识；“经营会建议”改为专家意见卡，不与对错绑定。
  - 问题：变量逐页重置、没有累计：annual-growth 的 pageEnter 重置双滑块（L4023–4031），annual-vote 重置投票（L4540），annual-data 重置匹配与问答（L5084）；到最后一页只有一次礼花，没有跨页成绩、星级或徽章。（位置：annualReview.ts L4023–4031、L4540、L5084；ar-plan 的 confetti L3344）→ 改造：由运行时 GameSession / ProgressHUD 统一统计与展示（可读 game.xp、game.combo、game.streak、game.path 等 game.* 变量，只在重新开始时清零）；每页完成写入进度，ar-plan 做四幕结算（数字→星级→徽章墙→称号）。
  - 问题：反馈只有颜色与文字：quiz/fillBlank/sortable/matching 原生反馈只改颜色与状态文字（runtime/quizView.ts L117–158），模板没有 effect、飘字或弹性缩放；全篇 175 个动画片段里仅 3 个循环、0 个退场，入场后基本静止。（位置：annualReview.ts 各页 animate（约 L154–3450）；runtime/quizView.ts L117–158）→ 改造：统一反馈层：答对 effect(sparkles, loop:false) + 飘字 text pop + success 音；答错 shake/flash；连击 3/6/9 用不同粒子量与飘字；当前关卡节点常驻 pulseLoop，其余保持静止。
- **新增互动与玩法**：
  - 开场 60 秒钩子（ar-cover → ar-kpi）：封面只留 1 个 CTA，三拍自动演出（2026 typewriter 0.4s → 日轮 zoomIn + 轨道 float → 进度条预扫）；进入 ar-kpi 先出 quiz（question：2026 全年营收落在哪个区间？4 个区间选项，checkMode:'submit'，variableName:'ar_pred'）+ timer(duration:10)；点“揭晓成绩单”用 act.branch(when('ar_pred','eq','correct'), [act.show('ar-kpi-celebrate','pop')], [act.show('ar-kpi-hint','rise')]) 记录预测结果（XP 由 GameSession / gameRules 统一给出，不手写模板级 XP 变量），后重播 counterUp 与 barFill，形成先猜后揭。
  - 每页 10 秒闭环快问（ar-revenue / ar-structure / ar-region / ar-projects / ar-milestones）：各放 1 个 quiz（checkMode:'instant'，variableName 用 ar_q_rev / ar_q_struct / ar_q_region / ar_q_proj / ar_q_ms），配 timer(duration:10) 与“提示”按钮：click → addVar('ar_hint','1') → branch 依次 show hint-1/2/3（三级提示）；动态文本显示 GameSession 提供的连击与 XP（可读 game.combo / game.xp，不手写模板级连击/XP 变量）。
  - 数字靶心（ar-revenue）：季度图揭晓前放 slider（min:0.90、max:1.30、step:0.01、variableName:'ar_q4_guess'，label：猜 Q4 单季营收（亿元））+“校验”按钮；branch 判断 1.10–1.16 命中即 pop + 飘字，再触发 chartReveal 揭晓 1.13 亿。
  - 业务线拼图（ar-structure）：把四条业务线做成 sortable（企业版 1.62 亿 → 专业版 1.18 亿 → 增值服务 0.68 亿 → 生态合作 0.36 亿），correctOrder 按金额降序；排序正确（变量写 1）后 show(donut,'pop') 并重播 chartReveal（现有 donut L1453）。
  - 区域连线（ar-region）：增加 matching（华东→基本盘 37.0%、海外→第二增长极 +52.4%、华北/华南/西部→对应洞察，variableName:'ar_region_match'）；匹配正确后再点亮两个热点（pulseLoop），把看地图变成配地图。
  - 项目机制闯关（ar-projects）：在现有 flipCard（L2304）与 tabs（L2334）前加一道 quiz（重点项目平均交付周期缩短了多少？答案 36%）；或把三机制 tabs 改成 sortable（立项评审→双周复盘→验收回款），答对后 play 翻转卡 card-flip。
  - 里程碑时间轴拼图（ar-milestones）：把 Q1–Q4 四件事做成 sortable/matching，拼对后一次性 play('ms-line', drawLine) 并逐节点 pop，替换现在 0.24s 起自动播完的 drawLine。
  - 增长推演三步关（annual-growth）：把双 slider（L3582/L3605）+ 测算按钮（L3675）重排为 3 步任务（①设增速 ②设新业务占比 ③点“推演 2027”）；保留四档 branch（L3983–3998），追加 fillBlank 验算（增速 35% 对应目标营收 = ___ 亿元，答案 5.18）；addVar('ar_sim_runs','1') 计次，3 次解锁“推演师”徽章。
  - 投票去对错化（annual-vote）：取消 quiz 的 correct 标记，改为 4 个方向按钮（click → addVar('ar_vote_a'/'ar_vote_b'/'ar_vote_c'/'ar_vote_d')）+ progress 共识进度（阈值 60% 触发“达成共识”徽章）+ 动态文本展示分布；现有 fillBlank（L4188）、sortable（L4380）、附议 addVar('ar_likes','1')（L4510）保留为共识任务。
  - 口径答辩（annual-data）：把 matching（L4664）+ 3 张 Q&A flip 改为 30 秒 timer 驱动题组（4 对匹配 + 1 道 quiz，variableName:'ar_qa_quiz'），用 progress 显示 ar_data_step 四步（数据采集→清洗校验→口径复核→汇总发布）；全对后 effect(sparkles) 一次并解锁“口径洁癖”徽章。
  - 学习路径 HUD 与四幕结算（ar-plan）：顶部常驻 progress + 动态文本 {{ar_path}}（6 节点：概览→结构→区域/项目→里程碑→推演→口径）；ar-plan 的 confetti（L3344）改为 autoPlay:false，由“完成复盘”动作 show 触发；四幕：数字总览（1.8s）→ 星级揭晓 → 徽章墙逐个 pop（80ms 错峰）→ 称号 + confetti。
- **多动画段落（motionPlan）**：
  - 开场钩子（0–60s）：封面动画重排为 0/80/160/240/320ms 错峰（现最晚 1200ms）；2026 改 typewriter 或 counterUp 0.6s；日轮 zoomIn 520ms + 轨道 float 呼吸；CTA glow-breathe；进入 ar-kpi 先出预测题，再揭晓数字。
  - 页面转场语义：常规内容 fade；同章顺序 slideLeft；回看/分支 slideRight；增长推演 zoom；章节 chapter（新增章节卡；均按 TRANSITION_SPECS 语义时长）；删除正文里的 cube/blinds/circle 等娱乐转场。
  - 章节过场：四章（开卷/数字验真/增量拆解/2027 推演与口径）各 chapter 章节卡（holdMs 600；章号 + 章名 + 本关目标），章节内页不重复过场。
  - 入场错峰与首屏预算：全部入场改成 30–80ms 间隔（afterPrev/withPrev 或显式 delay）；首屏关键内容 ≤800ms 全部出现（现在 8/11 页超 1s，ar-milestones 1.76s）；次要细节放到作答或点击后的第二拍。
  - 退场与切换：新增 pageLeave 退场（fadeOut/riseOut，80–150ms，比入场快 60–75%），与下一章 chapter 过场衔接，避免“入场慢慢来、离场瞬间切”。
  - 强调与循环：当前关卡节点与热点用 pulseLoop（2–3s）常驻；数字/图表只在出场时 counterUp/barFill/chartReveal 一次；“已达成”印章用 pop 一次性；其余页面保持静止。
  - 答题反馈：答对 → effect(sparkles, count 18, loop:false, autoPlay:false) + 飘字 text（+50 XP / 连击 ×2）pop 320ms + success 音；答错 → shake 300ms + flash 200ms + alert 音；连击 3/6/9 粒子 count 递增 18/28/40。
  - 结算演出（ar-plan）：小节结算 2–3s / 整课结算 4–8s（统一四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms）：①数字总览（report 2200ms）→ ②星级逐颗弹出（300ms 间隔、单颗 220ms pop）→ ③徽章墙 80ms 错峰 pop → ④称号 + 彩纸 40–60 片一次；XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s。
- **奖励 / 结算设计**：个人成长线用 XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名）：见习复盘员 → 数据核验员 → 结构解码师 → 增长推演师 → 首席复盘官 → 年度顾问。单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出，不由模板手算。连击 3/6/9 题分别 ×1.5/×2/×3（仅乘 Score，不乘 XP），答错清零；由运行时 GameSession 统一统计（可读 game.* 变量），模板不手写模板级 XP/连击变量。星级：1★ 完成全部必答、2★ 首次正确率 ≥70%、3★ 首次正确率 ≥85% 且未用提示。徽章 8 枚：数字雷达、结构解码、区域地图、里程碑拼图、推演师、共识推动者、口径洁癖、收官演说家，采用 BadgeCriterion 结构化条件。结算在 ar-plan 四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s，徽章逐个 pop 80ms 错峰、彩纸 40–60 片），默认不公开排名，只显示个人最佳与现场投票分布。
- **预估工作量**：大：约 5–7 小时（11 页中 7 页需补题型互动，HUD/学习路径、转场语义、反馈层与四幕结算需整体改）

#### 5.2.17 Pulse 3.0 产品更新与运营数据大屏（`pulse-3-dashboard`，内容汇报，11 页，优先级 high）

- **文件**：`src/templates/pulseDashboard.ts`
- **保留的教学内容要点**：核心运营数据：累计用户 128 万、次月留存 68%、满意度 4.8/5；KPI 六项（DAU/MAU/付费率/ARPU/NPS 62/次月留存 68）与两张图（近 12 周 DAU、拉新渠道）的口径关系。；四项升级与收益：智能工作流（平均省 42% 步骤）、实时协作（120ms）、数据分析（18 套视图）、移动端（首屏 +35%）；3.0 关键数字（步骤 -40%、协作 120ms、看板搭建 -60%、首屏 +35%）。；增长与结构结论：4 月改版新增 +32.4%、投放效率拐点 18 万、自然流量 54%、D30 留存 +11pt；Android 41%、移动端 75%、华东 38.4 万占 30%、海外 7.4 万 +52%、智能工作流日均 48 分钟 +22%。；发布与稳定性：四阶段灰度（10% 内部→50% 定向→100% 全量→全量稳定 14 天）；阈值 崩溃率 <0.1%、P95 <150ms、错误率 <0.05%、可用性 99.98%、P95 128ms、累计升级 128 万。；模拟与路线：阈值 留存 ≥75 且渠道 ≥35 → 高增长、留存 ≥75 → 稳健、留存 ≥68 → 稳健、其余 → 蓄力增长；Q1 北极星（MAU 160 万、API 100 家、NPS 68）；路线图 OKR（月新增 70 万、付费率 10.5%、NPS 68、API 100 家）与迁移 5 步顺序。；全部“示例数据 / 虚构”声明与第 10 页数据口径表（口径与各页一致）。
- **现有基础（优点）**：数据链条完整自洽：What's New→KPI→增长→结构→发布→口碑→模拟→路线→问答→行动，KPI 与后续图表口径一致（留存 68%、NPS 62、DAU/MAU 等）。；11 张图表覆盖折线、横向条形、面积、散点、环形、柱状、雷达，配合 chartReveal、counterUp、barFill，是“数据大屏”视觉叙事的强项。；有真实可操作环节：4 阶段灰度步骤条驱动动态文本、双滑块三档预测、API 就绪度分支、迁移 5 步排序、90 秒限时问答，说明模板已有可游戏化的交互骨架。；信息架构清楚：统一页眉（编号 + kicker + 标题）与页脚导航，讲稿备注完整、合计约 31 分钟，适合发布会与经营例会。；深空指挥中心视觉统一（深蓝渐变、网格、扫描线、等宽数字、霓虹青绿），内嵌原创深空指挥中心与增长飞轮 SVG 及 2 段 WAV 提示音，导出离线可用。；数据口径意识完备：多处“示例数据/虚构”声明，第 10 页专门放口径表、迁移代码与 Q&A 翻转卡，方便现场答疑。
- **现有互动概括**：11 页中：1 道单选（pd-growth-sim 的 Q1 功能投票 L3429）、1 道填空（留存 68%、NPS 62 L3355）、1 个反馈—改进配对（L3391）、1 个 5 步迁移排序（pd-qa L4426）、2 个滑块（次月留存 50–85 L3050、渠道占比 10–60 L3073）、1 个可点击 4 阶段灰度步骤条（写 pd_rollout_stage L2357）、7 张翻转卡（What's New 2 张、用户之声 2 张、Q&A 3 张）、1 个三标签页、11 张图表、3 张表格、2 段代码块、5 个热点、90 秒倒计时（L4299），以及每页 pageEnter 提示、快捷键 F/H/N/1/2、双击播提示音、全屏与重置。玩法为“看数据大屏 + 点热点/翻转卡 + 第 8 页做一次模拟 + 第 10 页做排序”，各页之间无任务链。
- **去 PPT 感问题与修法**：
  - 问题：第 2–6 页是纯图表阅读：What's New（4 升级卡 + 2 翻转卡）、KPI（6 指标 + 2 图）、增长（3 图 + 表）、结构（4 图）、发布（步骤条 + 3 卡）都没有任何题目，首个答题在 8 页增长模拟（L3355 fillBlank、L3429 quiz）。（位置：pulseDashboard.ts L1018–2709（pd-whats-new、pd-kpi、pd-growth、pd-structure、pd-release）；首个答题 L3355/L3429）→ 改造：每页加 1 个 10 秒读图任务（如“找出唯一未达标指标”“判断投放拐点”“设备占比最高项”），答对给 XP/连击并点亮舱位状态灯。
  - 问题：每页套用同一母版（addHeader 页眉 + addFooterNav 页脚 + pageEnter 500–700ms 后弹操作提示），11 页像统一母版的幻灯片；提示写着“按 N 键查看指标口径 · 点击空白收起”。（位置：pulseDashboard.ts addHeader L187、addFooterNav L312；pageEnter 提示 L1245、L1651、L2975、L3484、L3953、L4633、L5008）→ 改造：抽出一层常驻 HUD（进度/分数/音效/全屏），正文只留 1 个当前目标 + 1 个反馈区；去掉每页重复的操作提示条。
  - 问题：转场几乎把 13 种都用了：11 页用了 10 种（circle 640/620、slideLeft 520、slideUp 540、slideRight 540、cube 680、flip 600、blinds 660、push 560、zoom 620），没有章节区分，都是 520–680ms，也没有退出动画。（位置：pulseDashboard.ts 各页 page() 定义 L448、L1018、L1319、L1696、L2023、L2341、L2711、L3040、L3531、L4190、L4687）→ 改造：按 5 舱做 chapter 过场 + 同舱 slide + 常规 fade + 模拟 zoom（均按 TRANSITION_SPECS 语义时长）；补 pageLeave 快速退场（比入场快 60–75%）。
  - 问题：工具栏按钮常驻每页：每页都有“提示音 / 停止音效 / 全屏 / 重置本页 / 返回大屏”等按钮，双击播提示音与 hover 提示无处不在，像在演示编辑器功能而不是游戏。（位置：pulseDashboard.ts pd-qa 按钮组 L4495–4587、pd-summary L4946–4969、pd-voice L2986–2996、pd-release L2654–2663；双击提示音 L872–873、L1202–1203）→ 改造：收进顶栏图标；音效只绑定结果（答对 success、答错 alert、连击 sparkle），提供全局静音偏好；重置与全屏只留在 HUD。
  - 问题：互动是孤岛：全篇成体系的操作只有 pd-growth-sim（滑块 + branch + 填空 + 配对 + 投票）、pd-roadmap 的 API 检查与 pd-qa 的排序；其余页面靠 flip/tabs/hotspot，没有任务链、关卡与计分。（位置：pulseDashboard.ts L3039–3529（growth-sim）、L3820–3823（API 检查）、L4190–4685（qa）；其余页无明显任务节点）→ 改造：按 5 舱给每舱 1 个主任务 + 1 个 checkpoint，形成“舱门→巡检→判定→通关”的 6 节点学习路径 + 全局 XP。
  - 问题：滑块要“点按钮才算”：pd-growth-sim 先拖两个滑块再点“评估增长档位”（L3129、L3260），中间没有即时反馈，档位徽章是静态 show/hide 切换（L3168–3298），没有数值滚动或粒子。（位置：pulseDashboard.ts L3040–3299（slider L3050/L3073、评估按钮 L3129、branch L3258–3300、徽章 L3168–3198））→ 改造：保留按钮触发，但加“评估中”一拍（wait 200ms）→ 档位徽章 pop + 目标数字 counterUp + 达标粒子；滑块旁加实时刻度/阈值提示，让玩家有调参手感。
  - 问题：总结页没有结算仪式：pd-summary 只有 3 张行动卡、3 个目标 counterUp 与常驻 sparkles 循环（L5035），没有星级、徽章、成绩，也不汇总本场互动结果（如模拟是否达标）。（位置：pulseDashboard.ts L4687–5307（goalStats L4824–4870、sparkles L5035））→ 改造：改成四幕结算：核心数字总览 → 星级 → 8 枚徽章墙 → 行动承诺与“重新出航”；sparkles 改为一次性颁奖粒子。
  - 问题：Q&A 页是工具箱：pd-qa 一页塞进口径表、迁移代码、3 张翻转 Q&A、90 秒计时器、5 步排序、讨论卡与 5 个按钮，但没有“答题→判定→奖励”的闭环；90s 计时器（L4299）可手动启动，不绑定任何结果。（位置：pulseDashboard.ts L4190–4685（timer L4299、sortable L4426、flips L4363/4390/4459、code L4257））→ 改造：把这一页做成“限时口径挑战”：点“开始 90 秒挑战”→ 依次 3 题（翻转卡定题、排序、简答）→ 通过后给徽章与粒子；超时或答错给再挑战入口。
- **新增互动与玩法**：
  - 开场 60 秒：“启动发布”三拍——封面 CTA 点击 → 3 个开场数字 counterUp（改为 600/900ms）→ 弹出 quiz『Pulse 3.0 四项升级中，哪一项最直接提升次月留存？』（checkMode:'submit'，variableName:'pd_hook_guess'，4 个能力选项）；答后 branch 揭晓讲解，并亮起 5 舱航线图（可点击 stepper 跳转）。
  - 版本解码任务（pd-whats-new）：把 4 张升级卡改为先做 matching『旧版痛点 ↔ 3.0 能力』或二选一快问（variableName:'pd_whats_match'），答对后再 show 两张对比翻转卡（L1123/L1150）；每对 +15 XP。
  - KPI 找异常（pd-kpi）：10 秒 timer + quiz『六项指标里哪一项尚未达到 Q1 目标？』（选项 DAU/MAU/付费率/ARPU/NPS/API 接入，variableName:'pd_kpi_odd'）；答对后点亮目标指标卡（pulseLoop）并展开口径说明（沿用 N 键逻辑）。
  - 拐点判断（pd-growth / pd-structure）：给 3 个候选假设（改版/投放/渠道）让观众选『4 月新增跳升的主因』（quiz，variableName:'pd_growth_cause'），选完才展开两个 hotspot 证据（L1931/L1946）；结构页加 matching『视角↔结论』（设备/地域/模块时长/满意度）。
  - 灰度指挥官（pd-release）：现有可点击 stepper（L2357）每切一档，触发 1 道“观测阈值”判断（崩溃率 <0.1%、P95 <150ms、错误率 <0.05%，用 quiz 或分支按钮）；答对才把 progress 推进一档并 pop 解锁下一阶段；4 档全通触发一次 sparkles +『发布指挥官』徽章。
  - 反馈分诊（pd-voice）：把 2 张用户原声翻转卡 + 3 tabs 改为『把 4 条反馈按紧急度排序』sortable（variableName:'pd_voice_order'）或复用 matching（L3391），正确后展开改进闭环进度条。
  - 调参挑战（pd-growth-sim）：给定 Q1 目标（MAU 160 万、NPS 68），玩家调两个滑块去“达标”；点“评估”后由现有 branch（L3258–3300）输出档位，再加 fillBlank 校验（68 / 62）与 matching；达标触发 confetti 小彩带 + 解锁『增长操盘手』，不达标显示差距提示可重调。
  - Q1 OKR 对齐（pd-roadmap）：把 4 个 OKR（月新增 70 万、付费率 10.5%、NPS 68、API 100 家）与当前值做 matching 或 fillBlank；API 就绪度分支（L3820）保留，但改成先“切换状态→检查→通过”的一次小实验，成功 show 绿色条 + XP。
  - 口径挑战（pd-qa）：90 秒 timer 启动 → 3 关卡（迁移 5 步排序 L4426、翻转卡问答、口径表填空或 quiz）→ 通过 show 徽章 + 粒子；超时/失败提示重试（≤3 次，按 attemptFactors [1, 0.7, 0.4] 给分）。
  - 行动号召结算（pd-summary）：把 3 个目标数字 counterUp 接到四幕结算（数字→星级→8 枚徽章→行动承诺），sparkles 只播一次；提供“重新出航”按钮 reset 全部变量。
- **多动画段落（motionPlan）**：
  - 开场钩子：封面 0–200ms 入场（已达标），保留扫描线 spinLoop（16s）与三数字 counterUp；新增 3-2-1 倒计时 typewriter 或 command 提示音后再亮主标题；CTA glow-breathe。
  - 页面转场语义：同舱 slide，跨舱 chapter + 舱门卡，模拟/推演 zoom，常规 fade（按 TRANSITION_SPECS 语义时长）；删除正文里的 cube/flip/blinds。
  - 章节过场：5 个舱各 chapter 过场卡（holdMs 600），显示舱号、舱名、本舱目标和当前 XP。
  - 入场错峰：保持现有 ≤200ms 延迟优势，统一收敛到 30–80ms；首屏 ≤800ms；内部卡片按 60ms 逐张上浮。
  - 强调与循环：当前档位/当前舱用 pulseLoop；扫描线与 sparkles 只留在封面与结算；其余页保持静止，仅对变更数值做一次 pop/counterUp。
  - 答题反馈：答对 effect(sparkles 18–30, loop:false) + 飘字 pop + success；答错 shake + flash + alert；滑块评估加一帧“计算中”（wait 200ms）+ 数字滚动。
  - 退场：为页面加 pageLeave fadeOut 120–180ms（比入场快 60–75%），与舱门过场衔接，避免翻页瞬间切。
  - 结算演出（pd-summary）：四幕——目标数字 counterUp（report 2200ms）→ 星级逐颗 pop（300ms 间隔、单颗 220ms pop）→ 8 枚徽章 80ms 错峰 → Q1 承诺 + 彩纸 40–60 片一次；XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s。
- **奖励 / 结算设计**：XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名）：见习值班员 → 数据解读员 → 增长操盘手 → 发布指挥官 → 首席体验官 → 首席指挥官。单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出，不由模板手算。连击 3/6/9 题 ×1.5/×2/×3（仅乘 Score，不乘 XP），答错清零；由运行时 GameSession 统一统计（可读 game.* 变量），模板不手写模板级 XP/连击变量。星级：1★ 完成全部必答、2★ 首次正确率 ≥70%、3★ 首次正确率 ≥85% 且未用提示。徽章 8 枚：版本解码、KPI 探针、拐点猎人、结构透视、灰度指挥官、用户之友、调参大师、口径统一，采用 BadgeCriterion 结构化条件。结算在 pd-summary 四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s，彩纸 40–60 片）；默认不公开排名，只展示个人最佳与现场模拟结果。
- **预估工作量**：大：约 4–6 小时（11 页 11 张图表要补任务层，另需 HUD、5 舱章节、反馈层与结算）

#### 5.2.18 2026 新茶饮消费趋势调研（`tea-consumer-insight`，内容汇报，11 页，优先级 medium）

- **文件**：`src/templates/teaConsumerInsight.ts`
- **保留的教学内容要点**：方法与样本：2,400 份线上问卷、12 座城市、4 周、分层配额（白领 34% / 学生党 26% / 宝妈 22% / 健康控 18%）、逻辑校验与交叉分析、线上样本局限声明。；市场与价格：2026E 市场规模 5,250 亿元、同比 7.4%（2019–2026 逐年数据）；价格带 10–15 元（校园/社区）、18–25 元（写字楼）、20–28 元（商圈）与三类打法（高端/平价/健康）。；人群与场景：四类人群画像与复购意愿口径；购买动机 Top6、健康低糖 35%（25–35 岁女性 52%）；写字楼周频次 2.8、校园 2.1；样本投票 口味好喝 72% / 提神 48% / 社交 41% / 健康 35% / 性价比 30%。；竞争与趋势：匿名化品牌对比（高端 A/平价 C/轻乳茶 B）、雷达图与机会清单；四大趋势（健康化、联名社交、下沉市场、即时零售）与三条建议、结语“好喝是入场券，健康与场景是复购的理由”。；口径问答：调研方法↔作用四对配对、常被问到的样本代表性问题、45 秒限时问答、讨论题与课后分析作业（访谈/矩阵图）。；全部“示例调研 · 教学示意/示例数据”声明与价格、周频次口径注释必须保留。
- **现有基础（优点）**：调研方法透明：2,400 份线上样本、12 座城市、4 周、分层配额、逻辑校验、交叉分析与“线上样本偏年轻高线”的局限声明，可教“怎样读一份调研”。；数据与结论层层递进：市场规模→价格带→人群→动机场景→竞争→机会→趋势→问答，形成“提问—数据—洞察—策略”闭环。；人群画像切换是模板内最好的即时反馈设计（4 按钮 → 动态文本/复购进度/分支贴纸），值得保留并放大成关卡。；视觉波普信息图风格鲜明（明黄/墨绿/珊瑚/奶白、贴纸、几何奶茶杯、原创 SVG），识别度高、离线可用。；每个数字都有“示例调研/教学示意”标注与口径注释，并单独设置“调研方法与口径问答”页（含讨论题与课后作业），教学延伸完整。；互动节点种类多（连线×2、滑块×2、步骤条、排序、填空、投票、8 张翻转卡、标签页×2、计时器），具备改成闯关玩法的骨架。
- **现有互动概括**：互动节点最全：2 个 matching（人群↔需求 L3294、调研方法↔作用 L5404）、1 个 fillBlank（场景价格带两空 L4362）、1 个 sortable（四类人群占比 L4776）、1 个 quiz 投票（L5034）、2 个滑块（健康关注度 L4814 / 价格敏感度 L4837）、1 个可点击步骤条（4 步策略 L5001）、8 张翻转卡、2 个标签页、9 张图表、3 张表格、8 个热点、45 秒计时器（L5442）、彩带 effect（L4090）与盖章动画（L4643–4650）。最佳玩法是人群画像 4 按钮切换（写 persona → 显隐卡片 → 复购进度 → 延迟 200ms → 分支弹反馈贴纸，L2870）与品牌页滑块出策略（L5159–5172）；但全篇无总分，qa 通关仅检查 tea_qa_match==1（L5859）。
- **去 PPT 感问题与修法**：
  - 问题：4 页纯阅读：tea-method、tea-market、tea-price、tea-scene 的 interact 全部是 pageEnter/keyDown/backgroundClick，没有一个任务节点，学习者只能看图表和点击隐藏提示。（位置：teaConsumerInsight.ts L1175–1605、L1607–1929、L1931–2354、L2919–3150（interact 见 L1579–1582、L1903–1906、L2234–2237、L3124–3127））→ 改造：每页加 1 个 10 秒读图任务（样本数填空、2026E 规模选择、价格带落点匹配、场景频率排序）配三级提示；答对即 XP/连击 + 粒子。
  - 问题：入场太慢：9/11 页最晚出场元素在 0.98–1.18 秒（market 1180、sceneprice 1120、persona 1120、cover 1100、price 1060、method 1050、rival 1050、scene 1000、qa 980）；counterUp 与 chartReveal 多在 600–1050ms 才启动。（位置：teaConsumerInsight.ts 各页 animate 延迟：L1340、L1377、L1747、L1787、L1826、L1998、L2036、L2997、L3256、L3291、L4630 等）→ 改造：首屏 ≤800ms、错峰 30–80ms；把数字滚动与图表揭示提到 200–400ms，细节延后到第二拍或点击后。
  - 问题：转场 11 页 11 种（fade/slideLeft/slideUp/wipe/circle/slideRight/zoom/cube/blinds/push/flip，520–640ms），没有章节概念，也没有退出动画。（位置：teaConsumerInsight.ts 各页 page() 定义 L640、L1175、L1607、L1931、L2633、L2919、L4139、L3152、L4700、L3679、L5254）→ 改造：按 5 章重排：同章 slide、跨章 chapter 章节卡、数据页 zoom、常规 fade（按 TRANSITION_SPECS 语义时长）；补 pageLeave 快速退场。
  - 问题：音效只是按钮/双击演示：cover L903–908、brand L5193–5198、qa L5840–5844；tea_muted 只在 qa 页使用（L5847–5850）；答对/答错没有音效与粒子。（位置：teaConsumerInsight.ts L5840–5850（qa 按钮组）、L5193–5198（brand 生成按钮）、L903–908（封面 CTA））→ 改造：声效统一绑定结果（答对 success、答错 alert、盖章 sparkle、结算 gong），并提供全局静音偏好与顶栏图标。
  - 问题：互动孤立、没有总分：persona 切换（L2662–2891）、brand 策略（L5159–5172）、sceneprice 填空、qa 通关各自写变量；整课唯一“通关”是 qa 页检查 tea_qa_match==1（L5855–5859），没有跨页成绩、星级或徽章。（位置：teaConsumerInsight.ts L5855–5859（通关校验）、L2662–2891（persona）、L5159–5172（brand 策略））→ 改造：由运行时 GameSession / ProgressHUD 统一统计与展示（可读 game.xp / game.combo / game.path / game.badges）；qa 通关改为多变量汇总（matching + 填空 + 问答），并在 trends 页做四幕结算。
  - 问题：投票被设成正确答案：brand 页 quiz（L5034）把“口味好喝”标 correct: true，但 explanation 说“投票没有标准答案”；同时又有“样本投票·口味好喝 72%”（L5122），逻辑冲突。（位置：teaConsumerInsight.ts L5034–5050（quiz 选项与 explanation）、L5122（样本投票文案））→ 改造：改成真投票：4 个选项按钮各自 addVar 计票 + progress 显示分布 + 动态文本展示样本数据（72/48/41/35/30），不对任何选项判对错。
  - 问题：提示与快捷键说明当正文：每页 footer/提示写“按 F 全屏 / 按 1 … / 按 H …”（L873、L1555、L4039、L4182、L4743、L5307），隐藏提示 visible:false 遍布，页面像带操作手册的演示文件。（位置：teaConsumerInsight.ts L873、L1555、L4039、L4182、L4743、L5307）→ 改造：提示收进常驻 HUD；正文位置留给任务、提示层级与反馈，不再把快捷键当主文案。
  - 问题：动画几乎全是一次性入场：87 个片段里只有 2 个循环（封面 pulseLoop；sceneprice 手动 pulse 印章），0 个退出；入场后整页静止，缺少持续的生命感。（位置：teaConsumerInsight.ts 各页 animate（如 L1062、L1340、L1377、L4630）；effect L4090）→ 改造：当前人群卡/当前场景/热点用 pulseLoop 常驻；答对触发粒子与贴纸 pop；页面切换补 120–180ms 退场。
  - 问题：关键结论靠点击热点读文字：rival 机会弹层（L3628）、sceneprice 3 个场景 hotspot（L4258–4272）、scene 健康低糖 hotspot（L3007）都只是看说明，缺少用线索解题的环节。（位置：teaConsumerInsight.ts L3628–3629、L4258–4272、L3007–3008）→ 改造：把热点变成“线索收集”：点开即记录变量，集齐 3 条线索后触发 matching/quiz 机会题，答对后展开机会清单并给“机会猎手”贴纸。
- **新增互动与玩法**：
  - 开场钩子（tea-cover）：把“拆解奶茶杯”热点升级为 3 步“配料找茬”——点击杯盖/吸管/珍珠 3 个热点收集线索（每个 click → addVar('tea_clue','1')）；集齐 3 条（branch when('tea_clue','gte','3')）才 pop 显示“翻开报告”CTA，并播放 3 个线索合成音效。
  - 样本可信度三连（tea-method）：用 3 道快问（quiz ×2 + fillBlank：2,400 份 / 12 城 / 4 周，variableName:'tea_method_ok'）+ 口径 matching；每对 +15 XP；全对后给“样本守门员”贴纸。
  - 市场读图题（tea-market）：10 秒 timer + quiz“2026E 市场规模与同比增速是？”（5,250 亿 / 7.4%，4 个选项）或 fillBlank；答对后 chartReveal 重播并弹出“规模洞察”卡。
  - 价格带落点（tea-price）：在 2 张 flip 前加 1 道 matching（高端 24–32 元 / 平价 8–14 元 / 健康 12–18 元 ↔ 代表产品）或 slider 猜价格带；答对才 show 翻转卡，让翻转成为奖励。
  - 人群猜猜看（tea-persona）：先给 1 条用户原话（如“续命水”），让观众用 quiz 猜是哪类人群，再点按钮切卡揭晓（现有 4 按钮切换 L2870 保留）；连续猜中 3 次触发连击飘字。
  - 场景×价格带连线（tea-scene → tea-sceneprice）：把现有 2 空 fillBlank（L4362）前移为 10 秒填空，答对（tea_sp_blank == '1'）后才允许“盖章强调”（现有盖章 L4643 改为 branch 解锁），盖章时 pop + sparkle。
  - 机会位竞猜（tea-rival）：把“展开我们的机会”弹层（L3628）前加 1 道 quiz/排序——“3 个可落地切入位按人群匹配度排序”；答对后才展开 opportunity 清单并给“机会猎手”贴纸。
  - 策略调参挑战（tea-brand）：保留双滑块（L4814/L4837）+ 阈值 branch（L5159–5172），改为“给定人群出策略”：先选人群卡，再调两滑块，点“生成人群策略”；branch 判定“匹配/不匹配”给星级；现有 stepper（L5001）与 sortable（L4776）作为步骤与排序任务，投票 quiz（L5034）改真投票。
  - 答辩四连（tea-qa）：matching（L5404）+ quiz + fillBlank + flip 组成 4 题，配 45 秒 timer（L5442）与进度条；通关校验（L5855–5859）从单一 tea_qa_match==1 改为多变量汇总（≥3 项通过）；通关后 effect confetti 一次 + “口径答辩官”贴纸。
  - 学习路径 HUD 与四幕结算（tea-trends）：顶部常驻 6 节点 progress 与动态文本 {{tea_path}}；“趋势与建议”页彩带（L4090）改为 autoPlay:false，由“结案”动作 show 触发；四幕：趋势数字 → 星级 → 贴纸徽章墙 80ms 错峰 → 结语 + 彩带。
- **多动画段落（motionPlan）**：
  - 开场钩子：奶茶杯 bounce-entrance 提前到 200ms 内完成，珍珠逐个 pop（30–80ms 错峰），标题 typewriter，“翻开报告”CTA glow-breathe，热点 pulseLoop；3 个线索全部收集后再亮 CTA。
  - 页面转场语义：同章 slide、跨章 chapter 章节卡（配贴纸/印章）、数据页 zoom、常规 fade（按 TRANSITION_SPECS 语义时长）；删掉 cube/flip/blinds 等娱乐转场。
  - 章节过场：5 章（接案/看盘/读人/竞对/结案）各 chapter 过场卡（holdMs 600），显示章号、目标与已获贴纸。
  - 入场错峰与首屏：全部压到 ≤800ms，stagger 30–80ms（现在 9/11 页超 1s，最大 1180ms）；counterUp/chartReveal 提到 200–400ms。
  - 强调与循环：封面珍珠/热点 pulseLoop；当前人群卡“选中态”pulse；图表只播一次 chartReveal；盖章动作 pulse + pop。
  - 反馈：答对 sparkles + 贴纸 pop（旋转 -3°）+ 飘字；答错 shake/flash；不同人群用不同颜色贴纸。
  - 退场：新增 pageLeave fadeOut/zoomOut 120–180ms，比入场快 60–75%。
  - 结算（tea-trends）：把彩带 effect 改为四幕结算——趋势数字 → 星级（300ms 间隔、单颗 220ms pop）→ 贴纸徽章墙 80ms 错峰 → 结语 + 彩纸 40–60 片一次；XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s。
- **奖励 / 结算设计**：观察员等级 XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名）：见习观察员 → 问卷员 → 读图员 → 人群分析师 → 首席趋势官 → 荣誉观察员。单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出，不由模板手算。连击 3/6/9 题 ×1.5/×2/×3（仅乘 Score，不乘 XP），答错清零；由运行时 GameSession 统一统计（可读 game.* 变量），模板不手写模板级 XP/连击变量。星级：1★ 完成全部必答、2★ 首次正确率 ≥70%、3★ 首次正确率 ≥85% 且未用提示。徽章 8 枚（贴纸外观）：样本守门员、价格带雷达、读心术、场景雷达、品牌解码、策略调参师、口径答辩官、趋势预言家，采用 BadgeCriterion 结构化条件。结算在 tea-trends 四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s，贴纸逐张贴上 80ms 错峰、彩纸 40–60 片）；默认不公开排名，投票只显示样本分布。
- **预估工作量**：中：约 3–4 小时（4 页纯阅读需补任务，另需章节过场、HUD 与四幕结算）

#### 5.2.19 星火计划：A 轮融资路演（`seed-pitch`，内容汇报，11 页，优先级 medium）

- **文件**：`src/templates/seedPitch.ts`
- **保留的教学内容要点**：融资条款：3000 万人民币、出让 12%、投前 2.2 亿、投后 2.5 亿、资金可支撑 24 个月；资金用途 45% 研发（1350 万）/30% 市场/15% 生态/10% 运营；本轮后股权 创始团队 58%、期权池 12%、既有投资人 18%、A 轮新投资 12%。；商业模式：收入结构（平台订阅 / 智能体运行量 / 生态与模板分成 / 实施培训 ≤4% 收入）、综合毛利率 80%（目标 ≥78%）、CAC 12 万、三年 LTV 48 万、LTV/CAC 4.0、回本 14 个月。；增长数据：2026E ARR 1.05 亿（目标 1.1 亿）、付费客户 410 家（目标 400）、NRR 132%（目标 130%）、客单价 25.6 万、连接器 220 个；2027 增速 20–60% 三档结论（≥45 冲刺达成 / ≥35 达成里程碑 / <35 未达）与 1.4 亿里程碑。；市场与竞争：TAM/SAM/SOM 与 2026–2028 复合增速 28%（智能体编排治理 41%、2028 占 35% 以上）；六维雷达与三护城河；同台试点满意度 91、续费意向 93、部署周期 -60%、成本 -35%。；客户案例与团队：云栖银行 6 周（审核 4.2 小时→18 分钟）、拓界制造 8 周、星河零售 4 周；团队 46 人（研发 26 / 产品设计 8 / 交付客户成功 8 / 市场职能 4，研发占 56.5%）、到岗率 92%、2026 扩编至 68 人；五节点里程碑（2024 Q3→2027 目标）。；全篇“星火智能为虚构项目、数据/案例/人物均为示例”的声明与投决会问题清单（单位经济、NRR、大客户集中度、研发产出）必须保留。
- **现有基础（优点）**：路演结构标准完整：机会→方案→产品→商业模式→市场与竞争→增长数据→案例→团队→里程碑→融资→总结，约 22 分钟节奏紧凑。；数据严谨自洽：投后 2.5 亿 = 投前 2.2 亿 + 3000 万；股权 58/12/18/12 合计 100%；资金用途 45/30/15/10 合计 100%；ARR 1.05 亿 / 付费 410 家 / NRR 132% / 客单价 25.6 万互相对应；LTV/CAC 4.0 与回本 14 个月一致。；核心概念可操作检验：单位经济填空、估值问答、里程碑排序、ARR 情景滑块、收入来源配对，能“边讲边算”。；案例与护城河有具体量化：云栖银行 6 周、审核时长 4.2 小时→18 分钟；同台试点满意度 91、续费意向 93、部署周期 -60%、成本 -35%，且全篇贯穿“虚构示例”声明。；视觉统一（深空墨蓝 + 珊瑚橙 + 暖金，星火升空 / 工作台 / 自动化管线 3 张原创 SVG）与 4 段内嵌提示音，导出离线可用。；演讲者备注完整（每页 goal / points / question / answer / operation / transition），适合作为路演训练稿。
- **现有互动概括**：11 页：4 道 quiz（product L1987、cases L3541、funding L4381、close L4898）、2 道填空（business 单位经济三空 L2319、funding 研发占比两空 L4502）、1 个 matching（收入来源↔客户场景 L2356）、2 个 sortable（funding 里程碑 4 项 L4419、close 最该验证的 4 件事 L4860）、1 个 slider（2027 增速 20–60% L3144 → 两档 branch L3197/L3208）、2 个步骤条（product 4 步 L1954、team 5 节点 L4109）、90 秒计时器（cases L3579）、4 张翻转卡、2 个标签页、7 张图表、3 张表格、3 个部署方式按钮 + 动态文本（L1631–1664）、关注 toggle / 点亮星火 +1 / 打开数据室（L4950/L5033/L5055）等。另有大量 hover/双击/快捷键交互，玩法是“每页 1 个可点可翻的看点 + 关键页做 1 道题或调 1 次参数”。
- **去 PPT 感问题与修法**：
  - 问题：10/11 页入场拖到 1.3–1.75 秒：seed-opportunity 1700ms、seed-business 1750ms、seed-funding 1750ms、seed-team 1650ms、seed-growth 1500ms、seed-product 1350ms、seed-cases 1350ms、seed-solution 1320ms、seed-competition 1300ms、seed-close 1280ms，首屏远超 800ms 预算，像 PPT 动画慢慢播。（位置：seedPitch.ts 各页 animate 延迟（如 property L1220 附近 barFill 1700、L2450 附近 barFill 1750、L3960 附近 barFill 1650、L3160 附近 zoomIn 1500））→ 改造：首屏 ≤800ms、细节 30–80ms 错峰并放到第二拍；把“关键数字/图表”提前，长延迟的说明卡改为点击后出现。
  - 问题：零循环动画、页内后半程静止：180 个动画片段里 loop 预设 0 个（只有封面 sparkles 循环 L676 与收尾 confetti L4708 两个 effect），入场后页面无呼吸、无当前项强调。（位置：seedPitch.ts 各页 animate（L676、L4708 之外的入场片段）；统计：loops=0、exits=0）→ 改造：当前章节/关键数字用 pulseLoop 或 glow-breathe；数据拐点用 pulse 一次；退出补 120–180ms 退场；避免全页静止。
  - 问题：转场无语义：11 页用了 9 种转场（fade / slideUp×2 / slideLeft×2 / zoom×2 / cube / blinds / circle / flip，520–600ms），没有章节，也没有 exit。（位置：seedPitch.ts 各页 page() 定义 L668、L1082、L1538、L1924、L2242、L2542、L2904、L3511、L3826、L4295、L4700）→ 改造：按 5 章重排：章节 chapter、同章 slide、数据 zoom、常规 fade（按 TRANSITION_SPECS 语义时长）；补退场（比入场快 60–75%）。
  - 问题：大量不可见/双击/悬停交互：每个热点、翻卡与按钮都绑 doubleClick 播提示音 + hover 提示（如 L865–868、L924–927、L1396、L1456、L3719、L4950–4951），对投影/触屏不友好；h 键提示文本写满演示操作说明。（位置：seedPitch.ts L865–868、L924–927、L1396、L1456、L3719、L4950–4951；键提示如 L1486–1490）→ 改造：单击即反馈；音效只绑定答对/答错/连击/结算；去掉双击播提示音；顶栏放全局音效与全屏。
  - 问题：页数多、任务少：11 页里只有 product、business、growth、cases、funding、close 有答题或调参；opportunity、solution、competition、team 四页只有 flip/tabs/hotspot，没有可判定的任务。（位置：seedPitch.ts L1082–1536、L1538–1922、L2542–2902、L3826–4293）→ 改造：每章 1 个 checkpoint（痛点排序、部署选型、竞争位判断、里程碑排序），形成 5 关学习路径。
  - 问题：“现场投票”被预先设成正确答案：close 的 quiz（L4898）把“单位经济与净留存”设为 correct: true，并称“现场投票”，选项里还有“收入增速是否继续保持翻倍”等干扰项；seed_final_vote 只是对错变量，不是票数分布。（位置：seedPitch.ts L4898–4915（quiz 与 correct:true）、变量 seed_final_vote（L5314））→ 改造：改为真投票：4 个关键指标按钮各自 addVar 计票 + progress/条形显示分布 + 动态文本展示现场结果；把“A 轮应看增长质量”的讲解放在投票后作为专家解读。
  - 问题：参数调节只有一次结果、无挑战目标：seed-growth 只有 1 个 slider（L3144）+ 测算按钮（L3185），branch 两档（L3197、L3208）；没有成功条件、时间压力或重试引导。（位置：seedPitch.ts L3144、L3185–3225（branch L3197/L3208））→ 改造：设目标“把 ARR 推过 1.4 亿里程碑”：≥45% 冲刺达成、≥35% 达成、<35% 未达；达成给粒子 + 徽章 + 追加一题“1.4 亿对应 NRR 目标？”，未达提示差距可重调。
  - 问题：提示音/全屏/重置按钮到处都是：close 页 9 个按钮（关注后续、点亮星火 +1、打开数据室、回到封面、全屏、提示音、重置本页、重新开始、停止音效，L4943–5197），cover 3 个、growth 4 个，界面像控制面板。（位置：seedPitch.ts L4943–5197、L849–924、L3241–3284）→ 改造：收进顶栏 HUD（音效/全屏/重置图标）；页面按钮只保留推进剧情与作答相关的动作。
  - 问题：变量逐页重置、无累计：seed_fund_quiz、seed_econ_fill、seed_case_vote 等各自独立；没有跨页总分、星级或徽章，收尾 confetti 与答题结果无关。（位置：seedPitch.ts 变量定义 L5303–5320；confetti L4708）→ 改造：由运行时 GameSession 统一统计（可读 game.xp / game.combo / game.path / game.badges）；close 页做四幕结算并把 confetti 改为 autoPlay:false、由完成动作触发（彩纸 40–60 片）。
- **新增互动与玩法**：
  - 开场 60 秒钩子（seed-cover → seed-opportunity）：封面 CTA 点击 → 弹出一道预测 quiz『一家企业每年在重复劳动上浪费多少时间？』或『你猜本轮投后估值区间？』（checkMode:'submit'，variableName:'seed_hook_guess'）；揭晓时以 3000 万 / 12% / 2.5 亿三数字 counterUp 收束。
  - 痛点排序（seed-opportunity）：把 3 个痛点（数据搬运 36%、跨系统对账 28%、报表汇总 22%）做成 sortable（variableName:'seed_pain_order'）+ 一道读图填空（TAM/SAM/SOM 的 SOM）；答对后展开 3 张 flip 细节卡并给“痛点猎手”证据。
  - 部署选型（seed-solution）：现有 3 个部署按钮（L1631–1664）保留，追加 1 道 quiz『金融与政企合规客户首选哪种部署？』（答案私有化，variableName:'seed_deploy_quiz'）；答对后动态文本展示对应方案说明。
  - 流程跟练（seed-product）：现有 4 步 stepper（L1954）改为“点击步骤 → 展示该步输入/输出/角色”的巡检；4 步都点过（branch on seed_demo_step）后解锁 quiz（L1987）与 2 张翻转卡（L2108/L2138）；全通给“流程跑通”证据。
  - 单位经济算账（seed-business）：现有 fillBlank（L2319：CAC 12 / LTV 48 / 4.0 倍）+ matching（L2356）保留，追加 1 空“回本周期 14 个月”；三空全对后逐张点亮 4 张单位经济卡（L2394–2397）并各 +15 XP。
  - 竞争位判断（seed-competition）：在 3 个维度 tabs（L2743/2751/2759）前放 quiz『以下哪两项是星火的领先位？』（编排深度、治理能力）；答对后展开三护城河热点（L2670）与同台试点柱状图 chartReveal。
  - ARR 推演挑战（seed-growth）：现有 slider（L3144）+ 测算按钮（L3185）+ 两档 branch（L3197/L3208）改造成目标关卡——“把 2027 ARR 推过 1.4 亿里程碑”：≥45% 冲刺达成、≥35% 达成、<35% 未达；达成触发粒子 + “增长推演家”证据 + 追加一题“1.4 亿对应 NRR 目标 135%？”。
  - 客户证言速记（seed-cases）：3 张 flip 案例 + 1 道 quiz（L3541）+ 90 秒 timer（L3579）保留；追加 fillBlank（三家客户上线周期 6 / 8 / 4 周）；限时内答对两题解锁“客户证言”证据。
  - 里程碑与目标配对（seed-team）：5 节点 stepper（L4109）保留，追加 matching/排序（2026 目标 vs 当前值：ARR 1.05 亿 / 410 家 / NRR 132% / 连接器 220）或 fillBlank；答对点亮两张 barFill 进度条（L4144–4147）。
  - 交易结构三连（seed-funding）：现有 quiz（L4381：投后估值 2.5 亿）+ fillBlank（L4502：研发 45% / 1350 万）+ sortable（L4419 里程碑 4 项）串成 3 连关；全对后股权 progress（L4539–4542）依次填充并给“交易结构”证据。
  - 收尾去对错化与四幕结算（seed-close）：把 quiz（L4898）改为真投票（4 个指标按钮各自 addVar 计票 + progress 分布）；sortable（L4860）保留；confetti（L4708）改为 autoPlay:false 由“完成路演”触发；四幕：要点回顾 → 星级 → 证据徽章墙 → 关注清单/投资意向 + confetti。
- **多动画段落（motionPlan）**：
  - 开场钩子：封面星火升空 SVG + sparkles 46 保留；加“点火”三拍：火种 zoomIn（0.4s）→ 标题 typewriter → 三数字（3000 万 / 12% / 2.5 亿）counterUp 0.9s → CTA glow-breathe；全部 ≤800ms。
  - 页面转场语义：章节 chapter、同章 slide、数据 zoom、常规 fade（按 TRANSITION_SPECS 语义时长）；删掉正文里的 cube/blinds。
  - 章节过场：5 章（火种/引擎/账本/推力/点火）各 chapter 过场卡（holdMs 600；章号 + 章名 + 尽调证据图标）。
  - 入场错峰与首屏：10/11 页 maxDelay 1280–1750ms → 压到 ≤800ms；stagger 30–80ms；把 fadeIn 980ms、zoomIn 1500ms、barFill 1700ms 等提前到 200–600ms。
  - 强调与循环：现在 0 个循环入场动画；给当前章节标与数据拐点加 pulseLoop，关键数字 glow-breathe；其余页保持静止；数据卡只 counterUp 一次。
  - 反馈：答对 sparkles + 飘字 + success 音 + pop；答错 shake + flash + alert；证据徽章 pop + 旋转 -3°。
  - 退场：新增 pageLeave fadeOut/riseOut 120–180ms（比入场快 60–75%），与章节过场衔接。
  - 结算（seed-close）：四幕——要点回顾 → 星级逐颗 pop（300ms 间隔、单颗 220ms pop）→ 8 枚证据徽章 80ms 错峰 → 关注清单 + 彩纸 40–60 片一次；XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s。
- **奖励 / 结算设计**：「投资人观察席」XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名）：见习观察员 → 尽调助理 → 投资经理 → 合伙人 → 投委会主席 → 荣誉合伙人。单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出，不由模板手算。连击 3/6/9 题 ×1.5/×2/×3（仅乘 Score，不乘 XP），答错清零；由运行时 GameSession 统一统计（可读 game.* 变量），模板不手写模板级 XP/连击变量。星级：1★ 完成全部必答、2★ 首次正确率 ≥70%、3★ 首次正确率 ≥85% 且未用提示。徽章 8 枚：痛点猎手、方案解码、流程跑通、单位经济师、竞争定位、增长推演家、客户证言、交易结构（「投决会」作为称号，不计徽章），采用 BadgeCriterion 结构化条件。结算在 seed-close 四幕 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（小节结算 2–3s / 整课结算 4–8s，证据徽章墙 80ms 错峰、彩纸 40–60 片）；默认不公开排名，投票只展示分布。
- **预估工作量**：中：约 3–4 小时（11 页压延迟与转场重排是主要工作量，另补 4 页 checkpoint 与结算）

#### 5.2.20 项目交付 SOP：从签约到验收的 7 步（`delivery-sop`，功能演示，10 页，优先级 low）

- **文件**：`src/templates/deliverySop.ts`
- **保留的教学内容要点**：七步流程与三阶段：签约交底→项目立项→方案确认→过程执行→联调测试→客户验收→复盘移交；准备 01–02 / 执行 03–05 / 验收 06–07。；角色与机制：RACI（A 最终负责、R 执行负责、C 被咨询、I 被知会，同一事项只留一个 A）；M1 启动会、M2 方案冻结（书面确认实施方案/验收标准/上线范围）、M3 验收签署（UAT 通过并上线切换后签验收确认单）。；检查与原则：6 项 GO/NO-GO 检查（合同范围、团队、里程碑、环境权限、风险清单、沟通机制）与“任一项未通过不得发起启动”；执行三原则（范围变更书面化、阻塞 24 小时升级、验收标准前置确认）；交付周期 32→20 天（-38%）。；验收与风险：UAT→上线切换→签署验收确认单→交付物与资料移交；风险分级阈值 延期 ≥10 天高风险 / ≥4 天中风险 / <4 天低风险；异常 24 小时内能否自行闭环的升级判断与升级路径。；异常与复盘：需求变更、进度延期、质量问题三类场景的标准处理；复盘五步（复盘准备→数据还原→原因分析→改进跟踪→资产沉淀）；分层行动计划（三层）与课后作业。；全部“教学示意 / 示例数据”标注与示例口径（周报与缺陷台账为准、进度与健康度为教学示例）必须保留。
- **现有基础（优点）**：流程知识权威完整：7 步 × 3 阶段，覆盖 RACI、M1–M3 里程碑、6 项 GO/NO-GO 检查、执行三原则、验收四步、风险分级、异常升级、复盘五步，可直接作为新人培训 SOP。；互动设计最接近游戏化：一键确认清单 + 5 分钟倒计时 + 分支判定“可以启动”、延期天数滑块 → 三档风险、3 类异常场景 → 统一处理方案、四关通关演练，已有“做中学”骨架。；分支与变量设计合理（check_1..6、checks_done、delay_days/risk_level、ex_case、sop_step、sop_review_step、quiz_sop、final_match、sop_final_order），为扩展连击、积分与结算提供基础。；视觉统一（工程蓝图网格、安全橙、纸白卡片、三阶段标签），2 张原创 SVG 与 3 段内嵌提示音，导出离线可用。；每页讲稿与操作提示完整（目标 / 要点 / 提问 / 操作 / 过渡），适合讲师带教与自学复盘。；第 4、7、8、9、10 页已有“做中学”的骨架，稍加积分与反馈即可成为完整闯关。
- **现有互动概括**：10 页：2 道 quiz（summary L4071、final L4529）、2 个 matching（acceptance 交付物↔验收要点 L2564、final 异常↔处理要点 L4568）、2 个 sortable（summary 7 步流程 L4038、final 验收冲刺 5 步 L4613）、1 个 slider（延期天数 0–20 L2844 → 风险三档 branch L2881）、1 个 fillBlank（M2/M3 两空 L3229）、2 个步骤条（overview 7 步可点击写 sop_step L813、final 复盘 5 步 L4326）、2 个计时器（checklist 300s L1689、dashboard 300s L3125）、1 个标签页（execution 4 项 L2006）、1 个 codeBlock（交付物目录 L2063）、3 张翻转卡、7 个热点、2 张图表、2 张表格、多组阶段 progress；另有 checklist 6 项一次性确认（L1642–1654）+ “全部确认”分支（L1763）+ 重置（L1792）、异常 3 场景切换（L3683–3695）、分层行动计划打卡（L4389–4390）。是全组里互动最成体系的一套。
- **去 PPT 感问题与修法**：
  - 问题：第 2、3、5 页以读为主：overview 只有 stepper 点击 + 3 个热点 + 翻页；roles 靠 RACI 表 + 3 个热点 + 1 张翻卡；execution 只有 4 个 tabs + 代码块 + 1 张翻卡，没有可判定的任务。（位置：deliverySop.ts L718–1077（overview）、L1079–1481（roles）、L1994–2288（execution））→ 改造：每页加 1 个 10 秒任务：7 步巡检小问、RACI 场景选择（这件事谁负责）、范围蔓延三步判断；答对给 XP/连击。
  - 问题：提示靠 h 键与隐藏文本：每页 pageEnter 600–700ms 后浮出 hintTip 说明“F 全屏 · 1 角色分工 · 2 数据看板 · 点击空白收起”，正文像操作手册。（位置：deliverySop.ts L758–760（提示文案）、L1049、L1449、L1957、L2262、L2675、L3300、L3871、L4818（pageEnter 弹提示））→ 改造：提示收进常驻 HUD；正文位置留给当前任务、提示层级与反馈；把快捷键从主文案降级为图标悬浮提示。
  - 问题：转场 9 种 / 10 页：fade、circle×2、zoom、blinds、cube、slideLeft、slideUp、wipe、flip，时长 500–560ms，没有三阶段章节区分，也没有 exit 动画。（位置：deliverySop.ts 各页 page() 定义 L331、L718、L1079、L1599、L1994、L2290、L2703、L3342、L3982、L4255）→ 改造：按三阶段（准备 / 执行 / 验收）chapter 过场 + 同章 slide + 常规 fade（按 TRANSITION_SPECS 语义时长）；补 pageLeave 快速退场（比入场快 60–75%）。
  - 问题：音效仅为按钮/双击演示：cover L559–595、roleAudioBtn L1308–1314、exeAudio L2236–2241、accAudio L2641–2644、final audio L4713–4716；checklist 点确认（L1642–1654）不发声，答对/风险分级没有音效绑定。（位置：deliverySop.ts L559–595、L1308–1314、L1642–1654、L2236–2241、L2641–2644、L4713–4716）→ 改造：声效只绑定结果：检查项确认用 click、全部通过用 success、风险升级用 alert、答对用 sparkle；用全局静音变量替代每页播放/停止按钮。
  - 问题：checklist 只加不减、无失误代价：check_i 一旦 done 不可撤销（L1642–1654 的 condition 限定 todo），没有错误检查项，倒计时 300s（L1689）也不与“启动”绑定；整套检查缺乏压力与决策感。（位置：deliverySop.ts L1618–1654（六项检查交互）、L1689（timer）、L1763–1780（全部确认分支））→ 改造：加入 2 个“伪检查项”（如“直接开始编码”“跳过 UAT”）作为陷阱，点错 shake + 扣分；倒计时到 0 触发“超时复核”分支；全对才允许“发起启动”。
  - 问题：风险模拟只有“点一下出结果”：evalBtn 三分支（L2881–2910）只是 show 三张风险卡 + setVar，没有连续反馈、数值动画或分级音效（仅高风险 alert）；滑块（L2844）与结果之间没有即时刻度。（位置：deliverySop.ts L2844（slider）、L2881–2912（evalBtn 与 branch））→ 改造：slider 旁加分档刻度（4/10 天）；点“评估”后加 wait 160ms → 风险卡 pop + 风险等级动态文本 counterUp + 分级音效；连续 3 个情景（3/7/12 天）做成 3 连小测给星级。
  - 问题：confetti 整页 autoPlay，不等完成：sop-summary 的 effect（L3989）autoPlay:true，进入页面即撒，与“通关/答对”无关联。（位置：deliverySop.ts L3989（effect confetti 56））→ 改造：改为 autoPlay:false + visible:false，由 sortable 正确或 quiz 正确后的 show 动作触发；不同成绩给不同粒子量。
  - 问题：sop-final 四关没有进度汇总：4 个任务节点各自写变量（quiz_final / final_match / sop_final_order / sop_review_step），没有统一进度条、总成绩或通关凭证。（位置：deliverySop.ts L4255–4865（四关任务）；变量 L5072–5080）→ 改造：加 4 关 progress + 动态文本“已通过 X/4”；4 关全过触发“通关证书”四幕结算 + 彩带；分层行动计划保留为课后任务。
  - 问题：重置/全屏/提示音/重新开始按钮密布：sop-final 9 个按钮（L4649–4764），sop-summary 4 个按钮（L4113–4184），sop-cover 3 个，界面工具感重。（位置：deliverySop.ts L4649–4764、L4113–4184、L549–648）→ 改造：收进顶栏 HUD（音效/全屏/重置/回到封面）；页面按钮只保留任务动作与“下一关”。
- **新增互动与玩法**：
  - 开场 60 秒钩子（sop-cover → sop-overview）：封面保留“开始执行”CTA 与 7 步 chevron 速览；进入 overview 前弹一道情景 quiz『客户刚签约，交付第一步应该做什么？』（4 选项，variableName:'sop_hook_quiz'）；答后 branch 揭晓并亮起 7 步 stepper。
  - 7 步巡检（sop-overview）：现有可点击 stepper（L813）改为“巡检模式”——点击每一步显示“输入/输出/关键交付物”卡，并记 addVar('sop_step_visited','1')；7 步都点过 → progress 满格 + “流程通”徽章 + 展开 3 个里程碑热点（L949–962）。
  - RACI 场景选择（sop-roles）：在 RACI 表与 3 个协作热点（L1357–1388）前加 quiz/matching（如“范围变更单由谁拍板？”→ A 最终负责）；答对后展开对应协作要点，集齐 3 个得“协作达人”进度。
  - GO/NO-GO 检查官（sop-checklist）：保留 6 项一次性确认（L1642–1654）与全部确认分支（L1763），每项 +5 XP、全过 +30；加入 2 个“伪检查项”陷阱（点错 shake + 扣 5 XP）；300 秒倒计时（L1689）改为“5 分钟复核”，到 0 触发超时分支；全过后 confetti 小彩带 + “检查官”徽章。
  - 范围蔓延情景（sop-execution）：现有 4 tabs（L2006）与翻卡（L2099）保留；加一道情景选择“客户口头新增需求怎么处理？”→ 三选项 → 正确后展开“三步应对”翻卡并 +20 XP。
  - 验收官（sop-acceptance）：现有 matching（L2564）+ 2 个热点（L2527/L2542）+ 3 条 progress（L2446–2468）改为“验收清单”：先看热点确认 UAT 与签署口径，再做 matching；匹配正确后三条 progress 依次 barFill，解锁“验收官”徽章。
  - 风险分级挑战（sop-dashboard）：保留 slider（L2844）+ evalBtn 三分支（L2881–2910）+ fillBlank（L3229）+ timer（L3125）；把单次评估升级为 3 连情景（3 / 7 / 12 天），每次评估 pop + 风险等级动态文本 + 分级音效；3 连正确给“风险雷达”徽章。
  - 异常分诊（sop-exceptions）：现有 3 场景按钮（L3683–3695）与决策树保留；加 1 个 sortable/matching（4 张异常卡 → 现场处置 / 升级上报 / 回滚 / 补签变更单）；完成后逐条展开处理方案卡；动态文本 {{ex_case\|1}} / 3 沿用。
  - 限时演练（sop-summary）：7 步 sortable（L4038）+ quiz（L4071）配 60 秒 timer + 星级；confetti（L3989）改为 autoPlay:false，排序正确或 quiz 正确后 show 触发；作为第一段结算。
  - 四关闯关地图（sop-final）：4 关（复盘 stepper L4326 / quiz L4529 / matching L4568 / sortable L4613）各自写变量并汇总 progress 4 节点；全过触发“通关证书”四幕结算 + 彩带；分层行动计划（L4389–4390）保留为课后任务并加打卡回执。
  - 学习路径 HUD：顶部常驻 6 节点 progress（流程全景→角色与协作→GO/NO-GO 检查→执行与验收→风险与异常→通关演练）+ 动态文本 {{sop_path}} + 分数/连击/静音图标。
- **多动画段落（motionPlan）**：
  - 开场钩子：封面网格 + SOP 01 编号 + 7 步 chevron 依次升起（30–80ms 错峰）；CTA 按下 pop（现有 L559）；蓝图线条 drawLine 0.8s；保持 ≤800ms 首屏。
  - 页面转场语义：同章 slide、章节 chapter（准备 / 执行 / 验收三章过场卡）、看板/数据 zoom、常规 fade（按 TRANSITION_SPECS 语义时长）；删除正文里的 cube/blinds/flip 等娱乐转场。
  - 章节过场：3 个阶段过场卡 chapter（holdMs 600；阶段号 + 阶段名 + 本阶段目标 + 当前 XP），进入后 fade 退场。
  - 入场错峰：现有 maxDelay ≤0.38s 已达标；统一 stagger 30–80ms，首屏 ≤800ms；细节按 2 拍揭示。
  - 强调与循环：checklist 倒计时 pulse；当前步骤/当前场景 pulseLoop；风险等级变化时 pop + shake；confetti 仅在通关与正确排序时触发。
  - 答题反馈：答对 sparkles + 飘字 + success 音；答错 shake + flash + alert；检查项确认 → show pop + progress barFill（已有）。
  - 退场：新增 pageLeave fadeOut 120–180ms（比入场快 60–75%），与章节过场衔接。
  - 结算：sop-final 四幕——四关结果 → 星级逐颗 pop（300ms 间隔、单颗 220ms pop）→ 徽章墙 80ms 错峰 → 通关证书 + 彩纸 40–60 片一次；XP 滚动按 0.35+0.22·log10(gain) 公式、封顶 1.8s。
- **奖励 / 结算设计**：「交付训练营」XP 6 级（默认阈值 0/60/150/280/450/660，可自定义 6 个等级名）：见习交付员 → 交付工程师 → 项目经理 → 交付总监 → 金牌交付官 → 首席交付官。单题 XP 由 gameRules 自适应公式（targetRatio 1.15、每题 25–200、attemptFactors [1, 0.7, 0.4, 0]）给出，不由模板手算。连击 3/6/9 题 ×1.5/×2/×3（仅乘 Score，不乘 XP），答错清零；由运行时 GameSession 统一统计（可读 game.* 变量），模板不手写模板级 XP/连击变量。星级：1★ 完成全部必答、2★ 首次正确率 ≥70%、3★ 首次正确率 ≥85% 且未用提示。徽章 8 枚：流程通、RACI 达人、GO/NO-GO 检查官、执行守则、验收官、风险雷达、异常处置官、通关王者，采用 BadgeCriterion 结构化条件。结算：sop-summary 小节结算（排序+quiz，2–3s）+ sop-final 四幕结算 [report 2200, stars 1400, xp 1500, cta 900] 共 6000ms（整课结算 4–8s，四关结果 → 星级 → 徽章 → 通关证书 + 彩纸 40–60 片）；默认不公开排名，只显示个人成绩与班级完成率。
- **预估工作量**：中：约 2–3 小时（已是互动最成体系的一套，主要是补 3 页任务、转场语义、音效反馈与结算）


---

## 6. 运行时新增能力与数据结构

> 对应 `docs/research/00-plan.md` 第六节第 6 项。本节定义的模块名、字段名、默认值与取值范围是第 7–10 节的唯一依据；第 5 节（模板映射）引用本节字段时不再重复定义。所有新增文件如无特别说明均为「新建」，已有文件标注「修改」并给出核实过的位置。

### 6.1 总览表

| 模块 | 职责 | 新文件 / 改动文件 | 单测落点 |
| --- | --- | --- | --- |
| `gameRules` | 纯函数：尝试得分、连击倍率与连击 XP、XP 自适应与等级、星级、徽章求值、XP 滚动时长、动效档位解析、引导自动停留时长 | 新建 `src/shared/gameRules.ts` | `tests/gameRules.test.ts` |
| `questionSession` | 四类判题节点（quizChoice / fillBlank / sortable / matching）共享的尝试 / 提示 / 揭示状态机（纯 reducer + 事件输出） | 新建 `src/shared/questionSession.ts` | `tests/questionSession.test.ts` |
| `sfxPresets` | 零素材音效参数表（21 条 cue，纯数据，≤4KB 源码）；主题覆盖与校验 | 新建 `src/shared/sfxPresets.ts` | `tests/sfxPresets.test.ts` |
| `feedbackPresets` | 事件 → 反馈配方表（粒子 / 飘字 / 弹性 / 屏震 / 音效 / HUD / 播报 / reduced-motion 降级） | 新建 `src/shared/feedbackPresets.ts` | `tests/feedbackPresets.test.ts` |
| `choreography` | 拍 → 绝对毫秒轨道编译、首屏预算封顶、退场反序、确定性采样、cue 区间采集 | 新建 `src/shared/choreography.ts` | `tests/choreography.test.ts` |
| `themePresets` | HUD / 结算 / 引导 / 粒子配色主题预设（含已核对对比度） | 新建 `src/shared/themePresets.ts` | `tests/themePresets.test.ts` |
| 类型、默认值、校验 | 扩展现有数据模型：`ProjectSettings.game`（含 `PerfSettings`、`HudSettings.goalCard`）、`QuizBehavior`、`Page.beat`、`Page.guide`、`Page.chapter`、`Page.gameHooks`、`PageTransition.exitRatio` | 修改 `src/shared/types.ts`、`src/shared/defaults.ts`、`src/shared/validation.ts`、`src/shared/transitionOptions.ts`、`src/shared/nodeOps.ts` | 扩展 `tests/validation.test.ts`、`tests/modelExpansion.test.ts` |
| `gameState` | `GameSession`：成绩、连击、XP/等级、进度、学习路径、徽章、首次正确率与事件派发（含只读 `game.*` 变量与订阅） | 新建 `src/runtime/gameState.ts`；修改 `src/runtime/player.ts` | 纯规则在 `tests/gameRules.test.ts` 覆盖，会话集成放 e2e |
| `feedback` | `FeedbackDirector`：事件 → 配方 → 通道（视觉 / 声音 / HUD / 读屏）编排、节流、首反馈预算计时 | 新建 `src/runtime/feedback.ts` | `tests/feedbackPresets.test.ts`（配方）；e2e |
| `juiceFx` | Pixi 表现层：粒子 Sprite 池、飘字 Text 池、弹性缩放、闪色、屏震（trauma²）、hitstop | 新建 `src/runtime/juiceFx.ts`；修改 `src/runtime/textures.ts`、`src/runtime/viewUtils.ts`、`src/runtime/types.ts` | e2e + `?debug=perf` 计数 |
| `audioEngine` | Web Audio 合成器：单例上下文、首次手势解锁、sfx/master/compressor、复音 ≤12、40ms 同 cue 节流、静音与音量持久化 | 新建 `src/runtime/audioEngine.ts` | `tests/sfxPresets.test.ts`；e2e 静音 |
| `transitions` | `TransitionDirector`：语义时长与退出比例、可中断可跳过、章节过场卡；接管现有转场数学段 | 新建 `src/runtime/transitions.ts`；修改 `src/runtime/player.ts` | e2e；语义表在 `tests/choreography.test.ts` |
| `hud` | `ProgressHUD`：DOM 覆盖层（XP 条 / 等级 / 连击 / 得分 / 学习路径 5–7 节点 / 里程碑 Toast / 开场目标卡 `goalCard`） | 新建 `src/runtime/hud.ts`；修改 `src/runtime/styles.ts` | e2e |
| `results` | 结算四幕覆盖层（报告 → 星级/徽章 → XP 滚动 → 唯一 CTA），4–8s、可跳过、焦点管理 | 新建 `src/runtime/results.ts`；修改 `src/runtime/styles.ts` | e2e |
| `guide` | `GuideDirector`：引导角色 + 对话气泡 + 步骤触发（Pixi 层）+ 手动推进按钮（DOM） | 新建 `src/runtime/guide.ts`；修改 `src/runtime/styles.ts`、`src/shared/accessibleText.ts` | e2e；`tests/accessibleText.test.ts` |
| `perf` | `PerformanceGovernor`：帧采样、三档降级、滞回、`?debug=perf` 与 `window.__plcPerf` | 新建 `src/runtime/perf.ts`；修改 `src/runtime/player.ts` | e2e（`?debug=perf`） |
| 编辑器入口 | 项目设置「游戏化设置 / 节奏与反馈 / 引导角色」分区，检查器页面属性与题型字段 | 修改 `src/components/ProjectSettingsDialog.vue`、`src/components/editor/inspector/PagePropsEditor.vue`、`src/components/editor/inspector/fields/QuizFields.vue`、`FillBlankFields.vue`、`SortableFields.vue`、`MatchingFields.vue`、`src/stores/editor.ts`、`src/components/ExportDialog.vue` | `tests/validation.test.ts`（字段落库）；e2e 编辑器 |
| 导出适配 | 导出 HTML 内联运行时自动携带新模块；静音按钮条件、`url(` 检查、体积统计 | 修改 `src/runtime/export-entry.ts`（一般不需要改动，仅回归确认）、`src/shared/exportHtml.ts`（仅补 `<meta name="color-scheme">` 与壳样式） | `tests/exportHtml.test.ts` 追加体积与 `url(` 断言；e2e `e2e/export.spec.ts` |

> 设计取舍：**不新增 `Action` 联合成员、不新增 `InteractionEvent`、不新增 `AnimationTrigger`、不新增动画预设**。游戏事件通过 `GameSession` 与页面级 `Page.gameHooks`（复用现有 `Action[]`）接入，保证 `tests/templates.test.ts:244-256` 的白名单与 `tests/presetsExpansion.test.ts:14-20` 的分组计数无需改动。

### 6.2 数据模型与类型草案

#### 6.2.1 总开关：`ProjectSettings.game`

```ts
// src/shared/types.ts（修改：ProjectSettings，当前 929-931 行）
export interface ProjectSettings {
  defaultTransition: PageTransition;
  /** 游戏化总开关；缺省 = 未启用。旧项目、旧模板与现有测试夹具无需补字段 */
  game?: GameSettings;
}

export interface GameSettings {
  /** 默认 false；内置 20 套模板在改造时显式置 true 并配置子项 */
  enabled: boolean;
  version: 1;
  scoring: ScoringSettings;
  combo: ComboSettings;
  xp: XpSettings;
  stars: StarsSettings;
  badges: BadgeSettings;
  hud: HudSettings;
  learningPath: LearningPathSettings;
  results: ResultsSettings;
  guide: GuideSettings;
  sound: SoundSettings;
  feedback: FeedbackSettings;
  motion: MotionSettings;
  classroom: ClassroomSettings;
  theme: ThemeSettings;
  /** 性能降级参数（§6.4.9 / §7.5 的默认值来源；通常不改，运行时可由 PerformanceGovernor 构造参数 settings?: Partial<PerfSettings> 覆盖，见 §6.4.9） */
  perf: PerfSettings;
}

export interface ScoringSettings {
  /** 单题满分（积分，不是 XP） */
  basePoints: number;            // 100，[10, 1000]，步长 5
  /** 第 1..N 次作答的得分百分比阶梯，非递增，长度 2..4；用尽次数揭示取末项 */
  attemptScores: number[];       // [100, 70, 40, 0]，每项 [0, 100]
  /** 每揭示一级提示，从本题得分中扣除的比例（相对当前阶梯）；R1：默认 0 = 提示不扣分，只通过 hintsUsed 影响 3★ 的 threeStarNoHint */
  hintPenalty: number;           // 0，[0, 0.5]（保留字段与范围；>0 时按 (1 − hintPenalty × hintsUsed) 乘在阶梯之后）
  /** 每题最多尝试次数（不含“揭示答案”这一步） */
  maxAttempts: number;           // 3，[1, 3]
  /** 未在节点 behavior 中指定 scoreWeight 时的默认权重 */
  defaultWeight: number;         // 1，[0.25, 2]
  /** 未在节点 behavior 中指定 required 时，是否把该节点计为必答 */
  defaultRequired: boolean;      // true
}

export interface ComboTier {
  threshold: number;             // 连击数阈值
  multiplier: number;            // 得分倍率
}
export interface ComboSettings {
  enabled: boolean;              // true
  /** 阈值升序、互不重复；只作用于积分（Score），不乘 XP */
  tiers: ComboTier[];            // [{threshold:3,multiplier:1.5},{threshold:6,multiplier:2},{threshold:9,multiplier:3}]
  /** 答错是否清零连击（不清空进度、不扣分） */
  resetOnWrong: boolean;         // true
  /** 跨页保留连击；restart 或章节切换时清零 */
  carryAcrossPages: boolean;     // true
  /** 连击里程碑的小额 XP 奖励（不加倍率） */
  xpMilestones: { threshold: number; xp: number }[]; // [{threshold:3,xp:8},{threshold:6,xp:14},{threshold:9,xp:20}]
  /** 连击 XP 总额 ≤ 基础总 XP 的上限比例 */
  xpCapRatio: number;            // 0.2，[0, 0.5]
}

export interface XpSettings {
  /** 累计阈值，严格递增，首项 0，长度 2..8；Lv.1–Lv.6 共 5 次升级 */
  thresholds: number[];          // [0, 60, 150, 280, 450, 660]
  /** 目标总 XP = 末级阈值 × targetRatio，用于反推单题 XP（默认 759，落在 660×1.1–1.25） */
  targetRatio: number;           // 1.15，[1.1, 1.25]
  /** 第 1/2/3 次答对与“用尽次数后揭示”的 XP 系数（0..1，非递增）；R2：用尽次数揭示答案再答对 = 0 分 0 XP */
  attemptFactors: number[];      // [1, 0.7, 0.4, 0]
  /** 单题首次答对 XP 的钳制范围（自适应公式结果再钳制） */
  perQuestionMin: number;        // 25，[5, 100]
  perQuestionMax: number;        // 200，[25, 500]
  /** 完成整课的一次性收尾奖励（计入总分，仍受 1.25 倍上限约束） */
  completionBonus: number;       // 0，[0, 100]
  /** 完成后“再做一次”不再给 XP */
  zeroAfterCompleted: boolean;   // true
  /** XP 数字滚动时长 = baseSec + perDecadeSec × log10(max(1, gain))，封顶 capSec */
  roll: { baseSec: number; perDecadeSec: number; capSec: number }; // {0.35, 0.22, 1.8}
}

export interface StarsSettings {
  enabled: boolean;              // true
  /** 1★：完成全部必答节点（requireAllRequired=false 时按必需节点比例 ≥0.8） */
  requireAllRequired: boolean;   // true
  /** 2★：首次正确率 ≥ 该值 */
  twoStarAccuracy: number;       // 0.70，[0.5, 0.95]
  /** 3★：首次正确率 ≥ 该值 */
  threeStarAccuracy: number;     // 0.85，[0.7, 1]
  /** 3★ 是否要求全程未揭示任何提示 */
  threeStarNoHint: boolean;      // true
}

export type BadgeCriterion =
  | { kind: 'completeAll' }
  | { kind: 'firstTryAccuracy'; min: number; minQuestions?: number }
  | { kind: 'firstTryStreak'; count: number }
  | { kind: 'comboPeak'; count: number }
  | { kind: 'noHintPerfect'; minQuestions?: number }
  | { kind: 'retryRecovery'; count: number }
  | { kind: 'scoreAtLeast'; points: number }
  | { kind: 'hintFreeChapter'; chapterId: Id }
  | { kind: 'levelAtLeast'; level: number };

export interface BadgeDefinition {
  id: Id;
  name: string;                  // ≤8 字
  description: string;           // ≤24 字
  icon: string;                  // 内置图标名（src/shared/icons.ts 的 ICONS 键）
  /** 只允许质量型证据：首答正确率、无提示、连击峰值、错后改对、章节全对等 */
  criterion: BadgeCriterion;
  hidden?: boolean;              // 隐藏徽章不在结算前展示
}
export interface BadgeSettings {
  enabled: boolean;              // true
  /** 5..10 枚；每套模板 6..8 枚 */
  items: BadgeDefinition[];      // []
  toastMs: number;               // 2200，[1200, 4000]
  maxPerSession: number;         // 10，[1, 20]
}

export interface LearningPathNode {
  id: Id;
  label: string;                 // ≤6 字
  pageId: Id;                    // 关联页面（用于定位与章节聚合）
  required?: boolean;            // 缺省 true
}
export interface LearningPathSettings {
  enabled: boolean;              // true（game.enabled 时生效）
  /** 5..7 个节点；<3 时 HUD 退化为「已完成 x / y」文字 */
  nodes: LearningPathNode[];     // []
  groupBy: 'chapter' | 'none';   // 'chapter'（有 chapter 页时按章聚合为 3–4 段）
  showLabels: boolean;           // false（投影模式下可开）
}

export interface HudSettings {
  enabled: boolean;              // true
  position: 'top-left' | 'top-center' | 'top-right'; // 'top-left'
  showXp: boolean;               // true
  showLevel: boolean;            // true
  /** R3：默认 false（课堂默认不常驻显示表现分）；ResultsSettings.showScore 保持 true */
  showScore: boolean;            // false
  showCombo: boolean;            // true
  showProgress: boolean;         // true
  comboDisplay: 'chip' | 'flame'; // 'chip'
  /** HUD 整体缩放；运行时另以 clamp(0.75, stageTransform.scale, 1.5) 写入 --plc-hud-scale */
  scale: number;                 // 1，[0.75, 1.5]
  /** 封面页与纯展示页不显示 HUD */
  hideOnCover: boolean;          // true
  hidePages: Id[];               // []
  /** 开场目标卡（前 60 秒钩子，R14）：仅在 enabled 时于首个非封面页显示，≤1 屏、一屏内可跳过；points ≤3 条 */
  goalCard: {
    enabled: boolean;            // false
    title: string;               // ''
    points: string[];            // []，≤3 条
    minutes: number;             // 0（预计分钟）
    rewardPreview: string;       // ''
  };
}

export type ResultsActId = 'report' | 'stars' | 'xp' | 'cta';
export interface ResultsActSettings {
  id: ResultsActId;
  enabled: boolean;
  durationMs: number;            // 120..4000
}
export interface ResultsSettings {
  enabled: boolean;              // true
  /** end：进入末页 delayMs 后且至少完成 1 个计分节点；page：指定页；manual：仅按钮/快捷键 */
  trigger: 'end' | 'page' | 'manual'; // 'end'
  pageId?: Id;
  delayMs: number;               // 600，[0, 3000]
  /** 四幕默认 [{report,2200},{stars,1400},{xp,1500},{cta,900}]，合计 6000ms，范围 4000–8000 */
  acts: ResultsActSettings[];
  /** ≥300ms 后可按 Esc / Space / Enter / 点击遮罩跳过 */
  skippable: boolean;            // true
  /** R4：全屏庆祝（彩纸 40–60 片、800–1200ms）每课最多一次，首次打开结算时播放、不设星级门槛 */
  fullscreenCelebration: boolean; // true
  showScore: boolean;            // true（R3：结算页只向本人显示得分，不是公开排名）
  showAccuracy: boolean;         // true
  showCombo: boolean;            // true
  showTime: boolean;             // true
  /** R5：错题回顾固定在第 1 幕 report 展示（先列 3–5 条，可展开全部） */
  showWrongList: boolean;        // true
  showBadges: boolean;           // true
  autoOpenOnce: boolean;         // true（每课自动弹一次）
  ctaText: string;               // '再挑战一次'
  ctaAction: 'restart' | 'nextPage' | 'none'; // 'restart'
  scrimAlpha: number;            // 0.82，[0.5, 0.95]（纯色遮罩，不用 backdrop-filter）
  reopenShortcut: string;        // 'r'
}

export type GuidePosition = 'left' | 'right' | 'top' | 'bottom';
export interface GuideCharacter {
  id: Id;                        // 'default' 或自定义
  name: string;                  // ≤8 字
  title: string;                 // ≤12 字，可为空
  avatarKind: 'emoji' | 'icon' | 'image'; // 'emoji'
  avatar: string;                // emoji（'🧭'）或 ICONS 图标名；image 时为 assetId
  accent: string;                // '#F4B740'
  position: GuidePosition;       // 'left'
  size: number;                  // 96，[48, 200] 设计像素
  expression: 'neutral' | 'happy' | 'thinking' | 'cheer'; // 'neutral'
}
export type GuideTrigger =
  | { kind: 'pageEnter' }
  | { kind: 'click'; nodeId?: Id; key?: string }
  | { kind: 'afterMs'; ms: number }
  | { kind: 'afterAnswer'; correct: boolean }
  | { kind: 'manual' };
export interface GuideStep {
  id: Id;
  trigger: GuideTrigger;
  text: string;                  // 每行 14–18 字，最多 3 行（≤54 字）
  emotion: 'neutral' | 'happy' | 'thinking' | 'cheer'; // 'neutral'
  /** 0 = 手动推进（默认）；>0 时实际停留 = 1000 + 220 × 字数 ms */
  autoAdvanceMs: number;         // 0，[0, 8000]
  skippable: boolean;            // true
  once: boolean;                 // false
  anchorNodeId?: Id;
}
/** 页面级引导配置：Page.guide 存在时覆盖 game.guide 的项目默认 */
export interface GuideConfig {
  enabled: boolean;              // true
  characterId: string;           // 'default'
  steps: GuideStep[];            // []，≤8 步/页
  bubbleSide: 'auto' | 'left' | 'right' | 'top' | 'bottom'; // 'auto'
  yOffset: number;               // 0，[-400, 400]
}
export interface GuideSettings {
  enabled: boolean;              // false（game 开启时模板可置 true）
  defaultCharacter: GuideCharacter; // 「小帧」🧭，left，96，accent '#F4B740'
  characters: GuideCharacter[];  // []，≤4 个自定义角色
  bubble: {
    background: string;          // '#FFFFFF'
    color: string;               // '#16211F'
    border: string;              // '#DCE6E3'
    radius: number;              // 18，[8, 32]
    maxWidth: number;            // 420，[240, 720]
    fontSize: number;            // 20，[14, 32]
  };
  typingSpeed: number;           // 28 字/秒，[0, 60]；0 = 关闭逐字
  skippable: boolean;            // true
  hideOnPages: Id[];             // []
}

export type SfxCueId =
  | 'correct' | 'wrong' | 'combo3' | 'combo6' | 'combo9' | 'levelUp' | 'star' | 'badge'
  | 'reveal' | 'hint' | 'click' | 'transition' | 'chapter' | 'timerTick' | 'timerEnd'
  | 'guide' | 'resultsOpen' | 'countdown' | 'skip' | 'complete' | 'unlock';

export interface SoundSettings {
  enabled: boolean;              // true（仅 game.enabled 时生效）
  volume: number;                // 0.6，[0, 1]
  mutedByDefault: boolean;       // false
  /** 同 cue 节流（毫秒） */
  throttleMs: number;            // 40，[0, 120]
  /** 复音上限；满员偷最低优先级中最旧的一个 */
  maxVoices: number;             // 12，[4, 16]（课堂投影可配 8）
  /** BGM 默认关闭；开启时由 audioEngine 按 theme 合成 8–12s 循环音床（音量 0.12） */
  music: { enabled: boolean; volume: number }; // {false, 0.12}
  /** 单条 cue 覆盖：仅存覆盖项，不重复整张参数表 */
  cues: Partial<Record<SfxCueId, { enabled?: boolean; gain?: number; pitchSemitones?: number }>>; // {}
  unlockOnFirstGesture: boolean; // true（pointerdown / keydown / touchend）
  persistPreference: boolean;    // true（静音与音量写 localStorage，失败回退内存）
}

export type FeedbackIntensity = 'light' | 'medium' | 'heavy';
export interface FeedbackSettings {
  enabled: boolean;              // true
  /** auto：按事件轻重分档；light / heavy 可整体降档或升档 */
  intensity: 'auto' | 'light' | 'heavy'; // 'auto'
  particles: { enabled: boolean; maxActive: number; scale: number }; // {true, 200, 1}
  floatText: { enabled: boolean; maxActive: number }; // {true, 12}
  elasticScale: boolean;         // true
  /** 屏震默认关；开启后 shake = trauma² × 0.7，maxOffsetPx 4..18 */
  screenShake: { enabled: boolean; maxOffsetPx: number; decayPerSec: number }; // {false, 12, 1.2}
  flash: boolean;                // true（80–120ms 节点高亮，不做全屏白闪）
  firstFeedbackBudgetMs: number; // 100，[60, 200]
  soundBudgetMs: number;         // 70，[30, 120]
  visualBudgetMs: number;        // 85，[30, 120]
  throttleMs: number;            // 100，[50, 300]（同一交互）
  showFloatingXp: boolean;       // true（答对飘「+XP」与得分）
}

export type MotionLevel = 'full' | 'calm' | 'off';
export interface MotionSettings {
  /** auto = 跟随系统 prefers-reduced-motion（reduce → calm）；full / calm / off 为应用内三档 */
  level: 'auto' | MotionLevel;   // 'auto'
  respectSystem: boolean;        // true
}

export type LeaderboardMode = 'off' | 'top3' | 'top5' | 'selfOnly';
export interface ClassroomSettings {
  /** 默认不公开个人排名；开启只显示前 3 / 前 5 与本人名次（第 08 轮课堂竞争调研与第 01 轮动机证据） */
  leaderboard: LeaderboardMode;  // 'off'
  teamMode: boolean;             // false
  teams: { id: Id; name: string }[]; // []（teamMode 时 2..6 组）
  anonymousCode: boolean;        // false（开启后以匿名代号替代姓名）
  accuracyFirst: boolean;        // true（准确率优先，用时仅同分判定）
  timerByType: { conceptSec: number; calcSec: number; advancedSec: number }; // {30, 60, 0}
  hostControls: boolean;         // true（主持模式：暂停 / 揭晓 / 跳过）
  projectionMode: boolean;       // false（大屏投影：关键字号 ×1.15、粒子 ×0.6、音效 −3dB、震屏禁用）
}

export type ThemePresetId = 'classroom' | 'playful' | 'calm' | 'contrast' | 'tech' | 'custom';
export interface ThemeSettings {
  preset: ThemePresetId;         // 'classroom'
  accent: string;                // '#1D5C54'
  accent2: string;               // '#F4B740'
  surface: string;               // '#FFFFFF'
  text: string;                  // '#16211F'
  radius: number;                // 14，[0, 40]
  hudStyle: 'pill' | 'card' | 'minimal'; // 'pill'
  /** 动效强度 0..1.25；0 等同 off，>1 仅放大弹性与粒子（仍受上限约束） */
  motionIntensity: number;       // 1，[0, 1.25]
}

/** 主题令牌：6 个 ThemePresetId 预设（classroom、playful、calm、contrast、tech 与 custom，其中前 5 个为内置预设） */
export interface ThemeTokens {
  accent: string; accent2: string; surface: string; text: string;
  radius: number;
  hudStyle: 'pill' | 'card' | 'minimal';
  /** 注释中给出对比度：正文 text/surface ≥4.5:1、accent/surface ≥3:1；contrast ≥7:1 */
  contrast?: { textOnSurface: number; accentOnSurface: number };
}
/** 前 5 个内置预设的令牌（custom 由 ThemeSettings 的显式覆盖生成，不进表） */
export const THEME_PRESETS: Record<Exclude<ThemePresetId, 'custom'>, ThemeTokens>;

// —— 性能降级参数（§6.4.9 PerformanceGovernor 与 §7.5 的唯一默认值来源，R10）——
export type PerfTier = 0 | 1 | 2 | 3;
export interface PerfInitialTierRules {
  /** 低端识别：hardwareConcurrency ≤ maxHardwareConcurrency 或 deviceMemory ≤ maxDeviceMemoryGb 或 connection.saveData → lowEndTier */
  maxHardwareConcurrency: number; // 4
  maxDeviceMemoryGb: number;      // 4
  lowEndTier: PerfTier;           // 2
  /** ?perf=low：初始 tier 2 且 maxFPS 30 从一开始生效；?perf=high：初始 tier 0 */
  perfLowTier: PerfTier;          // 2
  perfHighTier: PerfTier;         // 0
}
export interface PerfSettings {
  enabled: boolean;               // true
  /** 采样窗口 60 帧；每 30 帧计算一次 avg / P95 */
  windowFrames: number;           // 60
  sampleEveryFrames: number;      // 30
  /** 降级 / 回升的持续时间门槛（ms）与两次档位变化的最小冷却（ms，§7.5「两次档位变化间隔 ≥2s」） */
  degradeSustainMs: number;       // 2000
  recoverSustainMs: number;       // 5000
  tierChangeCooldownMs: number;   // 2000
  /** 降级 / 回升阈值（ms） */
  avgDegradeMs: number;           // 14
  p95DegradeMs: number;           // 16
  avgRecoverMs: number;           // 11
  /** 初始档位规则（低端识别 / ?perf=low|high） */
  initialTierRules: PerfInitialTierRules; // { maxHardwareConcurrency: 4, maxDeviceMemoryGb: 4, lowEndTier: 2, perfLowTier: 2, perfHighTier: 0 }
  /** 各档系数（§7.5 降级顺序固定、不跳档；tier 0 恒为 1） */
  tier1ResolutionScale: number;   // 0.85
  tier2ResolutionScale: number;   // 0.7
  tier3ResolutionScale: number;   // 0.7（沿用 tier 2）
  tier2ParticleFactor: number;    // 0.6
  tier3ParticleFactor: number;    // 0.35
  tier2FloatTextFactor: number;   // 0.75
  tier3FloatTextFactor: number;   // 0.5
  tier3MaxFps: number;            // 30
  filtersDisabledFromTier: PerfTier; // 3
  /** 投影模式粒子上限再乘系数（不降档） */
  projectionParticleFactor: number; // 0.6
}
```

#### 6.2.2 四类判题节点：`QuizBehavior`

`QuizChoiceNode`（`src/shared/types.ts:421-433`）、`FillBlankNode`（618-628）、`SortableNode`（650-663）、`MatchingNode`（685-698）各加一个可选字段，四类共用同一结构，由 `src/shared/defaults.ts` 的 `typeDefaults`（178 行起）给出默认值、由 `src/shared/validation.ts` 的 `normalizeNode`（491 行起）做白名单规范化：

```ts
export interface QuizBehavior {
  /** 允许尝试次数 1..3；用尽后按 revealAnswer 揭示答案 */
  attempts: number;              // 3，[1, 3]
  /** 三级提示阶梯文案（0..3 条，逐次揭示；每条 ≤60 字） */
  hints: string[];               // []
  /** 答错后自动展示下一级提示；false 时由「提示」按钮触发 */
  autoHintAfterWrong: boolean;   // true
  /** 提示扣分比例；缺省时用 game.scoring.hintPenalty */
  hintPenalty?: number;          // undefined，[0, 0.5]
  /** 用尽次数后揭示正确答案与解析 */
  revealAnswer: boolean;         // true
  /** 本题积分权重（叠加到 basePoints 与连击倍率之外） */
  scoreWeight: number;           // 1，[0.25, 2]
  /** 是否计分；false = 练习/投票题，只反馈不计分不计进度 */
  scored: boolean;               // true
  /** 限时秒数，0 = 不限时（概念 30 / 计算 60–90 / 高阶 0） */
  timeLimitSec: number;          // 0，[0, 600]
  /** 是否必答（1★ 完成度与正确率分母依据；false 为选做） */
  required: boolean;             // true
  /** 答对后允许“再做一次”，再答不计分、不覆盖首答记录 */
  allowRetry: boolean;           // true
  /** 覆盖节点文案（空串 = 沿用节点自身 correctText / wrongText / explanation） */
  correctText?: string;
  wrongText?: string;
  explanation?: string;
}

export const DEFAULT_QUIZ_BEHAVIOR: QuizBehavior = {
  attempts: 3, hints: [], autoHintAfterWrong: true, revealAnswer: true, scoreWeight: 1,
  scored: true, timeLimitSec: 0, required: true, allowRetry: true,
};
```

- 旧项目节点没有 `behavior` 字段：`normalizeNode` 对四类节点补全 `DEFAULT_QUIZ_BEHAVIOR`（新对象，不共享数组），`hints` 默认空数组，因此 `tests/search.test.ts:125-163` 的精确命中列表不受影响；`tests/modelExpansion.test.ts:116-262` 只逐字段断言，不受新增键影响。
- `nodeOps.cloneNodeDeep`（`src/shared/nodeOps.ts:117` 起）需为四类节点补 `copy.behavior = { ...copy.behavior, hints: [...(copy.behavior?.hints ?? [])] }`，满足 `tests/modelExpansion.test.ts:722` 的“不共享嵌套数组”要求。

#### 6.2.3 页面级扩展：`Page.beat`、`Page.guide`、`Page.chapter`、`PageTransition.exitRatio`

```ts
// src/shared/types.ts（修改：Page 当前 899-910 行）
export interface Page {
  /* ……现有字段不变…… */
  /** 多动画按拍编排配置；缺省 = 走现有 scheduleEnterClips 的线性语义（旧项目零改动） */
  beat?: PageBeat;
  /** 本页引导；存在时覆盖 game.guide 的默认角色与气泡设置 */
  guide?: GuideConfig;
  /** 章节过场卡内容；transition.type === 'chapter' 时读取（同一 chapter 页只播一次，重看不重播，R6） */
  chapter?: ChapterCard;
  /** 页面级游戏化钩子：在对应 GameEvent 之后执行（复用 Action[] 与 Condition，§6.2.4） */
  gameHooks?: GameHook[];
}

export interface PageBeat {
  enabled: boolean;              // false
  /** 同拍内相邻条目的错峰步长（50ms 是产品 UI 的最佳区间） */
  staggerMs: number;             // 50，[30, 80]
  /** 首屏（首拍）完成预算；超出时自动压缩步长与单段时长 */
  firstScreenBudgetMs: number;   // 800，[300, 2000]
  /** 退场单段时长相对入场的倍率（0.65 = 退场比入场短 35%、节奏更快） */
  exitAcceleration: number;      // 0.65，[0.6, 0.75]
  /** 同拍最多错峰条目数，超出者共享最后一个起点 */
  maxStaggerItems?: number;      // 6，[2, 12]
  /** 单段入场时长钳制范围（仅影响编排计算，不改写 clip.duration 存储值） */
  segmentMinMs?: number;         // 100，[60, 200]
  segmentMaxMs?: number;         // 450，[250, 800]
  /** 焦点节点（hero）：默认取本页首个有入场片段的节点；hero 先入、support 后入 */
  heroNodeIds?: Id[];
}

export interface ChapterCard {
  enabled: boolean;              // true
  index: string;                 // '02'，≤4 字符
  total: string;                 // '05'，≤4 字符
  title: string;                 // ≤12 字
  subtitle: string;              // ≤24 字
  /** 转场本体之外章节卡额外停留的时间（R6）：总时长 = PageTransition.duration（chapter 默认 480ms）+ holdMs（默认 600ms）= 默认 1080ms；同一 chapter 页只播一次 */
  holdMs: number;                // 600，[0, 2000]
}

// src/shared/types.ts（修改：PageTransition 当前 876-880 行；TransitionType 当前 861-874 行新增 'chapter'）
export interface PageTransition {
  type: TransitionType;          // 现有 13 种 + 'chapter'
  duration: number;              // 0..10000（语义默认见 TRANSITION_SPECS）
  easing: EasingName;
  /** 旧页退出阶段占总时长的比例；缺省时取转场语义默认（0.3–0.35） */
  exitRatio?: number;            // [0.25, 0.4]
}
```

`src/shared/transitionOptions.ts`（当前 21 行）新增 `TRANSITION_SPECS` 并在 `TRANSITION_OPTIONS` 末尾追加 `{ value: 'chapter', label: '章节过场' }`：

```ts
export interface TransitionSpec {
  group: 'basic' | 'directional' | 'spatial' | 'mask' | 'chapter';
  defaultDurationMs: number;
  enterEasing: EasingName;       // 新页进入：减速
  exitEasing: EasingName;        // 旧页退出：加速
  exitRatio: number;             // 0.25..0.4
}
export const TRANSITION_SPECS: Record<TransitionType, TransitionSpec> = {
  none:    { group: 'basic',       defaultDurationMs: 0,   enterEasing: 'linear',      exitEasing: 'linear',      exitRatio: 0.3 },
  fade:    { group: 'basic',       defaultDurationMs: 260, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.35 },
  slideLeft:  { group: 'directional', defaultDurationMs: 300, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  slideRight: { group: 'directional', defaultDurationMs: 300, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  slideUp:    { group: 'directional', defaultDurationMs: 300, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  slideDown:  { group: 'directional', defaultDurationMs: 300, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  push:    { group: 'directional', defaultDurationMs: 320, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  zoom:    { group: 'spatial',     defaultDurationMs: 380, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  flip:    { group: 'spatial',     defaultDurationMs: 360, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  cube:    { group: 'spatial',     defaultDurationMs: 400, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.32 },
  wipe:    { group: 'mask',        defaultDurationMs: 360, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  circle:  { group: 'mask',        defaultDurationMs: 360, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  blinds:  { group: 'mask',        defaultDurationMs: 360, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.3 },
  chapter: { group: 'chapter',     defaultDurationMs: 480, enterEasing: 'easeOutCubic', exitEasing: 'easeInCubic', exitRatio: 0.25 },
};
```

- 兼容性：`DEFAULT_TRANSITION`（`src/shared/defaults.ts:90-94`）保持 `{ type: 'fade', duration: 420, easing: 'easeInOutCubic' }` 不改，`tests/validation.test.ts:89-110` 的断言保持通过。`TRANSITION_SPECS` 是「语义默认建议值」，由编辑器在切换类型时（当旧时长等于上一类型的语义默认值或 420 时）自动带入，由模板显式写入；运行时始终以页面存储的 `duration` 为准。`PageTransition.exitRatio` 只有原数据显式存在时才写入规范化结果（否则省略该键），同样避免触碰上述 `deepEqual` 断言。
- 动效档位映射：`calm` → 普通类型按 150ms `fade` 播放；`chapter` 在 `calm` 下显示静态章节卡、停留 `holdMs`（默认 600ms，可按任意键 / 点击立即跳过，无动画）。`off` → 0ms 直接切换、章节卡不显示。同一 chapter 页只播一次（重看不重播，R6；详见 §6.4.5）。

#### 6.2.4 与现有模型的关系

| 现有结构 | 关系 |
| --- | --- |
| `Project.settings`（933-949 行）与 `ProjectDoc.settings`（952-959 行） | `game` 作为 `settings` 子对象存在；`ProjectDoc` 已包含 `settings`，因此 `captureDoc()`/`applyDoc()`（`src/stores/editor.ts:341-366`）天然把游戏化配置纳入撤销重做，无需新改动 |
| `AnimationClip`（93-111 行） | 不改字段。`beat.enabled` 时由 `choreography.compileBeatSchedule` 读取现有 `trigger:'enter'` 片段并生成带钳制时长的浅拷贝 clip；`click/hover/manual` 片段、`repeat/yoyo` 语义不变 |
| `Interaction` / `Action` / `Condition`（728-859 行） | 不改联合类型。新增可选 `Page.gameHooks?: GameHook[]`，其中 `actions: Action[]`、`condition: Condition | null` 复用现有类型与 `normalizeActions`（`validation.ts:412`）、`runActionList`（`player.ts:1844`） |
| `PageTransition` / `TransitionType` | 新增 `'chapter'` 与可选 `exitRatio`；`TRANSITION_OPTIONS` 增一项，其余选项不变 |
| `EffectNode` / `effectView` | 不动；`juiceFx` 是独立的池化反馈层，不复用 EffectNode 的每帧重绘路径 |
| `ExportOptions` / `PlayerBootOptions`（962-982 行） | **不改键集合**，避免 `tests/exportHtml.test.ts:222-266` 的精确键断言；音效、HUD、动效档位全部从内嵌 project 的 `settings.game` 读取，URL 参数只做运行时覆盖 |

```ts
export interface GameHook {
  id: Id;
  event: 'correct' | 'wrong' | 'levelUp' | 'sessionEnd' | 'pathComplete';
  enabled: boolean;
  condition: Condition | null;
  actions: Action[];             // 复用现有 Action（playAnimation / show / hide / gotoPage / restart / playAudio 等）
}
```

### 6.3 纯逻辑模块接口（`src/shared`，全部可被 `node --test` 直接加载）

#### 6.3.1 `src/shared/gameRules.ts`

```ts
import type { BadgeDefinition, ComboSettings, MotionLevel, MotionSettings, ScoringSettings, StarsSettings, XpSettings } from './types';

/** 尝试阶梯得分（百分比 0..100）：attempt 从 1 开始；超过手动 attempts 时取末项 */
export function attemptScoreFactor(attempt: number, scoring: ScoringSettings): number;

/** 本题最终积分 = round(basePoints × attemptScoreFactor/100 × comboMult × scoreWeight × (1 - hintPenalty × hintsUsed))，下限 0；hintPenalty 默认 0（R1，提示不扣分），>0 时才扣减 */
export function questionPoints(input: {
  attempt: number; hintsUsed: number; comboMult: number; scoreWeight: number;
  scoring: ScoringSettings; behaviorHintPenalty?: number;
}): number;

/** 连击倍率：返回命中的最高档 multiplier；未命中或未启用返回 1 */
export function comboMultiplier(comboCount: number, combo: ComboSettings): number;

/** 连击里程碑奖励：恰好命中 xpMilestones.threshold 时返回该档 xp，否则 0 */
export function comboMilestoneXp(comboCount: number, combo: ComboSettings): number;

/** 连击 XP 上限：min(累计里程碑 XP, floor(基础总 XP × xpCapRatio)) */
export function clampComboXp(baseXpTotal: number, comboXpRaw: number, combo: ComboSettings): number;

/** 单题首次答对 XP：clamp(round(maxThreshold × targetRatio / N / 5) × 5, min, max)；N 为可判分节点数（≥1） */
export function perQuestionXp(scorableCount: number, xp: XpSettings): number;

/** 按尝试系数计算某题 XP：attempt 1/2/3 取 factors[0..2]，用尽次数揭示取 factors[3]，完成后重做 0 */
export function xpForAttempt(input: { attempt: number; revealed: boolean; alreadyCompleted: boolean; perQuestionXp: number; xp: XpSettings }): number;

export interface LevelInfo { level: number; threshold: number; next: number | null; xpIntoLevel: number; xpForNext: number; progress: number; }
/** 由累计 XP 求等级：thresholds [0,60,150,280,450,660] → Lv.1..Lv.6；xp 超末级时 level=6、progress=1 */
export function levelForXp(xp: number, xp: XpSettings): LevelInfo;

/** XP 数字滚动时长（毫秒）= min(capSec, baseSec + perDecadeSec × log10(max(1, gain))) × 1000，四舍五入 */
export function xpRollDurationMs(gain: number, xp: XpSettings): number; // gain=1→350, 100→790, 660→970, 1e6→1800

export interface StarInput {
  requiredTotal: number;      // 必答节点数
  requiredCompleted: number;  // 至少作答过一次（含揭示）的必答节点数
  firstTryCorrect: number;    // 首答即对的必答节点数
  hintsUsed: number;          // 全程揭示提示次数（任意题）
}
export interface StarResult { stars: 0 | 1 | 2 | 3; accuracy: number; completion: number; newStar: boolean; reason: string; }
/** 星级：1★ 完成全部必答；2★ 首次正确率 ≥ twoStarAccuracy；3★ ≥ threeStarAccuracy 且 hintsUsed === 0 */
export function starRating(input: StarInput, stars: StarsSettings): StarResult;

export interface BadgeStats {
  requiredTotal: number; requiredCompleted: number; firstTryCorrect: number; firstTryAccuracy: number;
  hintsUsed: number; currentCombo: number; peakCombo: number; longestFirstTryStreak: number;
  retryRecovered: number; totalScore: number; totalXp: number; level: number; stars: number; elapsedMs: number;
  hintFreeChapters: string[]; chapterCompletion: Record<string, { completed: number; total: number; firstTryCorrect: number }>;
}
export interface BadgeEval { earned: string[]; nextEarned: string[]; }
/** 徽章求值：只返回本次新达成的 badge id（已获得的不重复）；criterion 逐个求值，纯函数 */
export function evaluateBadges(stats: BadgeStats, badges: BadgeDefinition[], alreadyEarned: ReadonlySet<string>): BadgeEval;

/** 引导气泡自动停留时长：0 表示手动；否则 1000 + 220 × 字数（毫秒） */
export function guideAutoMs(text: string, configuredMs: number): number;

/** 解析实际动效档位：system reduce 且 respectSystem 时，auto/full → calm；用户显式 off → off */
export function resolveMotionLevel(motion: MotionSettings, systemReduced: boolean, userOverride?: MotionLevel | null): MotionLevel;

/** 首次/第 n 次答对后的连击值与是否跨档：返回新 combo、是否命中里程碑、命中档位 */
export function advanceCombo(prevCombo: number, correct: boolean, combo: ComboSettings): { combo: number; milestone: number | null; multiplier: number };
```

关键数值（全部有默认值且可配置）：
- 尝试阶梯 `[100, 70, 40, 0]`，最多 3 次尝试；`hintPenalty` 默认 **0**（R1：用提示不扣分，只通过 `hintsUsed` 影响 3★ 的 `threeStarNoHint`），范围 [0, 0.5]，>0 时每题按 `(1 − hintPenalty × hintsUsed)` 乘在阶梯之后。
- 连击档 3 / 6 / 9 → ×1.5 / ×2 / ×3，只乘积分；XP 不乘倍率，连击只给 8 / 14 / 20 XP 的小额奖励，且累计 ≤ 基础总 XP 的 20%；答错 `combo=0`，不清空进度、不扣分。
- XP 阈值 `[0, 60, 150, 280, 450, 660]`（Lv.1–Lv.6，5 次升级）；目标总 XP ≈ 660 × 1.15 = 759（落在 660 × 1.1–1.25 = 726–825）；`perQuestionXp` 对 N = 4/6/9/13/19 分别给出 190/125/85/60/40。
- XP 尝试系数（R2）：`attemptFactors = [1, 0.7, 0.4, 0]`——第 1 / 2 / 3 次答对分别拿 100% / 70% / 40%，用尽次数揭示答案再答对 = 0 分 0 XP；例：N = 9 → `perQuestionXp = 85`，第 1 次答对 +85、第 2 次 +60、第 3 次 +34、揭示后 0；`alreadyCompleted = true` 时 0。
- 星级：1★ 完成全部必答；2★ 首次正确率 ≥ 70%；3★ ≥ 85% 且未用提示；准确率与完成度分轨，学习指标只看首次作答。
- XP 滚动时长：`0.35 + 0.22·log10(max(1, gain))` 秒，封顶 1.8s。

#### 6.3.2 `src/shared/questionSession.ts`

四类判题节点共享的尝试 / 提示 / 揭示状态机。采用「纯 reducer + 轻量会话包装」两层，视图调用包装层以避免各处重复：

```ts
import type { QuizBehavior } from './types';

export type QuestionPhase = 'idle' | 'answering' | 'wrong' | 'correct' | 'revealed';
export type QuestionEvent =
  | { type: 'submit'; correct: boolean; atMs: number }
  | { type: 'hint'; atMs: number }
  | { type: 'retry'; atMs: number }
  | { type: 'reveal'; atMs: number }
  | { type: 'timeout'; atMs: number }
  | { type: 'reset'; full: boolean };

export interface QuestionState {
  phase: QuestionPhase;
  /** 已使用的作答次数（0 = 尚未提交；1..attempts） */
  attempt: number;
  /** 已揭示的提示级数（0..hints.length） */
  hintTier: number;
  /** 首次作答是否正确（只有第一次 submit 写入，之后不变） */
  firstTryCorrect: boolean | null;
  /** 首次作答耗时（毫秒，由视图传入的 atMs 差计算） */
  firstSubmitMs: number | null;
  /** 是否已揭示答案（用尽次数、超时或主动 reveal） */
  revealed: boolean;
  /** 是否已锁定（correct 与 revealed 后忽略 submit/hint） */
  locked: boolean;
  /** 本题是否已计入成绩（防重复计分；重做后保持 true） */
  scored: boolean;
}

export type QuestionOutput =
  | { kind: 'correct'; attempt: number; firstTry: boolean; scoreFactor: number; xpFactor: number }
  | { kind: 'wrong'; attempt: number; attemptsLeft: number; hintTierAvailable: number; nextHint: string | null }
  | { kind: 'hint'; tier: number; text: string }
  | { kind: 'revealed'; reason: 'attempts' | 'timeout' | 'manual' }
  | { kind: 'reset'; full: boolean }
  | { kind: 'ignored'; reason: 'locked' | 'no-hint' | 'not-active' };

export interface QuestionStepResult { state: QuestionState; output: QuestionOutput; }

/** 纯函数：按事件推进状态机；非法/重入事件返回 ignored 且状态不变 */
export function stepQuestion(state: QuestionState, event: QuestionEvent, behavior: QuizBehavior, scoring: { attemptScores: number[]; hintPenalty: number; maxAttempts: number }): QuestionStepResult;

export function createQuestionState(): QuestionState; // { phase:'idle', attempt:0, hintTier:0, firstTryCorrect:null, firstSubmitMs:null, revealed:false, locked:false, scored:false }

/** 运行时包装：视图持有一个实例，onOutput 回调上报给 hooks.reportOutcome */
export class QuestionSession {
  constructor(behavior: QuizBehavior, scoring: { attemptScores: number[]; hintPenalty: number; maxAttempts: number }, onOutput: (out: QuestionOutput) => void);
  submit(correct: boolean): QuestionOutput;
  requestHint(): QuestionOutput;
  retry(): QuestionOutput;          // 不计分重试：回到 answering，attempt 不减少
  reveal(): QuestionOutput;
  timeout(): QuestionOutput;
  reset(full: boolean): QuestionOutput;
  snapshot(): QuestionState;
  get usedHints(): number;
}
```

状态迁移表：

| 当前 | 事件 | 条件 | 新状态 | 输出 |
| --- | --- | --- | --- | --- |
| idle/answering | submit(correct) | correct | correct，`locked=true`，`firstTryCorrect = attempt===0` | `correct{ attempt: attempt+1, firstTry, scoreFactor: attemptScores[attempt], xpFactor: attemptFactors[attempt] }` |
| idle/answering | submit(false) | `attempt+1 < attempts` | wrong，`attempt+=1` | `wrong{ attempt, attemptsLeft, hintTierAvailable, nextHint }` |
| idle/answering | submit(false) | 用尽次数且 `revealAnswer` | revealed，`locked=true` | `revealed{ reason:'attempts' }` |
| wrong | hint | `hintTier < hints.length` | 不变（`hintTier+=1`） | `hint{ tier, text }` |
| wrong/answering | retry | `allowRetry` | answering（保留 attempt；`locked=false`） | `reset{ full:false }` |
| correct/revealed | submit / hint | — | 不变 | `ignored{ reason:'locked' }`（重入保护） |
| answering/wrong | timeout | `timeLimitSec > 0` | revealed | `revealed{ reason:'timeout' }` |

四类视图的统一接入点：`quizView.ts` 的 `evaluate()`（229-242 行）与 `resetState()`（244-254 行）、`fillBlankView.ts` 的 `submit`/重置（约 386-411 行）、`sortableView.ts` 的 `checked` 逻辑（614-636 行）、`matchingView.ts` 的完成判定（约 246-262 行）把各自「一次判定」改成调用 `QuestionSession.submit`，并把输出交给 new RuntimeHooks `reportOutcome`。现有变量写入（`variableName` 写 `correct/wrong` 或 `0/1`）**保留**，只在 `correct` 分支写成功值，`wrong` 分支写失败值，重置时 `resetVariable`，旧模板的 `Condition` 不受影响。

#### 6.3.3 `src/shared/choreography.ts`

```ts
import type { EnterSchedule, ScheduledClip } from './animation'; // ScheduledClip 见 animation.ts:412-420
import type { PageBeat, SceneNode } from './types';

export interface BeatCompileOptions {
  reducedMotion: boolean;
  motionLevel?: 'full' | 'calm' | 'off';
}
export interface BeatGroup {
  index: number;
  anchorMs: number;              // 原始拍起点（来自 delay 语义）
  trackIds: string[];            // 本拍内轨道（nodeId:clipId）
  durationMs: number;            // 本拍最后一轨结束时间 - anchorMs
}
export interface BeatTrackInfo {
  id: string; nodeId: string; clipId: string;
  beatIndex: number; orderInBeat: number;
  start: number;                 // 绝对毫秒（已错峰、已封顶）
  end: number;
  effectDurationMs: number;      // 钳制到 [segmentMinMs, segmentMaxMs] 后的时长
  originalDurationMs: number;
  role: 'hero' | 'support' | 'ambient';
  infinite: boolean;
}
export interface BeatTimeline {
  enabled: boolean;
  tracks: BeatTrackInfo[];
  beats: BeatGroup[];
  totalMs: number;
  firstScreenMs: number;         // 首屏（beat 0）完成时间
  budgetCapped: boolean;
  penalties: ('stagger-compressed' | 'segment-clamped' | 'budget-capped')[];
  immediate: boolean;            // 动效档位 calm/off 时为 true（入场直接终态）
  schedule: EnterSchedule;       // 可直接交给 PageAnimator 的排布（含钳制后的 clip 浅拷贝）
}

/** 编译入场：按 delay 锚点分拍、拍内错峰、首屏预算 800ms、单段 100–450ms 钳制；不修改原 clip */
export function compileBeatSchedule(nodes: SceneNode[], beat: PageBeat | undefined, opts: BeatCompileOptions): BeatTimeline;

/** 按当前时间确定性采样：同一 timeMs 多次调用结果相等；越界返回终态；不触发 cue */
export function sampleBeatTimeline(timeline: BeatTimeline, timeMs: number): { nodeId: string; clipId: string; localMs: number; progress: number; done: boolean }[];

/** 采集 (fromMs, toMs] 区间内的 cue（半开区间；用于音效同帧对齐） */
export function collectBeatCues(timeline: BeatTimeline, fromMs: number, toMs: number): { label: string; at: number }[];

/** 退场排布：入场轨道反序、单段时长 × exitAcceleration（0.65），同拍错峰 30ms（步长 × 0.6） */
export function compileExitSchedule(nodes: SceneNode[], beat: PageBeat | undefined): EnterSchedule;

/** 编辑器/运行时共用：beat 启用时返回拍时间线，否则回退现有 scheduleEnterClips（animation.ts:429-464） */
export function resolveEnterSchedule(nodes: SceneNode[], beat: PageBeat | undefined, opts?: Partial<BeatCompileOptions>): BeatTimeline;

export const BEAT_DEFAULTS = { staggerMs: 50, firstScreenBudgetMs: 800, exitAcceleration: 0.65, maxStaggerItems: 6, segmentMinMs: 100, segmentMaxMs: 450 } as const;
```

编译规则（单测逐条断言）：
1. **分拍**：按 `flattenNodes`（`animation.ts:403-410`）文档顺序遍历 `enabled && trigger === 'enter'` 的片段；`startMode === 'delay'` 且 `delay` 与当前拍锚点不同（差 ≥ 1ms）时开新拍，锚点 = `delay`；`afterPrev` / `withPrev` 一律并入当前拍（把模板里「afterPrev + 80ms 串成 3.76s」的链压成一拍错峰）。
2. **拍内错峰**：`start = anchor + min(orderInBeat, maxStaggerItems) × staggerMs`；`hero`（`heroNodeIds` 指定或拍内首个片段）排在 `orderInBeat = 0`，其余按文档顺序。默认 50ms（范围 30–80）。
3. **单段钳制**：`effectDurationMs = clamp(clip.duration, segmentMinMs, segmentMaxMs)`（100–450ms）；`schedule` 中给出 `{ ...clip, duration: effectDurationMs, delay: 0, startMode: 'delay' }` 浅拷贝，原 `clip` 不变。
4. **首屏预算**：对 `anchor === 0` 的拍，若 `max(start + effectDuration) > firstScreenBudgetMs`（800ms），先按 `step = clamp(floor((budget - maxDur) / max(1, n-1)), 15, staggerMs)` 压缩步长；仍超出则压缩 `effectDurationMs` 至不低于 100ms，并标记 `budgetCapped`、`penalties` 增加 `'budget-capped'`。
5. **退场反序**：`compileExitSchedule` 取入场轨道的逆序，`start` 从 0 起按 30ms 递增（错峰 0.6×），`duration = effectDurationMs × exitAcceleration`（0.65）。
6. **确定性 seek**：`sampleBeatTimeline` 只依赖 `timeline` 与 `timeMs`，不读时钟、不分配（写入调用方复用数组可选）；`timeMs` 超过 `totalMs` 返回 `done:true, progress:1`。
7. **动效档位**：`calm`/`off` 返回 `immediate: true` 且 `tracks=[]`，播放器沿用 `finishEntrancesImmediately()`（`animator.ts:272-295`）。

#### 6.3.4 `src/shared/sfxPresets.ts`

纯数据表，导出 `SFX_CUE_SPECS`、`SFX_CUE_IDS`、`SFX_THEMES`、`validateCueSpec`；运行时 `audioEngine` 与编辑器共用，不在项目 JSON 中重复整表（只存 `sound.cues` 覆盖项）：

```ts
export type SfxWave = 'sine' | 'triangle' | 'square' | 'sawtooth';
export interface SfxNote {
  wave: SfxWave;
  freq: number;                  // Hz，40..4000
  freqEnd?: number;              // 滑音终点（≥ 40）
  startMs: number;               // 相对 cue 起点
  durMs: number;                 // 30..600
  gain: number;                  // 0..1（单音峰值，总和后总线再压缩）
  attackMs: number;              // 3..15
  releaseMs: number;             // 40..200
}
export interface SfxCueSpec {
  id: SfxCueId;
  label: string;                 // 中文名（编辑器显示）
  category: 'answer' | 'combo' | 'reward' | 'ui' | 'transition' | 'timer' | 'guide';
  notes: SfxNote[];
  totalMs: number;               // 60..900
  gain: number;                  // 总线前系数 0..1
  priority: 1 | 2 | 3;           // 3 最高；复音满员时偷最低优先级中最旧的
  throttleMs: number;            // ≥ 40
  jitterSemitones: number;       // 0..2（±半音随机防习惯化）
  filter?: { type: 'lowpass' | 'highpass'; freq: number; q?: number };
  noise?: { durMs: number; gain: number; filterFreq: number };
  /** 标记：连击类 cue 的音阶随连击档上升（由 note.freq 表直接体现） */
  ascending?: boolean;
}
export const SFX_CUE_IDS: SfxCueId[]; // 21 条（12–24 区间内）
export const SFX_CUE_SPECS: Record<SfxCueId, SfxCueSpec>;
export const SFX_THEMES: Record<'standard' | 'soft' | 'playful' | 'calm', Partial<Record<SfxCueId, Partial<Pick<SfxCueSpec, 'gain' | 'filter' | 'jitterSemitones'>>>>;
export function validateCueSpec(spec: SfxCueSpec): string[]; // 返回违规项中文说明，空数组 = 合法
```

21 条 cue 的默认数值（`standard` 主题；`freq` 单位 Hz，括号内为 startMs/durMs/gain）：

| cue | 波形与音序 | totalMs | priority | 说明 |
| --- | --- | --- | --- | --- |
| `correct` | triangle 523(0/110/.26) → 784(180/120/.24) | 300 | 2 | 答对两音上行；jitter ±1 半音 |
| `wrong` | triangle 392(0/130/.20) → 330(140/150/.18)，lowpass 1100Hz | 300 | 2 | 下行不刺耳，不降调成蜂鸣 |
| `combo3` | triangle 659(0/90/.25) → 784(90/90/.25) → 988(180/110/.24) | 290 | 2 | 三连琶音，ascending |
| `combo6` | triangle 659→784→988→1175，各 85ms 步进 | 480 | 2 | 四连，ascending |
| `combo9` | triangle 659→784→988→1175→1319 + 噪声 sparkle 180ms | 620 | 3 | 五连，ascending |
| `levelUp` | sine 523(0/100/.22) → 659(100/100/.22) → 784(200/100/.22) → 1047(300/160/.24) + 高频 sparkle | 700 | 3 | 升级庆祝 |
| `star` | sine 1047(0/120/.24) + 1568(80/160/.16) | 380 | 2 | 每颗星一次；R5：单颗 pop 220ms、间隔 300ms |
| `badge` | triangle 784→988→1319（各 90ms）+ sparkle 200ms | 520 | 3 | 徽章解锁 |
| `reveal` | 噪声 whoosh（lowpass 1400→400 扫频，220ms） | 260 | 2 | 揭示答案/翻牌揭晓 |
| `hint` | sine 440(0/100/.16) → 554(100/110/.14) | 230 | 1 | 提示出现，柔和不催促 |
| `click` | triangle 660(0/50/.14)，jitter ±2 半音 | 60 | 1 | 按钮/选项按下 |
| `transition` | 噪声 whoosh（bandpass 900Hz，160ms，gain .10） | 180 | 1 | 普通翻页 |
| `chapter` | triangle 392(0/120/.20) → 523(120/180/.22) + 噪声 swell | 480 | 2 | 章节过场卡 |
| `timerTick` | square 1000(0/25/.06) | 40 | 1 | 最后 10 秒每秒一次 |
| `timerEnd` | triangle 660(0/90/.18) → 440(90/90/.18) → 330(180/120/.16) | 320 | 2 | 计时结束 |
| `guide` | sine 220(0/60/.14) → 330(60/70/.12) | 140 | 1 | 引导气泡弹出 |
| `resultsOpen` | sine 523→659→784→1047（各 110ms） | 520 | 3 | 结算四幕开场（仅首次打开） |
| `countdown` | square 660(0/60/.12) | 70 | 1 | 3-2-1 拍点（可选，默认不启用） |
| `skip` | triangle 440(0/60/.10) → 330(60/70/.08) | 140 | 1 | 跳过转场/结算 |
| `complete` | sine 784→988→1175（各 120ms）+ sparkle | 480 | 3 | 结算 CTA 出现 / 整课完成 |
| `unlock` | triangle 523(0/90/.18) → 659(90/110/.18) | 220 | 2 | 学习路径节点推进/解锁 |

- 音频包络统一：`gain.setValueAtTime(0.0001, t)` → `linearRampToValueAtTime(note.gain, t + attackMs/1000)` → `exponentialRampToValueAtTime(0.0001, t + durMs/1000)`（**绝不写到 0**）；`osc.stop(t + durMs/1000 + 0.03)` 并在 `onended` 断开节点。
- 参数表体积：21 条约 3.4KB 源码，满足 ≤4KB 目标；导出增量 ≤5KB raw。

#### 6.3.5 `src/shared/feedbackPresets.ts`

```ts
import type { SfxCueId } from './types'; // 或从 sfxPresets 引入

export type FeedbackEventType =
  | 'correct' | 'wrong' | 'hint' | 'reveal' | 'combo' | 'levelUp' | 'star' | 'badge'
  | 'pathComplete' | 'complete' | 'buttonPress' | 'pageEnter' | 'chapter' | 'timerTick'
  | 'timerEnd' | 'guide' | 'resultsOpen' | 'skip';
export type FeedbackIntensity = 'light' | 'medium' | 'heavy';

export interface FeedbackRecipe {
  event: FeedbackEventType;
  intensity: FeedbackIntensity;
  visual: {
    particles?: { kind: 'spark' | 'confetti' | 'ring'; count: number; spreadDeg: number; durationMs: number };
    floatText?: { risePx: number; durationMs: number; icon: 'check' | 'cross' | 'xp' | 'none' };
    elastic?: { scale: number; durationMs: number };
    shake?: { trauma: number; maxOffsetPx: number };
    flash?: { color: string; durationMs: number };
  };
  sound: { cue: SfxCueId | null; delayMs: number };
  hud: { xp?: boolean; combo?: boolean; progress?: boolean; toast?: 'combo' | 'levelUp' | 'badge' | 'path' | null };
  a11y: { announce: 'none' | 'milestone' | 'result'; throttleMs: number };
  calm: { particles: number; floatText: 'none' | 'static'; shake: 0 | number; elastic: 0 | number };
}

export const FEEDBACK_RECIPES: Record<FeedbackEventType, FeedbackRecipe>;
/** 按事件与设置解析配方（应用 intensity 降档/升档、classroom.projectionMode、feedback.enabled） */
export function resolveFeedbackRecipe(event: FeedbackEventType, opts: { intensity: 'auto' | 'light' | 'heavy'; projectionMode: boolean; enabled: boolean }): FeedbackRecipe | null;
/** 连击事件按阈值选择具体 cue：3 → combo3，6 → combo6，9 → combo9 */
export function comboFeedbackCue(combo: number): { cue: SfxCueId; event: FeedbackEventType };
```

默认数值（`auto` 分档）：

| 事件 | 档位 | 粒子 | 飘字 | 弹性 | 屏震（默认关） | 音效 | HUD/播报 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `correct`（首答） | medium | spark 10–20（默认 16）、360°、600ms | 600ms、上浮 44px、✓ +XP | ×1.14、210ms | trauma 0.35 / 10px | `correct` | 更新 XP/连击；播报节流 |
| `correct`（重试答对） | light | spark 8、600ms | 600ms、上浮 44px | ×1.10、180ms | trauma 0.18 / 4px | `correct`（gain ×0.8） | 更新进度 |
| `wrong` | light | 0（仅节点抖动 80ms + 高亮 120ms） | 600ms、上浮 36px、✗ 再想想 | ×0.94 回弹、180ms | 0 | `wrong` | 播报提示/剩余次数 |
| `hint` | light | 0 | — | — | 0 | `hint` | 提示区更新 + 读屏 |
| `reveal` | medium | ring 10、600ms | — | — | 0 | `reveal` | 揭示答案与解析 |
| `combo` 3/6/9 | medium | 16 / 24 / 32（重档 30–40） | 720/720/900ms、上浮 52/52/60px | ×1.14 / 1.14 / 1.18、210/210/250ms | 0.35 / 0.5 / 0.5；10/14/18px | `combo3/6/9` | 连击 Toast + 里程碑播报 |
| `levelUp` | heavy | confetti 32、720ms | 900ms、上浮 60px | ×1.18、250ms | 0.5 / 18px | `levelUp` | 等级 Toast + 播报「升级到 Lv.n」 |
| `star` | medium | spark 16、600ms | — | ×1.14、210ms | 0 | `star` | 结算内，不重复播报 |
| `badge` | heavy | spark 32、720ms | 900ms | ×1.18、250ms | 0.5 / 18px | `badge` | 徽章 Toast + 播报 |
| `pathComplete` | medium | spark 16、600ms | 720ms | ×1.14、210ms | 0 | `unlock` | 路径进度更新 + 播报 |
| `complete` / `resultsOpen` | heavy | confetti 40–60（首次结算一次）、1000ms | — | — | 0 | `resultsOpen` / `complete` | 结算覆盖层 + 播报 |
| `buttonPress` | light | 0 | — | ×1.05、120ms | 0 | `click` | — |
| `pageEnter` | light | 0 | — | — | 0 | `transition`（仅发生转场时） | 复用 `.plc-sr-status` |
| `chapter` | medium | 0 | — | — | 0 | `chapter` | 章节卡 + 播报 |
| `timerTick` / `timerEnd` | light / medium | 0 / 0 | — / — | — / — | 0 | `timerTick` / `timerEnd` | 最后 10 秒 tick |
| `guide` | light | 0 | — | ×1.06、140ms | 0 | `guide` | 气泡文本进读屏 |
| `skip` | light | 0 | — | — | 0 | `skip` | — |

- 三档粒子数（轻 6–8 / 中 10–20 / 重 30–40）默认取 8 / 16 / 32；同屏活跃粒子 ≤200、飘字 ≤12（由 `juiceFx` 池上限与 `FeedbackDirector` 丢弃策略共同保证）。
- `calm` 列：粒子 0、飘字改为 `static`（150ms 淡入淡出、不位移）、震屏 0、弹性 0；`off` 全部为 0 且不生成节点。
- 首反馈预算：`visualBudgetMs = 85`、`soundBudgetMs = 70`、`firstFeedbackBudgetMs = 100`，由 `FeedbackDirector` 在 dispatch 时打 `performance.mark('plc-feedback-start')`、在首帧 spawn 时打 `plc-feedback-visual`、在 `audioEngine.play` 调度时打 `plc-feedback-sound`，`?debug=perf` 下显示差值。

### 6.4 运行时模块与 `player.ts` 接入点

现有 `PresentationPlayer`（`src/runtime/player.ts:126`）关键结构（已核实）：`PlayerMountOptions` 41 行；`ActivePage` 50-55；`TransitionState` 57-67；`ui` 接口 69-99；字段 127-200；构造与 `RuntimeHooks` 209-221；`init()` 230-314；`buildDom()` 317-423；`bindUiEvents()` 425-483；`handleVisibilityChange` 597-600；`toggleMute` 602-612；`handleReducedMotionChange` 1024-1041；`updateAccessiblePageSummary` 1043-1073；`refreshVariableViews` 1204-1216；`resetVariables` 1218-1222；`setVariableDirect` 1224-1228；`getVariableValue` 1238-1242；`buildActive` 1244-1274；`wireSceneInteractions` 1276-1334；`finishActivation` 1336-1358；`deactivateCurrent` 1427-1435；`gotoPage` 1437-1500（`useTransition` 1453 行）；`prepareTransition` 1516-1542；`applyTransitionVisual` 1544-1665；`clearTransitionMasks` 1667-1683；`completeTransition` 1685-1707；`step` 1709-1726；`restart` 1728-1735；`resetPage` 1737-1744；`runActionList` 1844-1975；`isRenderIdle` 2081-2096；`pauseTickerForIdle` 2098-2108；`wakeTicker` 2110-2120；`handleTick` 2126-2147；`handleResize` 2149-2186；`handleKeyDown` 2188-2327（`if (this.pending) return;` 在 2240）；`handlePointerUp` 2334-2348；`destroy` 2350-2452；`mountPlayer` 2461-2465。

#### 6.4.1 `src/runtime/gameState.ts`

```ts
export interface QuestionRecord {
  nodeId: Id; pageId: Id; nodeType: 'quizChoice' | 'fillBlank' | 'sortable' | 'matching';
  attempts: number; bestAttempt: number; firstTryCorrect: boolean; hintsUsed: number;
  completed: boolean; revealed: boolean; score: number; xp: number; bestScoreFactor: number;
}
export interface GameSnapshot {
  score: number; combo: number; peakCombo: number; xp: number; level: number; levelProgress: number;
  requiredTotal: number; requiredCompleted: number; firstTryCorrect: number; firstTryAccuracy: number;
  hintsUsed: number; retryRecovered: number; stars: 0 | 1 | 2 | 3;
  badges: Id[]; pathDone: Id[]; pathTotal: number; elapsedMs: number;
  perNode: Record<Id, QuestionRecord>; wrongNodeIds: Id[];
}
export interface SessionSummary extends GameSnapshot { startedAt: number; endedAt: number; totalQuestions: number; }

export class GameSession {
  constructor(project: Project, settings: GameSettings, now?: () => number);
  /** 外部（视图）上报；内部按 questionSession 输出转为 GameEvent 并派发 */
  submitOutcome(input: { nodeId: Id; pageId: Id; nodeType: ...; correct: boolean; attempt: number; firstTry: boolean; hintsUsed: number; revealed: boolean; scoreWeight: number; scored: boolean }): GameEvent[];
  hintUsed(nodeId: Id): void;
  onPageEnter(pageIndex: number, page: Page): void;
  onPageLeave(pageIndex: number, page: Page): void;
  /** 订阅 GameEvent；返回取消订阅。注册顺序固定：HUD → FeedbackDirector → Guide → Results → 外部 */
  subscribe(listener: (event: GameEvent, snapshot: GameSnapshot) => void): () => void;
  snapshot(): GameSnapshot;
  summary(): SessionSummary;
  /** 只读变量（完整表见 §6.5.2）：game.score / combo / peakCombo / hintsUsed / xp / level / levelProgress / accuracy / answered / required / stars / pathDone / pathTotal / badges / elapsed / lastCorrect */
  readonlyValue(name: string): string | undefined;
  /** 重置：'all'（restart）或 'page'（resetPage 只清当前页题目记录，不清 XP/总分） */
  reset(scope: 'all' | { pageId: Id }): void;
  dispose(): void;
}
```

- 数据流（唯一权威）：视图判定 → `RuntimeHooks.reportOutcome` → `GameSession.submitOutcome` → 更新内部状态 → `dispatch(GameEvent)`（队列化、防重入）→ 按注册顺序通知 → `FeedbackDirector` / `HUD` / `Guide` / `Results` → `player.refreshVariableViews()`（让 `{{game.score}}` 文本与 `Condition` 同步）。
- 幂等与防重复计分：`QuestionRecord.completed` 一旦为 true，重做（`allowRetry`）只写 `bestAttempt` 之外的临时展示，不再加分/加 XP/改首答；`scored=false` 的节点只产生反馈事件、不进入 `requiredTotal` 与总分。
- 连击：`advanceCombo` 只在 `firstTry` 或重试答对时 +1；答错 `combo=0`；`comboMilestoneXp` 恰命中阈值才给 XP，且经 `clampComboXp` 封顶；跨页默认保留（`carryAcrossPages`）。
- 学习路径：页面进入时把 `learningPath.nodes` 中 `pageId === 当前页` 且该页必答节点全部完成的节点标为 `pathDone`，触发 `pathComplete`。
- 与现有变量互通：`getVariableValue`（`player.ts:1238-1242`）先查 `this.variables`，再查项目变量定义，最后 `if (name.startsWith('game.')) return this.gameState?.readonlyValue(name)`；`RuntimeHooks.getVariables` 构造的返回对象追加 `game.*` 只读键（`getVariables` 在 `player.ts:214-218`），这样 `interpolateText`（`src/shared/templateText.ts`）与 `evaluateCondition`（`player.ts:1746-1770`）无需改类型即可读取。`game.*` 为只读：`setVariableDirect` 对以 `game.` 开头的名字直接忽略并返回。

#### 6.4.2 `src/runtime/feedback.ts`（FeedbackDirector）

```ts
export interface FeedbackDeps {
  juice: JuiceFx;
  audio: AudioEngine;
  hud: ProgressHUD;
  announce: (text: string, priority?: 'polite' | 'assertive') => void;
  announceStatus: (text: string) => void;      // 写入 .plc-sr-hud（role=status）
  settings: { feedback: FeedbackSettings; sound: SoundSettings; classroom: ClassroomSettings };
  isReducedMotion: () => boolean;
  motionLevel: () => MotionLevel;
  onWake: () => void;
  viewResolver: (nodeId: Id) => NodeView | null;
  toDesignCoords: (clientX: number, clientY: number) => { x: number; y: number };
}
export class FeedbackDirector {
  constructor(deps: FeedbackDeps);
  /** 处理 GameEvent（只读，不改状态）；内部按配方入队 */
  dispatch(event: GameEvent, ctx?: { nodeId?: Id; x?: number; y?: number; source?: 'node' | 'page' | 'system' }): void;
  /** 每帧推进：释放到期的视觉/声音/播报项；返回是否有活动项（供 isRenderIdle） */
  advance(dtMs: number): void;
  isBusy(): boolean;
  clear(scope?: 'transient' | 'all'): void;     // 切页/重开调用
  setSettings(next: FeedbackDeps['settings'], level: MotionLevel): void;
  stats(): { particles: number; floatTexts: number; lastVisualMs: number | null; lastSoundMs: number | null; queue: number };
  dispose(): void;
}
```

- 通道节流与排序：同一 `nodeId + event` 100ms 内合并（`feedback.throttleMs`）；同一帧最多 1 个主事件进入视觉通道，连续同通道事件按 80–120ms 错峰；`sound` 在 dispatch 同帧调度（`audio.play(cue, { delayMs: 0.02 })`），保证 ≤70ms 出声；`a11y` 只对里程碑事件写 `.plc-sr-hud`，节流 ≥400ms。
- 位置：`ctx.x/y` 优先（指针/选项坐标换算到设计坐标）；否则取 `view.root` 在 `world` 内的全局中心（仿 `showHotspotTip` 2002-2056 的 `world.toLocal` 做法）。
- reduced-motion / 档位：`calm` 只用配方 `calm` 列；`off` 直接丢弃视觉与声音（保留 HUD 与读屏文本更新）。

#### 6.4.3 `src/runtime/juiceFx.ts`

```ts
export interface JuiceFxDeps {
  app: Application; world: Container; fx: Container;
  getStageTransform: () => { scale: number; offsetX: number; offsetY: number };
  canvas: { width: number; height: number };
  textures: TextureStore;
  governor: PerformanceGovernor;
  isCalm: () => boolean;
}
export class JuiceFx {
  constructor(deps: JuiceFxDeps);
  burst(x: number, y: number, spec: { kind: 'spark'|'confetti'|'ring'; count: number; spreadDeg: number; durationMs: number; colors?: string[] }): void;
  floatText(text: string, x: number, y: number, spec: { risePx: number; durationMs: number; color?: string; fontSize?: number }): void;
  elastic(nodeId: Id, view: NodeView | null, spec: { scale: number; durationMs: number }): void;
  flash(view: NodeView, color: string, durationMs: number): void;
  shake(trauma: number, maxOffsetPx?: number): void;
  advance(dtMs: number): void;
  isBusy(): boolean;
  active(): { particles: number; floatTexts: number; elastic: number; shake: boolean };
  clear(): void;
  dispose(): void;
}
```

- 层级：`init()` 中在 `world` 与 `tipLayer` 之间新增 `fxLayer`——`app.stage.addChild(this.world, this.fxLayer, this.tipLayer)`（现有 267-269 行改为 3 个参数）；`handleResize`（2154-2163）为 `fxLayer` 同步 `scale/position`（与 `tipLayer` 相同）。`fxLayer` 里的粒子/飘字使用设计坐标，不随 `world` 的屏震位移。
- 屏震：只改 `world.position`。`shake(trauma)`：`trauma = clamp(trauma, 0, 1)`，每帧 `shakeAmt = trauma² × 0.7`，`dx = maxOffsetPx × shakeAmt × sin(t × 1.7)`、`dy = maxOffsetPx × 0.8 × shakeAmt × sin(t × 2.3)`（`t` 为秒，按真实 dt 推进）；`trauma` 以 `decayPerSec`（默认 1.2/s）线性衰减；每帧写 `world.position.set(base.offsetX + dx, base.offsetY + dy)`（`base` 取 `getStageTransform()`，与 `handleResize` 写入的基准一致）；结束后不再写 `world.position`，由 `handleResize` 复位。默认 `feedback.screenShake.enabled = false`，不震 HUD、不震飘字、不做每答必震；`maxOffsetPx` 钳制 4–18。
- 弹性缩放：不改 `root.scale` 以免与 `PageAnimator` 的 `applyNodeState`（`viewUtils.ts:49-60`，每次 `root.scale.set(state.scaleX, state.scaleY)`）互相覆盖。在 `NodeView`（`runtime/types.ts:41-72`）增加可选 `fxScale?: number`，`applyNodeState` 改为 `root.scale.set(state.scaleX * fx, state.scaleY * fx)`（`fx = view.fxScale ?? 1`）；`JuiceFx.elastic` 只写 `view.fxScale`（曲线 `1 + (scale-1) × easeOutBack(1-t)`，180–250ms），结束时置回 1 并触发一次 animator 重新应用（通过 player 传入的 `reapplyNode(nodeId)` 回调调用 `PageAnimator` 对应节点刷新，或在 `advance` 里直接 `view.root.scale.set(lastScaleX * fx, lastScaleY * fx)`，二选一，推荐后者：`fxScale` 仍写入以便后续 animator 更新时衔接）。
- 粒子：每粒子是一个池化 `Sprite`，纹理来自 `TextureStore.getParticleTexture(kind, color)`（在 `src/runtime/textures.ts` 新增，仿 `rasterizeIcon` 21-35 的 Canvas 2D 绘制 + `CanvasSource` + `Texture` 与 `getIconTexture` 101-124 的缓存/去重/销毁逻辑；颜色先经 `normalizeHex` 小写）。池大小 220（200 活跃 + 20 余量），获取 O(1)；同屏活跃上限取 `min(200, feedback.particles.maxActive) × governor.getParticleFactor()`，满员时丢弃优先级最低的最旧粒子而不是扩容。粒子物理沿用第 02 轮调研：初速 200–400 设计 px/s（按画布短边/1080 缩放）、重力 600–1200 px/s²、阻尼 0.98/帧、旋转 ±180–360°/s、寿命 0.6–1.2s、末 25–30% 淡出（参数换算写入 `feedbackPresets` 与 `juiceFx` 常量）。
- 飘字：`Text` 池 16 个（`createText`，`draw.ts:125`），激活 ≤12；用 `String` 复用不用新建样式对象（改 `text`、`style.fill`、`alpha`、`position`）；600–900ms，上浮 44–60px（`easeOutCubic`），末 30% 淡出；`✓ +10` / `✗ 再想想` 形状 + 文案，不靠颜色单独传意。
- 闪色/高亮：只对目标节点做 80–120ms 描边/提亮（通过 `flash` 记录在 `juiceFx`，在 `applyNodeState` 之后叠加或使用 `view.content` 子层，不用 BlurFilter、不做全屏白闪）。
- 对象池销毁：`dispose()` 释放本层子对象，随后 `player.destroy`（2350-2452）末尾仍调用现有 `releaseSharedPixiPools()`（`pixiPools.ts:8-19`，当前在 2450 行）清空全局 `BigPool`/`TexturePool`。

#### 6.4.4 `src/runtime/audioEngine.ts`

```ts
export interface AudioEngineDeps {
  settings: SoundSettings; projectId: string; reducedMotion: () => boolean; projectionMode: () => boolean;
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null; // 缺省 window.localStorage，异常时内存降级
}
export class AudioEngine {
  constructor(deps: AudioEngineDeps);
  /** 在首次 pointerdown / keydown / touchend 调用；幂等、失败可重试 */
  unlock(): Promise<boolean>;
  isUnlocked(): boolean;
  play(cue: SfxCueId, opts?: { gain?: number; pitchSemitones?: number; delayMs?: number; priority?: 1 | 2 | 3 }): void;
  startMusic(): void; stopMusic(): void;
  setMuted(muted: boolean): void; isMuted(): boolean;
  setVolume(v: number): void; getVolume(): number;
  duck(amount: number, ms?: number): void; restore(): void;
  suspend(): void; resume(): void;             // 页面不可见/恢复
  now(): number; activeVoices(): number;
  dispose(): void;                             // close() 加 catch，清理节点
}
```

- 总线：`sfxBus(Gain 1.0) → master(Gain = volume × 0.6) → DynamicsCompressor(threshold −12, knee 20, ratio 8, attack 3ms, release 200ms) → destination`；`musicBus(Gain 0.12)` 独立接入 master；旁白/结算时 `duck(0.5, 50ms)`（−6dB，`setTargetAtTime` τ=0.05s）。
- 解析顺序：`cue 覆盖（sound.cues[cue]）` → 主题覆盖（`SFX_THEMES[theme]`，主题由 `game.theme.preset` 映射）→ `SFX_CUE_SPECS` 默认；`sound.enabled=false` 或未 `unlock` 时 `play` 静默 no-op（但记录 `stats` 便于 e2e）。
- 复音与节流：`maxVoices` 默认 12（`classroom.projectionMode` 时 8）；活跃 voice 记录 `{ nodes, priority, startedAt }`；满员时找 `priority` 最小、同优先级最旧的 voice，对其所有节点 `gain.cancelAndHoldAtTime(now)` + 60ms 淡出 + `stop(now + 0.06)`（不直接 `cancelScheduledValues`）；同 cue 间隔 < `throttleMs`（40ms）跳过；每 1s 最多 3 个 one-shot；同一 cue 连续 >10 次/分自动 −3dB。
- 随机化：`jitterSemitones`（默认 0–2）用 `freq × 2^(rand/12)`；`pitchSemitones` 覆盖（如连击递增）。
- 解锁：`unlock()` 创建/ `resume()` 单例 `AudioContext`（`window.AudioContext || webkitAudioContext`，不存在则 no-op）；`pointerdown`/`keydown`/`touchend` 任一成功即解绑，失败保留重试；`navigator.getAutoplayPolicy?.('audiocontext') === 'disallowed'` 或 `state === 'suspended'` 时保持未解锁状态，后续手势再尝试。
- 偏好：`localStorage` 键 `pixi-lowcode:audio:v1:<projectId>` 存 `{ muted, volume }`；读取与写入均 try/catch，不可用时退化为内存字段（`storageFallback` 语义与 `src/lib/storage.ts` 一致，不引新依赖）。默认值：`muted = sound.mutedByDefault`，`volume = sound.volume`。
- 不 import `pixi.js`；`window.AudioContext` 等类型由 `lib: DOM` 提供。

#### 6.4.5 `src/runtime/transitions.ts`

```ts
export interface TransitionRequest {
  old: ActivePage | null; next: ActivePage; config: PageTransition; page: Page; pageIndex: number;
  motionLevel: MotionLevel; reducedMotion: boolean;
}
export class TransitionDirector {
  constructor(deps: {
    world: Container; root: HTMLElement; getStageTransform: () => { scale: number; offsetX: number; offsetY: number };
    onWake: () => void; onActivated: (next: ActivePage) => void; onCleared: (old: ActivePage | null) => void;
    announce: (text: string) => void; audio: AudioEngine; chapterHost: HTMLElement;
  });
  /** 开始转场：准备遮罩、首帧视觉、章节卡；返回是否进入了转场态（false = 调用方直接切页） */
  begin(req: TransitionRequest): boolean;
  /** 每帧推进；内部更新 next/old animator、过渡视觉与章节卡，完成时回调 onActivated */
  advance(dtMs: number): void;
  /** 用户跳过：≥300ms 后可跳；立即落终态、恢复输入、回调 onActivated */
  skip(): boolean;
  canSkip(): boolean;
  /** 被新的 gotoPage 打断：立即结束且不激活，释放旧页 */
  interrupt(): void;
  isActive(): boolean;
  activeElapsed(): number;
  dispose(): void;
}
```

- 迁移：把 `player.ts` 的 `TransitionState`（57-67）、`prepareTransition`（1516-1542）、`applyTransitionVisual`（1544-1665）、`clearTransitionMasks`（1667-1683）、`completeTransition`（1685-1707）迁入本模块；`player.ts` 保留 `pending` 门控字段与 `gotoPage` 的编排骨架（1437-1500），把「useTransition」判定（1453 行）改为 `this.transitions.begin({...})`。迁移后 `handleTick` 的 `if (this.pending)` 分支改为 `this.transitions.advance(dt)`。
- 语义时长与退出比例：`total = max(1, config.duration)`（`none` 或 `duration<=0` 不做）；`exitRatio = clamp(config.exitRatio ?? TRANSITION_SPECS[type].exitRatio, 0.25, 0.4)`；旧页退出进度 `pOld = ease(exitEasing, clamp(t / exitRatio))` 在 `t ∈ [0, exitRatio]` 完成；新页进入进度 `pNew = ease(enterEasing, clamp((t - exitRatio × 0.5) / (1 - exitRatio × 0.5)))`。`fade`：旧页 `alpha = 1 - pOld`，新页 `alpha = pNew`；`slide/push`：旧页位移 `-width × pOld`（按方向），新页位移 `width × (1 - pNew)`；`zoom/flip/cube`：沿用现有 centered 变换，缩放/旋转拆成 old 退出与新入两段；`wipe/circle/blinds`：旧页不动，新页遮罩按 `pNew` 展开（遮罩在 `prepare` 预建一次，不重建）；`chapter`：转场本体按 `fade` 处理（新页从 0.15→1 在最后 60% 淡入），另叠加 DOM 章节卡。
- 跳过与中断：`skipAfterMs = 300`；`handleKeyDown`（2188）在 `if (this.pending) return;`（2240）之前插入：`if (this.pending && this.transitions.canSkip() && (event.key === 'Escape' || event.key === ' ' || event.key === 'Enter')) { event.preventDefault(); this.transitions.skip(); return; }`；`step()`（1709）与 `gotoPage`（1437）里原来的 `if (this.pending) this.completeTransition(false)` 改为 `this.transitions.interrupt()`。跳过时立即写终态并 `onActivated`，保证「可中断、可跳过、跳过必恢复输入、焦点与计时」。
- 章节过场（R6）：`config.type === 'chapter'` 且 `page.chapter` 存在且 `page.chapter.enabled !== false` 时，`begin` 渲染 `.plc-chapter`（在 `ui.root` 内，`z-index: 46`；`aria-hidden="true"`，同时用 `.plc-sr-hud` 播报「第 2 章 光反应」）。总时长 = `PageTransition.duration`（chapter 默认 480ms，`TRANSITION_SPECS.chapter.defaultDurationMs`）+ `Page.chapter.holdMs`（默认 600ms，[0, 2000]），默认合计 1080ms。时间线：卡片进入 280ms `easeOutBack`（y+24→0、scale 0.96→1）→ 停留至 `holdMs` 结束 → 退场 220ms `easeInCubic`；`skipAfterMs = 300`（≥300ms 后 Esc / Space / Enter 可跳过并落终态）。**同一 chapter 页只播一次**（会话内 `seenChapterPages` 记录已播页：再次进入或回看同页不显示章节卡，仅按普通转场切页，重看不重播）。降级：`calm` → 显示静态章节卡（无位移 / 缩放 / 无动画），停留 `holdMs`，可按任意键 / 点击立即跳过；`off` → 不显示章节卡、0ms 直接切页；`full` / `auto`（系统未 reduce）→ 转场 480ms + 停留 `holdMs`（600ms）后可跳过 / 自动进入。章节卡显示「index / total」+ 标题 + 副标题，标题字号 ≥32 设计 px。
- 转场期间：旧页 `animator` 不参与 `advance`（现状）；新页 `next.animator.start()` 与 `notifyEnter()` 保持现状（1479-1480 转场分支、1495-1496 直接切页分支）。转场结束时 `onActivated(next)` 复用 `finishActivation`（1336），同时 `transitions` 释放旧页 scene（现状 `old.scene.destroy()` 1492/1699）。

#### 6.4.6 `src/runtime/hud.ts`（ProgressHUD，DOM 覆盖层）

```ts
export class ProgressHUD {
  constructor(deps: { host: HTMLElement; settings: HudSettings; game: GameSettings; theme: ThemeSettings;
    onOpenResults: () => void; onToggleMute: () => void; isMuted: () => boolean; gameEnabled: boolean; });
  update(snapshot: GameSnapshot, reason: 'init' | 'answer' | 'levelUp' | 'combo' | 'page' | 'reset'): void;
  setPage(pageIndex: number, page: Page | undefined): void;     // 更新学习路径当前节点与显隐
  toast(kind: 'combo' | 'levelUp' | 'badge' | 'path', text: string): void;
  advance(dtMs: number): void;                                  // 驱动数字滚动与临时高亮（也可用内部 rAF）
  isBusy(): boolean;
  setScale(scale: number): void;                                // handleResize 时写 --plc-hud-scale
  reset(): void;
  dispose(): void;
}
```

- DOM 结构（由 `hud.ts` 在 `this.ui.root` 内创建，不放进 `.plc-input-layer`，因为填空题视图会用 `--plc-overlay-host` 定位它）：`.plc-hud` > `.plc-hud-xp`（`.plc-hud-level` 徽章 + `.plc-hud-bar[role=progressbar]` + `.plc-hud-xp-num`）、`.plc-hud-combo`、`.plc-hud-score`、`.plc-hud-path`（5–7 个 `.plc-hud-dot` 或 3–4 段章节条 + 「已完成 x / y」文字）、`.plc-hud-toast`、`.plc-hud-settings`（可选：打开结算 `R` 按钮、静音按钮）。`pointer-events: none`，只有内部按钮单独 `pointer-events: auto`；`.plc-blank-active`（空白屏）时整体隐藏。
- 开场目标卡（`hud.goalCard`，R14）：`enabled = true` 时仅在**首个非封面页**以 `.plc-hud-goal` 块显示 `title` / `points`（≤3 条）/ `minutes` / `rewardPreview`，≤1 屏、一屏内可跳过（Esc / 点击「开始」/任意键，点击后写会话内 `goalSeen` 不再显示），不遮挡主 CTA；`enabled = false` 时不创建该 DOM。
- 层级：`.plc-hud { z-index: 30 }`（现有：progress 20、notes 37、controls 40、preview-exit 46、overlay 50、ended 65，见 `styles.ts` 37/61/123/173/342/444 行）；不遮挡底部控制条（`top: calc(12px + env(safe-area-inset-top))`，`left/right: calc(16px + env(safe-area-inset-left/right))`）。
- 缩放与字号：`setScale(clamp(0.75, stageTransform.scale, 1.5))` 写 CSS 变量 `--plc-scale`；关键数字 28–32 设计 px、XP 条高 16–20、宽 280–360、Lv 徽章 40–44、标签 18–20；1280×720 下关键数字 ≥18px，投影模式（`classroom.projectionMode`）关键字号 ×1.15。
- 动效：条填充 320ms `easeOutCubic`（`transform: scaleX`）；数字滚动时长由 `xpRollDurationMs(gain)` 给出（0.35 + 0.22·log10(max(1,gain)) 秒，封顶 1.8s），`font-variant-numeric: tabular-nums`；跨级时等级徽章 `1→1.12→1` 180–240ms，1 秒内最多 1 次；进度条只增不减；事件后 ≤300ms 内更新。
- 无障碍：`.plc-hud-bar` 带 `role="progressbar" aria-valuemin="0" aria-valuemax={xpForNext} aria-valuenow={xpIntoLevel} aria-valuetext="Lv.3，320 / 450 经验"`；HUD 文字用 `aria-hidden="true"`（避免读屏逐帧读数字），里程碑改由独立的 `.plc-sr-hud`（`role="status" aria-live="polite" aria-atomic="true"`，初始即存在于 DOM）播报；只在升级、连击 3/6/9、进度跨 25/50/75/100%、徽章、结算打开时更新 1–2 句并节流 ≥400ms（「升级到 Lv.3，当前 320 经验」「已完成 6/8，首次正确率 83%」），不播报滚动帧。
- 减少动效：`calm`/`off` 下数字直接落到最终值，条不做过渡（CSS `@media (prefers-reduced-motion: reduce)` 已有全局 `transition: none !important`，另在 `.plc-root[data-motion="calm"]` 下同样关闭）。

#### 6.4.7 `src/runtime/results.ts`（结算四幕覆盖层）

```ts
export interface ResultsCallbacks { onRestart: () => void; onNextPage: () => void; onClose: () => void; announce: (text: string) => void; }
export class ResultsOverlay {
  constructor(deps: { host: HTMLElement; callbacks: ResultsCallbacks; audio: AudioEngine; juice: JuiceFx; mood: () => MotionLevel; celebrateOnce: () => boolean; });
  open(input: SessionSummary, settings: ResultsSettings, opts?: { reason: 'auto' | 'manual' | 'page' | 'end' }): void;
  advance(dtMs: number): void;
  /** 跳过剩余幕：直接展示最后一幕（CTA）；返回是否已处于可跳过状态 */
  skip(): boolean;
  isOpen(): boolean;
  isSkippable(): boolean;
  close(): void;
  dispose(): void;
}
```

- 结构：`.plc-results.plc-hidden`（`role="dialog" aria-modal="true" aria-labelledby="plc-results-title"`）；进入时 `clearAutoAdvance()`、暂停页面翻页键、记住 `document.activeElement`，聚焦 CTA；关闭恢复焦点到 `.plc-root`。遮罩纯色 `rgba(4,10,11, scrimAlpha)`，**不用 `backdrop-filter`**（避免全屏模糊；现有 `.plc-overlay` 441-452 的 `backdrop-filter` 不复制到结算层）。层级 `z-index: 68–70`（高于 `.plc-ended` 的 65）。
- 四幕（默认 `acts` 合计 6000ms，范围 4000–8000ms）：① `report`（2200ms）：总 XP / 首次正确率 / 最高连击 / 用时 4 张统计卡 + 错题回顾 3–5 条（`showWrongList`，固定在第 1 幕 `report`，可展开全部，R5）；② `stars`（1400ms）：星级逐颗节奏统一为「单颗 pop 220ms、间隔 300ms」（R5；3 颗起 0 / 300 / 600ms），逐颗 `star` 音；同时显示徽章（每枚 280ms 依次亮起，最多 8 枚）；③ `xp`（1500ms）：XP 数字按 `xpRollDurationMs(summary.xp)` 滚动、等级环/条填充；④ `cta`（900ms）：唯一主按钮（`ctaText`，默认「再挑战一次」→ `onRestart`；`nextPage` → 下一页；`none` → 关闭）。
- 跳过与自动触发：`open` 后 300ms 起 `isSkippable() === true`；Esc / Space / Enter / 点击遮罩 → `skip()` 到 CTA（再次 Enter 触发 CTA）；`trigger='end'` 时由 `finishActivation` 在进入末页后检查：`delayMs`（600）到点且 `requiredCompleted >= 1` → 打开；`autoOpenOnce` 每课只自动打开一次；也可用 `R` 键或 `Page.gameHooks` 手动打开。**全屏庆祝（R4）**：`juice.burst` confetti 40–60、1000ms，每课最多一次、首次打开结算时播放、不设星级门槛（`celebrateOnce()`）；再次打开（如按 `R` 重开）不播全屏彩纸。
- 可访问性：打开时向 `.plc-sr-hud` 播报「本课完成：得分 860，首次正确率 83%，2 星，获得 2 枚徽章」；四幕内容全部在 DOM 中（读屏可读，`aria-live` 不逐字更新）；CTA 触控高度 ≥48px；数字均带文字标签，不靠颜色传意。
- 结算数据只读自 `GameSession.summary()`，不写回项目变量（如需外部使用，模板可通过 `game.*` 只读变量在别处插值）。

#### 6.4.8 `src/runtime/guide.ts`（GuideDirector）

```ts
export class GuideDirector {
  constructor(deps: { layer: Container; textures: TextureStore; getStageTransform: () => { scale: number; offsetX: number; offsetY: number };
    announce: (text: string) => void; audio: AudioEngine; isCalm: () => boolean; onWake: () => void;
    nextButtonHost: HTMLElement; onStepChange: (index: number, total: number) => void; });
  enterPage(page: Page, ctx: { pageIndex: number; game: GameSettings; isFirstVisit: boolean }): void;
  /** 页面内事件触发：click(nodeId) / afterAnswer(correct) / manual */
  notify(kind: 'click' | 'answer', payload: { nodeId?: Id; correct?: boolean }): void;
  say(step: GuideStep): void;
  next(): boolean;           // 手动推进 / 跳过当前气泡
  dismiss(): void;           // 关闭本页全部引导
  advance(dtMs: number): void;
  isBusy(): boolean;
  setCalm(calm: boolean): void;
  clear(): void;
  dispose(): void;
}
```

- 引导层：`init()` 在 `world`/`fxLayer` 之上、`tipLayer` 之下增加 `guideLayer`（与 `fxLayer` 同样同步 `handleResize` 的缩放与偏移）；角色 = 圆形底（theme.accent）+ `textures.getIconTexture(avatar, '#FFFFFF', 2, size)`（`textures.ts:101`，emoji 则用 `createText` 绘制，字体 `"Segoe UI Emoji", "Apple Color Emoji", sans-serif`）；气泡 = `Graphics` 圆角矩形（`roundRectPath`，`draw.ts:60`）+ `createText`（`wrap`、`maxWidth`、行高 1.35），尾巴指向角色；每行 ≤18 字、≤3 行、≤54 字（校验在 `validation` 与编辑器提示）。
- 打字机（R7）：按 `game.guide.typingSpeed` = **28 字/秒（≈36ms/字）**逐字（0–60；0 = 关闭逐字，直接全显），每句 ≤54 字（每行 14–18 字 × 最多 3 行）；`calm`/`off` 不逐字、直接全显。
- 步骤触发与停留（R7）：`enterPage` 收集 `page.guide ?? game.guide` 中 `trigger.kind === 'pageEnter'` 的步骤入队；`click`/`afterAnswer`/`afterMs` 由 `player` 在交互与答对答错后调用 `notify`；每步显示后：`autoAdvanceMs === 0`（默认）时等待手动（键盘 Enter/Space 或点击 `.plc-guide-next` 按钮，按钮 ≥44px 且 `focus-visible` 可见；也可 `Esc` 关闭），`autoAdvanceMs > 0` 时停留 `guideAutoMs(text, autoAdvanceMs) = 1000 + 220 × 字数` ms 后自动进入下一步；`skippable` 时右上 × 与 `Esc`/`S` 跳过；`once` 的步骤记入会话内 `seenSteps`，本课不再重复。
- 减少动效：`calm` 下气泡与角色只做 150ms 淡入、无弹跳；`off` 下直接显示静态气泡。
- 读屏：气泡文本写入 `.plc-sr-hud`（`role=status`，带「引导：…」前缀），并通过 `onStepChange` 同步 DOM 按钮文案「下一步（2/5）」。
- 与现有 `showHotspotTip`（2002-2076）的关系：两者可共存但不同层；引导气泡不抢 `tipLayer`，避免热点提示清空 `tipLayer` 时把引导一起清掉。

#### 6.4.9 `src/runtime/perf.ts`（PerformanceGovernor）

```ts
// PerfTier / PerfSettings / PerfInitialTierRules 已在 §6.2.1 定义（src/shared/types.ts）
import type { PerfSettings, PerfTier } from '../shared/types';

export interface PerfSnapshot {
  fps: number; avgFrameMs: number; p95FrameMs: number; tier: PerfTier;
  resolutionScale: number; particleFactor: number; floatTextFactor: number;
  maxFps: number; filtersDisabled: boolean;
  activeParticles: number; activeFloatTexts: number; activeVoices: number;
  lastFeedback: { visualMs: number | null; soundMs: number | null } | null;
  lowFpsMs: number; highFpsMs: number; frames: number; visibility: 'visible' | 'hidden';
}
export class PerformanceGovernor {
  constructor(deps: { app: Application; settings?: Partial<PerfSettings>; initialTier?: PerfTier; debug: boolean;
    onTierChange: (tier: PerfTier, snap: PerfSnapshot) => void; onWake: () => void; });
  /** 每帧调用：返回钳制后的 dt（0..100ms）；内部采样真实帧间隔 */
  sample(dtMs: number, rawDeltaMs: number): number;
  getTier(): PerfTier;
  forceTier(tier: PerfTier): void;
  getResolutionScale(): number;    // tier0: 1; tier1: 0.85; tier2: 0.7; tier3: 0.7（乘基础分辨率，§7.5 / R10）
  getParticleFactor(): number;     // tier0/1: 1; tier2: 0.6; tier3: 0.35
  getFloatTextFactor(): number;    // tier0/1: 1; tier2: 0.75; tier3: 0.5（§7.5；tier3 飘字上限 12×0.5=6）
  getMaxFps(): number;             // tier0..2: 0（不限）; tier3: 30
  filtersDisabled(): boolean;      // 仅 tier3: true（filtersDisabledFromTier = 3）
  setProjectionMode(on: boolean): void; // 投影模式：粒子上限 ×0.6（不降档）
  onVisibility(hidden: boolean): void;
  snapshot(): PerfSnapshot;
  dispose(): void;
}
```

- 参数来源（R10）：`PerfSettings`（§6.2.1，`game.perf`）提供全部默认值——`windowFrames=60`、`sampleEveryFrames=30`、`degradeSustainMs=2000`、`recoverSustainMs=5000`、`tierChangeCooldownMs=2000`（§7.5「两次档位变化间隔 ≥2s」）、`avgDegradeMs=14`、`p95DegradeMs=16`、`avgRecoverMs=11`、各档系数与 `initialTierRules`；构造参数 `settings?: Partial<PerfSettings>` 仅供测试 / 嵌入覆盖，`?perf=` 与 `?debug=perf` 只影响初始档位与调试显示。
- 采样：保留 `handleTick`（2126-2147）现有 `Math.min(100, Math.max(0, deltaMS || 16.67))` 钳制；`PerformanceGovernor.sample` 用 `performance.now()` 真实间隔（不受 `maxFPS` 影响）维护 60 帧滑动窗口，计算 avg 与 P95（复用一个预分配数组，零分配）。
- 阈值与滞回：**降级**——连续 2s（`degradeSustainMs`）内 `avg > 14ms` 或 `P95 > 16ms` → `tier = min(3, tier + 1)`；**回升**——连续 5s（`recoverSustainMs`）`avg < 11ms` → `tier = max(0, tier - 1)`；两次档位变化至少间隔 2s（`tierChangeCooldownMs`，滞回避免抖动）。降级顺序固定三档、不跳档：tier 1 → 渲染分辨率 ×0.85（`renderer.resize(w, h, baseResolution × 0.85)` 由 player 回调执行并重算 `stageTransform`）；tier 2 → 分辨率 ×0.7、粒子上限与单次爆发 ×0.6、飘字上限 ×0.75（`projectionMode` 下粒子再 ×0.6）；tier 3 → 粒子 ×0.35、飘字上限 ×0.5、关闭动态滤镜（`viewUtils.ts:69-110` 的 `applyFilters` 跳过 Blur/ColorMatrix，`visuals.filtersAttached` 置 false）、`app.ticker.maxFPS = 30`。`getResolutionScale` / `getParticleFactor` / `getFloatTextFactor` / `getMaxFps` / `filtersDisabled` 与 §7.5 的 tier 表逐项一致：分辨率 tier0 1、tier1 0.85、tier2 0.7、tier3 0.7；粒子 tier0/1 1、tier2 0.6、tier3 0.35；飘字 tier0/1 1、tier2 0.75、tier3 0.5；`maxFps` tier0–2 0、tier3 30；`filtersDisabled` 仅 tier3 true。
- 初始档位与调试（R10）：低端识别 `navigator.hardwareConcurrency <= 4` 或 `navigator.deviceMemory <= 4` 或 `navigator.connection?.saveData === true` → 初始 tier 2；`?perf=low` → 初始 tier 2 **且 `maxFPS = 30` 从一开始生效**（不等待降级）；`?perf=high` → 强制 tier 0；玩家可 `window.__plcPerf.forceTier(n)`。`?debug=perf` 时在 `ui.root` 追加 `.plc-perf-hud`（`z-index: 72`，等宽字体：fps / avg / p95 / tier / 活跃粒子 / 飘字 / 活跃复音 / 首反馈 visual·sound ms / 本页入场总时长 / 最大转场时长 / 当前页循环数）；同时始终挂载 `window.__plcPerf = { snapshot, forceTier, reset }`（供 e2e 与验收脚本读取，不影响常规 UI）。
- 生命周期：`init()` 构造；`handleTick` 开头 `const dt = this.perf.sample(rawDelta, rawDelta)`；`onTierChange` 回调由 player 处理分辨率/滤镜/`maxFPS`；`handleVisibilityChange`（597-600）调用 `perf.onVisibility(hidden)`（隐藏时暂停 ticker 与音频，可见时若 `isRenderIdle()` 为 true 则保持暂停）；`destroy` 时 `dispose` 并删除 `window.__plcPerf`（仅在归属本实例时）。

#### 6.4.10 生命周期矩阵（into `player.ts`）

| 时机 | player 现有位置 | 新增调用 |
| --- | --- | --- |
| 构造 | `constructor` 202-222 | 不创建 DOM/Pixi；仅保存 `project.settings.game` |
| `init()` | 230-314，267-269 建 `world`/`tipLayer` | 在 `app.stage.addChild` 处改为 `world, fxLayer, guideLayer, tipLayer`；构造 `TextureStore` 已有（207）；构造 `AudioEngine`、`JuiceFx`、`PerformanceGovernor`、`GameSession`（仅 `game.enabled`）、`FeedbackDirector`、`ProgressHUD`、`ResultsOverlay`、`GuideDirector`、`TransitionDirector`；绑定解锁手势（`pointerdown`/`keydown`/`touchend`，once 失败可重试） |
| `buildDom()` | 317-423 | `hud`/`results` 自建 DOM（不塞进 `innerHTML` 模板，避免大字符串难维护）；`hasAudio`（`buildDom()` 第 321 行声明、361 行用于静音按钮渲染）改为 `hasAudio || (game?.enabled && game.sound.enabled)`；`srStatus` 之外新增 `.plc-sr-hud`（`#plc-sr-hud`） |
| 进入页面 | `finishActivation` 1336-1358 | 顺序：`transitions` 已完成 → `gameState.onPageEnter` → `hud.setPage/update` → `guide.enterPage` → `results.onPageEnter`（检查 `trigger='end'`）→ `feedback.dispatch('pageEnter')`；`updateAccessiblePageSummary` 保持 |
| 离开页面 | `deactivateCurrent` 1427-1435 | `feedback.clear('transient')`、`guide.clear()`、`gameState.onPageLeave`、`hud` 隐藏本次 Toast；`results` 保持（若打开则由用户关闭） |
| 转场 | `gotoPage` 1437-1500；`prepareTransition` 1516-1707 | 改由 `TransitionDirector.begin/advance/skip/interrupt` 接管；`openDirectory`/`step` 同路径不受影响 |
| 每帧 | `handleTick` 2126-2147 | `perf.sample` → `transitions.advance` 或 `animator.advance` → `feedback.advance` → `guide.advance` → `hud.advance`（若用 rAF 可不放这里）→ `updateTipAnim` → idle 判定（计入 `feedback.isBusy()`、`juice.isBusy()`、`guide.isBusy()`、`hud.isBusy()`） |
| 重置 | `restart` 1728-1735 / `resetPage` 1737-1744 | `restart`：`gameState.reset('all')`、`hud.reset()`、`results.close()`、`guide.clear()`、`feedback.clear('all')`、`audio.stopMusic()`；`resetPage`：`gameState.reset({ pageId })`、`hud.update(snapshot,'reset')` |
| 可见性 | `handleVisibilityChange` 597-600 | `perf.onVisibility(hidden)`、`audio.suspend()/resume()`、隐藏时 `app.ticker.stop()`（记录 `hiddenPaused`），可见时若 `!isRenderIdle()` 再 `wakeTicker()` |
| 减少动效 | `handleReducedMotionChange` 1024-1041 | 计算 `motionLevel = resolveMotionLevel(game.motion, reduced, userOverride)`；`feedback.setSettings`、`guide.setCalm`、`hud` 切 `data-motion` 属性；`calm` 时若有 pending 转场按 150ms fade 完成，`off` 时直接完成 |
| 键盘 | `handleKeyDown` 2188-2327 | 2240 之前插入转场跳过；Escape 分支最前面检查 `results.isOpen()`（`skip()` 或 `close()`）；新增 `m` 静音、`r` 打开结算、`s` 跳过当前转场/引导；`isNativeActivationTarget`（2201）与 `isTextInputTarget`（108-114）保持优先 |
| 静音 | `toggleMute` 602-612 | 改为 `audio.setMuted(next)`（持久化）并更新按钮 `aria-pressed`、图标、`.plc-btn-active` |
| 尺寸变化 | `handleResize` 2149-2186 | 为 `fxLayer`/`guideLayer` 同步 `scale/position`；`hud.setScale(scale)`；`perf` 分辨率变化后重算 |
| 销毁 | `destroy` 2350-2452 | 在 `textures.dispose()`（2427 行）之前依次 `results.dispose()`、`hud.dispose()`、`guide.dispose()`、`feedback.dispose()`、`juiceFx.dispose()`、`transitions.dispose()`、`audioEngine.dispose()`、`perf.dispose()`、`gameState.dispose()`；移除解锁手势监听；`releaseSharedPixiPools()`（2450 行）保持 |
| 导出模式 | `export-entry.ts:53-69` `boot()` | 无需专门分支：`normalizeProject` 已处理 `game`；`previewMode:false`；`?debug=perf`/`?motion`/`?perf` 由 player 读 `location.search` |

- **数据流（答对一次）**：选项 `pointertap` → `quizView.evaluate()` → `QuestionSession.submit(true)` → `hooks.reportOutcome({nodeId, correct:true, attempt:1, firstTry:true, hintsUsed:0, revealed:false, scoreWeight, scored})` → `GameSession.submitOutcome()` 更新 `QuestionRecord`/连击/XP/等级/路径 → `GameSession` 发出 `questionCorrect`（可能紧跟 `comboMilestone`、`levelUp`、`pathComplete`）→ 监听顺序：`HUD.update(snapshot)`（条/数字/Toast，DOM 更新 ≤300ms）→ `FeedbackDirector.dispatch`（配方：弹性 ×1.14 作用到选项行 view + 飘字「+XP」+ 16 粒子 + `correct` 音效 + 播报）→ `GuideDirector.notify('answer')` → `ResultsOverlay`（若同时是末页则排队）→ `player.refreshVariableViews()`（`{{game.score}}` / 条件交互）→ `wakeTicker()`。

### 6.5 事件与钩子

#### 6.5.1 `GameEvent` 列表（`src/shared/types.ts` 或 `gameState.ts` 导出，全部为普通可序列化对象）

```ts
export type GameEvent =
  | { type: 'pageEnter'; pageIndex: number; pageId: Id }
  | { type: 'pageLeave'; pageIndex: number; pageId: Id }
  | { type: 'questionAttempt'; nodeId: Id; pageId: Id; nodeType: QuestionNodeType; correct: boolean; attempt: number; firstTry: boolean; elapsedMs: number }
  | { type: 'questionCorrect'; nodeId: Id; pageId: Id; attempt: number; firstTry: boolean; points: number; xp: number; combo: number }
  | { type: 'questionWrong'; nodeId: Id; pageId: Id; attempt: number; attemptsLeft: number; hintTier: number; hintText: string | null }
  | { type: 'questionHint'; nodeId: Id; tier: number; text: string }
  | { type: 'questionReveal'; nodeId: Id; pageId: Id; answer: string; explanation: string }
  | { type: 'comboMilestone'; combo: number; tierIndex: number; multiplier: number; xpBonus: number }
  | { type: 'levelUp'; from: number; to: number; level: number; xp: number }
  | { type: 'badgeEarned'; badgeId: Id; name: string }
  | { type: 'pathNodeComplete'; nodeId: Id; index: number; total: number }
  | { type: 'starEarned'; stars: 0 | 1 | 2 | 3 }
  | { type: 'buttonPress'; nodeId: Id; pageId: Id }
  | { type: 'reveal'; nodeId: Id }                 // 翻牌、热点、标签页等“揭晓”类动作
  | { type: 'timerTick'; nodeId: Id; remainingMs: number }
  | { type: 'timerEnd'; nodeId: Id }
  | { type: 'transitionStart'; from: number; to: number; transitionType: TransitionType }
  | { type: 'transitionEnd'; to: number }
  | { type: 'chapter'; pageId: Id; index: string; title: string }
  | { type: 'guideSay'; stepId: Id; text: string }
  | { type: 'resultsOpen'; summary: SessionSummary }
  | { type: 'resultsSkip'; act: ResultsActId }
  | { type: 'sessionEnd'; summary: SessionSummary };
```

- 产生者：`GameSession` 自己发出 `pageEnter/pageLeave/question*/comboMilestone/levelUp/badgeEarned/pathNodeComplete/starEarned/resultsOpen/sessionEnd`；`player` 与视图发出 `buttonPress`/`reveal`/`timerTick`/`timerEnd`/`transitionStart`/`transitionEnd`/`chapter`/`guideSay`/`resultsSkip`，经 `GameSession.dispatch` 统一进入队列（保证顺序与订阅者一致）。
- **订阅顺序**：`player.init()` 中按固定顺序注册：① `ProgressHUD`（先刷新数值，保证后续反馈读取的是新快照）→ ② `FeedbackDirector`（视觉/声音/播报）→ ③ `GuideDirector` → ④ `ResultsOverlay` → ⑤ 外部（`Page.gameHooks` 执行器、`window.__plcGame` 调试监听）。`GameSession.subscribe` 用数组保存，顺序即注册顺序。
- **重入保护**：`GameSession` 内部 `queue: GameEvent[]` + `draining: boolean`；`dispatch(evt)` 若 `draining` 为 true 则只入队并返回；否则入队后循环出队通知；单次 drain 最多处理 64 个事件（超出丢弃并记 `console.warn` 一次，防止模板写出自激钩子）；监听器内抛异常逐个 try/catch，不影响其他监听器。同一 `nodeId` 的 `questionCorrect` 在同一 drain 内只允许一次（由 `QuestionRecord.completed` 拦截，重复提交返回 `ignored`）。`FeedbackDirector.dispatch` 自身另有 100ms 同交互节流。
- `Page.gameHooks` 执行器：每条 hook 在对应 `GameEvent` 之后执行，先 `evaluateCondition`（复用 `player.ts:1746-1770`），再 `runActionList(hook.actions, ...)`（复用 `1844-1975`，自带 `pageGeneration` 链保护）；执行期间若触发新的 `gotoPage`，按现有动作链语义自然中断。`GameHook` 在 `validation.ts` 用 `normalizeActions` 规范化（`MAX_ACTION_DEPTH = 4`，`validation.ts:301`）。`GameHook.event` 的 5 个取值与 `GameEvent` 的对应关系：`correct` ← `questionCorrect`、`wrong` ← `questionWrong`、`levelUp` ← `levelUp`、`sessionEnd` ← `sessionEnd`、`pathComplete` ← `pathNodeComplete`（钩子沿用短名，`GameEvent` 名以本节上表为准）。

**`RuntimeHooks.reportOutcome` 定义**（`src/runtime/types.ts:11-26` 修改）：`RuntimeHooks` 新增可选方法 `reportOutcome?`，视图在 `QuestionSession` 产生终态输出时调用，由 `player` 转交 `GameSession.submitOutcome`（§6.4.1）：

```ts
export type QuestionNodeType = 'quizChoice' | 'fillBlank' | 'sortable' | 'matching';
export interface OutcomeReport {
  nodeId: Id; pageId?: Id; nodeType?: QuestionNodeType;
  correct: boolean; attempt: number; firstTry: boolean;
  hintsUsed: number; revealed: boolean;
  scoreWeight?: number;   // 缺省取 behavior.scoreWeight / scoring.defaultWeight
  scored?: boolean;       // 缺省取 behavior.scored
}
// src/runtime/types.ts：
// export interface RuntimeHooks {
//   /* ……现有字段不变…… */
//   reportOutcome?(report: OutcomeReport): void;
// }
```

#### 6.5.2 与现有交互 / 条件 / 变量的互通

1. **不改 `Action` 联合**：新增能力全部通过「只读 `game.*` 变量 + `Page.gameHooks`（复用 `Action[]`）」实现。模板作者在页面交互里写 `Condition { variable: 'game.combo', operator: 'gte', value: '3' }` 即可做连击分支，写 `{{game.level}}` 即可在文本里显示等级。
2. **只读变量表**（`GameSession.readonlyValue`）：

| 变量 | 值示例 | 说明 |
| --- | --- | --- |
| `game.score` | `860` | 当前积分（整数） |
| `game.combo` | `3` | 当前连击 |
| `game.peakCombo` | `6` | 本课最高连击（即 `peakCombo`，与 `GameSnapshot.peakCombo` 同值） |
| `game.xp` | `320` | 当前累计 XP |
| `game.level` | `3` | 当前等级 1–6 |
| `game.levelProgress` | `42` | 当前等级进度 0–100（整数） |
| `game.accuracy` | `83` | 首次正确率 0–100（整数）：`firstTryCorrect ÷ requiredTotal × 100`，即「首次正确率」（只算首答，不是总正确率） |
| `game.answered` / `game.required` | `6` / `8` | 已完成 / 必答总数 |
| `game.hintsUsed` | `2` | 本课已揭示提示总数（number，0 起；任意题累计，R11） |
| `game.stars` | `2` | 当前预估星级（结算前即可读） |
| `game.pathDone` / `game.pathTotal` | `3` / `6` | 学习路径完成节点数 / 总数 |
| `game.badges` | `first_try,no_hint` | 已得徽章 id 逗号串 |
| `game.elapsed` | `128` | 已用时（秒，整数） |
| `game.lastCorrect` | `1` | 最近一次判题是否首答正确（`1/0`，供未绑定节点的条件使用） |

> 说明（R11）：`game.*` 只读变量只含上表（`GameSession.readonlyValue`）；`explore.*` 之类的变量属于**模板自定义变量**（由模板用 `setVariable` 写入并自行维护），不在 `game.*` 只读变量内。`game.accuracy` 即首次正确率、`game.peakCombo` 即最高连击。

3. **写入保护**：`setVariableDirect`（`player.ts:1224-1228`）与 `getVariableValue`（1238-1242）遇到 `game.` 前缀时只读；动作 `setVariable` 写 `game.*` 被忽略（不抛错）。
4. **与 `variableName` 并存**：四类判题节点原有的 `variableName` 写入保持原协议（quizChoice 写 `'correct'/'wrong'`；fillBlank/sortable/matching 写 `'1'/'0'`），`resetVariableDirect` 语义不变；新游戏化逻辑不依赖这些变量，避免「变量名猜对错」误判滑块/步骤条。
5. **调度顺序**：一次答对可能连续产生 `questionCorrect → comboMilestone → levelUp → pathNodeComplete`；`GameSession` 在一个 drain 内按此顺序通知，`HUD.update` 只做一次合并渲染（同 drain 内多次 update 合并到下一 rAF），`FeedbackDirector` 把多个视觉事件按 80–120ms 错峰（主事件 `correct` 在 0ms，连击托特在 120ms 后）。

### 6.6 现有代码兼容与风险点

1. **`normalizeSettings` 与默认值**（`src/shared/validation.ts:1164-1169`）：改为
   ```ts
   function normalizeSettings(raw: unknown): ProjectSettings {
     if (!isPlainObject(raw)) return { defaultTransition: { ...DEFAULT_TRANSITION } };
     const out: ProjectSettings = { defaultTransition: normalizeTransition(raw.defaultTransition, DEFAULT_TRANSITION) };
     if (raw.game !== undefined && raw.game !== null) out.game = normalizeGameSettings(raw.game);
     return out;
   }
   ```
   - 只有原始数据显式带 `game` 时才写出 `game`，否则保持只有 `defaultTransition`，`tests/validation.test.ts:89-110`（`settings:'bad'` → deepEqual 仅 `defaultTransition`）保持通过。
   - `createProject`（`defaults.ts:767-816`）**不**默认添加 `game`；`createPage`（752-764）不默认添加 `beat/guide/chapter`；`DEFAULT_TRANSITION`（90-94）不改。
   - `ProjectSettings.game?: GameSettings` 为可选，`tests/exportHtml.test.ts:97` 的手写 `settings` 字面量无需改。
   - `normalizeTransition`（`validation.ts:1084` 起）仅在 `raw.exitRatio` 为数字时写 `exitRatio`（`clamp(…, 0.25, 0.4)`），否则省略该键；`TRANSITION_TYPES` 列表新增 `'chapter'`。
   - 新增 `normalizeGameSettings` / `normalizeQuizBehavior` / `normalizePageBeat` / `normalizeGuideConfig` / `normalizeChapterCard` / `normalizeGameHooks`：全部使用现有 `isPlainObject` / `num` / `clamp` / `str` / `bool` / `hex` / `isOneOf` / `ensureId`（`validation.ts:146-215`），对未知字段不保留、越界钳制、非法枚举回退默认，保证 `tests/validation.test.ts:1553` 的 `normalizeProject` 幂等成立。所有规范化输出必须是「再规范化一次深度相等」的稳定值（`undefined` 不写成 `null`）。
2. **受影响的现有测试（逐条）**：
   - `tests/validation.test.ts:89-110`：默认 `settings` 精确 `deepEqual`——由「缺省不写 `game`」保证；另补 2 条新用例（含 `game` 时规范化 + 幂等）。
   - `tests/validation.test.ts:1553-1591`：规范化幂等——只要新规范化器稳定即通过；`quizChoice` 现在多 `behavior` 字段，测试只断言节点数量，不受影响。
   - `tests/modelExpansion.test.ts:116-262`、`327-445`、`722`：逐字段断言 + 克隆隔离——新增 `behavior` 不破坏；需在 `nodeOps.cloneNodeDeep` 深拷贝 `behavior.hints` 并补断言（见 6.2.2）。
   - `tests/templates.test.ts:244-256` 的 `CLIP_TRIGGERS`/`NODE_EVENTS`/`PAGE_EVENTS`/`ACTION_TYPES` 白名单与 `1009-1043` 覆盖断言——因为不扩联合类型不改；若模板用 `'chapter'` 转场，需把 `tests/templates.test.ts:260-263` 的 `PAGE_TRANSITION_TYPES` 本地列表加上 `'chapter'`。`tests/templates.test.ts:781` 规范化幂等与 `803` 转场合法同样需要新规范化器稳定。
   - `tests/presetsExpansion.test.ts:14-20` 分组计数（入 13 / 强 8 / 悬 4 / 退 8 / 循 7 / 特 8）——不新增预设，保持通过。
   - `tests/exportHtml.test.ts:222-266`：`toBootOptions` 精确键集合——**不新增 ExportOptions / PlayerBootOptions 字段**，保持通过；`tests/exportHtml.test.ts:397`「不含外部 http(s) 资源引用」——新代码不能含 `http://` / `https://` 字面量（`xmlns` 只出现在现有 `playerIcon` 的 SVG 字符串中，且该测试使用假运行时代码，不受影响）。
   - `tests/search.test.ts:125-163`：选择题精确字段序列——`behavior.hints` 默认空、且步骤 6 之前不把 hints 加入 `search.ts`；若加入需补一条新用例并确认旧用例的 quiz 没有提示命中。
   - `tests/accessibleText.test.ts`：现有摘要长度与内容——`accessibleText.ts` 的扩展只增可选参数，不改变旧输出；新增 HUD 游戏摘要走 `accessibility.ts` 的 `buildPageAnnouncement` 选项。
   - `tests/templates.test.ts` 全部模板断言：模板改造批次的任何字段新增都必须是可规范化、幂等的合法值；改造后必须重跑 `tests/templates.test.ts`。
   - e2e 基线（20 项）：不依赖 `.plc-mute` 是否存在；控制条新增按钮可能改变宽度，`e2e/runtime.spec.ts` 用 `.plc-next`/`.plc-page-btn` 选择器不受影响；`e2e/export.spec.ts:65-108` 的离线打开会看到 HUD（光合作用启用游戏化后），其断言只查 `.plc-root`/canvas/`.plc-page-btn`/`.plc-sr-status`/标注工具条，仍通过。需在步骤 4 后重跑。
3. **导出 HTML 打包方式**：`vite.runtime.config.ts`（68 行）以 `src/runtime/export-entry.ts` 为入口、`formats:['iife']`、`inlineDynamicImports:true`、`minify:'esbuild'`、`target:'es2020'`；`scripts/build-runtime.mjs` 的 `shouldBuild()` 监视 `src/runtime`、`src/shared`、`vite.runtime.config.ts`（28-37 行，监视路径在 32-34 行），所以新增模块只要被 `player.ts`/`export-entry.ts` 静态引用就会自动进入 `public/runtime/pixi-lowcode-runtime.js`；`--if-changed` 也会因新文件 mtime 触发重建。注意：
   - 运行时内**禁止** `import()` 动态导入、`new URL('./x', import.meta.url)`、`?.wav` 等资源导入（会产生外部文件或 `url(`），否则破坏「单段 IIFE、零外链、file:// 可打开」。
   - 运行时模块只能从 `src/runtime/*` 与 `src/shared/*` 导入，不得 import `@/lib/*`、`@/stores/*`、`@/components/*`（它们依赖 Vue/DOM 编辑器环境，会拖大包或引入循环）。
   - `src/runtime/index.ts`（10 行）只给编辑器预览使用，导出入口是 `export-entry.ts`；`export-entry.ts` 无需新增导出（`mountPlayer` 自动带入新模块）。`exportHtml.ts` 只做静态 HTML 壳，HUD/结算/引导的 CSS 全部在 `src/runtime/styles.ts` 的 `PLAYER_STYLES` 里，由 `injectPlayerStyles()`（`styles.ts:546-554`）在 `init()`（236 行）注入；导出壳里不新增 `<style>` 依赖。
4. **不新增依赖**：`package.json` 的 `dependencies` 不变（pinia / pixi.js / vue / vue-router）；音频全部 Web Audio 原生 API；粒子池、状态机、动画编排全为自研（不引 GSAP/Motion/Theatre）。`npm install` 不执行。
5. **导出 CSS 不能出现 `url(`**：`styles.ts` 当前无 `url(`（已 grep 确认）；新增 HUD/结算/引导/性能面板样式只能用纯色、`rgba`、`linear-gradient`、`box-shadow` 与内联 SVG（`playerIcon` 返回的 `<svg>` 直接作 `innerHTML`，不是 CSS `url()`）；图片头像（`avatarKind:'image'`）走项目资源 data URL 画到 `TextureStore`，不写 CSS。单测在 `tests/exportHtml.test.ts` 追加：`buildExportHtml` 结果 `!/url\(/i.test(html.slice(html.indexOf('<style>'), html.indexOf('</style>')))`，并对 `PLAYER_STYLES` 断言 `!styles.includes('url(')`（`PLAYER_STYLES` 是纯字符串，可在 node 测试直接 import `src/runtime/styles.ts`——该文件无 DOM/Pixi 依赖）。
6. **CSS 约束**：新增样式禁止 `gap` / `row-gap` / `column-gap`（现有样式用 `margin`/`padding` 排布，`styles.ts` 顶部注释也写明）；HUD/结算/引导的间距用 `margin-right`、`margin-bottom`、`padding` 实现。Vue 组件新增交互用 `<script setup lang="ts">`、`ref`、中文用途注释。
7. **`styles.ts` 的 reduced-motion 规则**（`styles.ts:534-543`）当前是 `transition: none !important; animation: none !important`，只作用于 DOM；Canvas 侧仍由 JS 的 `reducedMotion`/`motionLevel` 控制。新增 HUD 数字滚动与 Toast 也必须检查 `motionLevel`（不能只靠 CSS），因为 JS 数字滚动不受 `transition:none` 影响。
8. **旧项目/旧模板零改动**：`game` 缺省时，`player.init()` 不创建 `GameSession`/`FeedbackDirector`/`HUD`/`ResultsOverlay`/`GuideDirector`/`JuiceFx`/`AudioEngine`，只创建 `PerformanceGovernor`（开销极小，用于 `?debug=perf`）与 `TransitionDirector`（接管现有转场数学，行为与改造前等价：`exitRatio` 缺省时旧页面在第一段淡出/滑出，新增的 300ms 可跳过是纯增量）。此时 `handleTick`、`isRenderIdle`、`wakeTicker` 与旧逻辑一致，全部现有单测与 e2e 行为不变。
9. **体积风险**：新增运行时模块预计 minified 28–38KB / gzip 8–11KB（详见 7.6）；如果超出 40KB/12KB，优先压缩 `themePresets` 与 `feedbackPresets` 中的重复数值，而不是删功能。

### 6.7 编辑器接入点与字段汇总

真实入口（已核实）：
- 项目设置弹窗：`src/components/ProjectSettingsDialog.vue`（368 行）。现有分区为「项目信息 / 画布尺寸 / 新建页面的默认过渡 / 项目变量」（模板 112、124、155、174 行），`patchDefaultTransition` 位于 78 行附近，`v-field-labels` 指令（`src/lib/fieldLabels.ts`）会自动为 `.field-label` 下的控件补 `aria-label`。新增 3 个分区（放在「新建页面的默认过渡」之后、「项目变量」之前）：
  1. **游戏化设置**（`section.settings-section`）：总开关 `game.enabled`（`ToggleInput`）、计分（`basePoints`、`attemptScores` 4 格、`hintPenalty` 默认 0（R1）、`maxAttempts`）、连击（启用、档位 3/6/9 与倍率、答错清零、连击 XP 上限）、XP（阈值只读展示 `[0,60,150,280,450,660]` + 单题 XP 自动计算预览 `perQuestionXp(可计分节点数)` + 目标总 XP + `attemptFactors` [1,0.7,0.4,0]（R2））、星级（2★/3★ 门槛、3★ 无提示）、徽章（`badge.items` 列表，增删改 + 图标选择复用 `IconPickerField.vue`，校验 5–10 枚）、学习路径（`learningPath.nodes` 5–7 节点，每项含标签 + 关联页面下拉）、课堂（`leaderboard` 默认 off + 提示「默认不公开个人排名，开启仅显示前 3/前 5 与本人名次」、`teamMode`、`anonymousCode`、`projectionMode`）。
  2. **节奏与反馈**：`beat` 默认值（`staggerMs` 30–80、`firstScreenBudgetMs`、`exitAcceleration` 0.6–0.75）、`feedback`（粒子/飘字/弹性/屏震默认关/首反馈预算只读）、`motion`（`level` auto/full/calm/off + `respectSystem`）、`theme`（`preset` 下拉 + 主副色 + `hudStyle` + `motionIntensity`）、`hud`（`showScore` 默认 false（R3）、开场目标卡 `goalCard`（R14））、`results`（`fullscreenCelebration` 等，R4）、`perf`（默认值只读展示，通常不需要用户改）。
  3. **引导角色**：`guide.enabled`、`defaultCharacter`（名称、头像 kind/值、位置、尺寸、强调色）、`characters` 列表、`bubble`（背景/文字/边框色、圆角、最大宽、字号）、`typingSpeed`、`skippable`、`hideOnPages`。头像为 `image` 时复用现有资源选择器（与页面背景图片同一组件模式）。
- 页面属性面板：`src/components/editor/inspector/PagePropsEditor.vue`（320 行）。已有「进入本页的过渡效果」分区（191-210 行：类型 196、时长 201、缓动 205）、「自动翻页」分区（220-228）。新增：
  - 过渡分区补充「退出比例 `exitRatio`」`NumberInput`（min 0.25 / max 0.4 / step 0.05，显示百分比），仅在 `page.transition.type !== 'none'` 时显示；切换转场类型时自动把时长带入新类型的 `TRANSITION_SPECS.defaultDurationMs`（仅当旧时长等于旧类型默认值或 420 时），并把缓动带入 `enterEasing`。
  - 「节奏编排」分区（`Page.beat`）：启用开关、错峰步长（30–80ms）、首屏预算（300–2000ms）、退场加速（0.6–0.75）、hero 节点多选；实时提示 `compileBeatSchedule(page.nodes, page.beat, ...)` 的「首屏 Xms / 总时长 Yms / 是否超预算」。
  - 「章节过场」分区（`Page.chapter`）：类型为 `chapter` 时启用 index/total/title/subtitle/holdMs。
  - 「本页引导」分区（`Page.guide`）：启用、角色选择、步骤列表（触发方式、文本 ≤54 字带字数计数、emotion、autoAdvanceMs、skippable、once、anchorNodeId）。
  - 「游戏化钩子」分区（`Page.gameHooks`）：复用 `src/components/editor/inspector/ActionListEditor.vue` 与 `InteractionEditor.vue` 的条件编辑，事件下拉 5 项（correct/wrong/levelUp/sessionEnd/pathComplete）。
- 题型字段：`src/components/editor/inspector/TypeSpecificFields.vue`（75/82/83/84 行分别分发 `QuizFields.vue`、`FillBlankFields.vue`、`SortableFields.vue`、`MatchingFields.vue`）。每个 fields 组件新增「答题行为」折叠区（`behavior`）：尝试次数 1–3、提示阶梯 0–3 条（每条 ≤60 字，带字数与推荐句式占位）、答错自动提示、揭示答案、权重 0.25–2、计分开关、限时秒数 0–600、必答、答对后可重做、文案覆盖（留空沿用节点原文）。提示文案加入 `src/shared/search.ts` 的字段访问器（可选，放在步骤 6 并补测试）。
- 时间线/状态展示：`src/stores/editor.ts:294-302` 的 `scheduleItems` / `timelineDuration` 改用 `resolveEnterSchedule(currentPage.nodes, currentPage.beat, { reducedMotion: false })`（beat 未启用时与原 `scheduleEnterClips` 结果完全一致），`PagePropsEditor.vue:84-91` 的 `enterDurationHint` 与徽章（105 行）自动显示拍编排后的总时长；`src/components/editor/TimelinePanel.vue`（36、105 行用 `store.scheduleItems`）无需改逻辑即可反映错峰结果。
- 校验提示：`ValidationIssue` 级别的轻量检查放在 `src/shared/validation.ts` 新增 `validateGameSettings(project): { level:'warn'|'error'; field: string; message: string }[]`（纯函数，单测覆盖），在 `ProjectSettingsDialog.vue` 与 `PagePropsEditor.vue` 的保存/展示处显示：循环动画 >3 个/页、粒子上限 >200、飘字 >12、首屏预算 >800ms 实际超时、非章节转场 >600ms、「game.enabled 但无可计分节点」、「badges 不在 5–10 枚」、「learningPath 不在 5–7 节点」、「hints 超过 3 条或单条 >60 字」、「`goalCard.points` 超过 3 条」。
- 导出弹窗：`src/components/ExportDialog.vue` 现有选项（418-446 行：显示控制条、启用键盘操作、显示进度条、循环翻页、包含备注）。**不新增 ExportOptions 键**，但增加只读说明条：「已启用游戏化：声音由运行时合成（不占素材体积）；导出 HTML 会内含 HUD、结算与引导样式」并在体积分析（`exportExtras.ts` 的 `EXPORT_TOTAL_WARN_BYTES` 2MB、`EXPORT_ASSET_WARN_BYTES`、`EXPORT_AUDIO_WARN_BYTES`，`src/lib/exportExtras.ts:10-12`）旁提示 2.0MB 上限。

**新增配置字段汇总表**（`所属` 列简写：G=ProjectSettings.game，P=Page，Q=四类判题节点，T=PageTransition，H=Page.gameHooks）：

| 字段 | 所属 | 默认值 | 校验 | 编辑器控件位置 |
| --- | --- | --- | --- | --- |
| `game.enabled` | G | `false` | 布尔 | 项目设置 › 游戏化设置 总开关 |
| `game.scoring.basePoints` | G | `100` | clamp 10–1000，步长 5 | 项目设置 › 计分 |
| `game.scoring.attemptScores` | G | `[100,70,40,0]` | 长度 2–4，每项 0–100，非递增 | 项目设置 › 计分 4 格 |
| `game.scoring.hintPenalty` | G | `0`（R1：提示不扣分） | clamp 0–0.5 | 项目设置 › 计分 |
| `game.scoring.maxAttempts` | G | `3` | clamp 1–3 整数 | 项目设置 › 计分 |
| `game.combo.enabled` / `tiers` | G | `true` / 3 档 | 阈值升序 1–5 档，倍率 1–5 | 项目设置 › 连击 |
| `game.combo.xpMilestones` / `xpCapRatio` | G | 8/14/20 / `0.2` | 阈值升序，xp 0–50，比例 0–0.5 | 项目设置 › 连击 |
| `game.xp.thresholds` | G | `[0,60,150,280,450,660]` | 严格递增、首项 0、长度 2–8 | 项目设置 › XP（只读展示 + 高级编辑） |
| `game.xp.targetRatio` | G | `1.15` | clamp 1.1–1.25 | 项目设置 › XP |
| `game.xp.attemptFactors` | G | `[1,0.7,0.4,0]`（R2：揭示后答对 0 分 0 XP） | 长度 4，每项 0–1，非递增 | 项目设置 › XP（高级） |
| `game.xp.roll` | G | `{0.35,0.22,1.8}` | base 0.1–1，perDecade 0–0.5，cap 0.5–3 | 项目设置 › XP（高级） |
| `game.stars.twoStarAccuracy` / `threeStarAccuracy` / `threeStarNoHint` | G | `0.70` / `0.85` / `true` | 0.5–0.95、0.7–1、布尔；两项满足 2★ < 3★ | 项目设置 › 星级 |
| `game.badges.items` | G | `[]` | 5–10 枚（告警），id 唯一，name ≤8，description ≤24，icon 合法 | 项目设置 › 徽章（增删改） |
| `game.learningPath.nodes` | G | `[]` | 5–7 节点（告警），id 唯一，label ≤6，pageId 存在 | 项目设置 › 学习路径 |
| `game.hud.*` | G | 见 6.2.1（`showScore` 默认 **false**，R3） | 布尔 / 枚举 / `scale` 0.75–1.5 | 项目设置 › 节奏与反馈 |
| `game.hud.goalCard` | G | `{enabled:false, title:'', points:[], minutes:0, rewardPreview:''}`（R14） | `enabled` 布尔、`points` ≤3 条、`minutes` 0–120 整数；仅 `enabled=true` 时于首个非封面页显示，≤1 屏、一屏内可跳过 | 项目设置 › 节奏与反馈 › 开场目标卡 |
| `game.results.acts` | G | 4 幕合计 6000ms | 每幕 120–4000ms，合计 4000–8000ms | 项目设置 › 节奏与反馈 › 结算 |
| `game.results.trigger` / `delayMs` / `skippable` / `ctaText` | G | `'end'` / 600 / true / '再挑战一次' | 枚举、0–3000ms、布尔、≤12 字 | 项目设置 › 结算 |
| `game.results.fullscreenCelebration` | G | `true`（R4：每课最多一次，首次打开结算时播放，不设星级门槛） | 布尔 | 项目设置 › 节奏与反馈 › 结算 |
| `game.results.showScore` / `showWrongList` | G | `true` / `true`（R3 / R5：错题固定在第 1 幕 `report`） | 布尔 | 项目设置 › 结算 |
| `game.guide.*` | G | 见 6.2.1（enabled=false） | 角色 ≤4、文本长度、颜色 hex | 项目设置 › 引导角色 |
| `game.sound.enabled` / `volume` / `mutedByDefault` / `throttleMs` / `maxVoices` / `music` | G | `true` / `0.6` / false / `40` / `12` / `{false,0.12}` | 0–1、0–120、4–16、布尔 | 项目设置 › 节奏与反馈 › 声音 |
| `game.sound.cues` | G | `{}` | 键必须为 `SfxCueId`，覆盖值 gain 0–1、pitch −12..12 | 项目设置 › 声音（明细） |
| `game.feedback.*` | G | 见 6.2.1 | 粒子 0–200、飘字 1–12、预算 60–200ms、屏震 `maxOffsetPx` 4–18 | 项目设置 › 节奏与反馈 |
| `game.motion.level` / `respectSystem` | G | `'auto'` / `true` | 枚举、布尔 | 项目设置 › 节奏与反馈 › 动效档位 |
| `game.classroom.leaderboard` / `teamMode` / `anonymousCode` / `projectionMode` | G | `'off'` / false / false / false | 枚举、布尔；`teamMode` 时 teams 2–6 | 项目设置 › 课堂 |
| `game.theme.*` | G | `'classroom'`、`#1D5C54`、`#F4B740`、`#FFFFFF`、`#16211F`、14、`'pill'`、1 | hex（小写化）、0–40、枚举、0–1.25 | 项目设置 › 主题 |
| `game.perf.*`（`PerfSettings`） | G | `enabled:true`、`windowFrames:60`、`sampleEveryFrames:30`、`degradeSustainMs:2000`、`recoverSustainMs:5000`、`tierChangeCooldownMs:2000`、`avgDegradeMs:14`、`p95DegradeMs:16`、`avgRecoverMs:11`、`initialTierRules`（4 / 4 / tier2 / tier2 / tier0）、各档系数 0.85 / 0.7 / 0.7、粒子 0.6 / 0.35、飘字 0.75 / 0.5、`tier3MaxFps:30`、`filtersDisabledFromTier:3`、`projectionParticleFactor:0.6`（R10） | 数值范围见 6.2.1；默认值固定，通常只读展示 | 项目设置 › 节奏与反馈（只读） |
| `page.beat.*` | P | `enabled:false`、50、800、0.65、6、100、450 | 见 6.2.3 范围；`segmentMinMs < segmentMaxMs` | 页面属性 › 节奏编排 |
| `page.guide` | P | 存在时 `enabled:true`，steps ≤8 | 文本 ≤54 字，trigger 枚举，autoAdvanceMs 0–8000 | 页面属性 › 本页引导 |
| `page.chapter` | P | `enabled:true`，holdMs 600 | index/total ≤4 字符，title ≤12，subtitle ≤24，holdMs 0–2000 | 页面属性 › 章节过场 |
| `page.transition.exitRatio` | T | 缺省（运行时取语义默认 0.3–0.35） | clamp 0.25–0.4 | 页面属性 › 过渡效果 |
| `page.transition.type = 'chapter'` | T | — | 枚举新增项 | 页面属性 › 过渡效果下拉 |
| `node.behavior.*` | Q | `DEFAULT_QUIZ_BEHAVIOR` | attempts 1–3、hints ≤3 条每条 ≤60 字、scoreWeight 0.25–2、timeLimitSec 0–600、布尔 | 各题型 fields 的「答题行为」折叠区 |
| `page.gameHooks[]` | H | `[]` | event 枚举 5 项，actions ≤30/层、深度 ≤4（复用现有） | 页面属性 › 游戏化钩子 |

### 6.8 独立 HTML 导出适配

1. **导出壳（`src/shared/exportHtml.ts`）**：保持现有单文件结构与三个挂载点；仅做两处增量：在 `<head>` 增加 `<meta name="color-scheme" content="light">`（避免系统深色模式反色 HUD 文本）与一条 `:root { color-scheme: light; }` 壳样式；`<noscript>` 与 boot 回退文案不变。HUD / 结算 / 章节卡 / 引导按钮 / 性能面板的样式**全部**由运行时 `injectPlayerStyles()`（`styles.ts:546-554`）注入 `PLAYER_STYLES`，不写进导出壳，避免壳与运行时两份样式漂移。
2. **导出选项**：不新增 `ExportOptions` / `PlayerBootOptions` 键（保持 `toBootOptions` 断言与旧导出格式兼容）；导出行为完全由内嵌 project JSON 的 `settings.game` 决定。`toBootOptions`（`exportHtml.ts:40-50`）不动。`export-entry.ts` 的 `boot()`（53-69）已先 `normalizeProject(rawProject)` 再 `mountPlayer`，因此 `game` 的规范化在导出文件里同样生效；旧导出文件缺少 `game` → 走 6.6 第 8 条的「零游戏化」路径。可选：`ExportDialog.vue` 在导出前调用 `validateGameSettings(project)`，有 error 时阻止导出或提示。
3. **离线约束**：导出 HTML 内不得出现 `<script src=`、`<link rel="stylesheet">`、`@import`、`url(`、动态 `import()`、`fetch`、`new Audio(url)`、`http(s)://` 资源（`fetch` 在 file:// 下也会失败）；音频全部由 `audioEngine` 用 Web Audio 合成，无任何音频素材新增；引导头像 `image` 使用项目内 data URL 资源（`TextureStore` 加载，同现有图片节点）。`AudioContext` 在 file:// 下同样可用，首次用户手势解锁即可；若浏览器禁止（`getAutoplayPolicy === 'disallowed'`），音频静默降级、HUD/视觉反馈照常，不报错。
4. **导出后可访问性**：HUD 的 `.plc-hud-bar[role=progressbar]`、`.plc-sr-hud[role=status]`、结算的 `role=dialog aria-modal=true`、静音按钮 `aria-pressed` 与音量滑块 `aria-label`、引导下一步按钮 `aria-label` 全部随运行时注入，导出文件独立可用；`prefers-reduced-motion` 由运行时 `matchMedia` 读取（`accessibility.ts:9-55`），CSS 媒体查询仅作补充。
5. **静音/音量按钮**：`buildDom()` 中静音按钮的显示条件由 `hasAudio`（`buildDom()` 第 321 行声明、361 行用于静音按钮渲染）扩展为 `hasAudio || (game?.enabled && game.sound.enabled)`，否则「仅有合成音效」的模板在导出文件里没有静音入口，会违反 WCAG 1.4.2（自动播放超过 3 秒的音频需可暂停/调音量）。音量滑块放在 HUD 设置小面板（`.plc-audio-panel`）里，控件高度 ≥44px。
6. **体积增量估算**（详见 7.6）：运行时当前 `844,823 B`（825KB，gzip 236KB）；新增 6 个 shared 纯模块 + 9 个 runtime 模块 + `styles.ts` 增量，预计 minified +28–38KB、gzip +8–11KB，目标 ≤40KB minified / ≤12KB gzip；单模板导出 HTML 增长主要来自项目 JSON 里新增的 `game` 配置（随 20 套模板的既有项目 JSON 一并导出，合计 8821 个节点、其中 182 个可计分判题节点：quizChoice 72 + fillBlank / sortable / matching 110；每套 +4–9KB 未压缩，gzip 后约 +1–2KB），相对现状 1,243–1,574KB 可忽略，仍远低于 2.0MB 上限。
7. **验证**：`e2e/export.spec.ts` 的「下载独立 HTML 并在离线文件页面运行」追加断言：`.plc-hud` 可见、`.plc-mute` 存在、`.plc-sr-hud` 存在、`html` 不含 `url(`、不含 `http(s)://`（资源引用）、`offline.on('request')` 仅 `file://`；另在 `tests/exportHtml.test.ts` 中用 20 套模板 `create()` 逐套 `buildExportHtml` + 当前运行时（若 `public/runtime/pixi-lowcode-runtime.js` 存在则读取，否则跳过）断言单文件 ≤2,097,152 字节。

---

## 7. 性能与体积预算

> 目标：60fps（帧预算 16.7ms），课堂低端集显上 30fps 稳定（帧预算 33.3ms，P95 帧间隔 ≤40ms）；导出单模板 ≤2.0MB；运行时增量 ≤40KB minified / ≤12KB gzip；不新增依赖；不引外部 URL。

### 7.1 帧预算分配表（16.7ms 内，脚本侧合计目标 ≤8ms）

| 区块 | 预算 | 依据与手段 |
| --- | --- | --- |
| Pixi 渲染提交（world + fxLayer + tipLayer + guideLayer） | ≤6.5ms（含 GPU 提交等待） | 单 `app.render()`；粒子/飘字用池化 Sprite；不做全屏模糊；滤镜 ≤2 个且仅作用于小节点 |
| 动画求值 `PageAnimator.advance` | ≤1.5ms | 现有 `touched` 增量应用（`animator.ts:227-246`）保留；beat 采样零分配，仅对激活轨道求值 |
| 反馈层 `JuiceFx.advance` | ≤2.0ms | ≤200 个 Sprite 的 transform/alpha 写入 + ≤12 个 Text；无每帧 `Graphics.clear()` 重绘（区别于现有 `effectView` 166-174 的做法） |
| HUD / 结果 / 引导 DOM 更新 | ≤1.0ms | 只在事件帧写 DOM；数字滚动用缓存的 `textContent` 写入，多次 `update` 合并到下一 rAF；不在每帧读 `offsetWidth`（避免强制回流） |
| 音频调度（Web Audio） | ≤0.5ms | 节点只在事件帧创建（每次 ≤6 个）；不在 ticker 内创建节点；复音 ≤12 |
| 输入与交互回调 | ≤1.0ms | 指针命中沿用现有 Pixi 事件；节流 100ms；不做逐帧射线检测 |
| 转场期额外层 | ≤3.0ms | 同时最多 2 个全屏容器（old + next）；wipe/circle/blinds 遮罩在 `prepare` 预建、只改属性不重建；转场期不推进旧页 animator |
| 余量（GC / 浏览器合成 / 布局） | ≥1.5ms | 每帧零大对象分配；池化数组复用；`performance.now()` 采样窗口预分配 |

### 7.2 资源上限表

| 资源 | 上限（默认） | 降级后（tier 2 / tier 3） | 执行点 |
| --- | --- | --- | --- |
| 活跃粒子（同屏） | ≤200 | 120 / 70 | `JuiceFx` 池上限 × `governor.getParticleFactor()`；`FeedbackDirector` 丢弃超额 |
| 单次粒子爆发 | 轻 8 / 中 16 / 重 32（区间 6–8 / 10–20 / 30–40） | ×0.6 / ×0.35 | `feedbackPresets` + `governor` |
| 飘字（同屏） | ≤12 | 9 / 6 | `JuiceFx` 池 16、激活上限 12 |
| 循环动画（每页） | ≤3 | ≤3（calm/off 时 0） | `validateGameSettings` 告警；`PageAnimator` 现有 loop 语义 |
| 同屏弹性/闪色补间 | ≤8 | ≤8 | `JuiceFx` 激活列表上限 |
| 音频复音 | ≤12（投影/课堂 8） | ≤8 | `AudioEngine` 偷最低优先级 |
| 同 cue 节流 | ≥40ms | 不变 | `AudioEngine` |
| 滤镜 | 动态 BlurFilter ≤2/页且半径 ≤8px；**不做全屏模糊**；预烘焙优先 | tier 3 关动态滤镜 | `viewUtils.applyFilters`（69-110 行）、`validateGameSettings` 告警 |
| 转场同时动画全屏层 | ≤2 | 1 | `TransitionDirector` |
| 全屏遮罩 | 纯色 `rgba`（结算 0.82、overlay 0.74），不用 `backdrop-filter` | 同 | `styles.ts` 新增样式不写 `backdrop-filter` |

### 7.3 对象池与纹理缓存策略

- **复用现有**：`releaseSharedPixiPools()`（`src/runtime/pixiPools.ts:8-19`，清空 `BigPool` 与 `TexturePool`）在 `player.destroy()`（2450 行）继续调用，保证切歌/重建播放器时不残留旧渲染器监听器；`TextureStore`（`textures.ts:37`）已有 `getAssetTexture`（71 行）、`getIconTexture`（101 行，缓存键 `icon:name:color:strokeWidth:bucket`）、`whenSettled`（131 行）、`dispose`（142 行），新的粒子纹理与引导头像全部复用该缓存与销毁流程。
- **新增 `TextureStore.getParticleTexture(kind, color)`**（修改 `src/runtime/textures.ts`）：仿 `rasterizeIcon`（21-35 行）用 Canvas 2D 画 64×64 的圆点/四角星/彩纸矩形/描边环，再 `new CanvasSource({ resource: canvas, resolution: 1 })` + `new Texture({ source })`；键 `particle:${kind}:${normalizeHex(color)}`；与 `getIconTexture` 相同的 pending 去重与 `disposed` 保护。颜色种类上限在 `themePresets` 中固定（每主题 ≤4 色），避免纹理数量膨胀。估算纹理内存：64×64×4B×约 12 张 ≈ 200KB。
- **粒子池**：`JuiceFx` 内部预分配 220 个 `Sprite`（`visible=false`、`eventMode='none'`，`anchor 0.5`），`acquire()` 从空闲栈弹出、`release()` 压回并重置；粒子状态存在预分配的结构数组（SoA 或对象数组，固定 220 项），每帧只写 `sprite.position/rotation/scale/alpha`；不 `new` 粒子对象、不 `addChild`/`removeChild`（全部挂在 `fxLayer` 下常驻，靠 `visible` 控制）。溢出时 `FeedbackDirector` 丢弃低优先级/最旧粒子，不扩容。
- **飘字池**：16 个 `Text`（`createText`，`draw.ts:125`；`resolution: 2`），`acquire()` 复用并只改 `text`、`style.fill`、`position`、`alpha`，不重建 style；回收重置透明度并 `visible=false`。池耗尽时丢弃最短寿命的一条（FIFO）。
- **转场遮罩预建**：`TransitionDirector` 在 `begin` 一次性创建 `Graphics` 遮罩（沿用现有 1516-1542 的 `wipeMask`/`circleMask`/`blindsMask` 思路），转场期间只改 `mask` 的尺寸/位置与 `root.mask` 属性，不 `clear()` 重绘；`end` 时销毁并置 null。转场期间旧页 `animator` 不推进（现状），新页只推进入场动画。
- **零分配采样**：`choreography.sampleBeatTimeline` 返回可复用对象（或提供 `writeInto(out, timeline, timeMs)`）；`PerformanceGovernor` 的 60 帧窗口用环形数组预分配；`FeedbackDirector.advance` 用 `for` 循环与索引池，避免 `filter`/`map` 在每帧生成新数组。
- **清理**：`JuiceFx.dispose()` / `guide.dispose()` / `hud.dispose()` / `results.dispose()` / `transitions.dispose()` 全部在 `player.destroy()` 里按 6.4.10 顺序调用；新增 DOM 节点从 `ui.root` 移除；新增 window 监听（解锁手势、`visibilitychange`）在 dispose 时移除。

### 7.4 ticker 策略

- **保留现状**：`isRenderIdle()`（`player.ts:2081-2096`）与连续 2 帧静止后 `pauseTickerForIdle()`（2098-2108）不破坏；`wakeTicker()`（2110-2120）仍由 `wakeOnUserInput`（2122-2124）、`requestRender`（`scene.ts` 回调）、动画/交互触发。
- **扩展 `isRenderIdle`**：在现有 `pending/transitionLocked/tipAnim/animator.isBusy/view.isBusy` 基础上增加 `feedback.isBusy()`、`juice.isBusy()`（含屏震未归零）、`guide.isBusy()`（逐字/气泡动画进行中）、`hud.isBusy()`（数字滚动）、`transitions.isActive()`。HUD 数字滚动若用内部 rAF 实现，则 `hud.isBusy()` 为 false（不拖住 Pixi ticker），但 DOM 仍在动；若与 ticker 同帧则计入 `isRenderIdle`。
- **反馈活跃时 `wakeTicker`**：`FeedbackDirector.dispatch`、`JuiceFx.burst/floatText/elastic/shake`、`ProgressHUD.toast`、`GuideDirector.say`、`TransitionDirector.begin/skip`、`performanceGovernor.forceTier` 均调用 `wakeTicker()`（通过 deps 注入），确保静止页（已有 ticker 暂停）收到反馈时立刻恢复渲染；反馈结束后由 `isRenderIdle` 自然再次暂停。
- **静止判定不误判**：`PageAnimator.isBusy`（`animator.ts:193-198`）对 `repeat: -1` 循环片段返回 true（入场实例永不 done）；因此循环动画会让 ticker 常亮——这正是「每页循环 ≤3 个」的原因；校验会提示超出。
- **环境循环节流**：当页仅有循环动画（无手动/转场/反馈）时，`PerfTier 3` 把 `app.ticker.maxFPS = 30`；`calm`/`off` 档位下不启动循环（播放器在 `calm` 下保留现有 `finishEntrancesImmediately` 并对 loop 片段也落终态，见 8.1）。
- **后台标签页**：`handleVisibilityChange`（597-600）在 `hidden` 时 `app.ticker.stop()`（记录 `hiddenPaused=true`）、`audio.suspend()`、`perf.onVisibility(true)`；`visible` 时 `audio.resume()`（仅已解锁时）并在 `!isRenderIdle()` 时 `wakeTicker()`、重跑 `syncAutoAdvance()`（现有）。`deltaMS` 已在 `handleTick` 被 100ms 截断，返回后不会瞬移。
- **首帧**：`init()` 里 `active.animator.start()` 后立即 `app.render()`（现有），首屏可交互目标 ≤1.5s（实测现状 224–538ms，见 7.6）。

### 7.5 性能采样与三档降级规则

- **采样**：`PerformanceGovernor.sample(dtMs, rawDeltaMs)` 每帧调用（`handleTick` 开头），用 `performance.now()` 记录真实帧间隔；60 帧滑动窗口（`PerfSettings.windowFrames = 60`）计算 `avgFrameMs` 与 `p95FrameMs`（排序在 60 个元素上做，每 30 帧（`sampleEveryFrames = 30`）计算一次即可，避免每帧排序）。`fps = 1000 / avgFrameMs`（显示用）。
- **降级阈值**：连续 2s（`degradeSustainMs = 2000`）满足 `avg > 14ms`（`avgDegradeMs`）或 `p95 > 16ms`（`p95DegradeMs`）→ `tier = min(3, tier + 1)`；**滞回回升**：连续 5s（`recoverSustainMs = 5000`）`avg < 11ms`（`avgRecoverMs`）→ `tier = max(0, tier - 1)`；两次档位变化间隔 ≥2s（`tierChangeCooldownMs = 2000`）。阈值由 `PerfSettings`（§6.2.1，`game.perf`）给出默认值且默认值固定，单测覆盖 `forceTier` 与阈值计算（纯逻辑部分可放 `gameRules`/`perf` 的纯函数，供 node 测试）。
- **降级顺序（固定，不跳档）**：
  1. **tier 1**：渲染分辨率 ×0.85（`tier1ResolutionScale`；`onTierChange` 回调让 player 用 `app.renderer.resize(w, h, baseResolution * 0.85)` 并重算 `stageTransform`，`world/fx/guide/tip` 的 scale 同步）。
  2. **tier 2**：分辨率 ×0.7（`tier2ResolutionScale`）；粒子上限与单次爆发 ×0.6（`tier2ParticleFactor`）；飘字上限 ×0.75（`tier2FloatTextFactor`）；`classroom.projectionMode` 下粒子再 ×0.6（`projectionParticleFactor`）。
  3. **tier 3**：粒子 ×0.35（`tier3ParticleFactor`）；飘字上限 ×0.5（`tier3FloatTextFactor`，即 12 → 6）；关闭动态滤镜（`applyFilters` 跳过 Blur/ColorMatrix，`filtersDisabledFromTier = 3`）；`app.ticker.maxFPS = 30`（`tier3MaxFps`）；仍保留颜色高亮与文字反馈。
- **档位 → 方法返回值对照（R10，§6.4.9 与本节一致）**：

  | tier | `getResolutionScale()` | `getParticleFactor()` | `getFloatTextFactor()` | `getMaxFps()` | `filtersDisabled()` |
  | --- | --- | --- | --- | --- | --- |
  | 0 | 1 | 1 | 1 | 0（不限） | false |
  | 1 | 0.85 | 1 | 1 | 0（不限） | false |
  | 2 | 0.7 | 0.6 | 0.75 | 0（不限） | false |
  | 3 | 0.7 | 0.35 | 0.5 | 30 | true |

- **初始档位（低端识别）**：`hardwareConcurrency <= 4` 或 `deviceMemory <= 4` 或 `navigator.connection?.saveData === true` → 初始 tier 2；`?perf=low` → tier 2 **且 `maxFPS = 30` 从一开始生效**；`?perf=high` → tier 0；`window.__plcPerf.forceTier(n)` 可运行时强制。（规则来自 `PerfSettings.initialTierRules`，见 §6.2.1 / §6.4.9。）
- **调试**：`?debug=perf` → 显示 `.plc-perf-hud`（fps / avg / p95 / tier / 活跃粒子 / 飘字 / 复音 / 首反馈 visual·sound ms / 本页入场总时长 / 最大转场时长 / 当前页循环数）；`window.__plcPerf = { snapshot(), forceTier(n), reset() }` 始终可用（e2e 断言与验收脚本读取）。`?debug=perf` 的 HUD 不写 `aria-live`，不进入读屏摘要。
- **不拖慢正常路径**：`sample` 无采样时也仅做 1 次 `performance.now()` 与数组写入；无 `console.log`；`__plcPerf` 只在有 `window` 时挂载，`dispose()` 删除（仅当仍指向本实例）。

### 7.6 导出 HTML 体积预算

现状实测（第 10 轮调研，工作树 `public/runtime/pixi-lowcode-runtime.js` 844,823 B）：

| 项目 | 现状 | 本次目标 / 上限 |
| --- | --- | --- |
| 运行时 JS（minified） | 844,823 B（825KB），gzip 241,501 B（236KB），brotli 197,407 B（193KB） | 增量 ≤40KB minified（≤865KB）；gzip 增量 ≤12KB（≤248KB） |
| 单模板导出 HTML | 20 套模板 1,243–1,574KB（中位 1,335KB，均值 1,362KB；11 套教学 1,243–1,449KB） | 全部 ≤2.0MB（2,097,152 B）；改造后目标典型值 ≤1.65MB，最大套 `component-gallery` ≤1.80MB |
| 项目数据 payload | 415–746KB（占 33–47%） | 新增 `game` 配置约 +4–9KB/套（未压缩），可忽略 |
| 素材（base64） | 20–108KB（部分模板有图） | 不变；引导头像用已有 data URL，不新增素材 |
| 首屏就绪（桌面无头 Chrome，软件 WebGL，1× CPU） | 运行时解析执行 86–107ms；首屏 224–538ms | 首屏可交互 ≤1.5s（保持）；首反馈 ≤100ms |
| 整文件 gzip | 295–374KB | 增量 ≤+12KB |

增量估算明细（minified，估算误差 ±20%）：
- shared：`gameRules` 2.5KB、`questionSession` 2.0KB、`sfxPresets` 3.4KB、`feedbackPresets` 2.2KB、`choreography` 2.5KB、`themePresets` 1.5KB、types/defaults/validation 增量 2.5KB。
- runtime：`gameState` 2.8KB、`feedback` 2.2KB、`juiceFx` 4.5KB、`audioEngine` 4.0KB、`transitions` 3.5KB、`hud` 3.5KB、`results` 3.5KB、`guide` 3.0KB、`perf` 2.0KB、`player`/`styles`/`textures`/`viewUtils` 增量 5.0KB。
- 合计约 49KB 源码 minified 前 → 估算 minified 30–36KB、gzip 9–11KB；若实测超 40KB minified / 12KB gzip，按 6.6 第 9 条先压数据表（`sfxPresets` 用短数组元组表示、`themePresets` 只保留 3 套内置预设的令牌（`classroom` / `calm` / `contrast`，其余预设回退 `classroom`，`ThemePresetId` 仍为 6 个预设）、`feedbackPresets` 抽公共数值）。
- 构建观察：`npm run build` 先执行 `node scripts/build-runtime.mjs` 再 `vue-tsc --noEmit` 与 `vite build`；运行时体积变化在 `public/runtime/pixi-lowcode-runtime.js`；编辑器主包（dist）会因 `ProjectSettingsDialog.vue` 等新增 UI 增加约 8–15KB gzip（不在导出 HTML 内，导出只内联 `public/runtime/pixi-lowcode-runtime.js`）。

### 7.7 低端设备与省电

- **页面不可见暂停**：见 7.4 后台标签页；隐藏期间不跑 ticker、不调度音频、`performance.governor.onVisibility(true)` 不累计降级样本（避免隐藏回来误降档）。
- **低端识别**：见 7.5 初始档位；另在 `?perf=low` 下 `maxFPS = 30` 从一开始即生效（不等待降级）。
- **maxFPS 30 降级**：仅在 tier 3（或 `?perf=low`）使用 `app.ticker.maxFPS = 30`；不通过 `app.ticker.speed` 实现慢放（`speed` 会改 `deltaMS` 语义，影响音频对齐）。
- **省电**：静止 2 帧停 ticker 已省去大部分空转；`AudioContext` 在静音/隐藏/无音效时 `suspend()`；不开启 BGM（默认）；`calm` 模式不启动循环与粒子；页面离开时 `feedback.clear('transient')` 释放粒子。
- **低端可读性**：分辨率下降只影响 Canvas 渲染分辨率，DOM HUD 的清晰度不受影响（HUD 文字始终由浏览器矢量排版）；`projectionMode` 反而放大字与对比度。

### 7.8 预算超标时的强制回退开关

| 开关 | 位置 | 作用 |
| --- | --- | --- |
| `settings.game.enabled = false` | 项目数据 | 关闭全部游戏化能力（不创建会话、HUD、反馈、音效、结算、引导） |
| `settings.game.feedback.enabled = false` / `particles.enabled = false` / `floatText.enabled = false` / `elasticScale = false` / `screenShake.enabled = false` | 项目设置 | 逐通道关闭反馈，保留 HUD 与读屏 |
| `settings.game.sound.enabled = false` | 项目设置 | 关闭合成音效（静音按钮仍可显示状态） |
| `settings.game.hud.enabled = false` / `results.enabled = false` / `guide.enabled = false` | 项目设置 | 关闭对应覆盖层；`game.enabled` 仍可只做计分与读屏 |
| `settings.game.motion.level = 'calm' | 'off'`（或 `?motion=calm|off`） | 降动效档位：`calm` 150ms fade、无粒子/震屏/弹性；`off` 0ms、直接终态 |
| `?perf=low` / `?perf=high` | URL | 强制初始 tier 2（`?perf=low` 下 `maxFPS = 30` 从一开始生效）/ 初始 tier 0 |
| `window.__plcPerf.forceTier(n)` | 控制台/验收脚本 | 运行时强制档位（0–3） |
| `?sfx=off` / `?hud=off` | URL | 课堂临时关闭声音/HUD（不写回项目） |
| `localStorage` `pixi-lowcode:motion:v1:<projectId>`、`pixi-lowcode:audio:v1:<projectId>` | 浏览器 | 记住用户动效档位、静音与音量；不可用时内存降级 |
| `validateGameSettings` 告警 | 编辑器 | 循环 >3/页、粒子 >200、首屏超 800ms、非章节转场 >600ms、徽章/路径数量越界时在保存前提示 |

---

## 8. 可访问性

### 8.1 reduced-motion 与动效三档

- **系统偏好**：继续使用现有 `REDUCED_MOTION_QUERY`、`prefersReducedMotion()`、`watchReducedMotion()`（`src/runtime/accessibility.ts:9-55`），`player.init()` 236-237 行读取并监听；`handleReducedMotionChange`（1024-1041）扩展为重新计算 `motionLevel`。
- **应用内三档**：`game.motion.level` 为 `'auto' | 'full' | 'calm' | 'off'`。`resolveMotionLevel(motion, systemReduced, userOverride)`：`userOverride`（本地偏好/URL 参数）优先；否则 `auto` + 系统 reduce → `calm`；`full` + 系统 reduce 且 `respectSystem` → `calm`（`respectSystem=false` 时保留 `full`）；`off` → `off`。播放器保留现有布尔 `reducedMotion`（`motionLevel !== 'full'`）供旧视图/动画器（`buildActive` 的 `() => this.reducedMotion`）使用，新模块读 `motionLevel`。
- **映射表**：

| 能力 | full | calm（精简） | off（关闭） |
| --- | --- | --- | --- |
| 页面转场 | 语义时长（260–480ms；`chapter` 转场 480ms + 停留 `holdMs` 600ms = 合计 1080ms，R6） | 150ms `fade`；`chapter` 显示静态章节卡、停留 `holdMs`（默认 600ms），可按任意键 / 点击立即跳过、无动画 | 0ms 直接切换；`chapter` 不显示章节卡 |
| 入场编排 | beat 错峰（50ms、首屏 ≤800ms） | `finishEntrancesImmediately()`（现有 272-295 行） | 同 calm |
| 粒子 | 8/16/32，同屏 ≤200 | 0 | 0 |
| 飘字 | 600–900ms 位移淡出 | 150ms 淡入淡出、无位移 | 不显示（文本仍写 DOM/读屏） |
| 弹性 / 闪色 | 180–250ms 弹性；80–120ms 高亮 | 弹性 0；保留 150ms 高亮 | 弹性 0；保留高亮或直接切换 |
| 屏震 | 默认关；开启时 trauma² | 0（强制） | 0 |
| 循环动画 | ≤3/页 | 停在终态/静态帧（不启动 loop） | 静态终态 |
| HUD 数字滚动 | `xpRollDurationMs` 滚动 | 直接落最终值 | 直接落最终值 |
| 引导气泡 | 逐字 + 弹入 | 无逐字、150ms 淡入 | 静态直接显示 |
| 结算四幕 | 四幕 4–8s | 各幕保留但无位移缩放（淡入 150ms），总时长不缩短（内容仍逐幕出现，可跳过） | 直接显示全部内容（等同跳过到 CTA） |

- **必须用 JS 判定**：Canvas 里的粒子/转场/入场不走 CSS 媒体查询；`calm`/`off` 的判定在 `player` 内通过 `motionLevel` 传给 `FeedbackDirector`/`JuiceFx`/`TransitionDirector`/`GuideDirector`/`ProgressHUD`，不能只依赖 `styles.ts:534-543` 的 CSS。`<html>`/`.plc-root` 写 `data-motion="full|calm|off"` 供 CSS 与测试读取；切换不需要重载页面，正在进行的转场/入场按现有 `handleReducedMotionChange` 逻辑立即完成或降级。
- **不做一刀切 0.01ms**：保留颜色、描边、文字与焦点可见性；不出现依赖 `transitionend` 的逻辑。

### 8.2 键盘可达

- **现有键位保留**：方向键/PageUp/PageDown/Space 翻页、Home/End、F/N/P/A/L/B/W（`handleKeyDown` 2264-2323），`enableKeyboard` 仍控制翻页快捷键（2239）；文本输入目标（`isTextInputTarget` 108-114）与原生按钮/链接上的 Space/Enter（`isNativeActivationTarget` 116-119、2201）优先。
- **新增键位**：`Escape`（最优先关闭结算：若可跳过则 `skip()`，否则 `close()`；其次转场跳过；再其次引导关闭；再走现有标注/目录/备注/退出预览顺序）、`Space`/`Enter`（转场 ≥300ms 后跳过；结算打开时推进/跳过；引导气泡推进）、`M` 静音、`R` 打开/关闭结算、`S` 跳过当前转场或引导。全部在 `isTextInputTarget` / `isNativeActivationTarget` 之后处理，避免抢输入框与按钮。
- **焦点与焦点环**：所有新 DOM 控件（结算 CTA、跳过按钮、HUD 设置、音量滑块、引导下一步、静音按钮）都是原生 `<button>`/`<input type="range">`；`focus-visible` 焦点环统一定义 `.plc-root :is(button, [href], input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #F4B740; outline-offset: 2px; }`（`#F4B740` 在深色底上对比度 ≥3:1；新增样式不得 `outline: none` 除非有等价替代）。结算打开时焦点移入 CTA，关闭时恢复到打开前元素（`.plc-root` 或控制条按钮）。引导下一步按钮在引导显示时出现在 DOM 中（`.plc-guide-next`，位于 `ui.root` 内、不在 canvas 内），可 Tab 到达。
- **Tab 顺序**：控制条 → HUD 设置（若显示）→ 引导按钮（若显示）→ 结算 CTA（仅打开时）；`.plc-hud` 容器 `pointer-events:none`，只让内部按钮可聚焦；不出现 tabindex > 0。
- **键盘完成答题**：题目选项/输入框的键盘操作沿用现有视图（fillBlank 用 DOM 输入、可 Tab/Enter；quizChoice 是 Pixi 节点，不在 DOM 焦点序列——在步骤 3 给 `quizView` 增加键盘选择：焦点在 `.plc-root` 时按数字键 1–9 选择对应选项、Enter 提交，并在 `accessibleText` 中给出提示「按数字键选择，回车提交」；同时 `aria-live` 区域播报选项列表）。这条写入步骤 3 DoD 与 e2e 键盘用例。

### 8.3 对比度与不依赖颜色

- **阈值**：正文文字对比度 ≥4.5:1；大字（≥24px 或 ≥18.66px 粗体）≥3:1；非文本 UI 组件（焦点环、按钮边界、进度条填充、图标）≥3:1（WCAG 1.4.3 / 1.4.11）。
- **主题预设**：`src/shared/themePresets.ts` 的 6 个预设（`classroom`、`playful`、`calm`、`contrast`、`tech` 与 `custom`，其中前 5 个为内置预设，`custom` 由用户显式覆盖生成，R8）中 5 套内置预设的每一对「前景/背景」都在注释里给出对比度数值，并在 `tests/themePresets.test.ts` 用亮度公式断言满足阈值（`custom` 按同一阈值校验）；HUD 文字置于不透明/高对比度底上（深色页用 `rgba(8,16,17,0.86)` 底 + `#EAF2EF` 文字，浅色页用 `#FFFFFF` 底 + `#16211F`），不把文字直接压在随机背景上。`contrast` 预设专为投影/低视力设计（纯黑底白字 + 金色强调，≥7:1）。
- **不靠颜色单独传意**：对/错同时用形状（✓ / ✗）、文案（`correctText`/`wrongText` 或配方文案「答对了」「再想想」）、音效（上行/下行）、高亮描边与读屏播报；星级同时显示「★×n」文字/`aria-label`；连击用「×1.5 连击 3」文字而非仅变红；进度条同时显示「已完成 x / y」；提示区用文字而非仅边框变色。现有 `quizView`/`fillBlankView` 等的 `correctColor`/`wrongColor` 保留，但新增反馈不以其为唯一区分手段。
- **投影模式**：`classroom.projectionMode` 下正文字号 ×1.15、粒子 ×0.6、音效 −3dB、禁用震屏；结算/HUD 字号同步放大；1280×720 下关键数字 ≥18px。

### 8.4 `aria-live` 与 `role=status` 播报规则

- **现有区域**：`.plc-sr-status`（`role="status" aria-live="polite" aria-atomic="true"`，`buildDom` 约 395-397 行）用于整页切换播报；`.plc-sr-content`（`role="region" aria-label="当前页面内容"`）用于读屏浏览当前页（`updateAccessiblePageSummary` 1043-1073）。两者保持原有用途，不重复播报。
- **新增区域**：`.plc-sr-hud`（`role="status" aria-live="polite" aria-atomic="true"`，初始为空存在于 DOM——不在事件发生时动态创建，避免首条静默）；`.plc-sr-status` 只用页面切换；`.plc-sr-hud` 只播报里程碑与结算，不逐答必播、不播报数字滚动帧。
- **播报内容与节流**：仅以下事件写 `.plc-sr-hud`：升级（「升级到 Lv.3，当前 320 经验」）、连击 3/6/9（「连击 3，得分 ×1.5」）、完成度跨 25/50/75/100%（「已完成 6/8，首次正确率 83%」）、徽章（「获得徽章：一次就对」）、学习路径节点完成（「学习路径 3/6」）、结算打开（「本课完成：得分 860，首次正确率 83%，2 星，获得 2 枚徽章」）、页面转场跳过（可选，不播报也可以）。节流 ≥400ms（`a11y.throttleMs`），同一时刻只保留最新一条（队列 latest-wins），每条 ≤60 字、1–2 句；同一 drain 内多个里程碑合并为一条（最多两句）。`aria-live` 区域文本用 `textContent` 更新（不追加节点，保证读屏整条重读）。
- **答案对错播报**：沿用现有机制——`quizView`/`tabsView` 的 `accessibleText()`（`quizView.ts:357-374`、`tabsView.ts:230-242`）与 `player.updateAccessiblePageSummary` 的 `nodeTexts` 覆盖；步骤 3 为 `fillBlank`、`sortable`、`matching`、`timer` 补 `accessibleText()`（返回「答案正确」「还差 1 次机会」「提示：…」「答案已揭示：…」），把判题结果写入 `nodeTexts` 并调 `ctx.hooks.requestAccessibleRefresh?.()`，由 `.plc-sr-status` 播报（与页面摘要合并，不另开 live region）。
- **不给读屏刷屏**：不把 XP 滚动、粒子、连击 Toast 的每个中间状态写进 live region；HUD 的可见数字 `aria-hidden="true"`，语义由 `role=progressbar` 的 `aria-valuenow`/`aria-valuetext` 与 `.plc-sr-hud` 里程碑提供。

### 8.5 读屏摘要文本与预算

- **复用**：`src/shared/accessibleText.ts` 的 `buildPageAccessibilitySummary(page, variables, options)`（163 行起）、`PageAccessibilityOptions`（11-17 行：`isVisible`、`nodeTexts`）、`ACCESSIBLE_SUMMARY_LIMIT = 400`（26 行）、`ACCESSIBLE_DETAILS_LIMIT = 1200`（27 行）、`buildPageAnnouncement`（`runtime/accessibility.ts:69-85`）。
- **扩展点 1（不改旧输出）**：`PageAccessibilityOptions` 新增可选 `extraSummary?: string`（≤60 字，游戏状态摘要，如「Lv.3，320/450 经验，连击 3，已完成 4/6」），`buildPageAccessibilitySummary` 在拼好的 `summaryRaw` 末尾以「；」追加，仍受 `ACCESSIBLE_SUMMARY_LIMIT` 截断；`details` 末尾追加一行「游戏状态：…」。不传 `extraSummary` 时输出与现在逐字相同（`tests/accessibleText.test.ts` 保持通过）。
- **扩展点 2**：`buildPageAnnouncement` 的 options 透传 `extraSummary`；`player.updateAccessiblePageSummary` 在 `gameState` 存在时构造 `extraSummary = gameState.readonlyValue('level')…`（由 `gameRules.formatHudSummary(snapshot)` 纯函数生成，单测覆盖，≤60 字）。
- **扩展点 3**：`collectNodeText`（45 行起）对 quizChoice/fillBlank/sortable/matching 额外可读取 `view.accessibleText()`（已通过 `nodeTexts` 机制覆盖，无需改 `collectNodeText`）；`guide` 气泡文本不进页面摘要（由 `.plc-sr-hud` 播报），避免摘要超 400 字。
- **预算**：`summary` ≤400 字（游戏摘要 ≤60 字，占用原预算而不是另开区域）；`details` ≤1200 字；`.plc-sr-hud` 单条 ≤60 字；引导气泡单条 ≤54 字；结算播报 ≤80 字（单条，不按幕重复）。测试断言：`buildPageAccessibilitySummary(page, vars, { extraSummary })` 长度 ≤ `ACCESSIBLE_SUMMARY_LIMIT`，且未传 `extraSummary` 时与旧结果 `deepEqual`。

### 8.6 静音 / 音量 / 暂停控制与偏好持久化（WCAG 1.4.2）

- **静音按钮**：`buildDom` 中静音按钮条件扩展为 `hasAudio || (game?.enabled && game.sound.enabled)`（`buildDom()` 第 321 行声明 `hasAudio`、361 行用于静音按钮渲染）；`aria-label` 为「静音」/「取消静音」，`aria-pressed` 反映当前静音状态；图标沿用 `playerIcon('mute'|'volume')`。点击（`bindUiEvents` 433 行）改为 `audioEngine.setMuted(!muted)` 并持久化。快捷键 `M`。
- **音量控制**：HUD 设置小面板内 `<input type="range" min="0" max="100" step="5" aria-label="音量">`，`aria-valuetext` 显示百分比；修改即 `audioEngine.setVolume(v/100)` 并持久化；滑块高 ≥44px（触控目标）。
- **暂停自动运动**：`calm`/`off` 档位与 `M`/`?motion=` 覆盖提供「停止循环/停止动效」的用户控制，满足 WCAG 2.2.2（自动开始、持续 >5s 的移动内容可暂停/停止/隐藏）；BGM 默认关闭；结算/转场/引导均可跳过或关闭。
- **偏好持久化**：`localStorage` 键 `pixi-lowcode:audio:v1:<projectId>`（`{ muted, volume }`）与 `pixi-lowcode:motion:v1:<projectId>`（`MotionLevel`）；读写 try/catch（Safari 隐私模式/禁用存储时抛错），失败时退化为实例内存字段，页面内仍可切换但不保留；不写 cookie，不引外部服务。偏好优先级：URL 参数（`?motion=` / `?sfx=off`）> 用户本地偏好 > 项目设置默认。项目设置 `sound.mutedByDefault` 仅作为无本地偏好时的初始值。

### 8.7 触控目标 ≥44px

- `.plc-btn` 当前 42px（`styles.ts:528-532` 在 ≤480px 媒体查询里改为 42px）需统一到 ≥44×44 CSS px（含边框的点击区域）——把基础尺寸与移动断点都提高到 44px，并给 `.plc-page-btn` 同高；新增控件：静音 44×44、音量滑块把手 ≥44×44（`::-webkit-slider-thumb` 44px）、HUD 设置按钮 44×44、引导下一步/关闭 44×44、结算 CTA 高 ≥48px、跳过按钮 44×44、章节卡跳过 44×44。
- 练习题选项行、输入框沿用现有尺寸（quiz 选项行高 ≥56px、fillBlank 输入高度足够），不缩小。
- 触控与鼠标共用 `pointertap`/`click`；触屏滑动翻页（`handlePointerDown/Up` 2329-2348）保留；转场跳过可点 `.plc-transition-skip`（≥44px，右下角，仅转场 ≥300ms 后出现，2s 后淡出但保留可聚焦）。

### 8.8 字体缩放不破版

- HUD/结算/引导的尺寸使用 `calc(var(--plc-scale) * Npx)` 与 `clamp()`；容器 `max-height: 90vh; overflow: auto`；文字 `overflow-wrap: anywhere`；不写死高度（用 `min-height`）；结算统计卡用 `grid` + `minmax`，在 200% 浏览器缩放或 OS 字体 150% 下允许换行与滚动，不裁切文字（e2e 用 `page.emulateMedia`? 不行——用 `page.setViewportSize({1440,900})` + `deviceScaleFactor` 两个视口 + CSS `zoom: 2` 检查无横向溢出：`document.documentElement.scrollWidth <= clientWidth`）。
- Pixi 画布内文字（引导气泡/飘字）不随浏览器字体缩放，按设计 px 与 `--plc-scale` 独立处理；正文内容仍在原节点中，由项目画布缩放自适应（现有 `handleResize` 等比缩放）。

### 8.9 测试方法（不新增依赖）

- **不引 axe-core**（遵守不新增依赖）：用 Playwright 内联断言替代 axe 子集：
  1. 对比度：在 e2e `a11y.spec.ts` 中写 `contrastRatio(fg, bg)` 辅助函数（按 WCAG 相对亮度公式），读取 HUD/结算/引导按钮的 `getComputedStyle` 颜色并对主题预设逐一断言 ≥4.5 / ≥3；
  2. 角色与属性：`expect(locator).toHaveAttribute('role','progressbar')`、`aria-live`、`aria-modal`、`aria-pressed`、按钮可访问名称 `getByRole('button', { name: '再挑战一次' })`；
  3. 键盘：`page.keyboard.press('Tab')` 循环，断言每次 `document.activeElement` 的可见焦点环（`outlineStyle !== 'none'`）与顺序；`Enter`/`Space` 跳过转场与结算；`M` 静音、`R` 结算、`1`–`9` 选项；
  4. reduced-motion：`page.emulateMedia({ reducedMotion: 'reduce' })` 下断言 `window.__plcPerf.snapshot()` 的粒子活跃数为 0、转场 elapsed ≤150ms、`.plc-root` 的 `data-motion="calm"`；
  5. 触控尺寸：遍历新按钮 `boundingBox()` 断言 `width >= 44 && height >= 44`；
  6. 读屏文本：断言 `.plc-sr-hud` 只在里程碑更新、两次更新间隔 ≥400ms（`MutationObserver` 记录时间戳）；
  7. 字体缩放：`document.body.style.zoom = '2'` 后断言无横向溢出。
- 单元测试层面：`tests/accessibleText.test.ts` 追加 `extraSummary` 长度预算断言；`tests/themePresets.test.ts` 用纯亮度公式断言每套主题的对比度。

---

## 9. 实现步骤清单

> 与 `docs/research/00-plan.md` 第七节一致的 8 步；合计 17.0 小时（14–18 小时区间），每步 1–4 小时。每步完成后执行 `node scripts/task-watchdog.mjs touch implementation "完成步骤 N：……"`（不自动提交 git）。路径均相对 `apps/pixi-lowcode/`。

### 步骤 1：运行时游戏反馈层基础

- **目标**：建立共享纯逻辑 + 游戏会话 + 反馈层 + 音效引擎 + HUD + 结算的最小闭环（不接任何模板，不改编辑器）。
- **涉及文件**：
  - 新建：`src/shared/gameRules.ts`、`src/shared/questionSession.ts`、`src/shared/sfxPresets.ts`、`src/shared/feedbackPresets.ts`、`src/shared/themePresets.ts`、`src/runtime/gameState.ts`、`src/runtime/feedback.ts`、`src/runtime/juiceFx.ts`、`src/runtime/audioEngine.ts`、`src/runtime/hud.ts`、`src/runtime/results.ts`、`src/runtime/perf.ts`（初版：采样 + `forceTier`）。
  - 修改：`src/shared/types.ts`（6.2 全部类型）、`src/shared/defaults.ts`（`DEFAULT_QUIZ_BEHAVIOR`、`typeDefaults` 四类节点 behavior）、`src/shared/validation.ts`（`normalizeGameSettings` 等）、`src/shared/nodeOps.ts`（behavior 深拷贝）、`src/runtime/player.ts`（`init`、`buildDom`、`handleTick`、`isRenderIdle`、`wakeTicker`、`finishActivation`、`deactivateCurrent`、`restart`、`resetPage`、`toggleMute`、`handleKeyDown`、`handleResize`、`destroy`、`RuntimeHooks` 新增 `reportOutcome`）、`src/runtime/types.ts`（`RuntimeHooks`、`NodeView.fxScale`）、`src/runtime/viewUtils.ts`（`applyNodeState` 乘 fxScale）、`src/runtime/textures.ts`（`getParticleTexture`）、`src/runtime/styles.ts`（HUD / 结算 / `.plc-sr-hud` 样式，禁用 gap、禁用 `url(`）。
  - 测试：新建 `tests/gameRules.test.ts`、`tests/questionSession.test.ts`、`tests/sfxPresets.test.ts`、`tests/feedbackPresets.test.ts`、`tests/themePresets.test.ts`；扩展 `tests/validation.test.ts`（game 缺省/规范化/幂等、behavior 默认与边界）。
- **关键任务**：实现 6.3 全部纯函数与默认值；`GameSession` 订阅/重入保护/`game.*` 只读变量（在 `getVariableValue` 与 `getVariables` 接入）；`JuiceFx` 粒子池/飘字池/弹性/震屏；`AudioEngine` 单例 AudioContext + 总线 + 复音 + 节流 + 持久化；`ProgressHUD` 与 `ResultsOverlay` DOM 结构与渲染；`FeedbackDirector` 配方编排与首反馈计时；`PerformanceGovernor` 采样与 `window.__plcPerf`。`game.enabled=false` 时一切零副作用。
- **完成定义（DoD）**：`npm test` 通过（含新增 5 个测试文件、≥45 条断言）；无 `game` 的旧项目在预览/导出中与改造前行为一致；带 `game.enabled:true` 的手写测试项目在预览中答题后 HUD XP/等级/连击变化、结算四幕可打开与跳过、静音/音量生效并刷新保留；`window.__plcPerf.snapshot()` 可读；`styles.ts` 无 `gap`/`url(`；`F8` 无 Vue 警告。
- **验证命令**：`npm test`；`NODE_OPTIONS=--max-old-space-size=4096 npm run build`；`node node_modules/@playwright/test/cli.js test e2e/runtime.spec.ts`。
- **预估工时**：3.5 小时。
- **依赖/风险与回退**：依赖无（首步）。风险：`player.ts` 单类改动点多（新增约 150 行、减少转场数学前先不搬），若 `handleTick` 扩展引起旧 e2e 失败，回退到「`game` 不存在时走原分支」的 if 包裹；`buildDom` 的 `hasAudio` 改动只影响无音频模板的静音按钮，若 e2e 受影响可加 `data-game` 属性隐藏到步骤 6 再开。

### 步骤 2：转场与多动画编排

- **目标**：语义时长、退出更快、可中断可跳过、章节过场；入场按拍错峰与首屏预算；退场反序。
- **涉及文件**：
  - 新建：`src/shared/choreography.ts`、`src/runtime/transitions.ts`。
  - 修改：`src/shared/types.ts`（`TransitionType` 增 `'chapter'`、`PageTransition.exitRatio`、`PageBeat`、`Page.chapter`）、`src/shared/transitionOptions.ts`（`TRANSITION_SPECS`、`TRANSITION_OPTIONS` 加 `chapter`）、`src/shared/validation.ts`（`normalizeTransition` 的 `exitRatio` 与 `TRANSITION_TYPES`、`normalizePageBeat`、`normalizeChapterCard`）、`src/shared/defaults.ts`（`PageBeat` 默认值常量，不写入默认页面）、`src/shared/animation.ts`（不改 `scheduleEnterClips`；如需导出复用则仅加类型导出）、`src/runtime/player.ts`（迁移 `prepareTransition`/`applyTransitionVisual`/`clearTransitionMasks`/`completeTransition` 到 `transitions.ts`；`gotoPage` 1453 判定改为 `transitions.begin`；`handleTick` 的 pending 分支；`handleKeyDown` 2240 前插入跳过；`step`/`gotoPage` 的 interrupt；`restart`/`resetPage` 的 `NO_TRANSITION` 路径）、`src/runtime/animator.ts`（构造函数新增第 4 参数 `scheduleOverride?: EnterSchedule | null`，`ensureSchedule()`/`enterTotal`/`scheduleItems` 优先用它）、`src/runtime/styles.ts`（`.plc-chapter`、`.plc-transition-skip`）。
  - 测试：新建 `tests/choreography.test.ts`；扩展 `tests/validation.test.ts`（`exitRatio` 缺省不写出、`chapter` 枚举、beat 范围与幂等）。
- **关键任务**：按 6.3.3 实现 `compileBeatSchedule`/`sampleBeatTimeline`/`compileExitSchedule`/`collectBeatCues`/`resolveEnterSchedule`；`PageAnimator` 接入 beat 排布（`buildActive` 1244-1257 传 `resolveEnterSchedule(page.nodes, page.beat, ...)`）；`TransitionDirector` 接管转场并实现 `begin/advance/skip/interrupt`、`exitRatio` 两段曲线、章节卡 DOM、跳过按钮、`calm` 150ms fade（`chapter` 为静态卡停留 `holdMs`）/ `off` 0ms；`handleReducedMotionChange` 映射新档位；转场开始/结束派发 `transitionStart`/`transitionEnd`/`chapter` 事件（可先仅走 `GameSession.dispatch` 或暂存事件队列）。
- **完成定义（DoD）**：`tests/choreography.test.ts` 覆盖分拍/错峰/封顶/钳制/退场反序/seek 确定性/reduced-motion；所有现有转场类型视觉与改造前一致（在 `exitRatio` 缺省时 old 部分按新曲线，无破图）；`fade 260` 等语义时长可在手写页面或模板中生效；转场中按 Space/Esc ≥300ms 可立即完成并恢复输入；`chapter` 页显示章节卡且可跳过；e2e 现有 `runtime.spec`/`export.spec` 通过。
- **验证命令**：`npm test`；`NODE_OPTIONS=--max-old-space-size=4096 npm run build`；`node node_modules/@playwright/test/cli.js test e2e/runtime.spec.ts e2e/export.spec.ts`。
- **预估工时**：2.25 小时。
- **依赖/风险与回退**：依赖步骤 1 的 `GameSession` 事件（若未就绪，事件记录用本地临时队列）。风险：迁移转场数学回归面大——先整体搬移再改曲线，逐类型截图/视频对比；`PageAnimator` 构造参数为可选，旧调用（编辑器时间线预览）不受影响；如 `transitions.ts` 出现不可控回归，可让 `TransitionDirector` 内部先调用原 `applyTransitionVisual` 逻辑（保留旧实现），新特性（exitRatio/跳过/章节）逐一启用。

### 步骤 3：互动节点游戏化升级与即时反馈

- **目标**：四类判题节点接入 `QuestionSession` + `QuizBehavior`；按钮/计时器/翻转卡/标签页等操作型节点接入即时反馈事件；视图 `accessibleText` 补全；键盘作答。
- **涉及文件**：
  - 修改：`src/runtime/quizView.ts`、`src/runtime/fillBlankView.ts`、`src/runtime/sortableView.ts`、`src/runtime/matchingView.ts`（接入 `QuestionSession`、`reportOutcome`、提示 UI、剩余次数、揭示答案、键盘选项、`accessibleText`）、`src/runtime/timerView.ts`（`timerTick`/`timerEnd` 上报）、`src/runtime/basicViews.ts`（按钮按下 `buttonPress`、翻转卡 `reveal`）、`src/runtime/tabsView.ts`（切页轻反馈）、`src/runtime/types.ts`（`RuntimeHooks.reportOutcome?`、视图 `accessibleText` 约定）。
  - 新建：可选 `src/runtime/questionUi.ts`（四类题型共享的提示/次数/反馈文案小部件，避免四处重复；如不抽则直接放在各 view）。
  - 测试：扩展 `tests/questionSession.test.ts`（若已通过则跳过）；新增 `tests/outcomeProtocol.test.ts`（可选，测 `reportOutcome` 输入→输出映射的纯函数）。
- **关键任务**：每个视图把「一次判定」改为 `QuestionSession` 驱动；答错显示提示阶梯与剩余次数、用尽次数揭示答案与解析并锁定；答对锁定后可「再做一次」（不计分）；`reportOutcome` 触发 `GameSession` → `FeedbackDirector` → 粒子/飘字/弹性（作用于选项行/输入框/卡片 `view.root`）/音效；`fillBlank/sortable/matching/timer` 补 `accessibleText`；quiz 键盘作答（数字键 + Enter）与 `aria-live` 说明。
- **完成定义（DoD）**：手写测试项目（或现有 `photosynthesis` 中已启用的 quiz）答对后 100ms 内出现飘字/粒子/音效（`?debug=perf` 或 `window.__plcPerf` 记录视觉、声音耗时 ≤85/70ms、整体 ≤100ms）；答错 3 次后揭示答案并锁定；重做不加分；四类题型行为一致；现有 `tests/templates.test.ts` 仍通过（模板未改）；e2e 新增「答题反馈、连击、提示」用例通过。
- **验证命令**：`npm test`；`node node_modules/@playwright/test/cli.js test e2e/gameplay.spec.ts`（本步先提交测试骨架与前三用例）。
- **预估工时**：2.25 小时。
- **依赖/风险与回退**：依赖步骤 1（`FeedbackDirector`/`GameSession`）；与步骤 2 无强依赖（可并行，但建议顺序执行）。风险：`quizView.ts` 的 `rebuild()` 每次重建容器会清空 `fx` 目标；解决方案：弹性目标传 `view.root`（不随 rebuild 销毁），飘字/粒子在 `fxLayer` 不受影响；`fillBlank` 是 DOM 输入框，弹性作用于 `view.root`。回退：若某类视图改动回归，可在 `QuizBehavior` 缺省（行为默认值等价于旧版：3 次尝试、无提示）下回退到旧判定路径（保留 `behavior` 但 `attempts=1, hints=[]` 的兼容模式），并按题型逐个切换。

### 步骤 4：模板改造批次 A（11 套教学课件）

- **目标**：11 套教学课件（`photosynthesis`、`pythagoras`、`poem-mountain-autumn`、`english-airport`、`optics-lens`、`silk-road`、`water-cycle`、`chemistry-neutralization`、`fraction-intro`、`fire-safety`、`python-basics`）显式开启 `settings.game` 并套用统一骨架：开局钩子、按拍入场、语义转场、题目行为（尝试/提示/揭示）、HUD/学习路径、徽章 6–8 枚、四幕结算；每套只改游戏化与节奏相关字段，**保留全部教学内容与知识点**（依据第 5 节映射表逐套执行）。
- **涉及文件**：
  - 修改：`src/templates/helpers.ts`（新增 `withGame(project, partial)`、`gamePreset(kind)`、`beat(enabled?)`、`stepGuide` 等小助手；`makeProject` 支持 `game` 入参，不改变未启用模板的输出）、`src/templates/photosynthesis.ts`、`pythagoras.ts`、`poemMountainAutumn.ts`、`englishAirport.ts`、`opticsLens.ts`、`silkRoad.ts`、`waterCycle.ts`、`chemistryNeutralization.ts`、`fractionIntro.ts`、`fireSafety.ts`、`pythonBasics.ts`。
  - 测试：扩展 `tests/templates.test.ts`（新增：启用游戏的模板必须满足 `badges` 5–10、`learningPath` 5–7、`transition.type` 与语义时长、`chapter` 页有 `chapter` 元数据、`Page.beat` 范围合法；`PAGE_TRANSITION_TYPES` 增 `'chapter'`）；扩展 `tests/templates.test.ts:1009-1043` 的覆盖断言不变（不新增触发/动作类型）。
- **关键任务**：用 `helpers.ts` 的批量助手给 11 套模板加 `settings.game.enabled=true` 与 `theme.preset`；每套选 6–8 枚质量型徽章（如「一次就对」「无提示通关」「连击达人」「错后改对」「章节全对」）与 5–7 节点学习路径；为既有 quiz/fillBlank/sortable/matching 节点补 `behavior`（hints 三级、attempts 3、scoreWeight、required）；把每页入场从 `afterPrev+80ms` 长链按 `Page.beat` 重排（首屏 ≤800ms，每页循环 ≤3）；普通页转场按语义设时长（fade 260 / slide 300 / chapter 480），章节页加 `chapter` 卡；封面/目标页加一句钩子与首个可操作入口；末页加结算触发（默认 `trigger:'end'`）与静态小结保留。
- **完成定义（DoD）**：11 套模板全部 `game.enabled=true` 且通过 `tests/templates.test.ts` 全部断言（含新增游戏化断言）；每套在预览中可完整走完：封面 → 答题（有提示/重试）→ HUD 更新 → 章节卡 → 末页结算四幕（4–8s，可跳过，CTA 重开）；每页首屏入场 ≤800ms、循环 ≤3；`tests/templates.test.ts` 新增断言通过；11 套导出 HTML 单文件 ≤2.0MB（实测记录表写入步骤 8 文档）。
- **验证命令**：`npm test`；`node node_modules/@playwright/test/cli.js test e2e/content.spec.ts e2e/gameplay.spec.ts`；`node node_modules/@playwright/test/cli.js test e2e/export.spec.ts`。
- **预估工时**：2.5 小时。
- **依赖/风险与回退**：依赖步骤 1–3。风险：11 套模板共约 45 个交互题与大量入场片段，手改量大——用 `helpers.ts` 批量助手与脚本化批量插入（不改教学文案）；若超时，按第 5 节优先级先完成 high 优先的 6 套（photosynthesis、pythagoras、poem-mountain-autumn、english-airport、water-cycle、fire-safety 等），其余在步骤 5 的预算内补齐并记录。回退：单套模板若回归，可先将该套 `game.enabled` 置回 false（零改动兼容路径仍可播放），不影响其余模板与测试。

### 步骤 5：模板改造批次 B（其余 9 套）

- **目标**：其余 9 套（`flowpilot`、`annual-review`、`pulse-3-dashboard`、`tea-consumer-insight`、`seed-pitch`、`delivery-sop`、`flowpilot-quickstart`、`editor-onboarding`、`component-gallery`）同样开启游戏化：功能演示/内容汇报用「任务清单/关卡解锁/数据侦探」等轻玩法包装（依据第 5 节），不改变原演示/汇报内容与数据。
- **涉及文件**：修改 `src/templates/flowpilot.ts`、`annualReview.ts`、`pulseDashboard.ts`、`teaConsumerInsight.ts`、`seedPitch.ts`、`deliverySop.ts`、`flowpilotQuickstart.ts`、`editorOnboarding.ts`、`componentGallery.ts`；必要时补充 `src/templates/helpers.ts` 助手；扩展 `tests/templates.test.ts` 新增断言（覆盖批次 B）。
- **关键任务**：同步骤 4 的统一骨架；内容汇报类用 `classroom.leaderboard='off'`（默认）、以「完成度 + 首次正确率」为主指标；`component-gallery` 用 9 馆集章（徽章 8 枚上限内）与学习路径 6 节点；`pulse-3-dashboard` 给 11 张图表补「读数任务」题（多为 `required:false` 选做、`scored:true`）；`annual-review`/`tea-consumer-insight` 的阅读页补 1 个轻互动；全部按第 5 节逐套执行。
- **完成定义（DoD）**：9 套模板通过 `tests/templates.test.ts` 全部断言；每套可完整走完游戏化流程（或对纯展示页合理跳过）；全部 20 套模板导出体积 ≤2.0MB 且运行时 ≤865KB；`e2e/content.spec.ts` 模板筛选/搜索/详情不受影响。
- **验证命令**：`npm test`；`NODE_OPTIONS=--max-old-space-size=4096 npm run build`；`node node_modules/@playwright/test/cli.js test e2e/content.spec.ts e2e/export.spec.ts`。
- **预估工时**：1.5 小时。
- **依赖/风险与回退**：依赖步骤 4 的助手与范式。风险：`component-gallery` 的 21 类节点体验页不能因游戏化破坏原交互；回退：单套 `game.enabled=false` 可回退到旧体验。

### 步骤 6：编辑器、配置字段与独立 HTML 导出适配

- **目标**：所有新字段有编辑入口、校验与默认值；导出 HTML 离线可用、静音/HUD/结算/引导/可访问性齐全、体积达标、无 `url(`。
- **涉及文件**：
  - 修改：`src/components/ProjectSettingsDialog.vue`（游戏化设置 / 节奏与反馈 / 引导角色 3 分区）、`src/components/editor/inspector/PagePropsEditor.vue`（退出比例、节奏编排、章节过场、本页引导、游戏化钩子）、`src/components/editor/inspector/TypeSpecificFields.vue` 及 `fields/QuizFields.vue`、`FillBlankFields.vue`、`SortableFields.vue`、`MatchingFields.vue`（答题行为区）、`src/stores/editor.ts`（`scheduleItems`/`timelineDuration` 改用 `resolveEnterSchedule`；新增 `updateGameSettings`、`validateGameSettings` 的接入）、`src/components/ExportDialog.vue`（只读说明与体积提示）、`src/shared/exportHtml.ts`（`color-scheme` 元信息与壳样式）、`src/shared/search.ts`（可选索引 hints）、`src/runtime/export-entry.ts`（回归确认，必要时加 `?debug` 透传）、`src/runtime/player.ts`（`hasAudio` 条件、`?debug=perf`/`?motion`/`?perf` 读取）。
  - 测试：扩展 `tests/validation.test.ts`（新字段边界、`validateGameSettings`）、`tests/exportHtml.test.ts`（`url(` 断言、体积上限）、`tests/search.test.ts`（如加 hints）。
- **关键任务**：按 6.7 为每个字段提供控件与校验提示；所有 Vue 改动使用 `<script setup lang="ts">`、`ref`、中文用途注释、CSS 禁 gap；编辑器时间线反映 beat 错排；`ExportDialog` 不新增 `ExportOptions` 键；导出 HTML 验证 HUD/静音/结算/引导与无外链。
- **完成定义（DoD）**：在编辑器中打开任意模板即可看到游戏化设置与各页节奏/引导配置并可修改撤销（`captureDoc/applyDoc` 生效）；非法输入被钳制/回退并有中文提示；新增/删除徽章与路径节点可用；`tests/exportHtml.test.ts` 新增断言通过；`e2e/editor.spec.ts`、`e2e/export.spec.ts` 全绿；导出 HTML 独立打开后 HUD、静音、结算、引导均可用且无 `url(`、无外链。
- **验证命令**：`npm test`；`NODE_OPTIONS=--max-old-space-size=4096 npm run build`；`node node_modules/@playwright/test/cli.js test e2e/editor.spec.ts e2e/export.spec.ts e2e/content.spec.ts`。
- **预估工时**：2.0 小时。
- **依赖/风险与回退**：依赖步骤 1–5（字段与模板已定）。风险：`ProjectSettingsDialog.vue` 已 368 行，新增分区后需控制单文件规模——可拆 `src/components/GameSettingsSection.vue` 等子组件（新文件，仍 `<script setup lang="ts">`）；`PagePropsEditor.vue`（320 行）同理拆 `BeatFields.vue`/`GuideFields.vue`。回退：若某分区校验影响保存，先隐藏该分区（控件不写库），不影响运行与导出。

### 步骤 7：可访问性、reduced-motion 与性能优化

- **目标**：落实第 8 节全部条目与第 7 节降级/省电；补性能采样与调试面板；通过可访问性 e2e。
- **涉及文件**：修改 `src/runtime/accessibility.ts`（`buildPageAnnouncement` 透传 `extraSummary`）、`src/shared/accessibleText.ts`（`extraSummary` 选项）、`src/runtime/player.ts`（`motionLevel`、`handleKeyDown` 新键位、`.plc-sr-hud` 播报调度、`window.__plcPerf`、`data-motion`、后台暂停）、`src/runtime/hud.ts`/`results.ts`/`guide.ts`/`transitions.ts`/`juiceFx.ts`（calm/off 分支、aria 属性、焦点管理、触控尺寸）、`src/runtime/styles.ts`（focus-visible、aria 相关样式、默认 44px 控件、`@media (prefers-reduced-motion: reduce)` 保留、无 `url(`）、`src/runtime/perf.ts`（阈值/滞回完整）、`src/shared/themePresets.ts`（对比度数值修正）。
  - 测试：新建 `e2e/a11y.spec.ts`；扩展 `tests/themePresets.test.ts`、`tests/accessibleText.test.ts`。
- **关键任务**：8.1–8.9 逐条落地；`?debug=perf` 面板与 `window.__plcPerf`；低端初始档位；`maxFPS 30`；投影模式；对比度内联断言；键盘 e2e。性能基准测量：首屏可交互 ≤1.5s、首反馈 ≤100ms、无空白帧（用 `performance.mark` 记录）。
- **完成定义（DoD）**：`e2e/a11y.spec.ts` 全部通过；`page.emulateMedia({reducedMotion:'reduce'})` 下无粒子/震屏/弹性、转场 ≤150ms；`?motion=off` 0ms 切页；键盘可完成翻页、答题、跳过、结算、静音、引导；所有新按钮 ≥44px；对比度断言通过；`?debug=perf` 显示正常且 `__plcPerf` 可读；`npm test` 与现有 e2e 全绿。
- **验证命令**：`npm test`；`node node_modules/@playwright/test/cli.js test e2e/a11y.spec.ts e2e/gameplay.spec.ts`；`node node_modules/@playwright/test/cli.js test`。
- **预估工时**：1.5 小时。
- **依赖/风险与回退**：依赖步骤 1–3（各覆盖层已完成）。风险：`styles.ts` 的全局 `@media (prefers-reduced-motion: reduce)` 会让 CSS transition 全部失效，HUD 数字滚动是 JS 实现（不受影响，已单独处理）；44px 控件尺寸可能挤占小屏控制条——移动端断点内允许换行或收纳到「更多」菜单；回退：某项可访问性改动若引起 e2e 回归，可保留语义与 ARIA、仅回退视觉尺寸调整并记录。

### 步骤 8：全量测试、端到端测试、构建与文档收尾

- **目标**：补齐第 10 节全部测试与验收数据；全量回归；更新文档（`docs/research/99-design-mapping.md` 落实情况、实现记录与体积/性能实测表）；看门狗收尾。
- **涉及文件**：新建 `e2e/gameplay.spec.ts`、`e2e/a11y.spec.ts`（若步骤 3/7 仅建骨架则此处补全）；修改 `e2e/helpers.ts`（新增 `openTemplatePreviewWithGame`、`answerQuiz` 等辅助）、`e2e/export.spec.ts`、`tests/exportHtml.test.ts`（20 套模板体积断言）、`docs/research/99-design-mapping.md`（追加实现记录与验收表；不改第 1–9 节结论）、`docs/research/00-plan.md`（勾选第七节步骤复选框）。
  - 不改：任何源码功能的回退；只补测试与文档。
- **关键任务**：运行全部单测（预期 390+ 项）与全部 e2e（预期 30+ 项）；`npm run build`；实测 20 套模板导出体积与运行时 min/gzip；首屏/首反馈/帧率实测（`window.__plcPerf`）；按 10.6 人工清单逐条打勾（含课堂投影可读性：1280×720 视口、HUD 关键数字 ≥18px、正文对比度）；记录 `docs/research/99-design-mapping.md` 的验收结果表；执行 `node scripts/task-watchdog.mjs touch implementation "完成步骤 8"`。
- **完成定义（DoD）**：`npm test`、`NODE_OPTIONS=--max-old-space-size=4096 npm run build`、`node node_modules/@playwright/test/cli.js test` 三者全部通过且记录数量；运行时 minified ≤865KB、gzip ≤248KB；20 套模板导出 HTML 全部 ≤2.0MB；10.6 清单 10–15 项全部勾选或有书面豁免；`docs/research/99-design-mapping.md` 含实现记录与实测数据；无未清理的调试代码（`console.log` 仅保留 `?debug` 分支）；`window.__plcPerf` 在非调试时只读暴露。
- **验证命令**：`npm test`；`NODE_OPTIONS=--max-old-space-size=4096 npm run build`；`node node_modules/@playwright/test/cli.js test`；`node scripts/task-watchdog.mjs status`。
- **预估工时**：1.5 小时。
- **依赖/风险与回退**：依赖步骤 1–7 全部完成。风险：全量 e2e 时长约 10–15 分钟，批量失败先按记忆规则单独重跑再定性；若某新用例在无 GPU 的 CI 环境不稳定，将其断言改为 `test.skip(!supported)` 并在文档记录；回退：文档/测试不改变运行行为，可独立回滚单条用例。

**步骤汇总表**

| 步骤 | 工时 | 依赖 | 主要产出 | 验证 |
| --- | --- | --- | --- | --- |
| 1 运行时游戏反馈层基础 | 3.5h | — | 6 个 shared 纯模块；`gameState`/`feedback`/`juiceFx`/`audioEngine`/`hud`/`results`/`perf`；types/defaults/validation；styles 基础样式 | `npm test`、`npm run build`、`e2e/runtime.spec.ts` |
| 2 转场与多动画编排 | 2.25h | 步骤 1 | `choreography.ts`、`transitions.ts`、`TRANSITION_SPECS`、`Page.beat`/`chapter`/`exitRatio`、`animator` 接入 beat、章节卡/跳过 | `tests/choreography.test.ts`、`npm test`、`e2e/runtime.spec.ts`、`e2e/export.spec.ts` |
| 3 互动节点游戏化升级 | 2.25h | 步骤 1（建议在 2 后） | 四类判题 view 接 `QuestionSession`、`reportOutcome`、提示/重试/揭示、计时器/按钮/翻牌反馈、键盘作答、`accessibleText` | `e2e/gameplay.spec.ts` 前三用例、`npm test` |
| 4 模板改造批次 A | 2.5h | 步骤 1–3 | 11 套教学课件启用游戏化（徽章、路径、行为、节奏、章节、结算） | `tests/templates.test.ts`、`e2e/content.spec.ts`、`e2e/gameplay.spec.ts` |
| 5 模板改造批次 B | 1.5h | 步骤 4 | 其余 9 套模板启用游戏化（任务/关卡/集章轻玩法） | `tests/templates.test.ts`、`e2e/export.spec.ts`、体积实测 |
| 6 编辑器、配置字段与导出适配 | 2.0h | 步骤 1–5 | 项目设置 3 分区、页面属性 5 分区、题型「答题行为」、时间线拍显示、导出壳与静音/体积适配 | `tests/validation.test.ts`、`tests/exportHtml.test.ts`、`e2e/editor.spec.ts`、`e2e/export.spec.ts` |
| 7 可访问性、reduced-motion 与性能 | 1.5h | 步骤 1–3 | 三档动效、键盘/焦点/对比度/aria-live/触控/缩放、`perf.ts` 阈值与 `?debug=perf`、`__plcPerf` | `e2e/a11y.spec.ts`、`npm test`、全量 e2e |
| 8 全量测试与文档收尾 | 1.5h | 步骤 1–7 | 完整 e2e/单测/体积/性能实测记录、文档更新、看门狗 touch | `npm test`、`npm run build`、`node node_modules/@playwright/test/cli.js test`、`task-watchdog status` |
| **合计** | **17.0h** | — | — | — |

---

## 10. 验收标准与测试方法

### 10.1 自动化单测（`npm test`，新增 `tests/*.test.ts`，沿用 `node:test` + `node:assert/strict` 与 `tests/register-alias.mjs` 的 `@/` 别名）

| 新增/扩展测试文件 | 断言要点（每条至少 1 个 `test`，边界值必测） |
| --- | --- |
| `tests/gameRules.test.ts` | `attemptScoreFactor`：第 1/2/3/4+ 次与自定义阶梯、越界钳制；`questionPoints`：积分 = basePoints × 阶梯 × 连击 × 权重，下限 0——默认 `hintPenalty = 0`（R1）时 `hintsUsed` 不影响得分、显式 `hintPenalty > 0` 时按 `(1 − hintPenalty × hintsUsed)` 扣减；`comboMultiplier`：0/2/3/5/6/8/9/12 与禁用；`comboMilestoneXp` 恰命中阈值；`clampComboXp` 上限 ≤20%；`perQuestionXp`：N=4→190、6→125、9→85、13→60、19→40，钳制 25/200；`xpForAttempt`：`attemptFactors = [1, 0.7, 0.4, 0]`（R2）——`perQuestionXp = 85` 时第 1/2/3 次答对 = 85 / 60 / 34，用尽次数揭示后答对 = 0 分 0 XP，已完成重做 = 0；`levelForXp`：0、59、60、149、150、279、280、449、450、659、660、999 的 level/threshold/next/progress；`xpRollDurationMs`：gain 1→350ms、10→570ms、100→790ms、660→970ms、1e9→1800ms；`starRating`：0★（未完成）、1★、2★（70%）、3★（85% 且无提示）、用提示后最高 2★、临界 69%/70%、84%/85%；`evaluateBadges`：各 criterion 首次达成、已获得不重复、隐藏徽章、`maxPerSession`；`resolveMotionLevel`：auto/full/calm/off × system reduce × userOverride；`guideAutoMs`：0 → 0，10 字 → 3200ms；`advanceCombo`：3/6/9 跨档、答错清零。 |
| `tests/questionSession.test.ts` | 初始 `idle`；3 次答错 → 末次 `revealed`；第 2 次答对 → `correct{attempt:2, firstTry:false, scoreFactor:70}`；答错后 `hint` tier 1→3 不越界、无提示时 `ignored`；`correct` 后 `submit/hint` 返回 `ignored`（重入）；`retry` 保留 attempt 且不计分；`reset(true)` 全清、`reset(false)` 保留首答；`timeout` → `revealed`；`scored:false` 不产分；`firstTryCorrect` 只在首次 submit 写入。 |
| `tests/choreography.test.ts` | `compileBeatSchedule`：`delay` 0/600 分两拍；`afterPrev` 并入同一拍并错峰 50ms；`maxStaggerItems` 封顶；`firstScreenBudgetMs` 800 触发压缩与 `penalties`；单段钳制 100–450 且原 `clip.duration` 不变；`heroNodeIds` 优先；`compileExitSchedule` 逆序且时长 ×0.65；`sampleBeatTimeline` 同一 timeMs 两次 `deepEqual`、越界 `done:true`；`collectBeatCues` 半开区间；`reducedMotion` → `immediate:true` 且 `tracks` 为空；`resolveEnterSchedule` 在 beat 缺省时与 `scheduleEnterClips` 逐项相等。 |
| `tests/sfxPresets.test.ts` | `SFX_CUE_IDS.length` 在 12–24（实际 21）；每条 id 唯一；频率 40–4000、attack 3–15、release 40–200、`totalMs` 60–900、`priority` 1–3、`throttleMs ≥ 40`；每条 `notes` 非空且 `totalMs` ≥ 末音结束；`validateCueSpec` 对越界返回中文说明；`SFX_THEMES` 4 套覆盖合法；`JSON.stringify(SFX_CUE_SPECS).length ≤ 4096`；`combo3/6/9` 音高递增。 |
| `tests/feedbackPresets.test.ts` | 每个 `FeedbackEventType` 都有配方；粒子三档落在 6–8 / 10–20 / 30–40；飘字 600–900ms 且上浮 44–60px；弹性 180–250ms；屏震 `maxOffsetPx` 4–18 且 `resolveFeedbackRecipe` 默认 `screenShake.enabled=false` 时配方不触发震屏；`calm` 列粒子 0/震屏 0/弹性 0；`resolveFeedbackRecipe` 在 `enabled=false` 返回 null；`comboFeedbackCue` 3/6/9 映射正确；`firstFeedbackBudgetMs=100`、`visualBudgetMs=85`、`soundBudgetMs=70`。 |
| `tests/themePresets.test.ts` | 6 个 `ThemePresetId` 预设（`classroom`、`playful`、`calm`、`contrast`、`tech` 与 `custom`，其中前 5 个为内置预设，R8）——断言覆盖 5 套内置预设的 `text/surface`、`accent/surface` 对比度 ≥4.5 / ≥3；`classroom` 的 HUD 文字对比度 ≥4.5；`custom` 按同一阈值校验；hex 小写合法。 |
| `tests/validation.test.ts`（扩展） | `normalizeProject({settings:'bad'}).settings` 仍精确等于 `{defaultTransition:{type:'fade',duration:420,easing:'easeInOutCubic'}}`（既有测试不变）；带 `game` 的输入规范化后字段齐全、越界钳制、未知枚举回退、再次规范化深度相等；`PageTransition.exitRatio` 仅在原数据存在时写出并 clamp 0.25–0.4；`transition.type:'chapter'` 保留；`Page.beat` 缺省不写出、存在时 clamp；`Page.chapter`/`Page.guide` 边界；`behavior` 默认值与 hints/attempts/scoreWeight/timeLimitSec 边界；`validateGameSettings` 的告警（徽章数、路径数、循环数等）。 |
| `tests/modelExpansion.test.ts`（扩展） | `createNode('quizChoice'|'fillBlank'|'sortable'|'matching').behavior` 深度等于 `DEFAULT_QUIZ_BEHAVIOR` 且各节点 hints 不共享数组；`cloneNodeDeep` 后 `behavior.hints` 不共享；既有 `assertIdempotent` 通过。 |
| `tests/accessibleText.test.ts`（扩展） | 传 `extraSummary` 时摘要 ≤400 字且含游戏摘要；不传时与旧结果 `deepEqual`。 |
| `tests/exportHtml.test.ts`（扩展） | `PLAYER_STYLES` 不含 `url(`；`buildExportHtml` 输出 `style` 段不含 `url(`；运行时（若 `public/runtime/pixi-lowcode-runtime.js` 存在）单模板导出 ≤2,097,152 字节；`toBootOptions` 既有断言不变。 |
| `tests/templates.test.ts`（扩展） | 启用 `game` 的模板：`enabled===true`，`badges.items.length` 5–10，`learningPath.nodes.length` 5–7，`hud`/`results` 合法，`chapter` 页有 `chapter` 元数据，`transition.type` 与 `duration` 合法（含 `chapter`），`Page.beat` 范围合法，`behavior.hints.length ≤3`；20 套模板全部 `normalizeProject` 幂等。 |
| `tests/search.test.ts`（若加 hints） | 带 hint 文本的题目可被搜索命中；既有精确列表用例仍通过。 |

### 10.2 Playwright 端到端场景清单（新增 `e2e/gameplay.spec.ts`、`e2e/a11y.spec.ts`；扩展 `e2e/export.spec.ts`；沿用 `e2e/helpers.ts` 的 `openTemplateEditor`/`openPreview`/`trackPageErrors`）

| 用例 | 步骤与断言 |
| --- | --- |
| 答题反馈 | 打开启用游戏化的模板预览 → 进入题目页 → 答对 → `window.__plcPerf` 记录首反馈视觉 ≤85ms、声音 ≤70ms（或 `?debug=perf` 面板文本）；`.plc-hud-xp-num` / `.plc-hud-score` 数值增加；`.plc-sr-hud` 文本含结果；`.plc-hud-combo` 显示「×1」→ 再答对至连击 3 显示「×1.5」 |
| 连击 | 连续 3 题首答对 → `.plc-hud-combo` 文本含 `×1.5` 与「连击 3」；答错一题后连击归零、进度不掉；`window.__plcGame.snapshot().peakCombo >= 3` |
| 提示与重试 | 答错第 1 次 → 提示 1 出现（`.plc-sr-hud` / 节点摘要）；点「提示」再出提示 2；用尽 3 次 → 揭示答案与解析且锁定；重做后 `attempt` 不重置、不重复加分；用提示后结算星级 <3★ |
| 结算 | 走到末页 → 600ms 后 `.plc-results` 打开（`role=dialog`、`aria-modal=true`）；四幕依次可见（报告、星级、XP 数字滚动、CTA）；按 `Escape` 跳过后 CTA 可见；点 CTA → 回到首页、HUD 清零；`window.__plcPerf.snapshot()` 无异常；全屏庆祝仅首次一次 |
| 跳过转场 | 触发一个 ≥300ms 转场（或设置页面转场 400ms 的测试模板）→ 300ms 后按 `Space` → 立即到达下一页且 `.plc-page-btn` 更新；`ArrowRight`/`ArrowLeft` 同 |
| 静音 | 点 `.plc-mute` → `aria-pressed=true`、图标切换；`localStorage` 出现 `pixi-lowcode:audio:v1:*`；刷新预览后仍静音；`M` 键等效；音量滑块改变后刷新保留 |
| 引导 | 进入含 `Page.guide` 的页面 → 引导气泡文本出现在 `.plc-sr-hud`、`.plc-guide-next` 可点击/可 Tab；Enter 推进；Esc 关闭；`guide.skippable=false` 时不出现关闭按钮 |
| reduce-motion | `page.emulateMedia({ reducedMotion: 'reduce' })` → `.plc-root[data-motion="calm"]`；转场 elapsed ≤150ms；`__plcPerf.snapshot().activeParticles === 0`；无震屏；`?motion=off` → 0ms 切页；`?motion=full` 覆盖系统偏好（respectSystem 默认 true 时不覆盖，测试 `full` + 系统 reduce → calm） |
| 键盘可达 | `Tab` 遍历，断言焦点环 `outlineStyle !== 'none'`；键盘完成一题（数字键 + Enter）；`R` 打开结算、`Space` 跳过、`Enter` 触发 CTA；`M` 静音 |
| 导出 HTML 独立打开 | 下载 HTML → `file://` 打开 → `.plc-root`、`.plc-hud`、`.plc-mute`、`.plc-sr-hud` 可见；答一题分值变化；`html` 不含 `url(`、不含 `http(s)://` 资源、无 `<script src=`；`offline.on('request')` 仅 `file://`；`.plc-page-btn` 翻页正常；标注工具条仍可用（现有断言） |
| 编辑器配置 | 项目设置 → 游戏化总开关、徽章增删、学习路径 5–7 节点校验提示；页面属性 → 节奏编排/章节过场/本页引导；题型字段 → 答题行为；修改后撤销/重做生效 |
| 性能调试 | 打开 `?debug=perf` 预览 → `.plc-perf-hud` 显示 fps/tier/粒子数；`window.__plcPerf.forceTier(3)` 后 `snapshot().tier === 3`、`maxFps === 30` |

### 10.3 导出 HTML 独立打开验证

- **离线**：`file://` 直接打开（无服务器）；`context.on('request')` 过滤后仅 `file://` 请求，无 `http(s)://`、无 `ws://`；无 `<script src=`、无 `<link rel=stylesheet>`、无 `@import`、无 `url(`；`window.PixiLowcode` 存在；`normalizeProject` 在导出内对 `game` 生效（旧导出缺 `game` 走兼容路径）。
- **功能**：HUD 可见并随答题更新；结算四幕可打开/跳过/CTA；静音按钮与音量滑块可用且偏好持久化；引导气泡与下一步可用；reduced-motion（`emulateMedia`）下转场 ≤150ms、无粒子震屏；`?motion=off`/`?sfx=off`/`?debug=perf` 可用。
- **体积**：20 套模板导出 HTML 全部 ≤2,097,152 字节（实测记录表）；运行时 `public/runtime/pixi-lowcode-runtime.js` ≤865KB（gzip ≤248KB）；单模板与现状对比增幅记录在文档。
- **验收命令**：`node node_modules/@playwright/test/cli.js test e2e/export.spec.ts`；`node node_modules/@playwright/test/cli.js test e2e/export.spec.ts -g "独立 HTML"`；体积快速检查（在 `apps/pixi-lowcode` 下）：
  - `node -e "const fs=require('fs');const s=fs.statSync('public/runtime/pixi-lowcode-runtime.js').size;console.log('runtime bytes',s,'<=865000',s<=865000)"`
  - `node -e "const fs=require('fs');const z=require('zlib');const b=fs.readFileSync('public/runtime/pixi-lowcode-runtime.js');console.log('gzip',z.gzipSync(b).length,'<=253952',z.gzipSync(b).length<=253952)"`

### 10.4 性能验收

- **帧率采样**：在 `?debug=perf` 预览中自动采样（`window.__plcPerf.snapshot()`）；桌面 GPU 目标 `avgFrameMs ≤ 16.7`、`p95FrameMs ≤ 20`（60fps）；低端/无 GPU 环境目标 `fps ≥ 30`、`p95FrameMs ≤ 40`（并记录 tier 与降级次数）；测试环境（Playwright 无头 + 软件 WebGL）只断言不崩溃、tier 最终 ≤3、无 console error，不作为帧率门槛。
- **首屏可交互 ≤1.5s**：在 `init()` 完成 `finishActivation`（首页）时 `performance.mark('plc-ready')`；e2e 用 `performance.getEntriesByName('plc-ready')[0].startTime`（相对 navigation start）断言 ≤1500ms（Playwright 本机实测现状 224–538ms，留足余量）。
- **首反馈 ≤100ms**：`FeedbackDirector` 记录 `plc-feedback-start` → `plc-feedback-visual`（首帧 spawn）与 `plc-feedback-sound`（调度），分别断言 ≤85ms、≤70ms，总差 ≤100ms；在 `?debug=perf` 面板与 `__plcPerf.snapshot()`（`lastFeedback`）中可读。
- **无空白帧**：首帧渲染后立即 `app.render()`（现有），e2e 打开预览后立即截图或读取 canvas 像素，断言非纯背景（`toDataURL()` 长度 > 阈值 / 与背景色不同的像素数 > 0.1%）；转场结束后 1 帧内新页可见。
- **预算断言（R10）**：`__plcPerf.snapshot()` 中活跃粒子 ≤200、飘字 ≤12、复音 ≤12；每页循环 ≤3 由 `tests/templates.test.ts` 与 `validateGameSettings` 断言；`?perf=low` 下 `snapshot().tier === 2` 且 `maxFps === 30`（maxFPS 30 从一开始生效）；档位与水位的对应：tier 0 `resolutionScale 1 / particleFactor 1 / floatTextFactor 1`、tier 1 `0.85 / 1 / 1`、tier 2 `0.7 / 0.6 / 0.75`、tier 3 `0.7 / 0.35 / 0.5 / filtersDisabled=true / maxFps=30`；`forceTier(3)` 后断言 `tier === 3`、`maxFps === 30`、`filtersDisabled === true`。

### 10.5 回归基线

- **单测**：改造前 `npm test` 331 项通过；改造后全部保留通过（不删除、不放宽旧断言），新增约 60–80 项，总数约 390–410 项；新增测试失败不得以跳过方式处理。
- **e2e**：改造前 20 项通过（`e2e/runtime.spec.ts` 4 项、`e2e/export.spec.ts` 3 项、`e2e/content.spec.ts` 4 项、`e2e/editor.spec.ts` 5 项、`e2e/resilience.spec.ts` 2 项、`e2e/storage.spec.ts` 2 项）；改造后全部保留通过，新增约 10–14 项，总数约 30–34 项。
- **构建**：`NODE_OPTIONS=--max-old-space-size=4096 npm run build` 通过（`build:runtime` + `vue-tsc --noEmit` + `vite build`）；`vue-tsc` 无新增错误、无新增 `any` 逃逸（新增运行时模块不得使用 `@ts-ignore`，确需放宽时写明原因）。
- **旧项目兼容**：现有 20 套模板中未启用 `game` 的（若步骤 4/5 有豁免项）与旧导出文件（无 `game` 字段）在预览与离线打开中行为与改造前逐项一致（翻页、转场、动画、答题变量、读屏摘要、标注、演讲者视图）。
- **e2e 基线重跑时机**：每次步骤完成后跑相关 spec；步骤 4 后、步骤 5 后、步骤 6 后、步骤 7 后、步骤 8 全量。

### 10.6 人工体验清单（对照「去 PPT 感」10–15 项，验收时逐条打勾并注明模板与页）

1. [x] 首屏入场 ≤800ms 完成，且首拍有明确的焦点动作（不是所有元素同时淡入）。
   - 证据：20 套模板全部启用 `Page.beat`（`staggerMs=50`、`firstScreenBudgetMs=800`），光合作用第 1 页「封面」首拍聚焦标题与封面钩子；`tests/choreography.test.ts`、`tests/templates.test.ts`、`e2e/template-gameplay.spec.ts`。
2. [x] 每页入场存在 30–80ms 错峰或按拍分组，同屏运动对象 ≤3，循环 ≤3。
   - 证据：`compileBeatSchedule` 按拍分组并默认 50ms 错峰、超预算自动压缩（`tests/choreography.test.ts`）；`validateGameSettings` 限制每页循环 ≤3；20 套模板 10–11 页均带 `Page.beat`（`tests/templates.test.ts`）。
3. [x] 普通翻页 260–400ms 且转场语义与页面关系一致（前进/后退/章节/同位），不再 10 余种转场轮换。
   - 证据：`TRANSITION_SPECS` 语义时长（fade 260 / slide 300 / zoom 380 / chapter 480）；20 套模板按页面关系配方（如光合作用封面 fade、章节 chapter、前进 slideLeft、同位 zoom、末页 wipe）；`e2e/runtime.spec.ts`、`e2e/template-gameplay.spec.ts`。
4. [x] 章节边界出现章节过场卡：总时长 = `PageTransition.duration`（chapter 默认 480ms）+ `Page.chapter.holdMs`（默认 600ms）= 默认合计 1080ms；≥300ms 可跳过；同一 chapter 页只播一次（重看不重播）；`calm` 下为静态卡停留 `holdMs` 可任意键跳过、`off` 下不显示卡片直接切页。
   - 证据：光合作用第 2/5/8/10 页（学习目标 / 光反应与暗反应 / 影响因素探究室 / 随堂测验）与各模板章节页启用 `Page.chapter` + `chapter` 语义转场；`e2e/template-gameplay.spec.ts` 断言章节卡与跳过、`e2e/a11y.spec.ts` 断言 480ms+600ms 章节卡、Space ≥300ms 跳过及 calm 静态卡/off 直接切页；同一章节只播一次由 `transitions.ts` 的 `seenChapterPages` 去重实现。
5. [x] 答对后 100ms 内同时看到视觉（弹性/飘字/粒子）与听到声音，且答错反馈不刺耳、不羞辱。
   - 证据：`e2e/gameplay.spec.ts` 首用例断言 `window.__plcPerf.lastFeedback.visualMs ≤85`、`soundMs ≤70` 且性能标记 `plc-feedback-start → plc-feedback-visual/sound` 存在；实测值见 11.4；答错走 `wrong` 配方（震屏默认关闭、下行音阶、文案「再想一想」类非羞辱提示，`src/shared/feedbackPresets.ts` 与 `tests/feedbackPresets.test.ts`）。
6. [x] 答错有三级提示阶梯与剩余次数，用尽后揭示答案与解析，可重试。
   - 证据：`e2e/gameplay.spec.ts`「答错显示剩余次数与提示阶梯，点击提示按钮逐级揭示」「用尽三次机会揭示答案并锁定，再做一次不加分」；`tests/questionSession.test.ts`、`tests/gameRules.test.ts`；模板分数/消防安全等题目配置三级 hints 与 3 次机会。
7. [x] 连击 3/6/9 有可感知的升级（幂等倍率、音阶、HUD 徽章），答错只清连击不清进度。
   - 证据：`tests/gameRules.test.ts`（3/6/9 跨档、答错清零且已完成进度不回退）、`tests/sfxPresets.test.ts`（combo3/6/9 音高递增）、`e2e/gameplay.spec.ts`「连续答对三题触发连击里程碑与 HUD 提示」。
8. [x] HUD 持续显示 XP/等级/进度，事件后 ≤300ms 更新，不遮挡控制条且读屏可读。
   - 证据：20 套模板 `hud.enabled=true`；HUD 固定舞台顶部、控制条位于底部不重叠（`src/runtime/styles.ts`）；`e2e/gameplay.spec.ts` 与 `e2e/template-gameplay.spec.ts` 断言答对后 XP/分数/连击即时刷新与 `.plc-sr-hud` 播报；`e2e/a11y.spec.ts` 断言 `.plc-sr-hud` 节流 ≥400ms 且最新优先。
9. [x] 末页结算四幕 4–8s、可跳过、只有一个主 CTA，星级/徽章/正确率/得分/用时齐全。
   - 证据：默认四幕 2200+1400+1500+900=6000ms、`skippable=true`、唯一主 CTA「再挑战一次」（`src/shared/defaults.ts`）；`e2e/template-gameplay.spec.ts` 光合作用末页断言四幕 `data-act` 顺序 report→stars→xp→cta、CTA 可见并重开；`e2e/gameplay.spec.ts` 与 `e2e/a11y.spec.ts` 覆盖 Escape/Space 跳过、`R` 重开与焦点。
10. [x] 静音、音量、动效档位随时可控（按钮/快捷键/设置）且刷新后保留。
   - 证据：`e2e/a11y.spec.ts` 断言 M 键与 `.plc-mute`/`.plc-hud-mute` 同步、`localStorage` 的 `pixi-lowcode:audio:v1:*` 刷新后保留静音；音量滑块改为 40% 后刷新保留；`?motion=full/off` 与设置面板 `e2e/settings.spec.ts` 覆盖动效档位；`?sfx=off`/`?hud=off` 由 `e2e/a11y.spec.ts` 覆盖。
11. [x] 课堂投影可读性：1280×720 下 HUD 关键数字 ≥18px、正文字号不缩小、文字对比度 ≥4.5:1、不靠颜色单独传意。
   - 证据：`src/runtime/styles.ts` 默认桌面 `.plc-hud-xp-num` / `.plc-hud-combo` / `.plc-hud-score` 为 20px，`[data-projection="true"]` 下放大到 23px、目标卡 18–23px；`src/runtime/hud.ts` 桌面端 HUD 舞台缩放下限 0.9，1280×720 下 20px 字号经缩放后有效 18px；画布正文按设计稿等比适配不做额外缩小；`e2e/a11y.spec.ts` 断言 HUD 经验数字与 HUD 按钮对比度 ≥4.5:1、触控 ≥44px；1280×720 实测值见 11.4；状态同时有文本/图标/读屏摘要，不只靠颜色。
12. [x] 全流程键盘可达（翻页、答题、跳过、结算、引导、静音），焦点环清晰可见。
   - 证据：`e2e/a11y.spec.ts` 断言 Tab 焦点环 `outlineStyle≠none` 且宽度 ≥2px、数字键+Enter 答题、M 静音、Space 跳过转场/章节卡、R 打开结算、Enter 重开；`e2e/guide.spec.ts` 与 `e2e/a11y.spec.ts` 断言引导按钮可 Tab、Enter 推进、Esc 跳过、焦点正确交还。
13. [x] reduced-motion / calm 档下无位移缩放、无粒子震屏，但信息与读屏播报不丢失。
   - 证据：`e2e/a11y.spec.ts` 断言系统 reduced-motion 下 `data-motion="calm"`、CSS 过渡 0s、粒子数 0、转场 ≤150ms、`?motion=off` 0ms 切页且结算直达 CTA；`tests/gameRules.test.ts` 覆盖 `resolveMotionLevel`；`e2e/runtime.spec.ts`、`e2e/guide.spec.ts` 断言 calm/off 下引导与读屏摘要仍完整。
14. [x] 引导角色在第一页给了 ≤1 屏的钩子/目标提示，不抢跑、可跳过、可手动推进。
   - 证据：20 套模板封面均追加单行封面钩子胶囊（`<pageId>-hook-text`，≤1 屏，不自动弹窗），HUD 目标卡承载今日目标（`goalCard`）；`e2e/template-gameplay.spec.ts`「全部 20 套内置模板…封面显示钩子」；引导角色能力由 `Page.guide` 按需启用，`e2e/guide.spec.ts` 验证 5 步队列的跳过、点击/答对/手动触发、自动推进与一次性步骤；模板默认 `guide.enabled=false`，避免首屏抢跑。
15. [x] 导出 HTML 双击离线打开即用，体积 ≤2.0MB，无外链、无 `url(`，HUD/静音/结算/引导齐全，课堂默认不公开个人排名。
   - 证据：`e2e/export.spec.ts` 下载独立 HTML 以 `file://` 打开并翻页/答题/HUD/静音；`e2e/gameplay.spec.ts`、`e2e/template-gameplay.spec.ts` 离线验证反馈、章节、结算；`e2e/guide.spec.ts` 离线验证引导；20 套模板导出 1,301,269–1,642,964 B 全部 ≤2,097,152 B 且无 `<script src=`、`<link href=`、`@import`、网络 `url(`（`tests/exportHtml.test.ts` 与 11.2 实测表）；`game.classroom.leaderboard` 默认 `'off'`（不公开个人排名）。

### 10.7 验收命令汇总（均在 `apps/pixi-lowcode` 下执行）

```powershell
# 单元测试（gameRules / questionSession / choreography / sfxPresets / feedbackPresets / validation / templates 等）
npm test

# 构建：播放运行时 + 类型检查 + 编辑器生产构建
NODE_OPTIONS=--max-old-space-size=4096 npm run build

# 全量端到端（30+ 项，含新增 gameplay / a11y 与既有 20 项）
node node_modules/@playwright/test/cli.js test

# 只跑新增与导出相关用例
node node_modules/@playwright/test/cli.js test e2e/gameplay.spec.ts e2e/a11y.spec.ts e2e/export.spec.ts

# 只重建运行时（检查体积）
node scripts/build-runtime.mjs
node -e "const fs=require('fs');const z=require('zlib');const b=fs.readFileSync('public/runtime/pixi-lowcode-runtime.js');console.log('runtime',b.length,'gzip',z.gzipSync(b).length,'<=253952',z.gzipSync(b).length<=253952)"

# 看门狗记录（每步完成后）
node scripts/task-watchdog.mjs touch implementation "完成步骤 N：……"
node scripts/task-watchdog.mjs status
```

**验收通过标准**：10.1–10.5 全部通过（附数量与实测数据表），10.6 清单全部勾选或有书面豁免，10.7 命令全部成功；`docs/research/99-design-mapping.md` 第 1–9 节结论未被推翻，第 10 节已写入验收结果与实测记录。

---

## 11. 实现记录与验收数据（步骤 1–8，2026-12-28 收尾）

> 本节为步骤 8 追加的实现记录与实测数据，不改动第 1–9 节设计结论；10.6 清单 15 项已在原文逐条勾选并附证据。

### 11.1 实现范围概览

- **共享纯逻辑（`src/shared/`）**：`gameRules.ts`（计分、连击、XP、星级、徽章、动效档位、引导停留时长）、`questionSession.ts`（统一判题状态机）、`choreography.ts`（按拍编排与首屏预算）、`sfxPresets.ts`（21 条 Web Audio 合成音效配方）、`feedbackPresets.ts`（反馈配方与首反馈阈值）、`themePresets.ts`（5 套内置主题 + custom）、`animationPresetIndex.ts`（运行时轻量预设索引，完整预设表不进入运行时）、`accessibleText.ts`（读屏摘要与游戏摘要）；`types.ts` / `defaults.ts` / `validation.ts` 扩展游戏化、拍、章节、引导、钩子与导出样式字段。
- **运行时（`src/runtime/`）**：`gameState.ts`、`feedback.ts`、`juiceFx.ts`、`audioEngine.ts`、`hud.ts`、`results.ts`、`perf.ts`、`transitions.ts`、`guide.ts`、`annotations.ts`、`presenter.ts`、`dom.ts` 与 `player.ts` 集成；`viewUtils.ts` / `scene.ts` 接入 Pixi 滤镜与转场容器；`styles.ts` 播放样式与投影/动效档位；导出入口 `export-entry.ts`。
- **编辑器与导出**：`ProjectSettingsDialog.vue`（游戏化三区：主题/计分/徽章/学习路径/引导等）、`PagePropsEditor.vue`（退出占比、节奏编排、章节过场、本页引导）、`TypeSpecificFields.vue`（答题行为）、`TimelinePanel.vue`（拍显示）、`ExportDialog.vue` + `src/lib/exportProject.ts` + `src/shared/exportHtml.ts`（独立播放样式内联、体积分析计入运行时样式、旧导出兼容）。
- **20 套模板**：全部经 `applyTemplateGameFeel` 启用游戏化（徽章 7–8 枚、学习路径 6–7 节点、章节卡、语义转场、封面钩子、按拍编排、默认结算），保留原有内容、节点 ID、品牌视觉与交互。
- **构建与瘦身（`vite.runtime.config.ts`）**：按需具名导入 PixiJS 与 WebGPU/Canvas/wgsl 桩、`GpuProgram` / `ExtractSystem` / `GenerateTextureSystem` / SVG / `tiny-lru` / `colord` 轻量替身、自研紧凑 `BlurFilter` / `ColorMatrixFilter`、高级混合模式按需注册、`PLAYER_STYLES` 独立输出为 `pixi-lowcode-runtime.css`、预设表紧凑元组编码、运行时不再引入完整 `animationPresets.ts`、HUD/标注工具栏/演讲者视图 DOM 模板化、单下划线内部属性一致混淆（保留 `_gpuRenderTargetHash` 动态键与 `__plc*` 调试接口原名）。

### 11.2 体积实测（2026-12-28）

**运行时与播放样式**

| 文件 | 原始大小 | gzip（level 6） | gzip（level 9） | Brotli | 上限 | 结论 |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| `public/runtime/pixi-lowcode-runtime.js` | 839,907 B（820.2 KB） | 253,503 B（247.6 KB） | 252,939 B | 208,377 B | min ≤865,000 B；gzip ≤253,952 B | 通过 |
| `public/runtime/pixi-lowcode-runtime.css` | 55,572 B | 9,778 B | 9,675 B | — | 导出时内联进 HTML | 通过 |

- 上表为步骤 8 复测与 UI 增强（§11.6）后的最终产物数字；步骤 8 初版为运行时 832,684 B / gzip 251,629 B、样式 29,762 B。JS 原始体积增加 7,223 B（结果层移除未用依赖、粒子分层与特效扩展、HUD/反馈联动等逻辑），gzip 增加 1,874 B，余量 449 B；样式独立输出不占 JS 预算，但内联进导出 HTML。
- 改造前基线（调研第 10 轮）：运行时 844,823 B / gzip 241,501 B；现 minified 减少 4,916 B，gzip 增加 12,002 B（在 §7.6 允许 gzip 增量 ≤12,288 B 内，且低于 248KB 上限）。
- 运行时瘦身过程中间值为 1,037,690 B / gzip 297,278 B，经上述裁剪降至 832,684 B / 251,629 B；单测、类型检查、构建与分批 e2e 均在最终产物上复跑。

**20 套模板导出独立 HTML 体积（含内联运行时 JS、独立播放 CSS 与项目数据）**

| 模板 | ID | 导出 HTML 字节 | KB | ≤2.0MB |
| --- | --- | ---: | ---: | --- |
| 组件奇境：21 类节点与交互动效体验馆 | component-gallery | 1,680,513 | 1641.1 | 是 |
| Pulse 3.0 产品更新与运营数据大屏 | pulse-3-dashboard | 1,573,779 | 1536.9 | 是 |
| At the Airport：机场出行英语情景课 | english-airport | 1,549,053 | 1512.7 | 是 |
| 探究凸透镜成像规律 | optics-lens | 1,545,756 | 1509.5 | 是 |
| 星火计划：A 轮融资路演 | seed-pitch | 1,533,014 | 1497.1 | 是 |
| 项目交付 SOP：从签约到验收的 7 步 | delivery-sop | 1,529,865 | 1494.0 | 是 |
| FlowPilot 快速上手：30 分钟落地第一个项目 | flowpilot-quickstart | 1,516,190 | 1480.7 | 是 |
| 火场逃生：校园消防安全情景课 | fire-safety | 1,505,683 | 1470.4 | 是 |
| 2026 新茶饮消费趋势调研 | tea-consumer-insight | 1,481,478 | 1446.8 | 是 |
| 分数的初步认识 | fraction-intro | 1,431,465 | 1397.9 | 是 |
| 山居秋暝：在王维的诗里看见一幅画 | poem-mountain-autumn | 1,431,212 | 1397.7 | 是 |
| 水循环：一滴水的环球旅行 | water-cycle | 1,429,981 | 1396.5 | 是 |
| 丝绸之路：一条路，连接东西方 | silk-road | 1,429,864 | 1396.4 | 是 |
| Python 入门：条件与循环 | python-basics | 1,399,588 | 1366.8 | 是 |
| 2026 年度业务复盘 | annual-review | 1,396,571 | 1363.8 | 是 |
| 酸碱中和反应探究 | chemistry-neutralization | 1,390,356 | 1357.8 | 是 |
| 光合作用：把阳光变成养分 | photosynthesis | 1,357,716 | 1325.9 | 是 |
| FlowPilot 产品功能演示 | flowpilot | 1,346,645 | 1315.1 | 是 |
| 编辑器新手引导：5 步做出第一个演示 | editor-onboarding | 1,344,202 | 1312.7 | 是 |
| 勾股定理：直角三角形三边的关系 | pythagoras | 1,336,616 | 1305.3 | 是 |

- 统计（§11.6 最终产物复测）：最小 1,336,616 B（1,305.3 KB，pythagoras）、最大 1,680,513 B（1,641.1 KB，component-gallery，≤1.80MB 目标）、中位 1,397.8 KB、均值 1,426.2 KB，全部 ≤2,097,152 B；步骤 8 初版最大为 1,643,025 B，本轮因独立播放 CSS 增至 55,572 B 及 UI 增强逻辑，导出体积每套增加约 20–37 KB。最大模板 gzip 410,349 B。导出内容均无 `<script src=`、`<link href=`、`@import`、网络 `url(`（`tests/exportHtml.test.ts` 与 `e2e/export.spec.ts`）。

### 11.3 自动化测试与构建

| 命令 | 结果 |
| --- | --- |
| `npm test` | 422 项通过，0 失败（suites 6） |
| `npx vue-tsc --noEmit` | 0 错误 |
| `NODE_OPTIONS=--max-old-space-size=4096 npm run build` | 通过（build:runtime + vue-tsc + vite build） |
| `node node_modules/@playwright/test/cli.js test` | 36 项通过，0 失败（§11.6 复测：因 Vite dev server 在单次全量运行时触发堆内存不足，改为分 5 批执行全部通过；`gameplay.spec.ts` 计时用例在系统高负载批次中曾超时 1 次，单跑复验通过） |

- 单测覆盖 gameRules / questionSession / choreography / sfxPresets / feedbackPresets / themePresets / validation / modelExpansion / accessibleText / exportHtml / templates / search 等；改造前基线 331 项全部保留通过，新增至 422 项。
- e2e 共 36 项：既有 20 项回归（runtime 4、export 3、content 4、editor 5、resilience 2、storage 2）+ 新增 gameplay 6、a11y 4、settings 3、template-gameplay 2、guide 1；均为实际执行通过，无跳过。
- 环境说明：本机默认堆限制下全量串行执行时，最后一项（全部 20 套模板挂载）曾出现 Playwright worker 内存退出（code=3221226505）；该用例单独执行通过（58.6s），最终全量以 `NODE_OPTIONS=--max-old-space-size=4096` 执行 36/36 通过（4.7 分钟）。单测与构建无此问题。

### 11.4 性能实测（Playwright 无头 Chrome + 软件 WebGL，本机 2026-12-28）

- **探测项目**（导出独立 HTML 以 `file://` 打开，1440×900 视口，3 页，含选择题）：
  - 首屏就绪 `performance.mark('plc-ready')`：465.8 ms（阈值 ≤1500 ms）。
  - 首反馈（键盘按 `2` 答对）：`lastFeedback.visualMs = 2.4`（≤85 ms）、`soundMs = 0.2`（≤70 ms）；performance 标记差值 visual 25.9 ms / sound 0.2 ms。
  - 500 ms slideLeft 转场实测：`lastTransitionMs = 500` ms、`maxTransitionMs = 500` ms。
  - 帧率采样（空载 1.5 s 后）：fps 0（静止首屏 ticker 空闲暂停，尚未产生采样）、avgFrameMs 0、p95FrameMs 0、tier 0、resolutionScale 1；活动 2 s 后：fps 239.7、avgFrameMs 4.17、p95FrameMs 4.3、tier 0、activeParticles 0。
  - 1280×720 投影视口：HUD 舞台缩放 0.9（桌面端下限由 `hud.ts` 从 0.75 提升到 0.9），`.plc-hud-xp-num` 计算字号 20px × 0.9 = 有效 18px、前景/背景对比度 16.52:1（≥4.5:1）；`.plc-hud-mute` 渲染尺寸 50×40 px（0.9 缩放后；触控 ≥44px 断言由 a11y 用例在 1280 设计稿/1440×900 视口下验证）。
- **模板离线挂载**：`component-gallery` 导出文件 `plc-ready` 338.8 ms；`photosynthesis` 导出文件 `plc-ready` 348.3 ms；两者挂载与翻页全程无 console error（自研 `BlurFilter` 与 `ColorMatrixFilter` 在光合作用模板渲染通过）。
- 说明：无头软件 WebGL 的 fps 仅作为回归记录，不当作桌面 GPU 60fps 门槛（§10.4 已约定）；真实 GPU 设备可在桌面浏览器用 `?debug=perf` 面板复核。

### 11.5 步骤 8 完成定义（DoD）对照

- `npm test`（422 通过 / 0 失败）、`NODE_OPTIONS=--max-old-space-size=4096 npm run build`、`node node_modules/@playwright/test/cli.js test`（36 项通过，§11.6 分批执行）三者均成功并已记录数量。
- 运行时 minified 839,907 B ≤865,000 B、gzip 253,503 B ≤253,952 B；20 套模板导出最大 1,680,513 B ≤2,097,152 B（§11.6 最终产物复测）。
- 10.6 清单 15 项全部 `[x]` 并附模板/页与测试证据（见 §10.6）。
- `docs/research/99-design-mapping.md` 第 1–9 节结论未改动；第 11 节与 10.6 证据已写入；`docs/research/00-plan.md` 步骤 8 已勾选。
- 调试代码：运行时源码无 `console.log` 残留（唯一字符串出现在默认代码块示例文本 `src/shared/defaults.ts`）；`window.__plcPerf.snapshot()` 每次返回只读副本，`forceTier`/`reset` 仅保留为 `?debug=perf` 与 e2e 的显式入口，不在常规流程调用。
- **已知边界与书面说明**：
  1. 未做真实投影仪现场人工走查：以 1280×720 计算样式测量（§11.4）与 a11y 的对比度/44px 断言替代。
  2. 章节卡「重看不重播」由 `transitions.ts` 的 `seenChapterPages` 集合去重实现；e2e 覆盖章节卡首次出现与跳过，未单独脚本化“离开章节页后返回”的重入场景。
  3. 20 套模板默认 `guide.enabled=false`，首屏钩子由封面单行钩子胶囊 + HUD 目标卡（≤1 屏）承担；引导角色能力通过 `Page.guide` 按页启用，完整队列/跳过/手动/自动流程由 `e2e/guide.spec.ts` 与 `e2e/a11y.spec.ts` 覆盖。
  4. 无头软件 WebGL 下的帧率仅作回归记录，不替代真实 GPU 设备指标（§10.4 约定）。

### 11.6 复测与 UI 增强（2026-12-28）

> 本节记录步骤 8 收尾后的复测与第二轮 UI 视觉增强；所有改动尚未 git 提交/推送。

**复测发现并修复的缺陷**

1. **模板主题预设未落地令牌**：`src/templates/helpers.ts` 新增 `themeForPreset(kind)`，`gamePreset(kind)` 与 `applyTemplateGameFeel` 将内置预设（classroom / playful / calm / contrast / tech）的 accent / accent2 / surface / text / radius / hudStyle 写入主题设置，20 套模板的 `theme.preset` 从“仅记录名称”变为真正换肤。
2. **结算徽章与星星揭示丢失**：`src/runtime/results.ts` 新增 `badgeIntervalMs`（按本幕时长与徽章数量压缩间隔），修复短幕下部分徽章永远来不及点亮的问题；新增 `flushStars()`，在切幕与跳过时补齐所有已得星与徽章的 `.plc-on`；星星容器补 `role="img"` 与 aria-label。
3. **结果层未使用依赖清理**：`ResultsOverlay` 构造参数删除 `juice` / `canvas` / `getStageTransform`，结算彩纸改由轻量 DOM 彩纸承担，不再把 `JuiceFx` 带入结果层。
4. **移动端 HUD 横向溢出**：≤600px 隐藏学习路径与音量控件并压缩 XP / 连击 / 得分宽度，390×844 下 HUD 完整显示、`overflowX = 0`。
5. **静音按钮对比度断言读到过渡中间值**：`.plc-hud-btn` 的 transition 收敛为 `transform 0.16s ease, filter 0.16s ease`（不再过渡背景与文字颜色），`e2e/a11y.spec.ts` 4/4 通过。
6. **HUD 读屏节流余量**：`player.ts` 的 `announceHud` 延迟由 `gap + 48` 提高到 `gap + 120`，为高负载下的 400ms 节流断言留出余量。
7. **引导强调色一致性**：`guide.ts` 统一头像 / 气泡描边 / 下一步按钮使用同一 accent，并按对比度自动选择图标深/浅色；步骤进度点仅在总步数 2–8 时生成。
8. **导出启动占位壳升级**：`exportHtml.ts` 与 `export-entry.ts` 的 boot fallback 升级为暗舞台径向底 + 旋转加载环 + 流光进度条，错误态隐藏动画并高亮标题，保留 `<div class="plc-boot-fallback-title">${title}</div>` 精确标记与 reduced-motion 禁用。

**UI 视觉增强**

- **主题变量体系**：`themePresets.ts` 新增 `themeRootVars()`，把 accent / accent2 / surface / text / chrome 强调色 / CTA 实色与前景（含 ≥4.5 对比度兜底）写入 `.plc-root`；HUD 设置胶囊、控制条、章节卡、引导与结算层统一引用，5 套主题（含深色 tech 与高对比 contrast）整体换肤一致。
- **HUD 与反馈联动**：XP 条加高至 18px、25% 刻度与高光，升级时整条闪动；等级徽章渐变与 accent2 外环；连击按 1/2/3 档渐变（`data-tier`），火焰模式橙红火焰；得分/连击增长时 `plc-hud-bump` 跳动；新增全屏边缘光 `.plc-feedback-edge`（答错红 / 升级·徽章·高连击金，250ms 冷却）；学习路径节点补相邻连线、完成对勾与当前脉冲；Toast 按类型加彩色左边条与入场动画；音量滑轨按 `--plc-vol` 显示已选区间；目标卡补顶部渐变条、步骤计数器、meta 胶囊与入场动画。
- **Pixi 特效层**：`juiceFx.ts` 拆分 flash / particle / text 三个图层；粒子带随机相位、深度缩放与前后景差异，彩纸翻转摆动、圆环渐扩渐隐；飘字 650ms 内同位置自动错峰换道并带弹出缩放；闪色改双层描边 + 放大淡出。
- **转场**：push 旧页做视差位移与透明度衰减，flip / cube 加透视倾斜与明暗遮罩，wipe / circle / blinds 在揭幕边缘绘制金色柔光主线。
- **结算与奖励**：结算面板加顶部渐变带与入场动画；统计卡一行 5 卡并高亮首卡；星星加柔光台、未得星压暗、已得星金色渐变 + 光环 + 弹出；徽章加金质奖章与星形标记；XP 条加流光扫过；CTA 使用 `--plc-cta-bg/fg` 实色兜底并通过对比度与 ≥44px 高度断言；calm / off 档禁用全部新增动画。
- **章节卡与引导**：章节卡补径向暗角、顶部强调条、巨型编号水印与子元素错峰入场（`data-index`）；引导头像补呼吸外环、气泡阴影与按方位显示的对话尾巴、步骤进度胶囊。
- **控制条与投影/响应式**：控制条、标注工具条、演讲者视图、笔记、目录与结束页统一玻璃质感渐变、强调色按钮与焦点态；补齐投影模式（1280×720 更大字号与 44px+ 触控）以及 ≤760px / ≤600px 响应式规则；所有新增属性保持 CSS 无 `gap`/`row-gap`/`column-gap`、无 `url(` 与 `@import`。

**验证与最终数据**

- `npx vue-tsc --noEmit`：0 错误；`npm test`：422 通过 / 0 失败；`NODE_OPTIONS=--max-old-space-size=4096 npm run build`：通过。
- `node scripts/build-runtime.mjs` 重建最终产物；运行时 JS 839,907 B / gzip6 253,503 B / gzip9 252,939 B / brotli 208,377 B，播放样式 CSS 55,572 B / gzip9 9,675 B（gzip6 9,778 B）。
- 20 套模板导出 HTML 全部 ≤2,097,152 B：最大 component-gallery 1,680,513 B（gzip 410,349 B），最小 pythagoras 1,336,616 B。
- 截图走查：桌面 17 张流程截图（封面 → 目标卡/引导 → 答题反馈与飘字错开 → 彩纸结算/星星/徽章/XP → 章节卡水印）＋变体（tech / contrast / 1280×720 投影 / 火焰连击 / wipe·circle·cube·flip 转场金边与明暗）＋390×844 移动端（HUD 完整、无横向溢出），全部无 page error。
- 最终构建冒烟（`file://` 打开导出 HTML）：无 console / page error；`.plc-hud-btn` computed `transitionProperty` 为 `transform, filter`；HUD 目标卡与引导步骤点出现；结算面板可见。
- e2e 分批全部通过：a11y 4/4、content 4/4、editor+export 8/8、settings+storage+resilience 7/7、gameplay+runtime+guide+template-gameplay 13/13（其中 `gameplay.spec.ts:185` 首条计时用例在高系统负载批次中曾出现 `visualAt - clickAt = 122.9ms`（阈值 <100ms），单跑复验通过，判定为环境负载导致的计时抖动；其余 12 条同批通过）。因 Vite dev server 在单次全量运行时触发堆内存不足，改为分批运行。
- **未纳入本轮**：只读审计中编辑器侧组件建议（ProjectSettingsDialog / TimelinePanel / ExportDialog / PagePropsEditor / TypeSpecificFields 的视觉与体验增强）本轮未改，保留作后续迭代。

### 11.7 编辑器侧 UI 增强（2026-12-28）

> 本节记录 §11.6 之后针对编辑器界面（设置弹窗、检查器、时间轴、导出弹窗、全局样式与编辑器外壳）的视觉与体验增强；不改功能逻辑与 e2e 选择器，所有改动尚未 git 提交/推送。

**全局样式与令牌（`src/styles/app.css`）**

- 令牌：`--gold-deep` 调深为 `#b07600`，`--faint` 调深为 `#586a64`，提升浅底文字对比度。
- 表单与按钮：`.btn` 系列补渐变、内高光与阴影，hover 统一 `:hover:not(:disabled)`，`:disabled` 去阴影去滤镜；`.input` / `.select` / `.textarea` 圆角 7px、内阴影、placeholder 与光标强调色；`.seg` 分段控件与 `.switch` 开关补渐变与 `focus-visible` 焦点环。
- 模态框基座：`.modal-mask` 径向渐变 + 模糊 + 入场动画；`.modal-card` 18px 圆角、边框、大阴影与入场动画；`.modal-head` 渐变头 + 顶部金→薄荷色带；`.modal-foot` 渐变脚；≤640px 降低内边距。
- 补全全局缺失的 `.spinner`（16px 旋转环，`@keyframes spin`）；`.insp-section-title` 金色条渐变加高；`.insp-link-btn` hover 过渡。

**设置弹窗（`ProjectSettingsDialog.vue` 与 4 个分区子组件）**

- 双栏布局（940px 宽）：左侧 `settings-nav` 导航（项目摘要卡 + 动态分区列表：配置检查 / 项目信息 / 画布尺寸 / 默认过渡 / 游戏化设置 / 徽章与路径 / 节奏与反馈 / 引导角色 / 项目变量，带开关或数量徽章）；点击平滑滚到对应 `id` 分区，右侧滚动时监听位置同步高亮当前分区（滚到底高亮最后一项），≤760px 隐藏导航。
- 各分区加锚点 `id`（`settings-issues/info/canvas/transition/vars/game/badges/rhythm/guide`）；header 加图标徽章，footer 加提示；预设画布卡补渐变与激活对勾；变量列表卡片化与空态虚线卡。
- 游戏化·计分：`xp-curve` 积分曲线分段条（按阈值差与冲刺余量计占比）+ 星级三档条件卡。
- 徽章与路径：徽章墙预览（未揭示徽章 `???` 锁定态）+ 学习路径连接线预览（首节点当前环）。
- 节奏与反馈：对比度状态胶囊（check / warning 图标）；主题迷你 HUD 与目标卡预览（按 `hudStyle` 切圆角）；结算四幕占比条（停用幕斜纹）。
- 引导角色：角色卡与隐藏选项胶囊补 hover 与渐变激活态。

**检查器与页面属性**

- `InspectorPanel.vue`：页面模式头部改为当前页实时 SVG 缩略图（`PageThumbSvg`）；切换页面 / 选中节点 / 标签时 `.insp-body` 回到顶部；页签补 `aria-selected` 与交互数量计数。
- `PagePropsEditor.vue`：重构为三个 `.insp-group` 分组（01 画面与过渡 / 02 课堂编排 / 03 播放与讲解，带分组状态 chips）；背景区新增实时底图预览（`backgroundPreviewStyle` 叠合纯色、渐变、图片底纹与遮罩）与角度标签；过渡退出占比示意条；自动翻页与旁白状态胶囊；备注字数统计；角度预设按钮 `aria-pressed`。
- `BeatFields.vue`：节奏摘要卡加首屏占比进度条与超预算告警态。
- `ChapterFields.vue`：章节卡新增实时预览（松绿底 + 金色序号 + 标题副标题）。
- `GuideFields.vue`：步骤头显示触发方式摘要（进入页面 / 延时 / 答对后 / 答错后 / 手动 / 点击节点），删除改为图标按钮。
- `QuizBehaviorFields.vue`：折叠摘要下新增行为胶囊行（计分或练习模式、必答、可重做、自动提示、揭示答案、限时），摘要条用 CSS 箭头指示展开状态（`.behavior-summary` 文本未变）。
- `GameHooksFields.vue`：钩子卡补序号圆点，禁用态由降透明度改为虚线浅灰底 + 头部降对比，避免整体发灰；`QuizFields.vue` 正确选项对勾改用 `UiIcon check`，正确选项底色改为深松绿渐变（白字对比度提升至约 7.7:1）；`NodeBaseFields.vue` 置顶按钮箭头翻转朝上。

**时间轴（`TimelinePanel.vue`）**

- 修复片段入场类名不匹配（模板 `chip-enter` 与 CSS `.clip-enter` 不一致导致入场片段无金色渐变）：改为 `clip-enter`，并加当前播放片段 `is-current` 与循环片段图标。
- 顶栏新增范围摘要（第 N/M 页 · x 轨 · y 片段）；刻度改为带主次与末位样式、按精度去尾零的刻度；泳道加纵向刻度网格；轨道行支持点名称选中且高亮已选轨道；触发片段显示时长，禁用态虚线；空态文案加标题。
- 仅响应刻度尺与泳道空白处的拖动，片段点击不再触发拖动；补 `pointercancel` / `blur` 清理；`is-scrubbing` 时加粗播放头；面板高度 `clamp(200px, 32vh, 280px)`、顶部品牌发丝线；≤760px 与 reduced-motion 适配。

**导出弹窗（`ExportDialog.vue`）**

- 头部加图标徽章；体积上限提示加用量进度条与百分比（≥70% 告警金，≥100% 珊瑚）；5 个体积分类行加条形图与显式语义类名（运行时 / 项目数据 / 图片 / 音频 / 其他）。
- 预览标题状态顺序修正为「正在更新预览… / 生成中… / 约 xx」；生成中预览框加扫描线；新增内联错误条；PDF / PNG 按钮补忙碌态；嵌入代码改深色终端块 + 渐变复制按钮；≤900 / ≤600px 响应式与 reduced-motion。

**编辑器外壳（顶栏 / 工具轨 / 左面板 / 画布）**

- `EditorHeader.vue`：渐变顶栏 + 径向光晕 + 底部发丝线；品牌标渐变与 hover 旋转；保存状态胶囊按 tone 着色带光晕圆点；时间线按钮补激活态 `is-on` 与 `aria-pressed`；≤600px 保存胶囊只留圆点并支持中间区横向滚动。
- `ToolRail.vue`：激活项改松绿渐变 + 左侧金色条；浮层 `max-width: calc(100vw - 78px)` 与滑入动画；搜索框焦点环、预设与形状停靠 hover 过渡；z-index 25。
- `LeftPanel.vue`：激活页签图标金色、页面卡 hover 提升与 `focus-within`、素材行 hover、深色滚动条；`EditorView.vue` ≤760px 左抽屉 left 调至 60px 避免遮住工具轨。
- `CanvasStage.vue`：对齐参考线类名改为 `is-{kind} is-{orientation}`（修复此前 `[style*="top"]` 误匹配横向线的问题），按元素线 / 画布线 / 中心线分别着珊瑚 / 薄荷 / 金色；空页提示加图标胶囊、顶部金薄荷条与入场动画；缩放条、操作提示与选中工具条补玻璃质感与入场；reduced-motion 适配。

**测试静音**

- `playwright.config.ts` 的 `launchOptions.args` 新增 `--mute-audio`（带中文注释），e2e 运行期间浏览器静音不外放；临时截图脚本同步加该参数（脚本位于 `.tmp-editor/`，收尾已删除）。

**验证结果（2026-12-28）**

- `npx vue-tsc --noEmit`：0 错误；`npm test`：422 通过 / 0 失败（15.1s）。
- 构建：`node scripts/build-runtime.mjs`、`npx vue-tsc --noEmit`、`npx vite build` 分步执行全部成功（`dist/index.html` 17:50 重新生成，运行时 JS 839,907 B / CSS 55,572 B 未变）。合并命令 `npm run build` 在本机内存余量约 3–4 GB 时两次分别触发 `vue-tsc` 原生 Zone Allocation OOM 与一次 `realpath` 文件系统错误，分步重跑均通过，判定为环境内存与文件系统抖动而非代码问题。
- e2e 分批全部通过（每批带 `NODE_OPTIONS=--max-old-space-size=4096 node node_modules/@playwright/test/cli.js test ...`）：settings 3/3、editor 5/5、content+export 7/7、a11y+resilience+storage 8/8、runtime+guide 5/5、gameplay 5/6 + 单跑 `:185` 通过（该条计时用例在批次中偶发 129.2ms > 100ms，复跑 4.6s 通过，属环境负载抖动）、template-gameplay 1/2 + 单跑 `:177` 通过（首次 worker `0xC0000409` 崩溃，复跑 57.7s 通过）。
- 界面走查：桌面 1440×900 截图（主界面、设置弹窗各分区、章节预览、答题行为折叠/展开、导出弹窗两种状态）与 390×844 移动端两张（编辑器、设置弹窗）全部无 page error / console error，390 宽下 `scrollWidth = 390` 无横向溢出，设置弹窗 `x=12 w=366` 且侧栏导航隐藏。
- CSS 约束复检：本轮改动 `git diff -U0 -- src/components src/styles src/views` 中无新增 `gap` / `row-gap` / `column-gap`、无新增 `http://` / `https://` / `url(`。

### 11.8 内置模板扩页、控制条默认收起与导出阈值调整（2026-12-28）

> 本节记录在 §11.7 之后按用户要求做的三项改造：全部内置模板扩到 30 页、底部控制条默认收起改为角落小图标展开、导出体积告警阈值上调；同样尚未 git 提交/推送。

**全部内置模板扩页（12 套原有模板 10/11 页 → 30 页，其余新模板自始 30 页）**

- 新增页面统一采用「章节页 + 互动玩法页 + 复盘/测验页」结构，玩法页不再停留于幻灯片式翻页，加入打地鼠算术（敲出算式得数对应数量的地鼠）、记忆翻牌、顺序连点、拖拽排序、限时快问快答、现场投票、滑块探究、数据图表等可直接上手的交互。
- `meta.ts` 同步：20 套原有模板 `pages` 统一改为 30，`durationMin` 按新增页备注分钟数更新（光合作用 73、FlowPilot 69、年度复盘 76、勾股 76、山居秋暝 82、机场英语 83、光路透镜 71、丝路 65、水循环 76、交付 SOP 78、Pulse 69、茶饮洞察 75、酸碱中和 77、分数 69、火场逃生 78、FlowPilot 快速上手 70、BP 路演 60、Python 72、编辑器导览 58、组件奇境 73）；光合作用补充 `标签页` 标签并与页面 `tabs` 节点保持一致。
- 模板单测同步：`tests/templates.test.ts` 断言 33 套、每套 30 页、页/节点 ID 唯一、引用可解析、题型行为、备注分钟与 `meta.durationMin` 误差 ±1、徽章/路径/目标卡/四幕结算等批次约束；勾股专项用例放宽为「变量/素材子集 + 前 9 页内容保持不变 + 末页为原挑战页」。

**底部控制条默认收起（播放运行时与导出 HTML 通用）**

- `src/runtime/player.ts`：新增 `controlsOpen` 状态与模板 `<button class="plc-controls-toggle" aria-expanded aria-controls="plc-controls">`（`playerIcon('more')` 24px 点状图标，命中区 44×44）；控制条容器默认带 `is-collapsed`，展开/收起带过渡与 `setControlsOpen()` 状态方法。
- `src/runtime/styles.ts`：新增 `.plc-controls.is-collapsed` 收起态与 `.plc-controls-toggle` 样式（空闲自动淡出、hover/focus 可见、≤760px 上移避让、`prefers-reduced-motion` 关闭过渡）；`PLAYER_ICONS.more` 图标路径。
- 运行时产物重新构建：`node scripts/build-runtime.mjs` → JS 840,955 B / CSS 56,646 B。
- e2e 适配：`e2e/helpers.ts` 新增 `expandControls(page, hostSelector)` 并在 `openPreview` 中调用；`runtime.spec.ts` 新增「底部控制条默认收起，点击角落小图标展开与收起」；`a11y.spec.ts` 增加收起态、toggle 键盘可达性，并在测量按钮命中区前 `expect.poll` 等待展开过渡结束；`template-gameplay.spec.ts` / `export.spec.ts` 在挂载或打开导出页后先点 `.plc-controls-toggle`。

**导出体积告警阈值**

- `src/lib/exportExtras.ts`：`EXPORT_TOTAL_WARN_BYTES` 由 2 MB 调为 4 MB；`ExportDialog.vue` 的提示文案改为按阈值动态显示；`tests/exportExtras.test.ts`、`tests/exportHtml.test.ts` 同步为 4.0 MB 与对应断言。

**测试与验证**

- `npx vue-tsc --noEmit` 0 错误；`npm test` 422 通过 / 0 失败；`npx vite build` 成功（仅 chunk 体积提示）。
- 浏览器走查（导出 HTML + Playwright 截图）：光合作用 p14 打地鼠、p15/p20/p24/p26，酸碱中和 p11/p14，分数 p11，JavaScript DOM p07/p24，季度复盘 p03/p04/p10 等页面均无 console / page error。
- e2e 分批结果：content + runtime + guide 通过、a11y 4/4（修正测量时机后）、settings 通过、export 3/3（含 PDF/PNG 30 页，27.7s）；`gameplay.spec.ts:185` 计时用例在本机高负载批次中偶发 `visualAt - clickAt` >100ms，插桩实测内部 `lastFeedback.visualMs` 仅 1–3.8ms、`soundMs` 0.1–0.3ms，差值来自指针按下到抬起的环境输入延迟（通过时约 62ms、失败时约 110–145ms），判定为环境抖动（调试改动已完全回滚）。
- 收尾复跑（皮肤改造与文案修订之后）：全部 11 个 spec 37 条用例通过——a11y 4、content 4、editor 5、export 3、gameplay 6（含 `:185`，2.6s）、guide 1、resilience 2、runtime 5、settings 3、storage 2、template-gameplay 2（含 33 套模板逐套挂载翻页 1.8 分钟）；其中 `editor.spec.ts:217` 原断言备份页数 11 改为 30（扩页后的正确值）。

### 11.9 新增 13 套行业模板（2026-12-28）

> 按用户要求补充商业汇报、代码教学、电商教学、医疗、财务、法律、制造、旅游等行业模板，全部 30 页并带完整游戏化与互动玩法；尚未 git 提交/推送。

- 内容汇报 3 套：`quarterly-review` 季度经营分析：Q3 复盘与 Q4 冲刺、`ev-charging-research` 新能源汽车充电服务市场调研、`investment-promotion` 智造产业园招商推介：与城市共成长。
- 教学课件 10 套：`javascript-dom` JavaScript 入门：DOM 与事件、`sql-queries` SQL 查询入门：从 SELECT 到 JOIN、`sorting-algorithms` 排序算法：冒泡、选择与快速排序、`live-commerce` 直播带货运营实战：从话术到复盘、`ecommerce-service` 电商客服实战：沟通、售后与投诉处理、`first-aid-cpr` 急救第一课：心肺复苏与 AED 使用、`financial-statements` 读懂财务报表：三大报表与财务指标、`contract-review` 合同风险审查：签字前的关键一关、`lean-manufacturing` 精益生产与 5S 现场管理、`tour-guide` 金牌导游实务：带团全流程与应急处理。
- 每套均含章节页、可计分题、目标卡、徽章与学习路径、末页四幕结算，并至少安排一页打地鼠算术 + 多种本行业互动（代码输出预测、SQL 子句排序、复杂度图表、直播间货盘滑块、投诉情景分支、按压节拍连点、科目归位、条款风险识别、车间找茬热点、应急处理分支等）。
- 注册与文案：`src/templates/meta.ts` / `index.ts` / `loaders.ts` 登记 13 套（累计 33 套：教学课件 21、功能演示 5、内容汇报 7，每套 30 页）；`HelpDialog.vue`、`HomeView.vue`、`README.md` 的套数与行业说明同步为 33 套；`tests/templates.test.ts`、`tests/exportHtml.test.ts`、`e2e/content.spec.ts`、`e2e/template-gameplay.spec.ts`、`e2e/export.spec.ts` 等同步到 33 套 / 30 页。
- 校验：33 套统一通过模板检查脚本（ID/引用/题型/节奏/转场/章节/徽章/路径/目标卡/结算等），13 套通过批次 B 前置校验；修正了 3 处类型错误（填充类型 `gradient` → `linear`、文本样式字段归位、`GroupNode` 补导入）与 2 处规范化/目标卡问题（`investment-promotion` 分支复用同一动作数组导致动作 ID 重复 → 改为每次生成新数组；`pulse-3-dashboard`、`tea-consumer-insight` 目标卡条目由 4 条精简为 3 条）。

### 11.10 写实打地鼠皮肤统一改造（2026-12-28）

> 针对用户反馈「打地鼠做真实好看点」「所有类似的画风都走偏真实」「洞口怎么跟地鼠是分开的」，把全部 33 套模板、37 个打地鼠页、322 只地鼠统一替换为同场景坐标系的写实洞口 + 地鼠图片节点；尚未 git 提交/推送。

- 新增 `src/templates/whackSkin.ts`：
  - 两张内嵌 SVG 素材：`WHACK_BURROW_SVG`（写实地鼠洞口：阴影、草叶、带高光与石子的土堆、土沿、深洞、前排土唇与草丛）与 `WHACK_MOLE_SVG`（写实地鼠：毛色径向渐变与底缘暗部、可见耳朵与耳廓高光、带高光的眼睛、腮红、吻部、鼻子高光与鼻孔、嘴与门牙、胡须、带爪前爪、毛发笔触与轮廓光）。
  - 两图层共用 600×300 场景坐标系（2:1）：地鼠图层通过 `clipPath` 按洞口下弧 `M 0 0 H 600 V 226 H 452 A 152 36 0 0 1 148 226 H 0 Z` 裁剪，叠在洞口图层上方时前排土唇自然挡住地鼠下半身，两图层放在同一矩形内严丝合缝，不会出现洞口与地鼠分离或错位。
  - `applyRealisticWhackSkin(project)` 在 `applyTemplateGameFeel()` 末尾统一调用（`src/templates/helpers.ts`），因此全部内置模板自动生效。
- 替换规则：
  - 识别标准：按钮 ID/名称/文案含地鼠类词条（地鼠/沙鼠/土拨鼠/鼹鼠）、排除入口/提示/重置/导航类按钮、点击动作含条件分支或隐藏自身且不跳页。
  - 单页统一场景尺寸：按地鼠中心推算列距 `dx` 与行距 `dy`，`W = min(dx, 1.88 × dy)`、`H = W / 2`，同页所有洞口场景等大；场景中心对齐地鼠中心，且互不重叠，保证相邻地鼠的点击热区不会串。
  - 两类结构统一处理：① 顶层或共享盘面分组内的地鼠按钮（如光合作用、化学、Python、FlowPilot、离线图表、SQL 等）——原地替换为 [洞口图层, 地鼠图层] 两张图片节点，地鼠图层沿用原按钮 ID、名称、交互、动画与可见性；② 单地鼠分组（如年度复盘、BP 路演、山居秋暝、机场英语、光路透镜、交付 SOP、火场逃生、财务报表 8 套的「简笔拼装地鼠」分组，组内含耳朵/身体/眼睛/鼻子/门牙/影子/洞口等 shape 子节点）——分组整体替换为两张图片节点，地鼠图层继承分组 ID（原「隐藏分组 / 重置显示分组 / 下一题显示分组」无需改动），按钮 ID 的引用（含 `playAnimation` 与 `hide` 自身）在整页范围内重映射到分组 ID，分组与按钮的动画片段合并保留。
  - 敲击后只隐藏地鼠图层露出空洞口；重置或下一题重新显示地鼠；旧版扁平椭圆洞口/土堆（按名称/ID 匹配 `地鼠洞/沙鼠洞口/地洞/土堆/洞口/mound/burrow/hole` 且未被交互引用）一并移除，避免与新土堆叠影。
  - 素材库补充 `写实地鼠洞口.svg` 与 `写实地鼠.svg`（`svgAsset` 内嵌 data URL；源文本约 7 KB / 10 KB），导出体积每套约 +20–30 KB。
  - 文案同步：`englishAirport.ts`、`fireSafety.ts`、`deliverySop.ts` 中指向旧「敲它」按钮的页面提示与讲稿改为「点一下地鼠 / 点每只地鼠即可计数」，`componentGallery.ts` 讲稿去掉「鼠标移上去会抬起来」的旧按钮描述。
- 验证结果：
  - 替换校验脚本：33 套模板 / 37 页 / 322 只地鼠全部替换，0 只残留地鼠按钮、0 个残留旧洞口椭圆、洞口与地鼠图层成对紧邻且矩形/宽高比完全一致、100% 保留点击交互。
  - `npx vue-tsc --noEmit` 0 错误；`npm test` 424 通过 / 0 失败（含新增 `tests/whackSkin.test.ts` 2 条：全部模板 37 页 322 只地鼠成对同矩形且无旧按钮/旧椭圆残留、重复执行幂等）；`npx vite build` 成功；e2e 37/37 通过（见 §11.8 收尾复跑）。
  - 代表模板导出实测（18 套，最大 2,433,351 B 仍远低于 4 MB 告警线）；Playwright 走查季度复盘、光合作用、年度复盘、机场英语、交付 SOP、山居秋暝、酸碱中和、FlowPilot、财务报表、导游、丝路、水循环、合同审查、精益生产、Pulse、光路透镜、火场逃生、勾股、种子路演、组件奇境、直播电商、SQL、分数等 20+ 页截图，无 error。
  - 导出 HTML 点击交互实测：季度复盘点击 3 只 → 计数 0/7 → 3/7，三只地鼠缩回洞口露出空洞口、其余保留；光合作用敲 2 只后点「重新开始」→ 计数归 0 且 9 只地鼠全部弹回；机场英语与交付 SOP（分组型）点击同样只隐藏对应地鼠、计数 +1。
- **未纳入**：除打地鼠外的其它纯色玩法块（记忆翻牌、顺序连点、排序卡片等）本轮未改写实画风，如需要可按同一思路继续扩展。

### 11.11 记忆翻牌、顺序连点与按钮写实皮肤、调色克制化与 HUD 音量坞（2026-12-29）

> 按用户「落地这套画风」把翻牌 / 连点写实提案落到运行时与模板；随后按用户对导出页 HUD 截图的反馈「做隐蔽点」「这个静音的做成一个小喇叭的图标，放右下角，鼠标悬浮打开音量调整」，做了两项调整：① 静音与音量滑块移出顶栏 HUD 胶囊，改为右下角低干扰小喇叭音量坞（顶栏只保留「结算」）；② 写实皮肤整体克制化——降低胡桃木饱和度与对比度、减弱黄铜描边与金章 / 珐琅高光亮度，让材质退为背景衬托。同样尚未 git 提交/推送。

**记忆翻牌写实皮肤（`src/runtime/flipSkin.ts` + `src/runtime/basicViews.ts`）**

- 按页面背景明暗选择材质：浅色页「羊皮纸」（暖纸面渐变 + 纸纤维噪声 + 叶脉水印 + 烫金双线框 + 角花），深色页「深色皮革」（斜向柔光 + 皮革噪点 + 暗角 + 黄铜双线框 + 角花，正面紫 / 背面墨绿）。
- 火漆印（正面红蜡 Q / 背面绿蜡 答）、正面右上角丝带书签、底部提示吊牌、背面右下角「已核对」圆形印章均按卡片尺寸自适应；`buildFlipSkinLayout` 先算丝带与提示牌位置，再收紧标题折行宽度与正文可用高度，长文案自动缩字号、极端宽高比（超宽、超扁、竖版、深色小卡）下不溢出、印章与提示牌不重叠。
- 底图经 `getSvgTexture` 渲染为 CanvasSource 纹理并缓存，纹理就绪前用与皮肤主色一致的兜底底色；克制造色后的取值：羊皮纸 `#fffdf6 / #f9efd9 / #f0e2c4`，皮革正面 `#3f3a68 / #2c2852 / #1d1a3c`、背面 `#2e5a4e / #1c4238 / #112b25`，火漆印红 `#b5524a`、绿 `#427f66`，烫金 / 角花 / 边框统一降饱和到暖灰金 `#a0865c`、`#bda67c`。

**按钮写实皮肤（`src/shared/types.ts`、`src/shared/validation.ts`、`src/runtime/buttonSkin.ts`、`src/runtime/basicViews.ts`）**

- `ButtonNode` 新增可选 `skin?: 'enamel' | 'brass' | 'brass-outline'`；`normalizeNode` 的 button 分支只保留三个合法值，未设置时不新增字段（保持 `normalizeProject` 往返幂等）。
- 三种材质：象牙珐琅牌（`enamel`：象牙渐变 + 高光 + 黄铜包边 + 左侧黄铜圆徽图标槽位 + 左对齐文字，字号随牌高放大并在超宽时自动缩字号）、黄铜按键（`brass`：拉丝黄铜渐变 + 斜向高光 + 深色描边，图标与文字整体居中）、深色铜边按键（`brass-outline`：深紫底 + 细铜边描边 + 米白文字）。
- `createButtonView` 接入：底图走 `getSvgTexture` 缓存 + 兜底圆角 Graphics，叠加 hover / press 遮罩；文字与图标颜色、字号、圆徽位置由 `buildButtonSkinLayout` 统一给出。克制造色后：珐琅 `#f7f4ec / #efe7d8 / #e3d6be`，黄铜 `#d9c49a / #c4a978 / #a68c60`，圆徽 `#ecdfc2 / #c9ab74 / #9c7f50`，铜边 `#a3875d / #88704c / #6b573b`。

**顺序连点模板写实皮肤（`src/templates/clickSkin.ts` + `src/templates/helpers.ts`）**

- 在 `applyTemplateGameFeel()` 末尾（写实打地鼠之后）调用 `applyRealisticClickSkin(project)`，扫描内置模板的顺序连点页并按下述三种结构模式替换；全部内置模板中仅 3 页命中，其余 15 个候选结构不符被跳过，重复执行幂等（二次调用返回 0）。
  - 模式 A 步骤牌覆盖（`first-aid-cpr / fa-cprorder`）：胡桃木控制台底板 + 黄铜圆徽的象牙珐琅步骤牌（`skin='enamel'`），点对后原隐藏完成文本换成同 ID 分组（翡翠绿完成牌 + 标题 + 「第 N 步 · 已锁定」+ 右上金章对勾）。
  - 模式 B 卡片链（`component-gallery / gal-chain`）：黑胡桃木控制台（含黄铜尖角连线）+ 5 张黑胡桃木步骤卡（珐琅编号徽章底环、标题、说明）+ 黄铜按键（`skin='brass'`）；点亮牌分组与卡片右上角金章对勾叠放在按钮之后（上方），底部进度面板换成胡桃木铜边面板、重置按钮 `skin='brass-outline'`。
  - 模式 C 徽章点亮（`javascript-dom / js30-sequence`）：胡桃木控制台 + 4 张象牙珐琅步骤牌（`skin='enamel'`），隐藏图标徽章替换为共用金章对勾素材；右侧进度文本加胡桃木铭牌。
- 素材登记：`click-skin-walnut-*`、`click-skin-card-*`、`click-skin-lit-*`、`click-skin-done-*`、`click-skin-gold-check`（共用 64×64 金章对勾），全部写入 `project.assets` 并带中文名称；替换保留原节点 ID、点击条件分支交互、动画片段与初始显隐，分组内节点 ID 唯一。
- 克制造色：胡桃木渐变由 `#6b4526 / #58371f / #3b2211` 收敛为 `#5c4735 / #4b3a2b / #34281e`，黑胡桃木卡 `#4f3d2d / #402f23 / #2d2219`；木纹噪声与纹理线幅度降低；黄铜双线框由 `#a9782f / #e6c079` 降为 `#8a6b40 / #b69d72` 且线宽 2.2 → 1.8、透明度 0.92 → 0.68；金章由 `#fff2c0 / #f0c765` 降为 `#efe3c6 / #cfb382`；翡翠绿牌由 `#3aa37a / #23845c` 降为 `#478a70 / #2e6e58`，高光 0.34 → 0.22；珐琅编号徽章底色向灰调混入 22%；标题 / 副标题 / 提示文字同步降亮为暖白与暖灰。

**HUD 音量坞（`src/runtime/hud.ts` + `src/runtime/styles.ts`）**

- 顶栏 `.plc-hud-settings` 只保留「结算」按钮；音量滑块与静音按钮移入独立的 `.plc-sound-dock`（挂在播放器根元素，显隐与 HUD 同步、`dispose()` 一并移除），位于右下角控制条「更多」圆钮左侧（`right: 52px; bottom: 4px`，与角落圆钮同款 44×44 半透明圆形命中区；`z-index: 31`）。
- 交互：默认只显示 17px 小喇叭图标，滑块收起（`width: 0` + `visibility: hidden`）；鼠标悬浮音量坞或键盘 `:focus-visible` 时滑块向左展开到 88px（`flex-direction: row-reverse`）；鼠标点击后不留焦点展开（由 `:has(:focus-visible)` 限定）；静音时图标切换 `mute` 且高亮主题强调色，`aria-pressed` 与 `.plc-sr-only` 文案在「静音 / 已静音」间同步，`title` 提示同步为「取消静音」。
- 响应式与降级：≤760px 上移到 `right: 12px; bottom: 84px` 避让底部控制条；≤600px 不再隐藏音量滑块（原顶栏宽度压力已消除）；`@media (hover: none)` 触屏设备直接显示 84px 滑块；calm / off 动效档位关闭过渡，投影模式提高图标对比度。
- `e2e/a11y.spec.ts` 同步：校验顶栏不再包含「静音」、滑块默认隐藏、悬浮小喇叭后展开 ≥44px；触控目标列表加入 `.plc-sound-btn` 并在测量前展开滑块；M 键静音仍断言 `.plc-hud-mute` 的 `aria-pressed` 与「已静音」可访问文本。

**单测与验证**

- 新增 `tests/realisticSkins.test.ts` 3 条：按钮三种材质底图与排版参数、skin 规范化仅保留合法值且未设置不写入字段；翻牌羊皮纸 / 皮革判定与极端尺寸排版；三套模板连点页三种模式替换、素材登记、交互保留、节点 ID 唯一与重复执行幂等。
- `npx vue-tsc --noEmit` 0 错误；`npm test` 427 通过 / 0 失败（新增 3 条）；`node scripts/build-runtime.mjs` 重建产物：JS 869,085 B（gzip9 261,214 B）、CSS 58,377 B（gzip9 10,046 B）；代表模板导出 first-aid-cpr 2,033,263 B、javascript-dom 2,023,505 B、photosynthesis 2,153,769 B、component-gallery 2,728,376 B（均远低于 4 MB 告警线）。
- Playwright 导出 HTML 走查（无 page error / console error）：急救 CPR 页未点 / 点满 4 步完成态、组件奇境页未点 / 点亮 01、JavaScript DOM 页未点 / 点亮 1 步、光合作用翻牌页正面 / 翻转背面；音量坞收起 / 悬浮展开 / 静音 / 移出后收起四态实测（滑块 0 → 88px，静音图标与文案同步）；`demo-export/光合作用示例课件.html` 已用新运行时刷新（2,152,901 B）。
- e2e：分三批执行 37 条全部通过——批 1（a11y 4、content 4、runtime 5、guide 1，共 14 条）首次运行时 `runtime.spec.ts:5` 在批内负载下偶发失败，单跑 12.9s 通过，批 1 整批复跑 14 条全通过（1.4 分钟）；批 2（export、gameplay、settings、storage、resilience、editor，共 21 条）与批 3（template-gameplay 2 条）一次通过。a11y 键盘全流程用例覆盖顶栏仅剩「结算」、滑块默认隐藏、悬浮小喇叭后展开 ≥44px、触控目标加入 `.plc-sound-btn`、M 键静音同步「已静音」读屏文案与对比度断言。
- **未纳入**：排序卡片、连线配对、选择题与步骤条等其它纯色玩法块的写实化改造（保留为后续可选项）。

### 11.12 排序卡片、连线配对、选择题与步骤条写实皮肤（2026-12-29）

> 按用户「继续扩展」对上一轮列出的可选项落地：为拖拽排序（sortable）、连线配对（matching）、选择题（quizChoice）与步骤条（stepper）四类纯色玩法块统一切换为克制写实材质皮肤。不新增节点字段、不改模板与默认样式、不改任何命中区 / 交互 / 文本 / 无障碍逻辑，编辑器与运行时（含离屏栅格缩略图与独立导出）同显。同样尚未 git 提交/推送。

**模板覆盖面（只读统计 33 套模板 × 990 页）**

- 四类节点合计 525 个，分布在 392 / 990 页；33 套模板每套每类至少 1 个：sortable 79 个（浅色页 61 / 深色页 18）、matching 86 个（70 / 16）、quizChoice 251 个（202 / 49，另有 14 页 2 个、3 页 3 个）、stepper 109 个（83 / 26）。
- 节点配色全部来自 `node.style`（检查器可改）：`itemBg / cardBg / optionBg` 有纯白、暖白 `#FFFDF7`、浅绿 `#FBFCF7` 等浅底，也有深紫 `#2A2158 / #221B4A`、深青 `#11292F / #0D2340` 等深底（约占两成页面），因此材质明暗按卡片底色 `isDarkColor(base)` 自动派生，不按页面背景判断。

**共享皮肤模块（`src/runtime/playSkin.ts` + `src/runtime/skinSlot.ts`，纯逻辑可单测）**

- `buildPlayCardSkinSvg(input)`：圆角渐变底面（`pg`，高光色 / 底色 / 暗部色由底色派生）、上半光泽带（`pgloss`）、低幅纤维噪点（`pgrain`，`feTurbulence` + `feColorMatrix` 派生 alpha，浅底暖褐噪点 / 深底暖白噪点）、底部厚度暗带（`pshade`）、内沿高光（浅底 0.72 / 深底 0.14）与细描边沿（纸签 1px、珐琅 1.3px）。两种材质：`paper`（排序条目、连线配对卡片、步骤卡，暖象牙高光 + 暖褐暗部，更克制）与 `enamel`（选择题选项牌，高光更白、对比更利落）。深浅底派生：纸签浅底高光 `mix(base, #FFF8EC, 0.55)` / 暗部 `mix(base, #2A2118, 0.1)`，深底高光 `mix(base, #FFF6E4, 0.07)` / 暗部 `mix(base, #1E1710, 0.36)`；珐琅浅底高光 `mix(base, #FFFFFF, 0.58)` / 暗部 0.12，深底 0.14 / 0.28。几何规范化：宽高取整且 ≥4px、圆角钳到 `floor(短边/2)`、半径 0 不画内沿高光、非法尺寸兜底 4px。
- 连线配对穿线孔（`eyelet: 'left' | 'right'`）：在卡片靠列间距一侧绘制黄铜穿线孔（深孔 + 强调色混底外环 + 外圈细环 + 左上高光弧），孔半径 `clamp(round(min(卡高 × 0.17, 6)), 3, 6)`，左右孔心分别位于 `er + 0.6` 与 `w − er − 0.6`；视图里连线端点与孔心同心。
- `playCardSkinKey(input)`：键包含材质、取整尺寸、圆角、规范化底色 / 边框 / 强调色、孔位与种子，颜色与尺寸变化即换纹理；`cordEndpointColors(color)` 由线条颜色派生黄铜端子三色。
- `createSkinSlot(ctx)`：视图级纹理槽，`get(spec, onReady)` 已就绪同步返回纹理，未就绪时登记回调并订阅一次 `TextureStore`（`flush` 在纹理完成通知后重取，拿到则删登记并调用最新回调、`requestRender()`）；失败纹理最多驱动重试 3 次后放弃（保留纯色兜底）；`dispose()` 清登记并退订；逻辑面积超过 `1600 × 1200` 或非法尺寸时跳过材质（编辑器把节点拉到数千像素时退回纯色，避免超大画布）；`bindSkinSprite(sprite, texture, w, h)` 统一设纹理、逻辑宽高与 `eventMode='none'`。

**四类视图接入**

- 拖拽排序（`src/runtime/sortableView.ts`）：`rebuildItems()` 按横向卡片 `cardW × cardH` / 纵向行 `innerW × itemH` 各取一张纸签纹理（种子 37 / 43），Sprite 置于条目背景 Graphics 之前；有纹理时背景只叠低透明度状态色（选中 / 拖动淡叠 `activeBg` α 0.6，判题正确 / 错误分别淡叠 `correctColor / wrongColor` α 0.12）并保留原状态描边；无纹理时保持原纯色填充。编号徽章增加外压边环、判题态内白环与高光点。
- 连线配对（`src/runtime/matchingView.ts`）：`buildCardNode` 按左右列取带穿线孔的纸签纹理（左列孔在右缘、右列孔在左缘，种子 41），文字在孔位一侧内缩 5px；选中加重色条改到远离穿线孔的外侧边（右列卡片移右侧）；有纹理时默认态不叠色、选中淡叠 `activeColor` α 0.52、已连线淡叠边框色 α 0.1；连线改为三遍描边（暗色底影 4px α 0.28 + 主色细绳 2.4px + 上缘高光 1px α 0.45），两端画黄铜穿线端子（与外圈 + 高光点），起点 / 终点改为孔心坐标（`leftX + colW − er − 0.6` → `rightX + er + 0.6`），贝塞尔控制偏移相应减孔内缩。
- 选择题（`src/runtime/quizView.ts`）：`buildOptions()` 按选项行 `innerW × rowHeight` 取珐琅牌纹理（种子 23）；有纹理时未选 / 未判定行不填充、选中态淡叠 `bgColor` α 0.42，对错判定保持原 0.14 状态叠色；选项徽章增加外压边环、内亮环与左上光泽点，锁定降透明度同步。
- 步骤条（`src/runtime/stepperView.ts`）：`render()` 按横 / 纵向卡片 `cardW × cardH` 取纸签纹理（种子 31），每步 Sprite 位于卡片 Graphics 之后、连接线之前；有纹理时卡片只保留状态描边（当前步 `accent` 2px、其余 `borderColor` 1.2px）；连接线三遍描边（同为上面细绳画法）；步骤圆标增加珐琅高光（当前 / 已完成内亮环 + 左上光泽点，未开始空心圆增加内圈淡压边）；原无 `view.dispose`，本轮补上仅释放纹理槽。
- 清理与销毁：四个视图都在自身 `view.dispose` 末尾调用 `skinSlot.dispose()`（覆盖原先的整体赋值）；重建前清空节点时 Sprite 随 `clearContainer` 销毁但不销毁共享纹理；纹理异步就绪后回调重建并 `ctx.requestRender()`。

**单测与验证**

- 新增 `tests/playSkin.test.ts` 9 条：SVG 自包含（仅 xmlns 外链、无 `<text>` / `<image>`、渐变 / 滤镜 / 裁切齐全、纸签与珐琅描边差异）；几何规范化（小数取整、圆角钳制、半径 0、0 / 负数 / NaN / Infinity 兜底）；浅底与深底派生色及噪点色；穿线孔左右位置与半径收敛；缓存键稳定与各输入敏感；端子配色；`skinSlot` 未就绪登记与就绪回调（含回调更新）、重试 3 次上限放弃、销毁退订与超大 / 零尺寸跳过。
- `npx vue-tsc --noEmit` 0 错误；`npm test` 436 通过 / 0 失败（新增 9 条）；`node scripts/build-runtime.mjs` 重建产物：JS 878,967 B（gzip9 264,353 B）、CSS 58,377 B（gzip9 10,046 B）；`demo-export/光合作用示例课件.html` 已用新运行时刷新（2,162,827 B）。
- Playwright 导出 HTML 走查（光合作用浅色页 5 / 8 / 9、组件奇境深色页 5、FlowPilot 深色纵向步骤条页 9，以及把光合作用排序节点临时改为横向的对照导出；均无 page error / console error）：步骤条初始与点击切到第 2 步（已完成圆对勾、当前圆高光、连线完成色与暗影）、连线未连 / 选中连线（浅绿绳 + 孔心对齐、深色金绳）、排序选中、排序判题对错叠加（对勾 / 叉号与淡色底）、选择题答对 / 答错（绿 / 红状态同时呈现）、深色页四类玩法初始与连线高亮，均清晰可读且未抢模板配色。
- e2e：分三批执行 37 条全部通过（批 1 a11y / content / runtime / guide 14 条 1.5 分钟；批 2 export / gameplay / settings / storage / resilience / editor 21 条 2.9 分钟，含「填空、排序、连线三类题型接入统一判题行为」；批 3 template-gameplay 2 条 2.6 分钟，含全部 33 套模板挂载与光合作用全流程）；过程中临时导出与截图脚本位于 `.tmp-play/`，已删除。
- **未纳入**：四类视图的滤镜 / 自定义 shader 材质（仅 SVG 位图叠加），以及节点级「关闭皮肤」开关（当前按样式自动派生，始终启用）。

### 11.13 模板库一键运行时试看（2026-12-29）

> 用户在 Electron 开发窗口点击模板卡片后看不到实际运行效果（封面右上角箭头只是装饰、无点击行为，「预览详情」只展示静态缩略图）。本轮把模板卡片封面改为可点击的运行时试看入口，并在模板详情弹窗增加「运行试看」，直接挂载与导出 HTML 完全一致的播放运行时，不改动模板库数据与「使用此模板」流程。

- `PreviewModal.vue` 扩展可选属性：`project?: Project | null`（不传时仍取编辑器 store 快照，编辑器预览行为不变）、`title`（顶栏标题，默认「演示预览」）、`actionLabel`（顶栏金色操作按钮，空字符串不显示）；新增 `action` 事件。页码文案改为依据实际预览的项目页数生成，不再依赖编辑器 store。顶栏按钮组新增 `.preview-chrome-actions`，长标题单行省略。
- `HomeView.vue`：
  - 模板封面由 `div[role=img]` 改为原生 `<button class="tpl-cover">`，整块封面可点击、可键盘聚焦（`:focus-visible` 白色内描边），右下角 `.tpl-cover-cta` 由圆形箭头改为「▶ 试看」胶囊（加载中显示 spinner + 「加载中」）；`font: inherit` 等按钮重置保持原视觉不变。
  - `previewTemplate(template)` 按需调用 `createProjectFromTemplateId` 取得模板项目后打开 `PreviewModal`，不写入「我的项目」；若模板详情弹窗已加载同一模板则直接复用 `detailProject`，不重复构建。`previewingId` 防重复点击；`closeTemplatePreview` 关闭并释放项目；`usePreviewTemplate` 处理试看顶栏「使用此模板」：关闭试看后调用原 `useTemplate` 创建项目并进入编辑器。
  - `PreviewModal` 通过 `defineAsyncComponent(() => import('@/components/PreviewModal.vue'))` 按需加载，配合 `<Suspense>` 显示与预览弹窗同底色的 `.tpl-preview-fallback` 占位，首页初始包不引入 PixiJS 播放运行时。
  - 模板详情弹窗底部在「关闭」与「使用此模板」之间新增「运行试看」按钮（`.btn` + `play` 图标）。
- 验证：`npx vue-tsc --noEmit` 0 错误、`npm test` 436 通过 / 0 失败；新增 e2e 用例 `e2e/content.spec.ts`「模板试看：点击封面直接播放真实运行时，详情弹窗可试看并可直达编辑器」，覆盖封面点击 → 播放器挂载 → 展开控制条翻到第 2 页 → 退出；详情弹窗「运行试看」→ 关闭详情并打开试看 → 顶栏「使用此模板」进入编辑器；content 5 条全通过（50.1s），runtime + resilience 7 条全通过（1.4m，编辑器预览弹窗回归）。通过临时配置在 33190 端口起独立 e2e 开发服务器，未打断 Electron 开发窗口；运行中版本走查无 page error / console error，`.tmp-verify/` 已删除。

### 11.14 模板专属音色与内容差异化（2026-12-29）

> 按用户「重新给每个模板设计下音效，再把内容完善下，我觉得现在内容重复度有点高」落地：33 套模板各配一套可辨识的合成音色，501 道计分题全部换成逐题专属提示并补齐缺失解析，跨模板重复的玩法脚手架文案、页名与首页简介逐套重写。所有改动仍在工作区，尚未 git 提交/推送。

**逐模板合成音色（`src/shared/templateSfx.ts` + `src/runtime/audioEngine.ts`）**

- `TEMPLATE_SFX_PROFILES` 为 33 套模板各定义一份 `TemplateSfxProfile`：音色名称（4–6 字，如光合作用「林间露光」、古诗词「松风古琴」、Python「像素复古」、消防「火警低鸣」、导游「远山铜铃」）、一句听感说明、主音音级（0–11）、10 种调式音阶（大调 / 宫五声 / 羽五声 / 多利亚 / 弗里吉亚 / 弗里吉亚属 / 利底亚 / 混合利底亚 / 和声小调 / 全音音阶）、可选八度与半音移位、按原波形映射的波形替换表、整体音色滤波（`lowpass` / `highpass`）以及时值 / 增益 / 随机抖动倍率。
- `transformTemplateSfxCue(base, profile)` 把通用 21 条 cue 重调音：按主音与音阶把每个频率量化到最近音级（如 C 宫重调为 D 宫五声），叠加八度 / 半音移位并钳制在 40–4000Hz；波形按映射替换；音符 / 噪声时值按倍率缩放并保持总时长覆盖且落在 60–900ms；增益与抖动同步缩放；结果按 `presetId:cue` 缓存复用。`validateCueSpec` 校验 33 × 21 = 693 条变换后参数全部合法；任意两套模板至少有 16 条 cue 的音符参数不同（最低 annual-review 与 tour-guide 的 16 条差异），33 套全量签名互不重复。
- `AudioEngine.play()` 读取 `settings.sound.preset`：命中模板音色时用变换后的 cue 参数；在 cue 级滤波之外再串联一条 `tone` 滤波总线（音符与噪声经 cue 滤波 → 音色滤波 → 总线），抖动以主题 / 基线抖动乘 `jitterScale` 后钳制 0–2。主题增益、单条 cue 覆盖、投影模式衰减、复音偷声、同 cue 节流与持久化均保持原行为。
- `SoundSettings` 新增可选 `preset?: string`：`normalizeGameSettings` 只在值属于 33 套模板音色时写入，未知值丢弃，缺省不新增键（保持默认设置深度相等）；`applyTemplateGameFeel` 默认以 `project.templateId` 写入模板音色，`TemplateGameOptions.soundPreset` 可指定其它音色或传 `null` 关闭，且不再覆盖项目已有声音设置。
- 编辑器「项目设置 › 节奏与反馈 › 声音」新增「模板音色」下拉（首项跟随主题 + 33 套音色），并显示当前音色名称与说明；首页模板详情新增「专属音色 · 名称」区块展示听感说明。

**内容差异化（`src/templates/quizHints.ts`、`src/templates/helpers.ts`、33 套模板与 `meta.ts`）**

- 逐题三级提示：原 501 道计分题中 404 道沿用 `autoQuizHints` 的通用提示（22 套模板完全没有自定义提示）。现按模板审读题干、选项、答案与解析，新增 `TEMPLATE_QUIZ_HINTS` 共 404 题 × 3 条 = 1,212 条专属提示（单条 ≤60 字、三级递进：定位审题 → 方法思路 → 关键线索，全部结合本题具体概念、数据与选项差异），`applyTemplateGameFeel` 在无显式 `options.hints` 时自动套用。最终 501/501 道计分题均为专属提示，1,503 条提示仅 2 条完全重复（去重率 >99.8%）。
- 补充解析：为光合作用（6）、消防安全（12）、合同审查（6）、精益生产（4）共 28 道缺失解析的计分题补充 1–2 句解析（`TEMPLATE_QUIZ_EXPLANATIONS`），`applyTemplateGameFeel` 只填补原本留空的 `explanation`；同时顺手补全合同审查、精益生产既有自定义提示对应解析。501 道计分题解析覆盖率达 100%。
- 玩法脚手架文案：逐模板提出 194 处替换（涉及 71 条跨模板重复的通用规则、通关反馈、标题与操作提示），并手工补改 `记忆翻牌 · FLIP & RECALL`、`已收起提示卡片…`、`达标！通关成功，太棒了` / `继续敲，别敲多了` 等 20 处带符号或嵌在动态文本表达式中的重复句；单条改写均保留原语义、计数与操作提示且不超原文长度上限（如光合作用「答案是几，就敲几只地鼠」→「生成几分子，就敲几只地鼠」、「课堂小结 · TAKEAWAYS」→「光合复盘 · LEAF NOTES」、「玩法闯关 · WHACK-A-MOLE」→「光合敲击 · O₂ COUNT」；Python「结果是几，就敲几只地鼠」→「算出商是几，就敲几只地鼠」；消防安全「打地鼠算术」→「火场敲击算」）。跨模板逐字重复句子由 96 条降至 31 条，剩余为键盘快捷键提示（按 F / 按 R / 按 H / 数字键）、章节编号、学科专有名词与数值事实。
- 页名与简介：删除跨模板共用页名（原 27 套共用「封面」、7 套共用「课堂小结」、4 套共用「随堂检测」等），按模板主题重命名（光合作用：阳光入叶 / 光合速测 / 光合复盘；Python：条件循环开场 / 六关代码闯关 / 复盘与分层作业；毕达哥拉斯前 9 页名称按既有回归用例保留），33 套 990 页最终无跨模板重名；33 条首页模板详情简介全部重写为 96–165 字的差异化开场（不再统一「xxx（30 页）：……」句式），保留标签一致性等既有硬约束。
- 新增单测：`tests/templateSfx.test.ts` 7 条（33 套模板覆盖与字段校验、693 条变换后 cue 合法性、签名去重与至少 10 条 cue 听感差异、代表性音色特征、未知音色回退、全部模板写入音色预设与 JSON 往返、规范化保留 / 丢弃与默认设置不变）；`tests/templateContent.test.ts` 3 条（计分题专属提示与解析全覆盖、已改写脚手架句子不再跨模板共用、页名与简介不撞车）。

**验证**

- `npx vue-tsc --noEmit` 0 错误；`npm test` 446 通过 / 0 失败（新增 10 条）；`node scripts/build-runtime.mjs` 重建产物：JS 893,387 B（gzip9 267,453 B）、CSS 58,377 B（gzip9 10,078 B）；`demo-export/光合作用示例课件.html` 已刷新（2,180,528 B）；代表模板导出：光合作用 2,180,486 B、消防安全 2,289,582 B、Python 2,335,624 B（均低于 4 MB 告警线）。
- 导出 HTML 运行时音色实测（Playwright + Chrome，无 page error）：光合作用点击音为 `sine` 659.26Hz（转场 `sine` 329.63Hz），Python 为 `square` 664.62Hz / 392Hz / 523.25Hz，消防安全为 `square` 622.25Hz / 311.13Hz 且点击封面直达第 2 页，三套导出均按各自调式与波形播放；编辑器设置面板模板音色下拉选中「林间露光」，首页模板详情「专属音色」区块与弹窗布局无溢出（弹窗 820px 内，页面滚动高度 818px）。
- e2e 38 条全部通过：批 1 content 5 + settings 3 + template-gameplay 2（9 条通过，33 套模板全挂载用例在同 worker 内发生一次 worker 退出码 3221226505，单独重跑 1.6 分钟通过）；批 2 export 3 + gameplay 6 + runtime 5 共 14 条 1.8 分钟通过；批 3 a11y 4 + editor 5 + guide 1 + resilience 2 + storage 2 共 14 条 1.5 分钟通过。临时分析目录 `.tmp-analysis/` 已清理。
