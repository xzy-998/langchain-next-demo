import * as assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { createServiceLogTee, resolveServiceLogFile } from "./dev-service-log";

// 验证开发态服务日志转发不改变终端输出，并把同一份文本落入数据目录。
async function main() {
  const directory = await mkdtemp(path.join(tmpdir(), "dev-service-log-"));
  try {
    const logFile = resolveServiceLogFile(directory);
    assert.equal(logFile, path.join(path.resolve(directory), "service.log"));
    const forwarded: string[] = [];
    const stream = { write: (chunk: unknown) => { forwarded.push(String(chunk)); return true; } };
    const stop = createServiceLogTee(logFile, [stream]);
    try {
      stream.write("[Nest] 启动完成\n");
      stream.write(Buffer.from("请求处理失败\n"));
    } finally {
      stop();
    }
    assert.deepEqual(forwarded, ["[Nest] 启动完成\n", "请求处理失败\n"]);
    assert.equal(await readFile(logFile, "utf8"), "[Nest] 启动完成\n请求处理失败\n");
    console.log("dev-service-log.test.ts passed（开发服务日志写入项目内数据目录）");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

void main();
