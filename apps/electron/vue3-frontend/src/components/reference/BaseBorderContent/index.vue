<template>
  <div class="base-border-content">
    <div class="base-border-content__outer-corner base-border-content__outer-corner--left-top"></div>
    <div class="base-border-content__outer-corner base-border-content__outer-corner--right-top"></div>
    <div class="base-border-content__outer-corner base-border-content__outer-corner--right-bottom"></div>
    <div class="base-border-content__outer-corner base-border-content__outer-corner--left-bottom"></div>

    <div class="base-border-content__frame">
      <div class="base-border-content__edge base-border-content__edge--left-top"></div>
      <div class="base-border-content__edge base-border-content__edge--left-bottom"></div>
      <div class="base-border-content__edge base-border-content__edge--right-top"></div>
      <div class="base-border-content__edge base-border-content__edge--right-bottom"></div>

      <div class="base-border-content__content">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const {
  borderWidth = '45%',
  borderColor = '#2d99d3',
  outBorderColor = '#29cca0',
} = defineProps<{
  borderWidth?: string | number
  borderColor?: string
  outBorderColor?: string
}>()

/** 将数值外边框长度转换为百分比，保证 CSS 变量始终可用。 */
const borderLength = computed(() => {
  return typeof borderWidth === 'number' ? `${borderWidth}%` : borderWidth
})
</script>

<style lang="scss" scoped>
.base-border-content {
  position: relative;
  padding: 8px;
  box-sizing: border-box;
}

.base-border-content__outer-corner {
  --border-width: v-bind(borderLength);

  position: absolute;
  z-index: 2;
  width: 160px;
  max-width: 100%;
  height: 160px;
  max-height: 100%;
  background-color: v-bind(outBorderColor);
  clip-path: polygon(10% 0%, var(--border-width) 0%, var(--border-width) 3px, 11% 3px, 3px 11%, 3px var(--border-width), 0% var(--border-width), 0% 10%);
}

.base-border-content__outer-corner--left-top {
  top: 0;
  left: 0;
}

.base-border-content__outer-corner--right-top {
  top: 0;
  right: 0;
  transform: rotateY(180deg);
}

.base-border-content__outer-corner--right-bottom {
  right: 0;
  bottom: 0;
  transform: rotate(180deg);
}

.base-border-content__outer-corner--left-bottom {
  bottom: 0;
  left: 0;
  transform: rotateX(180deg);
}

.base-border-content__frame {
  --corner-size: 10px;
  --border-color: v-bind(borderColor);

  position: relative;
  width: 100%;
  border: 2px solid var(--border-color);
  clip-path: polygon(var(--corner-size) 0%, calc(100% - var(--corner-size)) 0%, 100% var(--corner-size), 100% calc(100% - var(--corner-size)), calc(100% - var(--corner-size)) 100%, var(--corner-size) 100%, 0% calc(100% - var(--corner-size)), 0% var(--corner-size));
  box-sizing: border-box;
}

.base-border-content__edge {
  position: absolute;
  z-index: 2;
  width: calc(var(--corner-size) * 1.6);
  height: 2px;
  background-color: var(--border-color);
}

.base-border-content__edge--left-top {
  top: calc(var(--corner-size) - 3px);
  left: -1px;
  transform: rotate(-45deg);
  transform-origin: left center;
}

.base-border-content__edge--left-bottom {
  bottom: calc(var(--corner-size) - 3px);
  left: -1px;
  transform: rotate(45deg);
  transform-origin: left center;
}

.base-border-content__edge--right-top {
  top: calc(var(--corner-size) - 3px);
  right: -1px;
  transform: rotate(45deg);
  transform-origin: right center;
}

.base-border-content__edge--right-bottom {
  right: -1px;
  bottom: calc(var(--corner-size) - 3px);
  transform: rotate(-45deg);
  transform-origin: right center;
}

.base-border-content__content {
  position: relative;
  z-index: 1;
  min-width: 0;
}
</style>
