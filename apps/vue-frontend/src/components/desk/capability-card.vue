<script setup lang="ts">
import type { Component } from "vue";

defineProps<{
  title: string;
  label?: string;
  description?: string;
  tone?: string;
  kind?: string;
  icon?: Component;
  locked?: boolean;
  off?: boolean;
  commands?: string[];
}>();
</script>

<template>
  <article
    class="capability-card"
    :class="{ 'is-off': off, 'is-locked': locked }"
    :data-tone="tone || 'violet'"
  >
    <header>
      <span class="capability-tile" aria-hidden="true">
        <el-icon v-if="icon" :size="18"><component :is="icon" /></el-icon>
      </span>
      <div class="capability-copy">
        <strong>{{ title }}</strong>
        <span v-if="label" class="capability-label">{{ label }}</span>
      </div>
      <span v-if="kind" class="kind" :data-kind="kind.toLowerCase()">{{ kind }}</span>
      <slot name="meta" />
    </header>
    <p v-if="description">{{ description }}</p>
    <div v-if="commands?.length" class="command-row">
      <code v-for="cmd in commands" :key="cmd" class="command-chip">{{ cmd }}</code>
    </div>
    <div v-if="$slots.footer" class="capability-foot">
      <slot name="footer" />
    </div>
  </article>
</template>
