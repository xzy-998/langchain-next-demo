<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import {
  ArrowDown,
  Bell,
  CaretRight,
  ChatDotRound,
  Clock,
  Collection,
  Compass,
  Delete,
  EditPen,
  Folder,
  FolderOpened,
  List,
  Monitor,
  Moon,
  Plus,
  RefreshLeft,
  Search,
  Sunny,
} from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { useChatStore } from "../../stores/chat";
import { TRASH_RETENTION_MS } from "../../lib/chat-cache";
import type { ChatProject, Thread } from "../../lib/chat-types";

// ChatGPT 桌面版式侧边栏：品牌菜单、新聊天、置顶 / 项目 / 临时 / 最近分组，
// 每行悬停出现“更多”菜单，支持行内重命名与移入项目；右侧边界可拖拽调宽，顶栏按钮可折叠。
const chat = useChatStore();
const router = useRouter();

const renaming = ref<null | { kind: "thread" | "project"; id: string; value: string }>(null);
const newProjectOpen = ref(false);
const newProjectName = ref("");
const expandedProjects = ref<Set<string>>(new Set());

// 进入行内重命名后聚焦输入框并全选原名称，便于直接覆盖；模板 ref 位于 v-for 内只能通过查询获取真实元素。
watch(renaming, async (value) => {
  if (!value) return;
  await nextTick();
  const input = document.querySelector(".sb-rename input") as HTMLInputElement | null;
  input?.focus();
  input?.select();
});

const searching = computed(() => chat.threadQuery.trim().length > 0);

// 会话栏边界拖拽状态：记录按下时的指针位置与初始宽度。
let resizing = false;
let resizeStartX = 0;
let resizeStartWidth = 0;

function onResizeMove(event: PointerEvent) {
  if (!resizing) return;
  chat.setSidebarWidth(resizeStartWidth + event.clientX - resizeStartX, false);
}

// 结束拖拽并保存最终宽度，同时清理全局拖拽样式与监听。
function endResize() {
  if (!resizing) return;
  resizing = false;
  document.body.classList.remove("resizing-sidebar");
  window.removeEventListener("pointermove", onResizeMove);
  window.removeEventListener("pointerup", endResize);
  window.removeEventListener("pointercancel", endResize);
  chat.persistPrefs();
}

// 按下会话栏右侧边界开始左右拖动调宽。
function startResize(event: PointerEvent) {
  if (event.button !== 0) return;
  event.preventDefault();
  resizing = true;
  resizeStartX = event.clientX;
  resizeStartWidth = chat.sidebarWidth;
  document.body.classList.add("resizing-sidebar");
  window.addEventListener("pointermove", onResizeMove);
  window.addEventListener("pointerup", endResize);
  window.addEventListener("pointercancel", endResize);
}

// 侧栏卸载时移除拖拽监听，避免残留全局事件和光标样式。
onUnmounted(endResize);

function projectThreads(projectId: string) {
  return chat.visibleThreads.filter((item) => item.projectId === projectId);
}

type Row =
  | { kind: "section"; id: string; label: string; extra?: "new-project" }
  | { kind: "thread"; id: string; item: Thread; depth: number }
  | { kind: "project"; id: string; project: ChatProject }
  | { kind: "project-new"; id: string; projectId: string };

const rows = computed<Row[]>(() => {
  const list: Row[] = [];
  if (searching.value) {
    for (const item of chat.visibleThreads) list.push({ kind: "thread", id: `t-${item.id}`, item, depth: 0 });
    return list;
  }
  const pinned = chat.visibleThreads.filter((item) => item.pinned);
  if (pinned.length) {
    list.push({ kind: "section", id: "sec-pinned", label: "置顶" });
    for (const item of pinned) list.push({ kind: "thread", id: `t-${item.id}`, item, depth: 0 });
  }
  // 项目分区常显，保证没有项目时也能从侧栏新建第一个项目。
  list.push({ kind: "section", id: "sec-projects", label: "项目", extra: "new-project" });
  for (const project of chat.projects) {
    list.push({ kind: "project", id: `p-${project.id}`, project });
    if (expandedProjects.value.has(project.id)) {
      // 已置顶的会话固定显示在置顶分区：项目分区内跳过，避免同一行渲染两次产生重复 key。
      for (const item of projectThreads(project.id)) {
        if (item.pinned) continue;
        list.push({ kind: "thread", id: `t-${item.id}`, item, depth: 1 });
      }
      list.push({ kind: "project-new", id: `pn-${project.id}`, projectId: project.id });
    }
  }
  if (chat.tempThreads.length) {
    list.push({ kind: "section", id: "sec-temp", label: "临时聊天" });
    for (const item of chat.tempThreads) list.push({ kind: "thread", id: `t-${item.id}`, item, depth: 0 });
  }
  const recent = chat.visibleThreads.filter((item) => !item.pinned && !item.projectId);
  if (recent.length) {
    list.push({ kind: "section", id: "sec-recent", label: "最近" });
    for (const item of recent) list.push({ kind: "thread", id: `t-${item.id}`, item, depth: 0 });
  }
  return list;
});

// 切换并打开选中的会话。
function openThread(item: Thread) {
  chat.selectThread(item.id);
  void router.push("/chat");
}

// 新建会话并回到聊天页。
function startNewChat() {
  chat.newThread();
  void router.push("/chat");
}

// 在指定项目下新建会话。
function newChatInProject(projectId: string) {
  chat.setProjectContext(projectId);
  chat.newThread(projectId);
  void router.push("/chat");
}

function toggleProject(projectId: string) {
  const next = new Set(expandedProjects.value);
  if (next.has(projectId)) next.delete(projectId);
  else next.add(projectId);
  expandedProjects.value = next;
}

function startRename(kind: "thread" | "project", id: string, value: string) {
  renaming.value = { kind, id, value };
}

function commitRename() {
  const target = renaming.value;
  if (!target) return;
  renaming.value = null;
  if (!target.value.trim()) return;
  if (target.kind === "thread") chat.renameThreadById(target.id, target.value);
  else chat.renameProject(target.id, target.value);
}

function cancelRename() {
  renaming.value = null;
}

function startNewProject() {
  // 桌面端弹系统文件管理器选项目文件夹，项目名自动取文件夹名；网页端退回手动输入。
  const desktop = window.chatDesktop;
  if (chat.isElectron && desktop?.pickDirectory) {
    void desktop
      .pickDirectory("选择项目文件夹")
      .then(async (folder) => {
        if (!folder) return;
        const name = folder.split(/[\\/]/).filter(Boolean).pop() || folder;
        const id = chat.createProject(name, folder);
        if (!id) return;
        const next = new Set(expandedProjects.value);
        next.add(id);
        expandedProjects.value = next;
      })
      .catch(() => ElMessage.warning("目录选择失败，请重试"));
    return;
  }
  newProjectName.value = "";
  newProjectOpen.value = true;
  void nextTick(() => document.getElementById("sb-new-project")?.focus());
}

function commitNewProject() {
  const name = newProjectName.value;
  newProjectOpen.value = false;
  newProjectName.value = "";
  const id = chat.createProject(name);
  if (!id) return;
  const next = new Set(expandedProjects.value);
  next.add(id);
  expandedProjects.value = next;
}

// 应用菜单命令统一入口，处理主题、右侧栏工具、任务与临时聊天。
function runBrandMenu(command: string) {
  if (command === "theme-light") chat.setTheme("light");
  else if (command === "theme-dark") chat.setTheme("dark");
  else if (command === "density") chat.setDensity();
  else if (command === "memory") chat.openMemoryManager();
  else if (command === "tasks") openSidebarTool("tasks");
  else if (command === "browser") openBrowser();
  else if (command === "terminal") openSidebarTool("terminal");
  else if (command === "files") openSidebarTool("files");
  else if (command === "temp") {
    chat.newTemporaryThread();
    void router.push("/chat");
  }
}

// 在会话页打开指定右侧栏工具；其他页面先跳回会话页再展开，避免只切换状态看不到面板。
async function openSidebarTool(tool: "tasks" | "terminal" | "files") {
  if (router.currentRoute.value.name !== "chat") await router.push("/chat");
  chat.openRightSidebarTool(tool);
}

// 用户主动打开内置浏览器：桌面版展开右侧面板，网页版提示不可用。
async function openBrowser() {
  const desktop = window.chatDesktop;
  if (!desktop?.openBrowser) {
    ElMessage.warning("内置浏览器在桌面版可用");
    return;
  }
  // 桌面桥拒绝或面板打开失败时提示，避免 Promise 落空只在控制台报错。
  try {
    if (router.currentRoute.value.name !== "chat") await router.push("/chat");
    const opened = await chat.openBrowserPanel();
    if (!opened) ElMessage.warning("内置浏览器在桌面版可用");
  } catch {
    ElMessage.warning("内置浏览器打开失败");
  }
}

// 会话右键菜单命令，处理置顶、重命名、项目移动、归档删除以及分叉导出。
async function runThreadMenu(command: string, item: Thread) {
  if (command === "pin") chat.togglePin(item.id);
  else if (command === "rename") startRename("thread", item.id, item.title);
  else if (command === "moveout") chat.moveThread(item.id, null);
  else if (command.startsWith("move:")) chat.moveThread(item.id, command.slice(5));
  else if (command === "archive") {
    const wasActive = item.id === chat.activeId;
    chat.archiveThread(item.id);
    if (wasActive) void router.push("/chat");
  } else if (command === "delete") {
    // 二次确认在 deleteThread 内部（Enter 快捷确认）；取消时保持原状，不切换视图。
    const wasActive = item.id === chat.activeId;
    const deleted = await chat.deleteThread(item.id);
    if (wasActive && deleted) void router.push("/chat");
  } else if (command === "deeplink") {
    await chat.copyThreadDeepLink(item.id);
  } else if (command === "fork" || command === "export") {
    chat.selectThread(item.id);
    void router.push("/chat");
    if (command === "fork") chat.forkThread();
    else chat.exportThread("markdown");
  }
}

function runProjectMenu(command: string, project: ChatProject) {
  if (command === "chat") newChatInProject(project.id);
  else if (command === "rename") startRename("project", project.id, project.name);
  else if (command === "delete") chat.deleteProject(project.id);
}

// 恢复归档会话并回到聊天页查看。
function restoreArchived(id: string) {
  chat.restoreThread(id);
  void router.push("/chat");
}

// 最近删除：展示剩余保留时间，恢复后回到会话列表。
function trashExpireText(deletedAt: number) {
  const left = TRASH_RETENTION_MS - (Date.now() - deletedAt);
  if (left <= 0) return "即将清除";
  if (left < 60_000) return "1 分钟内清除";
  const minutes = Math.ceil(left / 60_000);
  if (minutes < 60) return `${minutes} 分钟后清除`;
  return `${Math.ceil(minutes / 60)} 小时后清除`;
}

// 最近删除条目的完整过期时间：悬停时展示精确到分钟，避免只看到整点小时。
function trashExpireTitle(deletedAt: number, title: string) {
  const expireAt = new Date(deletedAt + TRASH_RETENTION_MS);
  return `${title}（${trashExpireText(deletedAt)}，${expireAt.toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })} 自动清除）`;
}

// 恢复最近删除的会话。
function restoreDeleted(id: string) {
  chat.restoreDeletedThread(id);
  void router.push("/chat");
}
</script>

<template>
  <aside
    id="chat-sidebar"
    class="chat-sidebar"
    aria-label="会话侧栏"
    :style="{ width: `${chat.sidebarWidth}px`, flexBasis: `${chat.sidebarWidth}px` }"
  >
    <!-- 品牌菜单与顶栏操作。 -->
    <header class="sb-head">
      <el-dropdown trigger="click" @command="runBrandMenu">
        <button type="button" class="sb-brand" aria-label="应用菜单">
          <span>998_code</span>
          <el-icon aria-hidden="true"><ArrowDown /></el-icon>
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="theme-light">
              <el-icon aria-hidden="true"><Sunny /></el-icon>浅色主题
            </el-dropdown-item>
            <el-dropdown-item command="theme-dark">
              <el-icon aria-hidden="true"><Moon /></el-icon>深色主题
            </el-dropdown-item>
            <el-dropdown-item command="density">切换{{ chat.density === "compact" ? "舒适" : "紧凑" }}密度</el-dropdown-item>
            <el-dropdown-item command="memory">
              <el-icon aria-hidden="true"><Collection /></el-icon>长期记忆
            </el-dropdown-item>
            <el-dropdown-item command="tasks">
              <el-icon aria-hidden="true"><List /></el-icon>任务面板
            </el-dropdown-item>
            <el-dropdown-item command="browser">
              <el-icon aria-hidden="true"><Compass /></el-icon>内置浏览器
            </el-dropdown-item>
            <el-dropdown-item command="terminal">
              <el-icon aria-hidden="true"><Monitor /></el-icon>内置终端
            </el-dropdown-item>
            <el-dropdown-item command="files">
              <el-icon aria-hidden="true"><FolderOpened /></el-icon>工作区文件
            </el-dropdown-item>
            <el-dropdown-item divided command="temp">
              <el-icon aria-hidden="true"><Clock /></el-icon>新建临时聊天
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <div class="sb-head-actions">
        <button
          type="button"
          class="sb-iconbtn"
          :class="{ on: chat.notifyOnDone }"
          :title="chat.notifyOnDone ? '回复完成通知已开启' : '开启回复完成通知'"
          :aria-pressed="chat.notifyOnDone"
          @click="chat.setNotifyOnDone()"
        >
          <el-icon aria-hidden="true"><Bell /></el-icon>
        </button>
        <button type="button" class="sb-iconbtn" title="搜索会话与命令 (Ctrl+K)" @click="chat.togglePalette(true)">
          <el-icon aria-hidden="true"><Search /></el-icon>
        </button>
      </div>
    </header>

    <!-- 新聊天。 -->
    <div class="sb-new-row">
      <button type="button" class="sb-new" @click="startNewChat">
        <el-icon aria-hidden="true"><Plus /></el-icon>
        新聊天
      </button>
    </div>

    <!-- 置顶 / 项目 / 临时 / 最近分组会话。 -->
    <nav class="sb-list">
      <template v-for="row in rows" :key="row.id">
        <p v-if="row.kind === 'section'" class="sb-section">
          <span>{{ row.label }}</span>
          <button
            v-if="row.extra === 'new-project'"
            type="button"
            class="sb-section-add"
            title="新建项目"
            @click="startNewProject"
          ><el-icon aria-hidden="true"><Plus /></el-icon></button>
        </p>
        <p v-else-if="row.kind === 'project-new'" class="sb-row sb-row-new-project">
          <button
            type="button"
            class="sb-row-main"
            @click="newChatInProject(row.projectId)"
          >
            <el-icon aria-hidden="true"><Plus /></el-icon>
            <span>新建聊天</span>
          </button>
        </p>
        <div v-else-if="row.kind === 'project'" class="sb-row sb-project-row" :class="{ open: expandedProjects.has(row.project.id) }">
          <template v-if="renaming?.kind === 'project' && renaming.id === row.project.id">
            <span class="sb-rename">
              <input
                v-model="renaming.value"
                aria-label="重命名项目"
                @keydown.enter.prevent="commitRename"
                @keydown.esc.prevent="cancelRename"
                @blur="commitRename"
              />
            </span>
          </template>
          <template v-else>
            <el-dropdown trigger="contextmenu" class="sb-row-dd" @command="(cmd: string) => runProjectMenu(cmd, row.project)">
              <div class="sb-row-trigger">
                <button type="button" class="sb-row-main" :title="row.project.folderPath || row.project.name" @click="toggleProject(row.project.id)">
                  <el-icon aria-hidden="true"><FolderOpened v-if="expandedProjects.has(row.project.id)" /><Folder v-else /></el-icon>
                  <span>{{ row.project.name }}</span>
                  <el-icon class="sb-project-chevron" aria-hidden="true"><CaretRight /></el-icon>
                </button>
                <span class="sb-row-acts">
                  <button type="button" class="sb-row-act" title="重命名项目" :aria-label="`重命名 ${row.project.name}`" @click.stop="runProjectMenu('rename', row.project)">
                    <el-icon aria-hidden="true"><EditPen /></el-icon>
                  </button>
                  <button type="button" class="sb-row-act danger" title="删除项目" :aria-label="`删除 ${row.project.name}`" @click.stop="runProjectMenu('delete', row.project)">
                    <el-icon aria-hidden="true"><Delete /></el-icon>
                  </button>
                </span>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="chat">在项目中新建聊天</el-dropdown-item>
                  <el-dropdown-item command="rename">重命名项目</el-dropdown-item>
                  <el-dropdown-item command="delete">删除项目</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </div>
        <div
          v-else
          class="sb-row"
          :class="{ active: row.item.id === chat.activeId, child: row.depth > 0 }"
        >
          <template v-if="renaming?.kind === 'thread' && renaming.id === row.item.id">
            <span class="sb-rename">
              <input
                v-model="renaming.value"
                aria-label="重命名会话"
                @keydown.enter.prevent="commitRename"
                @keydown.esc.prevent="cancelRename"
                @blur="commitRename"
              />
            </span>
          </template>
          <template v-else>
            <el-dropdown trigger="contextmenu" class="sb-row-dd" @command="(cmd: string) => runThreadMenu(cmd, row.item)">
              <div class="sb-row-trigger">
                <button
                  type="button"
                  class="sb-row-main"
                  :title="row.item.title"
                  :aria-current="row.item.id === chat.activeId ? 'true' : undefined"
                  @click="openThread(row.item)"
                >
                  <el-icon aria-hidden="true"><Clock v-if="row.item.temporary" /><Collection v-else-if="row.item.pinned" /><ChatDotRound v-else /></el-icon>
                  <span>{{ row.item.title }}</span>
                  <span v-if="chat.threadActivity(row.item) === 'working'" class="sb-dot" role="img" aria-label="运行中"></span>
                </button>
                <span class="sb-row-acts">
                  <button type="button" class="sb-row-act" title="重命名会话" :aria-label="`重命名 ${row.item.title}`" @click.stop="runThreadMenu('rename', row.item)">
                    <el-icon aria-hidden="true"><EditPen /></el-icon>
                  </button>
                  <button type="button" class="sb-row-act" title="归档会话" :aria-label="`归档 ${row.item.title}`" @click.stop="runThreadMenu('archive', row.item)">
                    <el-icon aria-hidden="true"><FolderOpened /></el-icon>
                  </button>
                  <button type="button" class="sb-row-act danger" title="删除会话" :aria-label="`删除 ${row.item.title}`" @click.stop="runThreadMenu('delete', row.item)">
                    <el-icon aria-hidden="true"><Delete /></el-icon>
                  </button>
                </span>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="pin">{{ row.item.pinned ? "取消置顶" : "置顶" }}</el-dropdown-item>
                  <el-dropdown-item command="rename">重命名</el-dropdown-item>
                  <el-dropdown-item command="fork">分叉会话</el-dropdown-item>
                  <el-dropdown-item command="deeplink">复制深度链接</el-dropdown-item>
                  <el-dropdown-item command="export">导出会话</el-dropdown-item>
                  <el-dropdown-item command="archive">归档会话</el-dropdown-item>
                  <el-dropdown-item command="delete">删除会话</el-dropdown-item>
                  <template v-if="chat.projects.length || row.item.projectId">
                    <el-dropdown-item divided disabled>移入项目</el-dropdown-item>
                    <el-dropdown-item v-for="project in chat.projects" :key="project.id" :command="`move:${project.id}`">
                      {{ project.name }}
                    </el-dropdown-item>
                    <el-dropdown-item v-if="row.item.projectId" command="moveout">移出项目</el-dropdown-item>
                  </template>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </div>
      </template>

      <p v-if="searching && !rows.length" class="sb-empty">没有匹配的会话</p>

      <!-- 新建项目行内输入。 -->
      <div v-if="newProjectOpen" class="sb-rename" style="margin-top: 6px">
        <input
          id="sb-new-project"
          v-model="newProjectName"
          placeholder="项目名称"
          aria-label="新建项目名称"
          @keydown.enter.prevent="commitNewProject"
          @keydown.esc.prevent="newProjectOpen = false"
          @blur="commitNewProject"
        />
      </div>

      <!-- 可恢复的归档会话。 -->
      <details v-if="chat.archivedThreads.length" class="sb-archive">
        <summary>已归档</summary>
        <button v-for="item in chat.archivedThreads" :key="item.id" type="button" class="sb-row" @click="restoreArchived(item.id)">
          <span class="sb-row-main"><span>{{ item.title }}</span></span>
        </button>
      </details>

      <!-- 最近删除：24 小时内点击行或撤销按钮即可恢复，超时自动清除。 -->
      <details v-if="chat.deletedThreads.length" class="sb-archive sb-trash">
        <summary>最近删除（{{ chat.deletedThreads.length }}）</summary>
        <div v-for="item in chat.deletedThreads" :key="item.id" class="sb-row sb-trash-row" :title="trashExpireTitle(item.deletedAt, item.title)">
          <button type="button" class="sb-row-main sb-trash-restore" @click="restoreDeleted(item.id)">
            <span class="sb-trash-title">{{ item.title }}</span>
            <span class="sb-trash-expire">{{ trashExpireText(item.deletedAt) }}</span>
          </button>
          <button
            type="button"
            class="sb-row-act sb-trash-undo"
            title="撤销删除并恢复会话"
            :aria-label="`撤销删除 ${item.title}`"
            @click="restoreDeleted(item.id)"
          >
            <el-icon aria-hidden="true"><RefreshLeft /></el-icon>
          </button>
        </div>
        <p class="sb-trash-note">已删会话保留 24 小时，点击行或撤销图标即可恢复；超时自动清除</p>
      </details>
    </nav>

    <!-- 右侧边界拖拽条：左右拖动调整会话栏宽度，双击恢复默认宽度。 -->
    <div
      class="sb-resizer"
      role="separator"
      aria-orientation="vertical"
      aria-label="调整会话栏宽度"
      :aria-valuenow="chat.sidebarWidth"
      title="左右拖动调整会话栏宽度，双击恢复默认"
      @pointerdown="startResize"
      @dblclick="chat.resetSidebarWidth()"
    ></div>
  </aside>
</template>

<style scoped>
.sb-section { display: flex; align-items: center; justify-content: space-between; }
.sb-section-add {
  display: grid;
  width: 22px;
  height: 22px;
  place-items: center;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--muted);
}
.sb-section-add:hover { background: var(--surface-2); color: var(--ink); }
.sb-row-new-project { display: flex; }
.sb-project-chevron { color: var(--muted); font-size: 12px; transition: transform 0.15s ease; }
.sb-project-row.open .sb-project-chevron { transform: rotate(90deg); }
</style>
