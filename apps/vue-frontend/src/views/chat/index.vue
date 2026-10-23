<script setup lang="ts">
import { computed, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import ChatTimeline from "../../components/chat/chat-timeline.vue";
import ChatComposer from "../../components/chat/chat-composer.vue";
import { useChatStore } from "../../stores/chat";
import type { ThreadActivity } from "../../lib/chat-types";

const chat = useChatStore();
const router = useRouter();
const empty = computed(() => !chat.thread.items.length && !chat.loading);
const activity = computed(() => chat.threadActivity(chat.thread));
const activityLabel: Record<ThreadActivity, string> = {
  working: "运行中",
  queued: "等待输入",
  idle: "空闲",
  empty: "未开始",
};
const showContextBanner = computed(() => chat.contextPercent >= 80 && !empty.value);

function toggleFind() {
  chat.openDialog(chat.dialog === "find" ? null : "find");
}

function onKey(event: KeyboardEvent) {
  const meta = event.ctrlKey || event.metaKey;
  if (chat.paletteOpen) return;
  if (meta && event.key.toLowerCase() === "f") {
    event.preventDefault();
    chat.openDialog("find");
    return;
  }
  if (event.key === "Escape" && chat.dialog === "find") {
    event.preventDefault();
    chat.openDialog(null);
    return;
  }
  if (meta && event.key.toLowerCase() === "o") {
    event.preventDefault();
    void chat.copyLast("full");
  }
  if (meta && event.key.toLowerCase() === "b") {
    event.preventDefault();
    chat.toggleInspector();
  }
  if (meta && event.shiftKey && event.key.toLowerCase() === "e") {
    event.preventDefault();
    chat.exportThread("markdown");
  }
}

onMounted(() => window.addEventListener("keydown", onKey));
onUnmounted(() => window.removeEventListener("keydown", onKey));
</script>

<template>
  <section class="chat-main" :class="{ empty }">
    <header class="chat-header">
      <div class="chat-heading">
        <p class="eyebrow">
          <span class="activity-dot" :data-state="activity"></span>
          {{ activityLabel[activity] }}
        </p>
        <h1 class="chat-title" title="双击重命名" @dblclick="chat.renameThread()">{{ chat.thread.title }}</h1>
        <p v-if="chat.thread.goal" class="chat-goal">{{ chat.thread.goal }}</p>
      </div>
      <div class="header-actions">
        <button v-if="chat.loading" type="button" class="chip" @click="chat.stopGeneration()">中断</button>
        <button v-else-if="chat.canResume" type="button" class="chip on" @click="chat.resumeGeneration()">继续执行</button>
        <button type="button" class="chip" :class="{ on: chat.inspectorOpen }" @click="chat.toggleInspector()">任务</button>
        <!-- 次要会话操作按需展开，保留原有操作入口。 -->
        <el-dropdown trigger="click"><button type="button" class="chip" aria-label="更多会话操作">更多 ···</button><template #dropdown><el-dropdown-menu><el-dropdown-item @click="toggleFind">查找</el-dropdown-item><el-dropdown-item @click="chat.renameThread()">重命名</el-dropdown-item><el-dropdown-item @click="chat.togglePin()">{{ chat.thread.pinned ? '取消置顶' : '置顶' }}</el-dropdown-item><el-dropdown-item @click="chat.forkThread()">分叉会话</el-dropdown-item><el-dropdown-item @click="chat.exportThread('markdown')">导出 Markdown</el-dropdown-item></el-dropdown-menu></template></el-dropdown>
      </div>
    </header>
    <!-- 协作产物共用会话查看，运行控制集中在工作流页面 -->
    <div v-if="chat.thread.workflow" class="setup-banner">
      <div><strong>AI 协作运行记录</strong><p>阶段产物已保存在此会话。</p></div>
      <button type="button" class="rail-new" @click="router.push({ path: '/workflows', query: { run: chat.thread.id } })">查看协作</button>
    </div>
    <div v-else-if="!chat.credentialsReady" class="setup-banner">
      <div>
        <strong>连接你的模型</strong>
        <p>配置一次，之后从本地自动恢复。</p>
      </div>
      <button type="button" class="rail-new" @click="router.push('/model')">去配置</button>
    </div>
    <div v-else-if="showContextBanner" class="context-banner">
      <div>
        <strong>上下文已用 {{ chat.contextPercent }}%</strong>
        <p>压缩后会保留一份摘要，后续回合更不容易顶满窗口。</p>
      </div>
      <button type="button" class="chip on" :disabled="chat.loading" @click="chat.compactThread()">压缩上下文</button>
    </div>
    <ChatTimeline />
    <ChatComposer v-if="chat.thread.workflow?.status !== 'running'" />
  </section>
</template>
