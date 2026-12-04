<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useChatStore } from "../../stores/chat";
import ModelCredentialsPanel from "../../components/chat/model-credentials-panel.vue";
import { cacheDirectory, chooseCacheDirectory, setCacheDirectory, retryChatCache } from "../../lib/chat-cache";

const chat = useChatStore();
const router = useRouter();
const backupInput = ref<HTMLInputElement>();
const directoryError = ref("");
const activeCategory = ref("ai");
const apiBaseUrl = import.meta.env.DEV ? "Vite 代理 -> http://localhost:32000" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");

const categories = [
  { id: "ai", label: "AI 能力" },
  { id: "features", label: "功能开关" },
  { id: "general", label: "常规" },
  { id: "appearance", label: "外观与编辑" },
  { id: "data", label: "数据与隐私" },
] as const;

const featureItems = [
  { key: "dashboard", label: "仪表盘", description: "项目、会话与用量的总览页面" },
  { key: "plugins", label: "插件", description: "查看已挂载的界面插件与系统能力" },
  { key: "skills", label: "技能", description: "可复用提示包，输入 \$名称 触发" },
  { key: "codeReview", label: "代码对比", description: "审阅工作区变更与差异对比" },
  { key: "workflows", label: "AI 协作工作流", description: "多阶段协作任务与工作区审阅" },
  { key: "model", label: "模型配置", description: "独立模型参数与连接配置页" },
] as const;

function onCategory(id: string) {
  activeCategory.value = id;
  document.getElementById(`settings-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function onImport(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (file) void chat.importBackupFile(file);
  (event.target as HTMLInputElement).value = "";
}

// 桌面端更换数据目录：先完成待写缓存，再由主进程搬移文件并记录选择，最后重载页面读取新目录。
async function onChangeDirectory() {
  directoryError.value = "";
  try {
    const picked = await chooseCacheDirectory();
    if (!picked) return;
    await retryChatCache();
    await setCacheDirectory(picked);
    window.location.reload();
  } catch (error) {
    directoryError.value = error instanceof Error ? error.message : "更换数据目录失败";
  }
}

function onSwitch(action: () => void) {
  return () => action();
}
</script>

<template>
  <section class="desk-page">
    <div class="page-heading">
      <p class="eyebrow">Settings</p>
      <h1 class="page-title">设置</h1>
      <p class="page-intro">所有功能默认全开，可在此关闭；配置自动保存到本地，刷新或重启后保持。</p>
    </div>

    <div class="settings-layout">
      <!-- ChatGPT 桌面版式：左侧分类导航，右侧对应内容。 -->
      <nav class="settings-nav" aria-label="设置分类">
        <button
          v-for="category in categories"
          :key="category.id"
          type="button"
          :class="['settings-nav-item', { active: activeCategory === category.id }]"
          @click="onCategory(category.id)"
        >
          {{ category.label }}
        </button>
        <p class="settings-nav-hint">{{ chat.isElectron ? "桌面端" : "网页端" }}</p>
      </nav>

      <div class="settings-content">
        <section id="settings-ai" class="settings-cat">
          <h2>AI 能力</h2>
          <div class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">智能体</p>
              <p class="muted">允许模型调用工具、读写工作区文件与执行命令；关闭后全部按纯聊天回复。</p>
            </div>
            <el-switch :model-value="chat.agentMode" @change="onSwitch(() => chat.setAgentMode())" />
          </div>
          <div class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">自动分派</p>
              <p class="muted">下达需求后由模型自动拆分子任务，多个子智能体分工协作完成。</p>
            </div>
            <el-switch :model-value="chat.dispatchMode" @change="onSwitch(() => chat.setDispatchMode())" />
          </div>
          <div class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">长期记忆</p>
              <p class="muted">回合结束后自动提取记忆，并在后续对话中参考。</p>
            </div>
            <el-switch :model-value="chat.autoMemory" @change="onSwitch(() => chat.setAutoMemory())" />
          </div>
          <div class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">上下文自动压缩</p>
              <p class="muted">对话过长时自动压缩历史，保持回复质量与速度。</p>
            </div>
            <el-switch :model-value="chat.autoCompact" @change="onSwitch(() => chat.setAutoCompact())" />
          </div>
          <div class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">完成通知</p>
              <p class="muted">回合结束后发送系统通知，由主进程处理，不额外唤醒模型。</p>
            </div>
            <el-switch :model-value="chat.notifyOnDone" @change="onSwitch(() => chat.setNotifyOnDone())" />
          </div>
        </section>

        <section id="settings-features" class="settings-cat">
          <h2>功能开关</h2>
          <p class="muted">关闭后将从左侧「更多」菜单隐藏对应入口，不影响已保存的数据。</p>
          <div v-for="feature in featureItems" :key="feature.key" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">{{ feature.label }}</p>
              <p class="muted">{{ feature.description }}</p>
            </div>
            <el-switch :model-value="chat.featureToggles[feature.key]" @change="onSwitch(() => chat.setFeature(feature.key))" />
          </div>
        </section>

        <section id="settings-general" class="settings-cat">
          <h2>常规</h2>
          <ModelCredentialsPanel />
          <div class="model-page-actions">
            <button type="button" class="chip" @click="router.push('/model')">打开独立模型配置页</button>
            <button type="button" class="chip" @click="chat.openDialog('keymap')">快捷键</button>
          </div>
        </section>

        <section id="settings-appearance" class="settings-cat">
          <h2>外观与编辑</h2>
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

        <section id="settings-data" class="settings-cat">
          <h2>数据与隐私</h2>
          <p class="muted">{{ cacheDirectory ? `本地缓存目录：${cacheDirectory}` : "网页预览：会话和附件保存在当前浏览器的 IndexedDB 中。" }}</p>
          <p class="muted">自动保存历史消息、附件草稿、当前会话及模型配置。API Key 随模型配置保存在本地，重启后自动恢复。</p>
          <p class="muted">导出不含 API Key。导入会按会话 id 合并，不会清空现有记录。</p>
          <div class="settings-actions">
            <button type="button" class="chip on" @click="chat.exportBackup()">导出全部会话</button>
            <button type="button" class="chip" @click="chat.exportThread('markdown')">导出当前会话 Markdown</button>
            <button type="button" class="chip" @click="backupInput?.click()">导入备份</button>
            <button v-if="chat.isElectron && cacheDirectory" type="button" class="chip" @click="onChangeDirectory()">更换数据目录</button>
            <input ref="backupInput" class="file-input" type="file" accept="application/json,.json" @change="onImport" />
          </div>
          <p v-if="directoryError" class="muted">{{ directoryError }}</p>
        </section>

        <el-descriptions class="settings-list" :column="1" border>
          <el-descriptions-item label="产品">对话工作台 · {{ chat.isElectron ? "桌面端" : "网页端" }}</el-descriptions-item>
          <el-descriptions-item label="后端地址">{{ apiBaseUrl }}</el-descriptions-item>
          <el-descriptions-item v-if="chat.isElectron" label="运行目标">{{ chat.runTarget }}</el-descriptions-item>
          <el-descriptions-item label="会话">{{ chat.threads.length }} · 归档 {{ chat.archivedThreads.length }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </div>
  </section>
</template>
