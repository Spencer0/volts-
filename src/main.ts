import { Game } from './game/game';
const bar = document.querySelector('#bar span') as HTMLElement, msg = document.getElementById('bootmsg')!, boot = document.getElementById('boot')!;
const g = new Game(); (window as any).game = g;
g.boot((k, m) => { bar.style.width = Math.round(k * 100) + '%'; msg.textContent = m; }).then(() => { boot.style.opacity = '0'; setTimeout(() => boot.remove(), 520); (window as any).ready = 1; }).catch(e => { console.error(e); const gl = !document.createElement('canvas').getContext('webgl2'); msg.textContent = gl ? 'This browser has no WebGL 2, which the town is made of. Try a current Chrome, Firefox, Edge or Safari with graphics acceleration on.' : 'It would not start: ' + (e?.message ?? e) + '. Reloading sometimes helps. So does a hammer.'; });
