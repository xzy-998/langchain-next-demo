import assert from "node:assert/strict";
import {
  isPlaybookSection,
  mergeWindowsRuntimeConfig,
  resolveActivePlaybookChannel,
} from "./playbook-channel.ts";

assert.equal(isPlaybookSection("playbook"), true);
assert.equal(isPlaybookSection("playbook-win7"), true);
assert.equal(isPlaybookSection("build"), false);

assert.equal(resolveActivePlaybookChannel({ win7Running: true, currentRunning: true }), "win7");
assert.equal(resolveActivePlaybookChannel({ currentRunning: true, activeSection: "playbook-win7" }), "current");
assert.equal(resolveActivePlaybookChannel({ lastTaskKind: "playbook-win7", activeSection: "artifacts" }), "win7");
assert.equal(resolveActivePlaybookChannel({ activeSection: "playbook-win7" }), "win7");
assert.equal(resolveActivePlaybookChannel({ lastTaskKind: "playbook", activeSection: "playbook" }), "current");

assert.deepEqual(
  mergeWindowsRuntimeConfig({ productName: "Demo", windowsRuntime: "current", windowsArch: "x64" }, { windowsRuntime: "win7", windowsArch: "ia32" }),
  { productName: "Demo", windowsRuntime: "win7", windowsArch: "ia32" },
);
assert.deepEqual(
  mergeWindowsRuntimeConfig({ windowsRuntime: "current" as const }, { windowsRuntime: "win7" }),
  { windowsRuntime: "win7", windowsArch: "x64" },
);
assert.deepEqual(
  mergeWindowsRuntimeConfig({ windowsRuntime: "win7" as const, windowsArch: "ia32" as const }),
  { windowsRuntime: "win7", windowsArch: "ia32" },
);

console.log("playbook-channel.test.ts passed");
