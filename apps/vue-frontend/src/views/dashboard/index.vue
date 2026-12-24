<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { Plus } from "@element-plus/icons-vue";
import DeskHero from "../../components/desk/desk-hero.vue";
import { useChatStore } from "../../stores/chat";
import { useWorkflowStore } from "../../stores/workflow";
import type { Thread, ThreadActivity } from "../../lib/chat-types";
import { formatRelative } from "../../lib/workbench-helpers";

const chat = useChatStore();
const workflow = useWorkflowStore();
const router = useRouter();
const groups: Array<{ key: ThreadActivity; label: string; hint: string }> = [
  { key: "working", label: "运行中", hint: "正在跑回合的 Agent" },
  { key: "queued", label: "等待输入", hint: "队列里还有草稿" },
  { key: "idle", label: "空闲", hint: "有记录、当前没在跑" },
  { key: "empty", label: "未开始", hint: "还没发出第一条" },
];
// 队列插件关闭时仪表盘不展示等待输入分组，避免残留排队功能入口。
const visibleGroups = computed(() => groups.filter((group) => group.key !== "queued" || chat.pluginEnabled("queue")));
const stats = computed(() => visibleGroups.value.map((group) => ({
  key: group.key,
  value: chat.dashboardGroups[group.key].length,
  label: group.label,
})));

function open(item: Thread) {
  chat.selectThread(item.id);
  void router.push("/chat");
}

function dispatch() {
  chat.newThread();
  void router.push("/chat");
}

// 运行中会话可能是聊天回合或工作流，按各自通道中断，避免工作流点击中断无响应。
function stopItem(item: Thread) {
  if (item.workflow?.status === "running") workflow.stop(item.id);
  else chat.stopGeneration(item.id);
}
</script>

<template>
  <section class="desk-page wide">
    <DeskHero
      eyebrow="Dashboard"
      title="Agent 仪表盘"
      intro="按运行状态列出全部顶层会话。从这里打开、分叉或停下正在跑的回合。"
    >
      <template #extra>
        <button type="button" class="rail-new desk-hero-action" @click="dispatch">
          <el-icon><Plus /></el-icon>
          派遣新 Agent
        </button>
      </template>
      <template #stats>
        <div v-for="item in stats" :key="item.key" class="desk-stat" :data-state="item.key">
          <strong>{{ item.value }}</strong>
          <span>{{ item.label }}</span>
        </div>
      </template>
    </DeskHero>

    <section v-for="group in visibleGroups" :key="group.key" class="dash-group" :data-state="group.key">
      <header class="dash-group-head">
        <span class="activity-dot" :data-state="group.key"></span>
        <div>
          <h2>{{ group.label }} · {{ chat.dashboardGroups[group.key].length }}</h2>
          <p>{{ group.hint }}</p>
        </div>
      </header>
      <button
        v-for="item in chat.dashboardGroups[group.key]"
        :key="item.id"
        type="button"
        class="dash-row"
        :data-state="group.key"
        @click="open(item)"
      >
        <span class="activity-dot" :data-state="group.key"></span>
        <span class="rail-copy">
          <strong>{{ item.title }}</strong>
          <span>{{ item.mode }} · {{ item.goal || "无目标" }} · {{ item.items.length }} 条</span>
        </span>
        <span class="dash-time">{{ formatRelative(item.updatedAt) }}</span>
        <span
          class="chip"
          :class="{ on: item.pinned }"
          role="button"
          tabindex="0"
          @click.stop="chat.togglePin(item.id)"
        >{{ item.pinned ? "已置顶" : "置顶" }}</span>
        <span
          v-if="group.key === 'working'"
          class="chip"
          role="button"
          tabindex="0"
          @click.stop="stopItem(item)"
        >中断</span>
      </button>
      <p v-if="!chat.dashboardGroups[group.key].length" class="dash-empty">这一组是空的。</p>
    </section>
  </section>
</template>
