<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useRouter } from "vue-router";
import { ArrowDown, Check, Close, Search } from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";
import { cacheDirectory, chooseCacheDirectory, setCacheDirectory, retryChatCache } from "../../lib/chat-cache";
import type { ChatMode, PermissionMode, Personality, ReasoningEffort } from "../../lib/chat-types";

const chat = useChatStore();
const router = useRouter();
const backupInput = ref<HTMLInputElement>();
const directoryError = ref("");
const activeCategory = ref("ai");
const searchQuery = ref("");
const apiBaseUrl = import.meta.env.DEV ? "Vite 代理 -> http://localhost:32000" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");

const modeDescriptions: Record<ChatMode, string> = {
  agent: "调用工具、读写工作区文件，按需执行命令完成需求",
  chat: "只进行对话，不调用工具、不改动文件",
  plan: "先梳理执行步骤并给出计划，确认后再动手",
};
// ChatGPT 式分组导航：每组含若干分类，分类下列出该区的设置项名称供搜索过滤。
const navGroups = computed(() => [
  {
    label: "智能",
    items: [
      { id: "ai", label: "AI 能力", rows: ["对话模式", "自动分派", "对话强度", "快速档", "回复语气", "智能体", "长期记忆", "上下文自动压缩", "完成通知"] },
      { id: "agent", label: "工作区与权限", rows: ["执行权限", "剥离 AI 署名", "工作区目录"] },
      { id: "features", label: "功能开关", rows: ["仪表盘", "插件", "技能", "代码对比", "AI 协作工作流", "模型配置"] },
    ],
  },
  {
    label: "应用",
    items: [
      { id: "general", label: "常规", rows: ["模型连接", "快捷键", "命令面板"] },
      { id: "appearance", label: "外观与编辑", rows: ["发送键", "布局密度", "主题", "会话栏", "Vim 编辑"] },
    ],
  },
  {
    label: "数据",
    items: [{ id: "data", label: "数据与隐私", rows: ["本地缓存目录", "更换数据目录", "导出全部会话", "导出当前会话", "导入备份"] }],
  },
]);

const visibleGroups = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) return navGroups.value;
  return navGroups.value
    .map((group) => ({ ...group, items: group.items.filter((item) => item.rows.some((row) => row.toLowerCase().includes(query)) || item.label.toLowerCase().includes(query)) }))
    .filter((group) => group.items.length);
});

function hit(label: string) {
  const query = searchQuery.value.trim().toLowerCase();
  return !query || label.toLowerCase().includes(query);
}

// 区块级过滤：任一设置项命中即显示整块容器。
function hitAny(labels: string[]) {
  return labels.some((label) => hit(label));
}

const aiRowLabels = ["对话模式", "自动分派", "对话强度", "快速档", "回复语气", "智能体", "长期记忆", "上下文自动压缩", "完成通知"];
const agentRowLabels = ["执行权限", "剥离 AI 署名", "工作区目录"];
const generalRowLabels = ["模型连接", "快捷键", "命令面板"];

// 从对话输入区迁入的设置项：模式、语气、快速档、分派与权限。改动即时生效并持久化。
const modeOptions: Array<{ value: ChatMode; label: string; hint: string }> = [
  { value: "agent", label: "智能体", hint: "调用工具、读写文件完成需求" },
  { value: "chat", label: "聊天", hint: "只对话，不调用工具" },
  { value: "plan", label: "计划", hint: "先给出执行计划再动手" },
];
const personalityOptions: Array<{ value: Personality; label: string }> = [
  { value: "none", label: "默认" },
  { value: "friendly", label: "友好" },
  { value: "pragmatic", label: "务实" },
];
const permissionOptions: Array<{ value: PermissionMode; label: string; hint: string; tone: "ok" | "warn" | "danger" }> = [
  { value: "request", label: "询问", hint: "写入文件与执行命令前逐次确认（推荐）", tone: "ok" },
  { value: "autoEdits", label: "编辑自动", hint: "文件写入自动放行，执行命令与 git 变更前仍逐次确认", tone: "warn" },
  { value: "automatic", label: "自动", hint: "自动放行已授权的工具调用，不再询问", tone: "warn" },
  { value: "full", label: "完全访问", hint: "不询问地读写文件并执行命令，风险最高", tone: "danger" },
];
function permissionLabel(value: PermissionMode) {
  return permissionOptions.find((item) => item.value === value)?.label || value;
}

// 选择类设置的弹层引用：选中后收起弹层，开关类保持弹层方便连续调整。
const modePopRef = ref();
const permissionPopRef = ref();
const personalityPopRef = ref();
function hidePopover(ref: { value: { hide?: () => void } | undefined }) {
  ref.value?.hide?.();
}
const appearanceRowLabels = ["发送键", "布局密度", "主题", "会话栏", "Vim 编辑"];
const dataRowLabels = ["本地缓存目录", "更换数据目录", "导出全部会话", "导出当前会话", "导入备份"];

const featureItems = [
  { key: "dashboard", label: "仪表盘", description: "项目、会话与用量的总览页面", path: "/dashboard" },
  { key: "plugins", label: "插件", description: "查看已挂载的界面插件与系统能力", path: "/plugins" },
  { key: "skills", label: "技能", description: "可复用提示包，输入 $名称 触发", path: "/skills" },
  { key: "codeReview", label: "代码对比", description: "审阅工作区变更与差异对比", path: "/code-review" },
  { key: "workflows", label: "AI 协作工作流", description: "多阶段协作任务与工作区审阅", path: "/workflows" },
  { key: "model", label: "模型配置", description: "独立模型参数与连接配置页", path: "/model" },
] as const;

const effortOptions: Array<{ value: ReasoningEffort; label: string }> = [
  { value: "minimal", label: "极简" },
  { value: "low", label: "低" },
  { value: "medium", label: "中" },
  { value: "high", label: "高" },
  { value: "xhigh", label: "极高" },
];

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

// 关闭设置弹层，回到会话页面。
function closeSettings() {
  void router.push("/chat");
}

// Esc 直接退出设置，与 ChatGPT 桌面版一致。
function onEscKey(event: KeyboardEvent) {
  if (event.key === "Escape") closeSettings();
}
onMounted(() => window.addEventListener("keydown", onEscKey));
onUnmounted(() => window.removeEventListener("keydown", onEscKey));
</script>

<template>
  <!-- ChatGPT 桌面版式：设置以全屏弹层呈现，盖住对话区域，右上角或 Esc 关闭后回到会话。 -->
  <div class="settings-overlay" role="dialog" aria-modal="true" aria-label="设置">
    <header class="settings-topbar">
      <span class="settings-topbar-title">设置</span>
      <button type="button" class="settings-close" title="关闭设置" aria-label="关闭设置" @click="closeSettings">
        <el-icon :size="16"><Close /></el-icon>
      </button>
    </header>

    <div class="settings-body">
      <nav class="settings-nav" aria-label="设置分类">
        <label class="settings-search">
          <el-icon aria-hidden="true"><Search /></el-icon>
          <input v-model="searchQuery" type="search" placeholder="搜索设置" aria-label="搜索设置" />
        </label>
        <template v-for="group in visibleGroups" :key="group.label">
          <p class="settings-nav-group">{{ group.label }}</p>
          <button
            v-for="item in group.items"
            :key="item.id"
            type="button"
            :class="['settings-nav-item', { active: activeCategory === item.id }]"
            @click="onCategory(item.id)"
          >
            {{ item.label }}
          </button>
        </template>
        <p class="settings-nav-hint">{{ chat.isElectron ? "桌面端" : "网页端" }}</p>
      </nav>

      <div class="settings-content">
        <section v-show="hitAny(aiRowLabels)" id="settings-ai" class="settings-cat">
          <h2>AI 能力</h2>
          <p class="cat-intro">这里每一项都即时生效；对话模式、语气等只影响之后的发送。</p>
          <div v-show="hit('对话模式')" class="settings-row is-wrap">
            <div class="settings-row-text">
              <p class="settings-row-title">对话模式</p>
              <p class="muted">{{ modeDescriptions[chat.thread.mode] || "选择此会话的回答方式" }}</p>
            </div>
            <el-popover ref="modePopRef" placement="bottom-end" :width="260" trigger="click">
              <template #reference>
                <button type="button" class="settings-select-btn" aria-label="选择对话模式">
                  <span>{{ modeOptions.find((item) => item.value === chat.thread.mode)?.label || "智能体" }}</span>
                  <el-icon aria-hidden="true"><ArrowDown /></el-icon>
                </button>
              </template>
              <div class="settings-menu" role="menu" aria-label="对话模式">
                <button
                  v-for="item in modeOptions"
                  :key="item.value"
                  type="button"
                  role="menuitemradio"
                  :aria-checked="chat.thread.mode === item.value"
                  :class="['settings-menu-item', { active: chat.thread.mode === item.value }]"
                  @click="chat.setMode(item.value); hidePopover(modePopRef)"
                >
                  <span class="settings-menu-text">
                    <strong>{{ item.label }}</strong>
                    <em>{{ item.hint }}</em>
                  </span>
                  <el-icon v-if="chat.thread.mode === item.value" class="settings-menu-check" aria-hidden="true"><Check /></el-icon>
                </button>
              </div>
            </el-popover>
          </div>
          <div v-show="hit('回复语气')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">回复语气</p>
              <p class="muted">控制助手说话的风格：友好更亲切，务实更直接。</p>
            </div>
            <el-popover ref="personalityPopRef" placement="bottom-end" :width="200" trigger="click">
              <template #reference>
                <button type="button" class="settings-select-btn" aria-label="选择回复语气">
                  <span>{{ personalityOptions.find((item) => item.value === chat.personality)?.label || "默认" }}</span>
                  <el-icon aria-hidden="true"><ArrowDown /></el-icon>
                </button>
              </template>
              <div class="settings-menu" role="menu" aria-label="回复语气">
                <button
                  v-for="item in personalityOptions"
                  :key="item.value"
                  type="button"
                  role="menuitemradio"
                  :aria-checked="chat.personality === item.value"
                  :class="['settings-menu-item', { active: chat.personality === item.value }]"
                  @click="chat.setPersonality(item.value); hidePopover(personalityPopRef)"
                >
                  <span class="settings-menu-text"><strong>{{ item.label }}</strong></span>
                  <el-icon v-if="chat.personality === item.value" class="settings-menu-check" aria-hidden="true"><Check /></el-icon>
                </button>
              </div>
            </el-popover>
          </div>
          <div v-show="hit('对话强度')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">对话强度</p>
              <p class="muted">推理力度越高回答越深入，耗时也更长；也可在输入框右下角随时切换。</p>
            </div>
            <el-select :model-value="chat.effort" class="settings-select" aria-label="对话强度" @change="(value: ReasoningEffort) => chat.setEffort(value)">
              <el-option v-for="item in effortOptions" :key="item.value" :value="item.value" :label="item.label" />
            </el-select>
          </div>
          <div v-show="hit('快速档')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">快速档</p>
              <p class="muted">开启后优先返回简短结果，减少等待；复杂任务建议关闭。</p>
            </div>
            <el-switch :model-value="chat.fast" @change="onSwitch(() => chat.setFast())" />
          </div>
          <div v-show="hit('自动分派')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">自动分派</p>
              <p class="muted">下达需求后由模型自动拆分子任务，多个子智能体分工协作完成。</p>
            </div>
            <el-switch :model-value="chat.dispatchMode" @change="onSwitch(() => chat.setDispatchMode())" />
          </div>
          <div v-show="hit('智能体')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">智能体总开关</p>
              <p class="muted">允许模型调用工具、读写工作区文件与执行命令；关闭后全部按纯聊天回复。</p>
            </div>
            <el-switch :model-value="chat.agentMode" @change="onSwitch(() => chat.setAgentMode())" />
          </div>
          <div v-show="hit('长期记忆')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">长期记忆</p>
              <p class="muted">回合结束后自动提取记忆，并在后续对话中参考。</p>
            </div>
            <el-switch :model-value="chat.autoMemory" @change="onSwitch(() => chat.setAutoMemory())" />
          </div>
          <div v-show="hit('上下文自动压缩')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">上下文自动压缩</p>
              <p class="muted">对话过长时自动压缩历史，保持回复质量与速度。</p>
            </div>
            <el-switch :model-value="chat.autoCompact" @change="onSwitch(() => chat.setAutoCompact())" />
          </div>
          <div v-show="hit('完成通知')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">完成通知</p>
              <p class="muted">回合结束后发送系统通知，由主进程处理，不额外唤醒模型。</p>
            </div>
            <el-switch :model-value="chat.notifyOnDone" @change="onSwitch(() => chat.setNotifyOnDone())" />
          </div>
        </section>

        <section id="settings-agent" v-show="hitAny(agentRowLabels)" class="settings-cat">
          <h2>工作区与权限</h2>
          <p class="cat-intro">工具执行范围由这里的权限决定；改动只影响之后的工具调用，不会追溯已执行的动作。</p>
          <div v-show="hit('执行权限')" class="settings-row is-wrap">
            <div class="settings-row-text">
              <p class="settings-row-title">执行权限</p>
              <p class="muted">{{ permissionOptions.find((item) => item.value === chat.permission)?.hint }}</p>
            </div>
            <el-popover ref="permissionPopRef" placement="bottom-end" :width="292" trigger="click">
              <template #reference>
                <button type="button" :class="['settings-select-btn', `perm-${chat.permission}`]" aria-label="选择执行权限">
                  <span class="perm-dot" :data-tone="permissionOptions.find((item) => item.value === chat.permission)?.tone"></span>
                  <span>{{ permissionLabel(chat.permission) }}</span>
                  <el-icon aria-hidden="true"><ArrowDown /></el-icon>
                </button>
              </template>
              <div class="settings-menu" role="menu" aria-label="执行权限">
                <button
                  v-for="item in permissionOptions"
                  :key="item.value"
                  type="button"
                  role="menuitemradio"
                  :aria-checked="chat.permission === item.value"
                  :class="['settings-menu-item', { active: chat.permission === item.value }]"
                  @click="chat.setPermission(item.value); hidePopover(permissionPopRef)"
                >
                  <span class="perm-dot" :data-tone="item.tone" aria-hidden="true"></span>
                  <span class="settings-menu-text">
                    <strong>{{ item.label }}</strong>
                    <em>{{ item.hint }}</em>
                  </span>
                  <el-icon v-if="chat.permission === item.value" class="settings-menu-check" aria-hidden="true"><Check /></el-icon>
                </button>
              </div>
            </el-popover>
          </div>
          <div v-show="hit('剥离 AI 署名')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">剥离 AI 署名</p>
              <p class="muted">提交与合并信息在执行前自动移除 Co-Authored-By、Generated with 等机器人尾注，保留人类署名。</p>
            </div>
            <el-switch :model-value="chat.stripAgentCredits" @change="onSwitch(() => chat.setStripAgentCredits())" />
          </div>
          <div v-show="hit('工作区目录')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">工作区目录</p>
              <p class="muted">{{ chat.workspace.available && chat.workspace.cwd ? chat.workspace.cwd : "工作区未接入；桌面端启动后可在此查看或更换目录。" }}</p>
            </div>
            <button
              v-if="chat.isElectron && chat.workspace.available"
              type="button"
              class="settings-more"
              :disabled="chat.loading"
              @click="chat.pickWorkspaceDirectory()"
            >更换目录</button>
          </div>
        </section>

        <section id="settings-features" v-show="hitAny(featureItems.map((feature) => feature.label))" class="settings-cat">
          <h2>功能开关</h2>
          <p class="cat-intro">关闭后隐藏对应入口（活动栏图标与本页「打开」按钮），不影响已保存的数据。</p>
          <template v-for="feature in featureItems" :key="feature.key">
            <div v-show="hit(feature.label)" class="settings-row">
              <div class="settings-row-text">
                <p class="settings-row-title">{{ feature.label }}</p>
                <p class="muted">{{ feature.description }}</p>
              </div>
              <div class="settings-row-actions">
                <button v-if="chat.featureToggles[feature.key]" type="button" class="settings-more" @click="router.push(feature.path)">打开</button>
                <el-switch :model-value="chat.featureToggles[feature.key]" @change="onSwitch(() => chat.setFeature(feature.key))" />
              </div>
            </div>
          </template>
        </section>

        <section id="settings-general" v-show="hitAny(generalRowLabels)" class="settings-cat">
          <h2>常规</h2>
          <div v-show="hit('模型连接')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">模型连接</p>
              <p class="muted">厂商预设、获取模型列表与思考等级统一在「模型配置」页随时修改。</p>
            </div>
            <button type="button" class="settings-more" @click="router.push('/model')">打开</button>
          </div>
          <div v-show="hit('快捷键')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">快捷键</p>
              <p class="muted">查看全部键盘快捷键。</p>
            </div>
            <button type="button" class="settings-more" @click="chat.openDialog('keymap')">查看</button>
          </div>
          <div v-show="hit('命令面板')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">命令面板</p>
              <p class="muted">按 Ctrl+K 搜索会话、切换页面或执行常用操作。</p>
            </div>
            <button type="button" class="settings-more" @click="chat.togglePalette(true)">打开</button>
          </div>
        </section>

        <section id="settings-appearance" v-show="hitAny(appearanceRowLabels)" class="settings-cat">
          <h2>外观与编辑</h2>
          <div v-show="hit('发送键')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">发送键</p>
              <p class="muted">{{ chat.sendWithEnter ? "按 Enter 直接发送消息" : "按 Ctrl+Enter 发送消息" }}</p>
            </div>
            <el-switch :model-value="chat.sendWithEnter" @change="onSwitch(() => chat.setSendWithEnter())" />
          </div>
          <div v-show="hit('布局密度')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">布局密度</p>
              <p class="muted">{{ chat.density === "compact" ? "紧凑布局，显示更多内容" : "舒适布局，行距更宽松" }}</p>
            </div>
            <el-switch :model-value="chat.density === 'compact'" @change="onSwitch(() => chat.setDensity())" />
          </div>
          <div v-show="hit('主题')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">主题</p>
              <p class="muted">{{ chat.theme === "dark" ? "深色主题" : "浅色主题" }}</p>
            </div>
            <el-switch :model-value="chat.theme === 'dark'" @change="onSwitch(() => chat.setTheme())" />
          </div>
          <div v-show="hit('会话栏')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">会话栏</p>
              <p class="muted">{{ chat.sidebarCollapsed ? "会话栏已折叠" : "会话栏展开显示" }}</p>
            </div>
            <el-switch :model-value="!chat.sidebarCollapsed" @change="onSwitch(() => chat.toggleSidebar())" />
          </div>
          <div v-show="hit('Vim 编辑')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">Vim 编辑</p>
              <p class="muted">输入框启用 Vim 按键习惯。</p>
            </div>
            <el-switch :model-value="chat.vimMode" @change="onSwitch(() => chat.setVim())" />
          </div>
        </section>

        <section id="settings-data" v-show="hitAny(dataRowLabels)" class="settings-cat">
          <h2>数据与隐私</h2>
          <div v-show="hit('本地缓存目录') || hit('更换数据目录')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">本地缓存目录</p>
              <p class="muted">{{ cacheDirectory ? cacheDirectory : "网页预览：会话和附件保存在当前浏览器的 IndexedDB 中。" }}</p>
            </div>
            <button v-if="chat.isElectron && cacheDirectory" v-show="hit('更换数据目录')" type="button" class="settings-more" @click="onChangeDirectory">更换</button>
          </div>
          <div v-show="hit('导出全部会话') || hit('导出当前会话') || hit('导入备份')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">备份与恢复</p>
              <p class="muted">导出不含 API Key；导入按会话 id 合并，不清空现有记录。</p>
            </div>
            <div class="settings-row-actions">
              <button type="button" class="settings-more" @click="chat.exportBackup()">导出全部</button>
              <button type="button" class="settings-more" @click="chat.exportThread('markdown')">导出当前</button>
              <button type="button" class="settings-more" @click="backupInput?.click()">导入</button>
              <input ref="backupInput" class="file-input" type="file" accept="application/json,.json" @change="onImport" />
            </div>
          </div>
          <p v-if="directoryError" class="muted">{{ directoryError }}</p>
        </section>

        <el-descriptions v-show="!searchQuery.trim()" class="settings-list" :column="1" border>
          <el-descriptions-item label="产品">998_code · {{ chat.isElectron ? "桌面端" : "网页端" }}</el-descriptions-item>
          <el-descriptions-item label="后端地址">{{ apiBaseUrl }}</el-descriptions-item>
          <el-descriptions-item label="会话">{{ chat.threads.length }} · 归档 {{ chat.archivedThreads.length }} · 最近删除 {{ chat.deletedThreads.length }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </div>
  </div>
</template>
