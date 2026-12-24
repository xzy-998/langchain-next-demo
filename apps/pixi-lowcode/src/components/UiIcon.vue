<script setup lang="ts">
/**
 * 内联图标组件：使用内置线性 SVG 图标库，通过名称渲染。
 */
import { computed } from 'vue';
import { ICONS } from '@/shared/icons';

const props = withDefaults(defineProps<{ name: string; size?: number; strokeWidth?: number }>(), {
  size: 18,
  strokeWidth: 2,
});

/** 查找图标路径，未找到时回退到通用方块图标 */
const icon = computed(() => ICONS[props.name] ?? ICONS.components);
</script>

<template>
  <svg
    class="ui-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    v-html="icon.body"
  ></svg>
</template>

<style scoped>
.ui-icon {
  display: inline-block;
  flex: none;
  vertical-align: middle;
}
</style>
