<script setup lang="ts">
import { useChatStore } from "../../stores/chat";

const chatStore = useChatStore();
const providerOptions = [
  { value: "deepseek", label: "DeepSeek" },
  { value: "custom", label: "中转站 / OpenAI 兼容" },
];

// 根据选择框事件切换服务商配置
function handleProviderChange(value: string | number | boolean | undefined) {
  if (value === "deepseek" || value === "custom") chatStore.handleProviderChange(value);
}

// 处理输入框键盘事件，回车发送，Shift 加回车保留换行
function handleInputKeydown(event: KeyboardEvent) {
  if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  chatStore.sendMessage();
}
</script>

<template>
  <section class="workspace">
    <div class="conversation">
      <p class="eyebrow">A minimal model playground</p>
      <h1 class="heading">和你的第一个 LangChain 应用聊聊。</h1>
      <p class="intro">输入问题，选择一个 OpenAI 兼容模型，Vue 前端会让 NestJS 服务端通过 LangChain 返回回答。</p>

      <div class="messages" aria-live="polite">
        <div v-if="chatStore.messages.length === 0 && !chatStore.loading" class="message assistant">你好，我是一个最基础的 LangChain 示例。先在右侧填入模型配置，再问我一个问题吧。</div>
        <div v-for="(message, index) in chatStore.messages" :key="`${message.role}-${index}`" :class="['message', message.role]">
          {{ message.content }}
        </div>
        <div v-if="chatStore.loading" class="message assistant">正在思考中...</div>
        <el-alert v-if="chatStore.error" class="error-alert" :title="chatStore.error" type="error" :closable="false" show-icon />
      </div>

      <form class="composer" @submit.prevent="chatStore.sendMessage">
        <el-input v-model="chatStore.input" class="input" type="textarea" :rows="2" resize="vertical" placeholder="例如：LangChain 和普通 API 调用有什么区别？" aria-label="输入问题" @keydown="handleInputKeydown" />
        <el-button class="send" type="primary" native-type="submit" :loading="chatStore.loading" :disabled="chatStore.submitDisabled">{{ chatStore.loading ? "发送中" : "发送" }}</el-button>
      </form>
    </div>

    <aside class="side-panel">
      <h2 class="side-title">模型配置</h2>
      <p class="side-copy">支持 DeepSeek 和大多数 OpenAI 兼容中转站。Key 只在本页面内存中使用。</p>

      <el-form class="config-form" label-position="top">
        <el-form-item label="服务商">
          <el-select v-model="chatStore.provider" class="field" @change="handleProviderChange">
            <el-option v-for="option in providerOptions" :key="option.value" :label="option.label" :value="option.value" />
          </el-select>
        </el-form-item>

        <el-form-item label="Base URL">
          <el-input v-model="chatStore.baseUrl" class="field" placeholder="https://api.example.com/v1" />
        </el-form-item>

        <el-form-item label="API Key">
          <el-input v-model="chatStore.apiKey" class="field" type="password" show-password autocomplete="off" placeholder="输入当前服务商的 Key" />
        </el-form-item>

        <el-form-item label="模型">
          <div class="model-row">
            <el-select v-model="chatStore.model" class="field model-input" filterable allow-create default-first-option no-data-text="可手动输入模型名">
              <el-option v-for="item in chatStore.models" :key="item" :label="item" :value="item" />
            </el-select>
            <el-button class="load-models" :loading="chatStore.modelsLoading" @click="chatStore.handleLoadModels">{{ chatStore.modelsLoading ? "获取中" : "获取模型" }}</el-button>
          </div>
        </el-form-item>
      </el-form>

      <p class="notice">构建后的 `dist` 可由 Electron 加载；请求地址由 `VITE_API_BASE_URL` 控制。页面不会保存 Key。</p>
    </aside>
  </section>
</template>
