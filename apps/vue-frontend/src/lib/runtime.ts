export function isElectronRuntime() {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  if (navigator.userAgent.toLowerCase().includes("electron")) return true;
  const host = window as Window & {
    versions?: { electronVersion?: string };
    electronApi?: unknown;
  };
  return Boolean(host.versions?.electronVersion || host.electronApi);
}

export const isElectron = isElectronRuntime();

export function applyRuntimeDataset() {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.runtime = isElectron ? "electron" : "web";
}
