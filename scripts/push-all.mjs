import { spawnSync } from 'node:child_process';

const mainRemote = process.env.PUSH_MAIN_REMOTE || 'origin';

// 执行 Git 命令并沿用当前终端输出，保证用户能看到当前仓库的推送结果。
function runGit(args) {
  const result = spawnSync('git', args, {
    stdio: 'inherit',
    encoding: 'utf8',
    shell: false,
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(`git ${args.join(' ')} 执行失败，退出码：${result.status ?? 1}`);
  }
}

// 读取当前分支，避免把推送目标分支写死为 main。
function getCurrentBranch() {
  const result = spawnSync('git', ['branch', '--show-current'], {
    encoding: 'utf8',
    shell: false,
  });

  if (result.error) {
    throw result.error;
  }

  const branch = result.stdout.trim();
  if (result.status !== 0 || !branch) {
    throw new Error('当前不是有效分支，无法执行推送。');
  }

  return branch;
}

// 推送前确认主仓库远程存在，配置错误时提前中止。
function ensureRemote(remote) {
  const result = spawnSync('git', ['remote', 'get-url', remote], {
    stdio: 'ignore',
    shell: false,
  });

  if (result.error || result.status !== 0) {
    throw new Error(`未找到 Git 远程“${remote}”，请先执行 git remote add ${remote} <仓库地址>。`);
  }
}

// 只推送当前仓库；Electron 独立仓库仅进行过一次快照推送，后续不再同步。
function main() {
  const branch = getCurrentBranch();

  ensureRemote(mainRemote);

  console.log(`正在推送当前仓库：${mainRemote}/${branch}`);
  runGit(['push', mainRemote, `HEAD:${branch}`]);

  console.log('当前仓库已推送完成。');
}

try {
  main();
} catch (error) {
  console.error(`仓库推送失败：${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
