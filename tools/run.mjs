// Runs a TypeScript file under Node (bundled by esbuild): node tools/run.mjs file.ts [args]
import * as esbuild from 'esbuild'; import path from 'path'; import fs from 'fs'; import { spawn } from 'child_process';
const root = path.resolve(import.meta.dirname, '..'); const [, , file, ...args] = process.argv;
fs.mkdirSync(path.join(root, '.tmp'), { recursive: true });
const out = path.join(root, '.tmp', path.basename(file).replace(/\.ts$/, '') + '.' + process.pid + '.mjs');
await esbuild.build({ entryPoints: [file], bundle: true, platform: 'node', format: 'esm', target: 'node20', outfile: out, sourcemap: 'inline', logLevel: 'warning', external: ['playwright'], loader: { '.css': 'text' } });
spawn(process.execPath, ['--enable-source-maps', out, ...args], { stdio: 'inherit' }).on('exit', c => { fs.rmSync(out, { force: true }); process.exit(c ?? 1); });
