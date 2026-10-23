<script setup lang="ts">
import { ref } from "vue";
import { ElMessage } from "element-plus";
import type { ModelProfile } from "../../../../../../src/workflows/workflow-types";
import { useChatStore } from "../../../stores/chat";
import { createWorkflowId, useWorkflowStore } from "../../../stores/workflow";

const chat = useChatStore();
const workflow = useWorkflowStore();
const form = ref({ id: createWorkflowId(), name: "", baseUrl: "", model: "", apiKey: "" });
const editing = ref(false);

// 清空编辑表单，下一次保存创建独立连接。
function reset() {
  form.value = { id: createWorkflowId(), name: "", baseUrl: "", model: "", apiKey: "" };
  editing.value = false;
}

// 复制当前聊天的明确连接信息，名称仍由用户填写。
function copyCurrent() {
  form.value.baseUrl = chat.baseUrl;
  form.value.model = chat.model;
  form.value.apiKey = chat.apiKey;
}

// 编辑现有连接时读取已从本地恢复的对应模型密钥。
function edit(profile: ModelProfile) {
  form.value = { ...profile, apiKey: workflow.apiKeys[profile.id] || "" };
  editing.value = true;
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
    <!-- 模型连接编辑表单 -->
    <form class="model-editor" @submit.prevent="save">
      <h3>{{ editing ? '编辑连接' : '添加连接' }}</h3>
      <label>连接名称<el-input v-model="form.name" aria-label="连接名称" placeholder="例如：开发模型" /></label>
      <label>API Base URL<el-input v-model="form.baseUrl" aria-label="模型库接口地址" placeholder="填写完整兼容接口地址" /></label>
      <label>模型 ID<el-input v-model="form.model" aria-label="模型库模型 ID" placeholder="填写服务实际提供的模型 ID" /></label>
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
label :deep(.el-input) { margin-top: 8px; }
.actions { display: flex; flex-wrap: wrap; align-items: center; }
.actions > * { margin-right: 8px; margin-bottom: 8px; }
@media (max-width: 760px) { .model-row { align-items: flex-start; flex-direction: column; } .model-row .actions { margin-top: 12px; } .model-library { padding: 16px; } }
</style>
