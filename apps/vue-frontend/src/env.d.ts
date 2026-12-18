/// <reference types="vite/client" />

import type { ChatCacheChanges, ChatCacheSnapshot } from "./lib/chat-cache";

declare global {
  interface Window {
    versions?: { electronVersion?: string; minimize?: () => void; windowStatus?: () => void; closeWin?: () => void };
    // 聊天桌面壳 preload 注入的能力桥（网页端不存在）；方法均可选，调用方逐个判空。
    chatDesktop?: {
      newWindow?: () => Promise<string>;
      pickDirectory?: (title: string) => Promise<string>;
      openBrowser?: (url?: string) => Promise<unknown>;
      revealFile?: (filePath: string) => Promise<string>;
    };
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
