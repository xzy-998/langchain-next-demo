<script setup lang="ts">
/**
 * 页面缩略图：用 SVG 色块快速还原页面背景与主要元素的布局轮廓。
 */
import { computed, useId } from 'vue';
import type { PageThumb, ThumbMark } from '@/lib/thumb';

const props = defineProps<{ thumb: PageThumb; rounded?: number }>();

const uid = useId();
const gradientId = `thumb-bg-${uid}`;

/** 把归一化色块换算为 160×90 画布上的矩形 */
const rects = computed(() => {
  const items: { key: number; x: number; y: number; width: number; height: number; rx: number; fill: string; opacity: number }[] = [];
  props.thumb.marks.forEach((mark: ThumbMark, index: number) => {
    const width = Math.max(0.6, mark.w * 160);
    const height = Math.max(0.6, mark.h * 90);
    items.push({
      key: index,
      x: mark.x * 160,
      y: mark.y * 90,
      width,
      height,
      rx: Math.min(mark.radius * Math.min(width, height), 12),
      fill: mark.color,
      opacity: mark.opacity,
    });
  });
  return items;
});
</script>

<template>
  <svg class="page-thumb-svg" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs v-if="thumb.gradient">
      <linearGradient :id="gradientId" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" :stop-color="thumb.background" />
        <stop offset="1" :stop-color="thumb.background2" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="160" height="90" :fill="thumb.gradient ? `url(#${gradientId})` : thumb.background" />
    <rect
      v-for="item in rects"
      :key="item.key"
      :x="item.x"
      :y="item.y"
      :width="item.width"
      :height="item.height"
      :rx="item.rx"
      :fill="item.fill"
      :opacity="item.opacity"
    />
  </svg>
</template>

<style scoped>
.page-thumb-svg {
  display: block;
  width: 100%;
  height: 100%;
  background: #edf2ee;
}
</style>
