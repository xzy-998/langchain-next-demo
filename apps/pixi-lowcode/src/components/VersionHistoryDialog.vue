<script setup lang="ts">
/**
 * 历史版本与备份弹窗：列出手动/自动保存的项目快照，支持立即保存、恢复（自动备份当前状态）、删除，
 * 以及导出当前项目 JSON 备份与从备份文件恢复。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import { vModalFocus } from '@/lib/modalFocus';
import { flattenNodes } from '@/shared/animation';
import type { ProjectVersionRecord } from '@/lib/storage';
import { useEditorStore } from '@/stores/editor';
import { useProjectsStore } from '@/stores/projects';
import { useToastStore } from '@/stores/toast';

const emit = defineEmits<{ (e: 'close'): void }>();
const store = useEditorStore();
const projectsStore = useProjectsStore();
const toast = useToastStore();

const labelDraft = ref('');
const savingVersion = ref(false);
const restoringId = ref<string | null>(null);
const pendingDeleteId = ref<string | null>(null);
const deletingId = ref<string | null>(null);
const backupInput = ref<HTMLInputElement | null>(null);
const importingBackup = ref(false);
/** 记录鼠标是否按在遮罩上，避免从弹窗内拖选到遮罩时误关闭 */
const maskDownOnSelf = ref(false);

/** 格式化版本时间为 YYYY-MM-DD HH:mm */
function formatVersionTime(timestamp: number): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '时间未知';
  const pad = (value: number): string => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** 版本列表展示数据：时间、页数、节点数与最新标记 */
const versionItems = computed(() =>
  store.versions.map((record) => ({
    record,
    timeText: formatVersionTime(record.createdAt),
    pageCount: record.project.pages.length,
    nodeCount: record.project.pages.reduce((sum, page) => sum + flattenNodes(page.nodes).length, 0),
    isLatest: record.id === store.versions[0]?.id,
  })),
);

/** 立即保存当前项目版本 */
async function saveVersion(): Promise<void> {
  if (savingVersion.value) return;
  savingVersion.value = true;
  try {
    const record = await store.saveVersionNow(labelDraft.value.trim() || '手动保存');
    if (record) {
      labelDraft.value = '';
      toast.success(`已保存版本「${record.label}」`);
    }
  } finally {
    savingVersion.value = false;
  }
}

/** 导出当前项目为 JSON 备份文件 */
function exportBackup(): void {
  const snapshot = store.snapshotProject();
  if (!snapshot) return;
  projectsStore.downloadProjectJson(snapshot);
  toast.success('备份文件已开始下载');
}

/** 打开系统文件选择框导入备份 */
function pickBackupFile(): void {
  if (importingBackup.value) return;
  backupInput.value?.click();
}

/** 读取所选 JSON 备份文件并覆盖当前项目 */
async function onBackupFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  importingBackup.value = true;
  try {
    const text = await file.text();
    const ok = await store.importBackupFromText(text);
    if (ok) emit('close');
  } catch (error) {
    toast.error(`读取备份文件失败：${error instanceof Error ? error.message : '未知错误'}`);
  } finally {
    importingBackup.value = false;
  }
}

/** 恢复指定版本，成功后关闭弹窗 */
async function restore(record: ProjectVersionRecord): Promise<void> {
  if (restoringId.value || deletingId.value) return;
  restoringId.value = record.id;
  pendingDeleteId.value = null;
  try {
    const ok = await store.restoreVersion(record.id);
    if (ok) emit('close');
  } finally {
    restoringId.value = null;
  }
}

/** 删除版本：首次点击进入确认态，再次点击才真正删除 */
async function onDelete(record: ProjectVersionRecord): Promise<void> {
  if (deletingId.value || restoringId.value) return;
  if (pendingDeleteId.value !== record.id) {
    pendingDeleteId.value = record.id;
    return;
  }
  deletingId.value = record.id;
  try {
    const ok = await store.deleteVersionById(record.id);
    if (ok) toast.success('已删除版本');
    pendingDeleteId.value = null;
  } finally {
    deletingId.value = null;
  }
}

/** 取消待确认的删除状态 */
function cancelDelete(id: string): void {
  if (pendingDeleteId.value === id) pendingDeleteId.value = null;
}

/** 关闭弹窗并清理确认状态 */
function close(): void {
  pendingDeleteId.value = null;
  emit('close');
}

/** Esc 关闭弹窗（捕获阶段监听，避免触发编辑器全局快捷键） */
function onKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.stopPropagation();
    close();
  }
}

/** 仅当指针在遮罩上按下时才允许点击遮罩关闭 */
function onMaskPointerDown(event: PointerEvent): void {
  maskDownOnSelf.value = event.target === event.currentTarget;
}

function onMaskClick(): void {
  if (maskDownOnSelf.value) close();
  maskDownOnSelf.value = false;
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown, true);
  void store.refreshVersions();
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown, true);
});
</script>

<template>
  <div v-if="store.project" v-modal-focus class="modal-mask" @pointerdown="onMaskPointerDown" @click.self="onMaskClick">
    <div class="modal-card version-dialog" role="dialog" aria-modal="true" aria-labelledby="version-dialog-title">
      <div class="modal-head">
        <div>
          <div id="version-dialog-title" class="modal-title">历史版本与备份</div>
          <div class="modal-sub">自动与手动保存项目快照，可随时恢复，也支持导出 / 导入 JSON 备份</div>
        </div>
        <button type="button" class="btn btn-ghost btn-icon" title="关闭" aria-label="关闭" @click="close">
          <UiIcon name="close" :size="18" />
        </button>
      </div>

      <div class="modal-body version-body">
        <!-- 顶部操作：保存版本、导出备份与从备份恢复 -->
        <section class="version-actions">
          <div class="version-save-row">
            <input
              v-model="labelDraft"
              class="input version-label-input"
              type="text"
              maxlength="40"
              placeholder="版本说明（可选），如：完成封面改版"
              aria-label="版本说明"
              :disabled="savingVersion"
              @keydown.enter.prevent="saveVersion"
            />
            <button type="button" class="btn btn-primary" :disabled="savingVersion" @click="saveVersion">
              <UiIcon name="save" :size="15" />
              <span>{{ savingVersion ? '保存中…' : '立即保存版本' }}</span>
            </button>
          </div>
          <div class="version-backup-row">
            <button type="button" class="btn btn-sm" title="下载当前项目的 JSON 备份文件" @click="exportBackup">
              <UiIcon name="download" :size="14" />
              <span>导出备份 JSON</span>
            </button>
            <button type="button" class="btn btn-sm" :disabled="importingBackup" title="选择项目 JSON 备份文件并覆盖当前项目" @click="pickBackupFile">
              <UiIcon name="upload" :size="14" />
              <span>{{ importingBackup ? '正在恢复…' : '从备份恢复' }}</span>
            </button>
            <input ref="backupInput" type="file" class="sr-only" accept=".json,application/json" aria-label="选择备份文件" @change="onBackupFile" />
          </div>
          <div class="field-hint">
            恢复历史版本或导入备份前，会自动把当前状态保存为一个「恢复前备份」版本。编辑保存时约每 5 分钟自动生成历史版本，超出上限后自动清理最旧的版本。
          </div>
        </section>

        <!-- 历史版本列表 -->
        <section class="version-list-section">
          <div class="version-list-head">
            <span>历史版本</span>
            <em>{{ versionItems.length }} 个</em>
          </div>
          <div v-if="versionItems.length === 0" class="version-empty">
            <div class="version-empty-icon"><UiIcon name="clock" :size="24" /></div>
            <strong>还没有历史版本</strong>
            <span>编辑并保存项目时会自动生成版本，也可以点击上方「立即保存版本」手动留存当前状态。</span>
          </div>
          <div v-else class="version-list">
            <div v-for="item in versionItems" :key="item.record.id" class="version-row">
              <div class="version-row-main">
                <div class="version-row-head">
                  <strong class="version-row-time">{{ item.timeText }}</strong>
                  <span v-if="item.isLatest" class="badge badge-mint">最新</span>
                  <span class="version-row-label" :title="item.record.label">{{ item.record.label }}</span>
                </div>
                <div class="version-row-meta">{{ item.pageCount }} 页 · {{ item.nodeCount }} 个节点</div>
              </div>
              <div class="version-row-actions">
                <template v-if="pendingDeleteId === item.record.id">
                  <button
                    type="button"
                    class="btn btn-sm btn-danger"
                    :disabled="!!restoringId || deletingId === item.record.id"
                    @click="onDelete(item.record)"
                  >
                    <UiIcon name="trash" :size="13" />
                    <span>{{ deletingId === item.record.id ? '删除中…' : '确认删除' }}</span>
                  </button>
                  <button type="button" class="btn btn-sm" :disabled="deletingId === item.record.id" @click="cancelDelete(item.record.id)">取消</button>
                </template>
                <template v-else>
                  <button
                    type="button"
                    class="btn btn-sm version-restore-btn"
                    :disabled="!!restoringId || !!deletingId"
                    :title="`恢复到 ${item.timeText} 的版本`"
                    @click="restore(item.record)"
                  >
                    <UiIcon name="refresh" :size="13" />
                    <span>{{ restoringId === item.record.id ? '恢复中…' : '恢复此版本' }}</span>
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm btn-danger version-delete-btn"
                    :disabled="!!restoringId || !!deletingId"
                    title="删除这个历史版本"
                    @click="onDelete(item.record)"
                  >
                    <UiIcon name="trash" :size="13" />
                    <span>删除</span>
                  </button>
                </template>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div class="modal-foot">
        <button type="button" class="btn" @click="close">关闭</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.version-dialog {
  max-width: 720px;
  width: 100%;
}
.version-body {
  padding: 14px 20px 18px;
}
.version-actions {
  padding: 12px 14px;
  border: 1px solid var(--line-soft);
  border-radius: 10px;
  background: var(--paper);
}
.version-save-row {
  display: flex;
  align-items: center;
}
.version-label-input {
  flex: 1;
  min-width: 0;
  margin-right: 8px;
}
.version-backup-row {
  display: flex;
  align-items: center;
  margin-top: 8px;
}
.version-backup-row .btn + .btn {
  margin-left: 8px;
}
.version-list-section {
  margin-top: 14px;
}
.version-list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: 0.03em;
}
.version-list-head em {
  font-style: normal;
  font-weight: 400;
  font-size: 11px;
  color: var(--faint);
}
.version-list {
  max-height: 320px;
  overflow-y: auto;
  padding-right: 2px;
}
.version-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border: 1px solid var(--line-soft);
  border-radius: 10px;
  background: #fff;
}
.version-row + .version-row {
  margin-top: 6px;
}
.version-row:hover {
  border-color: #c6d6cf;
}
.version-row-main {
  flex: 1;
  min-width: 0;
  margin-right: 10px;
}
.version-row-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}
.version-row-time {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text);
  font-family: var(--font-mono);
}
.version-row-head .badge {
  margin-left: 6px;
  height: 18px;
  font-size: 11px;
}
.version-row-label {
  flex: 1;
  min-width: 0;
  margin-left: 8px;
  font-size: 12px;
  color: var(--text-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.version-row-meta {
  margin-top: 3px;
  font-size: 11px;
  color: var(--muted);
}
.version-row-actions {
  display: flex;
  align-items: center;
  flex: none;
}
.version-row-actions .btn {
  height: 28px;
  padding: 0 8px;
}
.version-row-actions .btn + .btn {
  margin-left: 6px;
}
.version-row-actions .btn .ui-icon {
  margin-right: 4px;
}
.version-empty {
  padding: 26px 18px;
  border: 1px dashed var(--line);
  border-radius: 10px;
  text-align: center;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.7;
  background: var(--paper);
}
.version-empty-icon {
  width: 46px;
  height: 46px;
  margin: 0 auto 8px;
  border-radius: 13px;
  background: var(--paper-2);
  color: var(--pine-3);
  display: flex;
  align-items: center;
  justify-content: center;
}
.version-empty strong {
  display: block;
  margin-bottom: 3px;
  font-size: 13px;
  color: var(--text);
}
.version-empty span {
  display: block;
  max-width: 360px;
  margin: 0 auto;
}
@media (max-width: 620px) {
  .version-save-row {
    flex-direction: column;
    align-items: stretch;
  }
  .version-label-input {
    margin-right: 0;
    margin-bottom: 8px;
  }
  .version-row {
    flex-direction: column;
    align-items: stretch;
  }
  .version-row-main {
    margin-right: 0;
    margin-bottom: 8px;
  }
  .version-row-actions {
    justify-content: flex-end;
  }
}
</style>
