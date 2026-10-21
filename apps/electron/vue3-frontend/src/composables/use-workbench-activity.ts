import { showWorkbenchError } from "../utils/error-feedback";
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";

export type workbenchActivityKind = "" | "command" | "build";

export interface queuedJob {
  id: string;
  label: string;
  run: () => Promise<unknown>;
}

const currentActivity = ref<workbenchActivityKind>("");
const queue = ref<queuedJob[]>([]);
let draining = false;
const holdCount = ref(0);

const labels: Record<Exclude<workbenchActivityKind, "">, string> = {
  command: "命令任务",
  build: "构建任务",
};

// 管理构建与命令互斥，流水线步骤之间也保留队列占用。
export function useWorkbenchActivity() {
  // 判断单个任务或整条流水线是否正在占用工作台。
  const busy = computed(() => Boolean(currentActivity.value) || holdCount.value > 0);

  // 开始单个任务，拒绝重复占用同一执行槽。
  function begin(kind: Exclude<workbenchActivityKind, "">) {
    if (currentActivity.value) {
      throw new Error(`已有${labels[currentActivity.value]}正在运行`);
    }
    currentActivity.value = kind;
  }

  // 流水线或准备阶段保留执行位置，暂停外部队列。
  function holdQueue() {
    holdCount.value += 1;
  }

  // 释放流程占用，并继续执行等待中的任务。
  function releaseQueue() {
    holdCount.value = Math.max(0, holdCount.value - 1);
    void drainQueue();
  }

  // 当前任务和流水线释放后，按加入顺序执行等待任务。
  async function drainQueue() {
    if (holdCount.value || draining || currentActivity.value || queue.value.length === 0) return;
    draining = true;
    const job = queue.value[0];
    queue.value = queue.value.slice(1);
    try {
      await job.run();
    } catch (error) {
      showWorkbenchError(error);
    } finally {
      draining = false;
      if (!currentActivity.value) void drainQueue();
    }
  }

  // 结束对应任务并尝试继续队列。
  function end(kind: Exclude<workbenchActivityKind, "">) {
    if (currentActivity.value === kind) currentActivity.value = "";
    void drainQueue();
  }

  // 保存待执行操作，并在工作台空闲时启动。
  function enqueue(label: string, run: () => Promise<unknown>) {
    queue.value = [...queue.value, { id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, label, run }];
    ElMessage.info(`已加入队列：${label}`);
    void drainQueue();
  }

  // 只有当前流水线内部步骤可复用其占用，其他请求进入等待队列。
  function schedule(label: string, run: () => Promise<unknown>, inPlaybook = false) {
    if (!currentActivity.value && (!holdCount.value || inPlaybook)) return true;
    enqueue(label, run);
    return false;
  }

  return { begin, busy, currentActivity, end, enqueue, holdQueue, queue, releaseQueue, schedule };
}
