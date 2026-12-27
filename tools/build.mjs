// Bundles the game into one self-contained dist/index.html (fonts, wasm and code inlined).
import * as esbuild from 'esbuild'; import fs from 'fs'; import http from 'http'; import path from 'path';
const serve = process.argv.includes('--serve'); const dev = serve || process.argv.includes('--dev');
const root = path.resolve(import.meta.dirname, '..');
const b64 = f => fs.readFileSync(path.join(root, 'node_modules/@fontsource', f)).toString('base64');
export async function build(entry = 'src/main.ts', out = 'dist/index.html') {
  const r = await esbuild.build({ absWorkingDir: root, entryPoints: [entry], bundle: true, format: 'esm', target: 'es2022', minify: !dev, sourcemap: dev ? 'inline' : false, write: false, outdir: 'x', loader: { '.css': 'text', '.json': 'json' }, logLevel: 'warning', legalComments: 'none' });
  let js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  // the load screen goes ahead of the game's script, which takes a while to read
  const early = await esbuild.build({ absWorkingDir: root, entryPoints: ['src/loading/boot.ts'], bundle: true, format: 'iife', target: 'es2022', minify: !dev, write: false, logLevel: 'warning', legalComments: 'none' });
  const boot = early.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'), loading = fs.readFileSync(path.join(root, 'src/loading/loading.css'), 'utf8');
  const font = (n, w, f) => `@font-face{font-family:'${n}';font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${b64(f)}) format('woff2')}`;
  const css = [font('Lilita One', 400, 'lilita-one/files/lilita-one-latin-400-normal.woff2'), font('Nunito', '600', 'nunito/files/nunito-latin-600-normal.woff2'), font('Nunito', '800 900', 'nunito/files/nunito-latin-900-normal.woff2'), font('Permanent Marker', 400, 'permanent-marker/files/permanent-marker-latin-400-normal.woff2'), ...[['Righteous', 400], ['Oleo Script', 700], ['Michroma', 400], ['Bungee', 400]].map(([n, w]) => { const f = n.toLowerCase().replace(' ', '-'); return font(n, w === 700 ? '400 700' : w, `${f}/files/${f}-latin-${w}-normal.woff2`); })].join('\n');
  const page = fs.readFileSync(path.join(root, 'src/index.html'), 'utf8').replace('/*FONTS*/', () => css).replace('/*LOADING*/', () => loading).replace('/*BOOT*/', () => boot).replace('/*JS*/', () => js);
  fs.mkdirSync(path.dirname(path.join(root, out)), { recursive: true }); fs.writeFileSync(path.join(root, out), page);
  // recorded music stays beside the page and is fetched when it is wanted
  const mus = path.join(root, 'assets/music'), to = path.join(path.dirname(path.join(root, out)), 'music'); if (fs.existsSync(mus)) { fs.rmSync(to, { recursive: true, force: true }); fs.cpSync(mus, to, { recursive: true }); }
  return page.length;
}
if (import.meta.filename === process.argv[1]) {
  const e = process.argv.find(a => a.startsWith('--entry='))?.slice(8), o = process.argv.find(a => a.startsWith('--out='))?.slice(6);
  const n = await build(e, o); console.log('built', (n / 1e6).toFixed(2) + ' MB');
  if (serve) http.createServer(async (q, s) => { if (q.url === '/' || q.url.startsWith('/index')) { try { await build(e, o); } catch (x) { console.error(x.message); } } const f = path.join(root, 'dist', q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': f.endsWith('html') ? 'text/html' : 'application/octet-stream' }); s.end(fs.readFileSync(f)); }).listen(5173, () => console.log('http://localhost:5173'));
}
