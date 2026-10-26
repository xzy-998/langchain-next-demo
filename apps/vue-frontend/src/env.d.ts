/// <reference types="vite/client" />

import type { WorkspaceHost } from "./lib/workspace-host";

declare global {
  interface Window {
    workspaceHost?: Partial<WorkspaceHost>;
    versions?: { electronVersion?: string };
    electronApi?: unknown;
  }
}

export {};
