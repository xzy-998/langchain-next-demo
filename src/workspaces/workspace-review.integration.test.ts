import { deepEqual, equal, match } from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { bootstrap } from "../main";
import { ChatService } from "../chat/chat.service";
import type { GitWorkspaceManager } from "./git-workspaces";

// 真实 HTTP 验证文件审阅与索引操作，所有修改仅限本测试创建的仓库。
async function main() {
  const root = await mkdtemp(path.join(tmpdir(), "workspace-review-"));
  const repository = path.join(root, "含空格的仓库");
  const previousDirectory = process.env.CHAT_DATA_DIRECTORY;
  process.env.CHAT_DATA_DIRECTORY = path.join(root, "cache");
  let app: Awaited<ReturnType<typeof bootstrap>> | undefined;
  // 按参数数组调用真实 Git，测试数据不能被 shell 或通配符解释。
  const git = (args: string[], cwd = repository) => execFileSync("git", ["-c", "core.quotePath=false", ...args], { cwd, encoding: "utf8", windowsHide: true }).trim();
  try {
    await mkdir(repository);
    git(["init", "-b", "main"]);
    git(["config", "user.name", "审阅测试"]); git(["config", "user.email", "review@example.test"]);
    git(["config", "core.autocrlf", "false"]);
    for (const name of ["部分暂存.txt", "删除.txt", "旧 名称.txt", "a[1].txt", "a1.txt", "替换为目录.txt"]) await writeFile(path.join(repository, name), "初始内容\n");
    git(["add", "."]); git(["commit", "-m", "初始化"]); git(["branch", "feature/review"]);
    await writeFile(path.join(repository, "部分暂存.txt"), "保留主目录的修改\n");
    const originalStatus = git(["status", "--porcelain"]);
    const originalIndex = await readFile(path.join(repository, ".git/index"));
    app = await bootstrap({ port: 0, host: "127.0.0.1" });
    const url = await app.getUrl();
    // 请求始终经过实际 DTO 校验、控制器和服务，明确断言 HTTP 状态。
    const post = async (route: string, body: unknown, expectedStatus = 200) => {
      const response = await fetch(`${url}/api/workspaces/${route}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json() as any;
      equal(response.status, expectedStatus, JSON.stringify(data));
      return data;
    };
    const workspace = await post("prepare", { repositoryPath: repository, branch: "feature/review" });
    equal((await post("files", workspace)).files.length, 0, "干净工作区返回空文件列表");
    const cwd = workspace.cwd as string;
    await writeFile(path.join(cwd, "部分暂存.txt"), "已暂存内容\n");
    git(["add", "部分暂存.txt"], cwd);
    await writeFile(path.join(cwd, "部分暂存.txt"), "未暂存内容\n");
    await rm(path.join(cwd, "删除.txt"));
    git(["mv", "旧 名称.txt", "新 名称.txt"], cwd);
    await writeFile(path.join(cwd, "a[1].txt"), "字面路径\n");
    await writeFile(path.join(cwd, "a1.txt"), "不能顺带暂存\n");
    await mkdir(path.join(cwd, "新目录"));
    await writeFile(path.join(cwd, "新目录/新 文件.txt"), "<script>仅作文本</script>\n\n末行  \n");
    await writeFile(path.join(cwd, "binary.bin"), Buffer.from([0, 1, 2, 3]));
    await writeFile(path.join(cwd, "large.txt"), "x".repeat(300_000));
    await writeFile(path.join(cwd, " 前导空格.txt"), "精确预览\n");
    await rm(path.join(cwd, "替换为目录.txt"));
    await mkdir(path.join(cwd, "替换为目录.txt"));
    await writeFile(path.join(cwd, "替换为目录.txt/new.txt"), "不能递归暂存\n");
    const { files } = await post("files", workspace);
    equal(files.length, 11);
    deepEqual(files.find((file: any) => file.path === "部分暂存.txt"), { path: "部分暂存.txt", indexStatus: "M", worktreeStatus: "M" });
    equal(files.find((file: any) => file.path === "新 名称.txt").originalPath, "旧 名称.txt");
    equal(files.find((file: any) => file.path === "新目录/新 文件.txt").indexStatus, "?");
    const staged = await post("file-diff", { ...workspace, path: "部分暂存.txt", area: "staged" });
    match(staged.content, /\+已暂存内容/);
    const unstaged = await post("file-diff", { ...workspace, path: "部分暂存.txt", area: "unstaged" });
    match(unstaged.content, /\+未暂存内容/); match(unstaged.content, /-已暂存内容/);
    const renamed = await post("file-diff", { ...workspace, path: "新 名称.txt", area: "staged" });
    match(renamed.content, /rename from 旧 名称.txt/); match(renamed.content, /rename to 新 名称.txt/);
    const deleted = await post("file-diff", { ...workspace, path: "删除.txt", area: "unstaged" });
    match(deleted.content, /deleted file mode/);
    const preview = await post("file-diff", { ...workspace, path: "新目录/新 文件.txt", area: "untracked" });
    equal(preview.content, "<script>仅作文本</script>\n\n末行  \n");
    equal(preview.binary, false); equal(preview.truncated, false);
    equal((await post("file-diff", { ...workspace, path: " 前导空格.txt", area: "untracked" })).content, "精确预览\n", "读取时不能 trim Git 的原始文件名");
    const binary = await post("file-diff", { ...workspace, path: "binary.bin", area: "untracked" });
    equal(binary.binary, true); equal(binary.content, "");
    const large = await post("file-diff", { ...workspace, path: "large.txt", area: "untracked" });
    equal(large.truncated, true); equal(large.content.length <= 256 * 1024, true);
    await post("file-diff", { ...workspace, path: "../部分暂存.txt", area: "unstaged" }, 400);
    await post("file-diff", { ...workspace, path: ".git", area: "untracked" }, 400);
    await post("file-diff", { ...workspace, path: "部分暂存.txt", area: "invalid" }, 400);
    await post("index", { ...workspace, path: "部分暂存.txt", action: "discard" }, 400);
    const service = app.get(ChatService) as unknown as { workspaces: GitWorkspaceManager };
    const release = service.workspaces.acquire(cwd);
    try { await post("index", { ...workspace, path: "a[1].txt", action: "stage" }, 400); }
    finally { release(); }
    const indexed = await post("index", { ...workspace, path: "a[1].txt", action: "stage" });
    equal(indexed.exitCode, 0);
    equal(git(["show", ":a[1].txt"], cwd), "字面路径");
    equal(git(["show", ":a1.txt"], cwd), "初始内容", "不能把方括号路径解释为通配符");
    const unstage = await post("index", { ...workspace, path: "a[1].txt", action: "unstage" });
    equal(unstage.exitCode, 0);
    equal(git(["show", ":a[1].txt"], cwd), "初始内容");
    equal(await readFile(path.join(cwd, "a[1].txt"), "utf8"), "字面路径\n", "取消暂存不覆盖磁盘内容");
    equal((await post("index", { ...workspace, path: "新目录/新 文件.txt", action: "stage" })).exitCode, 0);
    equal((await post("index", { ...workspace, path: "新目录/新 文件.txt", action: "unstage" })).exitCode, 0);
    equal(await readFile(path.join(cwd, "新目录/新 文件.txt"), "utf8"), preview.content);
    await mkdir(path.join(cwd, "旧 名称.txt"));
    await writeFile(path.join(cwd, "旧 名称.txt/child.txt"), "原路径新目录中已暂存的文件\n");
    git(["add", "旧 名称.txt/child.txt"], cwd);
    await post("file-diff", { ...workspace, path: "新 名称.txt", area: "staged" }, 400);
    await post("index", { ...workspace, path: "新 名称.txt", action: "unstage" }, 400);
    equal(git(["show", ":旧 名称.txt/child.txt"], cwd), "原路径新目录中已暂存的文件", "拒绝会递归取消其他文件暂存的重命名操作");
    git(["restore", "--staged", "--", "旧 名称.txt/child.txt"], cwd);
    equal((await post("index", { ...workspace, path: "新 名称.txt", action: "unstage" })).exitCode, 0);
    equal(git(["diff", "--cached", "--name-only"], cwd), "部分暂存.txt", "重命名取消暂存必须同时处理原路径");
    await post("file-diff", { ...workspace, path: "新 名称.txt", area: "staged" }, 400);
    equal((await post("index", { ...workspace, path: "替换为目录.txt", action: "stage" })).exitCode, 0);
    equal(git(["ls-files", "--", "替换为目录.txt/new.txt"], cwd), "", "暂存删除条目时不能递归添加同名新目录");
    await writeFile(path.join(cwd, "a1.txt"), "汉".repeat(100_000));
    const limited = await post("file-diff", { ...workspace, path: "a1.txt", area: "unstaged" });
    equal(limited.truncated, true);
    equal(Buffer.byteLength(limited.content, "utf8") <= 256 * 1024, true, "多字节差异也必须遵守字节上限");
    equal(git(["branch", "--show-current"]), "main");
    equal(git(["status", "--porcelain"]), originalStatus);
    deepEqual(await readFile(path.join(repository, ".git/index")), originalIndex);
    console.log("ok 文件级审阅：部分暂存、中文路径、重命名、删除、新文件、二进制、大小限制、字面路径、DTO 与占用锁；主目录不变");
  } finally {
    await app?.close();
    if (previousDirectory === undefined) delete process.env.CHAT_DATA_DIRECTORY; else process.env.CHAT_DATA_DIRECTORY = previousDirectory;
    await rm(root, { recursive: true, force: true });
  }
}

void main().catch(error => { console.error(error); process.exitCode = 1; });
