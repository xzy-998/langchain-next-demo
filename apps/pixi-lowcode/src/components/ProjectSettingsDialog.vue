<script setup lang="ts">
/**
 * 项目设置弹窗：项目名称与简介、画布尺寸（预设/自定义）、默认页面过渡、游戏化设置、徽章与学习路径、
 * 节奏与反馈、引导角色、项目变量管理，以及游戏化配置的校验提示。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import { vModalFocus } from '@/lib/modalFocus';
import { vFieldLabels } from '@/lib/fieldLabels';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import { EASING_OPTIONS } from '@/shared/animation';
import { CANVAS_PRESETS } from '@/shared/defaults';
import { TRANSITION_OPTIONS } from '@/shared/transitionOptions';
import { validateGameSettings } from '@/shared/validation';
import type { TransitionType } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';
import { useToastStore } from '@/stores/toast';
import BadgesPathSection from '@/components/settings/BadgesPathSection.vue';
import GameScoringSection from '@/components/settings/GameScoringSection.vue';
import GuideSettingsSection from '@/components/settings/GuideSettingsSection.vue';
import RhythmFeedbackSection from '@/components/settings/RhythmFeedbackSection.vue';

const emit = defineEmits<{ (e: 'close'): void }>();
const store = useEditorStore();
const toast = useToastStore();

const widthDraft = ref(store.project?.canvas.width ?? 1920);
const heightDraft = ref(store.project?.canvas.height ?? 1080);

const project = computed(() => store.project);
const canvasDirty = computed(() => !!project.value && (widthDraft.value !== project.value.canvas.width || heightDraft.value !== project.value.canvas.height));

const transitionOptions = TRANSITION_OPTIONS;

/** 游戏化配置校验结果：告警与错误在弹窗顶部集中展示，便于逐项修正 */
const gameIssues = computed(() => {
  const p = store.project;
  if (!p) return [];
  return validateGameSettings(p);
});

const easingOptions = computed(() => EASING_OPTIONS.map((item) => ({ value: item.id, label: item.label })));

/** 变量输入框重置序号：名称被拒绝（空、重名或含非法字符）时递增以强制恢复显示值 */
const variableInputEpoch = ref(0);

/** 提交变量名修改：先校验空名与重名，非法输入重置输入框，合法时同步重命名引用 */
function onVariableNameInput(variableId: string, value: string): void {
  const p = project.value;
  if (!p) return;
  const cleaned = value.trim().replace(/[^\w\u4e00-\u9fa5]/g, '_');
  const current = p.variables.find((item) => item.id === variableId);
  if (!current) return;
  if (!cleaned || p.variables.some((item) => item.id !== variableId && item.name === cleaned)) {
    if (cleaned && p.variables.some((item) => item.id !== variableId && item.name === cleaned)) toast.warn('变量名已存在，请换一个名称');
    else if (!cleaned) toast.warn('变量名不能为空');
    variableInputEpoch.value += 1;
    return;
  }
  if (cleaned !== value) variableInputEpoch.value += 1;
  store.updateVariable(variableId, 'name', cleaned);
}

/** 匹配当前草稿尺寸的预设 ID */
function isPresetActive(width: number, height: number): boolean {
  return widthDraft.value === width && heightDraft.value === height;
}

function applyPreset(width: number, height: number): void {
  widthDraft.value = width;
  heightDraft.value = height;
}

function applyCanvas(): void {
  if (!canvasDirty.value) return;
  const w = Math.max(320, Math.min(4096, Math.round(widthDraft.value)));
  const h = Math.max(320, Math.min(4096, Math.round(heightDraft.value)));
  store.setCanvasSize(w, h);
  widthDraft.value = w;
  heightDraft.value = h;
  toast.success(`画布已调整为 ${w} × ${h}`);
}

function patchDefaultTransition(label: string, patch: Partial<{ type: TransitionType; duration: number; easing: import('@/shared/types').EasingName }>): void {
  const p = project.value;
  if (!p) return;
  store.commitLive(label, () => {
    Object.assign(p.settings.defaultTransition, patch);
  });
}

/** 侧边导航分区项：id 与正文内各 section 的 id 一一对应 */
interface SettingsNavItem {
  id: string;
  label: string;
  icon: string;
  badge?: string;
}

/** 设置正文滚动容器与当前高亮的分区 id */
const settingsBodyEl = ref<HTMLElement | null>(null);
const activeSection = ref('settings-info');

/** 侧边导航分区列表：徽标随项目状态实时变化，存在配置问题时置顶显示检查入口 */
const navSections = computed<SettingsNavItem[]>(() => {
  const p = project.value;
  if (!p) return [];
  const game = p.settings?.game;
  const list: SettingsNavItem[] = [
    { id: 'settings-info', label: '项目信息', icon: 'book' },
    { id: 'settings-canvas', label: '画布尺寸', icon: 'grid' },
    { id: 'settings-transition', label: '默认过渡', icon: 'zap' },
    { id: 'settings-game', label: '游戏化设置', icon: 'trophy', badge: game?.enabled ? '开' : '关' },
    { id: 'settings-badges', label: '徽章与路径', icon: 'star', badge: `${game?.badges?.items?.length ?? 0} 徽章` },
    { id: 'settings-rhythm', label: '节奏与反馈', icon: 'chartBar' },
    { id: 'settings-guide', label: '引导角色', icon: 'users', badge: game?.guide?.enabled ? '开' : '关' },
    { id: 'settings-vars', label: '项目变量', icon: 'database', badge: String(p.variables.length) },
  ];
  if (gameIssues.value.length > 0) {
    list.unshift({ id: 'settings-issues', label: '配置检查', icon: 'warning', badge: String(gameIssues.value.length) });
  }
  return list;
});

/** 点击侧边导航：将正文平滑滚动到对应分区，并立即同步高亮 */
function scrollToSection(id: string): void {
  const body = settingsBodyEl.value;
  if (!body) return;
  const target = body.querySelector<HTMLElement>(`#${id}`);
  if (!target) return;
  activeSection.value = id;
  const top = target.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 10;
  body.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

/** 根据正文滚动位置计算当前分区：取滚动位置上方最近的分区，滚到底部时高亮最后一项 */
function syncActiveSection(): void {
  const body = settingsBodyEl.value;
  if (!body) return;
  const ids = navSections.value.map((item) => item.id);
  if (ids.length === 0) return;
  const bodyTop = body.getBoundingClientRect().top;
  let current = ids[0];
  let bestOffset = -Infinity;
  for (const id of ids) {
    const el = body.querySelector<HTMLElement>(`#${id}`);
    if (!el) continue;
    const offset = el.getBoundingClientRect().top - bodyTop;
    if (offset <= 96 && offset >= bestOffset) {
      bestOffset = offset;
      current = id;
    }
  }
  if (body.scrollTop + body.clientHeight >= body.scrollHeight - 4) current = ids[ids.length - 1];
  activeSection.value = current;
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.stopPropagation();
    emit('close');
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown, true);
  // 监听设置正文滚动以同步侧边导航高亮
  settingsBodyEl.value?.addEventListener('scroll', syncActiveSection, { passive: true });
  syncActiveSection();
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown, true);
  settingsBodyEl.value?.removeEventListener('scroll', syncActiveSection);
});
</script>

<template>
  <div v-if="project" v-modal-focus class="modal-mask" @click.self="emit('close')">
    <div class="modal-card settings-modal" role="dialog" aria-modal="true" aria-label="项目设置">
      <div class="modal-head settings-head">
        <div class="settings-head-main">
          <span class="settings-head-icon" aria-hidden="true"><UiIcon name="settings" :size="18" /></span>
          <div>
            <div class="modal-title">项目设置</div>
            <div class="modal-sub">项目信息、画布尺寸、默认过渡、游戏化与引导设置、全局变量</div>
          </div>
        </div>
        <button type="button" class="btn btn-ghost btn-icon" aria-label="关闭" @click="emit('close')">
          <UiIcon name="close" :size="18" />
        </button>
      </div>

      <!-- 左侧分区导航 + 右侧可滚动设置正文 -->
      <div class="settings-shell">
        <nav class="settings-nav" aria-label="设置分区">
          <div class="settings-nav-card">
            <span class="settings-nav-mark" aria-hidden="true"><UiIcon name="sparkles" :size="14" /></span>
            <div class="settings-nav-card-text">
              <strong class="ellipsis" :title="project.name">{{ project.name }}</strong>
              <em>{{ project.pages.length }} 页 · {{ project.variables.length }} 个变量</em>
            </div>
          </div>
          <div class="settings-nav-list">
            <button
              v-for="section in navSections"
              :key="section.id"
              type="button"
              class="settings-nav-item"
              :class="{ 'is-active': activeSection === section.id }"
              :aria-current="activeSection === section.id ? 'true' : undefined"
              @click="scrollToSection(section.id)"
            >
              <UiIcon :name="section.icon" :size="14" />
              <span class="settings-nav-label">{{ section.label }}</span>
              <em v-if="section.badge" class="settings-nav-badge">{{ section.badge }}</em>
            </button>
          </div>
          <div class="settings-nav-foot">修改即时保存<br />可用 Ctrl+Z 撤销</div>
        </nav>

        <div ref="settingsBodyEl" v-field-labels class="modal-body settings-body">
        <!-- 游戏化配置校验提示 -->
        <section v-if="gameIssues.length > 0" id="settings-issues" class="settings-section settings-issues">
          <h3 class="settings-title">配置检查（{{ gameIssues.length }}）</h3>
          <ul class="issue-list">
            <li v-for="(issue, index) in gameIssues" :key="index" class="issue-item" :class="'is-' + issue.level" :data-field="issue.field">
              {{ issue.message }}
            </li>
          </ul>
        </section>

        <section id="settings-info" class="settings-section">
          <h3 class="settings-title">项目信息</h3>
          <div class="field">
            <div class="field-label"><span>项目名称</span></div>
            <TextInput :model-value="project.name" placeholder="项目名称" :maxlength="60" @update:model-value="(v) => store.renameProject(v)" />
          </div>
          <div class="field insp-row-space">
            <div class="field-label"><span>项目简介</span></div>
            <TextInput :model-value="project.description" multiline placeholder="一句话说明这个演示的用途、受众与亮点" :maxlength="200" @update:model-value="(v) => store.updateDescription(v)" />
          </div>
        </section>

        <section id="settings-canvas" class="settings-section">
          <h3 class="settings-title">画布尺寸</h3>
          <div class="preset-list">
            <button
              v-for="preset in CANVAS_PRESETS"
              :key="preset.id"
              type="button"
              class="canvas-preset"
              :class="{ 'is-active': isPresetActive(preset.width, preset.height) }"
              @click="applyPreset(preset.width, preset.height)"
            >
              <strong>{{ preset.label }}</strong>
              <span>{{ preset.width }} × {{ preset.height }}</span>
              <em>{{ preset.hint }}</em>
            </button>
          </div>
          <div class="custom-size">
            <div class="field">
              <div class="field-label"><span>宽度</span></div>
              <NumberInput :model-value="widthDraft" :min="320" :max="4096" :step="10" suffix="px" @update:model-value="(v) => (widthDraft = Math.round(v))" />
            </div>
            <span class="size-x">×</span>
            <div class="field">
              <div class="field-label"><span>高度</span></div>
              <NumberInput :model-value="heightDraft" :min="320" :max="4096" :step="10" suffix="px" @update:model-value="(v) => (heightDraft = Math.round(v))" />
            </div>
            <button type="button" class="btn btn-sm" :disabled="!canvasDirty" @click="applyCanvas">应用尺寸</button>
          </div>
          <div class="field-hint">当前画布 {{ project.canvas.width }} × {{ project.canvas.height }}。调整画布不会改变已有节点的位置与尺寸，画面比例变化后请检查各页排版。</div>
        </section>

        <section id="settings-transition" class="settings-section">
          <h3 class="settings-title">新建页面的默认过渡</h3>
          <div class="default-transition">
            <div class="field">
              <div class="field-label"><span>过渡效果</span></div>
              <SelectInput :model-value="project.settings.defaultTransition.type" :options="transitionOptions" @update:model-value="(v) => patchDefaultTransition('修改默认过渡', { type: v as TransitionType })" />
            </div>
            <div class="field">
              <div class="field-label"><span>时长</span></div>
              <NumberInput :model-value="project.settings.defaultTransition.duration" :min="0" :max="3000" :step="20" suffix="ms" @update:model-value="(v) => patchDefaultTransition('修改默认过渡', { duration: Math.max(0, Math.round(v)) })" />
            </div>
            <div class="field">
              <div class="field-label"><span>缓动</span></div>
              <SelectInput :model-value="project.settings.defaultTransition.easing" :options="easingOptions" @update:model-value="(v) => patchDefaultTransition('修改默认过渡', { easing: v as import('@/shared/types').EasingName })" />
            </div>
          </div>
          <div class="field-hint">仅影响之后新建的页面；已有页面的过渡在各自页面属性中单独设置。</div>
        </section>

        <GameScoringSection />
        <BadgesPathSection />
        <RhythmFeedbackSection />
        <GuideSettingsSection />

        <section id="settings-vars" class="settings-section">
          <h3 class="settings-title">
            <span>项目变量（{{ project.variables.length }}）</span>
            <button type="button" class="btn btn-sm" @click="store.addVariable()">
              <UiIcon name="plus" :size="13" />
              <span>添加变量</span>
            </button>
          </h3>
          <div v-if="project.variables.length === 0" class="vars-empty">
            还没有变量。变量可用于交互动作的「设置变量」与「条件判断」，例如记录答对次数、控制分支内容，选择题组件也能把答题结果写入变量。
          </div>
          <div v-else class="var-list">
            <div class="var-head">
              <span>变量名</span>
              <span>初始值</span>
              <span></span>
            </div>
            <div v-for="variable in project.variables" :key="variable.id" class="var-row">
              <TextInput :key="`${variable.id}-${variableInputEpoch}`" :model-value="variable.name" placeholder="变量名" aria-label="变量名" :maxlength="30" @update:model-value="(v) => onVariableNameInput(variable.id, v)" />
              <TextInput :model-value="variable.initial" placeholder="如 0 或 true" aria-label="变量初始值" :maxlength="40" @update:model-value="(v) => store.updateVariable(variable.id, 'initial', v)" />
              <button type="button" class="var-remove" title="删除变量" aria-label="删除变量" @click="store.removeVariable(variable.id)">
                <UiIcon name="trash" :size="14" />
              </button>
            </div>
          </div>
          <div class="field-hint">变量名只允许中英文、数字与下划线；重命名时会同步更新条件、分支、动作、题型绑定与动态文本中的引用；重命名为已存在的变量名会被忽略。重置演示时会恢复为初始值。</div>
        </section>
        </div>
      </div>

      <div class="modal-foot settings-foot">
        <span class="settings-foot-tip"><UiIcon name="info" :size="13" /><span>所有修改会立即写入项目并记录到撤销历史</span></span>
        <button type="button" class="btn btn-primary" @click="emit('close')">完成</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings-modal {
  max-width: 940px;
  width: 100%;
  height: min(780px, calc(100vh - 48px));
}
.settings-head-main {
  display: flex;
  align-items: center;
}
.settings-head-icon {
  width: 38px;
  height: 38px;
  flex: none;
  margin-right: 12px;
  border-radius: 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg, #174540, #0f2e2b);
  color: var(--gold);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 4px 12px rgba(8, 22, 20, 0.24);
}
.settings-shell {
  flex: 1;
  min-height: 0;
  display: flex;
}
.settings-nav {
  width: 196px;
  flex: none;
  display: flex;
  flex-direction: column;
  padding: 14px 12px 12px;
  background: linear-gradient(180deg, #f7faf8, #edf3f0);
  border-right: 1px solid var(--line-soft);
  overflow-y: auto;
}
.settings-nav-card {
  display: flex;
  align-items: center;
  padding: 9px 10px;
  margin-bottom: 12px;
  border: 1px solid rgba(29, 92, 84, 0.14);
  border-radius: 11px;
  background: linear-gradient(180deg, #ffffff, #f4f9f7);
  box-shadow: 0 2px 8px rgba(14, 27, 28, 0.05);
}
.settings-nav-mark {
  width: 26px;
  height: 26px;
  flex: none;
  margin-right: 8px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(244, 183, 64, 0.2);
  color: #a6720d;
}
.settings-nav-card-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.settings-nav-card-text strong {
  font-size: 12px;
  color: var(--text);
}
.settings-nav-card-text em {
  margin-top: 2px;
  font-style: normal;
  font-size: 10.5px;
  color: var(--muted);
  white-space: nowrap;
}
.settings-nav-list {
  display: flex;
  flex-direction: column;
}
.settings-nav-item {
  display: flex;
  align-items: center;
  width: 100%;
  height: 34px;
  padding: 0 8px;
  margin-bottom: 2px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--text-2);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
}
.settings-nav-item .ui-icon {
  flex: none;
  margin-right: 8px;
  color: #6f8982;
  transition: color 0.14s ease;
}
.settings-nav-item:hover {
  background: rgba(29, 92, 84, 0.08);
  color: var(--text);
}
.settings-nav-item:hover .ui-icon {
  color: var(--pine-3);
}
.settings-nav-item.is-active {
  background: linear-gradient(180deg, #ffffff, #f3f9f7);
  color: var(--pine);
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(14, 27, 28, 0.1), inset 3px 0 0 var(--gold);
}
.settings-nav-item.is-active .ui-icon {
  color: var(--pine-3);
}
.settings-nav-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.settings-nav-badge {
  flex: none;
  margin-left: 6px;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: rgba(15, 46, 43, 0.08);
  color: var(--text-2);
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 10px;
  white-space: nowrap;
}
.settings-nav-item.is-active .settings-nav-badge {
  background: rgba(244, 183, 64, 0.24);
  color: #7a5600;
}
.settings-nav-foot {
  margin-top: auto;
  padding: 10px 6px 2px;
  font-size: 10.5px;
  line-height: 1.7;
  color: var(--faint);
  border-top: 1px dashed var(--line);
}
.settings-body {
  flex: 1;
  min-width: 0;
  padding: 8px 24px 20px;
  position: relative;
}
.settings-section {
  padding: 16px 0 16px;
  border-bottom: 1px solid var(--line-soft);
  scroll-margin-top: 12px;
}
.settings-section:last-child {
  border-bottom: none;
}
.settings-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: 0.02em;
}
.settings-title span {
  padding-left: 10px;
  position: relative;
}
.settings-title span::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 14px;
  margin-top: -7px;
  border-radius: 2px;
  background: linear-gradient(180deg, #ffd06a, var(--gold));
  box-shadow: 0 1px 3px rgba(244, 183, 64, 0.35);
}
.settings-body .field-hint {
  line-height: 1.65;
}
.insp-row-space {
  margin-top: 10px;
}
.preset-list {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin: -4px;
}
.canvas-preset {
  position: relative;
  overflow: hidden;
  margin: 4px;
  padding: 10px 9px 9px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: linear-gradient(180deg, #ffffff, #fbfdfc);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
  cursor: pointer;
  text-align: left;
  color: var(--text);
  font-family: inherit;
  transition: border-color 0.16s ease, background 0.16s ease, box-shadow 0.16s ease, transform 0.14s ease;
}
.canvas-preset::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 2px;
  background: linear-gradient(90deg, var(--gold), var(--mint));
  opacity: 0;
  transition: opacity 0.16s ease;
}
.canvas-preset:hover {
  border-color: #b7cac3;
  background: linear-gradient(180deg, #ffffff, #f4f9f7);
  box-shadow: 0 4px 12px rgba(14, 27, 28, 0.08);
  transform: translateY(-1px);
}
.canvas-preset.is-active {
  border-color: var(--pine-3);
  background: linear-gradient(180deg, #f6fbf9, #edf6f3);
  box-shadow: 0 0 0 2px rgba(29, 92, 84, 0.12), 0 4px 12px rgba(29, 92, 84, 0.1);
}
.canvas-preset.is-active::before {
  opacity: 1;
}
.canvas-preset strong {
  font-size: 12.5px;
}
.canvas-preset.is-active strong::after {
  content: "✓";
  margin-left: 4px;
  font-size: 11px;
  color: var(--pine-3);
}
.canvas-preset span {
  margin-top: 2px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--pine-3);
}
.canvas-preset em {
  margin-top: 3px;
  font-style: normal;
  font-size: 10.5px;
  color: var(--faint);
  line-height: 1.4;
}
.custom-size {
  display: flex;
  align-items: flex-end;
  margin-top: 10px;
}
.custom-size .field {
  width: 128px;
  flex: none;
}
.size-x {
  margin: 0 8px 5px;
  color: var(--muted);
}
.custom-size .btn {
  margin-left: auto;
}
.default-transition {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr 1fr;
  margin: -4px;
}
.default-transition .field {
  margin: 4px;
}
.vars-empty {
  padding: 14px 16px;
  border: 1px dashed var(--line);
  border-radius: 10px;
  background: linear-gradient(180deg, #fbfdfc, #f5f9f7);
  color: var(--muted);
  font-size: 12px;
  line-height: 1.7;
}
.var-list {
  padding: 8px 10px;
  border: 1px solid var(--line-soft);
  border-radius: 11px;
  background: #fbfdfc;
}
.var-head,
.var-row {
  display: grid;
  grid-template-columns: 1fr 1fr 30px;
  margin-bottom: 6px;
}
.var-head {
  margin-bottom: 5px;
  padding: 0 3px;
  font-size: 11px;
  color: var(--muted);
}
.var-head span:first-child,
.var-head span:nth-child(2) {
  padding-left: 2px;
}
.var-row {
  align-items: center;
  margin-bottom: 5px;
  padding: 2px 3px;
  border-radius: 8px;
  transition: background 0.14s ease;
}
.var-row:last-child {
  margin-bottom: 0;
}
.var-row:hover {
  background: rgba(29, 92, 84, 0.045);
}
.var-row > :first-child {
  margin-right: 6px;
}
.var-row > :nth-child(2) {
  margin-right: 6px;
}
.var-remove {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: background 0.14s ease, color 0.14s ease;
}
.var-remove:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
.settings-issues {
  background: linear-gradient(180deg, #fffaf0, #fff6e3);
  margin: 0 -24px 4px;
  padding-left: 24px;
  padding-right: 24px;
}
.issue-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.issue-item {
  position: relative;
  padding-left: 12px;
  font-size: 11.5px;
  line-height: 1.6;
  color: #8a5a00;
}
.issue-item + .issue-item {
  margin-top: 4px;
}
.issue-item::before {
  content: "";
  position: absolute;
  left: 0;
  top: 6px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #d99a1f;
}
.issue-item.is-error {
  color: var(--danger);
}
.issue-item.is-error::before {
  background: var(--danger);
}
.settings-foot-tip {
  display: inline-flex;
  align-items: center;
  margin-right: auto;
  font-size: 11.5px;
  color: var(--muted);
}
.settings-foot-tip .ui-icon {
  margin-right: 5px;
  color: var(--pine-3);
}
@media (max-width: 760px) {
  .settings-modal {
    max-width: 680px;
    height: calc(100vh - 48px);
  }
  .settings-nav {
    display: none;
  }
  .settings-body {
    padding: 6px 18px 18px;
  }
  .settings-issues {
    margin: 0 -18px 4px;
    padding-left: 18px;
    padding-right: 18px;
  }
  .settings-foot-tip {
    display: none;
  }
}
@media (max-width: 560px) {
  .preset-list {
    grid-template-columns: repeat(2, 1fr);
  }
  .default-transition {
    grid-template-columns: 1fr;
  }
}
</style>
