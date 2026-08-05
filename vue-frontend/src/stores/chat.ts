import { computed, ref } from "vue";
import { defineStore } from "pinia";

type messageItem = {
  role: "user" | "assistant";
  content: string;
};

type providerItem = "deepseek" | "custom";

type modelResponse = {
  models?: string[];
  error?: string;
};

// 管理模型配置、对话内容和接口请求状态
export const useChatStore = defineStore("chat", () => {
  const apiBaseUrl = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");
  const input = ref("");
  const messages = ref<messageItem[]>([]);
  const loading = ref(false);
  const error = ref("");
  const provider = ref<providerItem>("deepseek");
  const baseUrl = ref("https://api.deepseek.com");
  const apiKey = ref("");
  const model = ref("deepseek-chat");
  const models = ref<string[]>([]);
  const modelsLoading = ref(false);

  // 判断当前是否允许发送问题
  const submitDisabled = computed(() => loading.value || !input.value.trim());

  // 切换服务商并填入对应的默认兼容地址和模型
  function handleProviderChange(value: providerItem) {
    provider.value = value;
    if (value === "deepseek") {
      baseUrl.value = "https://api.deepseek.com";
      model.value = "deepseek-chat";
      return;
    }
    baseUrl.value = "";
    model.value = "";
  }

  // 从当前 Base URL 获取可用模型列表
  async function handleLoadModels() {
    const key = apiKey.value.trim();
    const endpoint = baseUrl.value.trim();
    if (!key || !endpoint) {
      error.value = "请先填写 API Key 和 Base URL";
      return;
    }

    error.value = "";
    modelsLoading.value = true;
    try {
      const response = await fetch(`${apiBaseUrl}/api/models`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: key, baseUrl: endpoint }),
      });
      const data = (await response.json()) as modelResponse;
      if (!response.ok) throw new Error(data.error || "获取模型失败");
      models.value = data.models || [];
      if (!model.value && models.value[0]) model.value = models.value[0];
    } catch (loadError) {
      error.value = loadError instanceof Error ? loadError.message : "获取模型失败";
    } finally {
      modelsLoading.value = false;
    }
  }

  // 提交问题并请求服务端的 LangChain 接口
  async function sendMessage() {
    const question = input.value.trim();
    if (!question || loading.value) return;

    if (!apiKey.value.trim() || !baseUrl.value.trim() || !model.value.trim()) {
      error.value = "请先完整填写 API Key、Base URL 和模型名";
      return;
    }

    error.value = "";
    input.value = "";
    messages.value.push({ role: "user", content: question });
    loading.value = true;

    try {
      const response = await fetch(`${apiBaseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: question,
          apiKey: apiKey.value.trim(),
          baseUrl: baseUrl.value.trim(),
          model: model.value.trim(),
        }),
      });
      const data = (await response.json()) as { answer?: string; error?: string };
      if (!response.ok) throw new Error(data.error || "请求失败，请稍后重试");
      messages.value.push({ role: "assistant", content: data.answer || "模型没有返回内容" });
    } catch (submitError) {
      error.value = submitError instanceof Error ? submitError.message : "请求失败，请稍后重试";
    } finally {
      loading.value = false;
    }
  }

  return {
    input,
    messages,
    loading,
    error,
    provider,
    baseUrl,
    apiKey,
    model,
    models,
    modelsLoading,
    submitDisabled,
    handleProviderChange,
    handleLoadModels,
    sendMessage,
  };
});
