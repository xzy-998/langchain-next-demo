import { computed, ref } from "vue";
import { defineStore } from "pinia";
import type { TrainingSnapshot, TrainingStartInput } from "../../../../src/training/training-types";

export const useTrainingStore = defineStore("training", () => {
  const apiBaseUrl = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");
  const snapshot = ref<TrainingSnapshot | null>(null);
  const loading = ref(false);
  const error = ref("");
  const operationError = ref("");
  const pending = ref(false);
  const reportLoading = ref(false);
  let refreshPromise: Promise<void> | undefined;
  let refreshController: AbortController | undefined;
  let changeController: AbortController | undefined;

  const status = computed(() => snapshot.value?.status || "idle");
  const running = computed(() => status.value === "running");
  const variants = computed(() => snapshot.value?.variants || []);
  const samples = computed(() => [...(snapshot.value?.recentSamples || [])].reverse());
  const bestVariant = computed(() => snapshot.value?.bestVariant || null);
  const report = computed(() => snapshot.value?.report || null);
  const metrics = computed(() => snapshot.value?.metrics || null);

  // 统一解析后端错误信息，优先透出开发环境守卫与校验的具体原因。
  async function responseError(response: Response): Promise<string> {
    try {
      const body = await response.json() as { error?: string; message?: string | string[] };
      if (typeof body.error === "string") return body.error;
      if (typeof body.message === "string") return body.message;
      if (Array.isArray(body.message)) return body.message.join("；");
    } catch {
      // 无 JSON 响应体时使用状态码提示。
    }
    return `训练场请求失败（${response.status}）`;
  }

  // 合并并发刷新，页面轮询与操作后刷新共用同一请求。
  function refresh(): Promise<void> {
    if (refreshPromise) return refreshPromise;
    const controller = new AbortController();
    refreshController = controller;
    loading.value = true;
    refreshPromise = (async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/api/training/snapshot`, { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error(await responseError(response));
        const value = await response.json() as TrainingSnapshot;
        if (!controller.signal.aborted) {
          snapshot.value = value;
          error.value = "";
        }
      } catch (failure) {
        if (!controller.signal.aborted) error.value = failure instanceof Error ? failure.message : "读取训练状态失败，请检查开发后端";
      } finally {
        if (refreshController === controller) {
          refreshController = undefined;
          refreshPromise = undefined;
          loading.value = false;
        }
      }
    })();
    return refreshPromise;
  }

  // 变更操作期间锁定按钮，成功后等待旧刷新结束再拉取最新快照。
  async function mutate(path: string, body?: unknown): Promise<boolean> {
    if (pending.value) return false;
    pending.value = true;
    operationError.value = "";
    const controller = new AbortController();
    changeController = controller;
    try {
      const response = await fetch(`${apiBaseUrl}/api/training${path}`, {
        method: "POST",
        signal: controller.signal,
        ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      if (refreshPromise) await refreshPromise;
      if (!controller.signal.aborted) await refresh();
      return true;
    } catch (failure) {
      if (!controller.signal.aborted) operationError.value = failure instanceof Error ? failure.message : "训练场操作失败，请重试";
      return false;
    } finally {
      if (changeController === controller) changeController = undefined;
      pending.value = false;
    }
  }

  // 启动真实模型训练；密钥仅随请求发送到本机开发后端，不写入本地状态仓库。
  function start(input: TrainingStartInput) {
    return mutate("/start", input);
  }

  // 停止当前训练；外部长跑进程会轮询检查停止标记并收尾。
  function stop() {
    return mutate("/stop");
  }

  // 仅停止后允许重置状态与报告，避免删除正在写入的样本。
  function reset() {
    return mutate("/reset");
  }

  // 读取报告与最优参数用于下载或复查，不缓存密钥或额外训练数据。
  async function readReport(): Promise<{ markdown: string; profile: string } | null> {
    if (reportLoading.value) return null;
    reportLoading.value = true;
    operationError.value = "";
    try {
      const response = await fetch(`${apiBaseUrl}/api/training/report`, { cache: "no-store" });
      if (!response.ok) throw new Error(await responseError(response));
      return await response.json() as { markdown: string; profile: string };
    } catch (failure) {
      operationError.value = failure instanceof Error ? failure.message : "读取训练报告失败";
      return null;
    } finally {
      reportLoading.value = false;
    }
  }

  // 手动刷新或重新进入页面时清空上一次操作遗留的错误提示，避免过期报错长期停留。
  function clearOperationError() {
    operationError.value = "";
    error.value = "";
  }

  // 页面卸载时取消在途请求；后台训练仍由训练引擎继续执行。
  function cancelRequests() {
    refreshController?.abort();
    changeController?.abort();
  }

  return { snapshot, loading, error, operationError, pending, reportLoading, status, running, variants, samples, bestVariant, report, metrics, refresh, start, stop, reset, readReport, clearOperationError, cancelRequests };
});
