import assert from "node:assert/strict";
import {
  DEEP_LINK_MAX_LINK_LENGTH,
  DEEP_LINK_MAX_TOKEN_LENGTH,
  buildDeepLinkUrl,
  buildWebDeepLinkUrl,
  decodeDeepLink,
  decodeDeepLinkToken,
  encodeDeepLinkPayload,
  encodeThreadDeepLink,
  isDeepLinkText,
  parseDeepLinkToken,
} from "../src/lib/deep-link.ts";
import type { ChatItem, Thread } from "../src/lib/chat-types.ts";

const now = 1760000000000;
const sampleItems: ChatItem[] = [
  {
    id: "m1",
    role: "user",
    kind: "message",
    text: "分析项目结构",
    createdAt: now,
    images: [
      { id: "img1", name: "截图.png", type: "image/png", dataUrl: "data:image/png;base64,AAAA", size: 4, kind: "image" },
      { id: "t1", name: "notes.txt", type: "text/plain", dataUrl: "data:text/plain;charset=utf-8,hello", size: 5, kind: "text", text: "附件内容 hello" },
    ],
    mentions: [{ id: "mt", path: "secret.txt", name: "secret.txt" }],
    skill: { name: "custom" },
  },
  { id: "a1", role: "assistant", kind: "message", text: "正在分析...", streamId: "stream-1", createdAt: now + 10 },
  { id: "r1", role: "assistant", kind: "reasoning", text: "思考内容", createdAt: now + 20 },
  {
    id: "tool1",
    role: "tool",
    kind: "tool",
    text: "running",
    title: "run_command",
    toolName: "run_command",
    detail: { args: { command: "npm test", count: 3, nested: { a: 1 } }, result: "x".repeat(5000), message: "执行测试" },
    createdAt: now + 30,
  },
  { id: "p1", role: "assistant", kind: "plan", text: "执行计划", plan: [{ step: "第一步", status: "completed" }, { step: "第二步", status: "inProgress" }] },
  { id: "d1", role: "system", kind: "diff", title: "本回合改动", text: "diff --git a/src/a.ts b/src/a.ts", diffFiles: ["src/a.ts"], turnPatch: "patch-secret", turnNewFiles: ["src/new.ts"], turnPreDirty: true },
  {
    id: "ds1",
    role: "assistant",
    kind: "dispatch",
    text: "分派",
    subtasks: [
      { id: "s1", title: "调研", role: "研究员", kind: "research", dependsOn: [], status: "running" },
      { id: "s2", title: "实现", role: "工程师", kind: "work", dependsOn: ["s1"], status: "completed", output: "完成了实现" },
    ],
  },
];
const thread: Thread = {
  id: "thread-deep-1",
  title: "深度链接测试会话",
  createdAt: now,
  updatedAt: now + 100,
  archived: true,
  pinned: true,
  mode: "agent",
  goal: "自动推进目标",
  goalRounds: 2,
  items: sampleItems,
  queued: [{ id: "q1", content: "排队消息", images: [] }],
  compactedSummary: "历史摘要",
  historyWindow: { compactAt: 0, start: 2 },
  workflow: { status: "running", attempts: [], repairRound: 0, templates: [], roles: [] } as unknown as Thread["workflow"],
  projectId: "project-1",
  temporary: true,
  deletedAt: 123,
};

// 完整链接往返：运行态收尾、工作区补丁/图片剥离、字段白名单与协议解析。
const encoded = await encodeThreadDeepLink(thread);
assert.ok(encoded, "应能生成深度链接");
assert.equal(encoded.mode, "full");
assert.ok(encoded.token.startsWith("z."));
assert.ok(encoded.token.length <= DEEP_LINK_MAX_TOKEN_LENGTH);
const customUrl = buildDeepLinkUrl(encoded.token);
assert.ok(customUrl.startsWith("code998://chat?dl=z."));
assert.ok(customUrl.length <= DEEP_LINK_MAX_LINK_LENGTH);
assert.equal(parseDeepLinkToken(customUrl), encoded.token);
assert.equal(parseDeepLinkToken(`  "${customUrl}"  `), encoded.token);
assert.equal(parseDeepLinkToken(`<${customUrl}>`), encoded.token);
assert.equal(parseDeepLinkToken(`#/chat?dl=${encoded.token}`), encoded.token);
const webUrl = buildWebDeepLinkUrl(encoded.token, "https://example.test", "/app/");
assert.equal(parseDeepLinkToken(webUrl), encoded.token);
assert.equal(parseDeepLinkToken(encoded.token), encoded.token);
assert.equal(isDeepLinkText(webUrl), true);
assert.equal(isDeepLinkText(`请打开 ${webUrl}`), false);
assert.equal(parseDeepLinkToken("998code://chat?dl=z.abcdefghijklmnop"), null);
assert.equal(parseDeepLinkToken("code998://other?dl=z.abcdefghijklmnop"), null);
assert.equal(parseDeepLinkToken(`code998://chat?dl=z.${"a".repeat(30000)}`), null);
assert.equal(parseDeepLinkToken("code998://chat?dl=z.bad"), null);
assert.equal(parseDeepLinkToken(`https://example.test/${"p".repeat(200)}/#/chat?dl=z.${"a".repeat(27880)}`), null, "链接总长度超限应拒绝");

const decoded = await decodeDeepLink(webUrl);
assert.ok(decoded);
const out = decoded.thread;
assert.equal(out.id, "thread-deep-1");
assert.equal(out.title, "深度链接测试会话");
assert.equal(out.archived, false);
assert.equal(out.pinned, undefined);
assert.equal(out.temporary, undefined);
assert.equal(out.deletedAt, undefined);
assert.equal(out.goal, "");
assert.equal(out.workflow, undefined);
assert.equal(out.queued.length, 0);
assert.equal(out.historyWindow, undefined);
assert.equal(out.projectId, "project-1");
assert.equal(out.compactedSummary, "历史摘要");
assert.equal(out.mode, "agent");
const outAssistant = out.items.find((item) => item.id === "a1");
assert.ok(outAssistant);
assert.equal(outAssistant.interrupted, true);
assert.equal(outAssistant.streamId, undefined);
const outTool = out.items.find((item) => item.id === "tool1");
assert.ok(outTool);
assert.equal(outTool.text, "interrupted");
assert.deepEqual(outTool.detail?.args, { command: "npm test", count: 3 });
assert.ok(String(outTool.detail?.result).length <= 2030);
const outDiff = out.items.find((item) => item.id === "d1");
assert.ok(outDiff);
assert.equal(outDiff.turnPatch, undefined);
assert.equal(outDiff.turnNewFiles, undefined);
assert.deepEqual(outDiff.diffFiles, ["src/a.ts"]);
assert.equal(outDiff.turnPreDirty, true);
const outDispatch = out.items.find((item) => item.id === "ds1");
assert.ok(outDispatch);
const runningSubtask = outDispatch.subtasks?.find((item) => item.id === "s1");
assert.equal(runningSubtask?.status, "failed");
assert.equal(runningSubtask?.error, "已中断");
const outUser = out.items.find((item) => item.id === "m1");
assert.ok(outUser);
assert.equal(outUser.images?.length, 1);
assert.equal(outUser.images?.[0].kind, "text");
assert.match(outUser.images?.[0].dataUrl || "", /^data:text\/plain/);
assert.equal(JSON.stringify(out).includes("data:image"), false);
assert.equal(outUser.mentions, undefined);
assert.equal(outUser.skill, undefined);
const note = out.items[0];
assert.equal(note.kind, "system");
assert.match(note.text, /图片附件未随深度链接传输/);
assert.match(note.text, /持续目标未随链接转移/);
assert.match(note.text, /协作工作流运行状态未随链接转移/);
assert.match(note.text, /排队消息未随链接转移/);

// 精简降级：过程记录被丢弃、旧消息裁剪、正文截断并附带说明。
function noise(length: number, seed: number) {
  let state = seed >>> 0;
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let index = 0; index < length; index += 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    result += alphabet[state % alphabet.length];
  }
  return result;
}
const longItems: ChatItem[] = [];
for (let index = 0; index < 12; index += 1) {
  longItems.push({
    id: `long-${index}`,
    role: index % 2 === 0 ? "user" : "assistant",
    kind: "message",
    text: noise(4000, index + 7),
    createdAt: now + index * 10,
  });
  if (index === 10) {
    longItems.push({ id: "long-reasoning", role: "assistant", kind: "reasoning", text: noise(12000, 99), createdAt: now + index * 10 + 1 });
  }
}
const longThread: Thread = {
  id: "thread-long",
  title: "超长会话",
  createdAt: now,
  updatedAt: now + 200,
  archived: false,
  mode: "agent",
  goal: "",
  items: longItems,
  queued: [],
  compactedSummary: "",
};
const compactEncoded = await encodeThreadDeepLink(longThread);
assert.ok(compactEncoded, "超长会话应降级生成链接");
assert.equal(compactEncoded.mode, "compact");
assert.ok(compactEncoded.token.length <= DEEP_LINK_MAX_TOKEN_LENGTH);
assert.ok(compactEncoded.omitted.some((entry) => entry.includes("已精简过程记录")));
assert.ok(compactEncoded.omitted.some((entry) => entry.includes("省略较早对话")));
const compactDecoded = await decodeDeepLink(buildDeepLinkUrl(compactEncoded.token));
assert.ok(compactDecoded);
assert.equal(compactDecoded.compacted, true);
assert.equal(compactDecoded.thread.items.some((item) => item.kind === "reasoning"), false);
const compactMessages = compactDecoded.thread.items.filter((item) => item.kind === "message");
assert.ok(compactMessages.length >= 1 && compactMessages.length < 12);
assert.equal(compactMessages[compactMessages.length - 1].id, "long-11");
assert.ok(compactMessages[compactMessages.length - 1].text.length <= 2600);
assert.match(compactMessages[compactMessages.length - 1].text, /消息过长已截断/);
assert.equal(compactDecoded.thread.items[0].kind, "system");
assert.match(compactDecoded.thread.items[0].text, /深度链接说明/);

// 解码安全：未知字段丢弃、重复 id 去重、版本/结构/压缩炸弹/损坏数据拒绝。
const validThreadPayload = {
  id: "crafted-thread",
  title: "构造会话",
  createdAt: now,
  updatedAt: now + 1,
  mode: "chat",
  items: [
    { id: "dup", role: "user", kind: "message", text: "你好", script: "<script>alert(1)</script>", turnPatch: "evil" },
    { id: "dup", role: "assistant", kind: "message", text: "回复", streamId: "ignored", unknown: true },
  ],
  extraTopLevel: "ignored",
};
const craftedToken = await encodeDeepLinkPayload({ thread: validThreadPayload, compacted: false });
assert.ok(craftedToken);
const crafted = await decodeDeepLinkToken(craftedToken);
assert.ok(crafted);
assert.equal(crafted.thread.id, "crafted-thread");
assert.equal(crafted.thread.items.length, 2);
assert.notEqual(crafted.thread.items[0].id, crafted.thread.items[1].id);
assert.equal(JSON.stringify(crafted.thread).includes("script"), false);
assert.equal(JSON.stringify(crafted.thread).includes("evil"), false);
assert.equal(JSON.stringify(crafted.thread).includes("streamId"), false);

function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function plainToken(value: unknown) {
  return `p.${toBase64Url(new TextEncoder().encode(JSON.stringify(value)))}`;
}
async function gzipToken(text: string) {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream("gzip"));
  return `z.${toBase64Url(new Uint8Array(await new Response(stream).arrayBuffer()))}`;
}
assert.equal(await decodeDeepLinkToken(plainToken({ v: 2, thread: validThreadPayload })), null);
assert.equal(await decodeDeepLinkToken(plainToken({ v: 1, thread: { ...validThreadPayload, items: "bad" } })), null);
assert.equal(await decodeDeepLinkToken(plainToken({ v: 1, thread: { ...validThreadPayload, mode: "unknown" } })), null);
assert.equal(await decodeDeepLinkToken(plainToken({ v: 1, thread: { ...validThreadPayload, items: [{ id: "bad", role: "user", kind: "message", text: 123 }] } })), null);
assert.equal(await decodeDeepLinkToken(`p.${"a".repeat(30)}`), null);
assert.equal(await decodeDeepLinkToken("z.not-valid-base64-@@"), null);
assert.equal(await decodeDeepLinkToken(await gzipToken("a".repeat(3_000_000))), null, "解压超过上限应拒绝");
const emptyThread = { id: "plain-thread", title: "明文", createdAt: now, updatedAt: now, mode: "chat", items: [] };
const plainDecoded = await decodeDeepLinkToken(plainToken({ v: 1, thread: emptyThread }));
assert.ok(plainDecoded);
assert.equal(plainDecoded.thread.id, "plain-thread");
assert.equal(await decodeDeepLink("not a deep link"), null);
assert.equal(await decodeDeepLink("code998://chat?dl=z.aaaaaaaaaaaaaaaa"), null, "损坏的压缩令牌应拒绝");

// 边界修复：超长重复 id 去重、非法会话 id 回退、超限条目截断与非法附件文本安全拒绝。
const longId = "i".repeat(120);
const longIdPayload = {
  ...validThreadPayload,
  items: [
    { id: longId, role: "user", kind: "message", text: "第一条" },
    { id: longId, role: "assistant", kind: "message", text: "第二条" },
  ],
};
const longIdDecoded = await decodeDeepLinkToken(plainToken({ v: 1, thread: longIdPayload }));
assert.ok(longIdDecoded);
assert.notEqual(longIdDecoded.thread.items[0].id, longIdDecoded.thread.items[1].id);
assert.ok(longIdDecoded.thread.items.every((item) => item.id.length <= 120));

const weirdIdThread: Thread = {
  id: "weird:id.with.dots",
  title: "非法 id 会话",
  createdAt: now,
  updatedAt: now,
  archived: false,
  mode: "chat",
  goal: "",
  items: [{ id: "m1", role: "user", kind: "message", text: "你好" }],
  queued: [],
  compactedSummary: "",
};
const weirdIdEncoded = await encodeThreadDeepLink(weirdIdThread);
assert.ok(weirdIdEncoded, "非法会话 id 应生成合法替代 id");
const weirdIdDecoded = await decodeDeepLinkToken(weirdIdEncoded.token);
assert.ok(weirdIdDecoded);
assert.match(weirdIdDecoded.thread.id, /^[\w-]{1,120}$/);

const manyItems: ChatItem[] = Array.from({ length: 2005 }, (_, index) => ({
  id: `m${index}`,
  role: index % 2 ? "assistant" : "user",
  kind: "message",
  text: "x",
}));
const manyThread: Thread = { ...weirdIdThread, id: "many-items", title: "超长会话", items: manyItems };
const manyEncoded = await encodeThreadDeepLink(manyThread);
assert.ok(manyEncoded);
const manyDecoded = await decodeDeepLinkToken(manyEncoded.token);
assert.ok(manyDecoded, "包含说明项的快照不应超过解码端条目上限");
assert.ok(manyDecoded.thread.items.length <= 2000);
assert.equal(manyDecoded.thread.items[0].kind, "system");
assert.match(manyDecoded.thread.items[0].text, /会话消息过多已截断/);

const surrogatePayload = {
  ...validThreadPayload,
  items: [
    {
      id: "m1",
      role: "user",
      kind: "message",
      text: "附件",
      images: [{ id: "f1", name: "bad.txt", type: "text/plain", kind: "text", text: "\ud800" }],
    },
  ],
};
assert.equal(await decodeDeepLinkToken(plainToken({ v: 1, thread: surrogatePayload })), null, "非法孤立代理项文本附件应安全拒绝");

console.log("ok 深度链接编解码、精简降级、协议解析与安全校验通过");
