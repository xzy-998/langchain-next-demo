<script setup lang="ts">
/**
 * 图标选择控件：显示当前图标，点击展开可搜索的内置图标网格供选择。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import { ICON_LIST, ICONS } from '@/shared/icons';

const props = withDefaults(defineProps<{ modelValue: string; allowEmpty?: boolean; placeholder?: string }>(), {
  allowEmpty: false,
  placeholder: '选择图标',
});
const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>();

const open = ref(false);
const keyword = ref('');
const rootEl = ref<HTMLDivElement | null>(null);

/** 当前图标定义（可能为空） */
const current = computed(() => (props.modelValue ? ICONS[props.modelValue] : null));

/** 过滤后的图标列表 */
const filtered = computed(() => {
  const key = keyword.value.trim().toLowerCase();
  if (!key) return ICON_LIST;
  return ICON_LIST.filter((icon) => icon.name.toLowerCase().includes(key) || icon.label.toLowerCase().includes(key) || icon.category.includes(key));
});

function toggle(): void {
  open.value = !open.value;
  if (open.value) keyword.value = '';
}

function pick(name: string): void {
  emit('update:modelValue', name);
  open.value = false;
}

function clear(): void {
  emit('update:modelValue', '');
  open.value = false;
}

function onDocPointerDown(event: PointerEvent): void {
  if (!open.value) return;
  if (rootEl.value?.contains(event.target as Node)) return;
  open.value = false;
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && open.value) open.value = false;
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocPointerDown, true);
  window.addEventListener('keydown', onKeyDown);
});

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocPointerDown, true);
  window.removeEventListener('keydown', onKeyDown);
});
</script>

<template>
  <div class="icon-field" ref="rootEl">
    <button type="button" class="icon-trigger" :class="{ 'is-open': open }" @click="toggle">
      <span class="icon-trigger-preview">
        <UiIcon v-if="current" :name="current.name" :size="16" />
        <UiIcon v-else name="image" :size="16" />
      </span>
      <span class="icon-trigger-label ellipsis">{{ current ? `${current.label}（${current.name}）` : placeholder }}</span>
      <UiIcon name="chevronDown" :size="13" />
    </button>
    <div v-if="open" class="icon-pop">
      <div class="icon-pop-search">
        <UiIcon name="search" :size="13" />
        <input v-model="keyword" type="text" placeholder="搜索图标…" aria-label="搜索图标" autofocus />
      </div>
      <div class="icon-pop-grid">
        <button
          v-for="icon in filtered"
          :key="icon.name"
          type="button"
          class="icon-pop-tile"
          :class="{ 'is-active': icon.name === props.modelValue }"
          :title="`${icon.label}（${icon.name}）`"
          @click="pick(icon.name)"
        >
          <UiIcon :name="icon.name" :size="17" />
        </button>
        <div v-if="filtered.length === 0" class="icon-pop-empty">没有匹配的图标</div>
      </div>
      <button v-if="props.allowEmpty" type="button" class="icon-pop-clear" @click="clear">不使用图标</button>
    </div>
  </div>
</template>

<style scoped>
.icon-field {
  position: relative;
}
.icon-trigger {
  width: 100%;
  height: 30px;
  display: flex;
  align-items: center;
  padding: 0 8px 0 4px;
  border: 1px solid var(--line);
  border-radius: var(--radius-s);
  background: #fff;
  color: var(--text);
  font-family: inherit;
  font-size: 12.5px;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.16s ease;
}
.icon-trigger:hover,
.icon-trigger.is-open {
  border-color: var(--pine-3);
}
.icon-trigger-preview {
  width: 22px;
  height: 22px;
  margin-right: 6px;
  flex: none;
  border-radius: 5px;
  background: var(--paper-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--pine-3);
}
.icon-trigger-label {
  flex: 1;
  min-width: 0;
}
.icon-trigger > .ui-icon {
  flex: none;
  color: var(--faint);
  margin-left: 4px;
}
.icon-pop {
  position: absolute;
  z-index: 70;
  top: calc(100% + 5px);
  left: 0;
  width: 248px;
  padding: 8px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 10px;
  box-shadow: 0 14px 36px rgba(8, 20, 19, 0.2);
}
.icon-pop-search {
  display: flex;
  align-items: center;
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 6px;
  color: var(--muted);
}
.icon-pop-search input {
  flex: 1;
  min-width: 0;
  margin-left: 6px;
  border: none;
  outline: none;
  background: transparent;
  font-family: inherit;
  font-size: 12px;
  color: var(--text);
}
.icon-pop-grid {
  display: flex;
  flex-wrap: wrap;
  max-height: 190px;
  overflow-y: auto;
  margin-top: 6px;
}
.icon-pop-tile {
  width: 32px;
  height: 32px;
  margin: 2px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: var(--text-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.icon-pop-tile:hover {
  background: var(--paper-2);
  color: var(--pine-3);
}
.icon-pop-tile.is-active {
  background: var(--pine);
  color: #f4b740;
}
.icon-pop-empty {
  width: 100%;
  padding: 14px 0;
  text-align: center;
  font-size: 12px;
  color: var(--muted);
}
.icon-pop-clear {
  width: 100%;
  height: 26px;
  margin-top: 6px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: #fff;
  color: var(--muted);
  font-size: 11.5px;
  cursor: pointer;
}
.icon-pop-clear:hover {
  color: var(--danger);
  border-color: #e7b7ae;
  background: var(--danger-soft);
}
</style>
