<script setup lang="ts">
/**
 * 演示预览弹窗：使用与导出 HTML 完全一致的播放运行时，全屏预览项目。
 * 默认预览编辑器当前项目；也可通过 project 属性直接试看指定项目（如首页模板试看，不写入项目列表）。
 */
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import { vModalFocus } from '@/lib/modalFocus';
import { mountPlayer, type PresentationPlayer } from '@/runtime';
import type { PlayerBootOptions, Project } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = withDefaults(
  defineProps<{
    /** 可选：直接预览指定项目；不传时使用编辑器当前项目快照 */
    project?: Project | null;
    /** 顶栏标题 */
    title?: string;
    /** 顶栏附加操作按钮文案（如「使用此模板」）；为空时不显示 */
    actionLabel?: string;
  }>(),
  { project: null, title: '演示预览', actionLabel: '' },
);
const emit = defineEmits<{ (e: 'close'): void; (e: 'action'): void }>();
const store = useEditorStore();

const hostEl = ref<HTMLDivElement | null>(null);
// 播放器实例保存原始对象，避免被 Vue 响应式代理包裹后销毁时把代理传给 Pixi 内部系统
const player = shallowRef<PresentationPlayer | null>(null);
const pageInfo = ref('');
const loading = ref(true);
const error = ref('');
/** 组件已卸载标记：避免挂载尚未完成时弹窗被关闭，导致播放器实例泄漏 */
let disposed = false;

async function start(): Promise<void> {
  const project = props.project ?? store.snapshotProject();
  const host = hostEl.value;
  if (!project || !host) return;
  const pages = project.pages;
  /** 同步顶栏页码与当前页名称：模板试看不依赖编辑器 store */
  const reportPage = (index: number): void => {
    const name = pages[index]?.name ?? '';
    pageInfo.value = `${index + 1} / ${pages.length} · ${name}`;
  };
  loading.value = true;
  error.value = '';
  const options: PlayerBootOptions = {
    showControls: true,
    enableKeyboard: true,
    showProgress: true,
    loopPages: false,
    includeNotes: false,
    previewMode: true,
    hideExit: true,
  };
  try {
    await nextTick();
    const instance = await mountPlayer({
      project,
      options,
      container: host,
      onExit: () => emit('close'),
      onPageChange: reportPage,
    });
    if (disposed) {
      try {
        instance.destroy();
      } catch {
        // 忽略销毁异常
      }
      return;
    }
    player.value = instance;
    reportPage(instance.currentPageIndex);
  } catch (err) {
    error.value = err instanceof Error ? err.message : '预览启动失败';
  } finally {
    loading.value = false;
  }
}

function close(): void {
  emit('close');
}

function triggerAction(): void {
  emit('action');
}

onMounted(() => {
  void start();
});

onBeforeUnmount(() => {
  disposed = true;
  const instance = player.value;
  player.value = null;
  if (instance) {
    try {
      instance.destroy();
    } catch {
      // 忽略销毁异常
    }
  }
});
</script>

<template>
  <div v-modal-focus class="preview-modal" role="dialog" aria-modal="true" :aria-label="title">
    <div class="preview-chrome">
      <div class="preview-chrome-left">
        <span class="preview-dot"></span>
        <strong :title="title">{{ title }}</strong>
        <span class="preview-page">{{ pageInfo }}</span>
      </div>
      <div class="preview-chrome-tip">
        <span><kbd class="kbd">←</kbd> <kbd class="kbd">→</kbd> 翻页</span>
        <span><kbd class="kbd">P</kbd> 演讲者视图</span>
        <span><kbd class="kbd">A</kbd> 标注</span>
        <span><kbd class="kbd">F</kbd> 全屏</span>
        <span><kbd class="kbd">Esc</kbd> 退出预览</span>
      </div>
      <div class="preview-chrome-actions">
        <button v-if="actionLabel" type="button" class="preview-action" @click="triggerAction">
          <UiIcon name="sparkles" :size="14" />
          <span>{{ actionLabel }}</span>
        </button>
        <button type="button" class="preview-close" @click="close">
          <UiIcon name="close" :size="16" />
          <span>退出预览</span>
        </button>
      </div>
    </div>
    <div class="preview-stage">
      <div ref="hostEl" class="preview-host"></div>
      <div v-if="loading && !error" class="preview-state">
        <span class="spinner"></span>
        <span>正在准备预览…</span>
      </div>
      <div v-if="error" class="preview-state is-error">
        <UiIcon name="warning" :size="24" />
        <strong>无法启动预览</strong>
        <span>{{ error }}</span>
        <button type="button" class="btn btn-sm" @click="close">返回编辑</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.preview-modal {
  position: fixed;
  inset: 0;
  z-index: 8500;
  display: flex;
  flex-direction: column;
  background: #0b1415;
  color: #e6f0ee;
}
.preview-chrome {
  height: 44px;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px 0 16px;
  background: #0c1d1c;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}
.preview-chrome-left {
  display: flex;
  align-items: center;
  min-width: 0;
  flex: 1 1 auto;
  overflow: hidden;
}
.preview-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ff7a59;
  margin-right: 10px;
  flex: none;
}
.preview-chrome-left strong {
  font-size: 13px;
  font-weight: 600;
  margin-right: 12px;
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.preview-page {
  font-size: 12px;
  color: #9fb8b3;
  font-family: var(--font-mono);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 0 1 auto;
  min-width: 0;
}
.preview-chrome-tip {
  display: flex;
  align-items: center;
  font-size: 11.5px;
  color: #8fa8a3;
  flex: none;
}
.preview-chrome-tip span {
  margin-right: 16px;
  display: inline-flex;
  align-items: center;
}
.preview-chrome-tip .kbd {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.14);
  color: #d5e6e2;
  margin-right: 4px;
}
.preview-chrome-actions {
  display: flex;
  align-items: center;
  flex: none;
  margin-left: 12px;
}
.preview-action {
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding: 0 12px;
  border: 1px solid rgba(244, 183, 64, 0.55);
  border-radius: 7px;
  background: var(--gold, #f4b740);
  color: #241a04;
  font-size: 12.5px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  flex: none;
  margin-right: 8px;
}
.preview-action:hover {
  background: #ffc95a;
}
.preview-action:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}
.preview-action .ui-icon {
  margin-right: 6px;
}
.preview-close {
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding: 0 12px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.08);
  color: #eef6f4;
  font-size: 12.5px;
  font-family: inherit;
  cursor: pointer;
  flex: none;
}
.preview-close:hover {
  background: rgba(255, 255, 255, 0.16);
}
.preview-close .ui-icon {
  margin-right: 6px;
}
.preview-stage {
  position: relative;
  flex: 1;
  min-height: 0;
}
.preview-host {
  position: absolute;
  inset: 0;
}
.preview-state {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(11, 20, 21, 0.86);
  color: #cfe2de;
  font-size: 13px;
  z-index: 3;
}
.preview-state .spinner {
  border-color: rgba(255, 255, 255, 0.18);
  border-top-color: var(--gold);
  width: 22px;
  height: 22px;
  margin-bottom: 12px;
}
.preview-state.is-error .ui-icon {
  color: #ffb184;
  margin-bottom: 8px;
}
.preview-state.is-error strong {
  font-size: 15px;
  margin-bottom: 4px;
}
.preview-state.is-error .btn {
  margin-top: 14px;
}
@media (max-width: 860px) {
  .preview-chrome-tip {
    display: none;
  }
}
</style>
