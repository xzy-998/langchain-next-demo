<template>
  <header class="base-header qz-header">
    <div class="base-header__brand">
      <div class="base-header__name">{{ appName }}</div>
    </div>
    <div class="base-header__actions">
      <slot></slot>
    </div>
  </header>
</template>

<script setup lang="ts">
const appName = import.meta.env.VITE_APP_NAME
</script>

<style lang="scss" scoped>
.base-header {
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 64px;
  padding: 0 20px;
  background-color: #fff;
  box-shadow: 0 4px 12px rgb(0 0 0 / 10%);
  box-sizing: border-box;
}

.base-header__brand {
  display: flex;
  align-items: center;
  min-width: 0;
}

.base-header__name {
  min-width: 0;
  color: #333;
  font-size: 20px;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.base-header__actions {
  display: flex;
  align-items: center;
  flex: none;
  margin-left: 20px;
}
</style>
