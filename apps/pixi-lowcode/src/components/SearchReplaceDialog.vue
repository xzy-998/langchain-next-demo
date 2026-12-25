<script setup lang="ts">
/**
 * 查找与替换弹窗：在整个项目中搜索页面与节点文本，结果列表支持高亮定位，
 * 并可按当前选中结果替换或一次性全部替换。弹窗通过 Teleport 挂载到 body。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import { vModalFocus } from '@/lib/modalFocus';
import type { TextMatch } from '@/shared/search';
import { useEditorStore } from '@/stores/editor';
import { useToastStore } from '@/stores/toast';

const emit = defineEmits<{ (e: 'close'): void }>();
const store = useEditorStore();
const toast = useToastStore();

/** 结果列表最多渲染的条数，避免超长列表拖慢弹窗 */
const MAX_VISIBLE_RESULTS = 200;
/** 命中片段两侧保留的上下文字符数 */
const SEGMENT_CONTEXT = 14;

/** 单条结果的渲染片段 */
interface MatchSegments {
  before: string;
  hit: string;
  after: string;
}

interface DisplayMatch extends MatchSegments {
  match: TextMatch;
  index: number;
  key: string;
}

const queryInput = ref<HTMLInputElement | null>(null);
const query = ref('');
const replacement = ref('');
const caseSensitive = ref(false);
const matches = ref<TextMatch[]>([]);
const selectedIndex = ref(-1);
const lastNotice = ref('');
/** 记录鼠标是否在遮罩上按下，避免从面板内拖选到遮罩时误关闭 */
const maskDownOnSelf = ref(false);

/** 去首尾空白后的查找词，与文本搜索结果保持一致 */
const trimmedQuery = computed(() => query.value.trim());

/** 当前结果列表中处于选中态的结果（未选中时回退到第一条） */
const currentMatch = computed<TextMatch | null>(() => {
  if (matches.value.length === 0) return null;
  return matches.value[selectedIndex.value] ?? matches.value[0] ?? null;
});

/** 是否存在可替换的当前结果 */
const canReplaceCurrent = computed(() => currentMatch.value !== null);

/** 是否存在可全部替换的匹配结果 */
const canReplaceAll = computed(() => matches.value.length > 0);

/** 把命中原文本拆成前文、命中、后文三段，模板直接渲染 span 避免 v-html 转义风险 */
function splitMatch(match: TextMatch): MatchSegments {
  const from = Math.max(0, match.start - SEGMENT_CONTEXT);
  const hitEnd = Math.min(match.value.length, match.start + match.length);
  const to = Math.min(match.value.length, hitEnd + SEGMENT_CONTEXT);
  return {
    before: `${from > 0 ? '…' : ''}${match.value.slice(from, match.start)}`,
    hit: match.value.slice(match.start, hitEnd),
    after: `${match.value.slice(hitEnd, to)}${to < match.value.length ? '…' : ''}`,
  };
}

/** 最多渲染前 200 条结果，并预计算每条的展示片段与稳定 key */
const visibleMatches = computed<DisplayMatch[]>(() =>
  matches.value.slice(0, MAX_VISIBLE_RESULTS).map((match, index) => ({
    match,
    index,
    key: `${match.pageId}-${match.nodeId}-${match.field}-${match.start}-${index}`,
    ...splitMatch(match),
  })),
);

/** 超出 200 条的剩余匹配数量 */
const hiddenCount = computed(() => Math.max(0, matches.value.length - MAX_VISIBLE_RESULTS));

/** 根据当前关键词与大小写选项重新计算匹配结果 */
function refreshMatches(): void {
  const q = trimmedQuery.value;
  matches.value = q ? store.findText(q, caseSensitive.value) : [];
}

/** 关键词或大小写选项变化时刷新结果，并清空旧的选中态与提示 */
watch(
  [query, caseSensitive],
  () => {
    refreshMatches();
    selectedIndex.value = -1;
    lastNotice.value = '';
  },
  { immediate: true },
);

/** 选中某条结果并调用 store 在画布中定位，对话框保持打开 */
function selectMatch(index: number): void {
  const match = matches.value[index];
  if (!match) return;
  selectedIndex.value = index;
  lastNotice.value = '';
  store.jumpToTextMatch(match);
}

/** 在结果间循环跳转：未选中时回车跳到第一条，之后依次循环 */
function jumpRelative(step: 1 | -1): void {
  const total = matches.value.length;
  if (total === 0) return;
  let next: number;
  if (selectedIndex.value < 0) {
    next = step > 0 ? 0 : total - 1;
  } else {
    next = (selectedIndex.value + step + total) % total;
  }
  selectMatch(next);
}

/** 查找框按键：回车 / 上下方向键切换结果，Shift+回车反向 */
function onQueryKeydown(event: KeyboardEvent): void {
  // 输入法组合输入过程中不拦截回车，避免打断中文候选词确认
  if (event.isComposing) return;
  if (event.key === 'Enter') {
    event.preventDefault();
    jumpRelative(event.shiftKey ? -1 : 1);
    return;
  }
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    jumpRelative(1);
    return;
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault();
    jumpRelative(-1);
  }
}

/** 替换当前选中的结果（未选中时使用第一条），完成后刷新结果并选中相邻项 */
function replaceCurrent(): void {
  const match = currentMatch.value;
  const q = trimmedQuery.value;
  if (!match || !q) return;
  const targetIndex = selectedIndex.value >= 0 ? selectedIndex.value : 0;
  const count = store.replaceText(q, replacement.value, {
    caseSensitive: caseSensitive.value,
    all: false,
    match,
  });
  if (count <= 0) {
    lastNotice.value = '没有替换任何内容';
    return;
  }
  refreshMatches();
  if (matches.value.length === 0) {
    selectedIndex.value = -1;
    lastNotice.value = `已替换 ${count} 处，没有更多匹配`;
    toast.success(`已替换 ${count} 处`);
    return;
  }
  const nextIndex = Math.min(targetIndex, matches.value.length - 1);
  selectedIndex.value = nextIndex;
  store.jumpToTextMatch(matches.value[nextIndex]);
  lastNotice.value = `已替换 ${count} 处`;
  toast.success(`已替换 ${count} 处`);
}

/** 全部替换当前项目中的所有匹配结果，并刷新结果列表 */
function replaceAll(): void {
  const q = trimmedQuery.value;
  if (!q || matches.value.length === 0) return;
  const count = store.replaceText(q, replacement.value, {
    caseSensitive: caseSensitive.value,
    all: true,
  });
  refreshMatches();
  selectedIndex.value = matches.value.length > 0 ? 0 : -1;
  if (count <= 0) {
    lastNotice.value = '没有可替换的内容';
    toast.warn('没有可替换的内容');
    return;
  }
  lastNotice.value = `已全部替换，共 ${count} 处`;
  toast.success(`已全部替换，共 ${count} 处`);
}

/** 关闭弹窗并通知父级同步 store 状态 */
function close(): void {
  emit('close');
}

/** 仅在遮罩本身按下鼠标时允许点击遮罩关闭 */
function onMaskDown(event: MouseEvent): void {
  maskDownOnSelf.value = event.target === event.currentTarget;
}

/** 点击遮罩空白处关闭弹窗；若 mousedown 发生在面板内则忽略 */
function onMaskClick(event: MouseEvent): void {
  const shouldClose = maskDownOnSelf.value && event.target === event.currentTarget;
  maskDownOnSelf.value = false;
  if (shouldClose) close();
}

/** Esc 关闭弹窗；Ctrl/Cmd+F 将焦点拉回查找框并全选 */
function onKeyDown(event: KeyboardEvent): void {
  if (event.isComposing) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    close();
    return;
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
    event.preventDefault();
    event.stopPropagation();
    const input = queryInput.value;
    if (input) {
      input.focus();
      input.select();
    }
  }
}

/** 挂载时监听 Esc 与 Ctrl/Cmd+F，并自动聚焦查找输入框 */
onMounted(() => {
  window.addEventListener('keydown', onKeyDown, true);
  void nextTick(() => {
    queryInput.value?.focus();
  });
});

/** 卸载时移除全局按键监听，避免弹窗关闭后残留 */
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown, true);
});
</script>

<template>
  <!-- 查找替换弹窗：通过 Teleport 挂载到 body，覆盖整个编辑器 -->
  <Teleport to="body">
    <div v-modal-focus class="modal-mask search-mask" @mousedown="onMaskDown" @click="onMaskClick">
      <div class="modal-card search-modal" role="dialog" aria-modal="true" aria-label="查找与替换">
        <!-- 标题区：关闭按钮与功能说明 -->
        <div class="modal-head">
          <div>
            <div class="modal-title">查找与替换</div>
            <div class="modal-sub">搜索页面名称、备注与各类节点的可编辑文本，点击结果可在画布中定位高亮。</div>
          </div>
          <button type="button" class="btn btn-ghost btn-icon" aria-label="关闭" @click="close">
            <UiIcon name="close" :size="18" />
          </button>
        </div>

        <div class="modal-body search-body">
          <!-- 查找栏：关键词输入、大小写开关与匹配数量 -->
          <div class="search-bar">
            <div class="search-input-wrap">
              <UiIcon name="search" :size="15" class="search-input-icon" />
              <input
                ref="queryInput"
                v-model="query"
                class="input search-input"
                type="text"
                placeholder="输入要查找的文字，回车跳到下一处…"
                aria-label="查找内容"
                spellcheck="false"
                @keydown="onQueryKeydown"
              />
            </div>
            <label class="case-toggle" title="区分英文大小写">
              <input v-model="caseSensitive" type="checkbox" />
              <span>区分大小写</span>
            </label>
          </div>
          <div class="search-meta">
            <span v-if="trimmedQuery === ''">输入关键词开始查找</span>
            <span v-else-if="matches.length === 0">没有找到匹配内容</span>
            <span v-else>
              共 {{ matches.length }} 处匹配<template v-if="selectedIndex >= 0"> · 当前第 {{ selectedIndex + 1 }} 处</template>
            </span>
            <span v-if="matches.length > 0" class="search-meta-hint">回车跳到下一处，Shift+回车上一处</span>
          </div>

          <!-- 结果列表：固定高度滚动，展示页码、节点、字段与高亮片段 -->
          <div class="search-results" role="listbox" aria-label="查找结果">
            <div v-if="trimmedQuery === ''" class="search-empty">
              <UiIcon name="search" :size="22" />
              <span>在查找框输入文字后，这里会列出项目中所有匹配位置。</span>
            </div>
            <div v-else-if="matches.length === 0" class="search-empty">
              <UiIcon name="search" :size="22" />
              <span>没有找到「{{ trimmedQuery }}」，可以尝试关闭「区分大小写」或更换关键词。</span>
            </div>
            <template v-else>
              <button
                v-for="item in visibleMatches"
                :key="item.key"
                type="button"
                class="result-item"
                :class="{ 'is-active': item.index === selectedIndex }"
                role="option"
                :aria-selected="item.index === selectedIndex"
                @click="selectMatch(item.index)"
              >
                <div class="result-head">
                  <span class="result-page">第 {{ item.match.pageIndex + 1 }} 页 · {{ item.match.pageName || '未命名页面' }}</span>
                  <span class="result-node">{{ item.match.nodeName || '页面' }}</span>
                  <span class="result-field">{{ item.match.fieldLabel }}</span>
                </div>
                <div class="result-snippet">
                  <span>{{ item.before }}</span><mark>{{ item.hit }}</mark><span>{{ item.after }}</span>
                </div>
              </button>
              <div v-if="hiddenCount > 0" class="search-more">仅显示前 {{ MAX_VISIBLE_RESULTS }} 条，还有 {{ hiddenCount }} 条未显示，请细化关键词。</div>
            </template>
          </div>

          <!-- 替换栏：替换输入框与单条/全部替换操作 -->
          <div class="replace-bar">
            <div class="search-input-wrap">
              <UiIcon name="edit" :size="15" class="search-input-icon" />
              <input
                v-model="replacement"
                class="input search-input"
                type="text"
                placeholder="替换为…（留空表示删除匹配文字）"
                aria-label="替换为"
                spellcheck="false"
              />
            </div>
            <button type="button" class="btn" :disabled="!canReplaceCurrent" title="替换当前选中的结果（未选中时替换第一条）" @click="replaceCurrent">
              替换当前
            </button>
            <button type="button" class="btn btn-primary" :disabled="!canReplaceAll" title="替换项目中的全部匹配" @click="replaceAll">
              全部替换
            </button>
          </div>
          <div class="search-foot-hint">
            <span v-if="lastNotice">{{ lastNotice }}</span>
            <span v-else>替换使用当前查找词与大小写设置；每次替换都会记入撤销历史。</span>
          </div>
        </div>

        <!-- 底部操作区：快捷提示与完成按钮 -->
        <div class="modal-foot">
          <span class="search-foot-tip">点击结果可跳转到画布对应节点；Esc 关闭此弹窗。</span>
          <button type="button" class="btn btn-primary" @click="close">完成</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.search-mask {
  z-index: 8200;
}
.search-modal {
  max-width: 760px;
  width: 100%;
}
.search-body {
  padding: 16px 20px 14px;
}
.search-bar,
.replace-bar {
  display: flex;
  align-items: center;
}
.search-input-wrap {
  position: relative;
  flex: 1;
  min-width: 0;
}
.search-input-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  margin-top: -7px;
  color: var(--faint);
  pointer-events: none;
}
.search-input {
  padding-left: 32px;
}
.case-toggle {
  display: inline-flex;
  align-items: center;
  flex: none;
  margin-left: 12px;
  font-size: 12px;
  color: var(--text-2);
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
}
.case-toggle input {
  width: 14px;
  height: 14px;
  margin: 0 5px 0 0;
  accent-color: var(--pine-3);
  cursor: pointer;
}
.search-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 18px;
  margin-top: 8px;
  font-size: 11.5px;
  color: var(--muted);
}
.search-meta-hint {
  color: var(--faint);
}
.search-results {
  height: 280px;
  margin-top: 8px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--paper);
  overflow-y: auto;
}
.search-empty {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  text-align: center;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.7;
}
.search-empty .ui-icon {
  margin-bottom: 8px;
  color: var(--faint);
}
.result-item {
  display: block;
  width: 100%;
  padding: 9px 12px;
  border: none;
  border-bottom: 1px solid var(--line-soft);
  background: transparent;
  color: var(--text);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
}
.result-item:hover {
  background: #fff;
}
.result-item.is-active {
  background: #f1f8f6;
  box-shadow: inset 3px 0 0 var(--pine-3);
}
.result-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 4px;
  font-size: 11px;
  color: var(--muted);
}
.result-page {
  font-weight: 600;
  color: var(--pine-3);
}
.result-node,
.result-field {
  display: inline-block;
  max-width: 190px;
  margin-left: 6px;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--paper-2);
  color: var(--text-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: bottom;
}
.result-field {
  background: rgba(244, 183, 64, 0.2);
  color: #7a5600;
}
.result-snippet {
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--text-2);
  white-space: pre-wrap;
  word-break: break-all;
}
.result-snippet mark {
  padding: 0 1px;
  border-radius: 2px;
  background: rgba(244, 183, 64, 0.55);
  color: #3a2800;
}
.search-more {
  padding: 8px 12px;
  border-top: 1px solid var(--line-soft);
  background: var(--paper-2);
  color: var(--faint);
  font-size: 11px;
  text-align: center;
}
.replace-bar {
  margin-top: 12px;
}
.replace-bar .search-input-wrap {
  margin-right: 8px;
}
.replace-bar .btn + .btn {
  margin-left: 8px;
}
.search-foot-hint {
  min-height: 18px;
  margin-top: 8px;
  font-size: 11px;
  color: var(--faint);
  line-height: 1.6;
}
.search-foot-tip {
  margin-right: auto;
  font-size: 11.5px;
  color: var(--muted);
}
@media (max-width: 560px) {
  .search-bar {
    flex-wrap: wrap;
  }
  .case-toggle {
    margin-top: 8px;
    margin-left: 0;
  }
  .replace-bar {
    flex-wrap: wrap;
  }
  .replace-bar .search-input-wrap {
    flex-basis: 100%;
    margin-right: 0;
    margin-bottom: 8px;
  }
}
</style>
