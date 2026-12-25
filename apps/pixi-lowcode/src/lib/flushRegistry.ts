/**
 * 关闭前落盘任务登记：编辑视图挂载时登记 flushSave，
 * 桌面端主进程触发关闭/刷新握手时由根组件统一顺序执行并等待完成。
 */

type FlushTask = () => Promise<void> | void;

const tasks = new Set<FlushTask>();

/** 登记一个落盘任务，返回注销函数 */
export function registerFlushTask(task: FlushTask): () => void {
  tasks.add(task);
  return () => {
    tasks.delete(task);
  };
}

/** 依次执行全部已登记的落盘任务 */
export async function runFlushTasks(): Promise<void> {
  for (const task of [...tasks]) {
    await task();
  }
}
