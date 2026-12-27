import { mobileBriefLab } from './game/briefLab';
import { physicsLab } from './game/physicsLab';
import { fittingRoom } from './game/fitting';
import { Game } from './game/game';
const bar = document.querySelector('#bar span') as HTMLElement, msg = document.getElementById('bootmsg')!, boot = document.getElementById('boot')!;
const route=()=>['#mobile','#physics','#jobs','#briefs'].includes(location.hash)?location.hash:'';
const lab=route();
window.addEventListener('hashchange', () => {
  if (route()!==lab) location.reload();
});
if(lab==='#briefs') mobileBriefLab();
else if(lab==='#physics') physicsLab().catch(()=>{ msg.textContent='Physics lab failed to load. Refresh to retry.'; });
else if(lab==='#mobile'||lab==='#jobs') fittingRoom(); else {
const g = new Game(); (window as any).game = g; if (location.hash === '#dev' || location.protocol === 'file:') import('./core/style').then(m => { (window as any).LOOK = m; }), import('./game/lab').then(m => { (window as any).HUDT = m.TESTS; }), import('./sim/design').then(m => { (window as any).DEC = m.decode; }), import('./data/missions').then(m => { (window as any).MS = m.MISSION; }), import('./sim/prize').then(m => { (window as any).PRZ = m.PRIZE; }), import('./sim/parts').then(m => { (window as any).ALLPARTS = m.PARTS.map(p => p.id); }), import('../bots/handbuilt').then(m => { (window as any).HAND = m.HAND; }), import('./sim/driver').then(m => { (window as any).BOT = m.Bot; }), import('./sim/blueprints').then(m => { (window as any).BPS = m.BLUE; });
g.boot((k, m) => { bar.style.width = Math.round(k * 100) + '%'; msg.textContent = m; }).then(() => { boot.style.opacity = '0'; setTimeout(() => boot.remove(), 520); (window as any).ready = 1; }).catch(e => { console.error(e); const gl = !document.createElement('canvas').getContext('webgl2'); msg.textContent = gl ? 'This browser has no WebGL 2, which the town is made of. Try a current Chrome, Firefox, Edge or Safari with graphics acceleration on.' : 'It would not start: ' + (e?.message ?? e) + '. Reloading sometimes helps. So does a hammer.'; });
}
