<script setup lang="ts">
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import type { ModelProfile } from "../../../../../../src/workflows/workflow-types";
import { useChatStore } from "../../../stores/chat";
import { createWorkflowId, useWorkflowStore } from "../../../stores/workflow";
import { LLM_PROVIDERS, PROVIDER_GROUPS, findProvider } from "../../../lib/llm-catalog";

const chat = useChatStore();
const workflow = useWorkflowStore();
const apiBaseUrl = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");
const form = ref({ id: createWorkflowId(), name: "", baseUrl: "", model: "", apiKey: "" });
const editing = ref(false);
const providerId = ref("");
const modelOptions = ref<string[]>([]);
const modelsLoading = ref(false);
const providerHint = computed(() => findProvider(providerId.value)?.hint || "先选厂商预设自动填地址，或直接填写完整兼容接口地址。");

// 清空编辑表单，下一次保存创建独立连接。
function reset() {
  form.value = { id: createWorkflowId(), name: "", baseUrl: "", model: "", apiKey: "" };
  editing.value = false;
  providerId.value = "";
  modelOptions.value = [];
}

// 选择厂商预设：自动填入默认接口地址，并给出该厂商的常见模型备选。
function pickProvider(id: string) {
  providerId.value = id;
  const provider = findProvider(id);
  if (!provider) return;
  if (provider.baseUrl) form.value.baseUrl = provider.baseUrl;
  modelOptions.value = provider.models.map((item) => item.id);
  form.value.model = "";
}

// 手动改地址后预设不再匹配，清空备选避免误导。
function onBaseUrlInput() {
  const matched = LLM_PROVIDERS.find((item) => item.baseUrl && item.baseUrl === form.value.baseUrl.trim());
  providerId.value = matched?.id || "";
  modelOptions.value = matched?.models.map((item) => item.id) || [];
}

// 拉取服务实际提供的模型列表，与预设常见模型合并供选择。
async function loadModels() {
  const endpoint = form.value.baseUrl.trim();
  const key = form.value.apiKey.trim();
  if (!endpoint || !key) {
    ElMessage.warning("先填写 API Base URL 和 API Key，再拉取模型");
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
    modelOptions.value = [...new Set([...list, ...modelOptions.value])];
    if (!form.value.model.trim() && list.length) form.value.model = list[0];
    ElMessage.success(list.length ? `拉取到 ${list.length} 个模型` : "服务未返回模型列表，可手动填写");
  } catch (loadError) {
    ElMessage.error(loadError instanceof Error ? loadError.message : "获取模型失败，请检查地址与密钥");
  } finally {
    modelsLoading.value = false;
  }
}

// 复制当前聊天的明确连接信息，名称仍由用户填写。
function copyCurrent() {
  form.value.baseUrl = chat.baseUrl;
  form.value.model = chat.model;
  form.value.apiKey = chat.apiKey;
  onBaseUrlInput();
}

// 编辑现有连接时读取已从本地恢复的对应模型密钥。
function edit(profile: ModelProfile) {
  form.value = { ...profile, apiKey: workflow.apiKeys[profile.id] || "" };
  editing.value = true;
  onBaseUrlInput();
}

// 验证并保存连接和密钥，统一缓存负责合并写入与失败提示。
function save() {
  const message = workflow.saveModel(form.value, form.value.apiKey);
  if (message) { ElMessage.error(message); return; }
  ElMessage.success("模型连接和密钥已加入本地保存");
  reset();
}

// 保留角色引用关系，删除失败时显示具体解绑要求。
function remove(id: string) {
  const message = workflow.deleteModel(id);
  if (message) ElMessage.error(message);
  else if (form.value.id === id) reset();
}

// 为普通聊天启用连接，仍使用现有单会话模型设置。
function useInChat(id: string) {
  const message = workflow.useModelInChat(id);
  if (message) ElMessage.error(message);
  else ElMessage.success("已用于当前聊天");
}
</script>

<template>
  <!-- 模型库及独立连接凭据 -->
  <section class="model-library">
    <header><h2>协作模型库</h2><p>可添加多个服务和模型，供角色独立绑定。连接配置和密钥自动保存在本地，刷新或重启后自动恢复。</p></header>
    <div v-if="!workflow.models.length" class="empty-note">还没有模型连接，先在下面添加。</div>
    <article v-for="profile in workflow.models" :key="profile.id" class="model-row">
      <div><strong>{{ profile.name }}</strong><span>{{ profile.model }} · {{ profile.baseUrl }}</span><small>{{ workflow.apiKeys[profile.id] ? '密钥已就绪' : '待填写密钥' }}</small></div>
      <div class="actions"><button type="button" class="chip" @click="edit(profile)">编辑</button><button type="button" class="chip" @click="useInChat(profile.id)">用于聊天</button><button type="button" class="chip" @click="remove(profile.id)">删除</button></div>
    </article>
    <!-- 模型连接编辑表单：厂商预设 → 拉取或选择模型 -->
    <form class="model-editor" @submit.prevent="save">
      <h3>{{ editing ? '编辑连接' : '添加连接' }}</h3>
      <label>厂商预设<el-select v-model="providerId" filterable clearable placeholder="选择厂商后自动填入默认地址" aria-label="厂商预设" @change="pickProvider">
        <el-option-group v-for="group in PROVIDER_GROUPS" :key="group" :label="group">
          <el-option v-for="provider in LLM_PROVIDERS.filter((item) => item.group === group)" :key="provider.id" :value="provider.id" :label="provider.label" />
        </el-option-group>
      </el-select></label>
      <p class="provider-hint">{{ providerHint }}</p>
      <label>API Base URL<el-input v-model="form.baseUrl" aria-label="模型库接口地址" placeholder="填写完整兼容接口地址" @input="onBaseUrlInput" /></label>
      <label>模型 ID<div class="model-picker">
        <el-select v-model="form.model" filterable allow-create default-first-option placeholder="拉取列表或手动输入模型 ID" aria-label="模型库模型 ID">
          <el-option v-for="option in modelOptions" :key="option" :value="option" :label="option" />
        </el-select>
        <button type="button" class="chip" :disabled="modelsLoading" @click="loadModels">{{ modelsLoading ? "拉取中…" : "拉取模型" }}</button>
      </div></label>
      <label>API Key<el-input v-model="form.apiKey" aria-label="模型库 API Key" type="password" show-password autocomplete="off" placeholder="保存后在本地保留，重启自动恢复" /></label>
      <div class="actions"><button type="submit" class="rail-new">{{ editing ? '保存连接' : '添加模型' }}</button><button type="button" class="chip" @click="copyCurrent">从当前聊天配置填入</button><button v-if="editing" type="button" class="chip" @click="reset">取消编辑</button></div>
    </form>
  </section>
</template>

<style scoped>
.model-library { margin-top: 28px; padding: 24px; border: 1px solid var(--line); border-radius: 16px; }
h2, h3, p { margin-top: 0; }
p, .empty-note, small { color: var(--muted); }
.model-row { display: flex; align-items: center; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid var(--line); }
.model-row span, .model-row small { display: block; margin-top: 6px; overflow-wrap: anywhere; }
.model-editor { margin-top: 24px; max-width: 760px; }
label { display: block; margin-bottom: 16px; font-size: 13px; }
label :deep(.el-input), label :deep(.el-select) { margin-top: 8px; }
.provider-hint { margin: -10px 0 14px; font-size: 12px; color: var(--muted); }
.model-picker { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
.model-picker :deep(.el-select) { flex: 1; margin-top: 0; }
.model-picker .chip { margin: 0; white-space: nowrap; }
.actions { display: flex; flex-wrap: wrap; align-items: center; }
.actions > * { margin-right: 8px; margin-bottom: 8px; }
@media (max-width: 760px) { .model-row { align-items: flex-start; flex-direction: column; } .model-row .actions { margin-top: 12px; } .model-library { padding: 16px; } }
</style>
