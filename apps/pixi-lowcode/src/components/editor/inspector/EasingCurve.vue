<script setup lang="ts">
/**
 * 缓动曲线预览：按当前缓动函数采样 0~1 归一化曲线，展示时间与进度的对应关系。
 */
import { computed } from 'vue';
import { ease, easingLabel } from '@/shared/animation';
import type { EasingName } from '@/shared/types';

const props = defineProps<{ easing: string }>();

const VIEW_W = 240;
const VIEW_H = 60;
const PAD_X = 10;
const PAD_Y = 6;
/** 曲线采样段数，0~1 共生成 49 个点 */
const SAMPLE_COUNT = 48;

/** 采样当前缓动函数在 0~1 区间内的曲线点 */
const samples = computed<{ t: number; v: number }[]>(() => {
  const easing = props.easing as EasingName;
  const points: { t: number; v: number }[] = [];
  for (let index = 0; index <= SAMPLE_COUNT; index += 1) {
    const t = index / SAMPLE_COUNT;
    const raw = ease(easing, t);
    points.push({ t, v: Number.isFinite(raw) ? raw : t });
  }
  return points;
});

/** 纵向显示范围：容纳回弹、弹性等越界曲线并保留少量留白 */
const range = computed(() => {
  let min = 0;
  let max = 1;
  for (const point of samples.value) {
    if (point.v < min) min = point.v;
    if (point.v > max) max = point.v;
  }
  const pad = Math.max(0.08, (max - min) * 0.08);
  return { min: min - pad, max: max + pad };
});

/** 水平坐标：归一化时间映射到绘图区 */
function toX(t: number): number {
  return PAD_X + t * (VIEW_W - PAD_X * 2);
}

/** 垂直坐标：归一化进度映射到绘图区（进度越大越靠上） */
function toY(value: number): number {
  const { min, max } = range.value;
  const ratio = (value - min) / (max - min || 1);
  return PAD_Y + (1 - ratio) * (VIEW_H - PAD_Y * 2);
}

/** 当前缓动中文名称 */
const label = computed(() => easingLabel(props.easing as EasingName));

/** 曲线折线路径 */
const curvePath = computed(() =>
  samples.value.map((point, index) => `${index === 0 ? 'M' : 'L'}${toX(point.t).toFixed(2)},${toY(point.v).toFixed(2)}`).join(' '),
);

/** 起点（时间 0）与终点（时间 1）坐标 */
const startPoint = computed(() => ({ x: toX(0), y: toY(samples.value[0]?.v ?? 0) }));
const endPoint = computed(() => ({ x: toX(1), y: toY(samples.value[samples.value.length - 1]?.v ?? 1) }));

/** 进度 0 与进度 1 两条水平参考线 */
const zeroY = computed(() => toY(0));
const oneY = computed(() => toY(1));

/** 纵向时间网格：0、25%、50%、75%、100% */
const timeGuides = [0, 0.25, 0.5, 0.75, 1].map((t) => ({ t, x: toX(t) }));
</script>

<template>
  <div class="easing-curve" :title="`${label}：横向为时间，纵向为进度`">
    <svg
      class="easing-curve-svg"
      :viewBox="`0 0 ${VIEW_W} ${VIEW_H}`"
      role="img"
      :aria-label="`${label} 缓动曲线预览`"
    >
      <title>{{ label }} 缓动曲线预览</title>
      <rect class="ec-bg" x="0.75" y="0.75" :width="VIEW_W - 1.5" :height="VIEW_H - 1.5" rx="7" />
      <line
        v-for="guide in timeGuides"
        :key="guide.t"
        class="ec-grid"
        :x1="guide.x"
        :x2="guide.x"
        :y1="PAD_Y"
        :y2="VIEW_H - PAD_Y"
      />
      <line class="ec-grid ec-grid-base" :x1="PAD_X" :x2="VIEW_W - PAD_X" :y1="zeroY" :y2="zeroY" />
      <line class="ec-grid" :x1="PAD_X" :x2="VIEW_W - PAD_X" :y1="oneY" :y2="oneY" />
      <path class="ec-curve" :d="curvePath" />
      <circle class="ec-point" :cx="startPoint.x" :cy="startPoint.y" r="2.4" />
      <circle class="ec-point" :cx="endPoint.x" :cy="endPoint.y" r="2.4" />
    </svg>
    <div class="easing-curve-foot">
      <span class="easing-curve-name">{{ label }}</span>
      <span class="easing-curve-axis">时间 → 进度 ↑</span>
    </div>
  </div>
</template>

<style scoped>
.easing-curve {
  padding: 6px 8px 5px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--paper);
}
.easing-curve-svg {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 240 / 60;
}
.ec-bg {
  fill: #fff;
  stroke: var(--line-soft);
  stroke-width: 1;
}
.ec-grid {
  stroke: var(--line-soft);
  stroke-width: 1;
  stroke-dasharray: 2 3;
}
.ec-grid-base {
  stroke: #cbd7d3;
  stroke-dasharray: none;
}
.ec-curve {
  fill: none;
  stroke: var(--gold);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.ec-point {
  fill: var(--gold);
  stroke: #fff;
  stroke-width: 1;
}
.easing-curve-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 4px;
}
.easing-curve-name {
  font-size: 10.5px;
  font-weight: 600;
  color: var(--text-2);
}
.easing-curve-axis {
  font-size: 9.5px;
  color: var(--faint);
  letter-spacing: 0.02em;
}
</style>
