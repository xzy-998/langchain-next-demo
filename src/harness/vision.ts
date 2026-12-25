import { HumanMessage } from "@langchain/core/messages";

type userMessageInput = { message: string; images?: Array<{ name: string; dataUrl: string }>; model: string };
type imageRequestInput = { baseUrl: string; model: string; images?: Array<{ name: string; dataUrl: string }> };

export function isDeepseekOcrModel(model: string) {
  return model.toLowerCase().includes("deepseek-ocr");
}

function isDeepseekOcrV1Model(model: string) {
  return model.trim().toLowerCase().split("/").at(-1) === "deepseek-ocr";
}

export function isOfficialDeepseekApi(baseUrl: string) {
  try {
    return new URL(baseUrl).hostname.toLowerCase() === "api.deepseek.com";
  } catch {
    return false;
  }
}

export function getImageRequestError(input: imageRequestInput) {
  if (!input.images?.length) return "";
  if (isOfficialDeepseekApi(input.baseUrl)) return "DeepSeek 官方 API 暂不支持图片，请改用自部署 DeepSeek-OCR 或其他视觉模型";
  return "";
}

export function createImageBatches(input: userMessageInput) {
  if (!isDeepseekOcrModel(input.model) || !input.images?.length) return [input];
  return input.images.map((image) => ({ ...input, images: [image] }));
}

export function getModelSettings(model: string, options?: { effort?: string; fast?: boolean }) {
  // 快速档真正降低推理力度以缩短耗时；未开启快速档时沿用用户选择的推理力度。
  const effectiveEffort = options?.fast ? "low" : options?.effort;
  const effortKwargs = effectiveEffort && !isDeepseekOcrModel(model) ? { reasoning_effort: effectiveEffort } : {};
  if (!isDeepseekOcrModel(model)) {
    return {
      temperature: options?.fast ? 0.8 : 0.7,
      ...(Object.keys(effortKwargs).length ? { modelKwargs: effortKwargs } : {}),
    };
  }
  const settings = {
    temperature: 0,
    maxTokens: 2048,
  };
  if (!isDeepseekOcrV1Model(model)) return settings;
  return {
    ...settings,
    modelKwargs: {
      skip_special_tokens: false,
      vllm_xargs: {
        ngram_size: 30,
        window_size: 90,
        whitelist_token_ids: [128821, 128822],
      },
    },
  };
}

// suffix 追加在用户文本之后：技能提示、长期记忆等易变内容放尾部而不是 system，保持请求前缀稳定。
export function createUserMessage(input: userMessageInput, suffix = "") {
  const text = [input.message.trim(), suffix.trim()].filter(Boolean).join("\n\n");
  if (!input.images?.length) return new HumanMessage(text);

  const imageContent = input.images.map((image) => ({
    type: "image_url",
    image_url: { url: image.dataUrl },
  }));

  if (isDeepseekOcrModel(input.model)) {
    return new HumanMessage({
      content: [...imageContent, { type: "text", text: text || "Describe this image in detail." }],
    });
  }

  return new HumanMessage({
    content: [
      { type: "text", text: text || "请分析这些图片。" },
      ...imageContent,
    ],
  });
}
