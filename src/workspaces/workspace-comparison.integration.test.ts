import { deepEqual, equal, match } from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { bootstrap } from "../main";

// 使用真实分叉仓库验证提交快照审阅，当前项目和用户分支不参与测试写入。
async function main() {
  const root = await mkdtemp(path.join(tmpdir(), "branch-comparison-"));
  const repository = path.join(root, "中文仓库");
  const previousDirectory = process.env.CHAT_DATA_DIRECTORY;
  process.env.CHAT_DATA_DIRECTORY = path.join(root, "cache");
  let app: Awaited<ReturnType<typeof bootstrap>> | undefined;
  // 所有命令仅在本轮生成的临时目录执行，路径通过参数数组传入。
  const git = (args: string[], cwd = repository) => execFileSync("git", ["--literal-pathspecs", "-c", "core.quotePath=false", ...args], { cwd, encoding: "utf8", windowsHide: true }).trim();
  try {
    await mkdir(repository);
    git(["init", "-b", "main"]); git(["config", "user.name", "分支验收"]); git(["config", "user.email", "compare@example.test"]); git(["config", "core.autocrlf", "false"]);
    for (const name of ["seed.txt", "old.txt", "delete.txt", "a[1].txt", "a1.txt"]) await writeFile(path.join(repository, name), `${name} 的原始内容\n`);
    await writeFile(path.join(repository, "seed.txt"), "原始内容\n\n末行\n");
    git(["add", "."]); git(["commit", "-m", "共同起点"]);
    const ancestor = git(["rev-parse", "HEAD"]);
    git(["branch", "feature/compare"]);
    await writeFile(path.join(repository, "base-only.txt"), "只属于基线分支\n");
    git(["add", "."]); git(["commit", "-m", "基线独有提交"]);
    const baseRevision = git(["rev-parse", "HEAD"]);
    await writeFile(path.join(repository, "seed.txt"), "原目录未提交修改\n");
    await writeFile(path.join(repository, "keep-index.txt"), "原目录暂存内容\n"); git(["add", "keep-index.txt"]);
    const repositoryStatus = git(["status", "--porcelain"]);
    const repositoryIndex = await readFile(path.join(repository, ".git/index"));
    app = await bootstrap({ port: 0, host: "127.0.0.1" });
    const url = await app.getUrl();
    // 批量同步 Git 会阻塞测试事件循环，每次请求关闭连接，避免复用已过期的空闲套接字。
    const post = async (route: string, body: unknown, status = 200) => {
      const response = await fetch(`${url}/api/workspaces/${route}`, { method: "POST", headers: { "Content-Type": "application/json", Connection: "close" }, body: JSON.stringify(body) });
      const data = await response.json() as any;
      equal(response.status, status, JSON.stringify(data));
      return data;
    };
    const workspace = await post("prepare", { repositoryPath: repository, branch: "feature/compare" });
    const cwd = workspace.cwd as string;
    const request = { ...workspace, baseBranch: "main" };
    equal((await post("compare", request)).files.length, 0, "只有基线前进时，本分支没有新增变更");
    git(["mv", "old.txt", "renamed.txt"], cwd);
    await mkdir(path.join(cwd, "old.txt"));
    await writeFile(path.join(cwd, "old.txt/child.txt"), "重命名原路径的新目录\n");
    await rm(path.join(cwd, "delete.txt"));
    await writeFile(path.join(cwd, "a[1].txt"), "方括号文件的独立修改\n");
    await writeFile(path.join(cwd, "a1.txt"), "不能混入相近文件\n");
    await writeFile(path.join(cwd, "新 文件.md"), "# 已提交新文件\n\n<script>仅作文本</script>\n");
    await writeFile(path.join(cwd, "binary.bin"), Buffer.from([0, 1, 2]));
    await writeFile(path.join(cwd, "large.txt"), "汉".repeat(100_000));
    git(["add", "."], cwd); git(["commit", "-m", "新增与重命名"], cwd);
    await writeFile(path.join(cwd, "seed.txt"), "提交后的内容\n\n末行\n"); git(["add", "seed.txt"], cwd); git(["commit", "-m", "第二次提交"], cwd);
    const headRevision = git(["rev-parse", "HEAD"], cwd);
    await writeFile(path.join(cwd, "seed.txt"), "未提交的隐藏内容\n");
    await writeFile(path.join(cwd, "staged-only.txt"), "不能混入暂存文件\n"); git(["add", "staged-only.txt"], cwd);
    await writeFile(path.join(cwd, "worktree-only.txt"), "不能混入未跟踪文件\n");
    const taskStatus = git(["status", "--porcelain"], cwd);
    const taskIndexPath = path.resolve(cwd, git(["rev-parse", "--git-path", "index"], cwd));
    const taskIndex = await readFile(taskIndexPath);
    git(["config", "i18n.logOutputEncoding", "GBK"]); git(["config", "diff.suppressBlankEmpty", "true"]);
    const comparison = await post("compare", request);
    equal(comparison.baseBranch, "main"); equal(comparison.baseRevision, baseRevision); equal(comparison.headRevision, headRevision); equal(comparison.mergeBase, ancestor);
    equal(comparison.ahead, 2); equal(comparison.behind, 1); equal(comparison.commitsTruncated, false);
    deepEqual(comparison.commits.map((commit: any) => commit.subject), ["第二次提交", "新增与重命名"]);
    equal(comparison.commits[0].author, "分支验收"); match(comparison.commits[0].authoredAt, /^\d{4}-\d{2}-\d{2}T/);
    equal(comparison.files.length, 9);
    equal(comparison.files.some((file: any) => ["base-only.txt", "staged-only.txt", "worktree-only.txt"].includes(file.path)), false);
    equal(comparison.files.find((file: any) => file.path === "renamed.txt").originalPath, "old.txt");
    const snapshot = { ...request, baseRevision, headRevision };
    const seed = await post("compare-file", { ...snapshot, path: "seed.txt" });
    match(seed.content, /\+提交后的内容/); equal(seed.content.includes("隐藏内容"), false);
    equal(seed.content.includes("\n \n"), true, "空白上下文行必须保持可解析格式");
    const renamed = await post("compare-file", { ...snapshot, path: "renamed.txt" });
    match(renamed.content, /rename from old.txt/); match(renamed.content, /rename to renamed.txt/); equal(renamed.content.includes("child.txt"), false);
    const literal = await post("compare-file", { ...snapshot, path: "a[1].txt" });
    match(literal.content, /方括号文件的独立修改/); equal(literal.content.includes("不能混入相近文件"), false);
    match((await post("compare-file", { ...snapshot, path: "delete.txt" })).content, /deleted file mode/);
    match((await post("compare-file", { ...snapshot, path: "新 文件.md" })).content, /<script>仅作文本<\/script>/);
    equal((await post("compare-file", { ...snapshot, path: "binary.bin" })).binary, true);
    const large = await post("compare-file", { ...snapshot, path: "large.txt" });
    equal(large.truncated, true); equal(Buffer.byteLength(large.content, "utf8") <= 256 * 1024, true);
    await post("compare-file", { ...snapshot, path: "../seed.txt" }, 400);
    await post("compare-file", { ...snapshot, path: "staged-only.txt" }, 400);
    await post("compare-file", { ...snapshot, headRevision: "--help", path: "seed.txt" }, 400);
    await post("compare", { ...request, baseBranch: "missing" }, 400);
    await post("compare", { ...request, baseBranch: "--help" }, 400);
    const unrelated = git(["commit-tree", `${ancestor}^{tree}`, "-m", "独立历史"]);
    git(["branch", "unrelated", unrelated]);
    const unrelatedResult = await post("compare", { ...request, baseBranch: "unrelated" }, 400); match(unrelatedResult.error, /共同祖先/);
    equal(git(["branch", "--show-current"]), "main"); equal(git(["rev-parse", "HEAD"]), baseRevision);
    equal(git(["status", "--porcelain"]), repositoryStatus); deepEqual(await readFile(path.join(repository, ".git/index")), repositoryIndex);
    equal(git(["status", "--porcelain"], cwd), taskStatus); deepEqual(await readFile(taskIndexPath), taskIndex);
    // 交叉合并出现多个最佳祖先时必须拒绝，不能任意选择一侧作为基线。
    const left = git(["commit-tree", `${ancestor}^{tree}`, "-p", ancestor, "-m", "左侧提交"]);
    const right = git(["commit-tree", `${ancestor}^{tree}`, "-p", ancestor, "-m", "右侧提交"]);
    const leftMerge = git(["commit-tree", `${ancestor}^{tree}`, "-p", left, "-p", right, "-m", "左侧合并"]);
    const rightMerge = git(["commit-tree", `${ancestor}^{tree}`, "-p", right, "-p", left, "-m", "右侧合并"]);
    git(["branch", "cross-left", leftMerge]); git(["branch", "cross-right", rightMerge]);
    const crossWorkspace = await post("prepare", { repositoryPath: repository, branch: "cross-left" });
    match((await post("compare", { ...crossWorkspace, baseBranch: "cross-right" }, 400)).error, /多个共同祖先/);
    // 提交历史超过限制时保留真实总数，仅限制响应中的记录条数。
    let historyHead = ancestor;
    for (let index = 0; index < 52; index++) historyHead = git(["commit-tree", `${ancestor}^{tree}`, "-p", historyHead, "-m", `历史提交 ${index}`]);
    git(["branch", "history-many", historyHead]);
    const historyWorkspace = await post("prepare", { repositoryPath: repository, branch: "history-many" });
    const history = await post("compare", { ...historyWorkspace, baseBranch: "main" });
    equal(history.ahead, 52); equal(history.commits.length, 50); equal(history.commitsTruncated, true); equal(history.files.length, 0);
    // 快照查询结束后才主动前进临时分支，旧明细必须明确拒绝而非混用新提交。
    const nextBase = git(["commit-tree", `${baseRevision}^{tree}`, "-p", baseRevision, "-m", "基线再次前进"]);
    git(["update-ref", "refs/heads/main", nextBase]);
    match((await post("compare-file", { ...snapshot, path: "seed.txt" }, 400)).error, /刷新|变化/);
    const refreshed = await post("compare", request);
    equal(refreshed.behind, 2);
    git(["commit", "-m", "任务分支继续提交"], cwd);
    match((await post("compare-file", { ...snapshot, baseRevision: refreshed.baseRevision, path: "seed.txt" }, 400)).error, /刷新|变化/);
    console.log("ok 分支对比：真实分叉计数与提交、不可变快照、脏文件排除、精确重命名与字面路径、二进制/大文本、无祖先及过期拒绝；原目录和任务索引保全");
  } finally {
    await app?.close();
    if (previousDirectory === undefined) delete process.env.CHAT_DATA_DIRECTORY; else process.env.CHAT_DATA_DIRECTORY = previousDirectory;
    if (path.dirname(root) === path.resolve(tmpdir()) && path.basename(root).startsWith("branch-comparison-")) await rm(root, { recursive: true, force: true });
  }
}

void main().catch(error => { console.error(error); process.exitCode = 1; });
