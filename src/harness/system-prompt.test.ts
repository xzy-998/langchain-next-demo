import { equal, ok } from "node:assert/strict";
import { createHarness } from "./kernel";
import { systemPromptPlugin, type SystemPrompt } from "./plugins/system-prompt";
import type { ChatMode } from "./types";

// 轻量测试运行器：依次执行用例并输出 ok 行，失败时由 main 统一置非零退出码。
function test(name: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => console.log("ok", name));
}

// 取出 build 结果中首个 SystemMessage 的纯文本内容。
function firstSystemText(service: SystemPrompt, input: Parameters<SystemPrompt["build"]>[0]): string {
  const messages = service.build(input);
  equal(messages.length, 1, "build 只返回一条 SystemMessage");
  const content = messages[0].content;
  return typeof content === "string" ? content : JSON.stringify(content);
}

// 交互视图规则必须包含的关键约束片段，chat/agent/plan 三种模式都要出现。
const VISUAL_RULES = [
  "交互视图（可选）",
  "html-render",
  "完整、自包含的 HTML 文档",
  "完全离线自包含",
  "禁止 fetch/XHR/WebSocket/WebRTC/WebTransport 网络请求",
  "禁止嵌套 iframe/object/embed",
  "不要用 link 标签",
  "alert/confirm/prompt",
  'html[data-theme="light"]',
  'html[data-theme="dark"]',
  "临时内存实现",
  "刷新即清空",
  "400,000 字符",
  "不要在 html/body 上使用 100vh 或 height:100%",
  "本机及内网地址会被拦截",
  "关键结论仍必须在普通文字回复中完整给出",
  "不能作为唯一载体",
];

// 运行系统提示词相关用例：校验三种模式均包含交互视图规则、段落顺序与 extra 追加位置。
async function main() {
  const ctx = createHarness([systemPromptPlugin]);
  const service = ctx.get<SystemPrompt>("systemPrompt");

  for (const mode of ["chat", "agent", "plan"] as ChatMode[]) {
    await test(`系统提示词包含交互视图规则（${mode} 模式）`, () => {
      const text = firstSystemText(service, { mode });
      ok(text.includes("你是这个项目的编码助手"), "保留基础身份提示");
      ok(text.includes("回复排版"), "保留排版规则");
      for (const rule of VISUAL_RULES) ok(text.includes(rule), `${mode} 模式缺少约束：${rule}`);
      if (mode === "chat") ok(text.includes("当前是对话模式"), "保留对话模式说明");
      if (mode === "agent") ok(text.includes("当前是 Agent 模式"), "保留 Agent 模式说明");
      if (mode === "plan") ok(text.includes("当前是计划模式"), "保留计划模式说明");
    });
  }

  await test("交互视图规则位于排版规则之后、模式说明之前", () => {
    const text = firstSystemText(service, { mode: "chat" });
    const layout = text.indexOf("回复排版");
    const visual = text.indexOf("交互视图（可选）");
    const chatMode = text.indexOf("当前是对话模式");
    ok(layout >= 0 && visual > layout, "交互视图规则位于排版规则之后");
    ok(chatMode > visual, "交互视图规则位于模式说明之前");
  });

  await test("extra 段落追加在系统提示词末尾", () => {
    const text = firstSystemText(service, { mode: "agent", extra: ["额外规则甲", "额外规则乙"] });
    ok(text.includes("额外规则甲"), "包含 extra 段落");
    ok(text.endsWith("额外规则乙"), "extra 段落追加在末尾");
  });

  ctx.dispose();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
