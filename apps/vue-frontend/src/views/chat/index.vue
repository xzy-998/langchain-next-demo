<script setup lang="ts">
import { computed, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import ChatTimeline from "../../components/chat/chat-timeline.vue";
import ChatComposer from "../../components/chat/chat-composer.vue";
import { modeLabels } from "../../harness/plugins";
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
const messageCount = computed(() => chat.thread.items.filter((item) => item.kind === "message").length);
const toolCount = computed(() => chat.thread.items.filter((item) => item.kind === "tool").length);
const planCount = computed(() => chat.latestPlan?.plan?.length || 0);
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
          {{ modeLabels[chat.thread.mode] }}<template v-if="chat.isElectron"> · 本地</template> · {{ activityLabel[activity] }}
        </p>
        <h1 class="chat-title" title="双击重命名" @dblclick="chat.renameThread()">{{ chat.thread.title }}</h1>
        <p v-if="chat.thread.goal" class="chat-goal">{{ chat.thread.goal }}</p>
        <div v-if="!empty" class="chat-stats" aria-label="会话摘要">
          <span class="chat-stat"><strong>{{ messageCount }}</strong> 消息</span>
          <span class="chat-stat"><strong>{{ toolCount }}</strong> 工具</span>
          <span class="chat-stat"><strong>{{ planCount }}</strong> 计划步骤</span>
          <span class="chat-stat" :data-state="chat.contextPercent >= 80 ? 'queued' : 'idle'">
            <strong>{{ chat.contextPercent }}%</strong> 上下文
          </span>
        </div>
      </div>
      <div class="header-actions">
        <button
          v-if="chat.credentialsReady"
          type="button"
          class="model-chip ready"
          @click="router.push('/model')"
        >
          {{ chat.providerLabel }} · {{ chat.model }}
        </button>
        <button v-if="chat.loading" type="button" class="chip" @click="chat.stopGeneration()">中断</button>
        <button v-else-if="chat.canResume" type="button" class="chip on" @click="chat.resumeGeneration()">继续执行</button>
        <button type="button" class="chip" :class="{ on: chat.thread.pinned }" @click="chat.togglePin()">
          {{ chat.thread.pinned ? "已置顶" : "置顶" }}
        </button>
        <button type="button" class="chip" :class="{ on: chat.dialog === 'find' }" @click="toggleFind">查找</button>
        <button type="button" class="chip" @click="chat.renameThread()">重命名</button>
        <button type="button" class="chip" @click="chat.forkThread()">分叉</button>
        <button type="button" class="chip" @click="chat.exportThread('markdown')">导出</button>
        <button type="button" class="chip" :class="{ on: chat.inspectorOpen }" @click="chat.toggleInspector()">任务</button>
      </div>
    </header>
    <div v-if="!chat.credentialsReady" class="setup-banner">
      <div>
        <strong>还没有配置大模型 Key</strong>
        <p>先填 Key，再拉取模型列表。没拉取成功前不会出现模型名，也不代表当前服务可用。</p>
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
    <ChatComposer />
  </section>
</template>
