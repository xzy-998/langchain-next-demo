<script setup lang="ts">
import AnimeStudio from "./views/anime/index.vue";
</script>

<template>
  <!-- 独立动漫应用根节点：不再包含会话工作台、活动栏和路由外壳。 -->
  <div class="anime-app-shell">
    <main class="anime-app-content">
      <AnimeStudio />
    </main>
  </div>
</template>

<style scoped>
.anime-app-shell {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  flex-direction: column;
  overflow: hidden;
  background: var(--bg);
}

.anime-app-content {
  display: flex;
  min-width: 0;
  min-height: 0;
  flex: 1;
}
</style>
