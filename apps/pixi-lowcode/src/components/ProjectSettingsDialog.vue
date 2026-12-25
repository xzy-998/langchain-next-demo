<script setup lang="ts">
/**
 * 项目设置弹窗：项目名称与简介、画布尺寸（预设/自定义）、默认页面过渡与项目变量管理。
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
import type { TransitionType } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';
import { useToastStore } from '@/stores/toast';

const emit = defineEmits<{ (e: 'close'): void }>();
const store = useEditorStore();
const toast = useToastStore();

const widthDraft = ref(store.project?.canvas.width ?? 1920);
const heightDraft = ref(store.project?.canvas.height ?? 1080);

const project = computed(() => store.project);
const canvasDirty = computed(() => !!project.value && (widthDraft.value !== project.value.canvas.width || heightDraft.value !== project.value.canvas.height));

const transitionOptions = TRANSITION_OPTIONS;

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
  <div v-if="project" v-modal-focus class="modal-mask" @click.self="emit('close')">
    <div class="modal-card settings-modal" role="dialog" aria-modal="true" aria-label="项目设置">
      <div class="modal-head">
        <div>
          <div class="modal-title">项目设置</div>
          <div class="modal-sub">项目信息、画布尺寸、默认过渡与全局变量</div>
        </div>
        <button type="button" class="btn btn-ghost btn-icon" aria-label="关闭" @click="emit('close')">
          <UiIcon name="close" :size="18" />
        </button>
      </div>

      <div v-field-labels class="modal-body settings-body">
        <section class="settings-section">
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

        <section class="settings-section">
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

        <section class="settings-section">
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

        <section class="settings-section">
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

      <div class="modal-foot">
        <button type="button" class="btn btn-primary" @click="emit('close')">完成</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings-modal {
  max-width: 660px;
  width: 100%;
}
.settings-body {
  padding: 6px 22px 18px;
}
.settings-section {
  padding: 14px 0 14px;
  border-bottom: 1px solid var(--line-soft);
}
.settings-section:last-child {
  border-bottom: none;
}
.settings-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: 0.02em;
}
.settings-title span {
  padding-left: 9px;
  position: relative;
}
.settings-title span::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 13px;
  margin-top: -6.5px;
  border-radius: 2px;
  background: var(--gold);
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
  margin: 4px;
  padding: 9px 8px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: #fff;
  cursor: pointer;
  text-align: left;
  color: var(--text);
  font-family: inherit;
  transition: border-color 0.14s ease, background 0.14s ease;
}
.canvas-preset:hover {
  border-color: #b7cac3;
  background: var(--paper);
}
.canvas-preset.is-active {
  border-color: var(--pine-3);
  background: #f1f8f6;
  box-shadow: 0 0 0 2px rgba(29, 92, 84, 0.12);
}
.canvas-preset strong {
  font-size: 12.5px;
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
  padding: 12px 14px;
  border-radius: 9px;
  background: var(--paper-2);
  color: var(--muted);
  font-size: 12px;
  line-height: 1.7;
}
.var-head,
.var-row {
  display: grid;
  grid-template-columns: 1fr 1fr 30px;
  margin-bottom: 6px;
}
.var-head {
  margin-bottom: 4px;
  font-size: 11px;
  color: var(--muted);
}
.var-head span:first-child,
.var-head span:nth-child(2) {
  padding-left: 2px;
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
}
.var-remove:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
</style>
