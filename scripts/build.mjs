// 构建站点 —— 唯一产出方。
//
//   1. esbuild 打包客户端脚本 → dist/js/
//   2. 拷 vendored mermaid → dist/mermaid/
//   3. esbuild 打包 site/src/build.ts(带 html/css loader)并跑它 → dist/**
//
// 用法:node scripts/build.mjs
import { build } from 'esbuild';
import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'js'), { recursive: true });

// ── 客户端脚本 ──────────────────────────────────────────────────────────────
for (const [entry, out] of [
  ['src/client/editor.ts', 'editor.js'],
  ['src/client/gallery.ts', 'gallery.js'],
  ['src/client/search.ts', 'search.js'],
]) {
  await build({
    entryPoints: [join(root, 'site', entry)],
    bundle: true,
    minify: true,
    format: 'iife',
    target: 'es2020',
    outfile: join(dist, 'js', out),
  });
  console.log(`  js/${out}`);
}

// favicon
cpSync(join(root, 'public', 'favicon.svg'), join(dist, 'favicon.svg'));

// ── vendored mermaid ────────────────────────────────────────────────────────
// 它的 ESM 入口是个 31KB 的 loader,静态引 core、动态引按图种的 chunk ——
// 打开一页只付「core + 当前这一个图种」的代价。
const mermaidDist = join(root, 'node_modules', 'mermaid', 'dist');
const mermaidOut = join(dist, 'mermaid');
mkdirSync(join(mermaidOut, 'chunks', 'mermaid.esm.min'), { recursive: true });
cpSync(join(mermaidDist, 'mermaid.esm.min.mjs'), join(mermaidOut, 'mermaid.esm.min.mjs'));
let chunks = 0;
for (const f of (await import('node:fs')).readdirSync(join(mermaidDist, 'chunks', 'mermaid.esm.min'))) {
  if (!f.endsWith('.mjs')) continue;
  cpSync(join(mermaidDist, 'chunks', 'mermaid.esm.min', f), join(mermaidOut, 'chunks', 'mermaid.esm.min', f));
  chunks++;
}
// 预加载清单:loader 静态依赖的那批 core chunk。
// 它们是首屏就要用的 —— 不预加载,第一张图得等它们一个个下完才开始画。
const loaderSrc = readFileSync(join(mermaidOut, 'mermaid.esm.min.mjs'), 'utf8');
const core = [...loaderSrc.matchAll(/from"\.\/chunks\/mermaid\.esm\.min\/([^"]+)"/g)].map((m) => m[1]);
writeFileSync(
  join(mermaidOut, '_preload.html'),
  ['  <link rel="modulepreload" href="/mermaid/mermaid.esm.min.mjs">',
   ...core.map((c) => `  <link rel="modulepreload" href="/mermaid/chunks/mermaid.esm.min/${c}">`)].join('\n') + '\n',
);
console.log(`  mermaid/ 1 loader + ${chunks} chunks  (预加载 ${core.length} 个 core chunk)`);

// ── 页面生成 ────────────────────────────────────────────────────────────────
// views/*.html 与 styles/*.css 在构建期内联成字符串 ——
// 运行时无文件系统,产出仍是纯静态 HTML。
const textPlugin = {
  name: 'text-loader',
  setup(b) {
    b.onLoad({ filter: /\.html$/ }, async (args) => ({
      contents: `export default ${JSON.stringify(readFileSync(args.path, 'utf8'))}`,
      loader: 'js',
    }));
    b.onLoad({ filter: /\.css$/ }, async (args) => ({
      contents: `export default ${JSON.stringify(readFileSync(args.path, 'utf8'))}`,
      loader: 'js',
    }));
  },
};

const tmp = join(root, '.tmp');
mkdirSync(tmp, { recursive: true });
await build({
  entryPoints: [join(root, 'site', 'src', 'build.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  plugins: [textPlugin],
  outfile: join(tmp, 'site-build.mjs'),
});
console.log('  打包 site/src/build.ts');

execFileSync(process.execPath, [join(tmp, 'site-build.mjs')], { stdio: 'inherit', cwd: root });

console.log('构建完成 → dist/');
