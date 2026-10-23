<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useChatStore } from "../../stores/chat";
import ModelCredentialsPanel from "../../components/chat/model-credentials-panel.vue";
import { cacheDirectory } from "../../lib/chat-cache";

const chat = useChatStore();
const router = useRouter();
const backupInput = ref<HTMLInputElement>();
const apiBaseUrl = import.meta.env.DEV ? "Vite 代理 -> http://localhost:32000" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");

function onImport(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (file) void chat.importBackupFile(file);
  (event.target as HTMLInputElement).value = "";
}
</script>

<template>
  <section class="desk-page">
    <div class="page-heading">
      <p class="eyebrow">Settings</p>
      <h1 class="page-title">设置</h1>
      <p class="page-intro">在下方配置模型连接和 Key，自动保存到本地，刷新或重启后恢复上次配置。</p>
    </div>
    <ModelCredentialsPanel />
    <div class="model-page-actions">
      <button type="button" class="chip" @click="router.push('/model')">打开独立模型配置页</button>
    </div>

    <section class="settings-block">
      <h2>编辑与界面</h2>
      <div class="settings-actions">
        <button type="button" class="chip" :class="{ on: chat.sendWithEnter }" @click="chat.setSendWithEnter()">
          {{ chat.sendWithEnter ? "Enter 发送" : "Ctrl+Enter 发送" }}
        </button>
        <button type="button" class="chip" :class="{ on: chat.density === 'compact' }" @click="chat.setDensity()">
          {{ chat.density === "compact" ? "紧凑布局" : "舒适布局" }}
        </button>
        <button type="button" class="chip on" @click="chat.setTheme()">{{ chat.theme === "dark" ? "深色" : "浅色" }}</button>
        <button type="button" class="chip" :class="{ on: chat.sidebarCollapsed }" @click="chat.toggleSidebar()">
          {{ chat.sidebarCollapsed ? "会话栏已折叠" : "会话栏展开" }}
        </button>
        <button type="button" class="chip" :class="{ on: chat.vimMode }" @click="chat.setVim()">
          {{ chat.vimMode ? "Vim 开" : "Vim 关" }}
        </button>
      </div>
    </section>

    <section class="settings-block">
      <h2>回合</h2>
      <div class="settings-actions">
        <button type="button" class="chip" :class="{ on: chat.autoCompact }" @click="chat.setAutoCompact()">
          {{ chat.autoCompact ? "满时自动压缩" : "手动压缩上下文" }}
        </button>
        <button type="button" class="chip" :class="{ on: chat.notifyOnDone }" @click="chat.setNotifyOnDone()">
          {{ chat.notifyOnDone ? "完成后提醒" : "不提醒完成" }}
        </button>
        <button type="button" class="chip" @click="chat.openDialog('keymap')">快捷键</button>
      </div>
    </section>

    <section class="settings-block">
      <h2>数据</h2>
      <!-- 数据存储说明：桌面端展示实际目录，网页预览使用浏览器独立数据库。 -->
      <p class="muted">{{ cacheDirectory ? `本地缓存目录：${cacheDirectory}` : "网页预览：会话和附件保存在当前浏览器的 IndexedDB 中。" }}</p>
      <p class="muted">自动保存历史消息、附件草稿、当前会话及模型配置。API Key 随模型配置保存在本地，重启后自动恢复。</p>
      <p class="muted">导出不含 API Key。导入会按会话 id 合并，不会清空现有记录。</p>
      <div class="settings-actions">
        <button type="button" class="chip on" @click="chat.exportBackup()">导出全部会话</button>
        <button type="button" class="chip" @click="chat.exportThread('markdown')">导出当前会话 Markdown</button>
        <button type="button" class="chip" @click="backupInput?.click()">导入备份</button>
        <input ref="backupInput" class="file-input" type="file" accept="application/json,.json" @change="onImport" />
      </div>
    </section>

    <el-descriptions class="settings-list" :column="1" border>
      <el-descriptions-item label="产品">对话工作台 · {{ chat.isElectron ? "桌面端" : "网页端" }}</el-descriptions-item>
      <el-descriptions-item label="后端地址">{{ apiBaseUrl }}</el-descriptions-item>
      <el-descriptions-item v-if="chat.isElectron" label="运行目标">{{ chat.runTarget }}</el-descriptions-item>
      <el-descriptions-item v-if="chat.isElectron" label="工作区宿主">{{ chat.workspace.available ? "已接入" : "未接入（window.workspaceHost 预留）" }}</el-descriptions-item>
      <el-descriptions-item label="界面插件">{{ chat.uiPlugins().length }} 个已挂载</el-descriptions-item>
      <el-descriptions-item label="会话">{{ chat.threads.length }} · 归档 {{ chat.archivedThreads.length }}</el-descriptions-item>
    </el-descriptions>
  </section>
</template>
