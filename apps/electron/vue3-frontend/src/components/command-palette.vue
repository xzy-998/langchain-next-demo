<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";

export interface paletteItem {
  id: string;
  label: string;
  group: string;
  hint?: string;
}

const props = defineProps<{ items: paletteItem[] }>();
const emit = defineEmits<{ select: [item: paletteItem] }>();
const visible = ref(false);
const query = ref("");
const activeIndex = ref(0);
const inputRef = ref<{ focus: () => void } | null>(null);

const filtered = computed(() => {
  const needle = query.value.trim().toLowerCase();
  const items = needle
    ? props.items.filter((item) => `${item.label} ${item.group} ${item.hint || ""} ${item.id}`.toLowerCase().includes(needle))
    : props.items;
  return items.slice(0, 20);
});

watch(filtered, () => { activeIndex.value = 0; });

function open() {
  query.value = "";
  activeIndex.value = 0;
  visible.value = true;
  void nextTick(() => inputRef.value?.focus());
}

function close() {
  visible.value = false;
}

function choose(item: paletteItem) {
  visible.value = false;
  emit("select", item);
}

function onKeydown(event: Event | KeyboardEvent) {
  const key = "key" in event ? event.key : "";
  if (key === "ArrowDown") {
    event.preventDefault();
    activeIndex.value = Math.min(activeIndex.value + 1, Math.max(0, filtered.value.length - 1));
  } else if (key === "ArrowUp") {
    event.preventDefault();
    activeIndex.value = Math.max(0, activeIndex.value - 1);
  } else if (key === "Enter" && filtered.value[activeIndex.value]) {
    event.preventDefault();
    choose(filtered.value[activeIndex.value]);
  }
}

defineExpose({ close, open });
</script>

<template>
  <el-dialog
    v-model="visible"
    title="命令面板"
    width="520px"
    append-to-body
    class="command-palette-dialog"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    @opened="inputRef?.focus()"
  >
    <el-input ref="inputRef" v-model="query" placeholder="搜索命令、页面或项目" @keydown="onKeydown" />
    <div class="command-palette-list">
      <button
        v-for="(item, index) in filtered"
        :key="item.id"
        type="button"
        :class="['command-palette-item', { active: index === activeIndex }]"
        @click="choose(item)"
      >
        <strong>{{ item.label }}</strong>
        <span>{{ item.group }}{{ item.hint ? ` · ${item.hint}` : "" }}</span>
      </button>
      <p v-if="filtered.length === 0">没有匹配项</p>
    </div>
  </el-dialog>
</template>
