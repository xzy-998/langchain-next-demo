<script setup lang="ts">
import { computed } from "vue";
import { useChatStore } from "../../stores/chat";
import { findProvider, LLM_PROVIDERS, PROVIDER_GROUPS } from "../../lib/llm-catalog";

const chat = useChatStore();
const current = computed(() => findProvider(chat.provider));
const groupedProviders = computed(() => PROVIDER_GROUPS.map((group) => ({
  group,
  items: LLM_PROVIDERS.filter((item) => item.group === group),
})));
const catalogModels = computed(() => current.value?.models || []);
const hint = computed(() => current.value?.hint || "填写 OpenAI 兼容地址和 Key，再选择或拉取模型。");
const baseUrlPlaceholder = computed(() => {
  if (chat.provider === "custom" || !current.value?.baseUrl) return "请填写 OpenAI 兼容地址";
  return current.value.baseUrl;
});
const modelPlaceholder = computed(() => {
  if (!catalogModels.value.length && !chat.models.length) return "可拉取列表，或手动输入模型名";
  return "从常见模型中选择，或拉取接口列表";
});
const verifyText = computed(() => {
  if (!chat.canFetchModels) return "先填写 API Key 和 Base URL。常见模型可先选，是否可用以拉取结果为准。";
  if (chat.modelsLoading) return "正在请求 /models …";
  if (chat.modelsFetched) {
    if (!chat.models.length) return "地址能通，但接口没有返回模型，请从常见列表选择或手动输入。";
    if (!chat.model.trim()) return `该配置可用，已返回 ${chat.models.length} 个模型，请选择一项。`;
    return `该配置可用，已返回 ${chat.models.length} 个模型。`;
  }
  return "Key 已填写。可先选常见模型，或拉取列表确认当前服务是否支持。";
});

function selectProvider(value: string) {
  chat.handleProviderChange(value);
}

async function loadModels() {
  await chat.handleLoadModels();
  if (!chat.error && chat.modelsFetched) {
    chat.notify(chat.models.length ? `已获取 ${chat.models.length} 个模型` : "接口没有返回模型，可手动输入");
  }
}
</script>

<template>
  <section class="model-card" aria-labelledby="model-card-title">
    <header class="model-card-head">
      <div>
        <p class="eyebrow">Credentials</p>
        <h2 id="model-card-title">大模型 Key</h2>
      </div>
      <span class="status-pill" :class="chat.credentialsReady ? 'ok' : 'warn'">
        {{ chat.credentialsReady ? "已就绪" : "未配置" }}
      </span>
    </header>
    <p class="model-card-lead">{{ hint }}</p>

    <el-form class="model-form" label-position="top">
      <el-form-item label="服务商">
        <el-select
          :model-value="chat.provider"
          class="field"
          filterable
          placeholder="选择服务商"
          @change="selectProvider"
        >
          <el-option-group v-for="group in groupedProviders" :key="group.group" :label="group.group">
            <el-option
              v-for="item in group.items"
              :key="item.id"
              :label="item.label"
              :value="item.id"
            />
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item label="Base URL">
        <el-input
          v-model="chat.baseUrl"
          class="field"
          :placeholder="baseUrlPlaceholder"
          @blur="chat.persistPrefs()"
        />
      </el-form-item>
      <el-form-item label="API Key">
        <el-input
          v-model="chat.apiKey"
          class="field"
          type="password"
          show-password
          autocomplete="off"
          placeholder="必填。自动保存到本地，重启后恢复"
        />
      </el-form-item>
      <el-form-item label="模型">
        <div class="model-row">
          <el-select
            v-model="chat.model"
            class="field"
            filterable
            clearable
            allow-create
            default-first-option
            :placeholder="modelPlaceholder"
            :no-data-text="chat.modelsLoading ? '正在获取…' : '没有可选项，可手动输入'"
            @change="chat.persistPrefs()"
            @visible-change="(open: boolean) => open && chat.canFetchModels && !chat.modelsFetched && chat.handleLoadModels()"
          >
            <el-option-group v-if="catalogModels.length" label="常见模型">
              <el-option
                v-for="item in catalogModels"
                :key="`catalog-${item.id}`"
                :label="item.label"
                :value="item.id"
              />
            </el-option-group>
            <el-option-group v-if="chat.models.length" label="接口返回">
              <el-option
                v-for="item in chat.models"
                :key="`api-${item}`"
                :label="item"
                :value="item"
              />
            </el-option-group>
          </el-select>
          <button type="button" class="chip" :disabled="!chat.canFetchModels || chat.modelsLoading" @click="loadModels">
            {{ chat.modelsLoading ? "拉取中…" : "拉取模型列表" }}
          </button>
        </div>
        <p class="model-hint">列表来自常见公开模型名，不会自动选中。拉取成功后以接口返回为准。</p>
      </el-form-item>
    </el-form>

    <p v-if="chat.error" class="model-card-error">{{ chat.error }}</p>
    <p class="model-verify" :class="{ ok: chat.modelsFetched, warn: Boolean(chat.error) }">{{ verifyText }}</p>
    <p class="model-card-foot">
      {{ chat.providerLabel }}
      · Key {{ chat.apiKey.trim() ? "已填写" : "未填写" }}
      · {{ chat.modelStatusLabel }}
    </p>
  </section>
</template>
