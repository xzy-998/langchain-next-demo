import { abortError } from "../abort";
import type { Plugin } from "../kernel";

export type ApprovalGate = {
  wait: (id: string, signal?: AbortSignal, fingerprint?: string) => Promise<boolean>;
  resolve: (id: string, allow: boolean, always?: boolean) => boolean;
  // 当前等待用户确认的数量，切换工作区前用于拒绝带未决审批的切换。
  pendingCount: () => number;
  // 「本项目总是允许」白名单：命中的操作指纹直接放行，不再逐次询问。
  isAlwaysAllowed: (fingerprint: string) => boolean;
  // 读取等待项登记的操作指纹（批准选「总是允许」时用于持久化）。
  fingerprintOf: (id: string) => string | undefined;
  // 启动时从持久化文件恢复白名单。
  addAlwaysAllowed: (fingerprints: string[]) => void;
  // 切换工作区时清空白名单（随后由 service 注入新目录的分组）。
  resetAlwaysAllowed: () => void;
};

type Pending = {
  finish: (value: boolean, error?: Error) => void;
  timer: ReturnType<typeof setTimeout>;
};

export function createApprovalGate(timeoutMs = 5 * 60 * 1000): ApprovalGate {
  const pending = new Map<string, Pending>();
  // id -> 操作指纹；批准时选「总是允许」则把指纹加入白名单。
  const fingerprints = new Map<string, string>();
  const alwaysAllowed = new Set<string>();

  return {
    pendingCount: () => pending.size,
    wait(id, signal, fingerprint) {
      if (fingerprint) fingerprints.set(id, fingerprint);
      return new Promise<boolean>((resolve, reject) => {
        const finish = (value: boolean, error?: Error) => {
          const item = pending.get(id);
          if (!item) return;
          clearTimeout(item.timer);
          pending.delete(id);
          fingerprints.delete(id);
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
    resolve(id, allow, always) {
      const item = pending.get(id);
      if (!item) return false;
      // 拒绝也清除登记的指纹，避免残留。
      const fingerprint = always ? fingerprints.get(id) : undefined;
      if (always && allow && fingerprint) alwaysAllowed.add(fingerprint);
      item.finish(allow);
      return true;
    },
    isAlwaysAllowed: (fingerprint) => alwaysAllowed.has(fingerprint),
    fingerprintOf: (id) => fingerprints.get(id),
    addAlwaysAllowed(list) {
      for (const item of list) if (item) alwaysAllowed.add(item);
    },
    resetAlwaysAllowed: () => alwaysAllowed.clear(),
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
