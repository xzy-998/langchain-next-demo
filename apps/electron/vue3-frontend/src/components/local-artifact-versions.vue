<script setup lang="ts">
import type { localArtifactVersion } from "../utils/version-plan";

defineProps<{
  versions: localArtifactVersion[];
  current?: string;
  loading?: boolean;
}>();

const emit = defineEmits<{
  select: [version: string];
}>();
</script>

<template>
  <div class="local-artifact-versions">
    <p v-if="loading" class="field-help">正在读取本地产物版本…</p>
    <p v-else-if="versions.length === 0" class="field-help">本地还没有安装包产物可参考。</p>
    <template v-else>
      <p class="field-help">本地已有安装包版本，点选可填入：</p>
      <div class="version-list">
        <button
          v-for="item in versions"
          :key="item.version"
          type="button"
          class="version-chip"
          :class="{ current: item.version === current }"
          @click="emit('select', item.version)"
        >
          <strong>{{ item.version }}</strong>
          <span>{{ item.platforms.join("、") }}</span>
          <span v-if="item.latest" class="latest">最新</span>
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.local-artifact-versions {
  width: 100%;
  margin-top: 8px;
}
.version-list {
  display: flex;
  flex-wrap: wrap;
  max-height: 148px;
  margin-top: 8px;
  overflow: auto;
}
.version-chip {
  display: inline-flex;
  align-items: center;
  margin: 0 8px 8px 0;
  padding: 4px 10px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface-soft);
  color: var(--ink);
  font-size: 13px;
  line-height: 1.4;
}
.version-chip:hover {
  border-color: var(--primary);
  color: var(--primary-dark);
}
.version-chip.current {
  border-color: var(--primary);
  background: var(--primary-soft);
}
.version-chip span {
  margin-left: 6px;
  color: var(--muted);
}
.version-chip .latest {
  color: var(--success);
}
:global(html[data-theme="dark"]) .version-chip {
  border-color: #31404c;
  background: #243140;
  color: #d7e0e7;
}
:global(html[data-theme="dark"]) .version-chip span {
  color: #8fa2b1;
}
:global(html[data-theme="dark"]) .version-chip.current {
  border-color: #318fe8;
  background: #1c3a54;
}
:global(html[data-theme="dark"]) .version-chip .latest {
  color: #6ec89a;
}
</style>
