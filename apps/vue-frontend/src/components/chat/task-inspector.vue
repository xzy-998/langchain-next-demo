<script setup lang="ts">
import { Box, Flag, FolderOpened, Odometer, Tools } from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";
import { attachmentSummary } from "../../lib/chat-types";

const chat = useChatStore();

function formatCount(value: number) {
  return value.toLocaleString("zh-CN");
}
</script>

<template>
  <aside class="task-inspector" aria-label="任务侧栏">
    <header>
      <strong>任务</strong>
      <button type="button" class="ghost" @click="chat.toggleInspector()">收起</button>
    </header>

    <section data-tone="cyan">
      <h2><el-icon><Flag /></el-icon> 计划</h2>
      <ol v-if="chat.latestPlan?.plan?.length">
        <li v-for="(step, index) in chat.latestPlan.plan" :key="index" :class="step.status">
          <span class="plan-mark">{{ step.status === "completed" ? "✓" : step.status === "inProgress" ? "…" : "○" }}</span>
          {{ step.step }}
        </li>
      </ol>
      <p v-else class="muted">还没有计划。切到 plan 模式或让模型调用 update_plan。</p>
    </section>

    <section v-if="chat.loading || chat.canResume || chat.thread.queued.length" data-tone="rose">
      <h2><el-icon><Tools /></el-icon> 回合控制</h2>
      <p v-if="chat.loading" class="muted">正在生成。Esc 中断，Enter 排队，Ctrl+Enter 立即发送。</p>
      <p v-else-if="chat.canResume" class="muted">回复已中断，可以继续执行这一轮。</p>
      <ul v-if="chat.thread.queued.length" class="tool-list">
        <li v-for="item in chat.thread.queued" :key="item.id">
          <strong>{{ attachmentSummary(item.content, item.images) }}</strong>
          <span>排队中</span>
        </li>
      </ul>
      <p v-else-if="!chat.loading" class="muted">队列是空的。</p>
      <button v-if="chat.loading" type="button" class="chip" @click="chat.stopGeneration()">中断</button>
      <button v-else-if="chat.canResume" type="button" class="chip on" @click="chat.resumeGeneration()">继续执行</button>
    </section>

    <section data-tone="amber">
      <h2><el-icon><Tools /></el-icon> 工具与轨迹</h2>
      <ul v-if="chat.latestTools.length" class="tool-list">
        <li v-for="item in chat.latestTools" :key="item.id">
          <strong>{{ item.title }}</strong>
          <span>{{ { running: "进行中", pending: "待确认", blocked: "已跳过", completed: "完成", error: "失败" }[item.text] || item.text }}</span>
        </li>
      </ul>
      <p v-else class="muted">本回合还没有工具调用。</p>
    </section>

    <section v-if="chat.isElectron" data-tone="sky">
      <h2><el-icon><Box /></el-icon> 产物</h2>
      <p class="muted">Diff、PDF 和文件预览已作为侧栏能力预留，工作区接入后在这里打开。</p>
    </section>

    <section data-tone="violet">
      <h2><el-icon><Odometer /></el-icon> 用量</h2>
      <div v-if="chat.usage" class="usage-stats">
        <div>
          <span>输入</span>
          <strong>{{ formatCount(chat.usage.input) }}</strong>
        </div>
        <div>
          <span>缓存</span>
          <strong>{{ formatCount(chat.usage.cached) }}</strong>
        </div>
        <div>
          <span>输出</span>
          <strong>{{ formatCount(chat.usage.output) }}</strong>
        </div>
      </div>
      <p v-else class="muted">发送一轮后显示 token。</p>
      <div class="context-meter">
        <div class="context-meter-head">
          <span>上下文</span>
          <strong>{{ chat.contextPercent }}%</strong>
        </div>
        <div class="context-meter-bar" :style="{ '--pct': `${Math.min(100, chat.contextPercent)}%` }"><i /></div>
      </div>
    </section>

    <section v-if="chat.isElectron" data-tone="mint">
      <h2><el-icon><FolderOpened /></el-icon> 工作区</h2>
      <p class="workspace-path">{{ chat.workspace.available ? chat.workspace.cwd || "已接入" : "未接入" }}</p>
      <p class="muted">{{ chat.workspace.available ? (chat.permission === "request" ? "写入和命令需要确认" : `权限 ${chat.permission}`) : (chat.workspace.hint || "等待后端或宿主接入") }}</p>
    </section>
  </aside>
</template>

<style scoped>
/* 任务侧栏：拍平卡片为留白 + 极淡分隔线，层级靠字重和灰度。 */
.task-inspector header strong { font-size: 13px; }
.task-inspector .ghost { font-size: 12px; }
.task-inspector section {
  padding: 14px 4px 12px;
  border: 0;
  border-radius: 0;
  background: transparent;
}
.task-inspector section::before { content: none; }
.task-inspector section + section { border-top: 1px solid color-mix(in srgb, var(--ink) 8%, transparent); }
.task-inspector h2 {
  margin: 0 0 10px;
  color: var(--muted);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
}
.task-inspector h2 .el-icon { color: var(--muted); }
.task-inspector ol li { padding: 3px 0; }
.task-inspector ol li.inProgress { color: color-mix(in srgb, var(--ink) 55%, var(--muted)); font-weight: 650; }
.task-inspector ol li.completed { color: var(--muted); }
.task-inspector .muted { font-size: 12px; }
.task-inspector section > .chip { display: flex; width: fit-content; margin: 10px 0 0 auto; }
.task-inspector .chip.on { border-color: transparent; background: var(--ink); color: var(--bg); }
.tool-list li strong { min-width: 0; font-weight: 500; overflow-wrap: anywhere; }
.tool-list li span { flex: 0 0 auto; color: var(--muted); }
</style>
