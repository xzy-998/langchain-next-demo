<template>
  <div class="base-page">
    <base-breadcrumb>
      <slot name="bread"></slot>
    </base-breadcrumb>
    <div class="base-page__content">
      <slot></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import BaseBreadcrumb from '../BaseBreadcrumb/index.vue'
</script>

<style lang="scss" scoped>
.base-page {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  color: #666;
  background-color: #fff;
}

.base-page__content {
  flex: 1;
  min-height: 0;
  padding: 16px;
  overflow-y: auto;
  background-color: #fff;
  box-sizing: border-box;
}
</style>
