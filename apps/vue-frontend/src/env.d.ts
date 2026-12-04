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
      chooseDirectory?: () => Promise<string>;
      setDirectory?: (target: string) => Promise<string>;
    };
  }
}

export {};
