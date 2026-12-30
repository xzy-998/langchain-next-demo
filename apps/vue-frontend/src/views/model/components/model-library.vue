<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Back, Connection, Delete, EditPen, Plus, Refresh, VideoPlay } from "@element-plus/icons-vue";
import { useChatStore } from "../../../stores/chat";
import { createWorkflowId, useWorkflowStore } from "../../../stores/workflow";
import { LLM_PROVIDERS, PROVIDER_GROUPS, findProvider, normalizeProviderBaseUrl } from "../../../lib/llm-catalog";
import { maskSensitiveText } from "../../../lib/sensitive-words";
import { MAX_MODEL_API_KEY_LENGTH } from "../../../lib/workflow-state";
import type { ModelProfile, ModelProvider } from "../../../../../../src/workflows/workflow-types";

const chat = useChatStore();
const workflow = useWorkflowStore();
const apiBaseUrl = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");

const effortLevels = ["minimal", "low", "medium", "high", "xhigh"] as const;
const effortLabels: Record<string, string> = { minimal: "极简", low: "低", medium: "中", high: "高", xhigh: "极高" };
// 上下文窗口下拉档位：默认 128000，长上下文模型可选 1M。
const contextWindowOptions = [
  { label: "128000", value: 128000 },
  { label: "1M", value: 1000000 },
];
// 上下文窗口选项：两档标准值之外，历史保存的自定义数值原样保留为额外选项。
function contextWindowSelectOptions(current?: number) {
  if (current === undefined || contextWindowOptions.some((item) => item.value === current)) return contextWindowOptions;
  return [...contextWindowOptions, { label: String(current), value: current }];
}

// 编辑态：null 显示供应商卡片列表，非 null 显示整页编辑表单；保存前所有改动只落在草稿里。
const editing = ref<ModelProvider | null>(null);
// 服务模型列表：最近一次拉取的完整模型 ID，供选择器补选其余模型。
const availableModels = ref<string[]>([]);
const modelsLoading = ref(false);
// 连接测试：编辑页内即时验证当前草稿的地址、密钥与首个模型，结果直接显示在表单里。
const testLoading = ref(false);
const testResult = ref<null | { ok: boolean; text: string; hint?: string }>(null);
let testSequence = 0;

// 模型下拉选项：合并服务返回列表与当前行已有模型，既可选已拉取模型也可输入自定义 ID。
const modelOptions = computed(() => {
  const names = new Set(availableModels.value);
  for (const model of editing.value?.models || []) {
    const name = model.model.trim();
    if (name) names.add(name);
  }
  return Array.from(names);
});

const presetGroups = computed(() =>
  PROVIDER_GROUPS.map((group) => ({ group, providers: LLM_PROVIDERS.filter((item) => item.group === group && item.id !== "custom") })),
);

function hostOf(url: string) {
  try { return new URL(url).hostname; } catch { return url; }
}

function blankProvider(): ModelProvider {
  return { id: createWorkflowId(), name: "", remark: "", website: "", apiKey: "", baseUrl: "", presetId: "custom", models: [], subModelId: "", subEffort: "" };
}

// 预设厂商 chips：点选即填请求地址并自动补全缺省 /v1，同时清空上一个服务的模型选项；无预设地址时清空旧地址。
function pickProvider(id: string) {
  if (!editing.value) return;
  editing.value.presetId = id;
  availableModels.value = [];
  const provider = findProvider(id);
  editing.value.baseUrl = provider?.baseUrl ? normalizeProviderBaseUrl(provider.baseUrl) : "";
}

// 同步更新供应商地址与模型行地址；地址实际变化时清空旧的服务模型选项。
function applyDraftBaseUrl(next: string) {
  const draft = editing.value;
  if (!draft) return;
  const previous = draft.baseUrl.trim().replace(/\/+$/, "");
  if (previous !== next) availableModels.value = [];
  draft.baseUrl = next;
  for (const model of draft.models) {
    const current = model.baseUrl.trim().replace(/\/+$/, "");
    if (!current || current === previous) model.baseUrl = next;
  }
}

// 输入框失焦时自动补全根地址的 /v1，用户无需手动补路径。
function normalizeDraftBaseUrl() {
  const draft = editing.value;
  if (!draft) return;
  const next = normalizeProviderBaseUrl(draft.baseUrl);
  if (next && next !== draft.baseUrl) applyDraftBaseUrl(next);
}

// 打开编辑表单并清空上一次拉取的服务模型选项，避免跨供应商串用；旧模型没有上下文窗口时默认按 128000 显示。
function openEdit(provider?: ModelProvider) {
  availableModels.value = [];
  testSequence += 1;
  testResult.value = null;
  testLoading.value = false;
  if (!provider) {
    editing.value = blankProvider();
    return;
  }
  const draft = JSON.parse(JSON.stringify(provider)) as ModelProvider;
  for (const model of draft.models) {
    if (!model.contextWindow) model.contextWindow = 128000;
  }
  editing.value = draft;
}

function cancelEdit() {
  testSequence += 1;
  testResult.value = null;
  testLoading.value = false;
  editing.value = null;
}

// 保存前自动补全根地址的 /v1，并把名称、Key 与地址等草稿字段写入供应商配置。
async function saveDraft() {
  if (!editing.value) return;
  normalizeDraftBaseUrl();
  const message = workflow.upsertProvider(editing.value);
  if (message) {
    ElMessage.error(message);
    return;
  }
  editing.value = null;
  ElMessage.success("供应商配置已保存");
}

async function removeProvider(provider: ModelProvider) {
  try {
    await ElMessageBox.confirm(`删除供应商「${provider.name}」将同时移除它的模型列表。`, "删除供应商", { confirmButtonText: "删除", cancelButtonText: "取消", type: "warning" });
  } catch {
    return;
  }
  const message = workflow.deleteProvider(provider.id);
  if (message) ElMessage.error(message);
  else ElMessage.success("已删除");
}

function useProviderNow(provider: ModelProvider) {
  const message = workflow.useProvider(provider.id);
  if (message) ElMessage.error(message);
  else ElMessage.success(`已切换到「${provider.name}」`);
}

// 拉取该供应商服务的真实模型列表：地址缺省 /v1 时自动补全，首次只默认放 4 个，其余从服务列表选择。
async function fetchModelList() {
  const draft = editing.value;
  if (!draft) return;
  const key = draft.apiKey.trim();
  const typedEndpoint = draft.baseUrl.trim();
  const endpoint = normalizeProviderBaseUrl(typedEndpoint);
  if (!endpoint || !key) {
    ElMessage.warning("先填写 API 请求地址和 API Key，再获取模型列表");
    return;
  }
  if (endpoint !== typedEndpoint) applyDraftBaseUrl(endpoint);
  modelsLoading.value = true;
  try {
    const response = await fetch(`${apiBaseUrl}/api/models`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey: key, baseUrl: endpoint }),
    });
    const data = (await response.json()) as { models?: string[]; baseUrl?: string; error?: string };
    if (!response.ok) throw new Error(data.error || "获取模型失败");
    const effectiveEndpoint = data.baseUrl || endpoint;
    if (data.baseUrl && data.baseUrl !== endpoint) applyDraftBaseUrl(data.baseUrl);
    const prefix = effectiveEndpoint !== typedEndpoint ? `已自动改用 ${effectiveEndpoint}，` : "";
    const list = data.models || [];
    const uniqueModels = Array.from(new Set(list));
    availableModels.value = uniqueModels;
    if (!uniqueModels.length) {
      ElMessage.warning(`${prefix}服务未返回模型列表，可手动添加`);
      return;
    }
    let added = 0;
    // 首次拉取只默认放进前 4 个模型，其余留给你从下拉列表里自行选择。
    if (!draft.models.length) {
      for (const model of uniqueModels.slice(0, 4)) {
        draft.models.push({ id: createWorkflowId(), name: model, baseUrl: effectiveEndpoint, model, contextWindow: 128000 });
        added += 1;
      }
    }
    ElMessage.success(added ? `${prefix}已获取 ${uniqueModels.length} 个模型，已默认放入前 ${added} 个，可在每行下拉中切换` : `${prefix}已获取 ${uniqueModels.length} 个模型，可在每行下拉中选择`);
  } catch (fetchError) {
    ElMessage.error(fetchError instanceof Error ? fetchError.message : "获取模型失败，请检查地址与密钥");
  } finally {
    modelsLoading.value = false;
  }
}

// 选择或输入模型 ID 后同步空白/同名显示名，方便整行快速切换模型。
function applyModelChoice(profile: ModelProfile, value: string) {
  const previous = profile.model;
  const next = String(value || "").trim();
  profile.model = next;
  if (next && (!profile.name.trim() || profile.name === previous)) profile.name = next;
}

// 手动新增一行空白模型，地址沿用当前供应商并自动补全 /v1，上下文窗口默认 128000。
function addManualModel() {
  const draft = editing.value;
  if (!draft) return;
  draft.models.push({ id: createWorkflowId(), name: "", baseUrl: normalizeProviderBaseUrl(draft.baseUrl), model: "", contextWindow: 128000 });
}

// 连接测试与聊天走同一条服务端路径：地址缺省 /v1 自动补全，成功回显模型回复与耗时，失败透传上游真实错误。
async function testConnection() {
  const draft = editing.value;
  if (!draft) return;
  const key = draft.apiKey.trim();
  const typedEndpoint = draft.baseUrl.trim();
  let endpoint = normalizeProviderBaseUrl(typedEndpoint);
  const model = draft.models.find((item) => item.model.trim())?.model.trim();
  if (!endpoint || !key) {
    ElMessage.warning("先填写 API 请求地址和 API Key，再测试连接");
    return;
  }
  if (!model) {
    ElMessage.warning("先拉取或手动添加一个模型，再测试连接");
    return;
  }
  if (endpoint !== typedEndpoint) applyDraftBaseUrl(endpoint);
  const sequence = ++testSequence;
  testLoading.value = true;
  testResult.value = null;
  try {
    const response = await fetch(`${apiBaseUrl}/api/models/test`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey: key, baseUrl: endpoint, model }),
    });
    const data = (await response.json()) as { ok?: boolean; latencyMs?: number; reply?: string; error?: string; hint?: string; baseUrl?: string };
    if (sequence !== testSequence || !editing.value) return;
    if (data.baseUrl && data.baseUrl !== endpoint) {
      applyDraftBaseUrl(data.baseUrl);
      endpoint = data.baseUrl;
    }
    const seconds = data.latencyMs !== undefined ? `${(data.latencyMs / 1000).toFixed(1)}s` : "";
    if (data.ok) {
      // 连接测试的模型回复与错误信息先在完整文本上过滤敏感词，再按展示长度截断。
      const reply = maskSensitiveText((data.reply || "").trim()).slice(0, 40);
      testResult.value = { ok: true, text: `连接正常${seconds ? ` · ${seconds}` : ""}${reply ? ` · 模型回复：${reply}` : ""}`, hint: data.hint };
    } else {
      testResult.value = { ok: false, text: `连接失败${seconds ? `（${seconds}）` : ""}：${maskSensitiveText(data.error || "未知错误").slice(0, 160)}`, hint: data.hint };
    }
  } catch {
    if (sequence === testSequence && editing.value) testResult.value = { ok: false, text: "连接失败：无法联系本机服务，请确认应用后端已启动" };
  } finally {
    if (sequence === testSequence) testLoading.value = false;
  }
}

function removeModel(id: string) {
  if (!editing.value) return;
  editing.value.models = editing.value.models.filter((item) => item.id !== id);
  if (editing.value.subModelId === id) editing.value.subModelId = "";
}

// 首次使用迁移：只用过旧单连接时，把当前聊天连接转成第一个供应商并自动补全 /v1。
onMounted(() => {
  if (workflow.providers.length) return;
  const baseUrl = normalizeProviderBaseUrl(chat.baseUrl);
  if (!baseUrl) return;
  chat.baseUrl = baseUrl;
  workflow.upsertProvider({ ...blankProvider(), name: chat.model.trim() ? `${chat.model.trim()}（现有连接）` : "现有连接", baseUrl, apiKey: chat.apiKey.trim(), models: chat.model.trim() ? [{ id: createWorkflowId(), name: chat.model.trim(), baseUrl, model: chat.model.trim(), contextWindow: 128000 }] : [] });
});

function subModelOptions(draft: ModelProvider | null): ModelProfile[] {
  return draft ? draft.models.filter((item) => item.model.trim()) : [];
}
</script>

<template>
  <!-- cc-switch 式供应商配置：列表整组切换，编辑页维护名称/Key/地址/模型列表/子代理。 -->
  <section class="model-library">
    <template v-if="!editing">
      <header class="library-head">
        <div><h2>供应商</h2><p>每套配置包含独立的 Key、地址与模型列表，整组切换立即生效；密钥加密保存在本地。</p></div>
        <button type="button" class="chip primary" @click="openEdit()"><el-icon><Plus /></el-icon>添加供应商</button>
      </header>

      <p v-if="!workflow.providers.length" class="empty-note">还没有供应商配置。点「添加供应商」，选预设厂商后填 Key 即可。</p>

      <div v-else class="provider-list">
        <article
          v-for="provider in workflow.providers"
          :key="provider.id"
          :class="['provider-card', { active: provider.id === workflow.activeProviderId }]"
        >
          <div class="provider-main">
            <h3>{{ provider.name }} <span v-if="provider.id === workflow.activeProviderId" class="active-tag">使用中</span></h3>
            <p class="provider-url">{{ hostOf(provider.baseUrl) }}<template v-if="provider.remark"> · {{ provider.remark }}</template> · {{ provider.models.length }} 个模型</p>
          </div>
          <div class="provider-actions">
            <button type="button" class="p-act run" title="用于聊天" :aria-label="`将 ${provider.name} 用于聊天`" @click="useProviderNow(provider)">
              <el-icon aria-hidden="true"><VideoPlay /></el-icon>
            </button>
            <button type="button" class="p-act" title="编辑" :aria-label="`编辑 ${provider.name}`" @click="openEdit(provider)">
              <el-icon aria-hidden="true"><EditPen /></el-icon>
            </button>
            <button type="button" class="p-act danger" title="删除" :aria-label="`删除 ${provider.name}`" @click="removeProvider(provider)">
              <el-icon aria-hidden="true"><Delete /></el-icon>
            </button>
          </div>
        </article>
      </div>
    </template>

    <template v-else>
      <header class="edit-head">
        <button type="button" class="p-act" title="返回列表" aria-label="返回供应商列表" @click="cancelEdit">
          <el-icon aria-hidden="true"><Back /></el-icon>
        </button>
        <h2>{{ workflow.providers.some((item) => item.id === editing?.id) ? "编辑供应商" : "添加供应商" }}</h2>
      </header>

      <div class="edit-section">
        <p class="section-label">预设供应商</p>
        <div class="preset-row custom-row">
          <button type="button" :class="['preset-chip', { on: editing.presetId === 'custom' }]" @click="pickProvider('custom')">自定义配置</button>
        </div>
        <div v-for="group in presetGroups" :key="group.group" class="preset-row">
          <span class="preset-group">{{ group.group }}</span>
          <div class="preset-chips">
            <button
              v-for="provider in group.providers"
              :key="provider.id"
              type="button"
              :class="['preset-chip', { on: editing.presetId === provider.id }]"
              @click="pickProvider(provider.id)"
            >{{ provider.label }}</button>
          </div>
        </div>
      </div>

      <div class="edit-section">
        <div class="field-row">
          <label>名称<span class="required">*</span><el-input v-model="editing.name" aria-label="供应商名称" placeholder="例如：中转站-GPT" /></label>
          <label>备注<el-input v-model="editing.remark" aria-label="供应商备注" placeholder="例如：公司专用账号" /></label>
        </div>
        <label class="field-block">官网链接<el-input v-model="editing.website" aria-label="官网链接" placeholder="https://platform.deepseek.com" /></label>
        <label class="field-block">API Key<span class="required">*</span><el-input v-model="editing.apiKey" type="password" show-password autocomplete="off" :maxlength="MAX_MODEL_API_KEY_LENGTH" aria-label="供应商 API Key" placeholder="保存后在本地加密保留" /></label>
        <label class="field-block">API 请求地址<span class="required">*</span><el-input v-model="editing.baseUrl" aria-label="API 请求地址" placeholder="https://api.deepseek.com/v1" @blur="normalizeDraftBaseUrl" /></label>
        <div class="conn-row">
          <button type="button" class="chip" :disabled="testLoading" @click="testConnection">
            <el-icon aria-hidden="true"><Connection /></el-icon>{{ testLoading ? "测试中…" : "测试连接" }}
          </button>
          <p v-if="testResult" class="conn-result" :class="testResult.ok ? 'ok' : 'fail'">{{ testResult.text }}</p>
        </div>
        <p v-if="testResult?.hint" class="conn-hint">{{ testResult.hint }}</p>
      </div>

      <div class="edit-section">
        <div class="models-head">
          <p class="section-label">模型列表</p>
          <div class="models-actions">
            <button type="button" class="chip" :disabled="modelsLoading" @click="fetchModelList"><el-icon><Refresh /></el-icon>{{ modelsLoading ? "获取中…" : "获取模型列表" }}</button>
            <button type="button" class="chip" @click="addManualModel"><el-icon><Plus /></el-icon>手动添加</button>
          </div>
        </div>
        <p v-if="!editing.models.length" class="empty-note">还没有模型。拉取服务列表或手动添加。</p>
        <div v-else class="model-table" role="table" aria-label="模型列表">
          <div class="model-head" role="row">
            <span role="columnheader">菜单显示名</span>
            <span role="columnheader">实际请求模型</span>
            <span role="columnheader">上下文窗口</span>
            <span role="columnheader">思考等级</span>
            <span role="columnheader"></span>
          </div>
          <div v-for="profile in editing.models" :key="profile.id" class="model-line" role="row">
            <el-input v-model="profile.name" aria-label="菜单显示名" placeholder="显示名" />
            <el-select
              :model-value="profile.model"
              class="cell-select"
              filterable
              allow-create
              default-first-option
              aria-label="实际请求模型"
              placeholder="模型 ID，可输入或选择"
              @update:model-value="applyModelChoice(profile, $event)"
            >
              <el-option v-for="model in modelOptions" :key="model" :label="model" :value="model" />
            </el-select>
            <el-select v-model="profile.contextWindow" class="cell-select" aria-label="上下文窗口" placeholder="选择上下文窗口">
              <el-option
                v-for="option in contextWindowSelectOptions(profile.contextWindow)"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
            <el-select :model-value="profile.effort || ''" class="cell-select" aria-label="思考等级" @update:model-value="profile.effort = $event || undefined">
              <el-option value="" label="未设置" />
              <el-option v-for="level in effortLevels" :key="level" :value="level" :label="effortLabels[level]" />
            </el-select>
            <button type="button" class="p-act danger" title="删除模型" :aria-label="`删除 ${profile.name || profile.model}`" @click="removeModel(profile.id)">
              <el-icon aria-hidden="true"><Delete /></el-icon>
            </button>
          </div>
        </div>
      </div>

      <div class="edit-section">
        <p class="section-label">子代理模型</p>
        <div class="field-row">
          <label>模型<el-select v-model="editing.subModelId" class="sub-select" clearable aria-label="子代理模型" placeholder="跟随当前对话">
            <el-option v-for="profile in subModelOptions(editing)" :key="profile.id" :value="profile.id" :label="profile.name || profile.model" />
          </el-select></label>
          <label>思考等级<el-select v-model="editing.subEffort" class="sub-select" clearable aria-label="子代理思考等级" placeholder="未设置">
            <el-option v-for="level in effortLevels" :key="level" :value="level" :label="effortLabels[level]" />
          </el-select></label>
        </div>
        <p class="section-hint">自动分派任务时，子智能体优先使用这里指定的模型与思考等级。</p>
      </div>

      <footer class="edit-footer">
        <button type="button" class="chip" @click="cancelEdit">取消</button>
        <button type="button" class="chip primary" @click="saveDraft">保存</button>
      </footer>
    </template>
  </section>
</template>

<style scoped>
.model-library { margin-top: 28px; padding: 24px; border: 1px solid var(--line); border-radius: 16px; }
h2, h3, p { margin-top: 0; }
p, .empty-note { color: var(--muted); }
.library-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 14px; }
.library-head p { margin: 4px 0 0; font-size: 12.5px; }
.chip.primary { background: var(--ink); border-color: var(--ink); color: var(--bg); }
/* 供应商卡片：cc-switch 式列表行。 */
.provider-list { display: grid; gap: 10px; }
.provider-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 16px;
  border: 1px solid var(--line);
  border-radius: 14px;
}
.provider-card.active { border-color: color-mix(in srgb, var(--ok) 45%, var(--line)); }
.provider-card h3 { margin: 0; font-size: 14px; }
.provider-url { margin: 4px 0 0; font-size: 12.5px; }
.active-tag {
  margin-left: 8px;
  padding: 2px 9px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ok) 14%, transparent);
  color: var(--ok);
  font-size: 12px;
  font-weight: 400;
  vertical-align: 2px;
}
.provider-actions { display: flex; align-items: center; gap: 4px; flex: 0 0 auto; }
.p-act {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
}
.p-act:hover { background: color-mix(in srgb, var(--ink) 8%, transparent); color: var(--ink); }
.p-act.run:hover { background: color-mix(in srgb, var(--ok) 14%, transparent); color: var(--ok); }
.p-act.danger:hover { background: color-mix(in srgb, var(--danger) 14%, transparent); color: var(--danger); }
/* 编辑页：预设 chips + 分组字段 + 模型表。 */
.edit-head { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
.edit-head h2 { margin: 0; font-size: 16px; }
.edit-section { padding: 14px 0; border-top: 1px solid color-mix(in srgb, var(--ink) 8%, transparent); }
.section-label { margin: 0 2px 10px; font-size: 13px; font-weight: 600; color: var(--ink); }
.preset-row { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 8px; }
.custom-row { margin-bottom: 10px; }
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
.field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 12px; }
.field-block { display: block; margin-bottom: 12px; }
.edit-section label { display: block; font-size: 12px; color: var(--muted); }
.edit-section .el-input, .edit-section .el-select { margin-top: 6px; }
.required { color: var(--danger); margin-left: 2px; }
.models-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.models-actions { display: flex; gap: 8px; }
.models-actions .chip { display: inline-flex; align-items: center; gap: 6px; margin: 0; }
.conn-row { display: flex; align-items: center; gap: 10px; margin: -4px 0 12px; }
.conn-row .chip { display: inline-flex; align-items: center; gap: 6px; margin: 0; flex: none; }
.conn-result { margin: 0; font-size: 12px; line-height: 1.5; min-width: 0; overflow-wrap: anywhere; }
.conn-result.ok { color: var(--ok, #18a058); }
.conn-result.fail { color: var(--danger); }
.conn-hint { margin: -6px 0 12px; font-size: 12px; line-height: 1.5; color: var(--warning, #b8860b); overflow-wrap: anywhere; }
.model-table { margin-top: 10px; }
.model-head, .model-line { display: grid; grid-template-columns: minmax(120px, 1.2fr) minmax(140px, 1.4fr) 130px 120px 34px; gap: 10px; align-items: center; padding: 8px 4px; border-bottom: 1px solid var(--line); }
.model-head { font-size: 12px; color: var(--muted); border-bottom-width: 2px; }
.cell-select { width: 100%; }
.model-line :deep(.el-input__wrapper), .model-line :deep(.el-select__wrapper) { background: transparent; box-shadow: 0 0 0 1px var(--line) inset; }
.model-line :deep(.el-input__wrapper.is-focus), .model-line :deep(.el-select__wrapper.is-focused) { box-shadow: 0 0 0 1px color-mix(in srgb, var(--ink) 35%, transparent) inset; }
.sub-select { width: 100%; }
.section-hint { margin: 8px 2px 0; font-size: 12px; color: var(--muted); }
.edit-footer { display: flex; justify-content: flex-end; gap: 8px; padding-top: 14px; border-top: 1px solid color-mix(in srgb, var(--ink) 8%, transparent); }
.edit-footer .chip { margin: 0; }
@media (max-width: 900px) {
  .field-row { grid-template-columns: 1fr; }
  .model-head { display: none; }
  .model-line { grid-template-columns: 1fr 1fr; }
  .model-library { padding: 16px; }
}
</style>
