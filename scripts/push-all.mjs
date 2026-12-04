// 将分支和标签推送到两个远程仓库：origin（Gitee）+ github。
// GitHub 上本地 master 分支映射为 main，其余分支同名。
// 用法：
//   npm run push:all                 推送所有分支和标签到两个远程仓库
//   npm run push:all -- <分支名>      只推送指定分支（可传多个分支名）到两个远程仓库
//   npm run push:master 等分支命令    见 package.json 中 push:<分支名>
import { spawnSync } from 'node:child_process';

// github 远程的分支名映射：本地 master 对应 github 的 main。
const REMOTES = [
  { name: 'origin', branchMap: {} },
  { name: 'github', branchMap: { master: 'main' } },
];

// 全量模式下读取本地分支；排除重写历史用的 temp-* 临时分支。
const listLocalBranches = () => {
  const result = spawnSync('git', ['for-each-ref', '--format=%(refname:short)', 'refs/heads'], {
    encoding: 'utf8',
  });
  if (result.status !== 0) throw new Error('无法读取本地分支列表');
  return result.stdout
    .split(/\r?\n/)
    .map((branch) => branch.trim())
    .filter(Boolean)
    .filter((branch) => !branch.startsWith('temp-'));
};

const requested = process.argv.slice(2);
const branches = requested.length > 0 ? requested : listLocalBranches();
const failed = [];

for (const { name, branchMap } of REMOTES) {
  const refspecs = branches.flatMap((branch) => [`${branch}:${branchMap[branch] ?? branch}`]);
  const args = ['push', name, ...refspecs];
  console.log(`\n===== git ${args.join(' ')} =====`);
  const result = spawnSync('git', args, { stdio: 'inherit' });
  if (result.status !== 0) {
    failed.push(args.join(' '));
  }
  if (requested.length === 0) {
    const tagArgs = ['push', name, '--tags'];
    console.log(`\n===== git ${tagArgs.join(' ')} =====`);
    const tagResult = spawnSync('git', tagArgs, { stdio: 'inherit' });
    if (tagResult.status !== 0) {
      failed.push(tagArgs.join(' '));
    }
  }
}

if (failed.length > 0) {
  console.error(`\nPUSH FAILED (${failed.length}): ${failed.join('; ')}`);
  process.exit(1);
}
console.log('\nDone: pushed to origin and github.');
