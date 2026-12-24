import { computed, ref } from "vue";
import { defineStore } from "pinia";
import type { AutomationInput, AutomationSnapshot } from "../../../../src/automations/automation-types";

export const useAutomationsStore = defineStore("automations", () => {
  const apiBaseUrl = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");
  const snapshot = ref<AutomationSnapshot | null>(null);
  const loading = ref(false);
  const error = ref("");
  const operationError = ref("");
  const pendingIds = ref<string[]>([]);
  let pollTimer: ReturnType<typeof setInterval> | undefined;
  let refreshPromise: Promise<void> | undefined;
  let refreshController: AbortController | undefined;
  let revisionTag = "";
  const changeControllers = new Set<AbortController>();

  // 页面和侧栏共享同一份后端快照，尚未读取时展示空列表及加载提示。
  const jobs = computed(() => snapshot.value?.jobs || []);
  // 执行历史只使用后端保存的实际记录，删除配置后仍然保留。
  const runs = computed(() => snapshot.value?.runs || []);
  // 通知与配置共用请求，不为侧栏未读数重复访问后端。
  const notices = computed(() => snapshot.value?.notices || []);
  // 已读状态来自后端持久化数据，轮询不会重新增加已读通知。
  const unreadCount = computed(() => notices.value.filter(notice => !notice.read).length);
  // 调度器一次仅运行一个配置，界面据此开放停止操作。
  const activeJobId = computed(() => snapshot.value?.activeJobId || "");
  // 明确显示后端实际保存位置，不猜测本地配置目录。
  const directory = computed(() => snapshot.value?.directory || "");
  // 存储错误单独展示，成功读取快照不会掩盖调度停止原因。
  const storageError = computed(() => snapshot.value?.storageError || "");

  // 读取统一异常过滤器返回的 error 字段，解析失败时保留 HTTP 状态提示。
  async function responseError(response: Response): Promise<string> {
    try {
      const body = await response.json() as { error?: string };
      if (typeof body.error === "string") return body.error;
    } catch { /* 无 JSON 错误体时使用状态码。 */ }
    return `自动化请求失败（${response.status}）`;
  }

  // 复用正在进行的快照请求，避免轮询、页面重试及操作后刷新重叠。
  function refresh(): Promise<void> {
    if (refreshPromise) return refreshPromise;
    const controller = new AbortController();
    refreshController = controller;
    loading.value = true;
    refreshPromise = (async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/api/automations`, { signal: controller.signal, cache: "no-store", ...(revisionTag ? { headers: { "If-None-Match": revisionTag } } : {}) });
        if (response.status === 304) { error.value = ""; return; }
        if (!response.ok) throw new Error(await responseError(response));
        const value = await response.json() as AutomationSnapshot;
        if (!controller.signal.aborted) { snapshot.value = value; revisionTag = response.headers.get("ETag") || ""; error.value = ""; }
      } catch (failure) {
        if (!controller.signal.aborted) error.value = failure instanceof Error ? failure.message : "自动化读取失败，请检查后端并重试";
      } finally {
        if (refreshController === controller) { refreshController = undefined; refreshPromise = undefined; loading.value = false; }
      }
    })();
    return refreshPromise;
  }

  // 宿主挂载时启动唯一轮询，首次请求不阻塞会话首屏。
  function start() {
    if (pollTimer) return;
    void refresh();
    pollTimer = setInterval(() => { void refresh(); }, 5000);
  }

  // 宿主卸载时释放轮询及网络请求，服务端任务仍由后端管理。
  function stop() {
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = undefined;
    refreshController?.abort();
    for (const controller of changeControllers) controller.abort();
  }

  // 同一对象操作期间锁定按钮；成功后等待旧读取结束，再获取操作后的快照。
  async function change(path: string, method: string, id: string, body?: unknown): Promise<boolean> {
    if (pendingIds.value.includes(id)) return false;
    pendingIds.value.push(id);
    operationError.value = "";
    const controller = new AbortController();
    changeControllers.add(controller);
    try {
      const response = await fetch(`${apiBaseUrl}/api/automations${path}`, {
        method, signal: controller.signal,
        ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      if (refreshPromise) await refreshPromise;
      if (!controller.signal.aborted) await refresh();
      return true;
    } catch (failure) {
      if (!controller.signal.aborted) operationError.value = failure instanceof Error ? failure.message : "自动化操作失败，请重试";
      return false;
    } finally {
      changeControllers.delete(controller);
      pendingIds.value = pendingIds.value.filter(value => value !== id);
    }
  }

  // 创建和编辑只提交用户表单的明确字段，保存失败由编辑器保留输入。
  function save(input: AutomationInput, id?: string) { return change(id ? `/jobs/${encodeURIComponent(id)}` : "/jobs", id ? "PUT" : "POST", id || "create", input); }
  // 启用和暂停通过后端持久化，并同步下一次计划时间。
  function setEnabled(id: string, enabled: boolean) { return change(`/jobs/${encodeURIComponent(id)}/enabled`, "POST", id, { enabled }); }
  // 立即运行只启动后台执行，不等待长命令结束。
  function run(id: string) { return change(`/jobs/${encodeURIComponent(id)}/run`, "POST", id); }
  // 停止只取消指定配置当前正在执行的任务。
  function stopJob(id: string) { return change(`/jobs/${encodeURIComponent(id)}/stop`, "POST", id); }
  // 删除配置保留后端历史记录和通知，便于复查实际执行结果。
  function remove(id: string) { return change(`/jobs/${encodeURIComponent(id)}`, "DELETE", id); }
  // 单条与全部已读沿用同一接口，不因查看页面自动标记通知。
  function markRead(id: string) { return change(`/notices/${encodeURIComponent(id)}/read`, "POST", `notice:${id}`); }
  // 分项清空任务配置、执行记录与通知，成功后刷新快照以反映实际剩余数据。
  function clearJobs() { return change("/jobs", "DELETE", "clear:jobs"); }
  function clearRuns() { return change("/runs", "DELETE", "clear:runs"); }
  function clearNotices() { return change("/notices", "DELETE", "clear:notices"); }

  return { snapshot, jobs, runs, notices, unreadCount, activeJobId, directory, storageError, loading, error, operationError, pendingIds, refresh, start, stop, save, setEnabled, run, stopJob, remove, markRead, clearJobs, clearRuns, clearNotices };
});
