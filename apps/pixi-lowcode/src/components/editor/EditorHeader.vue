<script setup lang="ts">
/**
 * 编辑器顶栏：返回项目库、项目名称、保存状态、撤销重做以及预览/导出/设置入口。
 */
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import UiIcon from '@/components/UiIcon.vue';
import { useEditorStore } from '@/stores/editor';

const router = useRouter();
const store = useEditorStore();

const nameDraft = ref('');
const nameFocused = ref(false);

watch(
  () => store.project?.name ?? '',
  (name) => {
    if (!nameFocused.value) nameDraft.value = name;
  },
  { immediate: true },
);

/** 自适应宽度的项目名称输入框宽度 */
const nameWidth = computed(() => `${Math.max(6, Math.min(28, nameDraft.value.length * 2 + 3))}ch`);

/** 保存状态文案与色点样式 */
const saveInfo = computed<{ label: string; tone: string }>(() => {
  switch (store.saveState) {
    case 'saved': {
      const time = store.lastSavedAt ? new Date(store.lastSavedAt) : null;
      const stamp = time && !Number.isNaN(time.getTime()) ? `${String(time.getHours()).padStart(2, '0')}:${String(time.getMinutes()).padStart(2, '0')}` : '';
      return { label: stamp ? `已保存 ${stamp}` : '已保存', tone: 'ok' };
    }
    case 'saving':
      return { label: '保存中…', tone: 'busy' };
    case 'error':
      return { label: '保存失败', tone: 'error' };
    default:
      return { label: '有未保存更改', tone: 'dirty' };
  }
});

function onNameInput(event: Event): void {
  nameDraft.value = (event.target as HTMLInputElement).value;
}

function onNameFocus(): void {
  nameFocused.value = true;
}

function commitName(): void {
  nameFocused.value = false;
  store.renameProject(nameDraft.value);
  nameDraft.value = store.project?.name ?? '';
}

function onNameKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter') (event.target as HTMLInputElement).blur();
  if (event.key === 'Escape') {
    nameDraft.value = store.project?.name ?? '';
    (event.target as HTMLInputElement).blur();
  }
}

/** 保存并返回项目库，带 #projects 锚点定位到「我的项目」区 */
async function goHome(): Promise<void> {
  await store.flushSave();
  void router.push({ name: 'home', hash: '#projects' });
}
</script>

<template>
  <header class="ed-header">
    <div class="ed-header-left">
      <button type="button" class="btn btn-ghost btn-icon header-back" title="保存并返回项目库" aria-label="返回项目库" @click="goHome">
        <UiIcon name="back" :size="18" />
      </button>
      <div class="header-brand" aria-hidden="true">
        <span class="header-brand-mark"></span>
      </div>
      <input
        class="header-name"
        :style="{ width: nameWidth }"
        :value="nameDraft"
        maxlength="60"
        aria-label="项目名称"
        spellcheck="false"
        @input="onNameInput"
        @focus="onNameFocus"
        @blur="commitName"
        @keydown="onNameKeydown"
      />
      <span class="save-pill" :class="`tone-${saveInfo.tone}`" :title="saveInfo.label">
        <i class="save-dot"></i>
        <span>{{ saveInfo.label }}</span>
      </span>
    </div>

    <div class="ed-header-center">
      <!-- 窄屏面板开关：切换左侧页面/图层/素材与右侧属性抽屉 -->
      <button
        type="button"
        class="hdr-btn mobile-panel-btn header-left-toggle"
        :class="{ 'is-on': !store.leftCollapsed }"
        title="展开或收起左侧面板"
        aria-label="展开或收起左侧面板"
        :aria-pressed="!store.leftCollapsed"
        @click="store.leftCollapsed = !store.leftCollapsed"
      >
        <UiIcon name="layers" :size="17" />
      </button>
      <button
        type="button"
        class="hdr-btn mobile-panel-btn header-inspector-toggle"
        :class="{ 'is-on': !store.inspectorCollapsed }"
        title="展开或收起属性面板"
        aria-label="展开或收起属性面板"
        :aria-pressed="!store.inspectorCollapsed"
        @click="store.inspectorCollapsed = !store.inspectorCollapsed"
      >
        <UiIcon name="settings" :size="17" />
      </button>
      <button
        type="button"
        class="hdr-btn"
        :disabled="!store.canUndo"
        title="撤销（Ctrl+Z）"
        aria-label="撤销"
        @click="store.undo()"
      >
        <UiIcon name="undo" :size="17" />
      </button>
      <button
        type="button"
        class="hdr-btn"
        :disabled="!store.canRedo"
        title="重做（Ctrl+Shift+Z）"
        aria-label="重做"
        @click="store.redo()"
      >
        <UiIcon name="redo" :size="17" />
      </button>
      <span class="hdr-sep"></span>
      <!-- 查找与替换入口：打开全局文本查找弹窗 -->
      <button type="button" class="hdr-btn" title="查找与替换（Ctrl+F）" aria-label="查找与替换" @click="store.openSearch()">
        <UiIcon name="search" :size="17" />
      </button>
      <!-- 历史版本与备份恢复入口 -->
      <button type="button" class="hdr-btn btn-history" title="历史版本与备份" aria-label="历史版本与备份" @click="store.showHistory = true">
        <UiIcon name="clock" :size="17" />
      </button>
      <!-- 模板快速改造入口 -->
      <button type="button" class="hdr-btn btn-customize" title="模板快速改造" aria-label="模板快速改造" @click="store.showCustomize = true">
        <UiIcon name="sparkles" :size="17" />
      </button>
      <button type="button" class="hdr-btn" title="快捷键说明（?）" aria-label="快捷键说明" @click="store.showShortcuts = true">
        <UiIcon name="keyboard" :size="17" />
      </button>
      <!-- 使用帮助入口：打开应用内帮助中心（也可按 F1） -->
      <button type="button" class="hdr-btn btn-help" title="使用帮助（F1）" aria-label="使用帮助" @click="store.showHelp = true">
        <UiIcon name="help" :size="17" />
      </button>
      <span class="hdr-sep"></span>
      <button
        type="button"
        class="hdr-btn"
        :class="{ 'is-on': store.timelineOpen }"
        :aria-pressed="store.timelineOpen"
        :title="store.timelineOpen ? '收起时间线' : '展开时间线'"
        :aria-label="store.timelineOpen ? '收起时间线' : '展开时间线'"
        @click="store.toggleTimeline()"
      >
        <UiIcon name="chartBar" :size="17" />
      </button>
    </div>

    <div class="ed-header-right">
      <button type="button" class="btn btn-ghost header-settings" title="项目设置" @click="store.showSettings = true">
        <UiIcon name="settings" :size="16" />
        <span>设置</span>
      </button>
      <button type="button" class="btn header-preview" title="预览演示（Ctrl+Enter）" @click="store.openPreview()">
        <UiIcon name="play" :size="16" />
        <span>预览</span>
      </button>
      <button type="button" class="btn btn-primary header-export" title="导出为独立 HTML（Ctrl+E）" @click="store.openExport()">
        <UiIcon name="download" :size="16" />
        <span>导出 HTML</span>
      </button>
    </div>
  </header>
</template>

<style scoped>
.ed-header {
  height: 52px;
  flex: none;
  display: flex;
  align-items: center;
  padding: 0 12px 0 8px;
  background: linear-gradient(160deg, #0f2e2b, #123b36 55%, #0d2a2c);
  color: #eaf4f1;
  position: relative;
  z-index: 30;
  box-shadow: 0 2px 14px rgba(6, 16, 15, 0.3);
}
.ed-header::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(420px 180px at 12% 0%, rgba(95, 211, 196, 0.12), transparent 70%), radial-gradient(420px 180px at 88% 100%, rgba(244, 183, 64, 0.07), transparent 70%);
}
.ed-header::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(95, 211, 196, 0.35), rgba(244, 183, 64, 0.28), transparent);
  pointer-events: none;
}
.ed-header-left,
.ed-header-center,
.ed-header-right {
  position: relative;
  z-index: 1;
}
.ed-header-left {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}
.header-back {
  color: #cfe0dc !important;
  margin-right: 2px;
}
.header-back:hover {
  background: rgba(255, 255, 255, 0.1) !important;
  color: #fff !important;
}
.header-brand {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  background: linear-gradient(145deg, #ffd873, #f4b740 60%, #d99a1f);
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  margin-right: 8px;
  box-shadow: 0 2px 10px rgba(244, 183, 64, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 0 0 1px rgba(95, 211, 196, 0.25);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}
.header-brand:hover {
  transform: rotate(-4deg) scale(1.04);
  box-shadow: 0 4px 14px rgba(244, 183, 64, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.5), 0 0 0 1px rgba(95, 211, 196, 0.4);
}
.header-brand-mark {
  width: 0;
  height: 0;
  border-top: 5px solid transparent;
  border-bottom: 5px solid transparent;
  border-left: 8px solid #1a1200;
  margin-left: 2px;
}
.header-name {
  height: 30px;
  padding: 0 6px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: #f4faf8;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  outline: none;
  min-width: 60px;
  max-width: 260px;
  text-overflow: ellipsis;
}
.header-name:hover {
  border-color: rgba(255, 255, 255, 0.16);
}
.header-name:focus {
  border-color: rgba(244, 183, 64, 0.7);
  background: rgba(255, 255, 255, 0.08);
}
.save-pill {
  display: inline-flex;
  align-items: center;
  margin-left: 8px;
  padding: 0 8px;
  height: 22px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 11px;
  color: rgba(234, 244, 241, 0.9);
  white-space: nowrap;
  flex: none;
  transition: background 0.16s ease, border-color 0.16s ease;
}
.save-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  margin-right: 6px;
  background: #56d39c;
  box-shadow: 0 0 0 3px rgba(86, 211, 156, 0.18);
}
.tone-ok {
  background: rgba(86, 211, 156, 0.12);
  border-color: rgba(86, 211, 156, 0.2);
}
.tone-busy {
  background: rgba(244, 183, 64, 0.14);
  border-color: rgba(244, 183, 64, 0.24);
  color: #ffe3a3;
}
.tone-busy .save-dot {
  box-shadow: 0 0 0 3px rgba(244, 183, 64, 0.2);
}
.tone-dirty {
  background: rgba(255, 255, 255, 0.08);
}
.tone-error {
  background: rgba(255, 122, 89, 0.16);
  border-color: rgba(255, 122, 89, 0.28);
  color: #ffb7a3;
}
.tone-error .save-dot {
  box-shadow: 0 0 0 3px rgba(255, 122, 89, 0.2);
}
.tone-busy .save-dot {
  background: var(--gold);
  animation: save-blink 0.9s ease-in-out infinite;
}
.tone-dirty .save-dot {
  background: rgba(255, 255, 255, 0.5);
}
.tone-error .save-dot {
  background: #ff7a59;
}
.tone-error {
  color: #ffb7a3;
}
@keyframes save-blink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}
.ed-header-center {
  display: flex;
  align-items: center;
  flex: none;
  padding: 0 12px;
  height: 34px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.07);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
}
.hdr-btn {
  width: 32px;
  height: 30px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #cfe0dc;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: background 0.14s ease, color 0.14s ease;
}
.hdr-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.13);
  color: #fff;
}
.hdr-btn:disabled {
  opacity: 0.32;
  cursor: not-allowed;
}
.hdr-btn.is-on {
  background: rgba(244, 183, 64, 0.22);
  color: var(--gold);
}
.mobile-panel-btn {
  display: none;
}
/* 属性面板在所有宽度下都可从顶栏收起或展开 */
.mobile-panel-btn.header-inspector-toggle {
  display: inline-flex;
}
.hdr-sep {
  width: 1px;
  height: 18px;
  margin: 0 6px;
  background: rgba(255, 255, 255, 0.14);
}
.ed-header-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex: 1;
  min-width: 0;
}
.ed-header-right .btn + .btn {
  margin-left: 8px;
}
.header-settings {
  color: #d5e4e0 !important;
}
.header-settings:hover {
  background: rgba(255, 255, 255, 0.1) !important;
  color: #fff !important;
}
.header-preview {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.16);
  color: #eef7f5;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
}
.header-preview:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.18);
  border-color: rgba(255, 255, 255, 0.26);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 2px 8px rgba(6, 16, 15, 0.25);
}
.ed-header .btn:focus-visible,
.ed-header .header-name:focus-visible,
.ed-header .hdr-btn:focus-visible {
  outline-color: var(--gold);
}
@media (max-width: 1100px) {
  .header-inspector-toggle {
    display: inline-flex;
  }
  .header-settings span {
    display: none;
  }
  .save-pill {
    padding: 0 7px;
    font-size: 10.5px;
  }
  .save-pill.tone-ok span {
    display: none;
  }
}
@media (max-width: 900px) {
  .header-left-toggle {
    display: inline-flex;
  }
}
@media (max-width: 760px) {
  .ed-header {
    padding: 0 6px 0 4px;
  }
  .header-brand {
    display: none;
  }
  .header-name {
    max-width: 100px;
    font-size: 13px;
  }
  .ed-header-center {
    padding: 0 4px;
  }
  .hdr-btn {
    width: 28px;
  }
  .btn-history,
  .btn-customize {
    display: none;
  }
  .header-preview span,
  .header-export span {
    display: none;
  }
  .header-preview,
  .header-export {
    padding: 0 9px;
  }
}
@media (max-width: 600px) {
  .save-pill {
    padding: 0 7px;
  }
  .save-pill span {
    display: none;
  }
  .header-name {
    max-width: 72px;
  }
  .hdr-sep {
    display: none;
  }
  .ed-header-center {
    flex: 0 1 auto;
    min-width: 0;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .ed-header-center::-webkit-scrollbar {
    display: none;
  }
}
</style>
