<script setup lang="ts">
/**
 * 动画面板：为选中节点添加预设动画、管理片段列表、编辑片段触发方式/时长/缓动/循环，
 * 通过关键帧时间线拖拽或方向键调整关键帧时间并预览缓动曲线，支持在画布上单独预览某个片段。
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import EasingCurve from './EasingCurve.vue';
import { EASING_OPTIONS } from '@/shared/animation';
import {
  ANIMATABLE_PROPERTY_META,
  PRESET_GROUPS,
  getPreset,
  presetsForNode,
  type AnimationPreset,
  type PresetGroup,
} from '@/shared/animationPresets';
import type { AnimationClip, AnimationProps, AnimationTrigger, EasingName, Keyframe, SceneNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: SceneNode }>();
const store = useEditorStore();

const showPresets = ref(false);
const selectedClipId = ref<string | null>(null);

const clips = computed<AnimationClip[]>(() => props.node.animations);

const selectedClip = computed<AnimationClip | null>(() => clips.value.find((clip) => clip.id === selectedClipId.value) ?? null);

watch(
  () => props.node.id,
  () => {
    showPresets.value = false;
    selectedClipId.value = clips.value[0]?.id ?? null;
  },
  { immediate: true },
);

watch(
  () => clips.value.map((clip) => clip.id).join(','),
  () => {
    if (selectedClipId.value && !clips.value.some((clip) => clip.id === selectedClipId.value)) {
      selectedClipId.value = clips.value[0]?.id ?? null;
    }
  },
);

// 关键帧时间线：当前选中的关键帧（按对象引用追踪，排序后仍可对应）与拖动状态
const selectedKf = ref<Keyframe | null>(null);
const kfLaneEl = ref<HTMLDivElement | null>(null);
const kfDragging = ref(false);
const kfKeys = new WeakMap<Keyframe, number>();
let kfKeySeed = 0;

/** 关键帧时间线刻度：比例与百分比标签 */
const KF_TICKS = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({ ratio, percent: Math.round(ratio * 100) }));

/** 切换片段或撤销/重做替换文档后，校正关键帧选中引用 */
watch(
  () => [selectedClip.value, selectedClip.value?.keyframes] as const,
  ([clip]) => {
    if (!clip || !selectedKf.value || !clip.keyframes.includes(selectedKf.value)) {
      selectedKf.value = null;
    }
  },
);

/** 按预设分组展示可用动画（限定节点类型的预设自动过滤） */
const presetGroups = computed<{ group: PresetGroup; items: AnimationPreset[] }[]>(() => {
  const list = presetsForNode(props.node.type, props.node.type === 'shape' ? props.node.shape : undefined);
  return PRESET_GROUPS.map((group) => ({ group, items: list.filter((preset) => preset.group === group) })).filter((entry) => entry.items.length > 0);
});

const TRIGGER_LABELS: Record<AnimationTrigger, string> = {
  enter: '入场',
  click: '点击',
  hover: '悬停',
  manual: '手动',
};

const triggerOptions = [
  { value: 'enter', label: '入场' },
  { value: 'click', label: '点击' },
  { value: 'hover', label: '悬停' },
  { value: 'manual', label: '手动' },
];

const startModeOptions = [
  { value: 'delay', label: '延迟开始' },
  { value: 'afterPrev', label: '接续上一个' },
  { value: 'withPrev', label: '同步上一个' },
];

const easingOptions = computed(() => EASING_OPTIONS.map((item) => ({ value: item.id, label: item.label })));

// ---------------- 片段操作 ----------------

function addPreset(preset: AnimationPreset): void {
  const id = store.addClip(props.node.id, preset.id);
  if (id) {
    selectedClipId.value = id;
    showPresets.value = false;
  }
}

function addBlank(): void {
  const id = store.addClip(props.node.id);
  if (id) {
    selectedClipId.value = id;
    showPresets.value = false;
  }
}

function duplicateClip(clip: AnimationClip): void {
  const id = store.duplicateClip(props.node.id, clip.id);
  if (id) selectedClipId.value = id;
}

function removeClip(clip: AnimationClip): void {
  store.removeClip(props.node.id, clip.id);
}

/** 片段样式变体：按触发类型着色 */
function clipTone(clip: AnimationClip): string {
  return `tone-${clip.trigger}`;
}

function clipIcon(clip: AnimationClip): string {
  return getPreset(clip.presetId ?? '')?.icon ?? 'sparkles';
}

function togglePreview(clip: AnimationClip): void {
  const current = store.clipPreview;
  if (current && current.nodeId === props.node.id && current.clipId === clip.id) {
    store.stopClipPreview();
    return;
  }
  if (store.timelineMode !== 'idle') store.stopTimeline();
  store.previewClip(props.node.id, clip.id);
}

function isPreviewing(clip: AnimationClip): boolean {
  const current = store.clipPreview;
  return !!current && current.nodeId === props.node.id && current.clipId === clip.id;
}

/** 修改当前片段的字段并记录历史（连续输入合并） */
function patchClip(label: string, fn: (clip: AnimationClip) => void, coalesce = true): void {
  const clip = selectedClip.value;
  if (!clip) return;
  store.updateClip(props.node.id, clip.id, label, fn, { coalesce });
}

function setTrigger(value: AnimationTrigger): void {
  patchClip('修改触发方式', (clip) => {
    clip.trigger = value;
    if (value === 'enter' && clip.startMode === undefined) clip.startMode = 'delay';
    if (value !== 'enter' && clip.startMode !== undefined) clip.startMode = 'delay';
  }, false);
}

// ---------------- 关键帧编辑 ----------------

/** 当前关键帧列表中已出现的属性并集，用于选择添加属性 */
function presentKeys(clip: AnimationClip, kfIndex: number): string[] {
  return Object.keys(clip.keyframes[kfIndex]?.props ?? {});
}

/** 属性中文名 */
function propLabel(key: string): string {
  return ANIMATABLE_PROPERTY_META.find((item) => item.key === key)?.label ?? key;
}

function propMeta(key: keyof AnimationProps) {
  return ANIMATABLE_PROPERTY_META.find((item) => item.key === key);
}

function addKeyframe(): void {
  patchClip('添加关键帧', (clip) => {
    const list = clip.keyframes;
    if (list.length >= 12) return;
    const last = list[list.length - 1];
    const prev = list[list.length - 2] ?? last;
    const time = last.time >= 0.999 ? Math.max(0, Math.min(0.9, (prev.time + last.time) / 2)) : Math.min(1, Math.round((last.time + 0.25) * 100) / 100);
    const props: AnimationProps = { ...last.props };
    list.push({ time, props });
    list.sort((a, b) => a.time - b.time);
  }, false);
}

function removeKeyframe(kfIndex: number): void {
  const clip = selectedClip.value;
  patchClip('删除关键帧', (target) => {
    if (target.keyframes.length <= 2) return;
    target.keyframes.splice(kfIndex, 1);
  }, false);
  if (clip && selectedKf.value && !clip.keyframes.includes(selectedKf.value)) {
    selectedKf.value = null;
  }
}

function setKeyframeTime(kfIndex: number, time: number): void {
  patchClip('调整关键帧时间', (clip) => {
    const frame = clip.keyframes[kfIndex];
    if (!frame) return;
    frame.time = Math.max(0, Math.min(1, time));
    clip.keyframes.sort((a, b) => a.time - b.time);
  });
}

// ---------------- 关键帧时间线拖拽与键盘微调 ----------------

interface KfDragSession {
  frame: Keyframe;
  clip: AnimationClip;
  laneWidth: number;
  startClientX: number;
  startTime: number;
  started: boolean;
}

let kfDrag: KfDragSession | null = null;
let suppressLaneClickUntil = 0;

/** 关键帧按时间升序整理（与导入校验一致） */
function sortKeyframes(clip: AnimationClip): void {
  clip.keyframes.sort((a, b) => a.time - b.time);
}

/** 为关键帧生成稳定的渲染键，排序后保持 DOM 与焦点对应 */
function kfKey(frame: Keyframe): number {
  let key = kfKeys.get(frame);
  if (key === undefined) {
    kfKeySeed += 1;
    key = kfKeySeed;
    kfKeys.set(frame, key);
  }
  return key;
}

/** 当前关键帧是否被选中 */
function isSelectedKf(frame: Keyframe): boolean {
  return selectedKf.value === frame;
}

/** 选中关键帧并同步高亮标记与属性卡片 */
function selectKeyframe(frame: Keyframe): void {
  selectedKf.value = frame;
}

/** 关键帧标记的无障碍描述：序号、归一化时间与毫秒 */
function markerAria(frame: Keyframe, index: number, clip: AnimationClip): string {
  return `关键帧 ${index + 1}，时间 ${frame.time.toFixed(2)}，${Math.round(frame.time * clip.duration)} 毫秒`;
}

/** 关键帧标记的悬停提示 */
function markerTitle(frame: Keyframe, clip: AnimationClip): string {
  return `时间 ${Math.round(frame.time * 100)}%（${Math.round(frame.time * clip.duration)}ms）· 拖动或方向键调整，Delete 删除`;
}

/** 阻止拖动关键帧时选中文字 */
function preventKfSelect(event: Event): void {
  event.preventDefault();
}

/** 清理关键帧拖动的窗口监听 */
function cleanupKfDrag(): void {
  window.removeEventListener('pointermove', onMarkerPointerMove);
  window.removeEventListener('pointerup', onMarkerPointerUp);
  window.removeEventListener('pointercancel', onMarkerPointerCancel);
  window.removeEventListener('selectstart', preventKfSelect);
  kfDrag = null;
  kfDragging.value = false;
}

/** 标记按下：选中关键帧并准备水平拖动 */
function onMarkerPointerDown(event: PointerEvent, frame: Keyframe): void {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  const clip = selectedClip.value;
  const lane = kfLaneEl.value;
  if (!clip || !lane || !clip.keyframes.includes(frame)) return;
  event.stopPropagation();
  event.preventDefault();
  selectedKf.value = frame;
  (event.currentTarget as HTMLElement).focus();
  suppressLaneClickUntil = Date.now() + 400;
  kfDrag = {
    frame,
    clip,
    laneWidth: Math.max(1, lane.clientWidth || lane.getBoundingClientRect().width || 300),
    startClientX: event.clientX,
    startTime: frame.time,
    started: false,
  };
  kfDragging.value = false;
  window.addEventListener('pointermove', onMarkerPointerMove);
  window.addEventListener('pointerup', onMarkerPointerUp);
  window.addEventListener('pointercancel', onMarkerPointerCancel);
  window.addEventListener('selectstart', preventKfSelect);
}

/** 拖动标记：实时修改关键帧归一化时间，夹在 0~1 */
function onMarkerPointerMove(event: PointerEvent): void {
  const drag = kfDrag;
  if (!drag) return;
  const dx = event.clientX - drag.startClientX;
  if (!drag.started) {
    if (Math.abs(dx) < 3) return;
    if (!drag.clip.keyframes.includes(drag.frame)) return;
    drag.started = true;
    kfDragging.value = true;
    store.beginGesture('拖动调整关键帧时间');
  }
  const laneWidth = Math.max(1, drag.laneWidth);
  const next = Math.max(0, Math.min(1, drag.startTime + dx / laneWidth));
  drag.frame.time = Math.round(next * 100) / 100;
}

/** 松开标记：按时间排序并记录一步撤销 */
function onMarkerPointerUp(): void {
  const drag = kfDrag;
  if (!drag) return;
  suppressLaneClickUntil = Date.now() + 400;
  if (drag.started) {
    sortKeyframes(drag.clip);
    store.endGesture();
  }
  cleanupKfDrag();
}

/** 取消标记拖动：恢复拖动前文档 */
function onMarkerPointerCancel(): void {
  const drag = kfDrag;
  suppressLaneClickUntil = Date.now() + 400;
  cleanupKfDrag();
  if (drag?.started) {
    store.cancelGesture();
    selectedKf.value = null;
  }
}

/** 关键帧标记键盘操作：方向键微调时间、Delete/Backspace 删除关键帧，并阻止按键冒泡触发画布快捷键 */
function onMarkerKeydown(event: KeyboardEvent, frame: Keyframe): void {
  const clip = selectedClip.value;
  if (!clip) return;
  if (event.key === 'Delete' || event.key === 'Backspace') {
    event.preventDefault();
    event.stopPropagation();
    const index = clip.keyframes.indexOf(frame);
    if (index >= 0) removeKeyframe(index);
    return;
  }
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
    event.stopPropagation();
    return;
  }
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  event.stopPropagation();
  const step = event.shiftKey ? 0.05 : 0.01;
  const delta = event.key === 'ArrowLeft' ? -step : step;
  const next = Math.round(Math.max(0, Math.min(1, frame.time + delta)) * 100) / 100;
  if (next === frame.time) return;
  selectedKf.value = frame;
  store.updateClip(
    props.node.id,
    clip.id,
    '微调关键帧时间',
    (target) => {
      const index = target.keyframes.indexOf(frame);
      if (index < 0) return;
      target.keyframes[index].time = next;
      sortKeyframes(target);
    },
    { coalesce: true },
  );
}

/** 在时间线空白处按下时解除上一次拖动遗留的点击抑制 */
function onLanePointerDown(event: PointerEvent): void {
  if (!(event.target as HTMLElement).closest('.kf-marker')) suppressLaneClickUntil = 0;
}

/** 点击时间线空白处按位置添加关键帧（复制最近关键帧属性，上限 12 帧） */
function onLaneClick(event: MouseEvent): void {
  if (Date.now() < suppressLaneClickUntil) return;
  const lane = kfLaneEl.value;
  const clip = selectedClip.value;
  if (!lane || !clip) return;
  if ((event.target as HTMLElement).closest('.kf-marker')) return;
  if (clip.keyframes.length >= 12) return;
  const rect = lane.getBoundingClientRect();
  const hasLayout = lane.clientWidth > 0;
  const trackWidth = hasLayout ? lane.clientWidth : Math.max(1, rect.width || 300);
  const offsetX = hasLayout ? lane.clientLeft : 0;
  const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left - offsetX) / trackWidth));
  const time = Math.round(ratio * 100) / 100;
  const existing = clip.keyframes.find((frame) => Math.abs(frame.time - time) < 0.01);
  if (existing) {
    selectedKf.value = existing;
    return;
  }
  patchClip(
    '添加关键帧',
    (target) => {
      if (target.keyframes.length >= 12) return;
      const nearest = [...target.keyframes].sort(
        (a, b) => Math.abs(a.time - time) - Math.abs(b.time - time),
      )[0];
      target.keyframes.push({ time, props: nearest ? { ...nearest.props } : {} });
      sortKeyframes(target);
    },
    false,
  );
  selectedKf.value = selectedClip.value?.keyframes.find((frame) => frame.time === time) ?? null;
}

// 组件卸载时清理未结束的关键帧拖动
onBeforeUnmount(() => {
  const drag = kfDrag;
  cleanupKfDrag();
  if (drag?.started) store.cancelGesture();
});

function addProp(kfIndex: number, key: string): void {
  if (!key) return;
  patchClip('添加关键帧属性', (clip) => {
    const frame = clip.keyframes[kfIndex];
    if (!frame) return;
    const meta = ANIMATABLE_META_MAP.get(key as keyof AnimationProps);
    if (frame.props[key as keyof AnimationProps] === undefined) {
      (frame.props as Record<string, number>)[key] = meta?.neutral ?? 0;
    }
  }, false);
}

function setPropValue(kfIndex: number, key: keyof AnimationProps, value: number): void {
  patchClip('修改关键帧数值', (clip) => {
    const frame = clip.keyframes[kfIndex];
    if (!frame) return;
    (frame.props as Record<string, number>)[key] = value;
  });
}

function removeProp(kfIndex: number, key: keyof AnimationProps): void {
  patchClip('移除关键帧属性', (clip) => {
    const frame = clip.keyframes[kfIndex];
    if (!frame) return;
    delete frame.props[key];
  }, false);
}

const ANIMATABLE_META_MAP = new Map(ANIMATABLE_PROPERTY_META.map((item) => [item.key, item]));

/** 判断该关键帧还能添加哪些属性 */
function availableProps(clip: AnimationClip, kfIndex: number): { key: keyof AnimationProps; label: string; hint: string }[] {
  const present = new Set(presentKeys(clip, kfIndex));
  const sorted = [...ANIMATABLE_META_MAP.values()];
  void sorted;
  return ANIMATABLE_PROPERTY_META.filter((item) => !present.has(item.key)).map((item) => ({ key: item.key, label: item.label, hint: item.hint }));
}
</script>

<template>
  <div class="anim-panel">
    <!-- 预设选择视图 -->
    <template v-if="showPresets">
      <div class="anim-head">
        <button type="button" class="anim-back" aria-label="返回动画列表" @click="showPresets = false">
          <UiIcon name="back" :size="15" />
        </button>
        <div class="anim-head-title">选择动画预设</div>
        <button type="button" class="anim-head-blank" @click="addBlank">空白片段</button>
      </div>
      <div class="anim-presets">
        <div v-for="entry in presetGroups" :key="entry.group" class="preset-group">
          <div class="preset-group-title">{{ entry.group }}</div>
          <div class="preset-grid">
            <button
              v-for="preset in entry.items"
              :key="preset.id"
              type="button"
              class="preset-btn"
              :title="preset.description"
              @click="addPreset(preset)"
            >
              <span class="preset-btn-icon"><UiIcon :name="preset.icon" :size="17" /></span>
              <span class="preset-btn-name">{{ preset.name }}</span>
              <span class="preset-btn-meta">{{ Math.round(preset.duration) }}ms{{ preset.repeat === -1 ? ' · 循环' : '' }}</span>
            </button>
          </div>
        </div>
      </div>
    </template>

    <!-- 片段列表视图 -->
    <template v-else>
      <div class="anim-head">
        <div class="anim-head-title">动画片段<em>{{ clips.length }}</em></div>
        <button type="button" class="btn btn-sm btn-dark" @click="showPresets = true">
          <UiIcon name="plus" :size="14" />
          <span>添加动画</span>
        </button>
      </div>

      <div v-if="clips.length === 0" class="anim-empty">
        <UiIcon name="sparkles" :size="22" />
        <strong>还没有动画</strong>
        <span>点击「添加动画」，从 40+ 预设中挑选入场、强调、悬停、退出或循环动画，再按需微调时长与关键帧。</span>
      </div>

      <div v-else class="anim-clips">
        <div
          v-for="clip in clips"
          :key="clip.id"
          class="anim-clip"
          :class="[clipTone(clip), { 'is-selected': clip.id === selectedClipId, 'is-disabled': !clip.enabled }]"
          @click="selectedClipId = clip.id"
        >
          <span class="anim-clip-icon"><UiIcon :name="clipIcon(clip)" :size="15" /></span>
          <span class="anim-clip-text">
            <strong class="ellipsis">{{ clip.name }}</strong>
            <em>{{ TRIGGER_LABELS[clip.trigger] }} · {{ Math.round(clip.duration) }}ms{{ clip.repeat === -1 ? ' · 循环' : '' }}</em>
          </span>
          <span class="anim-clip-ops" @click.stop>
            <button type="button" :title="isPreviewing(clip) ? '停止预览' : '在画布预览'" :aria-label="isPreviewing(clip) ? '停止预览' : '预览片段'" @click="togglePreview(clip)">
              <UiIcon :name="isPreviewing(clip) ? 'stop' : 'play'" :size="13" />
            </button>
            <button type="button" title="创建副本" aria-label="创建片段副本" @click="duplicateClip(clip)">
              <UiIcon name="duplicate" :size="13" />
            </button>
            <button type="button" title="删除片段" aria-label="删除片段" class="is-danger" @click="removeClip(clip)">
              <UiIcon name="trash" :size="13" />
            </button>
          </span>
        </div>
      </div>

      <!-- 片段编辑器 -->
      <div v-if="selectedClip" class="clip-editor">
        <div class="clip-editor-head">
          <span>片段设置</span>
          <button
            type="button"
            class="clip-preview-btn"
            :class="{ 'is-active': isPreviewing(selectedClip) }"
            @click="togglePreview(selectedClip)"
          >
            <UiIcon :name="isPreviewing(selectedClip) ? 'stop' : 'play'" :size="13" />
            <span>{{ isPreviewing(selectedClip) ? '停止预览' : '预览片段' }}</span>
          </button>
        </div>

        <div class="field">
          <div class="field-label"><span>片段名称</span></div>
          <TextInput :model-value="selectedClip.name" :maxlength="24" @update:model-value="(v) => patchClip('修改片段名称', (clip) => { clip.name = v || '自定义动画'; })" />
        </div>

        <div class="field insp-row-space">
          <div class="field-label"><span>触发方式</span></div>
          <SegInput :model-value="selectedClip.trigger" :options="triggerOptions" @update:model-value="(v) => setTrigger(v as AnimationTrigger)" />
          <div class="field-hint">
            <template v-if="selectedClip.trigger === 'enter'">进入页面时按时间线排布自动播放。</template>
            <template v-else-if="selectedClip.trigger === 'click'">演示中点击该节点时播放（也可由交互动作「播放动画」触发）。</template>
            <template v-else-if="selectedClip.trigger === 'hover'">演示中鼠标移入时播放，移出时平滑还原。</template>
            <template v-else>仅在交互动作「播放动画」中播放，不计入入场时间线。</template>
          </div>
        </div>

        <template v-if="selectedClip.trigger === 'enter'">
          <div class="field insp-row-space">
            <div class="field-label"><span>排布方式</span></div>
            <SegInput :model-value="selectedClip.startMode" :options="startModeOptions" @update:model-value="(v) => patchClip('修改排布方式', (clip) => { clip.startMode = v as AnimationClip['startMode']; }, false)" />
          </div>
        </template>

        <div class="field-grid insp-row-space">
          <div class="field">
            <div class="field-label"><span>{{ selectedClip.trigger === 'enter' && selectedClip.startMode !== 'delay' ? '间隔' : '延迟' }}</span></div>
            <NumberInput :model-value="selectedClip.delay" :min="0" :max="60000" :step="50" suffix="ms" @update:model-value="(v) => patchClip('修改延迟', (clip) => { clip.delay = Math.max(0, Math.round(v)); })" />
          </div>
          <div class="field">
            <div class="field-label"><span>单次时长</span></div>
            <NumberInput :model-value="selectedClip.duration" :min="40" :max="120000" :step="50" suffix="ms" @update:model-value="(v) => patchClip('修改时长', (clip) => { clip.duration = Math.max(40, Math.round(v)); })" />
          </div>
        </div>

        <div class="field insp-row-space">
          <div class="field-label"><span>缓动曲线</span></div>
          <SelectInput :model-value="selectedClip.easing" :options="easingOptions" @update:model-value="(v) => patchClip('修改缓动', (clip) => { clip.easing = v as EasingName; }, false)" />
          <!-- 缓动曲线预览：随所选缓动实时更新 -->
          <EasingCurve :easing="selectedClip.easing" class="easing-preview" />
        </div>

        <div class="field-grid insp-row-space">
          <div class="field">
            <div class="field-label"><span>额外重复</span></div>
            <NumberInput :model-value="selectedClip.repeat" :min="-1" :max="50" :step="1" @update:model-value="(v) => patchClip('修改重复次数', (clip) => { clip.repeat = Math.max(-1, Math.round(v)); })" />
          </div>
          <div class="field">
            <div class="field-label"><span>往返播放</span></div>
            <div class="toggle-inline">
              <ToggleInput :model-value="selectedClip.yoyo" label="切换往返播放" @update:model-value="(v) => patchClip('切换往返', (clip) => { clip.yoyo = v; }, false)" />
              <em>奇偶次反向</em>
            </div>
          </div>
        </div>
        <div class="field-hint">「额外重复」填 -1 表示无限循环；「往返播放」让偶数次循环反向回到起始状态。</div>

        <div class="field insp-row-space">
          <div class="field-label">
            <span>启用此片段</span>
            <ToggleInput :model-value="selectedClip.enabled" label="启用片段" @update:model-value="(v) => patchClip('切换片段启用', (clip) => { clip.enabled = v; }, false)" />
          </div>
        </div>

        <!-- 关键帧 -->
        <div class="kf-head">
          <span class="kf-title">关键帧（{{ selectedClip.keyframes.length }}）</span>
          <button type="button" class="insp-link-btn" :disabled="selectedClip.keyframes.length >= 12" @click="addKeyframe">+ 添加关键帧</button>
        </div>
        <div class="kf-hint">时间 0 为片段起点、1 为终点；每个属性在相邻关键帧之间按缓动插值。</div>

        <!-- 关键帧时间线：拖动标记或方向键微调时间，点击空白处添加关键帧 -->
        <div class="kf-timeline" role="group" aria-label="关键帧时间线">
          <div class="kf-timeline-head">
            <span class="kf-timeline-title">关键帧时间线</span>
            <span class="kf-timeline-tip">拖动或方向键 · 点空白添加</span>
          </div>
          <div class="kf-track">
            <div class="kf-ruler" aria-hidden="true">
              <span
                v-for="tick in KF_TICKS"
                :key="tick.ratio"
                class="kf-tick"
                :class="{ 'is-first': tick.ratio === 0, 'is-last': tick.ratio === 1 }"
                :style="{ left: `${tick.ratio * 100}%` }"
              >
                <span class="kf-tick-pct">{{ tick.percent }}%</span>
                <span class="kf-tick-ms">{{ Math.round(tick.ratio * selectedClip.duration) }}ms</span>
              </span>
            </div>
            <div ref="kfLaneEl" class="kf-lane" @pointerdown="onLanePointerDown" @click="onLaneClick">
              <span
                v-for="tick in KF_TICKS"
                :key="tick.ratio"
                class="kf-lane-grid"
                :style="{ left: `${tick.ratio * 100}%` }"
              ></span>
              <span class="kf-lane-base"></span>
              <button
                v-for="(frame, kfIndex) in selectedClip.keyframes"
                :key="kfKey(frame)"
                type="button"
                class="kf-marker"
                :class="{ 'is-active': isSelectedKf(frame), 'is-dragging': kfDragging && isSelectedKf(frame) }"
                :style="{ left: `${frame.time * 100}%` }"
                :aria-label="markerAria(frame, kfIndex, selectedClip)"
                :aria-pressed="isSelectedKf(frame)"
                :title="markerTitle(frame, selectedClip)"
                @pointerdown="onMarkerPointerDown($event, frame)"
                @click.stop="selectKeyframe(frame)"
                @keydown="onMarkerKeydown($event, frame)"
              >
                <span class="kf-marker-dot"></span>
              </button>
            </div>
          </div>
        </div>

        <div
          v-for="(frame, kfIndex) in selectedClip.keyframes"
          :key="kfKey(frame)"
          class="kf-card"
          :class="{ 'is-active': isSelectedKf(frame) }"
          @click="selectKeyframe(frame)"
        >
          <div class="kf-card-head">
            <span class="kf-index">关键帧 {{ kfIndex + 1 }}</span>
            <div class="kf-time">
              <NumberInput :model-value="frame.time" :min="0" :max="1" :step="0.01" :precision="2" @update:model-value="(v) => setKeyframeTime(kfIndex, v)" />
            </div>
            <button type="button" class="kf-remove" :disabled="selectedClip.keyframes.length <= 2" title="删除关键帧" aria-label="删除关键帧" @click="removeKeyframe(kfIndex)">×</button>
          </div>
          <div v-for="key in presentKeys(selectedClip, kfIndex)" :key="key" class="kf-prop">
            <span class="kf-prop-name ellipsis" :title="propMeta(key as keyof AnimationProps)?.hint">{{ propLabel(key) }}</span>
            <div class="kf-prop-value">
              <NumberInput
                :model-value="(frame.props as Record<string, number>)[key] ?? 0"
                :step="propMeta(key as keyof AnimationProps)?.step ?? 0.05"
                :precision="2"
                @update:model-value="(v) => setPropValue(kfIndex, key as keyof AnimationProps, v)"
              />
            </div>
            <button type="button" class="kf-prop-remove" title="移除该属性" aria-label="移除属性" @click="removeProp(kfIndex, key as keyof AnimationProps)">×</button>
          </div>
          <select
            class="select input-sm kf-add-prop"
            :value="''"
            aria-label="添加可动画属性"
            @change="addProp(kfIndex, ($event.target as HTMLSelectElement).value); ($event.target as HTMLSelectElement).value = ''"
          >
            <option value="" disabled selected>+ 添加可动画属性…</option>
            <option v-for="item in availableProps(selectedClip, kfIndex)" :key="item.key" :value="item.key">{{ item.label }}（{{ item.hint }}）</option>
          </select>
        </div>

        <div class="clip-editor-foot">
          <button type="button" class="btn btn-sm" @click="duplicateClip(selectedClip)">
            <UiIcon name="duplicate" :size="13" />
            <span>复制片段</span>
          </button>
          <button type="button" class="btn btn-sm btn-danger" @click="removeClip(selectedClip)">
            <UiIcon name="trash" :size="13" />
            <span>删除片段</span>
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.anim-panel {
  display: flex;
  flex-direction: column;
}
.anim-head {
  display: flex;
  align-items: center;
  padding: 12px 14px 10px;
  border-bottom: 1px solid var(--line-soft);
  position: sticky;
  top: 0;
  background: #fff;
  z-index: 3;
}
.anim-back {
  width: 26px;
  height: 26px;
  margin-right: 6px;
  border: none;
  border-radius: 6px;
  background: var(--paper-2);
  color: var(--text-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.anim-back:hover {
  background: #e3ece8;
  color: var(--text);
}
.anim-head-title {
  flex: 1;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text);
}
.anim-head-title em {
  margin-left: 6px;
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  color: var(--faint);
}
.anim-head-blank {
  border: 1px solid var(--line);
  border-radius: 6px;
  background: #fff;
  color: var(--text-2);
  font-size: 11.5px;
  font-family: inherit;
  padding: 4px 8px;
  cursor: pointer;
}
.anim-head-blank:hover {
  background: var(--paper-2);
}
.anim-presets {
  padding: 6px 10px 14px;
}
.preset-group {
  margin-top: 10px;
}
.preset-group-title {
  padding: 0 4px 6px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--muted);
  letter-spacing: 0.06em;
}
.preset-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin: -3px;
}
.preset-btn {
  margin: 3px;
  padding: 8px 6px 7px;
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: #fff;
  color: var(--text);
  cursor: pointer;
  transition: border-color 0.14s ease, background 0.14s ease, transform 0.12s ease;
  text-align: center;
}
.preset-btn:hover {
  border-color: var(--pine-3);
  background: #f4faf8;
  transform: translateY(-1px);
}
.preset-btn-icon {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: rgba(29, 92, 84, 0.1);
  color: var(--pine-3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.preset-btn-name {
  margin-top: 5px;
  font-size: 12px;
  font-weight: 600;
}
.preset-btn-meta {
  margin-top: 1px;
  font-size: 11px;
  font-family: var(--font-mono);
  color: var(--faint);
}
.anim-empty {
  margin: 16px 14px;
  padding: 20px 16px;
  border: 1px dashed #c3d3cc;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.7;
}
.anim-empty .ui-icon {
  color: var(--gold);
  margin-bottom: 6px;
}
.anim-empty strong {
  font-size: 13px;
  color: var(--text);
  margin-bottom: 4px;
}
.anim-clips {
  padding: 8px 10px 4px;
}
.anim-clip {
  display: flex;
  align-items: center;
  padding: 7px 6px 7px 8px;
  margin-bottom: 5px;
  border: 1px solid var(--line);
  border-left-width: 3px;
  border-radius: 9px;
  background: #fff;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease;
}
.anim-clip:hover {
  background: var(--paper);
}
.anim-clip.is-selected {
  background: #f1f8f6;
  border-color: var(--pine-3);
}
.anim-clip.is-disabled {
  opacity: 0.55;
}
.anim-clip.tone-enter {
  border-left-color: #e0a21a;
}
.anim-clip.tone-click {
  border-left-color: #ff7a59;
}
.anim-clip.tone-hover {
  border-left-color: #2f9e7a;
}
.anim-clip.tone-manual {
  border-left-color: #6d8bff;
}
.anim-clip-icon {
  width: 28px;
  height: 28px;
  flex: none;
  margin-right: 7px;
  border-radius: 7px;
  background: var(--paper-2);
  color: var(--pine-3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.anim-clip-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.anim-clip-text strong {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text);
}
.anim-clip-text em {
  font-style: normal;
  font-size: 10.5px;
  color: var(--muted);
  margin-top: 1px;
  font-family: var(--font-mono);
}
.anim-clip-ops {
  display: inline-flex;
  flex: none;
  margin-left: 4px;
}
.anim-clip-ops button {
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.anim-clip-ops button:hover {
  background: var(--paper-3);
  color: var(--text);
}
.anim-clip-ops button.is-danger:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
.clip-editor {
  margin: 6px 10px 16px;
  padding: 12px 12px 14px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: #fff;
}
.clip-editor-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text);
}
.clip-preview-btn {
  display: inline-flex;
  align-items: center;
  height: 26px;
  padding: 0 9px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: #fff;
  color: var(--pine-3);
  font-size: 11.5px;
  font-family: inherit;
  font-weight: 500;
  cursor: pointer;
}
.clip-preview-btn .ui-icon {
  margin-right: 4px;
}
.clip-preview-btn:hover {
  background: var(--paper-2);
}
.clip-preview-btn.is-active {
  background: var(--pine);
  border-color: var(--pine);
  color: #f4b740;
}
.insp-row-space {
  margin-top: 8px;
}
.easing-preview {
  margin-top: 6px;
}
.toggle-inline {
  display: flex;
  align-items: center;
  height: 28px;
}
.toggle-inline em {
  margin-left: 8px;
  font-style: normal;
  font-size: 11px;
  color: var(--muted);
}
.kf-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--line-soft);
}
.kf-title {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text);
}
.kf-hint {
  margin-top: 4px;
  font-size: 11px;
  color: var(--faint);
  line-height: 1.6;
}
.kf-card {
  margin-top: 8px;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--paper);
  transition: border-color 0.14s ease, background 0.14s ease, box-shadow 0.14s ease;
}
.kf-card.is-active {
  border-color: var(--pine-3);
  background: #f4faf8;
  box-shadow: 0 0 0 2px rgba(29, 92, 84, 0.12);
}
.kf-timeline {
  margin-top: 10px;
  padding: 8px 8px 7px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--paper);
  user-select: none;
}
.kf-timeline-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 5px;
}
.kf-timeline-title {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-2);
}
.kf-timeline-tip {
  font-size: 9.5px;
  color: var(--faint);
  white-space: nowrap;
}
.kf-track {
  margin: 0 8px;
}
.kf-ruler {
  position: relative;
  height: 23px;
  margin-bottom: 4px;
}
.kf-tick {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  font-family: var(--font-mono);
  color: var(--faint);
  white-space: nowrap;
  pointer-events: none;
  line-height: 1.25;
}
.kf-tick-pct {
  font-size: 11px;
  color: var(--muted);
}
.kf-tick-ms {
  font-size: 8.5px;
  color: var(--faint);
}
.kf-tick.is-first {
  transform: none;
  align-items: flex-start;
}
.kf-tick.is-last {
  transform: translateX(-100%);
  align-items: flex-end;
}
.kf-lane {
  position: relative;
  height: 30px;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: #fff;
  cursor: crosshair;
  touch-action: none;
  user-select: none;
}
.kf-lane-grid {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background: var(--line-soft);
  pointer-events: none;
}
.kf-lane-base {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 1px;
  margin-top: -0.5px;
  background: var(--line-soft);
  pointer-events: none;
}
.kf-marker {
  position: absolute;
  top: 50%;
  width: 16px;
  height: 26px;
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  transform: translate(-50%, -50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  touch-action: none;
  z-index: 1;
}
.kf-marker::before {
  content: '';
  position: absolute;
  top: 1px;
  bottom: 1px;
  width: 1px;
  background: rgba(29, 92, 84, 0.22);
}
.kf-marker:active,
.kf-marker.is-dragging {
  cursor: grabbing;
}
.kf-marker-dot {
  position: relative;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--pine-3);
  border: 2px solid #fff;
  box-shadow: 0 0 0 1px var(--pine-3), 0 1px 3px rgba(0, 0, 0, 0.18);
  transition: transform 0.12s ease, background 0.12s ease, box-shadow 0.12s ease;
}
.kf-marker:hover .kf-marker-dot {
  transform: scale(1.15);
}
.kf-marker:focus-visible {
  outline: none;
}
.kf-marker:focus-visible .kf-marker-dot {
  box-shadow: 0 0 0 3px rgba(244, 183, 64, 0.55), 0 0 0 1px var(--pine-3);
}
.kf-marker.is-active {
  z-index: 2;
}
.kf-marker.is-active .kf-marker-dot {
  background: var(--gold);
  box-shadow: 0 0 0 2px var(--pine-3), 0 1px 4px rgba(0, 0, 0, 0.22);
  transform: scale(1.2);
}
.kf-card-head {
  display: flex;
  align-items: center;
  margin-bottom: 4px;
}
.kf-index {
  flex: 1;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-2);
}
.kf-time {
  width: 76px;
  flex: none;
}
.kf-remove {
  width: 22px;
  height: 22px;
  flex: none;
  margin-left: 4px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--faint);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}
.kf-remove:hover:not(:disabled) {
  background: var(--danger-soft);
  color: var(--danger);
}
.kf-remove:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
.kf-prop {
  display: flex;
  align-items: center;
  margin-top: 5px;
}
.kf-prop-name {
  width: 74px;
  flex: none;
  margin-right: 6px;
  font-size: 11.5px;
  color: var(--text-2);
}
.kf-prop-value {
  flex: 1;
  min-width: 0;
}
.kf-prop-remove {
  width: 20px;
  height: 22px;
  flex: none;
  margin-left: 3px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--faint);
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}
.kf-prop-remove:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
.kf-add-prop {
  display: block;
  width: 100%;
  height: 28px;
  margin-top: 8px;
  font-size: 11.5px;
  color: var(--pine-3);
  border-style: dashed;
}
.clip-editor-foot {
  display: flex;
  margin-top: 14px;
}
.clip-editor-foot .btn {
  flex: 1;
}
.clip-editor-foot .btn + .btn {
  margin-left: 6px;
}
.clip-editor-foot .ui-icon {
  margin-right: 4px;
}
</style>
