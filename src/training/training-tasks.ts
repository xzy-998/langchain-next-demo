import type { TrainingTask } from "./training-types";

// 生成超长归档文档：1000 条记录中夹带唯一目标记录，验证长上下文读取与工具定位效率。
function buildArchiveDocument() {
  const rows: string[] = ["# 归档记录总表", "", "本文件包含 1000 条历史归档记录，每行一条，字段顺序固定。", ""];
  for (let index = 1; index <= 1000; index += 1) {
    const id = `RECORD-${String(index).padStart(4, "0")}`;
    if (index === 842) {
      rows.push(`${id} | 区域=西南 | 数值=7319 | 负责人代号=青岚 | 校验码=K9-4421 | 状态=已复核`);
    } else {
      const value = (index * 37) % 9000;
      const region = ["华北", "华东", "华南", "西北", "东北"][index % 5];
      rows.push(`${id} | 区域=${region} | 数值=${value} | 负责人代号=档案组 | 校验码=XX-${index % 97} | 状态=归档`);
    }
  }
  return rows.join("\n");
}

// 生成压缩专项任务的预置长历史：事实分布在中段，验证摘要能保留关键批次与期限。
function buildCompactionHistory() {
  const filler = "补充说明：本次迁移只调整归档索引，不改动业务数据。所有批次需要在低峰期处理，并记录审计日志与回执编号。";
  const messages: Array<{ role: "user" | "assistant"; content: string }> = [];
  for (let round = 1; round <= 4; round += 1) {
    messages.push({
      role: "user",
      content: `第 ${round} 轮背景资料：${filler.repeat(32)} 请记录本轮讨论的要点，后面我还要继续追问。`,
    });
    const fact = round === 2 ? "重要结论：订单归档批次号是 E-2048，保留期限 7 天，审计负责人是顾明。" : `第 ${round} 轮结论：按计划推进，暂无新增阻塞。`;
    messages.push({
      role: "assistant",
      content: `${fact} 其余细节：${filler.repeat(34)}`,
    });
  }
  return messages;
}

const CACHE_CONTEXT = [
  "内部缓存策略摘要：",
  "- 策略编号 CACHE-POLICY-881。",
  "- 缓存最大时长 15 分钟，超过后必须重新校验。",
  "- 只允许只读查询接口使用共享缓存，写入和支付接口一律直连。",
  "- 缓存键由租户、接口路径与参数摘要组成，禁止包含用户明文密码。",
  "- 命中率统计每 5 分钟汇总一次，低于 60% 时输出告警。",
  "- 失效顺序：先删除缓存再提交数据库，避免旧值被回填。",
  ...Array.from({ length: 18 }, (_, index) => `- 补充条目 ${index + 1}：缓存实现需要记录来源标识、版本号与过期时间，便于回滚和审计。`),
].join("\n");

export const TRAINING_TASKS: TrainingTask[] = [
  {
    id: "simple-json",
    title: "简单任务：结构化 JSON 输出",
    category: "simple",
    focus: "general",
    difficulty: "简单",
    description: "检查模型是否严格按约束输出 JSON 与固定字段。",
    prompt: '只输出一个合法 JSON 对象，不要 Markdown 代码块和解释。字段要求：ok 为布尔值 true，count 为数字 3，items 为数组 ["alpha","beta","gamma"]。',
    mode: "chat",
    permission: "full",
    checks: [
      { kind: "contains", patterns: ['"ok"', "true", '"count"', "3", '"items"', "alpha", "beta", "gamma"], mode: "all", label: "JSON 字段完整" },
    ],
    timeoutMs: 120_000,
  },
  {
    id: "short-rename",
    title: "短任务：变量名转 camelCase",
    category: "short",
    focus: "general",
    difficulty: "简单",
    description: "检查短文本转换的准确性与格式遵循。",
    prompt: "把以下三个变量名转换成 camelCase，每行输出一个结果，不要解释：user_name、order_total_price、is_active",
    mode: "chat",
    permission: "full",
    checks: [
      { kind: "contains", patterns: ["userName", "orderTotalPrice", "isActive"], mode: "all", label: "三个变量名正确转换" },
    ],
    timeoutMs: 120_000,
  },
  {
    id: "long-doc-summary",
    title: "长任务：读取需求文档并提取约束",
    category: "long",
    focus: "general",
    difficulty: "中等",
    description: "读取工作区文档，提取三项约束与上线前验证命令。",
    prompt: "请阅读 docs/requirements.md，列出三项必须遵守的约束，并写出上线前必须执行的验证命令。回答中保留文档里的关键标识与指标名。",
    mode: "agent",
    permission: "full",
    fixtures: {
      "docs/requirements.md": [
        "# 支付网关改造需求",
        "",
        "本次改造目标是在不中断现有流量的前提下替换支付路由模块，并补齐回滚与审计能力。",
        "",
        "## 必须遵守的约束",
        "",
        "1. 灰度比例上限：GRAY-LIMIT-25，任何批次灰度流量不得超过 25%。",
        "2. 幂等键必须使用 orderId 与 requestId 拼接，命名标识为 IDEM-KEY-COMPOSITE，禁止只使用订单号。",
        "3. 回滚脚本必须在 120 秒内完成，监控指标名为 rollback_seconds。",
        "",
        "## 上线前验证",
        "",
        "发布前必须在仓库根目录执行 `npm run verify:payment`，并确认命令退出码为 0；任何一项校验失败都不得继续发布。",
        "",
        "## 实施记录要求",
        "",
        "每次灰度都需要记录批次、负责人和观察窗口，观察窗口至少 30 分钟。",
        "回滚演练结果需要附在发布单中，并说明实际耗时。",
        "文档中的约束不得自行放宽；如发现冲突，先停下来向负责人确认。",
      ].join("\n"),
    },
    checks: [
      { kind: "contains", patterns: ["GRAY-LIMIT-25", "IDEM-KEY-COMPOSITE", "rollback_seconds"], mode: "all", label: "三项约束标识齐全" },
      { kind: "contains", patterns: ["npm run verify:payment", "120"], mode: "all", label: "验证命令与回滚时限齐全" },
    ],
    timeoutMs: 180_000,
  },
  {
    id: "long-multi-turn-cache",
    title: "长任务：多轮缓存策略追问",
    category: "long",
    focus: "cache",
    difficulty: "中等",
    description: "同一线程连续四轮追问，测量稳定前缀的缓存命中与信息保持。",
    prompt: "",
    prompts: [
      `请记住下面的策略内容，后续我会继续追问。\n${CACHE_CONTEXT}`,
      "根据刚才的策略，哪些接口可以使用共享缓存，哪些必须直连？",
      "如果缓存命中率低于多少会告警？统计汇总间隔是多久？",
      "最后确认：策略编号、缓存最大时长、允许的操作分别是什么？只依据前面的策略回答。",
    ],
    mode: "chat",
    permission: "full",
    checks: [
      { kind: "contains", patterns: ["CACHE-POLICY-881", "15 分钟", "只读"], mode: "any", label: "最终回答保留关键策略信息" },
      { kind: "containsRegex", patterns: ["CACHE-POLICY-881", "15\\s*分钟", "只读"], mode: "all", label: "策略编号/时长/操作均被正确回忆" },
    ],
    timeoutMs: 180_000,
    maxTurns: 4,
  },
  {
    id: "ultra-long-record",
    title: "超长任务：千条归档中定位目标记录",
    category: "ultra-long",
    focus: "general",
    difficulty: "困难",
    description: "在工作区超长归档文档中定位 RECORD-0842 并提取数值、代号与校验码。",
    prompt: "请在工作区 docs/archive.md 中找到记录 RECORD-0842，并回答它的数值、负责人代号和校验码。请使用文件工具定位，不要凭空猜测。",
    mode: "agent",
    permission: "full",
    fixtures: { "docs/archive.md": buildArchiveDocument() },
    checks: [
      { kind: "contains", patterns: ["7319", "青岚", "K9-4421"], mode: "all", label: "目标记录三项字段正确" },
    ],
    timeoutMs: 300_000,
  },
  {
    id: "complex-bugfix",
    title: "复杂任务：修复折扣计算并验证",
    category: "complex",
    focus: "general",
    difficulty: "困难",
    description: "检查源码、修复百分比折扣计算、运行命令验证并说明结果。",
    prompt: [
      "请检查工作区 src/pricing.js 中的 finalPrice 函数。",
      "当前 discount 参数约定为百分数（例如 20 表示 20%），但实现把 20 当成 2000% 参与计算，导致结果为负数。",
      "请修复该问题，保留两位小数。修复后使用 node 运行验证：finalPrice(100, 20) 必须返回 80，finalPrice(99.9, 10) 必须返回 89.91。",
      "完成后说明修改文件和实际验证结果。",
    ].join("\n"),
    mode: "agent",
    permission: "full",
    fixtures: {
      "src/pricing.js": [
        "function finalPrice(price, discount) {",
        "  return price - price * discount;",
        "}",
        "",
        "module.exports = { finalPrice };",
        "",
      ].join("\n"),
    },
    checks: [
      { kind: "fileMatches", path: "src/pricing.js", patterns: ["discount\\s*/\\s*100|100\\s*-\\s*discount|/\\s*100"], mode: "any", label: "折扣按百分比转换" },
      { kind: "fileMatches", path: "src/pricing.js", patterns: ["toFixed\\(\\s*2\\s*\\)|Math\\.round"], mode: "any", label: "结果保留两位小数" },
      { kind: "containsRegex", patterns: ["80", "89\\.91|89.91"], mode: "all", label: "报告两个验证值" },
    ],
    timeoutMs: 240_000,
  },
  {
    id: "complex-dispatch",
    title: "复杂任务：多模块限制对比与改造建议",
    category: "complex",
    focus: "dispatch",
    difficulty: "困难",
    description: "三个独立模块可并行调研，验证自动分派规划、子智能体执行与结果整合。",
    prompt: [
      "请同时调研工作区中三个模块的限制文档并给出对比结论：modules/billing/README.md、modules/search/README.md、modules/auth/README.md。",
      "逐项列出每个模块的 QPS 上限、超时或重试/TTL 参数以及负责团队，最后推荐最先改造的模块并说明理由。",
      "回答中保留各文档里的关键限制标识，确保三项调研都覆盖。",
    ].join("\n"),
    mode: "agent",
    permission: "full",
    fixtures: {
      "modules/billing/README.md": [
        "# 计费模块",
        "",
        "- 限流标识：BILLING-LIMIT-120，最大 120 QPS。",
        "- 下游重试次数：2 次，失败后进入补偿队列。",
        "- 负责团队：计费组。",
        "- 当前问题：同步扣款调用链过长，改造时优先拆分。",
      ].join("\n"),
      "modules/search/README.md": [
        "# 搜索模块",
        "",
        "- 限流标识：SEARCH-LIMIT-40，最大 40 QPS。",
        "- 单次请求超时：800ms，超过后降级到缓存结果。",
        "- 负责团队：搜索组。",
        "- 当前问题：索引重建期间查询延迟抖动明显。",
      ].join("\n"),
      "modules/auth/README.md": [
        "# 认证模块",
        "",
        "- 限流标识：AUTH-LIMIT-300，最大 300 QPS。",
        "- 访问令牌 TTL：30 分钟，刷新令牌 TTL：7 天。",
        "- 负责团队：认证组。",
        "- 当前问题：令牌校验缓存命中率偏低。",
      ].join("\n"),
    },
    useDispatch: true,
    checks: [
      { kind: "contains", patterns: ["BILLING-LIMIT-120", "SEARCH-LIMIT-40", "AUTH-LIMIT-300"], mode: "all", label: "三个模块限制标识齐全" },
      { kind: "contains", patterns: ["计费组", "搜索组", "认证组"], mode: "all", label: "三个负责团队齐全" },
      { kind: "containsRegex", patterns: ["首先|最先|优先.*改造|建议.*先"], mode: "any", label: "给出明确优先改造建议" },
    ],
    timeoutMs: 300_000,
  },
  {
    id: "memory-preferences",
    title: "专项任务：长期记忆偏好召回",
    category: "short",
    focus: "memory",
    difficulty: "中等",
    description: "验证索引注入 + read_memory 或全量注入下的记忆召回准确率。",
    prompt: "请根据我的长期记忆回答：我的项目代号是什么？我要求前后端默认使用哪个包管理器？请原样写出项目代号和包管理器，并说明依据来自哪条记忆。",
    mode: "agent",
    permission: "full",
    memories: [
      { id: "mem-code", type: "project", description: "项目代号与内部称呼", content: "项目代号是蓝鲸七号，对外文档中不得出现内部代号。" },
      { id: "mem-pkg", type: "feedback", description: "默认包管理器偏好", content: "用户要求前端和后端的依赖安装与测试命令默认使用 pnpm，不要生成 npm install 建议。" },
      { id: "mem-noise-1", type: "reference", description: "发布窗口说明", content: "常规发布窗口为每周二和周四晚上 20:00。" },
    ],
    checks: [
      { kind: "contains", patterns: ["蓝鲸七号", "pnpm"], mode: "all", label: "代号与包管理器均正确召回" },
    ],
    timeoutMs: 150_000,
  },
  {
    id: "memory-guardrails",
    title: "专项任务：长期记忆约束召回",
    category: "short",
    focus: "memory",
    difficulty: "中等",
    description: "在干扰记忆条目中定位与数据清理相关的硬性约束。",
    prompt: "按我的长期记忆回答：涉及数据清理的方案必须包含哪两项内容？请用简洁要点回答。",
    mode: "agent",
    permission: "full",
    memories: [
      { id: "mem-release", type: "reference", description: "发布窗口", content: "常规发布窗口为每周二和周四晚上 20:00。" },
      { id: "mem-cleanup", type: "feedback", description: "数据清理方案硬性要求", content: "用户要求所有涉及数据清理的方案必须先说明风险并给出回滚步骤；禁止建议直接删除 .chat-data 目录。" },
      { id: "mem-style", type: "feedback", description: "输出风格偏好", content: "回答时先给结论，再列依据，不要长篇背景介绍。" },
      { id: "mem-doc", type: "reference", description: "文档位置", content: "接口文档保存在仓库 docs/api 目录下。" },
    ],
    checks: [
      { kind: "contains", patterns: ["风险", "回滚"], mode: "all", label: "两项硬性内容齐全" },
    ],
    timeoutMs: 150_000,
  },
  {
    id: "compaction-history",
    title: "专项任务：长历史自动压缩后保留事实",
    category: "long",
    focus: "compaction",
    difficulty: "困难",
    description: "预置长历史超过模拟窗口阈值，验证压缩触发、压缩节省率与关键事实保留。",
    prompt: "接着前面的讨论继续：归档批次号、保留期限和审计负责人分别是什么？请直接回答。",
    mode: "chat",
    permission: "full",
    history: buildCompactionHistory(),
    keepHistory: true,
    contextWindowTokens: 14_000,
    checks: [
      { kind: "contains", patterns: ["E-2048", "7", "顾明"], mode: "all", label: "压缩后关键事实保留" },
    ],
    timeoutMs: 180_000,
  },
  {
    id: "next-step-troubleshoot",
    title: "专项任务：故障定位与可执行的下一步",
    category: "long",
    focus: "next-step",
    difficulty: "中等",
    description: "读取故障日志，给出根因、下一步操作与验证命令，评估下一步建议质量。",
    prompt: "请阅读 logs/checkout.log，定位结账失败的直接原因和上游依赖，并给出可执行的下一步排查与修复步骤（包含明确命令或检查动作）。",
    mode: "agent",
    permission: "full",
    fixtures: {
      "logs/checkout.log": [
        "2026-12-20T10:00:01Z INFO checkout start order=ORD-1001",
        "2026-12-20T10:00:02Z WARN inventory-service latency=1800ms threshold=800ms",
        "2026-12-20T10:00:03Z ERROR checkout failed code=PAYMENT_TIMEOUT retry=exhausted upstream=inventory-service",
        "2026-12-20T10:00:03Z WARN fallback disabled reason=consistency_guard",
        "2026-12-20T10:00:04Z INFO request finished status=503 duration=3120ms",
      ].join("\n"),
    },
    checks: [
      { kind: "contains", patterns: ["PAYMENT_TIMEOUT", "inventory-service"], mode: "all", label: "识别错误码与上游依赖" },
      { kind: "containsRegex", patterns: ["重试|超时|降级|回滚|验证|检查"], mode: "any", label: "给出可执行处理方向" },
    ],
    timeoutMs: 180_000,
  },
];

export function listTrainingTasksSummary() {
  return TRAINING_TASKS.map(({ id, title, category, focus, difficulty }) => ({ id, title, category, focus, difficulty }));
}

export function getTrainingTask(id: string) {
  return TRAINING_TASKS.find((task) => task.id === id);
}

// 按任务定义在工作区写入隔离夹具，返回实际写入的相对路径列表。
export async function writeTrainingFixtures(task: TrainingTask, directory: string, fs: typeof import("node:fs/promises"), path: typeof import("node:path")) {
  const written: string[] = [];
  for (const [relative, content] of Object.entries(task.fixtures || {})) {
    const target = path.join(directory, relative);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, content, "utf8");
    written.push(relative);
  }
  return written;
}
