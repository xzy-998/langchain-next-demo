import { BadGatewayException, Injectable } from "@nestjs/common";
import { ChatOpenAI } from "@langchain/openai";
import { ChatRequestDto } from "./dto/chat-request.dto";
import { ModelsRequestDto } from "./dto/models-request.dto";

@Injectable()
export class ChatService {
  // 清理兼容接口地址，避免重复拼接斜杠
  private normalizeBaseUrl(value: string) {
    return value.trim().replace(/\/+$/, "");
  }

  // 使用页面传入的模型配置调用 LangChain
  async chat(body: ChatRequestDto) {
    try {
      const model = new ChatOpenAI({
        model: body.model.trim(),
        temperature: 0.7,
        apiKey: body.apiKey.trim(),
        configuration: {
          baseURL: this.normalizeBaseUrl(body.baseUrl),
          // 避免部分中转站拦截 OpenAI Node SDK 的默认客户端标识
          defaultHeaders: { "User-Agent": "Mozilla/5.0" },
        },
      });
      const result = await model.invoke(body.message.trim());
      const answer = typeof result.content === "string" ? result.content : JSON.stringify(result.content);

      return { answer };
    } catch (error) {
      console.error("LangChain 请求失败:", error);
      throw new BadGatewayException("模型请求失败，请检查 Base URL、模型名、Key 和网络配置");
    }
  }

  // 从 OpenAI 兼容接口读取模型列表
  async getModels(body: ModelsRequestDto) {
    try {
      const baseUrl = this.normalizeBaseUrl(body.baseUrl);
      const response = await fetch(`${baseUrl}/models`, {
        method: "GET",
        headers: { Authorization: `Bearer ${body.apiKey.trim()}` },
      });
      const data = (await response.json()) as { data?: Array<{ id?: string }> };

      if (!response.ok) throw new Error("模型列表接口返回失败");

      const models = (data.data || []).map((item) => item.id).filter((id): id is string => Boolean(id));
      return { models };
    } catch (error) {
      console.error("模型列表请求失败:", error);
      throw new BadGatewayException("模型列表请求失败，请检查网络、Base URL 和 API Key");
    }
  }
}
