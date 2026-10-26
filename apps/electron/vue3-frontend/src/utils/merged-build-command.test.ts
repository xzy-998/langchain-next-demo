import assert from "node:assert/strict";
import { resolveMergedBuildCommand } from "./merged-build-command.ts";

assert.equal(resolveMergedBuildCommand("npm run build:prod", "pnpm run build:h5", "pnpm run build"), "npm run build:prod");
assert.equal(resolveMergedBuildCommand("pnpm run build:h5", "pnpm run build:h5", "pnpm run build"), "pnpm run build");
assert.equal(resolveMergedBuildCommand("", "pnpm run build:h5", "pnpm run build"), "");
assert.equal(resolveMergedBuildCommand("", "", "npm run build"), "npm run build");

console.log("merged-build-command.test.ts passed");
