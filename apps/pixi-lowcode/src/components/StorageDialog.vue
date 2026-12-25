<script setup lang="ts">
/**
 * 数据存储弹窗：展示当前存储后端、数据目录与占用统计；
 * 桌面端支持打开数据目录与更换数据目录（搬迁数据后重新加载页面），浏览器模式说明本地存储方式。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import { formatBytes } from '@/shared/format';
import { vModalFocus } from '@/lib/modalFocus';
import { changeDataDirectory, chooseDataDirectory, getStorageInfo, getStorageStats, openDataDirectory } from '@/lib/storage';
import type { StorageInfo, StorageStats } from '@/lib/storageTypes';
import { useToastStore } from '@/stores/toast';

const emit = defineEmits<{ (e: 'close'): void }>();
const toast = useToastStore();

/** 当前生效的存储后端信息 */
const info = ref<StorageInfo>(getStorageInfo());
/** 数据目录占用统计，浏览器模式或读取失败时为 null */
const stats = ref<StorageStats | null>(null);
/** 统计加载状态 */
const loadingStats = ref(false);
/** 正在执行的目录操作：open 打开目录、choose 选择目录、change 迁移数据 */
const busy = ref<'' | 'open' | 'choose' | 'change'>('');
/** 弹窗内展示的错误信息 */
const errorMessage = ref('');

/** 当前存储模式对应的说明文案 */
const modeDescription = computed(() => {
  if (info.value.kind === 'desktop') {
    return '项目、历史版本、我的模板与我的组件以 JSON 文件保存在本机数据目录，关闭或刷新窗口前会自动等待写入完成。';
  }
  if (info.value.kind === 'dev-file') {
    return '当前由开发服务器读写项目内的 .pixi-data 目录，浏览器开发页与桌面端共用同一套文件格式。';
  }
  return '当前为浏览器本地存储：项目与历史版本保存在 IndexedDB，我的模板与我的组件保存在 localStorage。清理浏览器数据前请先导出项目 JSON 备份。';
});

/** 数据目录迁移进行中禁止关闭弹窗，避免迁移失败提示随弹窗卸载而丢失 */
const canClose = computed(() => busy.value !== 'change');

/** 关闭弹窗：迁移数据期间忽略遮罩、关闭按钮与 Esc */
function closeDialog(): void {
  if (!canClose.value) return;
  emit('close');
}

/** 读取数据目录占用统计并同步当前存储信息 */
async function refreshStats(): Promise<void> {
  loadingStats.value = true;
  errorMessage.value = '';
  try {
    stats.value = await getStorageStats();
    info.value = getStorageInfo();
    if (stats.value?.directory) info.value = { ...info.value, directory: stats.value.directory };
  } catch (error) {
    errorMessage.value = `读取存储统计失败：${error instanceof Error ? error.message : '未知错误'}`;
  } finally {
    loadingStats.value = false;
  }
}

/** 在系统文件管理器中打开当前数据目录 */
async function handleOpenDirectory(): Promise<void> {
  if (!info.value.canOpenDirectory || busy.value) return;
  busy.value = 'open';
  errorMessage.value = '';
  try {
    await openDataDirectory();
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : '打开数据目录失败';
  } finally {
    busy.value = '';
  }
}

/** 选择新目录并迁移现有数据，完成后重新加载页面从新目录读取模板与组件 */
async function handleChangeDirectory(): Promise<void> {
  if (!info.value.canChangeDirectory || busy.value) return;
  busy.value = 'choose';
  errorMessage.value = '';
  try {
    const target = await chooseDataDirectory();
    if (!target) {
      busy.value = '';
      return;
    }
    busy.value = 'change';
    const directory = await changeDataDirectory(target);
    info.value = { ...getStorageInfo(), directory };
    toast.success('数据目录已更换，正在重新加载页面');
    window.setTimeout(() => window.location.reload(), 400);
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : '更换数据目录失败';
    busy.value = '';
  }
}

/** Esc 关闭数据存储弹窗，捕获阶段监听避免触发底层页面快捷键；迁移数据期间不关闭 */
function onKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.stopPropagation();
    closeDialog();
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown, true);
  void refreshStats();
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown, true);
});
</script>

<template>
  <div v-modal-focus class="modal-mask" @click.self="closeDialog">
    <div class="modal-card storage-modal" role="dialog" aria-modal="true" aria-label="数据存储" :aria-busy="busy === 'change'">
      <div class="modal-head">
        <div>
          <div class="modal-title">数据存储</div>
          <div class="modal-sub">查看项目保存位置与占用空间，桌面端可更换数据目录</div>
        </div>
        <button type="button" class="btn btn-ghost btn-icon" aria-label="关闭" :disabled="!canClose" @click="closeDialog">
          <UiIcon name="close" :size="18" />
        </button>
      </div>

      <div class="modal-body storage-body">
        <!-- 当前存储模式 -->
        <section class="storage-section">
          <div class="storage-mode">
            <span class="storage-mode-icon" :class="`is-${info.kind}`">
              <UiIcon :name="info.kind === 'browser' ? 'globe' : 'database'" :size="20" />
            </span>
            <div class="storage-mode-text">
              <div class="storage-mode-title">
                <strong>{{ info.label }}</strong>
                <span class="storage-badge">当前使用</span>
              </div>
              <p class="storage-mode-desc">{{ modeDescription }}</p>
            </div>
          </div>
        </section>

        <!-- 文件存储模式：数据目录、占用统计与目录操作 -->
        <section v-if="info.kind !== 'browser'" class="storage-section">
          <h3 class="storage-title">数据目录</h3>
          <div class="storage-path" :title="info.directory">{{ info.directory || '读取中…' }}</div>
          <div class="storage-stats">
            <div class="storage-stat">
              <span>项目数量</span>
              <strong>{{ loadingStats ? '…' : stats ? stats.projects : '—' }}</strong>
            </div>
            <div class="storage-stat">
              <span>历史版本</span>
              <strong>{{ loadingStats ? '…' : stats ? stats.versions : '—' }}</strong>
            </div>
            <div class="storage-stat">
              <span>占用空间</span>
              <strong>{{ loadingStats ? '…' : stats ? formatBytes(stats.bytes) : '—' }}</strong>
            </div>
          </div>
          <div class="storage-actions">
            <button v-if="info.canOpenDirectory" type="button" class="btn" :disabled="!!busy" @click="handleOpenDirectory">
              <UiIcon name="folder" :size="15" />
              <span>{{ busy === 'open' ? '打开中…' : '打开目录' }}</span>
            </button>
            <button v-if="info.canChangeDirectory" type="button" class="btn" :disabled="!!busy" @click="handleChangeDirectory">
              <UiIcon name="refresh" :size="15" />
              <span>{{ busy === 'choose' ? '选择目录…' : busy === 'change' ? '正在迁移数据…' : '更换数据目录' }}</span>
            </button>
            <button type="button" class="btn btn-ghost" :disabled="loadingStats || !!busy" @click="refreshStats">
              <UiIcon name="refresh" :size="15" />
              <span>刷新统计</span>
            </button>
          </div>
          <div v-if="info.canChangeDirectory" class="field-hint">
            更换目录会把现有项目、历史版本与模板迁移到新位置并重新加载页面；旧目录中的数据会被移走，原目录不再占用空间。
          </div>
        </section>

        <!-- 浏览器存储模式说明 -->
        <section v-else class="storage-section">
          <div class="storage-browser-note">
            <UiIcon name="info" :size="16" />
            <span>
              安装桌面端后可使用本地文件存储：数据保存为可直接备份与迁移的 JSON 文件，并支持自定义数据目录；开发模式下（npm run dev）项目与模板会写入项目内的 .pixi-data 目录。
            </span>
          </div>
        </section>

        <!-- 操作失败提示 -->
        <div v-if="errorMessage" class="storage-error" role="alert">
          <UiIcon name="warning" :size="15" />
          <span>{{ errorMessage }}</span>
        </div>
      </div>

      <div class="modal-foot">
        <button type="button" class="btn btn-primary" :disabled="!canClose" @click="closeDialog">完成</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.storage-modal {
  max-width: 600px;
  width: 100%;
}
.storage-body {
  padding: 6px 22px 18px;
}
.storage-section {
  padding: 14px 0;
  border-bottom: 1px solid var(--line-soft);
}
.storage-section:last-of-type {
  border-bottom: none;
}
.storage-mode {
  display: flex;
  align-items: flex-start;
  padding: 14px 16px;
  border: 1px solid var(--line-soft);
  border-radius: 12px;
  background: #fff;
}
.storage-mode-icon {
  flex: none;
  width: 40px;
  height: 40px;
  margin-right: 12px;
  border-radius: 11px;
  background: rgba(29, 92, 84, 0.1);
  color: var(--pine);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.storage-mode-icon.is-browser {
  background: rgba(180, 130, 34, 0.12);
  color: #8a6214;
}
.storage-mode-text {
  flex: 1;
  min-width: 0;
}
.storage-mode-title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}
.storage-mode-title strong {
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
}
.storage-badge {
  margin-left: 8px;
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(29, 92, 84, 0.1);
  color: var(--pine);
  font-size: 11px;
  font-weight: 600;
}
.storage-mode-desc {
  margin-top: 6px;
  font-size: 12.5px;
  line-height: 1.75;
  color: var(--text-2);
}
.storage-title {
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 700;
  color: var(--text);
  padding-left: 9px;
  position: relative;
}
.storage-title::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 13px;
  margin-top: -6.5px;
  border-radius: 2px;
  background: var(--gold);
}
.storage-path {
  padding: 9px 12px;
  border: 1px solid var(--line-soft);
  border-radius: 9px;
  background: var(--paper-2);
  color: var(--text-2);
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.6;
  word-break: break-all;
  user-select: text;
}
.storage-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin: 10px -5px 0;
}
.storage-stat {
  margin: 0 5px;
  padding: 10px 12px;
  border: 1px solid var(--line-soft);
  border-radius: 10px;
  background: #fff;
  display: flex;
  flex-direction: column;
}
.storage-stat span {
  font-size: 11.5px;
  color: var(--muted);
}
.storage-stat strong {
  margin-top: 4px;
  font-size: 16px;
  font-weight: 700;
  color: var(--text);
  font-family: var(--font-mono);
}
.storage-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  margin: 12px -4px 0;
}
.storage-actions .btn {
  margin: 0 4px;
}
.storage-actions .btn .ui-icon {
  margin-right: 5px;
}
.storage-browser-note {
  display: flex;
  align-items: flex-start;
  padding: 12px 14px;
  border-radius: 10px;
  background: #fdf6e7;
  border: 1px solid #f0e0bb;
  color: #6f5215;
  font-size: 12.5px;
  line-height: 1.75;
}
.storage-browser-note .ui-icon {
  flex: none;
  margin-right: 8px;
  margin-top: 2px;
}
.storage-error {
  display: flex;
  align-items: flex-start;
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 9px;
  background: var(--danger-soft);
  color: var(--danger);
  font-size: 12.5px;
  line-height: 1.65;
}
.storage-error .ui-icon {
  flex: none;
  margin-right: 7px;
  margin-top: 2px;
}
@media (max-width: 640px) {
  .storage-stats {
    grid-template-columns: 1fr;
  }
  .storage-stat {
    margin-top: 5px;
    margin-bottom: 5px;
  }
}
</style>
