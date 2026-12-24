<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useChatStore } from "../../stores/chat";
import { BUILTIN_SKILLS } from "../../lib/workbench-helpers";

const chat = useChatStore();
const renameTitle = ref("");
const skillName = ref("");
const skillPrompt = ref("");
const skillDescription = ref("");
const visible = computed({
  get: () => typeof chat.dialog === "string" && chat.dialog !== "find",
  set: (value) => { if (!value) chat.openDialog(null); },
});
const title = computed(() => {
  const key = typeof chat.dialog === "string" ? chat.dialog : "";
  return ({
    status: "会话状态",
    keymap: "快捷键",
    feedback: "导出日志",
    rename: "重命名会话",
    skills: "技能",
  } as Record<string, string>)[key] || "对话框";
});

// 技能名只允许小写字母、数字与短横线，确保 $名称 能被输入框解析并展开。
function saveSkill() {
  const name = skillName.value.trim().replace(/^\$/, "").toLowerCase();
  if (!name || !skillPrompt.value.trim()) {
    chat.notify("请填写技能名称和技能提示词");
    return;
  }
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) {
    chat.notify("技能名只能包含小写字母、数字和短横线，且以字母或数字开头");
    return;
  }
  chat.addSkill({
    name,
    description: skillDescription.value.trim() || name,
    prompt: skillPrompt.value.trim(),
    enabled: true,
  });
  skillName.value = "";
  skillPrompt.value = "";
  skillDescription.value = "";
}

// 每次打开重命名或技能对话框时初始化输入，避免残留上次未提交内容。
watch(() => chat.dialog, (name) => {
  if (name === "rename") renameTitle.value = chat.thread.title;
  if (name === "skills") {
    skillName.value = "";
    skillDescription.value = "";
    skillPrompt.value = "";
  }
});

function downloadLogs() {
  const blob = new Blob([JSON.stringify({ thread: chat.thread, plugins: chat.uiPlugins() }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${chat.thread.title || "thread"}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <el-dialog v-model="visible" :title="title" width="520px" destroy-on-close align-center>
    <div v-if="chat.dialog === 'status'" class="status-grid">
      <p><strong>模型</strong>{{ chat.model || "未选择" }}</p>
      <p><strong>模式</strong>{{ chat.thread.mode }}</p>
      <p><strong>权限</strong>{{ chat.permission }}</p>
      <p><strong>推理</strong>{{ chat.effort }} · {{ chat.fast ? "fast" : "normal" }}</p>
      <p><strong>语气</strong>{{ chat.personality }}</p>
      <p><strong>目标</strong>{{ chat.thread.goal || "无" }}</p>
      <p v-if="chat.isElectron"><strong>工作区</strong>{{ chat.workspace.available ? chat.workspace.cwd || "已接入" : "未接入" }}</p>
      <p v-if="chat.isElectron"><strong>MCP</strong>在插件页管理服务器连接</p>
      <p><strong>宿主插件</strong>{{ chat.hostPlugins.length }}</p>
      <p><strong>界面插件</strong>{{ chat.uiPlugins().length }}</p>
      <p v-if="chat.usage"><strong>用量</strong>in {{ chat.usage.input }} / out {{ chat.usage.output }}</p>
    </div>

    <div v-else-if="chat.dialog === 'keymap'" class="keymap-list">
      <p v-if="chat.sendWithEnter && chat.pluginEnabled('queue')"><kbd>Enter</kbd> 发送；生成中则加入队列</p>
      <p v-else-if="chat.sendWithEnter"><kbd>Enter</kbd> 发送</p>
      <p v-else-if="chat.pluginEnabled('queue')"><kbd>Ctrl+Enter</kbd> 发送；生成中则中断并立即发送</p>
      <p v-else><kbd>Ctrl+Enter</kbd> 发送</p>
      <p><kbd>Shift+Enter</kbd> 换行<template v-if="chat.sendWithEnter && chat.pluginEnabled('queue')"> · <kbd>Ctrl+Enter</kbd> 中断并立即发送</template></p>
      <p><kbd>Esc</kbd> 中断当前回复（草稿保留）</p>
      <p>中断后点 <strong>继续执行</strong>，或空输入按 <kbd>Enter</kbd> / <kbd>/continue</kbd></p>
      <p v-if="chat.pluginEnabled('queue')">空输入再按 <kbd>Enter</kbd> 会立即发送队列第一条</p>
      <p><kbd>/</kbd> 斜杠命令 · <kbd>/stop</kbd> 中断<template v-if="chat.isElectron"> · <kbd>@</kbd> 文件</template> · <kbd>$</kbd> 技能</p>
      <p v-if="chat.pluginEnabled('find')"><kbd>Ctrl+F</kbd> 查找 · <kbd>Enter</kbd> 下一项 · <kbd>Shift+Enter</kbd> 上一项</p>
      <p><kbd>Ctrl+O</kbd> 复制最近回复 · <kbd>↑</kbd> / <kbd>↓</kbd> 翻看历史输入</p>
      <p><kbd>Ctrl+K</kbd> 命令面板 · <kbd>Ctrl+N</kbd> 新会话 · <kbd>Ctrl+L</kbd> 聚焦输入</p>
      <p><kbd>Ctrl+B</kbd> 任务侧栏 · <kbd>Ctrl+Shift+E</kbd> 导出</p>
      <p><kbd>/pin</kbd> 置顶 · <kbd>/export</kbd> 导出 Markdown</p>
    </div>

    <div v-else-if="chat.dialog === 'feedback'">
      <p>日志只在本地生成，不会上传。</p>
      <div class="settings-actions">
        <el-button type="primary" @click="chat.exportThread('markdown')">导出 Markdown</el-button>
        <el-button @click="downloadLogs">下载 JSON</el-button>
      </div>
    </div>

    <div v-else-if="chat.dialog === 'rename'">
      <el-input v-model="renameTitle" :placeholder="chat.thread.title" @keyup.enter="chat.renameThread(renameTitle || chat.thread.title)" />
      <el-button class="dialog-save" type="primary" @click="chat.renameThread(renameTitle || chat.thread.title)">保存</el-button>
    </div>

    <div v-else-if="chat.dialog === 'skills'">
      <ul class="skill-list">
        <li v-for="skill in [...BUILTIN_SKILLS, ...chat.customSkills]" :key="skill.name">
          <code>${{ skill.name }}</code>
          <span>{{ skill.description }}</span>
        </li>
      </ul>
      <el-input v-model="skillName" placeholder="技能名" />
      <el-input v-model="skillDescription" placeholder="简介" />
      <el-input v-model="skillPrompt" type="textarea" placeholder="技能提示词" :rows="3" />
      <el-button class="dialog-save" type="primary" @click="saveSkill">添加技能</el-button>
    </div>
  </el-dialog>
</template>

<style scoped>
/* 对话框内容：留白 + 灰度分层，行间极淡分隔线；动作按钮右对齐胶囊。 */
p { margin: 0 0 6px; color: var(--muted); font-size: 13px; line-height: 1.65; }
.status-grid p {
  display: flex;
  gap: 12px;
  margin: 0;
  padding: 8px 0;
  align-items: baseline;
  color: var(--ink);
  font-size: 13px;
  line-height: 1.55;
}
.status-grid p + p { border-top: 1px solid color-mix(in srgb, var(--ink) 7%, transparent); }
.status-grid strong { flex: 0 0 76px; min-width: 0; font-weight: 400; color: var(--muted); font-size: 12px; }
.keymap-list p { margin: 0; padding: 6px 0; }
.keymap-list p + p { border-top: 1px solid color-mix(in srgb, var(--ink) 7%, transparent); }
.keymap-list kbd { border-radius: 6px; border-color: color-mix(in srgb, var(--ink) 10%, transparent); }
.settings-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 20px; }
.settings-actions .el-button { border-radius: 999px; }
.dialog-save { display: flex; width: fit-content; min-width: 88px; justify-content: center; margin: 16px 0 0 auto; border-radius: 999px; }
.skill-list { margin: 0 0 4px; }
.skill-list li { gap: 12px; margin: 0; padding: 7px 0; align-items: baseline; }
.skill-list li + li { border-top: 1px solid color-mix(in srgb, var(--ink) 7%, transparent); }
.skill-list code { flex: 0 0 92px; color: var(--ink); font-size: 12px; }
.skill-list span { color: var(--muted); font-size: 12px; line-height: 1.5; }
.skill-list + .el-input { margin-top: 14px; }
.el-input + .el-input { margin-top: 8px; }
:deep(.el-input__wrapper),
:deep(.el-textarea__inner) { border-radius: 10px; }
</style>
