import assert from "node:assert/strict";
import path from "node:path";
import os from "node:os";
import { inferArtifactRole, inferLocationLabel, normalizeWorkbenchArtifact } from "./artifact-role.ts";

const fixtureRoot = path.join(os.tmpdir(), "artifact-role-test");
const installerPath = path.join(fixtureRoot, ".nsis-output", "llamp-web", "win", "20260908-133844", "llamp-web_Setup.exe").replaceAll("/", "\\");
const feedPath = path.join(fixtureRoot, ".nsis-output", "llamp-web", "win", "llamp-web_Setup.exe").replaceAll("/", "\\");

assert.equal(inferArtifactRole(installerPath), "installer");
assert.equal(inferArtifactRole(feedPath), "update-feed");
assert.equal(inferArtifactRole(feedPath, "installer"), "update-feed");
assert.equal(inferLocationLabel(installerPath), "win\\20260908-133844");
assert.equal(inferLocationLabel(feedPath), "win");

const normalized = normalizeWorkbenchArtifact({
  path: feedPath,
  name: "llamp-web_Setup.exe",
  platform: "win",
  version: "0.1.0",
  size: 1,
  sha256: "abc",
  role: "installer",
  roleLabel: "安装包",
  description: "这次打包生成的安装包",
  locationLabel: "win",
});
assert.equal(normalized.role, "update-feed");
assert.equal(normalized.roleLabel, "更新镜像");
assert.match(String(normalized.description), /不是第二次打包/);
assert.equal(normalized.locationLabel, "win");

// 验证安装包和更新镜像的系统标识，避免把普通 Windows 或无关目录误标为 Win7。
const systemCases = [
  { path: installerPath, platform: "win", label: "Windows" },
  { path: feedPath, platform: "win", label: "Windows" },
  { path: path.join(fixtureRoot, "demo/win7/20261008-101110/demo.exe"), platform: "win", label: "Win7" },
  { path: path.join(fixtureRoot, "demo/win7/demo.exe"), platform: "win", label: "Win7" },
  { path: path.join(fixtureRoot, "demo/win7-ia32/20261008-101110/demo.exe").replaceAll("/", "\\"), platform: "win", label: "Win7" },
  { path: path.join(fixtureRoot, "demo/WIN7-IA32/demo.exe"), platform: "win", label: "Win7" },
  { path: path.join(fixtureRoot, "win7/demo/win/20261008-101110/demo.exe"), platform: "win", label: "Windows" },
  { path: path.join(fixtureRoot, "demo/mac/demo.dmg"), platform: "mac", label: "macOS" },
  { path: path.join(fixtureRoot, "demo/linux/demo.deb"), platform: "linux", label: "Linux" },
  { path: path.join(fixtureRoot, "demo/win7/demo.zip"), platform: "mac", label: "macOS" },
  { path: path.join(fixtureRoot, "demo/unknown/demo.bin"), platform: "", label: "" },
];
for (const item of systemCases) {
  const artifact = normalizeWorkbenchArtifact({ ...normalized, path: item.path, platform: item.platform });
  assert.equal(artifact.systemLabel, item.label, item.path);
}

console.log("artifact-role.test.ts passed");
