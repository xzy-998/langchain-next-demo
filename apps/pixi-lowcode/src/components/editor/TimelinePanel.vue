<script setup lang="ts">
/**
 * 底部时间线：按时间轴展示页面入场动画的排布与总时长，支持播放、暂停、停止与拖拽定位；
 * 同时列出点击/悬停/手动触发的零散片段，点击即可在画布上单独预览。
 */
import { computed, ref } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import { formatMs } from '@/shared/format';
import type { ScheduledClip } from '@/shared/animation';
import type { AnimationClip, NodeType } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const store = useEditorStore();

const trackAreaEl = ref<HTMLDivElement | null>(null);
const scrubbing = ref(false);

interface EnterTrack {
  nodeId: string;
  nodeName: string;
  nodeType: NodeType;
  items: ScheduledClip[];
}

/** 按节点归并入场片段，生成每条轨道 */
const enterTracks = computed<EnterTrack[]>(() => {
  const map = new Map<string, EnterTrack>();
  for (const item of store.scheduleItems) {
    const existing = map.get(item.nodeId);
    const node = store.findNodeInPage(item.nodeId);
    if (existing) {
      existing.items.push(item);
    } else {
      map.set(item.nodeId, {
        nodeId: item.nodeId,
        nodeName: item.nodeName || '未命名节点',
        nodeType: node?.type ?? 'shape',
        items: [item],
      });
    }
  }
  return Array.from(map.values());
});

/** 时间线总时长（至少 1000ms 便于拖拽定位） */
const timelineTotal = computed(() => Math.max(0, store.timelineDuration));
const scaleTotal = computed(() => Math.max(1000, timelineTotal.value));

/** 播放进度百分比 */
const playheadPercent = computed(() => {
  if (timelineTotal.value <= 0) return 0;
  return Math.max(0, Math.min(100, (store.timelineTime / scaleTotal.value) * 100));
});

/** 判断片段是否无限循环 */
function clipInfinite(clip: AnimationClip): boolean {
  return clip.repeat < 0;
}

/** 关键帧数量提示 */
function clipKeyText(clip: AnimationClip): string {
  return `${clip.keyframes.length} 帧 · ${Math.round(clip.duration)}ms`;
}

/** 轨道块的左偏移与宽度（百分比） */
function clipStyle(item: ScheduledClip): Record<string, string> {
  const left = (item.start / scaleTotal.value) * 100;
  const duration = clipInfinite(item.clip) ? Math.min(item.clip.duration, 2000) : item.end - item.start;
  const width = Math.max(1.2, (Math.max(60, duration) / scaleTotal.value) * 100);
  return { left: `${Math.min(98, left)}%`, width: `${Math.min(100 - left, width)}%` };
}

/** 按总时长生成刻度线 */
const rulerTicks = computed(() => {
  const total = scaleTotal.value;
  const targetCount = 8;
  const rawStep = total / targetCount;
  const magnitude = Math.pow(10, Math.floor(Math.log10(Math.max(1, rawStep))));
  const candidates = [1, 2, 2.5, 5, 10].map((n) => n * magnitude);
  const step = candidates.find((value) => value >= rawStep) ?? candidates[candidates.length - 1];
  const ticks: { ms: number; left: string }[] = [];
  for (let ms = 0; ms <= total + 1; ms += step) {
    ticks.push({ ms: Math.round(ms), left: `${(ms / total) * 100}%` });
  }
  return ticks;
});

const hoverClip = ref<{ title: string; sub: string; left: number } | null>(null);

function showClipTip(event: MouseEvent, clip: AnimationClip, item: ScheduledClip): void {
  const rect = trackAreaEl.value?.getBoundingClientRect();
  if (!rect) return;
  hoverClip.value = {
    title: clip.name,
    sub: `${formatMs(item.start)} 开始 · ${clipInfinite(clip) ? '循环播放' : `持续 ${Math.round(clip.duration * Math.max(1, Math.floor(clip.repeat) + 1))}ms`}`,
    left: Math.min(rect.width - 160, Math.max(8, event.clientX - rect.left)),
  };
}

function hideClipTip(): void {
  hoverClip.value = null;
}

/** 将指针位置换算为时间并定位（与播放头一致，扣除左侧标签列与右侧留白） */
function seekByClientX(clientX: number): void {
  const el = trackAreaEl.value;
  if (!el || timelineTotal.value <= 0) return;
  const rect = el.getBoundingClientRect();
  const labelW = parseFloat(getComputedStyle(el).getPropertyValue('--tl-label-w')) || 0;
  const innerW = el.clientWidth;
  const left = rect.left + el.clientLeft + labelW;
  const width = Math.max(1, innerW - labelW - 12);
  const ratio = Math.max(0, Math.min(1, (clientX - left) / width));
  store.seekTimeline(ratio * scaleTotal.value);
}

/** 在时间轨上按下并拖动定位 */
function onTrackPointerDown(event: PointerEvent): void {
  const target = event.target as HTMLElement;
  if (target.closest('.clip-chip')) return;
  if (timelineTotal.value <= 0) return;
  event.preventDefault();
  scrubbing.value = true;
  seekByClientX(event.clientX);
  const move = (e: PointerEvent): void => {
    if (scrubbing.value) seekByClientX(e.clientX);
  };
  const up = (): void => {
    scrubbing.value = false;
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}

/** 点击入场片段：定位到片段起点 */
function onClipClick(item: ScheduledClip): void {
  store.seekTimeline(item.start);
}

/** 点击触发式片段：在画布预览该片段（再次点击停止） */
function onTriggerClip(nodeId: string, clipId: string): void {
  const current = store.clipPreview;
  if (current && current.nodeId === nodeId && current.clipId === clipId) {
    store.stopClipPreview();
    return;
  }
  if (store.timelineMode !== 'idle') store.stopTimeline();
  store.previewClip(nodeId, clipId);
}

function isPreviewing(nodeId: string, clipId: string): boolean {
  const current = store.clipPreview;
  return !!current && current.nodeId === nodeId && current.clipId === clipId;
}

const TRIGGER_LABELS: Record<string, string> = {
  click: '点击',
  hover: '悬停',
  manual: '手动',
  enter: '入场',
};

const NODE_TYPE_ICONS: Record<NodeType, string> = {
  text: 'text',
  shape: 'shapes',
  image: 'image',
  icon: 'target',
  button: 'cursor',
  chart: 'chartBar',
  table: 'grid',
  progress: 'chartLine',
  hotspot: 'target',
  flipCard: 'refresh',
  quizChoice: 'check',
  tabs: 'blocks',
  timer: 'clock',
  effect: 'sparkles',
  group: 'group',
  stepper: 'list',
  slider: 'settings',
  codeBlock: 'file',
  fillBlank: 'edit',
  sortable: 'drag',
  matching: 'link',
};
</script>

<template>
  <section class="timeline-panel" aria-label="动画时间线">
    <div class="tl-bar">
      <div class="tl-bar-left">
        <span class="tl-title">
          <UiIcon name="chartBar" :size="15" />
          <span>时间线</span>
        </span>
        <div class="tl-play-controls">
          <button
            type="button"
            class="tl-ctrl-btn tl-play"
            :class="{ 'is-playing': store.timelineMode === 'play' }"
            :disabled="timelineTotal <= 0"
            :title="store.timelineMode === 'play' ? '暂停' : '播放页面入场动画'"
            :aria-label="store.timelineMode === 'play' ? '暂停' : '播放'"
            @click="store.timelineMode === 'play' ? store.pauseTimeline() : store.playTimeline()"
          >
            <UiIcon :name="store.timelineMode === 'play' ? 'pause' : 'play'" :size="15" />
          </button>
          <button
            type="button"
            class="tl-ctrl-btn"
            :disabled="timelineTotal <= 0 || (store.timelineMode === 'idle' && store.timelineTime === 0)"
            title="停止并恢复初始外观"
            aria-label="停止"
            @click="store.stopTimeline()"
          >
            <UiIcon name="stop" :size="14" />
          </button>
        </div>
        <span class="tl-time mono">{{ formatMs(store.timelineTime) }} / {{ formatMs(timelineTotal) }}</span>
        <span class="tl-mode" :class="`mode-${store.timelineMode}`">
          {{ store.timelineMode === 'play' ? '播放中' : store.timelineMode === 'seek' ? '定位预览' : timelineTotal > 0 ? '就绪' : '无入场动画' }}
        </span>
      </div>
      <div class="tl-bar-right">
        <span v-if="store.clipPreview" class="tl-preview-flag">
          <UiIcon name="play" :size="12" />
          <span>正在预览片段</span>
          <button type="button" @click="store.stopClipPreview()">停止</button>
        </span>
        <button type="button" class="tl-close" title="收起时间线" aria-label="收起时间线" @click="store.toggleTimeline()">
          <UiIcon name="chevronDown" :size="16" />
        </button>
      </div>
    </div>

    <div v-if="timelineTotal <= 0 && store.nonEnterClips.length === 0" class="tl-empty">
      <UiIcon name="sparkles" :size="16" />
      <span>当前页面还没有动画片段。选中元素后，在右侧「动画」面板添加预设即可在时间线上看到排布。</span>
    </div>

    <div v-else ref="trackAreaEl" class="tl-content">
      <!-- 入场动画时间轨 -->
      <div v-if="enterTracks.length > 0" class="tl-tracks-wrap">
        <div class="tl-head-row tl-ruler-row">
          <div class="tl-label-col">入场动画</div>
          <div class="tl-track-col tl-ruler" @pointerdown="onTrackPointerDown">
            <div v-for="tick in rulerTicks" :key="tick.ms" class="tl-tick" :style="{ left: tick.left }">
              <span class="tl-tick-label">{{ (tick.ms / 1000).toFixed(tick.ms % 1000 === 0 ? 0 : 1) }}s</span>
            </div>
            <div
              v-if="store.timelineMode !== 'idle' || store.timelineTime > 0"
              class="tl-playhead-cap"
              :style="{ left: `${playheadPercent}%` }"
            ></div>
          </div>
        </div>
        <div class="tl-tracks-body" @pointerdown="onTrackPointerDown">
          <div v-for="track in enterTracks" :key="track.nodeId" class="tl-track-row">
            <div class="tl-label-col" :title="track.nodeName">
              <UiIcon :name="NODE_TYPE_ICONS[track.nodeType]" :size="13" />
              <span class="ellipsis">{{ track.nodeName }}</span>
            </div>
            <div class="tl-track-col tl-lane">
              <div class="tl-lane-bg"></div>
              <div
                v-for="item in track.items"
                :key="item.clip.id"
                class="clip-chip chip-enter"
                :class="{ 'is-infinite': item.infinite }"
                :style="clipStyle(item)"
                :title="`${item.clip.name} · ${clipKeyText(item.clip)}`"
                @click.stop="onClipClick(item)"
                @mousemove="showClipTip($event, item.clip, item)"
                @mouseleave="hideClipTip"
              >
                <span class="clip-label ellipsis">{{ item.clip.name }}</span>
              </div>
            </div>
          </div>
          <div v-if="store.timelineMode !== 'idle' || store.timelineTime > 0" class="tl-playhead-line" :style="{ left: `calc(var(--tl-label-w) + (100% - var(--tl-label-w) - 12px) * ${playheadPercent / 100})` }">
            <span class="tl-playhead-knob"></span>
          </div>
        </div>
        <div v-if="hoverClip" class="tl-clip-tip" :style="{ left: `${hoverClip.left}px` }">
          <strong>{{ hoverClip.title }}</strong>
          <span>{{ hoverClip.sub }}</span>
        </div>
      </div>

      <!-- 触发式片段 -->
      <div v-if="store.nonEnterClips.length > 0" class="tl-triggers">
        <div class="tl-triggers-title">触发式片段（点击可在画布单独预览）</div>
        <div class="tl-trigger-list">
          <button
            v-for="item in store.nonEnterClips"
            :key="`${item.nodeId}:${item.clip.id}`"
            type="button"
            class="trigger-chip"
            :class="[`trigger-${item.clip.trigger}`, { 'is-active': isPreviewing(item.nodeId, item.clip.id), 'is-disabled': !item.clip.enabled }]"
            :title="`${item.nodeName} · ${item.clip.name}（${Math.round(item.clip.duration)}ms）`"
            @click="onTriggerClip(item.nodeId, item.clip.id)"
          >
            <span class="trigger-tag">{{ TRIGGER_LABELS[item.clip.trigger] ?? item.clip.trigger }}</span>
            <span class="trigger-node ellipsis">{{ item.nodeName }}</span>
            <span class="trigger-clip ellipsis">{{ item.clip.name }}</span>
            <UiIcon :name="isPreviewing(item.nodeId, item.clip.id) ? 'stop' : 'play'" :size="11" />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.timeline-panel {
  --tl-label-w: 168px;
  flex: none;
  height: 218px;
  display: flex;
  flex-direction: column;
  background: #0f2624;
  color: #dfece9;
  border-top: 1px solid #1e3f3b;
  position: relative;
  z-index: 10;
}
.tl-bar {
  height: 38px;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 10px 0 14px;
  background: #0c201e;
  border-bottom: 1px solid #1c3a36;
}
.tl-bar-left {
  display: flex;
  align-items: center;
}
.tl-title {
  display: inline-flex;
  align-items: center;
  font-size: 12.5px;
  font-weight: 600;
  color: #eef6f4;
  margin-right: 14px;
}
.tl-title .ui-icon {
  margin-right: 6px;
  color: var(--gold);
}
.tl-play-controls {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.07);
  margin-right: 12px;
}
.tl-ctrl-btn {
  width: 28px;
  height: 24px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: #cfe3de;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: background 0.14s ease, color 0.14s ease;
}
.tl-ctrl-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
}
.tl-ctrl-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.tl-ctrl-btn.is-playing {
  background: var(--gold);
  color: #2a1c00;
}
.tl-time {
  font-size: 12px;
  color: #b9d3cd;
  margin-right: 10px;
  min-width: 108px;
}
.tl-mode {
  height: 20px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 10.5px;
  display: inline-flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.08);
  color: #a9c5bf;
}
.tl-mode.mode-play {
  background: rgba(244, 183, 64, 0.22);
  color: #ffd37a;
}
.tl-mode.mode-seek {
  background: rgba(95, 211, 196, 0.18);
  color: #93e7db;
}
.tl-bar-right {
  display: flex;
  align-items: center;
}
.tl-preview-flag {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 4px 0 9px;
  border-radius: 999px;
  background: rgba(255, 122, 89, 0.2);
  color: #ffc4b3;
  font-size: 11px;
  margin-right: 8px;
}
.tl-preview-flag .ui-icon {
  margin-right: 4px;
}
.tl-preview-flag button {
  margin-left: 6px;
  height: 18px;
  padding: 0 7px;
  border: none;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
  font-size: 10.5px;
  cursor: pointer;
}
.tl-preview-flag button:hover {
  background: rgba(255, 255, 255, 0.28);
}
.tl-close {
  width: 28px;
  height: 26px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #a9c5bf;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.tl-close:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}
.tl-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 30px;
  font-size: 12.5px;
  color: #8faaa4;
  line-height: 1.6;
}
.tl-empty .ui-icon {
  margin-right: 8px;
  color: var(--gold);
  flex: none;
}
.tl-content {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}
.tl-tracks-wrap {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.tl-head-row {
  display: flex;
  height: 26px;
  flex: none;
  border-bottom: 1px solid #1c3a36;
  background: #0d2321;
}
.tl-tracks-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  position: relative;
  cursor: col-resize;
}
.tl-label-col {
  width: var(--tl-label-w);
  flex: none;
  display: flex;
  align-items: center;
  padding: 0 10px 0 14px;
  font-size: 12px;
  color: #cfe3de;
  border-right: 1px solid #1c3a36;
  overflow: hidden;
}
.tl-label-col .ui-icon {
  flex: none;
  margin-right: 6px;
  color: #7fb3aa;
}
.tl-label-col .ellipsis {
  min-width: 0;
}
.tl-head-row .tl-label-col {
  font-size: 11px;
  color: #8faaa4;
  letter-spacing: 0.04em;
}
.tl-track-col {
  flex: 1;
  position: relative;
  min-width: 0;
  margin-right: 12px;
}
.tl-ruler {
  cursor: pointer;
  background: repeating-linear-gradient(to right, rgba(255, 255, 255, 0.05) 0 1px, transparent 1px 100%);
}
.tl-tick {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background: rgba(255, 255, 255, 0.16);
}
.tl-tick-label {
  position: absolute;
  left: 4px;
  top: 6px;
  font-family: var(--font-mono);
  font-size: 10px;
  color: #8faaa4;
  white-space: nowrap;
}
.tl-track-row {
  display: flex;
  height: 34px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}
.tl-track-row:hover .tl-label-col {
  background: rgba(255, 255, 255, 0.04);
}
.tl-lane {
  display: flex;
  align-items: center;
}
.tl-lane-bg {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 1px;
  background: rgba(255, 255, 255, 0.08);
}
.clip-chip {
  position: absolute;
  top: 7px;
  height: 20px;
  border-radius: 5px;
  display: flex;
  align-items: center;
  padding: 0 7px;
  font-size: 10.5px;
  cursor: pointer;
  overflow: hidden;
  transition: filter 0.12s ease, transform 0.12s ease;
  z-index: 1;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.14);
}
.clip-chip:hover {
  filter: brightness(1.16);
  z-index: 2;
}
.clip-enter {
  background: linear-gradient(90deg, #c98f17, #f4b740);
  color: #2a1c00;
  font-weight: 600;
}
.clip-enter.is-infinite {
  background: repeating-linear-gradient(110deg, #d9a02a 0 8px, #f4b740 8px 16px);
}
.clip-label {
  pointer-events: none;
}
.tl-playhead-line {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  margin-left: -1px;
  background: #ff7a59;
  pointer-events: none;
  z-index: 5;
  box-shadow: 0 0 8px rgba(255, 122, 89, 0.6);
}
.tl-playhead-knob {
  position: absolute;
  left: -5px;
  top: 0;
  width: 12px;
  height: 12px;
  border-radius: 2px 2px 50% 50%;
  background: #ff7a59;
}
.tl-playhead-cap {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  margin-left: -1px;
  background: #ff7a59;
  z-index: 4;
  pointer-events: none;
}
.tl-clip-tip {
  position: absolute;
  top: 28px;
  z-index: 8;
  display: flex;
  flex-direction: column;
  padding: 6px 9px;
  border-radius: 7px;
  background: #f4f8f6;
  color: #16211f;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.35);
  pointer-events: none;
  max-width: 240px;
}
.tl-clip-tip strong {
  font-size: 11.5px;
  font-weight: 700;
}
.tl-clip-tip span {
  font-size: 10.5px;
  color: #5b6b67;
  margin-top: 1px;
}
.tl-triggers {
  flex: none;
  max-height: 78px;
  overflow-y: auto;
  padding: 6px 14px 8px;
  border-top: 1px solid #1c3a36;
  background: #0d2321;
}
.tl-triggers-title {
  font-size: 10.5px;
  color: #8faaa4;
  margin-bottom: 5px;
  letter-spacing: 0.03em;
}
.tl-trigger-list {
  display: flex;
  flex-wrap: wrap;
}
.trigger-chip {
  display: inline-flex;
  align-items: center;
  height: 24px;
  max-width: 250px;
  padding: 0 8px 0 3px;
  margin: 0 6px 5px 0;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.05);
  color: #dfece9;
  font-size: 11px;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease;
}
.trigger-chip:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.24);
}
.trigger-chip.is-active {
  border-color: var(--gold);
  background: rgba(244, 183, 64, 0.18);
}
.trigger-chip.is-disabled {
  opacity: 0.5;
}
.trigger-tag {
  flex: none;
  height: 18px;
  padding: 0 6px;
  margin-right: 6px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  font-size: 10px;
  font-weight: 700;
}
.trigger-click .trigger-tag {
  background: rgba(255, 122, 89, 0.28);
  color: #ffc4b3;
}
.trigger-hover .trigger-tag {
  background: rgba(95, 211, 196, 0.24);
  color: #9ee9df;
}
.trigger-manual .trigger-tag {
  background: rgba(110, 139, 255, 0.28);
  color: #c3d0ff;
}
.trigger-node {
  max-width: 84px;
  color: #a9c5bf;
  margin-right: 6px;
}
.trigger-clip {
  max-width: 110px;
  color: #eef6f4;
  margin-right: 6px;
}
.trigger-chip .ui-icon {
  flex: none;
  color: #9ee9df;
}
</style>
