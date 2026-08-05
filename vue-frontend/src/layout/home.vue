<script setup lang="ts">
import top from "./top.vue";
import side from "./side.vue";
</script>

<template>
  <div class="app-shell">
    <top />
    <div class="app-body">
      <side />
      <main class="content-area">
        <router-view />
      </main>
    </div>
  </div>
</template>
