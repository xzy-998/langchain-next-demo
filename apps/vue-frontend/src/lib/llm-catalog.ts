export type LlmProviderGroup = "国际" | "国内" | "聚合" | "本地";

export type CatalogModel = {
  id: string;
  label: string;
};

export type LlmProvider = {
  id: string;
  label: string;
  group: LlmProviderGroup;
  baseUrl: string;
  hint: string;
  models: CatalogModel[];
};

export const LLM_PROVIDERS: LlmProvider[] = [
  {
    id: "openai",
    label: "OpenAI",
    group: "国际",
    baseUrl: "https://api.openai.com/v1",
    hint: "官方 OpenAI 兼容接口。填 Key 后可拉取模型，也可先从常见列表里选。",
    models: [
      { id: "gpt-5", label: "gpt-5" },
      { id: "gpt-5-mini", label: "gpt-5-mini" },
      { id: "gpt-5-nano", label: "gpt-5-nano" },
      { id: "gpt-4.1", label: "gpt-4.1" },
      { id: "gpt-4.1-mini", label: "gpt-4.1-mini" },
      { id: "gpt-4.1-nano", label: "gpt-4.1-nano" },
      { id: "gpt-4o", label: "gpt-4o" },
      { id: "gpt-4o-mini", label: "gpt-4o-mini" },
      { id: "o3", label: "o3" },
      { id: "o3-mini", label: "o3-mini" },
      { id: "o4-mini", label: "o4-mini" },
      { id: "gpt-4-turbo", label: "gpt-4-turbo" },
    ],
  },
  {
    id: "google",
    label: "Google Gemini",
    group: "国际",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    hint: "Gemini 的 OpenAI 兼容端点。Key 使用 Google AI Studio 密钥。",
    models: [
      { id: "gemini-2.5-pro", label: "gemini-2.5-pro" },
      { id: "gemini-2.5-flash", label: "gemini-2.5-flash" },
      { id: "gemini-2.0-flash", label: "gemini-2.0-flash" },
      { id: "gemini-1.5-pro", label: "gemini-1.5-pro" },
      { id: "gemini-1.5-flash", label: "gemini-1.5-flash" },
    ],
  },
  {
    id: "xai",
    label: "xAI Grok",
    group: "国际",
    baseUrl: "https://api.x.ai/v1",
    hint: "xAI 官方 OpenAI 兼容接口。",
    models: [
      { id: "grok-4", label: "grok-4" },
      { id: "grok-3", label: "grok-3" },
      { id: "grok-3-mini", label: "grok-3-mini" },
      { id: "grok-2-1212", label: "grok-2-1212" },
      { id: "grok-2-vision-1212", label: "grok-2-vision-1212" },
    ],
  },
  {
    id: "anthropic",
    label: "Anthropic Claude",
    group: "国际",
    baseUrl: "",
    hint: "官方接口不是 OpenAI 兼容。请改用 OpenRouter、硅基流动，或在自定义里填兼容网关。",
    models: [
      { id: "claude-opus-4-1", label: "claude-opus-4-1" },
      { id: "claude-sonnet-4-5", label: "claude-sonnet-4-5" },
      { id: "claude-sonnet-4", label: "claude-sonnet-4" },
      { id: "claude-3-7-sonnet-latest", label: "claude-3-7-sonnet-latest" },
      { id: "claude-3-5-haiku-latest", label: "claude-3-5-haiku-latest" },
    ],
  },
  {
    id: "mistral",
    label: "Mistral",
    group: "国际",
    baseUrl: "https://api.mistral.ai/v1",
    hint: "Mistral 官方 OpenAI 兼容接口。",
    models: [
      { id: "mistral-large-latest", label: "mistral-large-latest" },
      { id: "mistral-medium-latest", label: "mistral-medium-latest" },
      { id: "mistral-small-latest", label: "mistral-small-latest" },
      { id: "codestral-latest", label: "codestral-latest" },
      { id: "pixtral-large-latest", label: "pixtral-large-latest" },
    ],
  },
  {
    id: "groq",
    label: "Groq",
    group: "国际",
    baseUrl: "https://api.groq.com/openai/v1",
    hint: "Groq 的 OpenAI 兼容接口，适合低延迟。",
    models: [
      { id: "llama-3.3-70b-versatile", label: "llama-3.3-70b-versatile" },
      { id: "llama-3.1-8b-instant", label: "llama-3.1-8b-instant" },
      { id: "mixtral-8x7b-32768", label: "mixtral-8x7b-32768" },
      { id: "gemma2-9b-it", label: "gemma2-9b-it" },
    ],
  },
  {
    id: "deepseek",
    label: "DeepSeek",
    group: "国内",
    baseUrl: "https://api.deepseek.com",
    hint: "DeepSeek 官方接口。填 Key 后可拉取模型确认是否可用。",
    models: [
      { id: "deepseek-chat", label: "deepseek-chat" },
      { id: "deepseek-reasoner", label: "deepseek-reasoner" },
      { id: "deepseek-coder", label: "deepseek-coder" },
    ],
  },
  {
    id: "qwen",
    label: "阿里云通义千问",
    group: "国内",
    baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    hint: "通义千问 OpenAI 兼容模式。Key 使用阿里云 DashScope API Key。",
    models: [
      { id: "qwen-max", label: "qwen-max" },
      { id: "qwen-plus", label: "qwen-plus" },
      { id: "qwen-turbo", label: "qwen-turbo" },
      { id: "qwen-long", label: "qwen-long" },
      { id: "qwen-vl-max", label: "qwen-vl-max" },
      { id: "qwq-plus", label: "qwq-plus" },
      { id: "qwen3-max", label: "qwen3-max" },
    ],
  },
  {
    id: "moonshot",
    label: "月之暗面 Kimi",
    group: "国内",
    baseUrl: "https://api.moonshot.cn/v1",
    hint: "Moonshot / Kimi 官方 OpenAI 兼容接口。",
    models: [
      { id: "kimi-k2-0711-preview", label: "kimi-k2-0711-preview" },
      { id: "moonshot-v1-auto", label: "moonshot-v1-auto" },
      { id: "moonshot-v1-8k", label: "moonshot-v1-8k" },
      { id: "moonshot-v1-32k", label: "moonshot-v1-32k" },
      { id: "moonshot-v1-128k", label: "moonshot-v1-128k" },
    ],
  },
  {
    id: "zhipu",
    label: "智谱 GLM",
    group: "国内",
    baseUrl: "https://open.bigmodel.cn/api/paas/v4",
    hint: "智谱 OpenAI 兼容接口。Key 使用智谱 API Key。",
    models: [
      { id: "glm-4.5", label: "glm-4.5" },
      { id: "glm-4.5-air", label: "glm-4.5-air" },
      { id: "glm-4-plus", label: "glm-4-plus" },
      { id: "glm-4-flash", label: "glm-4-flash" },
      { id: "glm-4-long", label: "glm-4-long" },
      { id: "glm-4v-plus", label: "glm-4v-plus" },
    ],
  },
  {
    id: "doubao",
    label: "字节豆包",
    group: "国内",
    baseUrl: "https://ark.cn-beijing.volces.com/api/v3",
    hint: "火山方舟 OpenAI 兼容接口。模型名请填接入点 ID（ep-...）或控制台给出的模型名。",
    models: [
      { id: "doubao-seed-1.6", label: "doubao-seed-1.6" },
      { id: "doubao-1.5-pro-32k", label: "doubao-1.5-pro-32k" },
      { id: "doubao-1.5-lite-32k", label: "doubao-1.5-lite-32k" },
      { id: "doubao-pro-32k", label: "doubao-pro-32k" },
      { id: "doubao-lite-32k", label: "doubao-lite-32k" },
    ],
  },
  {
    id: "minimax",
    label: "MiniMax",
    group: "国内",
    baseUrl: "https://api.minimax.chat/v1",
    hint: "MiniMax 官方接口。若报错，请改成控制台给出的 OpenAI 兼容地址。",
    models: [
      { id: "MiniMax-M1", label: "MiniMax-M1" },
      { id: "MiniMax-Text-01", label: "MiniMax-Text-01" },
      { id: "abab6.5s-chat", label: "abab6.5s-chat" },
    ],
  },
  {
    id: "baichuan",
    label: "百川智能",
    group: "国内",
    baseUrl: "https://api.baichuan-ai.com/v1",
    hint: "百川 OpenAI 兼容接口。",
    models: [
      { id: "Baichuan4-Turbo", label: "Baichuan4-Turbo" },
      { id: "Baichuan4-Air", label: "Baichuan4-Air" },
      { id: "Baichuan3-Turbo", label: "Baichuan3-Turbo" },
    ],
  },
  {
    id: "yi",
    label: "零一万物",
    group: "国内",
    baseUrl: "https://api.lingyiwanwu.com/v1",
    hint: "零一万物 OpenAI 兼容接口。",
    models: [
      { id: "yi-lightning", label: "yi-lightning" },
      { id: "yi-large", label: "yi-large" },
      { id: "yi-medium", label: "yi-medium" },
      { id: "yi-spark", label: "yi-spark" },
    ],
  },
  {
    id: "hunyuan",
    label: "腾讯混元",
    group: "国内",
    baseUrl: "https://api.hunyuan.cloud.tencent.com/v1",
    hint: "混元 OpenAI 兼容接口。",
    models: [
      { id: "hunyuan-t1-latest", label: "hunyuan-t1-latest" },
      { id: "hunyuan-turbo", label: "hunyuan-turbo" },
      { id: "hunyuan-large", label: "hunyuan-large" },
      { id: "hunyuan-standard", label: "hunyuan-standard" },
    ],
  },
  {
    id: "stepfun",
    label: "阶跃星辰",
    group: "国内",
    baseUrl: "https://api.stepfun.com/v1",
    hint: "阶跃星辰 OpenAI 兼容接口。",
    models: [
      { id: "step-2-16k", label: "step-2-16k" },
      { id: "step-1-32k", label: "step-1-32k" },
      { id: "step-1v-32k", label: "step-1v-32k" },
    ],
  },
  {
    id: "spark",
    label: "讯飞星火",
    group: "国内",
    baseUrl: "https://spark-api-open.xf-yun.com/v1",
    hint: "星火 OpenAI 兼容接口。Key 使用讯飞控制台密钥。",
    models: [
      { id: "4.0Ultra", label: "4.0Ultra" },
      { id: "generalv3.5", label: "generalv3.5" },
      { id: "max-32k", label: "max-32k" },
    ],
  },
  {
    id: "openrouter",
    label: "OpenRouter",
    group: "聚合",
    baseUrl: "https://openrouter.ai/api/v1",
    hint: "聚合多家模型。模型名通常带厂商前缀，也可以拉取完整列表。",
    models: [
      { id: "openai/gpt-4o", label: "openai/gpt-4o" },
      { id: "openai/gpt-5", label: "openai/gpt-5" },
      { id: "anthropic/claude-sonnet-4", label: "anthropic/claude-sonnet-4" },
      { id: "anthropic/claude-opus-4.1", label: "anthropic/claude-opus-4.1" },
      { id: "google/gemini-2.5-pro", label: "google/gemini-2.5-pro" },
      { id: "x-ai/grok-4", label: "x-ai/grok-4" },
      { id: "deepseek/deepseek-chat", label: "deepseek/deepseek-chat" },
      { id: "qwen/qwen3-max", label: "qwen/qwen3-max" },
    ],
  },
  {
    id: "siliconflow",
    label: "硅基流动",
    group: "聚合",
    baseUrl: "https://api.siliconflow.cn/v1",
    hint: "国内聚合，OpenAI 兼容。建议拉取模型列表，名称以平台为准。",
    models: [
      { id: "deepseek-ai/DeepSeek-V3", label: "deepseek-ai/DeepSeek-V3" },
      { id: "deepseek-ai/DeepSeek-R1", label: "deepseek-ai/DeepSeek-R1" },
      { id: "Qwen/Qwen3-235B-A22B", label: "Qwen/Qwen3-235B-A22B" },
      { id: "moonshotai/Kimi-K2-Instruct", label: "moonshotai/Kimi-K2-Instruct" },
      { id: "THUDM/GLM-4.5", label: "THUDM/GLM-4.5" },
    ],
  },
  {
    id: "together",
    label: "Together AI",
    group: "聚合",
    baseUrl: "https://api.together.xyz/v1",
    hint: "Together 的 OpenAI 兼容接口。",
    models: [
      { id: "meta-llama/Llama-3.3-70B-Instruct-Turbo", label: "Llama-3.3-70B-Instruct-Turbo" },
      { id: "Qwen/Qwen2.5-72B-Instruct-Turbo", label: "Qwen2.5-72B-Instruct-Turbo" },
      { id: "deepseek-ai/DeepSeek-V3", label: "DeepSeek-V3" },
    ],
  },
  {
    id: "fireworks",
    label: "Fireworks",
    group: "聚合",
    baseUrl: "https://api.fireworks.ai/inference/v1",
    hint: "Fireworks 的 OpenAI 兼容接口。",
    models: [
      { id: "accounts/fireworks/models/llama-v3p3-70b-instruct", label: "llama-v3p3-70b-instruct" },
      { id: "accounts/fireworks/models/deepseek-v3", label: "deepseek-v3" },
    ],
  },
  {
    id: "custom",
    label: "自定义",
    group: "聚合",
    baseUrl: "",
    hint: "自行填写 OpenAI 兼容 Base URL 和 Key，再拉取或手动输入模型名。",
    models: [],
  },
  {
    id: "ollama",
    label: "Ollama",
    group: "本地",
    baseUrl: "http://localhost:11434/v1",
    hint: "本地 Ollama。未设 Key 时可填 ollama，再拉取本地已安装模型。",
    models: [
      { id: "llama3.1", label: "llama3.1" },
      { id: "qwen2.5", label: "qwen2.5" },
      { id: "deepseek-r1", label: "deepseek-r1" },
      { id: "mistral", label: "mistral" },
      { id: "gemma3", label: "gemma3" },
    ],
  },
  {
    id: "lmstudio",
    label: "LM Studio",
    group: "本地",
    baseUrl: "http://localhost:1234/v1",
    hint: "本地 LM Studio 的 OpenAI 兼容服务。",
    models: [],
  },
  {
    id: "deepseekOcr",
    label: "DeepSeek OCR",
    group: "本地",
    baseUrl: "http://localhost:8000/v1",
    hint: "本地自部署视觉识别。若无 Key 可填 EMPTY，再拉取或选择模型。",
    models: [
      { id: "deepseek-ai/DeepSeek-OCR", label: "deepseek-ai/DeepSeek-OCR" },
    ],
  },
];

export const PROVIDER_GROUPS: LlmProviderGroup[] = ["国际", "国内", "聚合", "本地"];

export function findProvider(id: string) {
  return LLM_PROVIDERS.find((item) => item.id === id);
}

// 归一化供应商地址：去掉尾部斜杠；只填域名没有路径时默认补 /v1，减少用户漏写路径。
export function normalizeProviderBaseUrl(value: string) {
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (!parsed.pathname.replace(/\/+$/, "")) return `${parsed.origin}/v1${parsed.search}`;
  } catch {
    // 非法地址保持原样，交给保存校验提示。
  }
  return trimmed;
}

export function providerLabelOf(id: string) {
  return findProvider(id)?.label || (id === "custom" ? "自定义" : id);
}
