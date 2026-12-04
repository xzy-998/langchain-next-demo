import { abortError } from "../abort";
import type { Plugin } from "../kernel";

export type ApprovalGate = {
  wait: (id: string, signal?: AbortSignal) => Promise<boolean>;
  resolve: (id: string, allow: boolean) => boolean;
  // 当前等待用户确认的数量，切换工作区前用于拒绝带未决审批的切换。
  pendingCount: () => number;
};

type Pending = {
  finish: (value: boolean, error?: Error) => void;
  timer: ReturnType<typeof setTimeout>;
};

export function createApprovalGate(timeoutMs = 5 * 60 * 1000): ApprovalGate {
  const pending = new Map<string, Pending>();

  return {
    pendingCount: () => pending.size,
    wait(id, signal) {
      return new Promise<boolean>((resolve, reject) => {
        const finish = (value: boolean, error?: Error) => {
          const item = pending.get(id);
          if (!item) return;
          clearTimeout(item.timer);
          pending.delete(id);
          signal?.removeEventListener("abort", onAbort);
          if (error) reject(error);
          else resolve(value);
        };
        const onAbort = () => finish(false, abortError());
        if (pending.has(id)) pending.get(id)!.finish(false);
        const timer = setTimeout(() => finish(false), timeoutMs);
        pending.set(id, { finish, timer });
        if (signal?.aborted) {
          onAbort();
          return;
        }
        signal?.addEventListener("abort", onAbort, { once: true });
      });
    },
    resolve(id, allow) {
      const item = pending.get(id);
      if (!item) return false;
      item.finish(allow);
      return true;
    },
  };
}

export function createApprovalPlugin(timeoutMs = 5 * 60 * 1000): Plugin {
  return {
    name: "approvals",
    description: "请求确认权限时等待用户批准工作区写入和命令",
    kind: "core",
    apply(ctx) {
      ctx.provide("approvals", createApprovalGate(timeoutMs));
    },
  };
}

export const approvalPlugin = createApprovalPlugin();
