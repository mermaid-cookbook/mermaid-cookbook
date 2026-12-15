// 发布:构建 → 推给 Pages 仓。
//
// Pages 仓(mermaid-cookbook.github.io)只放构建产物;源码在这个仓。
// 所以「一个仓」指的是源码 —— 发布物另有一个仓,是 GitHub Pages 的顶格要求。
//
// 用法:node scripts/publish.mjs
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, rmSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const pages = process.env.PAGES_REPO ?? join(process.env.HOME ?? '', '.x-repo', 'github.com', 'mermaid-cookbook', 'mermaid-cookbook.github.io');

const run = (cmd, args, cwd) => {
  console.log(`  $ ${cmd} ${args.join(' ')}`);
  return execFileSync(cmd, args, { cwd, stdio: 'inherit' });
};

if (!statSync(dist, { throwIfNoEntry: false })) {
  console.error('dist/ 不存在 —— 先跑 npm run build');
  process.exit(1);
}

// 1. 构建
run('node', [join(root, 'scripts', 'build.mjs')], root);

// 2. 铺到 Pages 仓
if (!statSync(pages, { throwIfNoEntry: false })) {
  console.error(`Pages 仓不在 ${pages} —— 先 x repo mermaid-cookbook/mermaid-cookbook.github.io`);
  process.exit(1);
}
for (const entry of readdirSync(pages)) {
  if (entry === '.git') continue;
  rmSync(join(pages, entry), { recursive: true, force: true });
}
cpSync(dist, pages, { recursive: true });

// Pages 需要一个不带 Jekyll 处理的文件 —— .nojekyll 免得 underscore 开头的目录被吃掉
writeFileSync(join(pages, '.nojekyll'), '');

// 3. 提交并推
run('git', ['add', '-A'], pages);
const changed = execFileSync('git', ['status', '--porcelain'], { cwd: pages }).toString().trim();
if (!changed) {
  console.log('没有变化 —— Pages 已是最新');
  process.exit(0);
}
run('git', ['-c', 'user.name=ljh', '-c', 'user.email=ljh@x-cmd.com', 'commit', '-m', 'build: 从 mermaid-cookbook 构建的站点'], pages);
run('git', ['push', 'origin', 'HEAD'], pages);
console.log('\n已推送 Pages 仓');
