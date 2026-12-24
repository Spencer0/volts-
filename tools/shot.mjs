// node tools/shot.mjs page.html out.png [--size=1280x720] [--wait="window.READY===true"] [--eval="js run before the shot"] [--timeout=120]
import { createRequire } from 'module'; import path from 'path'; import { execSync } from 'child_process';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/x.js')('playwright'); }
const a = process.argv.slice(2), o = k => a.find(x => x.startsWith('--' + k + '='))?.slice(k.length + 3); const [w, h] = (o('size') ?? '1280x720').split('x').map(Number);
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: w, height: h } });
p.on('console', m => { if (['error', 'warning', ...(a.includes('--log') ? ['log'] : [])].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) console.log('[' + m.type() + ']', m.text().slice(0, 600)); }); let bad = 0; p.on('pageerror', e => { bad = 1; console.log('[pageerror]', e.message, (e.stack ?? '').slice(0, 400)); if (!a.includes('--keep')) setTimeout(async () => { await b.close(); process.exit(1); }, 300); });
await p.goto('file://' + path.resolve(a[0]) + (o('hash') ? '#' + o('hash') : '')); if (o('wait')) await p.waitForFunction(o('wait'), null, { timeout: (+(o('timeout') ?? 120)) * 1000 }); else await p.waitForTimeout(2500);
if (o('eval')) { const r = await p.evaluate(o('eval')); if (r !== undefined) console.log(JSON.stringify(r)); await p.waitForTimeout(500); }
await p.screenshot({ path: a[1] }); await b.close();
