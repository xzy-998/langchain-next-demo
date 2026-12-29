# 第 16 轮：移动端触控与手柄适配专题（虚拟摇杆 / 触控按钮 / 自动瞄准 / 点击建造）

- 调研时间：2026-12-26 10:58（调研阶段第 16 轮）
- 对应范围：`src/game/game.ts` 触控层、`nearestAimTarget`、手柄读取与映射；`src/game/prefs.ts` 的 `ControlPrefs`/`prefersTouchControls`；`src/game/boot.ts` 的设置页与手柄改键；`src/game/gamepad.ts`；未来塔防模板的点击建造交互
- 检索关键词：`virtual joystick mobile game design floating vs fixed joystick deadzone touch controls best practices`、`mobile game touch controls button size touch target thumb zone reachability Apple HIG Material 48dp`、`aim assist auto aim design twin stick shooter mobile best practices fire assist bullet magnetism`、`gamepad controller support design deadzone vibration button remapping accessibility`、`tower defense mobile touch placement UX tap to build confirm cancel range preview`、`mobile game haptic feedback vibration best practices short pulses cooldown`
- 现状基线（读代码确认，供后续落地对照）：
  - 触控：`initTouchControls` 左下虚拟摇杆（基座半径 74px、摇杆头 28px，底座圆点装饰，提示“拖动移动”）+ 右下 4 个按钮：攻击 r=54（“攻/按住”）、裂空斩 Q r=34、焚天斩 E r=34、闪避 r=32；按钮带冷却读秒文本。
  - 动态摇杆：`pointerdown` 在左半屏（`y ≥ H × 0.28`，水平限定 96px 边距且不超过另一侧半区）内落在哪就以哪为原点，`pointerId` 绑定到 `touchPointers`，摇杆头按比例限制；`applyTouchLayout` 支持左右手镜像（`touchLayout: 'left'|'right'`）。
  - 偏好（`ControlPrefs`）：`touchScale` 0.75–1.3、`touchOpacity` 0.45–1、`touchLayout`、`showTouchControls: 'auto'|'always'|'never'`、`gamepadDeadzone`（默认 0.24，限制 0.08–0.5）、`gamepadVibrate`、`gamepadBindings`、`keyBindings`、`screenShake`、`reducedMotion`、`sfxVolume`、`musicVolume`。
  - 自动识别：`prefersTouchControls(signals)` 在 `desktopApp` 时恒为 false；移动 UA 为 true；Mac + `maxTouchPoints > 1`（iPad 桌面 UA）为 true；`(pointer: coarse)` 且 `(hover: none)` 或不存在 `(pointer: fine)` 时为 true；其余为 false；无法查询指针能力时退回触控点数 > 0。
  - 瞄准：`updatePlayer` 中——手柄右摇杆 `aimActive` 时按 `atan2(aimY, aimX)`；触控 UI 显示时用 `nearestAimTarget(px, py)`（遍历所有存活敌人 + Boss，取**全局最近**，无最大距离、无角度锥、无视线、无迟滞、无平滑）朝向；鼠标激活时朝鼠标；否则朝移动方向。
  - 手柄：`gamepad.ts` 提供 `readGamepad`/`findActiveGamepad`/`findGamepadBindingConflict`/`gamepadPressedEdges`/`pulseGamepad`；`boot.ts` 设置页支持 attack/q/e/dash/pause/inventory 六个动作的按键捕获改键与冲突检测、手柄在线状态提示；`pollGamepad` 已连接时每帧轮询，未连接时降频到约 150ms 检测热插拔；`pulseGamepad` 受 `gamepadVibrate` 控制。
  - 尚未覆盖：触控摇杆未核查/未显式设置死区；触控按钮无单按钮尺寸与位置自定义（仅全局缩放）；未见 safe-area（刘海/Home 指示条）处理；自动瞄准无迟滞/平滑/强度设置；手柄无灵敏度、震动强度、死区细分；无“点击建造”交互（塔防新功能）。

## 一、来源清单

- [Game controls — Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/game-controls)
- [Xbox Accessibility Guideline 107: Input — Microsoft Game Dev](https://docs.xbox.com/fr/build/game-principles/accessibility/xag-deep-dives/xag-107-input)
- [Xbox Accessibility Guideline 117: Visual distractions and motion settings — Microsoft Learn](https://learn.microsoft.com/sl-si/xbox/accessibility/xbox-accessibility-guidelines/117)
- [Android 触感反馈设计原则 — Android Developers](https://developer.android.google.cn/develop/ui/views/haptics/haptics-principles)
- [Building a Great Phaser.js Mobile Joystick — clowder-and-crest 仓库](https://github.com/jacobstephens2/clowder-and-crest/blob/691f4c6208bec37c047a043fc078930e06a73467/todo/tech/Building%20a%20Great%20Phaser.js%20Mobile%20Joystick.md)
- [melonJS Gamepad Plugin 文档（floating / area / hideAtRest 选项）](https://melonjs.github.io/melonJS/documents/GamepadPlugin.README.html)
- [Mobile Port Deep Recipes（Godot 桌面转移动参考）— Game-Dev-Agentic-Skills](https://github.com/thedivergentai/Game-Dev-Agentic-Skills/blob/main/skills/godot-adapt-desktop-to-mobile/references/mobile-port-deep.md)
- [Virtual controller 专利 JP5237325B2（新手固定显示、熟练后浮动显示）](http://patentimages.storage.googleapis.com/d4/cc/fd/bab9e53ab030ea/JP5237325B2.pdf)
- [Proposed SC Target Size（WCAG 2.5.5 / 2.5.8 触控目标）— W3C WAI](https://www.w3.org/WAI/GL/mobile-a11y-tf/wiki/index.php?title=Proposed_SC_Target_Size&oldid=3726)
- [Mobile Principles 技能文档 — genjutsu](https://github.com/AThevon/genjutsu/blob/49f988cbb1a81b83ce9637debc15b025e660a179/skills/_jutsu/mobile-principles/SKILL.md)
- [Input: aim assist for sticks, touch and the mouse — nsgo-dev/game Issue #1779](https://github.com/nsgo-dev/game/issues/1779)
- [Aim assist for shooters: friction, magnetism, shot bending and auto-aim — brighterscript-game-engine Issue #916](https://github.com/markwpearce/brighterscript-game-engine/issues/916)
- [“追求平滑！”——射击游戏吸附类/阻尼类辅助瞄准的平滑性优化探索 — GameRes](https://www.gameres.com/forum/t/905707)
- [《策划有话说》辅助瞄准 — 穿越火线手游官网](https://cfm.qq.com/ingame/web201809/detail.shtml?nid=18846275)
- [Research: touch aim assist chooses global nearest before checking aim cone — fluffy-spork Issue #624](https://github.com/Magyarmex/fluffy-spork/issues/624)
- [Aim assist 专利 CN108939540A / CN108310764A（进入范围 A、退出范围 F、滞后防抖）](https://patentimages.storage.googleapis.com/45/e0/fb/85e8275e18d7f0/CN108939540A.pdf)
- [Input Testing Guide — BMAD-METHOD](https://github.com/sjennings/BMAD-METHOD/blob/a9f24509ab59800d137de20b1b5dc84a360e71ae/src/modules/bmgd/gametest/knowledge/input-testing.md)
- [Bevy a11y: input and adaptive controllers — shinyobjectz/raea](https://github.com/shinyobjectz/raea/blob/HEAD/skills/bevy/pack/bevy-a11y/references/input-and-adaptive-controllers.md)
- [Gamepads, hot-plugging, and platform layers — shinyobjectz/raea](https://raw.githubusercontent.com/shinyobjectz/raea/refs/heads/main/skills/bevy/pack/bevy-input-actions/references/gamepads-and-platforms.md)
- [Anno 1800 Console Edition Accessibility Spotlight — Ubisoft](https://news.ubisoft.com/en-us/article/6xDLQxuay1FASfTGQyquJl/anno-1800-console-edition-accessibility-spotlight)
- [Show a tower's range before it is bought（PR #68）— choganhq/chogan](https://github.com/choganhq/chogan/pull/68)
- [fix(input): 离开画布确认塔放置 — juninmd/tower-defense Issue #72](https://github.com/juninmd/tower-defense/issues/72)
- [Iron County on mobile — 自定义触控 HUD — Epic Developer Community](https://forums.unrealengine.com/t/iron-county-on-mobile-a-landscape-battlefield-and-custom-touch-hud-in-ue-5-8/2858795)
- [Tower Defense Game Development: Fixed Roads or a Player-Built Maze?](https://uploadforsoftware.com/insights/tower-defense-game-development/)
- [Cocos 横屏塔防适配鸿蒙手机和平板：怎样排查点门却拖动了镜头 — 华为开发者](https://developer.huawei.com/consumer/cn/blog/topic/03231158725659335)

## 二、触控目标尺寸、间距与拇指可达区

- 平台最低尺寸：
  - Apple HIG（Game Controls，2025-06 更新）：常用虚拟控件 **≥ 44×44 pt**，不常用控件（菜单类）≥ 28×28 pt；常用按钮靠近拇指、避开摇杆/镜头保留区；次要控件放屏幕顶部；遵守安全区，不遮挡 Home 指示条与灵动岛；摇杆为“落在拇指位置”的动态摇杆；按下要有可见状态 + 触感/声音反馈。
  - Android Material：**48×48 dp**，目标之间 **≥ 8 dp**；WCAG 2.5.8（AA）24×24 CSS px、2.5.5（AAA）44×44 CSS px；NN/g 约 1×1 cm、间距 2 mm（成人指尖宽约 1.8 cm）；单指拇指单手研究：单目标 ≥ 9.2 mm、多目标 ≥ 9.6 mm。
  - **XAG-107**：手机 15 mm × 15 mm（或直径 15 mm；100 DPI 为 59 px、200 DPI 为 118 px、400 DPI 为 236 px）；平板 24 mm × 24 mm（94 / 189 / 378 px）；需要随 DPI 线性缩放并留无效间距；允许用户调整**尺寸、间距、位置**并提供预设布局（如 Combat Pro / Builder Pro）；支持竖屏与横屏；触控控件在**抬手**时激活（或鼠标松开），并提供取消方式（短按后拖走、可撤销按钮）；避免强制长按、滑动、连续快点、多指同时、陀螺仪。
  - 游戏 UI 经验：1080p 下按钮 48×48 px 起步，重要操作 56×56+；可见图标可以只有 24 px 但触控区域要 48 px；扩大 hitbox 超出可见美术（hitSlop）；在运动中、单手、单手拇指情况下实测。
- 拇指可达区（Steven Hoober 研究）：屏幕分三段——**顶部（困难，需换手/双手）、中部（尚可）、底部三分之一（容易，自然拇指弧）**；主要操作放底部，低频/破坏性操作放顶部。
- 安全区：不要与刘海、灵动岛、Home 指示条、圆角重叠；底部控件需高于底部安全区（手指遮挡约 50–100 px）。
- 对照我们的现状：摇杆底座直径 148 px（r=74）、摇杆头直径 56 px（r=28），在 1280×720 逻辑画布下若映射到 360–412 CSS px 宽的手机上，视觉上会被缩小；HIG 建议的最小 44pt 与 XAG 的 15 mm 需要按实际显示缩放比例换算检查。攻击按钮 r=54（直径 108）大概率合格，但 Q/E/闪避 r=32–34（直径 64–68）在 1280 逻辑宽度下换算后可能低于 15 mm/44pt，需要实测并考虑放大到 r=40–44 或提供 `touchScale` 之外的单按钮缩放。当前边距 96px（约 7.5% 宽度）与 y ≤ H−110 尚未显式扣除 safe-area。

## 三、虚拟摇杆：浮动 vs 固定、死区与指针处理

- **浮动摇杆（限制区域）**是现代动作/射击手游的主流（Brawl Stars 为代表）：左半屏（或左侧 40% 宽度）任意位置按下即以该点为原点，抬手隐藏，下次按下重新定位；拇指不用找控件，也不与右侧按钮冲突。固定摇杆利于形成肌肉记忆，但在不同手型、握持与屏幕尺寸下体验不稳定；日本专利 JP5237325B2 提出混合：新手固定显示、熟练后改为任意位置浮动。
- 插件化经验（melonJS gamepad 插件）：每个摇杆可配置 `floating`、`area`（half / screen / 自定义矩形）、`hideAtRest`；`@melonjs/gamepad-plugin` 的死区默认 **0.1**（典型范围 10–20% 摇杆半径；Unity 示例约 0.1）。
- 死区应使用**缩放式径向死区**：阈值内归零，阈值外把剩余范围重新映射到 [0,1]，避免越过边界时输入跳变：
  `scaled = raw < dz ? 0 : (raw − dz) / (1 − dz)`。
- 指针处理：每个摇杆/摇杆与右侧按钮**绑定各自的 pointerId**，防止多指串扰（`touchPointers` 现有实现正确）；用全局 `pointermove`（或 setPointerCapture）跟踪超出底座范围的快速滑动；`pointercancel`/失焦时清空状态；摇杆头位置夹在底座半径内，使视觉反馈与实际力度一致。
- 尺寸与区域经验：底座半径 ≥ 80 px、摇杆头 ≥ 40 px；摇杆区约占屏宽 40%；忽略距视口边缘约 50 px 的掌缘误触；控件锚定在底部安全区之上；摇杆视觉透明度 30–50% 覆盖在游戏画面上；快速轻点（约 <250ms 且位移小于阈值）与拖拽区分；一定要在真机上测（模拟器无法还原拇指压力、手指大小、掌缘误触）。
- 对照现状：我们的浮动摇杆区域与 `pointerId` 绑定已经正确，`touchOpacity`/`touchScale`/`touchLayout` 已可调；待补：显式死区（待核查，建议 0.08–0.12 的缩放径向死区）、底座/摇杆头尺寸略放大到 80–88 / 34–40、safe-area 边距、摇杆提示在首次拖动后隐藏、以及“固定摇杆”可选项。

## 四、辅助瞄准与自动瞄准（瞄准手感）

- 辅助类型全景（brighterscript-game-engine Issue #916）：
  - **摇杆整形**：外死区约 0.95、转向加速/边缘斜坡、偏航与俯仰分别处理。
  - **目标选择**：按角距离/屏幕距离（随世界距离加权）打分；用射程 + 角度锥 + 视线过滤；**使用迟滞（hysteresis）防止目标在帧间来回切换**。
  - **摩擦/减速（friction/slowdown）**：准星进入略大于命中框的辅助气泡时灵敏度轻微降低，气泡角尺寸随距离缩小——被称为最不显眼、最受好评的辅助。
  - **磁吸/附着（magnetism/adhesion）**：仅在玩家有输入时叠加偏航/俯仰修正，修正量随“准星已接近目标的程度”缩放，避免变成自动瞄准。
  - **子弹磁吸/弹道偏折（bullet magnetism / shot bending）**：镜头不转，只在很小角度内把射击方向弯向目标中心（对即时命中武器非常有效，对投射物施加轻微追踪）；双摇杆/俯视角射击中把右摇杆方向在几度内吸附或弯向最佳目标。
  - **开镜吸附（snap-on-ADS）**：可选，默认关闭。
  - “好用而不粘手”的规则：随角度与距离衰减；在几帧内淡入淡出（不要硬开关）；无输入时不帮扶（弹道偏折除外）；玩家把摇杆推向远离目标的方向时减弱辅助（保证随时能主动拉开）；提供一个 **0–1 的全局强度设置**。
- 工程侧（nsgo-dev Issue #1779）：辅助瞄准在固定步长里计算、与渲染无关（保证回放/复现）；每步注册目标（世界位置 + 半径 + 优先级），用视线回调过滤；有摩擦、磁吸（每步上限）、开镜/开火吸附、双摇杆“自动选最近”等模式；**按设备给默认值**（触屏/摇杆强、鼠标关）；玩家可调 0–1 强度；调试叠层画出辅助半径；自动化测试断言“辅助瞄准能命中移动目标，而未辅助输入会打空”。引用 Xbox 无障碍指南 106（减少精度要求的辅助）。
- 平滑与技能表达（GameRes）：吸附式是在玩家自身角速度上叠加朝锚点的角速度，阻尼式是在命中框内把转速乘以缩放系数；过强或插值不佳都会“拖/粘”。成功标准：把普通玩家的**实际 TTK 拉向预期 TTK**，但**不延长高手的 TTK、不抹掉技术差异**。把击杀流程拆成四阶段：预瞄转向 → 甩枪 → 持续跟枪（开火中）→ 目标切换/脱离；长按开火会让多目标时“玩家到底想打谁”变得模糊；磁吸需要记录目标每单位时间位移换算角速度补偿，并同时限制最大角速度与最大生效时长。
- 穿越火线手游的三种模式：经典（准星被强制吸向敌人）、进阶（持续开火时吸附消失、松手恢复）、开火吸附（开火后才触发、部分抵消后坐力；被标记为实验性，因为准星区域同时有 2 个以上敌人时会混乱）。专利细节：进入判定范围 A（略小于目标碰撞体 B）才辅助，退出范围 F = L + K（**大于进入范围，形成滞回**），相对偏移锁定跟踪目标位移，不同瞄具倍率折算辅助强度，开火后坐把准星推出、关镜或超时即退出，输入角度/幅度超阈值时把控制权交还玩家。
- 俯视角/双摇杆的特殊问题（fluffy-spork Issue #624）：先选全局最近目标再检查瞄准锥，会把“故意提前量”误判为技术；纯无记忆的角度阈值无法同时保留主动提前量与硬吸附烂瞄准——需要基于时间的意图识别（目标横向速度 vs 弹速 → 有界提前量区间，作为意图分类器保留玩家自己的提前量而非自动生成提前量），或提供玩家可见的强度/模式选项；硬吸附造成的 **6–9° 转向跳变**很糟，单帧运动推断噪声很大。
- 对照我们的现状：`nearestAimTarget` 是“全局最近目标”的硬吸附（无射程上限、无角度锥/移动方向、无滞回、无平滑、无强度设置），在多敌人靠近、Boss 与小怪同屏、目标死亡/新刷出时容易“甩头”；触控玩家无法手动瞄远处/特定目标；手柄右摇杆是纯手动无任何辅助。建议见第十节。

## 五、手柄支持与无障碍输入（XAG-107 / XAG-110）

- **XAG-107（输入）**：
  - 必须提供**游戏内全部控件的重映射**（独立于平台级重映射），覆盖模拟与数字输入、每根摇杆独立的 X/Y 轴反转，以及 PC 上的 Esc 键；理想情况可把动作绑定到任意输入而不只是互换；重映射面向“动作”（如把“拾取物品”绑到 X）而非组合键；改键后提示、教程、控制器示意图必须同步更新；改键界面本身要完全可操作。
  - 灵敏度：每个模拟输入（摇杆、方向盘、扳机、滚轮、鼠标）**至少支持默认值 ±50%** 的独立调节；移动端允许调节滑动灵敏度、镜头缩放等。
  - 主输入方式允许但不可强制：任何需要模拟输入（鼠标、摇杆、扳机）的地方都要有**单次按压的数字等价**；所有 UI、菜单与玩法必须能用单次、非同时按压在模拟与数字模式下导航；键盘可端到端游玩；**不得要求双摇杆（或摇杆 + 十字键）**完成任何机制；避免快速连按/QTE、长按、同时多键，无法避免时提供低负担替代或允许跳过；长按用开关或自动行为（auto-fire、auto-sprint 等）缓解；短时间窗口对切换设备玩家是障碍，允许放慢游戏；指针单次输入在**释放时**激活并有取消/撤销；不得强制多点触控、捏合或划动/描画手势。
  - 触控：支持标准/自适应/实体控制器、鼠标与辅助技术；原生移动端支持切换控制与语音控制；支持竖屏与横屏；触控目标尺寸随 DPI 线性缩放并留间距（见第二节）；触控控件在**手指抬起时**激活；提供取消方式；简化触控控件（更少按钮、自动拾取、自动开火、单次按压射击模式）；避免长按、滑动、连续快点、多指同时、语音、陀螺仪。
- **XAG-110（触觉/震动）**：允许玩家关闭并调节触觉强度。
- **测试与实现经验（BMAD / Bevy a11y / Anno 1800）**：
  - 死区：中性过滤摇杆漂移，但仍能识别有意的小幅移动；使用**径向死区**（方形死区会扭曲斜向）；摇杆向量做幅度重缩放 + 响应曲线；扳机单侧校准；把死区/灵敏度与硬件归一化分开暴露给玩家；提供诊断界面显示原始值与滤波值。
  - 触发器的**外死区约 0.95**、内死区按设备默认；Anno 1800 为每根摇杆提供内/外死区、长按/切换二选一（双击代替长按）、扳机激活阈值、震动强度滑块（增强/降低/关闭）；指出长按会疲劳、部分玩家难以使用模拟扳机或按下摇杆。
  - 热插拔：连接手柄后提示图标立即切换，同时键盘仍可使用（混合输入）；不要按厂商/产品 ID 区分自适应控制器，按观察到的输入能力绑定。
  - 改键体验：当前输入可导航；恢复默认；冲突说明（交换/解绑/保留）；同一动作多绑定；保留键说明；监听时过滤摇杆漂移；设备切换时更新提示；重启后保持。
  - 手柄振动：强度随事件严重程度缩放；不要假设 Xbox 还是 PlayStation 布局；不要硬编码映射；真实手柄测试，包括磨损/漂移手柄。
  - 触感节奏（Android 官方）：少即是多；**重要度 × 频率**决定强度——高频事件（滚动、拖拽）要极轻，低频重要事件（提交、通关）才可更强；一次好的按键反馈约 10–20 ms；避免老式 `vibrate(long)` 长震；两个可区分脉冲间隔 120–180 ms；iOS 低电量/无线充电/过热会限制 Taptic；Web `navigator.vibrate` 在 iOS Safari 与 Firefox Android 不可用，只能做渐进增强。
- 对照现状：已有六个动作的手柄改键 + 冲突检测 + 热插拔检测 + 死区偏好 + 震动开关，基础不错；待补：触觉强度滑块、灵敏度（±50%）、内/外死区细分、X/Y 反转（俯视角可暂不需要）、改键提示随设备切换更新（核实）、长按攻击的“切换/自动”替代（可选）、诊断页（可选）、手柄瞄准辅助与强度设置。

## 六、点击建造（塔防模板的触控/手柄放置交互）

- 单一事实来源：**预览与提交必须调用同一个验证函数**（如 `canPlaceTower(spot, kind)`），预览显示的射程/射速/花费与确认后到手的一致，避免“预览说能放、点确认却失败”。
- 触控流程建议（综合 chogan、juninmd、Iron County、uploadforsoftware、华为 Cocos、Tile Wars 的经验）：
  1. 轻点空地/建塔点 → 选中该点（高亮底座 + 显示可建塔种列表/横向滚动卡片，卡片显示价格，金币不足时价格变红）。
  2. 轻点塔种卡片 → 进入**幽灵预览**：半透明塔体 + 射程圈 + 占地区域；合法用塔种颜色/绿色，非法用灰色填充 + 红色虚线轮廓；**非法必须写明原因**（已占用 / 超出可建范围 / 金币不足 / 阻挡出怪路径），不同原因给出不同下一步。
  3. 点「确认建造」按钮（或再次轻点同一底座）→ 提交前重新校验位置并扣费；点「取消」/点空处/拖动超过约 12 px → 取消并恢复原状态。
  4. **不要在 `pointerup`/`pointerleave` 上直接确认**：触控只更新幽灵位置，确认必须由显式按钮或第二次轻点触发；按 `pointerType` 分支——鼠标可单击确认，触控/笔走确认按钮；记录 `hasPointer` 防止未初始化坐标 (0,0) 被提交；`pointercancel` / 切后台时清理状态；注意 `holdFired` 点击抑制导致的“首次点击失效”问题。
  5. 长按约 320ms 预览（不购买）、抬手不建造、短按仍按既定逻辑——该阈值需真机实测调整；也可选择“一次轻点选中 + 二次轻点确认”模式。
- 已有塔的交互：点击已建塔 → 显示射程圈 + 升级/出售/索敌优先级面板；升级预览显示下一级数值与花费；出售显示返还额（第 04 轮：返还 70%）；按钮最低尺寸同第二节；面板不遮住出怪口与路径。
- 键鼠/手柄对等：建塔点可用方向键/十字键/摇杆逐点聚焦（焦点环明显大于元素本身），确认/取消可映射；数字键 1–4 选择塔种、U 升级、S 出售（不与该模板现有按键冲突）。
- 其他手机细节：建塔点触控热区大于可见底座（至少 48px/15mm）；塔种卡片横向滚动而非压缩；新手第 1 关给引导高亮；放置时暂停/减速可选；放置状态与波次并存时注意不要误触攻击按钮。

## 七、常见设计陷阱

1. **固定摇杆覆盖全屏/左半屏**：手型小的玩家够不到或与按钮冲突；用限区域浮动 + 可选手动固定。
2. **摇杆无死区或线性死区**：轻微漂移导致角色抖动、越过阈值时输入跳变；用缩放径向死区。
3. **多指串扰**：不按 `pointerId` 绑定角色，移动与技能互相抢指针；现有实现正确，新按钮需沿用。
4. **触控目标过小**：低于 44pt/15mm、间距不足 8px、未避开安全区；真机测试。
5. **触控按钮过多**：XAG-107 建议简化并避免多指同时/长按/滑动；能用自动拾取、自动开火、单次按压模式替代的就别让玩家按。
6. **只在按下时触发**：抬起激活 + 取消机制更符合规范、避免误触；但攻击类需要即时响应的核心动作可保留按下触发。
7. **自动瞄准“全球最近硬吸附”**：多敌人时目标来回跳、对远处/特定目标无控制、硬转向跳变（6–9°）体感差、没有强度设置；应加滞回、平滑、范围/角度权重与强度 0–1。
8. **辅助瞄准无帮助时也生效**：只在玩家有输入时磁吸（弹道偏折除外），并随接近程度缩放；不能变成自动过关。
9. **辅助瞄准破坏确定性**：必须在固定步长/模拟内计算，不能依赖渲染帧；否则回放与测试不可复现。
10. **手柄布局写死**：Xbox/PS 布局不同、不要硬编码；改键后提示不更新会误导。
11. **缺少震动强度/灵敏度/死区可调**：XAG-110 要求可关可调；Anno 1800 案例说明内/外死区与长按替代的价值。
12. **长按/连按作为唯一操作**：需要“切换/自动”替代；攻击长按在移动端可行但应可切换。
13. **点击建造在抬手时误确认**：拖到按钮区松手就被扣费；必须显式确认并用同一验证函数。
14. **非法放置只有红色轮廓不说明原因**：玩家不知道是钱不够还是被挡路。
15. **Web 震动 API 当主反馈**：iOS Safari / Firefox Android 不支持；只做渐进增强，主反馈仍是画面与声音。

## 八、对《余烬裂隙》的落地建议

### A. 触控界面与摇杆（`game.ts` 触控层 + `prefs.ts`）

- 摇杆：底座半径 74 → **82–88**、摇杆头 28 → **34–40**（通过 `W`/`H` 缩放或直接在 1280×720 画布上取 86 / 38）；保持“左下/右下区域动态原点 + `pointerId` 绑定”；新增缩放径向死区：`deadzone = 0.1`（可配置 `touchDeadzone` 0.05–0.25，默认 0.1），输出 `scaled = raw < dz ? 0 : (raw − dz)/(1 − dz)`；摇杆提示在首次拖动后淡出。
- 按钮：攻击保持 r=54；“裂空/焚天/闪避”从 r=32–34 提升到 **r=40–44**（或按 `touchScale` 默认系数同步放大），按钮间距（圆心距）≥ 96px，热区可再外扩 6–10px；按钮透明度随 `touchOpacity`；冷却读秒保留；新增“触控按钮布局：左手/右手”已有，可再加“按钮大小”预设（小/中/大 → touchScale 0.85/1/1.2）。
- 安全区：读取 CSS `env(safe-area-inset-*)` 或按设备像素比估算底部/侧边安全边距，应用到 `touchHome.y`、按钮 `baseY` 与世界可视区域（至少让触控控件避开底部 20–34px）；在横屏 iPhone 上检查刘海侧不遮挡。
- 新增偏好（`ControlPrefs`，缺省兼容旧存档）：
  - `touchDeadzone: number`（0.05–0.25，默认 0.1）。
  - `touchJoystickMode: 'floating' | 'fixed'`（默认 floating；fixed 时回到 `touchHome` 固定显示）。
  - `touchHaptic: boolean`（默认 false/true 均可，见 D，仅渐进增强）。
- 设置页（`boot.ts`）：在操作设置中新增“触控摇杆死区”“摇杆模式”“自动瞄准强度（0–100%）”“手柄灵敏度”“手柄震动强度”“长按攻击切换为连点/自动（可选）”。

### B. 自动瞄准/辅助瞄准升级（`nearestAimTarget` → 新目标选择）

- 新增规则/偏好：`aimAssist`（0–1，默认 0.6；鼠标玩家与 `aimAssist=0` 时不生效；触控默认 0.6–0.8，手柄默认 0.5）。
- 目标选择（触控）：替换 `nearestAimTarget` 为 `pickAimTarget(px, py, dirX, dirY, maxRange)`：
  - 过滤：存活、距离 ≤ `AIM_RANGE`（默认 560，约 0.45 屏高；Boss 可放宽到 720）。
  - 评分：`score = distance × (1 + angleWeight × (1 − max(0, cosΔ)))`，其中 `angleWeight` 随 `aimAssist` 从 0 到 0.6；`Δ` 为当前朝向/移动方向与目标方向的夹角——移动方向附近的敌人略优先（避免身后敌人把角色拉走）。
  - **迟滞**：保持 `currentAimTargetId`，只有新目标评分低于当前 15% 以上、或当前目标死亡/超范围/超过 0.35 秒切换冷却才切换；同分时保留当前（防止两敌等距时抖动）。
  - Boss 优先：Boss 评分 × 0.85（不改变“最近优先”为主的原则）。
  - **平滑**：`p.aim` 以最大角速度（约 12 rad/s，低 `aimAssist` 时 20 rad/s，`aimAssist=1` 时 8 rad/s）向目标角度插值，避免 6–9° 以上硬跳；无目标时朝移动方向。
- 手柄右摇杆辅助：当 `aimActive` 且 `aimAssist > 0` 且摇杆幅度 > 0.3 时做**摩擦式**辅助——在摇杆瞄准方向上 ±10° 锥内最近目标，转向速度乘以 `lerp(1, 0.72, aimAssist)`；玩家把摇杆推向远离目标方向（角度差 > 60°）时取消该目标的辅助；不自动开火；无目标时不助力。
- 弹道偏折（可选，门槛低、收益明显）：`E` 焚天斩与塔防炮弹等投射物在发射瞬间若处于锥内，把方向向目标偏折最多 `4° × aimAssist`，不改变伤害与射程；纯即时判定技能（Q 环形）不受影响。
- 所有辅助在 `simulate` 的固定步长中计算（使用同一 `dt` 与 `rng`），便于确定性测试与回放；不依赖渲染帧。
- 调试 API：`window.__EMBER_RIFT__` 增加 `getAimTarget()` 与 `setAimAssist(v)` 供测试与手测。

### C. 手柄

- 偏好新增：`gamepadSensitivity`（0.5–1.5，默认 1，作用于右摇杆瞄准最大角速度与移动灵敏度）、`gamepadVibrateStrength`（0–1，默认 1，映射到 `pulseGamepad` 的 `weakMagnitude`/`strongMagnitude` 乘以系数；0 即关闭，`gamepadVibrate=false` 仍为总开关）、`gamepadInnerDeadzone`（0–0.2，默认 0.08；`gamepadDeadzone` 保留为外/主死区，默认 0.24）、`gamepadAimAssist` 可复用 `aimAssist`。
- 改键：现有 `gamepadBindings` 六动作 + 冲突检测 + 捕获 UI 保留；补充“改键后提示图标/文本同步”（若尚未覆盖，设置页与 HUD 的按键提示通过 `gamepadBindingText` 渲染）；支持一个动作多绑定（若结构允许，第 22 轮再定）；保留“恢复默认”按钮。
- 震动：`pulseGamepad` 的强度按事件分级（轻击 0.3、暴击/技能 0.5、受击 0.7、Boss 击杀 1.0），乘以 `gamepadVibrateStrength`；同一次震动加 80–120ms 冷却，避免连续长震（Android 触感原则：短脉冲 10–20ms，弱而频繁的反馈更轻）。
- 长按替代：触控“按住攻击”保留；可在设置里加“自动攻击”开关（默认关），XAG-107 建议为长按/连按提供低负担替代；手柄攻击可设为“按住/切换”二选一（可第 20 轮后评估工作量）。
- 触屏震动（可选）：`navigator.vibrate?.(10–15)` 仅在触控轻点确认/建造成功/受击时触发，20–30ms 冷却；`if ('vibrate' in navigator)` 渐进增强，iOS 不生效时不报错；由 `touchHaptic` 开关控制，默认开或关均可（建议默认关，避免“频繁震动惹人烦”——Android 原则）。

### D. 点击建造（塔防模板；与第 04/17 轮配套）

- 交互流程采用“两步确认”：
  1. 轻点建塔点（热区 ≥ 56px 或按 `touchScale` 扩大）→ 选中：底座高亮 + 射程预览 + 塔种卡片（基础箭塔 / 速射塔 / 重炮塔 / 冰霜塔，价格 + 金币不足红字）；同时暂停自动开波 4 秒（不暂停战斗，可选）。
  2. 轻点塔种卡片 → 幽灵预览：半透明塔 + 射程圈 + 占用圆；调用 `canPlaceTower(spot, kind)` 返回 `{ ok, reason }`；合法 = 塔种颜色描边，非法 = 灰色填充 + 红色虚线 + 原因文本（“已被占用”“超出建造范围”“金币不足”“会挡住出怪路径”）。
  3. 底部出现「确认建造（R 金币）/ 取消」按钮；确认时再次校验并扣费；取消/点空白/拖动 > 12px 取消。
- 鼠标/键盘/手柄：鼠标单击 = 选中/确认；键盘 1–4 选塔种、Enter/空格确认、Esc 取消；手柄十字键/摇杆在塔种卡片间移动、A 确认、B 取消；与第 04 轮的塔升级/出售/索敌面板共用一套焦点系统。
- 已建塔：点击 → 射程圈 + 「升级（显示下一级数值）/ 出售（返还 70%）/ 索敌优先级（最前/最强/最近/最多血）」面板；升级/出售同样确认步骤（出售可一次确认 + 2 秒撤销按钮）。
- 防误触：确认只在按钮或第二次轻点触发，不在 `pointerup`/`pointerleave` 上确认；`pointercancel`、切后台、暂停时清空幽灵状态；`hasPointer` 守卫防止 (0,0) 提交；确认与预览共用验证函数。
- 规则字段（并入第 22 轮）：`placeConfirmRequired`（默认 true）、`placeCancelDragPx`（默认 12）、`towerCardTouchScroll` 无需规则字段；仅交互层。

### E. 自动化测试关注点

- 触控设备识别：现有 `prefersTouchControls` 用例继续通过（桌面端 Electron 恒 false、移动 UA true、iPad 桌面 UA + 触点数、coarse+noHover、coarse 无 fine）；`showTouchControls: 'always'|'never'|'auto'` 行为不变。
- 死区：`applyJoystickDeadzone(rawX, rawY, dz)` 输出在阈值内为 0、阈值外按 `(raw − dz)/(1 − dz)` 缩放且方向不变；dz=0.1 时 raw=0.5 输出 0.444。
- 自动瞄准：在固定种子下两个等距敌人之间不抖动（迟滞保留当前目标直至新目标优越 15%）；目标死亡后 0.35 秒内不切到次优目标（或按设计切到冷却后的最佳）；`aimAssist = 0` 时触控退回纯移动方向瞄准；`aimAssist = 1` 时转角速度受限且不出现单帧 > 25° 跳变；`pickAimTarget` 在 560px 外返回 null。
- 手柄：`gamepadSensitivity` 夹在 0.5–1.5；`gamepadVibrateStrength` 夹在 0–1 且 0 时不触发 `pulseGamepad`；旧偏好缺省后取默认值；改键冲突检测（现有）保持通过。
- 点击建造：`canPlaceTower` 返回的 4 种非法原因与提示文本一致；预览与确认结果一致；金币不足时确认按钮禁用且点击不扣费；拖动超过 12px 取消不扣费；`pointerup`/`pointerleave` 不触发确认；`pointercancel` 清理状态；确认仅扣费一次（防重复）；出售返还 70%。
- 安全区/布局：在 1280×720、960×540 两种画布下按钮与摇杆位置都在画布内且不重叠（若实现纯数值布局可测）；镜像布局下所有按钮 x 坐标左右对称。
- 全部现有 45 项测试、`npx tsc --noEmit`、`npm run build` 通过。
