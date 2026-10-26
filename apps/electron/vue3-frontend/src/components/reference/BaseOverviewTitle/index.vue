<template>
  <div :class="['base-title', { 'base-title--large': size === 'large' }]">
    <div class="base-title__text">{{ title }}</div>
    <div class="base-title__content">
      <slot></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  title: string
  size?: 'default' | 'large'
}>(), {
  size: 'default',
})
</script>

<style lang="scss" scoped>
.base-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 40px;
  padding: 0 0 20px 60px;
  color: #fff;
  background-image: url('./imgs/title2.png');
  background-repeat: no-repeat;
  background-size: 100% 100%;
  box-sizing: border-box;
}

.base-title--large {
  background-image: url('./imgs/large.png');
}

.base-title__text {
  flex: none;
  font-size: 16px;
  line-height: 1;
}

.base-title__content {
  flex: 1;
  min-width: 0;
  margin-left: 16px;
}
</style>
