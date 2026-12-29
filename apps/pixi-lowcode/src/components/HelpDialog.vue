<script setup lang="ts">
/**
 * 应用内帮助中心：按主题展示快速开始、模板与布局、编辑技巧、交互与动画、导出与播放、常见问题。
 * 首页导航与编辑器顶栏均可打开，支持 Esc 与点击遮罩关闭。
 */
import { onBeforeUnmount, onMounted, ref } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import { vModalFocus } from '@/lib/modalFocus';

const emit = defineEmits<{ (e: 'close'): void }>();

interface HelpCard {
  title: string;
  icon: string;
  lines: string[];
}

interface HelpFaq {
  q: string;
  a: string;
}

interface HelpTopic {
  id: string;
  label: string;
  icon: string;
  title: string;
  intro: string;
  cards?: HelpCard[];
  steps?: string[];
  faqs?: HelpFaq[];
  tip?: string;
}

/** 六个帮助主题的完整内容，均为当前版本已实现的功能说明 */
const topics: HelpTopic[] = [
  {
    id: 'start',
    label: '快速开始',
    icon: 'rocket',
    title: '三步完成一份可离线播放的互动演示',
    intro: '帧演工坊面向教学课件、功能演示与内容汇报。所有编辑都在本机完成，导出的 HTML 文件双击即可离线播放。',
    steps: [
      '在首页选择一套内置模板（支持分类、学段筛选与关键词搜索），或点击「新建空白项目」从零开始。',
      '进入编辑器后修改文字、替换图表与表格数据，按需增删页面、添加互动组件与动画。',
      '点击顶栏「预览」检查投影与交互效果，再点击「导出」生成单个离线 HTML 文件。',
    ],
    cards: [
      { title: '模板库', icon: 'blocks', lines: ['共 33 套完整模板，覆盖小学到高中教学、产品演示、流程培训、商业汇报、代码教学、电商教学与医疗、财务、法律、制造、旅游等行业。', '卡片上的「预览详情」可查看逐页缩略图、互动点与组件统计。'] },
      { title: '自动保存', icon: 'save', lines: ['编辑过程自动保存（Ctrl+S 可立即保存）；桌面端写入本地数据目录，开发模式写入项目内 .pixi-data，浏览器访问时写入本机浏览器存储。', '顶栏显示保存状态与最近保存时间，不需要手动建文件。'] },
      { title: '本地优先', icon: 'shield', lines: ['桌面端与开发模式下，项目、素材、我的组件与历史版本以 JSON 文件保存在本机数据目录；纯浏览器访问时保存在 IndexedDB / localStorage。', '清理浏览器数据或更换设备前，请先在首页或历史版本中导出项目 JSON 备份。'] },
    ],
    tip: '推荐流程：选模板 → 用「模板快速改造」批量改文案 → 调整页面与互动 → 预览 → 导出。',
  },
  {
    id: 'templates',
    label: '模板与布局',
    icon: 'components',
    title: '33 套模板、16 种页面布局与 21 类节点',
    intro: '模板是可编辑的起点，页面布局帮助快速起稿，节点组件负责承载内容与互动。',
    cards: [
      { title: '内置模板', icon: 'book', lines: ['教学课件 11 套、功能演示 5 套、内容汇报 4 套，每套 10～12 页并配有逐页演讲者备注。', '模板内嵌原创 SVG 图示与提示音，导出离线文件时无需外部素材。'] },
      { title: '16 种页面布局', icon: 'layers', lines: ['基础：封面、议程目录、双栏对比、金句引用、章节过渡、结束页。', '教学：随堂测验、课堂小结、活动任务、互动讨论。', '汇报：三步时间线、数据看板、图文案例、讲师介绍、数据来源。', '互动：现场投票。'] },
      { title: '21 类节点组件', icon: 'shapes', lines: ['文本、形状、图片、图标、按钮、分组、数据图表、数据表格、进度条。', '热点、翻转卡片、标签页、选择题、填空题、拖拽排序、连线配对。', '步骤条、滑块、代码块、计时器、粒子特效。'] },
      { title: '页面版式入口', icon: 'pages', lines: ['左侧「页面」面板 → 新建页面 / 插入版式，可选择内置版式或保存当前页为模板。', '插入版式会追加到当前页面并自动选中新增节点，方便整体移动。'] },
      { title: '我的组件', icon: 'copy', lines: ['左侧工具栏「组件」飞层内置 5 个示例组件：数据指标卡、图文信息卡、章节标题条、四步流程条、金句引用卡。', '在画布选中一个或多个顶层元素可保存为自定义组件，插入时自动复制并重映射动画与交互。'] },
      { title: '素材管理', icon: 'image', lines: ['左侧「图片」飞层可上传图片与音频，自动记录宽高与体积。', '模板内嵌的 SVG 与 WAV 提示音会随项目保存与导出。'] },
    ],
    tip: '不确定选哪种模板？在首页按学段筛选，或点击模板卡片的「预览详情」查看每页缩略图后再使用。',
  },
  {
    id: 'edit',
    label: '编辑技巧',
    icon: 'edit',
    title: '高效编辑：排版、图层、查找替换与快速改造',
    intro: '掌握这些操作，可以在很短时间内把模板改造成自己的内容。',
    cards: [
      { title: '文字编辑', icon: 'text', lines: ['双击画布上的文字直接编辑，右上角属性面板可调整字号、字重、行高、对齐与颜色。', '按 Enter 编辑选中文字，Esc 结束编辑；支持选中加粗、斜体等快捷按钮。'] },
      { title: '排版与对齐', icon: 'alignLeft', lines: ['拖拽移动节点，按住 Shift 可多选；画布空白处拖动可框选。', '属性面板提供对齐、分布、图层上移/下移与编组（Ctrl+G）。', '吸附参考线帮助对齐，按住 Alt 临时忽略吸附。'] },
      { title: '页面管理', icon: 'pages', lines: ['左侧「页面」面板支持新增、复制、删除与调整顺序。', '每页可设置背景、转场效果、停留秒数（自动翻页）与演讲者备注。'] },
      { title: '查找与替换', icon: 'search', lines: ['按 Ctrl+F 打开查找替换，可跨页面搜索并批量替换文本。', '支持逐条定位到节点，适合快速修改模板中的占位文字。'] },
      { title: '模板快速改造', icon: 'sparkles', lines: ['顶栏 ✨ 按钮打开「模板快速改造」，集中替换封面、标题与正文文案。', '表格数据可通过「数据导入」粘贴表格文本或选择文件批量替换。'] },
      { title: '历史版本与备份', icon: 'clock', lines: ['顶栏时钟按钮查看本地历史版本，可一键恢复或手动保存版本。', '支持导出项目 JSON 备份与重新导入，方便换设备或归档。'] },
    ],
    tip: '快捷键与操作速查可点击顶栏键盘图标，或按 ? 打开。',
  },
  {
    id: 'interact',
    label: '交互与动画',
    icon: 'zap',
    title: '时间线动画、事件动作、变量与互动题型',
    intro: '互动演示的核心是「动画 + 交互 + 变量」：动画负责呈现节奏，交互响应观众操作，变量串联条件反馈。',
    cards: [
      { title: '时间线动画', icon: 'chartBar', lines: ['点击顶栏图表图标或底栏时间线，添加预设动画片段。', '可调整延迟、时长、缓动、循环（repeat = -1）、往复与触发方式。', '触发方式包含入场 enter、点击 click、悬停 hover 与手动 manual；支持多关键帧自定义片段。'] },
      { title: '交互事件', icon: 'cursor', lines: ['节点事件：click、doubleClick、hoverEnter、hoverLeave、pressDown、pressUp。', '页面事件：pageEnter、keyDown（可绑定按键）、backgroundClick。', '交互可带条件，只有变量满足条件时才执行动作。'] },
      { title: '15 种交互动作', icon: 'settings', lines: ['跳转页面、播放/停止动画、显示/隐藏/切换显隐、设置变量、播放/停止音频。', '打开链接、全屏切换、重新开始、重置页面、等待、条件分支。', '同一个交互可以串联多个动作，配合「等待」实现分步揭示。'] },
      { title: '变量与动态文本', icon: 'database', lines: ['项目设置中管理变量名与初始值；文本中写 {{变量名}} 可实时显示变量值。', '滑块、选择题、填空题、拖拽排序、连线配对、步骤条等组件可绑定变量，驱动动态反馈与条件分支。'] },
      { title: '互动题型', icon: 'check', lines: ['选择题支持单选/多选、提交判分与解析；填空题支持多空多答案。', '拖拽排序与连线配对支持顺序/配对校验；滑块与步骤条适合参数探究。', '计时器、翻转卡片、热点与标签页用于课堂活动与知识揭示。'] },
      { title: '音效与反馈', icon: 'music', lines: ['通过「播放音频」动作触发内嵌 WAV 提示音或上传的音频素材。', '用「停止音频」结束循环音效，或在离开页面前重置。'] },
    ],
    tip: '动作里的显示/隐藏/切换仅能操作同一页面内的节点；跨页面跳转请使用「跳转页面」。',
  },
  {
    id: 'export',
    label: '导出与播放',
    icon: 'download',
    title: '导出单文件离线 HTML 与放映快捷键',
    intro: '导出产物是一个自包含的 HTML 文件，可拷贝到 U 盘、上传静态空间或以 iframe 方式嵌入网页。',
    cards: [
      { title: '导出选项', icon: 'download', lines: ['设置浏览器标签页标题、显示控制条、启用键盘操作、显示进度条。', '可选择循环翻页、包含备注（导出后可查看演讲者备注与演讲者视图）。', '导出预览会实时估算文件体积，并给出 iframe 嵌入代码。'] },
      { title: '离线分发', icon: 'globe', lines: ['图片、音频、模板素材与脚本均内嵌在单个 HTML 中，无需服务器与网络。', '尽量避免引用外部链接资源，防止离线环境无法加载。'] },
      { title: '放映快捷键', icon: 'keyboard', lines: ['→ / ↓ / 空格 / PageDown 下一页；← / ↑ / PageUp 上一页；Home / End 首尾页。', 'F 全屏；N 显示/隐藏备注；P 演讲者视图；A 标注工具；L 激光笔；B / W 黑屏 / 白屏。', 'Esc 关闭标注、目录或备注；触屏设备支持左右滑动翻页。'] },
      { title: '文件体积控制', icon: 'upload', lines: ['内嵌图片与音频会直接增加 HTML 体积，建议上传前压缩大图。', '模板内嵌的提示音体积较小；导出弹窗会显示当前预估体积。'] },
    ],
    tip: '导出前请先在「预览」中逐页检查：交互顺序、跳转目标、音效时机与投影对比度。',
  },
  {
    id: 'faq',
    label: '常见问题',
    icon: 'help',
    title: '常见问题与排查',
    intro: '遇到问题时，可按下面的顺序逐项排查。',
    faqs: [
      { q: '项目和数据保存在哪里？会上传到云端吗？', a: '桌面端与开发模式下，项目、素材、我的组件与历史版本以 JSON 文件保存在本机数据目录（首页「数据存储」可查看路径与占用空间），不会上传云端；纯浏览器访问时保存在本机浏览器的本地存储（IndexedDB / localStorage）。更换设备或清理前，请在首页导出项目 JSON 备份或历史版本。' },
      { q: '如何更换数据保存位置？', a: '桌面端点击首页导航的「数据存储」→「更换数据目录」，选择新目录后会自动把现有项目、历史版本与模板迁移过去并重新加载页面；纯浏览器访问不支持更换目录，可使用导出项目 JSON 与导入项目进行迁移。' },
      { q: '导出 HTML 后图片、音频或字体不显示怎么办？', a: '项目内嵌素材会随 HTML 一起导出；外部链接图片、外链音频与系统专有字体在离线环境可能无法加载。建议使用内嵌素材、内置图标与通用字体，并在目标浏览器中实际测试。' },
      { q: '为什么有些交互在预览里没有反应？', a: '请检查三点：一是动作引用的节点是否与触发节点在同一页面；二是条件或分支引用的变量是否已在项目设置中定义；三是被显示/隐藏的节点初始状态是否正确。' },
      { q: '如何批量把模板改造成自己的内容？', a: '先用顶栏「模板快速改造」集中替换标题与正文文案，再用 Ctrl+F 查找替换零散文字；图表与表格可在数据导入弹窗中粘贴新数据一键替换。' },
      { q: '怎样重置页面上的互动状态？', a: '可在交互动作中加入「重置页面」；若需要回到初始变量，可添加「设置变量」动作把变量设回初始值。重新打开预览也会清空本次运行状态。' },
      { q: '模板里的示例数据可以直接用于正式汇报吗？', a: '内置模板中的案例、人物、企业与数据均为教学或演示示例，正式使用前请替换为真实内容，并确认图片、字体与音频素材的版权与授权。' },
    ],
  },
];

const activeId = ref('start');
const activeTopic = ref<HelpTopic>(topics[0]);

/** 切换帮助主题并回到内容顶部 */
const contentEl = ref<HTMLDivElement | null>(null);
function selectTopic(topic: HelpTopic): void {
  activeId.value = topic.id;
  activeTopic.value = topic;
  if (contentEl.value) contentEl.value.scrollTop = 0;
}

/** Esc 关闭帮助弹窗，捕获阶段监听避免触发编辑器快捷键 */
function onKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.stopPropagation();
    emit('close');
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown, true);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown, true);
});
</script>

<template>
  <div v-modal-focus class="modal-mask" @click.self="emit('close')">
    <div class="modal-card help-modal" role="dialog" aria-modal="true" aria-label="使用帮助">
      <div class="modal-head help-head">
        <div>
          <div class="modal-title">使用帮助</div>
          <div class="modal-sub">快速上手、功能索引与常见问题，随时可以回来查看</div>
        </div>
        <button type="button" class="btn btn-ghost btn-icon" aria-label="关闭" @click="emit('close')">
          <UiIcon name="close" :size="18" />
        </button>
      </div>
      <div class="help-layout">
        <!-- 左侧主题导航 -->
        <nav class="help-nav" aria-label="帮助主题">
          <button
            v-for="topic in topics"
            :key="topic.id"
            type="button"
            class="help-nav-item"
            :class="{ 'is-active': activeId === topic.id }"
            :aria-current="activeId === topic.id ? 'page' : undefined"
            @click="selectTopic(topic)"
          >
            <UiIcon :name="topic.icon" :size="16" />
            <span>{{ topic.label }}</span>
          </button>
          <div class="help-nav-note">
            <strong>需要更详细的操作？</strong>
            <span>编辑器顶栏的键盘图标可查看全部快捷键与放映按键。</span>
          </div>
        </nav>

        <!-- 右侧主题内容 -->
        <div ref="contentEl" class="help-content">
          <template v-if="activeTopic">
            <div class="help-intro">
              <span class="help-intro-icon"><UiIcon :name="activeTopic.icon" :size="22" /></span>
              <div>
                <h3 class="help-topic-title">{{ activeTopic.title }}</h3>
                <p class="help-topic-desc">{{ activeTopic.intro }}</p>
              </div>
            </div>

            <!-- 快速开始的分步流程 -->
            <ol v-if="activeTopic.steps" class="help-steps">
              <li v-for="(step, index) in activeTopic.steps" :key="index" class="help-step">
                <span class="help-step-no">{{ index + 1 }}</span>
                <span class="help-step-text">{{ step }}</span>
              </li>
            </ol>

            <!-- 功能卡片 -->
            <div v-if="activeTopic.cards" class="help-cards">
              <section v-for="card in activeTopic.cards" :key="card.title" class="help-card">
                <div class="help-card-head">
                  <span class="help-card-icon"><UiIcon :name="card.icon" :size="16" /></span>
                  <h4>{{ card.title }}</h4>
                </div>
                <ul class="help-card-lines">
                  <li v-for="line in card.lines" :key="line">{{ line }}</li>
                </ul>
              </section>
            </div>

            <!-- 常见问题列表 -->
            <div v-if="activeTopic.faqs" class="help-faqs">
              <section v-for="(faq, index) in activeTopic.faqs" :key="faq.q" class="help-faq">
                <h4 class="help-faq-q"><span>Q{{ index + 1 }}</span>{{ faq.q }}</h4>
                <p class="help-faq-a">{{ faq.a }}</p>
              </section>
            </div>

            <div v-if="activeTopic.tip" class="help-tip">
              <UiIcon name="lightbulb" :size="16" />
              <span>{{ activeTopic.tip }}</span>
            </div>
          </template>
        </div>
      </div>
      <div class="modal-foot">
        <button type="button" class="btn btn-primary" @click="emit('close')">知道了</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.help-modal {
  max-width: 1040px;
  width: 100%;
  height: min(760px, calc(100vh - 48px));
}
.help-head {
  padding: 16px 22px;
}
.help-layout {
  display: flex;
  flex: 1;
  min-height: 0;
}
.help-nav {
  width: 208px;
  flex: none;
  padding: 16px 12px;
  border-right: 1px solid var(--line-soft);
  background: var(--paper);
  overflow-y: auto;
}
.help-nav-item {
  display: flex;
  align-items: center;
  width: 100%;
  height: 40px;
  padding: 0 12px;
  margin-bottom: 6px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  color: var(--text-2);
  font-size: 13px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
}
.help-nav-item:hover {
  background: #fff;
  border-color: var(--line);
  color: var(--text);
}
.help-nav-item.is-active {
  background: var(--pine);
  border-color: var(--pine);
  color: #f2f7f5;
  font-weight: 600;
}
.help-nav-item .ui-icon {
  margin-right: 9px;
  flex: none;
}
.help-nav-note {
  margin-top: 16px;
  padding: 12px;
  border-radius: 10px;
  background: #fff;
  border: 1px solid var(--line-soft);
  display: flex;
  flex-direction: column;
}
.help-nav-note strong {
  font-size: 12px;
  color: var(--text);
}
.help-nav-note span {
  margin-top: 4px;
  font-size: 11.5px;
  line-height: 1.65;
  color: var(--muted);
}
.help-content {
  flex: 1;
  min-width: 0;
  padding: 20px 24px 24px;
  overflow-y: auto;
  background: var(--panel);
}
.help-intro {
  display: flex;
  align-items: flex-start;
  padding: 16px 18px;
  border-radius: 14px;
  background: linear-gradient(135deg, #eef5f2 0%, #f8f4e9 100%);
  border: 1px solid #e3ece7;
}
.help-intro-icon {
  flex: none;
  width: 42px;
  height: 42px;
  margin-right: 14px;
  border-radius: 12px;
  background: var(--pine);
  color: #f4b740;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.help-topic-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--text);
  line-height: 1.4;
}
.help-topic-desc {
  margin-top: 4px;
  font-size: 12.5px;
  line-height: 1.75;
  color: var(--muted);
}
.help-steps {
  list-style: none;
  margin: 18px 0 0;
  padding: 0;
  counter-reset: help-step;
}
.help-step {
  display: flex;
  align-items: flex-start;
  padding: 12px 14px;
  margin-bottom: 10px;
  border: 1px solid var(--line-soft);
  border-radius: 12px;
  background: #fff;
}
.help-step-no {
  flex: none;
  width: 26px;
  height: 26px;
  margin-right: 12px;
  border-radius: 50%;
  background: var(--pine);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.help-step-text {
  font-size: 13px;
  line-height: 1.8;
  color: var(--text-2);
}
.help-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  margin: 14px -6px 0;
}
.help-card {
  margin: 6px;
  padding: 14px 16px;
  border: 1px solid var(--line-soft);
  border-radius: 12px;
  background: #fff;
}
.help-card-head {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}
.help-card-icon {
  flex: none;
  width: 28px;
  height: 28px;
  margin-right: 8px;
  border-radius: 8px;
  background: rgba(29, 92, 84, 0.1);
  color: var(--pine);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.help-card-head h4 {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text);
}
.help-card-lines {
  list-style: none;
  margin: 0;
  padding: 0;
}
.help-card-lines li {
  position: relative;
  padding-left: 13px;
  margin-bottom: 5px;
  font-size: 12.5px;
  line-height: 1.75;
  color: var(--text-2);
}
.help-card-lines li:last-child {
  margin-bottom: 0;
}
.help-card-lines li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 9px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--gold);
}
.help-faqs {
  margin-top: 16px;
}
.help-faq {
  padding: 14px 16px;
  margin-bottom: 10px;
  border: 1px solid var(--line-soft);
  border-radius: 12px;
  background: #fff;
}
.help-faq-q {
  display: flex;
  align-items: flex-start;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text);
  line-height: 1.6;
}
.help-faq-q span {
  flex: none;
  margin-right: 8px;
  padding: 1px 7px;
  border-radius: 6px;
  background: rgba(29, 92, 84, 0.1);
  color: var(--pine);
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
}
.help-faq-a {
  margin-top: 8px;
  padding-left: 38px;
  font-size: 12.5px;
  line-height: 1.85;
  color: var(--text-2);
}
.help-tip {
  display: flex;
  align-items: flex-start;
  margin-top: 14px;
  padding: 11px 14px;
  border-radius: 10px;
  background: #fdf6e7;
  border: 1px solid #f0e0bb;
  color: #6f5215;
  font-size: 12.5px;
  line-height: 1.7;
}
.help-tip .ui-icon {
  flex: none;
  margin-right: 8px;
  margin-top: 1px;
}
@media (max-width: 760px) {
  .help-layout {
    flex-direction: column;
  }
  .help-nav {
    width: auto;
    display: flex;
    flex-wrap: wrap;
    padding: 10px 12px;
    border-right: none;
    border-bottom: 1px solid var(--line-soft);
    overflow: visible;
  }
  .help-nav-item {
    width: auto;
    margin-right: 6px;
  }
  .help-nav-note {
    display: none;
  }
  .help-cards {
    grid-template-columns: 1fr;
  }
}
</style>
