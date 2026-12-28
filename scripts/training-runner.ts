import * as fs from "node:fs/promises";
import * as path from "node:path";
import { TrainingEngine } from "../src/training/training-engine";
import type { TrainingStartInput } from "../src/training/training-types";

// 独立长跑训练入口：从开发环境加密配置读取当前模型凭据，凭据仅驻留内存，不写入状态或日志。
type DevStorageModule = {
  resolveDevStoragePaths: (projectRoot: string, env?: NodeJS.ProcessEnv) => { modelConfigFile: string; modelKeyFile: string };
  createEncryptedJsonFile: (options: { file: string; keyFile: string }) => { read: () => Promise<unknown> };
};

type StoredProvider = {
  name?: string;
  baseUrl?: string;
  apiKey?: string;
  models?: Array<{ id?: string; model?: string; name?: string }>;
};

type StoredConfig = {
  providers?: StoredProvider[];
  models?: Array<{ id?: string; model?: string; baseUrl?: string }>;
  apiKeys?: Record<string, string>;
};

function parseArgs(argv: string[]) {
  const values = new Map<string, string>();
  for (let index = 0; index < argv.length; index += 1) {
    const item = argv[index];
    if (!item.startsWith("--")) continue;
    const key = item.slice(2);
    const next = argv[index + 1];
    if (next && !next.startsWith("--")) {
      values.set(key, next);
      index += 1;
    } else {
      values.set(key, "true");
    }
  }
  return values;
}

function requireDevStorage(): DevStorageModule {
  // 与 Vite 开发服务共用同一套加密文件实现，避免重复算法细节。
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require(path.join(__dirname, "lib", "dev-storage.cjs")) as DevStorageModule;
}

async function resolveModelCredentials(args: Map<string, string>) {
  const projectRoot = path.resolve(__dirname, "..");
  const devStorage = requireDevStorage();
  const paths = devStorage.resolveDevStoragePaths(projectRoot, process.env);
  const store = devStorage.createEncryptedJsonFile({ file: paths.modelConfigFile, keyFile: paths.modelKeyFile });
  const stored = await store.read() as { config?: StoredConfig } | StoredConfig | null;
  const config: StoredConfig = (stored && typeof stored === "object" && "config" in stored && stored.config ? stored.config : stored) as StoredConfig || {};
  const options: Array<{ providerName: string; name: string; id: string; baseUrl: string; apiKey: string; model: string }> = [];
  if (Array.isArray(config.providers)) {
    for (const provider of config.providers) {
      for (const model of provider.models || []) {
        const modelName = String(model.model || model.name || "").trim();
        if (!modelName) continue;
        options.push({
          providerName: String(provider.name || "未命名供应商"),
          name: String(model.name || modelName),
          id: String(model.id || ""),
          baseUrl: String(provider.baseUrl || "").trim(),
          apiKey: String(provider.apiKey || "").trim(),
          model: modelName,
        });
      }
    }
  } else if (Array.isArray(config.models)) {
    for (const model of config.models) {
      const modelName = String(model.model || "").trim();
      if (!modelName) continue;
      options.push({
        providerName: "现有配置",
        name: modelName,
        id: String(model.id || ""),
        baseUrl: String(model.baseUrl || "").trim(),
        apiKey: String(config.apiKeys?.[model.id || ""] || "").trim(),
        model: modelName,
      });
    }
  }
  const usable = options.filter((item) => item.baseUrl && item.apiKey);
  if (!usable.length) throw new Error("未在开发环境加密配置中找到可用的模型地址与密钥，请先在模型配置页保存模型");
  const providerFilter = args.get("provider");
  const modelFilter = args.get("model");
  const selected = usable.find((item) => (!providerFilter || item.providerName === providerFilter) && (!modelFilter || item.model === modelFilter || item.id === modelFilter || item.name === modelFilter))
    || (!providerFilter && !modelFilter ? usable[0] : undefined);
  if (!selected) throw new Error("未找到指定模型，请检查 --provider 与 --model 参数");
  return { credentials: selected, projectRoot };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.has("list") || args.has("help")) {
    console.log("用法：node --require ts-node/register/transpile-only scripts/training-runner.ts --hours 72 [--max-samples 100000] [--max-cycles 0] [--model 模型名] [--provider 供应商名] [--tasks id1,id2] [--no-auto-fix]");
    console.log("训练场任务集会自动生成短任务、长任务、超长任务、简单任务、复杂任务及记忆、缓存、压缩、分派、下一步专项样本。");
    console.log("默认每轮会话结束后按最佳变体自动修正运行策略代码（src/harness/strategy-profile.generated.ts 与前端压缩阈值文件），--no-auto-fix 可关闭。");
    return;
  }
  process.env.CHAT_DEV_STORAGE = process.env.CHAT_DEV_STORAGE || "1";
  const { credentials, projectRoot } = await resolveModelCredentials(args);
  const durationHours = Number(args.get("hours") || 12);
  const maxSamples = args.get("max-samples") ? Number(args.get("max-samples")) : undefined;
  const maxCycles = args.get("max-cycles") ? Number(args.get("max-cycles")) : undefined;
  const taskIds = args.get("tasks") ? args.get("tasks")!.split(",").map((item) => item.trim()).filter(Boolean) : undefined;
  const directory = path.resolve(args.get("data-dir") || process.env.TRAINING_DATA_DIRECTORY || path.join(projectRoot, ".training-data"));
  const engine = new TrainingEngine({ directory });
  const resume = args.has("resume");
  const input: TrainingStartInput = {
    apiKey: credentials.apiKey,
    baseUrl: credentials.baseUrl,
    model: credentials.model,
    providerName: credentials.providerName,
    durationHours,
    ...(maxSamples !== undefined ? { maxSamples } : {}),
    ...(maxCycles !== undefined ? { maxCycles } : {}),
    ...(taskIds?.length ? { taskIds } : {}),
    autoFixCode: !args.has("no-auto-fix"),
  };
  console.log(`${resume ? "恢复训练" : "训练开始"}：模型=${credentials.model}（${credentials.providerName}），时长=${durationHours} 小时，数据目录=${directory}，自动修正代码=${input.autoFixCode ? "开启" : "关闭"}`);
  const runStartedAt = Date.now();
  const controller = new AbortController();
  let stopping = false;
  const stopWatcher = setInterval(async () => {
    try {
      const stat = await fs.stat(path.join(directory, "stop.request"));
      // 只响应本次启动之后写入的停止请求，避免启动初期误读上次遗留的标记或旧锁竞态。
      if (stat.mtimeMs < runStartedAt - 1000) return;
      if (!stopping) {
        stopping = true;
        controller.abort();
      }
    } catch {
      // 未请求停止。
    }
  }, 2000);
  stopWatcher.unref?.();
  const progressWatcher = setInterval(async () => {
    try {
      const state = await engine.readState();
      if (!state) return;
      console.log(`[进度] 状态=${state.status} 轮次=${state.cycle} 样本=${state.totals.samples} 通过=${state.totals.passed} 代码修正=${state.codeChanges?.length || 0} 当前=${state.currentVariantName || "-"} / ${state.currentTaskTitle || "-"}`);
    } catch {
      // 状态文件暂不可读时等待下次轮询。
    }
  }, 30_000);
  progressWatcher.unref?.();
  const onSignal = () => {
    if (stopping) return;
    stopping = true;
    controller.abort();
  };
  process.once("SIGINT", onSignal);
  process.once("SIGTERM", onSignal);
  try {
    const snapshot = resume ? await engine.resumeStandalone(input, controller.signal) : await engine.runStandalone(input, controller.signal);
    console.log(`训练结束：状态=${snapshot.status}，原因=${snapshot.finishedReason || "—"}，样本=${snapshot.progress.samples}，通过率=${(snapshot.progress.passRate * 100).toFixed(1)}%，最优变体=${snapshot.bestVariant?.name || "—"}，代码修正=${snapshot.codeChanges?.length || 0} 次`);
    if (snapshot.report) {
      console.log(`报告：${path.join(directory, "optimization-report.md")}`);
      console.log(`最优参数：${path.join(directory, "best-profile.json")}`);
      console.log(`代码修正记录：${path.join(directory, "code-changes.json")}`);
    }
    if (snapshot.status === "failed") process.exitCode = 1;
  } finally {
    clearInterval(stopWatcher);
    clearInterval(progressWatcher);
    process.off("SIGINT", onSignal);
    process.off("SIGTERM", onSignal);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
