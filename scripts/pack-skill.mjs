// 把 skill/ 打成发布用的压缩包。
//
// 用法:node scripts/pack-skill.mjs [版本号]
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const version = process.argv[2] ?? readFileSync(join(root, 'skill', 'SKILL.md'), 'utf8').match(/^version:\s*(.+)$/m)?.[1]?.trim() ?? '0.0.1';
const outDir = join(root, '.tmp');
mkdirSync(outDir, { recursive: true });
const tar = join(outDir, `mermaid-cookbook-${version}.tar.gz`);
execFileSync('tar', ['czf', tar, '-C', join(root, 'skill'), 'SKILL.md', 'references'], { stdio: 'inherit' });
console.log('打包 →', tar);
