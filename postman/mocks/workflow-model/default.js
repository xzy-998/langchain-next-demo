const http = require("node:http");

const requests = [];
const testCommand = "node -e \"require('node:assert/strict').equal(require('./calc.cjs')(1,1),2)\"";

// 本地联调替身只实现当前 SDK 使用的流式对话契约，不连接任何真实模型服务。
http.createServer(async (req, res) => {
  if (req.url === "/history") {
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(requests));
    return;
  }
  const pathname = String(req.url || "").split("?")[0];
  if (req.method !== "POST" || (pathname !== "/chat/completions" && pathname !== "/v1/chat/completions")) { res.writeHead(501); res.end("Endpoint not modeled"); return; }
  let body = "";
  for await (const chunk of req) body += chunk;
  const input = JSON.parse(body);
  requests.push({ model: input.model, messages: input.messages, tools: input.tools, response_format: input.response_format });
  if (input.model === "workflow-unavailable") { res.writeHead(502, { "Content-Type": "text/html" }); res.end("<html>upstream unavailable</html>"); return; }
  const messages = input.messages || [];
  const toolMessage = [...messages].reverse().find((message) => message.role === "tool");
  const repairing = messages.some((message) => message.role === "user" && String(message.content).includes("# 测试反馈"));
  const dynamic = input.model.startsWith("dynamic-");
  const roleModel = dynamic ? input.model.replace("dynamic-", "workflow-") : input.model;
  let content = "";
  let call;
  if (roleModel === "workflow-writer") content = "# 计算器需求\n创建 calc.cjs，导出加法函数，1+1 必须等于 2。执行命令验证。";
  else if (roleModel === "workflow-builder" && !toolMessage) call = { name: "write_file", args: { path: "calc.cjs", content: repairing ? "module.exports = (a, b) => a + b;\n" : "module.exports = (a, b) => a - b;\n" } };
  else if (roleModel === "workflow-builder") content = repairing ? "根据测试反馈，已修复加法函数。" : "已实现 calc.cjs，请测试角色验证。";
  else if (roleModel === "workflow-tester" && !toolMessage) call = { name: "run_command", args: { command: testCommand } };
  else if (roleModel === "workflow-tester") {
    const result = JSON.parse(toolMessage.content);
    const passed = result.exitCode === 0;
    content = JSON.stringify({ passed, summary: passed ? "加法测试通过" : "加法测试失败", issues: passed ? [] : ["1+1 的实际结果不是 2，请修复加法实现"], testCommands: [testCommand] });
    // 复现真实模型在未约束格式时附带说明的情况，只有 JSON 模式才能保证报告契约。
    if (input.response_format?.type !== "json_object") content = `验收已执行\n\`\`\`json\n${content}\n\`\`\``;
  } else if (input.model === "workflow-escape" && !toolMessage) call = { name: "write_file", args: { path: "forbidden.txt", content: "must not be written" } };
  else content = "角色输出完成";
  // 动态测试单独返回明确交接，复用同一组实际文件与命令工具，不伪造测试退出码。
  if (dynamic && !call) {
    if (roleModel === "workflow-writer") content = JSON.stringify({ message: content, action: "handoff", targetRoleId: "b", task: "实现 calc.cjs" });
    else if (roleModel === "workflow-builder") content = JSON.stringify({ message: content, action: "handoff", targetRoleId: "c", task: "执行加法验收" });
    else if (roleModel === "workflow-tester") { const report = JSON.parse(content); content = JSON.stringify({ message: report.summary, report, action: report.passed ? "complete" : "handoff", ...(report.passed ? {} : { targetRoleId: "b", task: "根据真实断言错误修复加法" }) }); }
    else content = JSON.stringify({ message: content, action: "complete" });
  }
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  const delta = call ? { role: "assistant", tool_calls: [{ index: 0, id: `call-${requests.length}`, type: "function", function: { name: call.name, arguments: JSON.stringify(call.args) } }] } : { role: "assistant", content };
  res.write(`data: ${JSON.stringify({ id: `chatcmpl-${requests.length}`, object: "chat.completion.chunk", created: 1, model: input.model, choices: [{ index: 0, delta, finish_reason: null }] })}\n\n`);
  res.write(`data: ${JSON.stringify({ id: `chatcmpl-${requests.length}`, object: "chat.completion.chunk", created: 1, model: input.model, choices: [{ index: 0, delta: {}, finish_reason: call ? "tool_calls" : "stop" }] })}\n\n`);
  res.end("data: [DONE]\n\n");
}).listen(process.env.PORT || 4901, "127.0.0.1");
