export type playbookChannel = "current" | "win7";
export type windowsArchType = "x64" | "ia32";

export function isPlaybookSection(section: string) {
  return section === "playbook" || section === "playbook-win7";
}

export function resolveActivePlaybookChannel(input: {
  win7Running?: boolean;
  currentRunning?: boolean;
  lastTaskKind?: string;
  activeSection?: string;
}): playbookChannel {
  if (input.win7Running) return "win7";
  if (input.currentRunning) return "current";
  if (input.lastTaskKind === "playbook-win7" || input.activeSection === "playbook-win7") return "win7";
  return "current";
}

export function mergeWindowsRuntimeConfig<T extends { windowsRuntime?: "current" | "win7"; windowsArch?: windowsArchType }>(
  config: T,
  overrides?: { windowsRuntime?: "current" | "win7"; windowsArch?: windowsArchType },
): T {
  if (!overrides?.windowsRuntime) return { ...config };
  return {
    ...config,
    windowsRuntime: overrides.windowsRuntime,
    windowsArch: overrides.windowsArch || "x64",
  };
}
