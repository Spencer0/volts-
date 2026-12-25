// Bundles the game into one self-contained dist/index.html (fonts, wasm and code inlined).
import * as esbuild from 'esbuild'; import fs from 'fs'; import http from 'http'; import path from 'path';
const serve = process.argv.includes('--serve'); const dev = serve || process.argv.includes('--dev');
const root = path.resolve(import.meta.dirname, '..');
const b64 = f => fs.readFileSync(path.join(root, 'node_modules/@fontsource', f)).toString('base64');
export async function build(entry = 'src/main.ts', out = 'dist/index.html') {
  const r = await esbuild.build({ absWorkingDir: root, entryPoints: [entry], bundle: true, format: 'esm', target: 'es2022', minify: !dev, sourcemap: dev ? 'inline' : false, write: false, outdir: 'x', loader: { '.css': 'text', '.json': 'json' }, logLevel: 'warning', legalComments: 'none' });
  let js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const font = (n, w, f) => `@font-face{font-family:'${n}';font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${b64(f)}) format('woff2')}`;
  const css = [font('Lilita One', 400, 'lilita-one/files/lilita-one-latin-400-normal.woff2'), font('Nunito', '600', 'nunito/files/nunito-latin-600-normal.woff2'), font('Nunito', '800 900', 'nunito/files/nunito-latin-900-normal.woff2'), font('Permanent Marker', 400, 'permanent-marker/files/permanent-marker-latin-400-normal.woff2')].join('\n');
  const page = fs.readFileSync(path.join(root, 'src/index.html'), 'utf8').replace('/*FONTS*/', () => css).replace('/*JS*/', () => js);
  fs.mkdirSync(path.dirname(path.join(root, out)), { recursive: true }); fs.writeFileSync(path.join(root, out), page);
  return page.length;
}
if (import.meta.filename === process.argv[1]) {
  const e = process.argv.find(a => a.startsWith('--entry='))?.slice(8), o = process.argv.find(a => a.startsWith('--out='))?.slice(6);
  const n = await build(e, o); if (!e && !o && !dev) fs.copyFileSync(path.join(root, 'dist/index.html'), path.join(root, 'index.html')); /* GitHub Pages serves the root */ console.log('built', (n / 1e6).toFixed(2) + ' MB');
  if (serve) http.createServer(async (q, s) => { if (q.url === '/' || q.url.startsWith('/index')) { try { await build(e, o); } catch (x) { console.error(x.message); } } const f = path.join(root, 'dist', q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': f.endsWith('html') ? 'text/html' : 'application/octet-stream' }); s.end(fs.readFileSync(f)); }).listen(5173, () => console.log('http://localhost:5173'));
}
