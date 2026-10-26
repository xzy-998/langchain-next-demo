import assert from "node:assert/strict";
import path from "node:path";
import os from "node:os";
import {
  excludeHiddenWorkspaceProjects,
  getProjectDisplayName,
  normalizeWorkspaceScanResult,
  sameProjectRoot,
  selectPreferredProjectId,
} from "./project-selection.ts";

const fixtureRoot = path.join(os.tmpdir(), "workspace-selection");
const vueUserList = { id: "vue", name: "vue-userList", displayName: "vue-userList", root: path.join(fixtureRoot, "vue-userList"), packager: "nsis", projectKind: "desktop" };
const antv = { id: "antv", name: "qz_demo", displayName: "antv_x6_demo", root: path.join(fixtureRoot, "antv_x6_demo"), packager: "", projectKind: "web" };

assert.equal(getProjectDisplayName(antv), "antv_x6_demo");
assert.equal(sameProjectRoot(antv.root, antv.root.replaceAll("\\", "/").toUpperCase() + "/"), true);
assert.equal(sameProjectRoot(vueUserList.root, antv.root), false);

assert.equal(selectPreferredProjectId([vueUserList, antv], "antv"), "antv");
assert.equal(selectPreferredProjectId([vueUserList, antv], "", antv.root), "antv");
assert.equal(selectPreferredProjectId([vueUserList, antv], "missing", antv.root), "antv");
assert.equal(selectPreferredProjectId([vueUserList, antv], "vue", antv.root), "antv");
assert.equal(selectPreferredProjectId([vueUserList, antv]), "vue");
assert.equal(selectPreferredProjectId([antv]), antv.id);

assert.deepEqual(
  normalizeWorkspaceScanResult([vueUserList, antv]),
  { projects: [vueUserList, antv], selectedRoot: "" },
);
assert.deepEqual(
  normalizeWorkspaceScanResult({ projects: [antv], selectedRoot: antv.root }),
  { projects: [antv], selectedRoot: antv.root },
);
assert.deepEqual(
  excludeHiddenWorkspaceProjects([vueUserList, antv], [vueUserList.root], vueUserList.root),
  { projects: [antv], selectedRoot: antv.root },
);
assert.deepEqual(
  excludeHiddenWorkspaceProjects([vueUserList, antv], [vueUserList.root.replaceAll("\\", "/").toLowerCase() + "/"], antv.root),
  { projects: [antv], selectedRoot: antv.root },
);

console.log("project-selection.test.ts passed");
