import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const srcDir = resolve(root, 'src');
const files = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (name.endsWith('.css')) files.push(full);
  }
}
walk(srcDir);

// 检查样式文件与内嵌样式模板中是否使用被禁止的 gap / row-gap / column-gap 属性。
const pattern = /(^|[;{])\s*(row-gap|column-gap|gap)\s*:/m;
const violations = [];
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  const match = text.match(pattern);
  if (match) {
    const before = text.slice(0, match.index ?? 0);
    const line = before.split('\n').length;
    violations.push(`${relative(root, file)}:${line} 使用被禁止的 ${match[2]} 属性`);
  }
}
const htmlExport = readFileSync(resolve(srcDir, 'game/html-export.ts'), 'utf8');
const inlineMatch = htmlExport.match(pattern);
if (inlineMatch) violations.push(`src/game/html-export.ts 内嵌样式使用被禁止的 ${inlineMatch[2]} 属性`);

if (violations.length > 0) {
  console.error('CSS 守卫失败：');
  for (const item of violations) console.error(`- ${item}`);
  process.exit(1);
}
console.log(`CSS 守卫通过：已检查 ${files.length} 个样式文件及内嵌样式。`);
