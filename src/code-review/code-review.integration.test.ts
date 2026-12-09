import { deepEqual, equal, match } from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { mkdtemp, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { request as httpRequest } from "node:http";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { CodeReviewModule } from "./code-review.module";
import { UnifyExceptionFilter } from "../unify-exception.filter";

// 真实 HTTP 和临时 Git 仓库验证独立审阅入口，用户目录不参与测试写入。
async function main() {
  const root = await mkdtemp(path.join(tmpdir(), "code-review-"));
  const repository = path.join(root, "中文 含空格仓库");
  let app: Awaited<ReturnType<typeof NestFactory.create>> | undefined;
  // 测试 Git 使用参数数组，所有写操作严格限定到本轮临时仓库。
  const git = (args: string[]) => execFileSync("git", ["--literal-pathspecs", "-c", "core.quotePath=false", ...args], { cwd: repository, encoding: "utf8", windowsHide: true }).trim();
  try {
    await mkdir(repository);
    git(["init", "-b", "main"]); git(["config", "user.name", "代码对比验收"]); git(["config", "user.email", "code-review@example.test"]); git(["config", "core.autocrlf", "false"]);
    for (const name of ["partial.txt", "a[1].txt", "a1.txt", "old.txt"]) await writeFile(path.join(repository, name), "初始内容\n");
    git(["add", "."]); git(["commit", "-m", "共同起点"]); git(["branch", "feature/review"]);
    await writeFile(path.join(repository, "base-only.txt"), "基线独有\n"); git(["add", "."]); git(["commit", "-m", "基线前进"]);
    git(["switch", "feature/review"]);
    git(["mv", "old.txt", "renamed.txt"]); await mkdir(path.join(repository, "old.txt"));
    await writeFile(path.join(repository, "old.txt/child.txt"), "原路径目录中的独立文件\n");
    await writeFile(path.join(repository, "a[1].txt"), "精确文件提交\n"); await writeFile(path.join(repository, "a1.txt"), "相近文件不能混入\n");
    git(["add", "."]); git(["commit", "-m", "功能提交"]);
    await writeFile(path.join(repository, "partial.txt"), "已暂存内容\n"); git(["add", "partial.txt"]);
    await writeFile(path.join(repository, "partial.txt"), "未暂存内容\n");
    await mkdir(path.join(repository, "子目录"));
    await writeFile(path.join(repository, "子目录/new.txt"), "<script>仅作文本</script>\n\n尾部空格  \n");
    await writeFile(path.join(repository, "binary.bin"), Buffer.from([0, 1, 2]));
    await writeFile(path.join(repository, "large.txt"), "汉".repeat(100_000));
    // 内容未变但磁盘元信息变化时，默认 git status 会刷新索引；只读入口必须避免这类写入。
    await writeFile(path.join(repository, "a1.txt"), "相近文件不能混入\n");
    const head = git(["rev-parse", "HEAD"]); const branches = git(["branch", "--format=%(refname)"]); const worktrees = git(["worktree", "list", "--porcelain"]);
    const indexPath = path.join(repository, ".git/index"); const index = await readFile(indexPath); const indexStat = await stat(indexPath);
    app = await NestFactory.create(CodeReviewModule, { logger: false });
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }));
    app.useGlobalFilters(new UnifyExceptionFilter());
    await app.listen(0, "127.0.0.1");
    const url = await app.getUrl();
    // 原生 HTTP 明确发送 Host，避免 fetch 对特殊请求头的处理掩盖 DNS 重绑定边界。
    const post = (route: string, body: unknown, expected = 200, origin?: string, host?: string) => new Promise<any>((resolve, reject) => {
      const request = httpRequest(`${url}/api/code-review/${route}`, { method: "POST", headers: { "Content-Type": "application/json", Connection: "close", ...(origin ? { Origin: origin } : {}), ...(host ? { Host: host } : {}) } }, response => {
        let content = "";
        response.setEncoding("utf8");
        // 收集真实响应文本，结束后同时断言状态并解析统一响应结构。
        response.on("data", chunk => { content += chunk; });
        response.on("error", reject);
        response.on("end", () => {
          try { const data = JSON.parse(content); equal(response.statusCode, expected, content); resolve(data); }
          catch (failure) { reject(failure); }
        });
      });
      request.on("error", reject); request.end(JSON.stringify(body));
    });
    // 即使外部 Origin 与 Host 相同或未提供 Origin，也不能借 DNS 重绑定读取本机仓库。
    await post("inspect", { cwd: repository }, 403, "http://outside.example", "outside.example");
    await post("inspect", { cwd: repository }, 403, undefined, "outside.example");
    await post("inspect", { cwd: repository }, 403, "ftp://localhost:33000");
    await post("inspect", { cwd: repository }, 403, "https://outside.example");
    await post("inspect", { cwd: repository }, 403, "null");
    const inspected = await post("inspect", { cwd: path.join(repository, "子目录") }, 200, "http://localhost:33000");
    equal(realpathSync.native(inspected.cwd), realpathSync.native(repository)); equal(inspected.branch, "feature/review"); deepEqual(inspected.branches, ["feature/review", "main"]);
    deepEqual(inspected.files.find((file: any) => file.path === "partial.txt"), { path: "partial.txt", indexStatus: "M", worktreeStatus: "M" });
    const target = { cwd: inspected.cwd };
    match((await post("file-diff", { ...target, path: "partial.txt", area: "staged" })).content, /\+已暂存内容/);
    const unstaged = await post("file-diff", { ...target, path: "partial.txt", area: "unstaged" }); match(unstaged.content, /-已暂存内容/); match(unstaged.content, /\+未暂存内容/);
    equal((await post("file-diff", { ...target, path: "子目录/new.txt", area: "untracked" })).content, "<script>仅作文本</script>\n\n尾部空格  \n");
    equal((await post("file-diff", { ...target, path: "binary.bin", area: "untracked" })).binary, true);
    const large = await post("file-diff", { ...target, path: "large.txt", area: "untracked" }); equal(large.truncated, true); equal(Buffer.byteLength(large.content) <= 256 * 1024, true);
    const comparison = await post("compare", { ...target, baseBranch: "main" }); equal(comparison.ahead, 1); equal(comparison.behind, 1);
    equal(comparison.files.some((file: any) => ["partial.txt", "base-only.txt", "子目录/new.txt"].includes(file.path)), false);
    const snapshot = { ...target, baseBranch: "main", baseRevision: comparison.baseRevision, headRevision: comparison.headRevision };
    const literal = await post("compare-file", { ...snapshot, path: "a[1].txt" }); match(literal.content, /精确文件提交/); equal(literal.content.includes("相近文件不能混入"), false);
    const renamed = await post("compare-file", { ...snapshot, path: "renamed.txt" }); match(renamed.content, /rename from old.txt/); equal(renamed.content.includes("child.txt"), false);
    await post("inspect", { cwd: "" }, 400); await post("inspect", { cwd: path.join(root, "missing") }, 400); await post("inspect", { cwd: root }, 400);
    await post("file-diff", { ...target, path: "../partial.txt", area: "unstaged" }, 400); await post("file-diff", { ...target, path: "partial.txt", area: "invalid" }, 400);
    await post("compare", { ...target, baseBranch: "--help" }, 400); await post("compare-file", { ...snapshot, path: "a[1].txt", headRevision: "--help" }, 400);
    await post("compare-file", { ...snapshot, path: "a[1].txt", headRevision: "0".repeat(40) }, 400);
    deepEqual(await readFile(indexPath), index, "只读审阅不能刷新或修改索引字节"); equal((await stat(indexPath)).mtimeMs, indexStat.mtimeMs, "只读审阅不能写入索引");
    equal(git(["rev-parse", "HEAD"]), head); equal(git(["branch", "--show-current"]), "feature/review"); equal(git(["branch", "--format=%(refname)"]), branches); equal(git(["worktree", "list", "--porcelain"]), worktrees);
    equal(await readFile(path.join(repository, "partial.txt"), "utf8"), "未暂存内容\n");
    // 两侧任一提交变化后旧明细快照必须拒绝，不能静默读取新的比较范围。
    git(["commit", "--allow-empty", "-m", "快照变化"]);
    match((await post("compare-file", { ...snapshot, path: "a[1].txt" }, 400)).error, /已经变化/);
    console.log("ok 独立只读代码对比：任意目录、真实顶层、部分暂存、文本/二进制/限额、精确单文件、分支快照、DTO、Origin/Host/DNS重绑定拒绝与索引/分支/worktree保全");
  } finally {
    await app?.close();
    // 只清理本测试创建且已验证位于系统临时目录下的根目录。
    if (path.dirname(root) === tmpdir() && path.basename(root).startsWith("code-review-")) await rm(root, { recursive: true, force: true });
  }
}

void main().catch(error => { console.error(error); process.exitCode = 1; });
