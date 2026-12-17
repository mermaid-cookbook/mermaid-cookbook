// 发 skill 到 clawhub。
//
// 用法:node scripts/publish-skill.mjs [版本号]
//
// API 的形状是 multipart:`payload` 一个 JSON,`files` 每个文件一个。
// 三个坑(都踩过):
//   1. skill-card.md 由 clawhub 自己生成,传了会被拒
//   2. 要带 acceptLicenseTerms:true,否则卡在授权校验
//   3. 授权位在 ~/.x-cmd.root/local/cfg/clawhub/X.cfg.yml
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skillDir = join(root, 'skill');
const slug = 'mermaid-cookbook';
const skillMd = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
const version = process.argv[2] ?? skillMd.match(/^version:\s*(.+)$/m)?.[1]?.trim() ?? '0.0.1';

// token 在 x-cmd 的 clawhub 配置里
const cfg = join(homedir(), '.x-cmd.root', 'local', 'cfg', 'clawhub', 'X.cfg.yml');
if (!existsSync(cfg)) {
  console.error(`找不到 ${cfg} —— 先跑 x clawhub login`);
  process.exit(1);
}
const token = readFileSync(cfg, 'utf8').match(/clh_[A-Za-z0-9_-]+/)?.[0];
if (!token) {
  console.error('配置里没有 token —— 先跑 x clawhub login');
  process.exit(1);
}

// 收文件
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else files.push(p);
  }
};
walk(skillDir);

const payload = {
  slug,
  displayName: 'Mermaid Cookbook',
  version,
  changelog: skillMd.match(/^version:\s*(.+)$/m) ? `mermaid-cookbook ${version}` : version,
  tags: ['mermaid', 'diagrams', 'documentation', 'visualization', 'reference'],
  acceptLicenseTerms: true,
};

const args = ['-sS', '-X', 'POST', 'https://clawhub.ai/api/v1/skills',
  '-H', `Authorization: Bearer ${token}`,
  '-F', `payload=${JSON.stringify(payload)}`];
for (const f of files.sort()) args.push('-F', `files=@${f}`);

console.log(`发布 ${slug} ${version}(${files.length} 个文件)`);
console.log(execFileSync('curl', args, { encoding: 'utf8' }));
