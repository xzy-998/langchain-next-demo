<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import { Delete, Plus, Refresh } from "@element-plus/icons-vue";
import { useChatStore } from "../../../stores/chat";
import { createWorkflowId, useWorkflowStore } from "../../../stores/workflow";
import { LLM_PROVIDERS, PROVIDER_GROUPS, findProvider } from "../../../lib/llm-catalog";
import type { ModelProfile } from "../../../../../../src/workflows/workflow-types";

const chat = useChatStore();
const workflow = useWorkflowStore();
const apiBaseUrl = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");

// 连接区照 cc-switch：预设厂商以 chips 呈现，点选即填地址，通常只需再填 Key。
const providerId = ref("custom");
const bar = ref({ name: "", baseUrl: "", apiKey: "" });
const modelsLoading = ref(false);

const presetGroups = computed(() =>
  PROVIDER_GROUPS.map((group) => ({ group, providers: LLM_PROVIDERS.filter((item) => item.group === group && item.id !== "custom") })),
);
const effortLevels = ["minimal", "low", "medium", "high", "xhigh"] as const;
const effortLabels: Record<string, string> = { minimal: "极简", low: "低", medium: "中", high: "高", xhigh: "极高" };
const providerHint = computed(() => {
  const preset = findProvider(providerId.value);
  if (preset?.baseUrl) return `只需填写 API Key，请求地址已预设（${preset.baseUrl}）。`;
  return "自定义 OpenAI 兼容地址；修改后需要重启应用才会对新会话生效。";
});

function pickProvider(id: string) {
  providerId.value = id;
  const provider = findProvider(id);
  if (provider?.baseUrl) bar.value.baseUrl = provider.baseUrl;
}

// 老用户迁移：只用过旧的「当前聊天连接」、模型库为空时，把现有连接转成表格里的一行。
onMounted(() => {
  if (workflow.models.length) return;
  const baseUrl = chat.baseUrl.trim();
  if (!baseUrl) return;
  workflow.addModel({ id: createWorkflowId(), name: chat.model.trim() ? `${chat.model.trim()}（现有连接）` : "现有连接", baseUrl, model: chat.model.trim() }, chat.apiKey.trim());
});

// 拉取服务实际模型列表，每个模型自动成为表格里一行，可再随时改。
async function fetchModelList() {
  const endpoint = bar.value.baseUrl.trim();
  const key = bar.value.apiKey.trim();
  if (!endpoint || !key) {
    ElMessage.warning("先填写 API Base URL 和 API Key，再获取模型列表");
    return;
  }
  modelsLoading.value = true;
  try {
    const response = await fetch(`${apiBaseUrl}/api/models`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey: key, baseUrl: endpoint }),
    });
    const data = (await response.json()) as { models?: string[]; error?: string };
    if (!response.ok) throw new Error(data.error || "获取模型失败");
    const list = data.models || [];
    if (!list.length) {
      ElMessage.warning("服务未返回模型列表，可手动添加");
      return;
    }
    const existing = new Set(workflow.models.map((item) => `${item.model}@${item.baseUrl}`));
    let added = 0;
    for (const model of list) {
      if (existing.has(`${model}@${endpoint}`)) continue;
      workflow.saveModel({ id: createWorkflowId(), name: model, baseUrl: endpoint, model }, key);
      added += 1;
    }
    // 同地址已有行的密钥一并刷新，Key 换新后无需删除重建。
    for (const item of workflow.models) {
      if (item.baseUrl.trim() === endpoint) workflow.apiKeys[item.id] = key;
    }
    ElMessage.success(added ? `已添加 ${added} 个模型，可直接在表格里修改` : "模型列表无新增");
  } catch (fetchError) {
    ElMessage.error(fetchError instanceof Error ? fetchError.message : "获取模型失败，请检查地址与密钥");
  } finally {
    modelsLoading.value = false;
  }
}

// 手动添加一行空白模型，沿用连接栏的地址与密钥；字段留空由用户在表格里填。
function addManualRow() {
  const endpoint = bar.value.baseUrl.trim();
  if (!endpoint) {
    ElMessage.warning("先在上方填写 API Base URL，再手动添加");
    return;
  }
  workflow.addModel({ id: createWorkflowId(), name: bar.value.name.trim(), baseUrl: endpoint, model: "" }, bar.value.apiKey.trim());
  ElMessage.success("已添加一行，直接在表格里填写并随时修改");
}

// 行内编辑即时合并保存，深度监听会自动持久化；编辑期间允许留空，使用时再校验。
function patchRow(id: string, patch: { name?: string; model?: string; contextWindow?: number; effort?: string }) {
  workflow.updateModel(id, patch);
}

function removeRow(id: string) {
  const message = workflow.deleteModel(id);
  if (message) ElMessage.error(message);
}

function useInChat(id: string) {
  const message = workflow.useModelInChat(id);
  if (message) ElMessage.error(message);
  else ElMessage.success("已用于当前聊天");
}

// cc-switch 的「当前使用」标记：地址与模型都与当前聊天一致。
function isActiveRow(profile: ModelProfile) {
  return profile.baseUrl.trim() === chat.baseUrl.trim() && Boolean(profile.model.trim()) && profile.model.trim() === chat.model.trim();
}
</script>

<template>
  <!-- 模型配置：cc-switch 式单入口。预设厂商选地址，表格行内随时改，用于聊天即切当前连接。 -->
  <section class="model-library">
    <header><h2>模型连接</h2><p>选择预设厂商后通常只需填写 API Key；表格里的修改即时保存到本地，随时可改。</p></header>

    <div class="connect-bar">
      <p class="connect-label">预设供应商</p>
      <div class="preset-groups">
        <div class="preset-row">
          <button type="button" :class="['preset-chip', { on: providerId === 'custom' }]" @click="pickProvider('custom')">自定义配置</button>
        </div>
        <div v-for="group in presetGroups" :key="group.group" class="preset-row">
          <span class="preset-group">{{ group.group }}</span>
          <div class="preset-chips">
            <button
              v-for="provider in group.providers"
              :key="provider.id"
              type="button"
              :class="['preset-chip', { on: providerId === provider.id }]"
              @click="pickProvider(provider.id)"
            >{{ provider.label }}</button>
          </div>
        </div>
      </div>
      <p class="connect-hint">{{ providerHint }}</p>
      <div class="connect-fields">
        <label>显示名称（选填）<el-input v-model="bar.name" aria-label="模型显示名称" placeholder="留空自动取名" /></label>
        <label>API Base URL<el-input v-model="bar.baseUrl" aria-label="模型库接口地址" placeholder="https://api.deepseek.com" /></label>
        <label>API Key<el-input v-model="bar.apiKey" type="password" show-password autocomplete="off" aria-label="模型库 API Key" placeholder="保存后在本地保留" /></label>
      </div>
      <div class="connect-actions">
        <button type="button" class="chip primary" :disabled="modelsLoading" @click="fetchModelList"><el-icon><Refresh /></el-icon>{{ modelsLoading ? "获取中…" : "获取模型列表" }}</button>
        <button type="button" class="chip" @click="addManualRow"><el-icon><Plus /></el-icon>手动添加</button>
      </div>
    </div>

    <div v-if="!workflow.models.length" class="empty-note">还没有模型。用上方「获取模型列表」一键拉取，或「手动添加」。</div>

    <div v-else class="model-table" role="table" aria-label="模型列表">
      <div class="model-head" role="row">
        <span role="columnheader">菜单显示名</span>
        <span role="columnheader">实际请求模型</span>
        <span role="columnheader">上下文窗口</span>
        <span role="columnheader">思考等级</span>
        <span role="columnheader"></span>
      </div>
      <div v-for="profile in workflow.models" :key="profile.id" class="model-line" role="row">
        <el-input v-model="profile.name" aria-label="菜单显示名" placeholder="显示名" @change="patchRow(profile.id, { name: profile.name })" />
        <el-input v-model="profile.model" aria-label="实际请求模型" placeholder="模型 ID" @change="patchRow(profile.id, { model: profile.model })" />
        <el-input-number
          v-model="profile.contextWindow"
          class="cell-number"
          :min="0"
          :step="1000"
          :controls="false"
          placeholder="未设置"
          aria-label="上下文窗口"
          @change="(value: number | undefined) => patchRow(profile.id, { contextWindow: value || undefined })"
        />
        <el-select :model-value="profile.effort || ''" class="cell-select" aria-label="思考等级" @change="(value: string) => patchRow(profile.id, { effort: value })">
          <el-option value="" label="跟随对话" />
          <el-option v-for="level in effortLevels" :key="level" :value="level" :label="effortLabels[level]" />
        </el-select>
        <span class="line-actions">
          <span v-if="isActiveRow(profile)" class="active-tag">当前使用</span>
          <button v-else type="button" class="chip" @click="useInChat(profile.id)">用于聊天</button>
          <button type="button" class="row-delete" title="删除" :aria-label="`删除 ${profile.name || profile.model}`" @click="removeRow(profile.id)">
            <el-icon aria-hidden="true"><Delete /></el-icon>
          </button>
        </span>
      </div>
    </div>
    <p class="table-hint">思考等级决定该模型用于聊天时的推理力度；「跟随对话」表示使用输入框当前选择的强度。表格修改即时保存到本地。</p>
  </section>
</template>

<style scoped>
.model-library { margin-top: 28px; padding: 24px; border: 1px solid var(--line); border-radius: 16px; }
h2, h3, p { margin-top: 0; }
p, .empty-note, small { color: var(--muted); }
/* 连接区：cc-switch 式预设 chips + 三字段 + 主操作。 */
.connect-bar { margin-bottom: 18px; padding: 16px; border: 1px solid var(--line); border-radius: 12px; }
.connect-label { margin: 0 2px 10px; font-size: 13px; font-weight: 600; color: var(--ink); }
.preset-groups { display: grid; gap: 8px; }
.preset-row { display: flex; align-items: flex-start; gap: 10px; }
.preset-row > .preset-chip { flex: 0 0 auto; }
.preset-group { flex: 0 0 34px; padding-top: 6px; font-size: 12px; color: var(--muted); }
.preset-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.preset-chip {
  border: 1px solid color-mix(in srgb, var(--ink) 12%, transparent);
  border-radius: 999px;
  padding: 5px 13px;
  background: transparent;
  color: var(--ink);
  font-size: 12.5px;
  cursor: pointer;
}
.preset-chip:hover { background: color-mix(in srgb, var(--ink) 8%, transparent); }
.preset-chip.on { background: var(--ink); border-color: var(--ink); color: var(--bg); }
.connect-hint { margin: 12px 2px; font-size: 12px; }
.connect-fields { display: grid; grid-template-columns: minmax(140px, 1fr) minmax(220px, 1.4fr) minmax(180px, 1fr); gap: 12px; }
.connect-fields label { display: block; margin: 0; font-size: 12px; }
.connect-fields :deep(.el-input), .connect-fields :deep(.el-select) { margin-top: 6px; }
.connect-actions { display: flex; gap: 8px; margin-top: 12px; }
.connect-actions .chip { display: inline-flex; align-items: center; gap: 6px; margin: 0; }
.connect-actions .chip.primary { background: var(--ink); border-color: var(--ink); color: var(--bg); }
.connect-actions .chip.primary:disabled { opacity: 0.5; }
.model-table { margin-top: 4px; }
.model-head, .model-line { display: grid; grid-template-columns: minmax(120px, 1.2fr) minmax(140px, 1.4fr) 110px 120px minmax(150px, auto); gap: 10px; align-items: center; padding: 8px 4px; border-bottom: 1px solid var(--line); }
.model-head { font-size: 12px; color: var(--muted); border-bottom-width: 2px; }
.cell-select, .cell-number { width: 100%; }
.cell-number :deep(.el-input__inner) { text-align: left; }
.model-line :deep(.el-input__wrapper), .model-line :deep(.el-select__wrapper) { background: transparent; box-shadow: 0 0 0 1px var(--line) inset; }
.model-line :deep(.el-input__wrapper.is-focus), .model-line :deep(.el-select__wrapper.is-focused) { box-shadow: 0 0 0 1px color-mix(in srgb, var(--ink) 35%, transparent) inset; }
.line-actions { display: flex; align-items: center; gap: 6px; justify-content: flex-end; }
.line-actions .chip { margin: 0; white-space: nowrap; }
.active-tag {
  flex: 0 0 auto;
  padding: 3px 10px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ok) 14%, transparent);
  color: var(--ok);
  font-size: 12px;
  white-space: nowrap;
}
.row-delete {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
}
.row-delete:hover { background: color-mix(in srgb, var(--danger) 14%, transparent); color: var(--danger); }
.table-hint { margin-top: 12px; font-size: 12px; }
@media (max-width: 900px) {
  .connect-fields { grid-template-columns: 1fr; }
  .model-head { display: none; }
  .model-line { grid-template-columns: 1fr 1fr; }
  .model-library { padding: 16px; }
}
</style>
