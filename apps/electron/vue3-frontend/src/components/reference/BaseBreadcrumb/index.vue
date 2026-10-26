<template>
  <nav class="base-breadcrumb" aria-label="页面位置">
    <div class="base-breadcrumb__title">{{ route.meta.title }}</div>
    <div class="base-breadcrumb__actions">
      <slot></slot>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<style lang="scss" scoped>
.base-breadcrumb {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 56px;
  padding: 0 20px;
  color: #333;
  background-color: #fff;
  border-bottom: 1px solid #e5e7eb;
  box-sizing: border-box;
}

.base-breadcrumb__title {
  min-width: 0;
  font-size: 16px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.base-breadcrumb__actions {
  flex: none;
  margin-left: 16px;
}
</style>
