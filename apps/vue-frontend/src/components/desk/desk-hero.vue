<script setup lang="ts">
defineProps<{
  eyebrow: string;
  title: string;
  intro: string;
}>();
</script>

<template>
  <header class="desk-hero">
    <div class="desk-hero-copy">
      <span class="desk-mark" aria-hidden="true"></span>
      <p class="eyebrow">{{ eyebrow }}</p>
      <h1 class="page-title">{{ title }}</h1>
      <p class="page-intro">{{ intro }}</p>
      <slot name="extra" />
    </div>
    <div v-if="$slots.stats" class="desk-stats">
      <slot name="stats" />
    </div>
  </header>
</template>
