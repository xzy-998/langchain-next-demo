<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { managerError, managerInvoke, type managerProject } from '../../utils/manager-api';
const props = defineProps<{ project: managerProject }>();
interface gitFile { path: string; index: string; worktree: string; originalPath: string }
interface gitCommit { hash: string; author: string; date: string; subject: string }
interface gitState { available: boolean; repository: string; branch: string; remotes: string; branches: string[]; files: gitFile[]; history: gitCommit[]; hasMore: boolean }
const state = ref<gitState | null>(null);
const busy = ref(false);
const error = ref('');
const output = ref('');
const diff = ref('');
const diffTitle = ref('选择文件或提交查看差异');
const message = ref('');
const view = ref('changes');
const offset = ref(0);
const diffLoading = ref(false);
const diffFailed = ref(false);
const selectedDiff = ref('');
let diffRequest = 0;
// 未跟踪与工作区变更归入工作区，暂存区按真实 X 状态单独列出。
const worktreeFiles = computed(() => state.value?.files.filter(file => file.worktree !== ' ') || []);
// 冲突等状态保留原始标记供用户判断，不把它们显示为普通修改。
const stagedFiles = computed(() => state.value?.files.filter(file => file.index !== ' ' && file.index !== '?') || []);

// 每次刷新读取当前页历史与状态，失败时保留错误提示。
async function refresh() {
  if (busy.value) return;
  busy.value = true; error.value = '';
  ++diffRequest; diffLoading.value = false; selectedDiff.value = ''; diff.value = ''; diffFailed.value = false; diffTitle.value = '选择文件或提交查看差异';
  try { state.value = await managerInvoke<gitState>('git', { root: props.project.root, skip: offset.value }); }
  catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}
// 查看差异是只读操作，不与写操作互斥；序号抛弃迟到结果，快速点击不会显示上一次的补丁。
async function showDiff(file: string, staged = false, commit = '') {
  const request = ++diffRequest; error.value = '';
  diffLoading.value = true; diff.value = ''; diffFailed.value = false;
  selectedDiff.value = commit || `${staged ? 'stage' : 'work'}:${file}`;
  diffTitle.value = commit ? `提交 ${commit.slice(0, 12)}` : `${staged ? '暂存区' : '工作区'} · ${file}`;
  try {
    const value = await managerInvoke<string>('diff', { root: props.project.root, file, staged, commit });
    if (request !== diffRequest) return;
    diff.value = value;
  } catch (cause) { if (request === diffRequest) { diffFailed.value = true; error.value = managerError(cause); } }
  finally { if (request === diffRequest) diffLoading.value = false; }
}
// 写操作由明确按钮发起，远程操作和提交还会显示主进程确认。
async function action(name: string, file = '') {
  if (busy.value) return;
  busy.value = true; error.value = ''; output.value = '';
  ++diffRequest; diffLoading.value = false;
  try {
    const result = await managerInvoke<{ output?: string; cancelled?: boolean }>('gitAction', { root: props.project.root, action: name, file, message: message.value });
    output.value = result.cancelled ? '操作已取消' : result.output || '操作完成';
    if (name === 'commit' && !result.cancelled) message.value = '';
    if (!result.cancelled) {
      selectedDiff.value = ''; diff.value = ''; diffFailed.value = false; diffTitle.value = '选择文件或提交查看差异';
    }
    state.value = await managerInvoke<gitState>('git', { root: props.project.root, skip: offset.value });
  } catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}
// 历史按固定页大小翻页，不一次性读取完整仓库。
function page(delta: number) { offset.value = Math.max(0, offset.value + delta * 30); void refresh(); }
// 面板挂载后读取一次 Git 数据，离开后重建时重新获取。
onMounted(refresh);
</script>
<template>
  <section class="manager-panel">
    <!-- 仓库概况和明确的 Git 操作。 -->
    <div class="section-title"><div><h2>代码与 Git</h2><p>{{ state?.available ? `${state.branch} · ${state.repository}` : '查看真实工作区改动与历史记录' }}</p></div><button :disabled="busy" @click="refresh">{{ busy ? '处理中…' : '刷新' }}</button></div>
    <div v-if="error" class="manager-error" role="alert">{{ error }}</div>
    <p v-if="busy && !state" class="info-strip" role="status">正在读取 Git 仓库…</p>
    <template v-if="state?.available">
      <div class="toolbar"><button :class="{ active: view === 'changes' }" @click="view = 'changes'">改动 {{ state.files.length }}</button><button :class="{ active: view === 'history' }" @click="view = 'history'">提交历史</button><span class="toolbar-spacer"></span><button :disabled="busy" @click="action('fetch')">Fetch</button><button :disabled="busy" @click="action('pull')">Pull</button><button :disabled="busy" @click="action('push')">Push</button></div>
      <details class="info-strip"><summary>分支与远程地址</summary><p>{{ state.branches.join(' / ') || '尚无提交分支' }}</p><pre>{{ state.remotes || '未配置远程仓库' }}</pre></details>
      <div class="git-workspace">
        <div class="git-file-list">
          <template v-if="view === 'changes'">
            <div class="list-caption">工作区 <b>{{ worktreeFiles.length }}</b></div>
            <div v-for="file in worktreeFiles" :key="`work:${file.path}`" class="git-file-row"><button @click="showDiff(file.path)"><b>{{ file.worktree }}</b><span :title="file.path">{{ file.path }}</span></button><button :disabled="busy" @click="action('stage', file.path)" aria-label="暂存文件" title="暂存文件">＋</button></div>
            <div class="list-caption">暂存区 <b>{{ stagedFiles.length }}</b></div>
            <div v-for="file in stagedFiles" :key="`stage:${file.path}`" class="git-file-row"><button @click="showDiff(file.path, true)"><b>{{ file.index }}</b><span :title="file.path">{{ file.path }}</span></button><button :disabled="busy" @click="action('unstage', file.path)" aria-label="取消暂存" title="取消暂存">−</button></div>
            <p v-if="!state.files.length" class="empty-copy">工作区干净</p>
            <div class="commit-form"><label>提交说明<textarea v-model="message" rows="3" placeholder="准确描述本次代码改动" /></label><button class="primary" :disabled="busy || !message.trim() || !stagedFiles.length" @click="action('commit')">提交暂存区</button></div>
          </template>
          <template v-else><button v-for="commit in state.history" :key="commit.hash" class="commit-row" @click="showDiff('', false, commit.hash)"><strong>{{ commit.subject }}</strong><small>{{ commit.hash.slice(0, 8) }} · {{ commit.author }}</small><small>{{ new Date(commit.date).toLocaleString() }}</small></button><p v-if="!state.history.length" class="empty-copy">此页没有提交</p><div class="toolbar"><button :disabled="busy || offset === 0" @click="page(-1)">上一页</button><button :disabled="busy || !state.hasMore" @click="page(1)">下一页</button></div></template>
        </div>
        <!-- 补丁按纯文本展示，项目内容不能作为 HTML 执行。 -->
        <div class="diff-view" :aria-busy="diffLoading"><div class="list-caption">{{ diffTitle }}</div><pre>{{ diffLoading ? '正在读取差异…' : diffFailed ? '差异读取失败，请重试或查看错误提示。' : diff || (selectedDiff ? '当前选择没有文本差异。' : '选择左侧文件或提交查看差异。') }}</pre></div>
      </div><pre v-if="output" class="command-output">{{ output }}</pre>
    </template><div v-else-if="!busy && !error" class="empty-panel">此项目不属于 Git 仓库。可在底部终端中使用 Git 初始化。</div>
  </section>
</template>
