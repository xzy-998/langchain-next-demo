<script setup lang="ts">
/**
 * 底部时间线：按时间轴展示页面入场动画的排布与总时长，支持播放、暂停、停止与拖拽定位；
 * 入场片段可左右拖动调整延迟、拖动右侧手柄调整时长，触发式片段点击即可在画布上单独预览。
 */
import { computed, onBeforeUnmount, ref } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import { formatMs } from '@/shared/format';
import { nodeDisplayName } from '@/shared/nodeLabel';
import type { ScheduledClip } from '@/shared/animation';
import type { AnimationClip, NodeType } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const store = useEditorStore();

const trackAreaEl = ref<HTMLDivElement | null>(null);
const scrubbing = ref(false);

/** 同一轨道内的时间线片段，lane 为纵向堆叠层号（重叠片段自动分行显示） */
interface TrackClip extends ScheduledClip {
  lane: number;
}

interface EnterTrack {
  nodeId: string;
  nodeName: string;
  nodeType: NodeType;
  items: TrackClip[];
  /** 轨道高度：基础 34px，每增加一层重叠片段增加 24px */
  height: number;
}

/** 按节点归并入场片段，生成每条轨道，并将时间重叠的片段分配到不同纵向层 */
const enterTracks = computed<EnterTrack[]>(() => {
  const map = new Map<string, EnterTrack>();
  for (const item of store.scheduleItems) {
    const existing = map.get(item.nodeId);
    const node = store.findNodeInPage(item.nodeId);
    if (existing) {
      existing.items.push({ ...item, lane: 0 });
    } else {
      map.set(item.nodeId, {
        nodeId: item.nodeId,
        nodeName: node ? nodeDisplayName(node) : item.nodeName || '未命名节点',
        nodeType: node?.type ?? 'shape',
        items: [{ ...item, lane: 0 }],
        height: 34,
      });
    }
  }
  for (const track of map.values()) {
    const sorted = [...track.items].sort((a, b) => a.start - b.start);
    const laneEnds: number[] = [];
    for (const item of sorted) {
      let lane = laneEnds.findIndex((end) => end <= item.start + 0.001);
      if (lane < 0) {
        lane = laneEnds.length;
        laneEnds.push(item.end);
      } else {
        laneEnds[lane] = item.end;
      }
      item.lane = lane;
    }
    track.height = 34 + Math.max(0, laneEnds.length - 1) * 24;
  }
  return Array.from(map.values());
});

/** 当前选中的节点 id 集合：用于在时间线轨道行高亮画布 / 图层面板里选中的元素 */
const selectedNodeSet = computed(() => new Set(store.selectedIds));

/** 入场片段总数：顶栏上下文统计用 */
const clipCount = computed(() => enterTracks.value.reduce((sum, track) => sum + track.items.length, 0));

/** 时间线总时长（至少 1000ms 便于拖拽定位） */
const timelineTotal = computed(() => Math.max(0, store.timelineDuration));
const scaleTotal = computed(() => Math.max(1000, timelineTotal.value));

// 拖动片段时冻结时间轴比例，避免总时长变化导致刻度与指针错位
const dragScaleTotal = ref<number | null>(null);
const activeScaleTotal = computed(() => dragScaleTotal.value ?? scaleTotal.value);

/** 播放进度百分比 */
const playheadPercent = computed(() => {
  if (timelineTotal.value <= 0) return 0;
  return Math.max(0, Math.min(100, (store.timelineTime / activeScaleTotal.value) * 100));
});

/** 触发式片段所属节点的显示名称，默认名称按内容补充摘要 */
function triggerNodeName(item: { nodeId: string; nodeName: string }): string {
  const node = store.findNodeInPage(item.nodeId);
  return node ? nodeDisplayName(node) : item.nodeName || '未命名节点';
}

/** 判断片段是否无限循环 */
function clipInfinite(clip: AnimationClip): boolean {
  return clip.repeat < 0;
}

/** 关键帧数量提示：durationMs 缺省取片段存储时长 */
function clipKeyText(clip: AnimationClip, durationMs = clip.duration): string {
  return `${clip.keyframes.length} 帧 · ${Math.round(durationMs)}ms`;
}

/** 读取片段在项目里的存储时长：beat 编排下 item.clip 是钳制后的浅拷贝，展示与微调以原片段为准 */
function storedDuration(item: ScheduledClip): number {
  return findStoredClip(item.nodeId, item.clip.id)?.duration ?? item.clip.duration;
}

/** 读取片段在项目里的存储延迟：beat 编排下浅拷贝的 delay 恒为 0，展示与微调以原片段为准 */
function storedDelay(item: ScheduledClip): number {
  return findStoredClip(item.nodeId, item.clip.id)?.delay ?? item.clip.delay;
}

/**
 * 循环片段（repeat < 0）的周期时长标尺：取所有入场循环片段的最大周期，向上取整到
 * 1 / 1.5 / 2 / 3 / 5 / 7.5 / 10 档的整十倍，并留出余量，保证拖动时长时片段条宽度始终有可见变化
 */
const loopScale = computed(() => {
  let maxDuration = 1000;
  for (const item of store.scheduleItems) {
    if (item.infinite) maxDuration = Math.max(maxDuration, item.clip.duration);
  }
  const target = maxDuration * 1.15;
  const magnitude = Math.pow(10, Math.floor(Math.log10(target)));
  const candidates = [1, 1.5, 2, 3, 5, 7.5, 10].map((factor) => factor * magnitude);
  return candidates.find((value) => value >= target) ?? 10 * magnitude;
});

/** 拖动循环片段时冻结周期标尺，避免拖动过程中标尺跳档导致手柄与指针错位 */
const dragLoopScale = ref<number | null>(null);
const activeLoopScale = computed(() => dragLoopScale.value ?? loopScale.value);

/** 轨道块的左偏移与宽度（百分比）：普通片段按时间轴总时长换算，循环片段按周期标尺换算 */
function clipStyle(item: ScheduledClip): Record<string, string> {
  const total = activeScaleTotal.value;
  const left = Math.max(0, Math.min(98, (item.start / total) * 100));
  const width = clipInfinite(item.clip)
    ? Math.max(4, (Math.max(40, item.clip.duration) / activeLoopScale.value) * 100)
    : Math.max(1.2, (Math.max(60, item.end - item.start) / total) * 100);
  return { left: `${left}%`, width: `${Math.min(100 - left, width)}%` };
}

/** 按总时长生成刻度线：整秒为主刻度，末刻度标记 last 便于右对齐避免被裁切 */
const rulerTicks = computed(() => {
  const total = activeScaleTotal.value;
  const targetCount = 8;
  const rawStep = total / targetCount;
  const magnitude = Math.pow(10, Math.floor(Math.log10(Math.max(1, rawStep))));
  const candidates = [1, 2, 2.5, 5, 10].map((n) => n * magnitude);
  const step = candidates.find((value) => value >= rawStep) ?? candidates[candidates.length - 1];
  const ticks: { ms: number; left: string; label: string; major: boolean; last: boolean }[] = [];
  for (let ms = 0; ms <= total + 0.5; ms += step) {
    const rounded = Math.round(ms);
    const seconds = rounded / 1000;
    const decimals = rounded % 1000 === 0 ? 0 : rounded % 100 === 0 ? 1 : 2;
    const fixed = seconds.toFixed(decimals).replace(/\.?0+$/, '') || '0';
    ticks.push({ ms: rounded, left: `${(ms / total) * 100}%`, label: `${fixed}s`, major: rounded % 1000 === 0, last: false });
  }
  if (ticks.length > 0) ticks[ticks.length - 1].last = true;
  return ticks;
});

const hoverClip = ref<{ title: string; sub: string; left: number } | null>(null);

type ClipDragKind = 'move' | 'resize';

interface ClipDragSession {
  kind: ClipDragKind;
  nodeId: string;
  clipId: string;
  chipEl: HTMLElement;
  start: number;
  startClientX: number;
  startDelay: number;
  startDuration: number;
  msPerPx: number;
  started: boolean;
}

// 当前拖动中的入场片段（用于高亮与状态判断）
const clipDrag = ref<{ nodeId: string; clipId: string; kind: ClipDragKind } | null>(null);
let activeDrag: ClipDragSession | null = null;
let suppressClickUntil = 0;

const draggingClipKey = computed(() => (clipDrag.value ? `${clipDrag.value.nodeId}:${clipDrag.value.clipId}` : ''));

function showClipTip(event: MouseEvent, clip: AnimationClip, item: ScheduledClip): void {
  if (activeDrag) return;
  const rect = trackAreaEl.value?.getBoundingClientRect();
  if (!rect) return;
  hoverClip.value = {
    title: clip.name,
    sub: `${formatMs(item.start)} 开始 · ${clipInfinite(clip) ? `循环播放 · 周期 ${Math.round(storedDuration(item))}ms` : `持续 ${Math.round(storedDuration(item) * Math.max(1, Math.floor(clip.repeat) + 1))}ms`}`,
    left: Math.max(8, Math.min(Math.max(8, rect.width - 248), event.clientX - rect.left)),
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

/** 在时间轨上按下并拖动定位：仅响应标尺与泳道，忽略名称列、滚动条与片段本体 */
function onTrackPointerDown(event: PointerEvent): void {
  const target = event.target as HTMLElement;
  if (target.closest('.clip-chip')) return;
  if (!target.closest('.tl-ruler') && !target.closest('.tl-lane')) return;
  if (timelineTotal.value <= 0) return;
  event.preventDefault();
  scrubbing.value = true;
  seekByClientX(event.clientX);
  const move = (e: PointerEvent): void => {
    if (scrubbing.value) seekByClientX(e.clientX);
  };
  const finish = (): void => {
    scrubbing.value = false;
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', finish);
    window.removeEventListener('pointercancel', finish);
    window.removeEventListener('blur', finish);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', finish);
  window.addEventListener('pointercancel', finish);
  window.addEventListener('blur', finish);
}

/** 阻止拖动片段时选中页面文字 */
function preventSelectStart(event: Event): void {
  event.preventDefault();
}

/** 清理片段拖动的窗口监听与临时状态 */
function clearClipDrag(): void {
  window.removeEventListener('pointermove', onClipDragMove);
  window.removeEventListener('pointerup', onClipDragEnd);
  window.removeEventListener('pointercancel', onClipDragCancel);
  window.removeEventListener('selectstart', preventSelectStart);
  activeDrag = null;
  clipDrag.value = null;
  dragScaleTotal.value = null;
  dragLoopScale.value = null;
}

/** 查找当前页上片段对应的存储对象：beat 编排下 scheduleItems 中的 clip 是浅拷贝，编辑必须写回原片段 */
function findStoredClip(nodeId: string, clipId: string): AnimationClip | null {
  const node = store.findNodeInPage(nodeId);
  if (!node) return null;
  return node.animations.find((clip) => clip.id === clipId) ?? null;
}

/** 片段主体或右侧手柄按下：记录起点，准备拖动延迟或时长 */
function onClipPointerDown(event: PointerEvent, item: ScheduledClip, kind: ClipDragKind): void {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  if (item.clip.trigger !== 'enter') return;
  const target = event.currentTarget as HTMLElement;
  const lane = target.closest('.tl-lane') as HTMLElement | null;
  if (!lane) return;
  const laneWidth = lane.clientWidth || lane.getBoundingClientRect().width || 300;
  event.stopPropagation();
  event.preventDefault();
  suppressClickUntil = 0;
  hoverClip.value = null;
  // 以存储片段为拖动基准（beat 编排下浅拷贝的 delay 恒为 0、duration 为钳制值）
  const stored = findStoredClip(item.nodeId, item.clip.id) ?? item.clip;
  activeDrag = {
    kind,
    nodeId: item.nodeId,
    clipId: item.clip.id,
    chipEl: (target.closest('.clip-chip') as HTMLElement | null) ?? target,
    start: item.start,
    startClientX: event.clientX,
    startDelay: stored.delay,
    startDuration: stored.duration,
    // 循环片段的片段条按周期标尺换算，拖动比例与之匹配，指针位移与片段条宽度变化一一对应
    msPerPx: (item.infinite ? loopScale.value : scaleTotal.value) / laneWidth,
    started: false,
  };
  clipDrag.value = { nodeId: item.nodeId, clipId: item.clip.id, kind };
  window.addEventListener('pointermove', onClipDragMove);
  window.addEventListener('pointerup', onClipDragEnd);
  window.addEventListener('pointercancel', onClipDragCancel);
  window.addEventListener('selectstart', preventSelectStart);
}

/** 拖动中：按初始时间轴比例换算水平位移，实时更新延迟或时长 */
function onClipDragMove(event: PointerEvent): void {
  const drag = activeDrag;
  if (!drag) return;
  const dx = event.clientX - drag.startClientX;
  if (!drag.started) {
    if (Math.abs(dx) < 3) return;
    drag.started = true;
    // 冻结时间轴与循环周期比例，使片段在总时长变化时仍与指针同步
    dragScaleTotal.value = scaleTotal.value;
    dragLoopScale.value = loopScale.value;
    hoverClip.value = null;
    store.beginGesture(drag.kind === 'move' ? '拖动调整入场延迟' : '拖动调整片段时长');
  }
  // 写回存储片段：手势快照由 beginGesture / endGesture 记录，拖动过程中的直接修改会被合并成一步撤销
  const target = findStoredClip(drag.nodeId, drag.clipId);
  if (!target) return;
  const deltaMs = dx * drag.msPerPx;
  if (drag.kind === 'move') {
    target.delay = Math.max(0, Math.min(60000, Math.round(drag.startDelay + deltaMs)));
  } else {
    target.duration = Math.max(40, Math.min(120000, Math.round(drag.startDuration + deltaMs)));
  }
}

/** 松开片段：完成手势并记录一步撤销；未拖动时按点击定位片段起点 */
function onClipDragEnd(event: PointerEvent): void {
  const drag = activeDrag;
  if (!drag) return;
  if (drag.started) {
    store.endGesture();
    suppressClickUntil = Date.now() + 400;
  } else if (drag.kind === 'move' && drag.chipEl.contains(event.target instanceof Node ? event.target : null)) {
    store.seekTimeline(drag.start);
    suppressClickUntil = Date.now() + 400;
  }
  clearClipDrag();
}

/** 时间线片段键盘操作：Enter/空格定位预览，方向键调整延迟（Shift 加大步长），手柄上方向键调整时长 */
function onClipKeydown(event: KeyboardEvent, item: ScheduledClip, kind: ClipDragKind): void {
  const clip = item.clip;
  if (clip.trigger !== 'enter') return;
  // 方向键微调同样以存储片段当前值为基准，避免 beat 编排下从钳制/归零后的副本值起算
  const stored = findStoredClip(item.nodeId, clip.id) ?? clip;
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (kind === 'move') onClipClick(item);
    return;
  }
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  event.stopPropagation();
  const dir = event.key === 'ArrowLeft' ? -1 : 1;
  // 与延迟/时长输入框的 50ms 步长保持一致，Shift 时步长放大 10 倍
  const step = event.shiftKey ? 500 : 50;
  if (kind === 'resize') {
    const next = Math.max(40, Math.min(120000, Math.round(stored.duration + dir * step)));
    if (next === stored.duration) return;
    store.updateClip(item.nodeId, clip.id, '调整片段时长', (target) => {
      target.duration = next;
    }, { coalesce: true });
  } else {
    const next = Math.max(0, Math.min(60000, Math.round(stored.delay + dir * step)));
    if (next === stored.delay) return;
    store.updateClip(item.nodeId, clip.id, '调整入场延迟', (target) => {
      target.delay = next;
    }, { coalesce: true });
  }
}

/** 取消片段拖动：恢复拖动前文档 */
function onClipDragCancel(): void {
  const drag = activeDrag;
  if (!drag) return;
  if (drag.started) {
    store.cancelGesture();
    suppressClickUntil = Date.now() + 400;
  }
  clearClipDrag();
}

/** 点击入场片段：拖动后的点击忽略，否则定位到片段起点 */
function onClipClick(item: ScheduledClip): void {
  if (Date.now() < suppressClickUntil) return;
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

// 组件卸载时清理未结束的片段拖动
onBeforeUnmount(() => {
  const drag = activeDrag;
  clearClipDrag();
  if (drag?.started) store.cancelGesture();
});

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
  drawBoard: 'edit',
  gameShell: 'rocket',
};
</script>

<template>
  <section class="timeline-panel" :class="{ 'is-scrubbing': scrubbing }" aria-label="动画时间线">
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
        <!-- 当前页上下文与片段统计 -->
        <span class="tl-scope" title="当前页与片段统计">
          <UiIcon name="pages" :size="12" />
          <span>第 {{ store.pageIndex + 1 }} / {{ store.pages.length }} 页</span>
          <em>{{ enterTracks.length }} 轨 · {{ clipCount }} 片段</em>
        </span>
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
      <UiIcon name="sparkles" :size="18" />
      <div class="tl-empty-text">
        <strong>还没有动画片段</strong>
        <span>当前页面还没有动画片段。选中元素后，在右侧「动画」面板添加预设即可在时间线上看到排布；添加后可左右拖动片段调整延迟，拖动片段右侧手柄调整时长。</span>
      </div>
    </div>

    <div v-else ref="trackAreaEl" class="tl-content">
      <!-- 入场动画时间轨 -->
      <div v-if="enterTracks.length > 0" class="tl-tracks-wrap">
        <div class="tl-head-row tl-ruler-row">
          <div class="tl-label-col">
            <span>入场动画</span>
            <span class="tl-drag-hint" title="左右拖动片段可调整延迟，拖动片段右侧手柄可调整时长">可拖动延迟/时长</span>
          </div>
          <div class="tl-track-col tl-ruler" @pointerdown="onTrackPointerDown">
            <div v-for="tick in rulerTicks" :key="tick.ms" class="tl-tick" :class="{ 'is-major': tick.major, 'is-last': tick.last }" :style="{ left: tick.left }">
              <span class="tl-tick-label">{{ tick.label }}</span>
            </div>
            <div
              v-if="store.timelineMode !== 'idle' || store.timelineTime > 0"
              class="tl-playhead-cap"
              :style="{ left: `${playheadPercent}%` }"
            ></div>
          </div>
        </div>
        <div class="tl-tracks-body" @pointerdown="onTrackPointerDown">
          <div v-for="track in enterTracks" :key="track.nodeId" class="tl-track-row" :class="{ 'is-selected': selectedNodeSet.has(track.nodeId) }" :style="{ height: `${track.height}px` }">
            <div class="tl-label-col" :title="track.nodeName" @click.stop="store.select([track.nodeId])">
              <UiIcon :name="NODE_TYPE_ICONS[track.nodeType]" :size="13" />
              <span class="ellipsis">{{ track.nodeName }}</span>
              <em v-if="track.items.length > 1" class="tl-track-count">{{ track.items.length }}</em>
            </div>
            <div class="tl-track-col tl-lane">
              <!-- 泳道纵向刻度线：与标尺刻度对齐，便于跨轨对时 -->
              <span v-for="tick in rulerTicks" :key="`grid-${tick.ms}`" class="tl-lane-tick" :class="{ 'is-major': tick.major }" :style="{ left: tick.left }" aria-hidden="true"></span>
              <div class="tl-lane-bg"></div>
              <div
                v-for="item in track.items"
                :key="item.clip.id"
                class="clip-chip clip-enter"
                tabindex="0"
                role="button"
                :aria-label="`${item.clip.name}，开始 ${formatMs(item.start)}，延迟 ${Math.round(storedDelay(item))} 毫秒，持续 ${Math.round(storedDuration(item))} 毫秒；左右方向键调整延迟，Shift 步长加大；聚焦右侧手柄可调整时长`"
                :class="{ 'is-infinite': item.infinite, 'is-dragging': draggingClipKey === `${item.nodeId}:${item.clip.id}`, 'is-current': store.timelineMode !== 'idle' && item.start <= store.timelineTime && store.timelineTime <= item.end }"
                :style="{ ...clipStyle(item), top: `${7 + item.lane * 24}px` }"
                :title="`${item.clip.name} · ${clipKeyText(item.clip, storedDuration(item))} · 拖动调整延迟，右侧手柄调整时长，聚焦后方向键微调`"
                @click.stop="onClipClick(item)"
                @pointerdown="onClipPointerDown($event, item, 'move')"
                @keydown="onClipKeydown($event, item, 'move')"
                @mousemove="showClipTip($event, item.clip, item)"
                @mouseleave="hideClipTip"
              >
                <UiIcon v-if="item.infinite" name="refresh" :size="10" class="clip-loop" />
                <span class="clip-label ellipsis">{{ item.clip.name }}</span>
                <span
                  class="clip-resize"
                  role="slider"
                  tabindex="0"
                  aria-orientation="horizontal"
                  :aria-valuemin="40"
                  :aria-valuemax="120000"
                  :aria-valuenow="Math.round(storedDuration(item))"
                  :aria-valuetext="`${Math.round(storedDuration(item))} 毫秒`"
                  :aria-label="`调整「${item.clip.name}」时长`"
                  title="拖动调整片段时长（方向键步进 50ms，Shift 步进 500ms）"
                  @pointerdown.stop.prevent="onClipPointerDown($event, item, 'resize')"
                  @click.stop
                  @keydown="onClipKeydown($event, item, 'resize')"
                ></span>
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
            :title="`${triggerNodeName(item)} · ${item.clip.name}（${Math.round(item.clip.duration)}ms）`"
            @click="onTriggerClip(item.nodeId, item.clip.id)"
          >
            <span class="trigger-tag">{{ TRIGGER_LABELS[item.clip.trigger] ?? item.clip.trigger }}</span>
            <span class="trigger-node ellipsis">{{ triggerNodeName(item) }}</span>
            <span class="trigger-clip ellipsis">{{ item.clip.name }}</span>
            <span class="trigger-dur mono">{{ Math.round(item.clip.duration) }}ms</span>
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
  /* 默认高度保证常见屏幕下可完整显示 3 条入场轨道，其余轨道在轨道区内滚动查看 */
  height: clamp(188px, 30vh, 260px);
  min-height: 0;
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
.tl-drag-hint {
  margin-left: auto;
  flex: none;
  font-size: 11px;
  color: #6f8c86;
  letter-spacing: 0;
  white-space: nowrap;
  cursor: help;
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
  font-size: 11px;
  color: #8faaa4;
  white-space: nowrap;
}
.tl-track-row {
  display: flex;
  height: 34px;
  min-height: 34px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}
.tl-track-row .tl-label-col {
  align-items: flex-start;
  padding-top: 9px;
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
  padding: 0 3px 0 7px;
  font-size: 10.5px;
  cursor: grab;
  overflow: hidden;
  transition: filter 0.12s ease, transform 0.12s ease;
  z-index: 1;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.14);
  user-select: none;
  touch-action: none;
}
.clip-chip:hover {
  filter: brightness(1.16);
  z-index: 2;
}
.clip-chip:focus-visible {
  outline: 2px solid #fff;
  outline-offset: -2px;
  z-index: 4;
}
.clip-resize:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 1px;
  background: rgba(255, 255, 255, 0.34);
}
.clip-chip.is-dragging {
  cursor: grabbing;
  filter: brightness(1.1);
  z-index: 3;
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
  flex: 1;
  min-width: 0;
}
.clip-resize {
  flex: none;
  width: 9px;
  height: 100%;
  margin-left: 2px;
  border-radius: 3px;
  background: linear-gradient(
    to right,
    transparent 0,
    transparent 2px,
    rgba(42, 28, 0, 0.28) 2px,
    rgba(42, 28, 0, 0.28) 3px,
    transparent 3px,
    transparent 5px,
    rgba(42, 28, 0, 0.28) 5px,
    rgba(42, 28, 0, 0.28) 6px,
    transparent 6px
  );
  cursor: ew-resize;
  touch-action: none;
  user-select: none;
}
.clip-resize:hover {
  background-color: rgba(42, 28, 0, 0.16);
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
  font-size: 11px;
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
/* 视觉增强与缺陷修复：入场片段金色渐变、刻度层级、选中轨道、刻线网格与深色滚动条 */
.timeline-panel {
  height: clamp(200px, 32vh, 280px);
  background: linear-gradient(180deg, #102a27, #0f2624);
}
.timeline-panel::-webkit-scrollbar,
.timeline-panel *::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
.timeline-panel ::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.18);
  border: 2px solid transparent;
  background-clip: content-box;
  border-radius: 999px;
}
.timeline-panel ::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.32);
  border: 2px solid transparent;
  background-clip: content-box;
}
.tl-bar {
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
}
.tl-bar::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(244, 183, 64, 0.35), transparent);
  pointer-events: none;
}
.tl-bar {
  position: relative;
}
.tl-scope {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  margin-right: 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  color: #cfe3de;
  font-size: 10.5px;
  white-space: nowrap;
}
.tl-scope .ui-icon {
  margin-right: 4px;
  color: var(--mint);
}
.tl-scope em {
  margin-left: 6px;
  padding-left: 6px;
  border-left: 1px solid rgba(255, 255, 255, 0.16);
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 10px;
  color: #9db5af;
}
.tl-time {
  font-variant-numeric: tabular-nums;
}
.tl-mode.mode-play::before {
  content: "";
  width: 5px;
  height: 5px;
  margin-right: 5px;
  border-radius: 50%;
  background: var(--gold);
  animation: tl-pulse 1s ease-in-out infinite;
}
@keyframes tl-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.35; transform: scale(0.8); }
}
.tl-empty-text {
  display: flex;
  flex-direction: column;
  max-width: 560px;
}
.tl-empty-text strong {
  margin-bottom: 3px;
  font-size: 13px;
  font-weight: 600;
  color: #dfece9;
}
.tl-empty-text span {
  font-size: 12px;
  line-height: 1.65;
  color: #8faaa4;
}
.tl-ruler {
  background: transparent;
}
.tl-tick.is-major {
  background: rgba(255, 255, 255, 0.24);
}
.tl-tick.is-last .tl-tick-label {
  left: auto;
  right: 4px;
}
.tl-lane-tick {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background: rgba(255, 255, 255, 0.045);
  pointer-events: none;
  z-index: 0;
}
.tl-lane-tick.is-major {
  background: rgba(255, 255, 255, 0.07);
}
.tl-lane-bg {
  z-index: 0;
}
.tl-track-row {
  transition: background-color 0.12s ease;
}
.tl-track-row:hover {
  background: rgba(255, 255, 255, 0.035);
}
.tl-track-row .tl-label-col {
  cursor: pointer;
  transition: background-color 0.12s ease, box-shadow 0.12s ease, color 0.12s ease;
}
.tl-track-row.is-selected .tl-label-col {
  background: rgba(95, 211, 196, 0.1);
  box-shadow: inset 2px 0 0 var(--mint);
  color: #eef6f4;
}
.tl-track-row.is-selected .tl-label-col .ui-icon {
  color: var(--mint);
}
.tl-track-row.is-selected .tl-lane {
  background: rgba(95, 211, 196, 0.045);
}
.tl-track-count {
  flex: none;
  margin-left: 6px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  color: #cfe3de;
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 9.5px;
}
.clip-chip {
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.24), 0 1px 2px rgba(0, 0, 0, 0.35);
  transition: filter 0.12s ease, box-shadow 0.12s ease;
}
.clip-loop {
  flex: none;
  margin-right: 3px;
  opacity: 0.72;
}
.clip-enter {
  background: linear-gradient(180deg, #ffd06a, #f4b740);
  color: #2a1c00;
  font-weight: 600;
}
.clip-enter:hover {
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.5), 0 0 10px rgba(244, 183, 64, 0.45);
}
.clip-enter.is-infinite {
  background: repeating-linear-gradient(110deg, #d9a02a 0 8px, #f4b740 8px 16px);
}
.clip-chip.is-current {
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.55), 0 0 12px rgba(244, 183, 64, 0.55);
}
.clip-chip.is-dragging {
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.65), 0 6px 16px rgba(0, 0, 0, 0.35);
}
.clip-resize {
  width: 10px;
  background: linear-gradient(
    to right,
    transparent 0,
    transparent 2px,
    rgba(42, 28, 0, 0.55) 2px,
    rgba(42, 28, 0, 0.55) 3.5px,
    transparent 3.5px,
    transparent 5.5px,
    rgba(42, 28, 0, 0.55) 5.5px,
    rgba(42, 28, 0, 0.55) 7px,
    transparent 7px
  );
}
.clip-resize:hover {
  background-color: rgba(42, 28, 0, 0.18);
}
.tl-playhead-line {
  transition: width 0.12s ease, box-shadow 0.12s ease;
}
.is-scrubbing .tl-playhead-line {
  width: 3px;
  margin-left: -1.5px;
  box-shadow: 0 0 12px rgba(255, 122, 89, 0.85);
}
.tl-playhead-cap {
  transition: left 0.05s linear;
}
.tl-tracks-body {
  cursor: default;
}
.tl-ruler,
.tl-lane {
  cursor: col-resize;
}
.tl-ruler:hover {
  background: rgba(255, 255, 255, 0.04);
}
.tl-clip-tip {
  border: 1px solid rgba(15, 46, 43, 0.12);
  animation: tl-tip-in 0.12s ease-out;
}
@keyframes tl-tip-in {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}
.clip-chip {
  cursor: grab;
}
.tl-triggers {
  padding-top: 5px;
  padding-bottom: 6px;
}
.tl-triggers-title {
  color: #9db5af;
}
.trigger-dur {
  flex: none;
  margin-right: 6px;
  font-size: 10px;
  color: #8faaa4;
}
.trigger-chip.is-disabled {
  opacity: 0.75;
  border-style: dashed;
  color: #9db5af;
}
.tl-drag-hint {
  color: #9db5af;
}
@media (max-width: 760px) {
  .timeline-panel {
    --tl-label-w: 128px;
  }
  .tl-scope {
    display: none;
  }
  .tl-drag-hint {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .tl-mode.mode-play::before,
  .tl-clip-tip {
    animation: none;
  }
  .clip-chip,
  .tl-playhead-cap,
  .tl-playhead-line,
  .tl-track-row,
  .tl-track-row .tl-label-col {
    transition: none;
  }
}
</style>
