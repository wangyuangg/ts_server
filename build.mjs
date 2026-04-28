/**
 * esbuild 构建脚本
 * 将 TypeScript 编译为单个独立的 index.mjs (ESM)
 * 
 * 由于 Express 等依赖使用了动态 require()，
 * 我们以 CJS 格式打包，然后包装成 ESM 兼容格式
 */

import * as esbuild from 'esbuild';
import { writeFileSync } from 'fs';

const isTest = process.argv.includes('--test');

const entryPoint = isTest ? 'src/test.ts' : 'src/index.ts';
const outfile = isTest ? 'dist/test.mjs' : 'dist/index.mjs';

console.log(`[build] 编译 ${entryPoint} -> ${outfile}`);

// 第一步：用 esbuild 打包成 CJS
const tempOut = outfile.replace('.mjs', '.cjs');

await esbuild.build({
  entryPoints: [entryPoint],
  outfile: tempOut,
  bundle: true,
  platform: 'node',
  target: 'node18',
  format: 'cjs',  // 用 CJS 格式打包，兼容动态 require
  sourcemap: true,
  minify: false,
  banner: {
    js: '// MSS Fake Server - Built with esbuild\n',
  },
});

console.log(`[build] ✅ CJS 打包完成: ${tempOut}`);

// 第二步：读取 CJS 文件，包装成 ESM 格式
import { readFileSync } from 'fs';

const cjsContent = readFileSync(tempOut, 'utf-8');

// 创建 ESM 包装器
const esmWrapper = `/**
 * MSS Fake Server - ESM Wrapper
 * 自动生成的 ESM 入口文件
 */

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const __filename = new URL(import.meta.url).pathname;
const __dirname = new URL('.', import.meta.url).pathname;
const module = { exports: {} };
const exports = module.exports;

${cjsContent}
export default module.exports;
`;

writeFileSync(outfile, esmWrapper, 'utf-8');
console.log(`[build] ✅ ESM 包装完成: ${outfile}`);

// 清理临时文件
import { unlinkSync } from 'fs';
try { unlinkSync(tempOut); } catch {}
try { unlinkSync(tempOut + '.map'); } catch {}
console.log(`[build] ✅ 临时文件已清理`);
