import assert from "node:assert/strict";
import {
  assertInstallerVersion,
  displayInstallerVersion,
  listLocalArtifactVersions,
  parsePublishVersion,
} from "./version-plan.ts";

assert.equal(parsePublishVersion("1.0.12"), "1.0.12");
assert.equal(parsePublishVersion("1.0.12.0"), "1.0.12");
assert.equal(displayInstallerVersion("v1.0.12.0"), "1.0.12");
assert.equal(displayInstallerVersion("1.0.12.1"), "1.0.12.1");
assert.equal(assertInstallerVersion("1.0.12"), "1.0.12");
assert.equal(assertInstallerVersion("v1.0.12"), "1.0.12");
assert.throws(() => assertInstallerVersion(""), /三段/);
assert.throws(() => assertInstallerVersion("1.0.12.0"), /请改成 1.0.12/);
assert.throws(() => assertInstallerVersion("1.0.12.1"), /请改成 1.0.12/);
assert.throws(() => assertInstallerVersion("1.0"), /三段/);

assert.deepEqual(listLocalArtifactVersions([
  { version: "1.0.12", platform: "win", latest: true, createdAt: "2026-09-04T10:00:00.000Z" },
  { version: "1.0.12", platform: "win", latest: false, createdAt: "2026-09-04T10:00:00.000Z", role: "update-feed" },
  { version: "1.0.12.0", platform: "win7", latest: true, createdAt: "2026-09-04T09:00:00.000Z" },
  { version: "1.0.11", platform: "win", latest: false, createdAt: "2026-09-03T10:00:00.000Z" },
]), [
  { version: "1.0.12", platforms: ["Windows 10+", "Win7 64位"], latest: true },
  { version: "1.0.11", platforms: ["Windows 10+"], latest: false },
]);

console.log("version-plan.test.ts passed");
