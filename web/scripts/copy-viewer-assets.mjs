import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nm = path.join(root, 'node_modules');

// 预览组件依赖的运行时资源：WASM、按需 chunk、字体，需以同源静态文件方式提供
const pairs = [
  ['@universal-office/document-viewer', 'public/vendor/uo/document-viewer'],
  ['@universal-office/slides-viewer', 'public/vendor/uo/slides-viewer'],
  ['@universal-office/font-files', 'public/vendor/uo/font-files'],
  ['@flyfish-dev/cad-viewer/dist/wasm', 'public/vendor/cad/wasm'],
];

for (const [from, to] of pairs) {
  const src = path.join(nm, from);
  const dest = path.join(root, to);
  if (!fs.existsSync(src)) {
    console.warn(`[viewer-assets] 缺少依赖，跳过：${from}`);
    continue;
  }
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(src, dest, { recursive: true });
  console.log(`[viewer-assets] ${from} -> ${to}`);
}
