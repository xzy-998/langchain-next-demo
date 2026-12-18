/// <reference types="vite/client" />

import type { WorkspaceHost } from "./lib/workspace-host";
import type { ChatCacheChanges, ChatCacheSnapshot } from "./lib/chat-cache";

declare global {
  interface Window {
    workspaceHost?: Partial<WorkspaceHost>;
    versions?: { electronVersion?: string; minimize?: () => void; windowStatus?: () => void; closeWin?: () => void };
    electronApi?: unknown;
    chatCache?: {
      read: () => Promise<{ snapshot: ChatCacheSnapshot | null; directory: string }>;
      write: (changes: ChatCacheChanges) => Promise<void>;
      ready: () => Promise<void>;
      onFlush: (callback: () => Promise<void>) => () => void;
      // 其他聊天窗口写入后的变更通知（含删除与会话索引），用于跨窗口刷新。
      onCacheChanged?: (callback: (payload: { threadIds?: string[]; deletedThreadIds?: string[] }) => void) => () => void;
      chooseDirectory?: () => Promise<string>;
      setDirectory?: (target: string) => Promise<string>;
    };
  }
}

export {};
