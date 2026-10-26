import assert from "node:assert/strict";
import { createCancelledError, isCancelledBuildStatus, isCancelledError } from "./playbook-run.ts";

assert.equal(isCancelledBuildStatus("cancelled"), true);
assert.equal(isCancelledBuildStatus("failed"), false);
assert.equal(isCancelledBuildStatus(""), false);

const cancelled = createCancelledError();
assert.equal(cancelled.code, "build-cancelled");
assert.equal(isCancelledError(cancelled), true);
assert.equal(isCancelledError(new Error("安装包构建未完成")), false);
assert.equal(isCancelledError({ message: "构建已取消" }), true);
assert.equal(isCancelledError(null), false);

console.log("playbook-run.test.ts passed");
