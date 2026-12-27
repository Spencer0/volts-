/** npm test. Under a minute: every part placed and simulated, every blueprint moves, codes and saves survive a round trip, every job starts and stops cleanly, and the same inputs give the same crash. */
import { kindOf, style } from '../src/core/style';
import { oddModels } from '../src/render/oddJobs';
import { GB } from '../src/render/kit';
import { PARTS, PART } from '../src/sim/parts';
import { BP, BLUEPRINTS, BLUE, UP, RIGHT } from '../src/sim/blueprints';
import { Vehicle } from '../src/sim/vehicle';
import { Design, encode, decode, graph, facesOf, rsize, mirrorPart } from '../src/sim/design';
import { MISSIONS } from '../src/data/missions';
import { GARAGE, carFacts } from '../src/data/garage';
import { MissionRun } from '../src/sim/mission';
import { FOES } from '../src/data/foes';
import { ACT_BOTS, Fail } from './smokekit';
import { Rig, touches } from './archetypes';
import { AudioSys } from '../src/audio/audio';
import { TAPES, LICENCES, SLOTS } from '../src/audio/tape';
import { readFileSync, existsSync } from 'fs';
import { world, yard, focus, wrong, DT } from './lib';
const T0 = performance.now(); let bad = 0, n = 0; const ck = (name: string, ok: boolean, why = '') => { n++; if (!ok) { bad++; console.log('FAIL ' + name + (why ? ': ' + why : '')); } }; const mark = (s: string) => console.log(`     ${s} (${((performance.now() - T0) / 1000).toFixed(1)} s)`);
ck('Ask Around is the default odd job marker', style('oddjobs') === 'speech');
const jobShapes = new Set<string>();
for (const option of kindOf('oddjobs').opts) {
  const model = new GB();
  oddModels[option.id](model);
  ck('odd job marker ' + option.id, model.ix.length > 0 && model.p.every(Number.isFinite) && model.n.every(Number.isFinite));
  jobShapes.add(JSON.stringify(model.p));
}
ck('six distinct odd job silhouettes', jobShapes.size === 6);
const ph = await yard(); const step = (v: Vehicle, sec: number, f?: (t: number) => void) => { for (let i = 0; i < sec * 60; i++) { f?.(i * DT); ph.step(); ph.ev.length = 0; } return Number.isFinite(v.pos.x + v.pos.y + v.pos.z + v.vel.lengthSq()); };
const all = { own: new Set(PARTS.map(p => p.id)), mats: new Set(['ply', 'steel', 'foam']), stage: 5 };
// ---- every part, alone, on a small car: it fits, it bolts on, it survives being driven and poked
ck('152 parts', PARTS.length === 152, String(PARTS.length)); ck('part ids unique', new Set(PARTS.map(p => p.id)).size === PARTS.length);
for (const p of PARTS) {
  let R: Rig | null = null, ok = false; for (const o of [0, UP, RIGHT, 2, 3, 10]) { R = new Rig('t', all, new BP('t').fill(-1, 1, -2, 1, 1, 2).w('knobbly', 2, 1, -2).w('knobbly', 2, 1, 2).p('seat', 0, 2, 0).p('mower', 0, 2, 1).p('jerry', 1, 2, 1).done()); R.d.parts.forEach(q => q); const z = Math.min(...R.d.parts.map(q => q.p[2])) - 13; ok = R.near(p.id, 0, 3, z + 1, { o, r: 6, lo: 1 }) || R.near(p.id, 0, 2, z - p.size[2], { o, r: 6, lo: 1 }); if (ok) break; }
  if (!ok) { ck('place ' + p.id, false, 'nowhere to put it'); continue; } const d = R!.d; ck('attached ' + p.id, !graph(d).loose.length, 'loose'); const v = new Vehicle(ph, d, 0, 0, 0, 0); let vm = 0; const fin = step(v, .9, t => { v.ctl.thr = t > .3 ? 1 : 0; v.ctl.steer = .3; const on = t > .45 && t < .7; for (let i = 1; i <= 4; i++) v.ctl.act[i] = on; vm = Math.max(vm, v.speed); }); ck('simulate ' + p.id, fin && vm < 90 && v.pos.y > -3, `finite ${fin} speed ${vm.toFixed(0)} y ${v.pos.y.toFixed(1)}`); v.remove(); for (const t of [...ph.things]) if (t.prop < 0) ph.kill(t); for (const z of [...ph.zones]) ph.dropZone(z);
}
mark('parts');
// ---- blueprints do what their role says
const WANT: Record<string, (v: Vehicle, o: { top: number; hi: number; dist: number }) => boolean> = { water: (_v, o) => o.dist > 25 && o.hi < 6, deep: (_v, o) => o.dist > 15, air: (_v, o) => o.hi > 5, passengers: (_v, o) => o.dist > 45, cargo: (_v, o) => o.dist > 45, terrain: (_v, o) => o.dist > 45, speed: (_v, o) => o.dist > 55, strength: (_v, o) => o.dist > 40, combat: (_v, o) => o.dist > 35 || o.hi > 8, oddity: (_v, o) => o.dist > 35 };
for (const b of BLUEPRINTS) { const wet = b.role === 'water' || b.role === 'deep', v = new Vehicle(ph, b.d, wet ? 380 : 0, wet ? -.5 : 0, 0, 0); ck(b.id + ' nothing loose', !graph(b.d).loose.length); let top = 0, hi = 0; step(v, 7, t => { v.ctl.thr = t > .6 ? 1 : 0; v.ctl.up = b.role === 'air' || b.id === 'gunship' ? t > 1.5 ? .8 : 0 : 0; top = Math.max(top, v.speed); hi = Math.max(hi, v.pos.y); }); const dist = Math.hypot(v.pos.x - (wet ? 380 : 0), v.pos.z); ck('blueprint ' + b.id, WANT[b.role](v, { top, hi, dist }) && Number.isFinite(dist), `went ${dist.toFixed(0)} m, top ${top.toFixed(0)}, height ${hi.toFixed(1)}`); ck(b.id + ' stays whole', v.parts.every(p => p.alive), 'fell apart'); v.remove(); }
mark('blueprints');
{
  const {impacts,strikeArmor}=await import('../src/sim/impact');
  const {Vector3}=await import('three');
  const origin=new Vector3();
  const outcomes=[new Set<string>(),new Set<string>()];
  for(const style of impacts)for(const hammer of [false,true]){
    const d=structuredClone(BLUE.first.d);
    if(hammer)d.parts.push({id:'hammer',p:[8,0,10],o:0});
    const v=new Vehicle(ph,d,0,0,8,0);
    step(v,.5);
    for(const group of v.grp)group.body.setLinvel({x:0,y:0,z:-11},true);
    let strike=null;
    for(let i=0;i<90&&!strike;i++){
      ph.step();
      strike=strikeArmor(v,origin,style);
    }
    const vel=v.grp[v.root.g].body.linvel();
    outcomes[Number(hammer)].add([vel.x,vel.y,vel.z].map(Math.round).join());
    ck(style.name+(hammer?' shatters armor':' bounces back'),strike?.broken===hammer && (hammer||vel.z>2));
    if(!hammer&&style===impacts[0]){
      v.ctl.thr=1;
      for(let i=0;i<400;i++){ph.step();strikeArmor(v,origin,style);}
      ck('holding throttle cannot creep through armor',v.pos.z>2);
    }
    v.remove();ph.ev.length=0;
  }
  ck('distinct bounces and hammer responses',outcomes.every(results=>results.size===5));
}
const same = (a: Design, b: Design | null) => !!b && JSON.stringify(a.parts.map(q => [q.id, q.p, q.o, q.m ?? 'ply', q.c ?? 0, q.g ?? 0]).sort()) === JSON.stringify(b.parts.map(q => [q.id, q.p, q.o, q.m ?? 'ply', q.c ?? 0, q.g ?? 0]).sort());

{
  const { kinds, breach, openFreight } = await import('../src/sim/freight');
  const { autoGroup } = await import('../src/sim/design');
  const { Vector3 } = await import('three');
  for(const kind of kinds){
    const d=structuredClone(BLUE.first.d);
    if(kind!=='Timber'){
      const id=kind==='Ice'?'thaw':'hammer';
      d.parts.push({id,p:[8,0,10],o:0,g:autoGroup(d,id,0)});
      ck(id+' mounts to starter',!graph(d).loose.length && same(d,decode(encode(d))));
    }
    const v=new Vehicle(ph,d,0,0,0,0);
    const ice=kind==='Ice', box={kind,pos:new Vector3(0,0,ice?-9:-19),heat:0};
    ph.step();
    const hammer=v.parts.find(p=>p.d.id==='hammer');
    const tip=hammer?v.wp(hammer,hammer.c,new Vector3()):v.pos.clone();
    tip.z-=.98;
    ck(kind+' closed at rest',!breach(v,ice?box.pos:tip,kind));
    if(hammer){
      const group=v.grp[hammer.g];
      group.v.set(0,0,-1);
      ck('slow hammer',!breach(v,tip,kind));
      group.v.set(0,0,10);
      ck('reverse hammer',!breach(v,tip,kind));
      group.v.set(0,0,-10);
      ck('hammer face',breach(v,tip,kind));
      group.chunk=true;
      ck('detached hammer',!breach(v,tip,kind));
      group.chunk=false;
    }
    let opened=false;
    for(let i=1;i<=250&&!opened;i++){
      v.ctl.thr=ice?0:1;
      v.ctl.act[1]=ice;
      ph.step();
      opened=openFreight(v,box);
      if(ice&&i===29)ck('ice needs sustained on-target fire',!opened && box.heat===29 && !breach(v,new Vector3(5,0,-6),kind));
    }
    ck(kind+' opens on starter run',opened);
    if(kind==='Timber')ck('speed alone cannot open armor',!breach(v,box.pos,'Armored'));
    if(ice){
      v.ctl.act[1]=false;ph.step();
      ck('released flame cools',!openFreight(v,box)&&box.heat===29);
    }
    v.remove(); ph.ev.length=0;
  }
}
// ---- share codes, mirrors
for (const [k, d] of [...BLUEPRINTS.map(b => [b.id, b.d] as const), ...Object.entries(FOES)]) { const c = encode(d); ck('code ' + k, same(d, decode(c)), 'changed'); ck('typo ' + k, decode(c.slice(0, 20) + (c[20] === 'A' ? 'B' : 'A') + c.slice(21)) === null, 'a damaged code was accepted'); } for (const p of PARTS) { const q = { id: p.id, p: [2, 3, 4] as [number, number, number], o: 7 }; const m = mirrorPart(mirrorPart(q)); ck('mirror ' + p.id, m.p.join() === q.p.join() && rsize(p.id, m.o).join() === rsize(p.id, 7).join() && facesOf(p.id, m.o).join() === facesOf(p.id, 7).join()); }
for (const [k, d] of Object.entries(FOES)) ck('foe ' + k, !graph(d).loose.length, graph(d).loose.map(i => d.parts[i].id).join()); void touches; void PART;
// ---- saves
{ const g = globalThis as any; const mem: Record<string, string> = {}; if (typeof g.localStorage === 'undefined') try { g.localStorage = { getItem: (k: string) => mem[k] ?? null, setItem: (k: string, v: string) => { mem[k] = v; }, removeItem: (k: string) => { delete mem[k]; } }; } catch { /* node may forbid it */ }
  const S = await import('../src/game/save'); const a = S.fresh(); a.volts = 1234; a.bays[2] = BLUE.van.d; a.won.bins = 3; const m = S.migrate(JSON.parse(JSON.stringify(a))); ck('save round trip', JSON.stringify(m) === JSON.stringify(a)); const old = S.migrate({ v: 0, owned: ['seat'], volts: 5, bays: [null] }); ck('old save migrates', !!old && old.volts === 5 && old.bays.length === 5 && old.owned.length > 5 && !!old.set); ck('nonsense refused', S.migrate('x') === null && S.migrate({}) === null); const st = new S.Store(); st.s = a; const t = st.export(), st2 = new S.Store(); ck('save as text', st2.import(t) && st2.s.volts === 1234 && st2.s.bays[2]!.parts.length === BLUE.van.d.parts.length); ck('damaged text refused', !new S.Store().import(t.slice(0, 40) + 'zz' + t.slice(42))); st.flush(); const st3 = new S.Store(); st3.load(); ck('save and load', st3.s.volts === 1234, 'got ' + st3.s.volts); }
mark('codes and saves');
// ---- same inputs, same place (a fresh world each time: that is what a replay gets)
const run = async () => { const p = await yard(); const v = new Vehicle(p, BLUE.racer.d, 0, 0, 0, 0), e = new Vehicle(p, BLUE.van.d, 0, 0, -40, 1.5, { team: 1, empty: true }); for (let i = 0; i < 360; i++) { v.ctl.thr = 1; v.ctl.steer = Math.sin(i / 60) * .2; p.step(); p.ev.length = 0; } return [v.pos.x, v.pos.y, v.pos.z, v.health, e.pos.x, e.pos.z].map(n => n.toPrecision(12)).join(); }; const r1 = await run(), r2 = await run(); ck('deterministic', r1 === r2, r1 + ' v ' + r2);
mark('determinism');
// ---- every job sets up, runs three seconds and tidies up after itself
const W = await world();
{
  const { Roads } = await import('../src/sim/driver');
  const { partSites, pickupProgress, touchesPickup } = await import('../src/sim/pickups');
  const { fresh, migrate } = await import('../src/game/save');
  const save = fresh(), sites = partSites(Roads.of(W.L));
  const { boxes, unlock, skins, samples, ensemble, racks, garment } = await import('../src/sim/wardrobe');
  ck('three lab looks',samples.length===9 && new Set(samples.map(s=>s.model)).size===3);
  for(const item of samples){
    const look=ensemble(item.set);
    ck('matching pieces for '+item.name,racks.every(r=>garment(look[r])?.model===item.model && garment(look[r])?.rack===r));
  }
  const previous={Hats:'HollyPom',Shirts:'TaxiCheck',Outfits:'LagoonPitcrew'};
  const restored=migrate({owned:save.owned,skins:Object.values(previous),wearing:previous})!;
  ck('old outfit keys kept',racks.every(r=>restored.wearing[r]===previous[r]));
  const gifts = boxes(Roads.of(W.L));
  for(const kind of ['Timber','Armored','Ice']) ck(kind+' distribution',gifts.filter(g=>g.kind===kind).length===16);
  ck('one box per skin', gifts.length === 48 && new Set(gifts.map(g => g.skin.id)).size === skins.length);
  for (const [i, {skin, pos}] of gifts.entries()) {
    ck('accessible ' + skin.id, pos.y > W.water(pos.x,pos.z) && [...sites,...gifts.slice(0,i)].every(other => pos.distanceTo(other.pos)>14));
    ck('single reward ' + skin.id, unlock(save,skin.id) && !unlock(save,skin.id));
    save.wearing[skin.rack] = skin.id;
  }
  const dressed = migrate(JSON.parse(JSON.stringify(save)))!;
  ck('outfit saved', dressed.skins.length === skins.length && JSON.stringify(dressed.wearing) === JSON.stringify(save.wearing));
  const legacy=migrate({owned:save.owned})!;
  ck('old saves start in original clothes', !legacy.skins.length && !Object.keys(legacy.wearing).length);
  const ids = new Set(sites.map(s => s.id));
  ck('one road spot per pickup', ids.size === sites.length && PARTS.filter(p => p.src === 'pickup').length === sites.length);
  for (const { id, pos } of sites) {
    ck('road pickup ' + id, PART[id].src === 'pickup' && !save.owned.includes(id) && Number.isFinite(pos.y) && pos.y > W.water(pos.x, pos.z));
  }
  for (const id of ['first', 'hauler']) ck(id + ' still buildable', BLUE[id].d.parts.every(p => save.owned.includes(p.id)));
  const v = new Vehicle(await yard(), BLUE.first.d, 0, 0, 0, 0);
  v.ph.step();
  const point = v.pos.clone();
  ck('part contact', touchesPickup(v, point));
  ck('part below bridge missed', !touchesPickup(v, point.clone().setY(-10)));
  ck('part next street missed', !touchesPickup(v, point.clone().setX(20)));
  save.owned.push(sites[0].id);
  const loaded = migrate(JSON.parse(JSON.stringify(save)))!;
  ck('pickup progress restored', pickupProgress(loaded.owned) === '1 out of ' + sites.length);
}
 const cnt = () => [W.things.filter(t => t.prop < 0).length, W.vehicles.length, W.zones.length, W.w.bodies.len() - W.propLive.size]; ck('missions unique', new Set(MISSIONS.map(m => m.id)).size === MISSIONS.length); for (const m of MISSIONS) { ck(m.id + ' gives real parts', m.parts.every(p => PART[p]), m.parts.filter(p => !PART[p]).join()); ck(m.id + ' prerequisites exist', [...m.after, ...(m.afterAny ?? [])].every(a => MISSIONS.some(o => o.id === a))); }
const quickT = Math.max(.6, Math.min(3, (50 - (performance.now() - T0) / 1000) / MISSIONS.length / .12)); for (const def of MISSIONS) { const c0 = cnt(), wrongs = new Set<string>(); try { const d = ACT_BOTS(def); const m = new MissionRun(W, def, d, { bot: true, carry: def.kind === 'finale' ? { designs: ['racer', 'shover', 'boat', 'copter', 'tank'].map(k => BLUE[k].d), order: [0, 1, 2, 3, 4] } : null }); for (let i = 0; i < quickT * 60; i++) { focus(W, m); W.step(); m.step(); W.ev.length = 0; m.ev.length = 0; } wrong(W, m, wrongs); ck(def.id + ' is alive', m.state !== 'lost', m.why); m.dispose(); const c1 = cnt(); ck(def.id + ' tidies up', c1.every((c, i) => c <= c0[i]), `${c0} -> ${c1}`); ck(def.id + ' sane', !wrongs.size, [...wrongs].join()); } catch (e) { ck(def.id + ' runs', false, Fail(e)); } }
mark(`${MISSIONS.length} missions, ${quickT.toFixed(1)} s each`);
// ---- the workshop ceiling: a car that floats up into the spikes loses its balloons and comes back down in one piece
{ const T = await world(), S = T.L.spikes![0]; const d = new BP('floater').fill(-1, 0, -1, 1, 0, 1).p('lawnchair', 0, 1, 0); for (const x of [-1, 1]) d.w('knobbly', 2, 0, x); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) d.p('balloon', x, 1, z); const b = d.done();
  const fly = (x: number, y: number, z: number) => { T.foci = [{ x, z }]; const v = new Vehicle(T, b, x, y, z, 0), n = v.parts.length, y0 = v.pos.y; let peak = y0, pops = 0; for (let i = 0; i < 600; i++) { T.step(); pops += T.ev.filter(e => e.t === 'pop').length; T.ev.length = 0; peak = Math.max(peak, v.pos.y); } const r = { pops, peak, y0, y: v.pos.y, whole: v.parts.filter(p => p.alive && v.att(p)).length === n, health: v.health, lifter: v.lifter }; v.remove(); return r; };
  ck('spikes come out only for balloons', GARAGE.spikes(carFacts(b)) && !GARAGE.spikes(carFacts(BLUE.first.d)));
  const inside = fly(-250, T.height(-250, 140), 140); ck('spiky ceiling pops every balloon', inside.pops === 4 && inside.lifter === 0, `${inside.pops} popped`); ck('popped car falls back down', inside.peak > inside.y0 + 3 && inside.y < inside.y0 + 1, `peak ${inside.peak.toFixed(1)} end ${inside.y.toFixed(1)}`); ck('the drop breaks nothing', inside.whole && inside.health > .99);
  const over = fly(-250, S.top + 20, 148); ck('flying over the workshop is safe', over.pops === 0, `${over.pops} popped`);
  const out = fly(-200, T.height(-200, 100), 100); ck('no ceiling outdoors', out.pops === 0 && out.peak > S.y, `${out.pops} popped, peak ${out.peak.toFixed(1)}`); }
// ---- sound: proper speed when time is, lower when it is not; every recording present and credited
{ const A = new AudioSys(); A.slowmo(0); ck('sound runs at full speed in normal time', A.speed === 1, String(A.speed)); A.slowmo(.7); ck('sound drops in slow motion', Math.abs(A.speed - .3) < 1e-9, String(A.speed));
  const doc = readFileSync('docs/CREDITS.md', 'utf8'); for (const [k, set] of Object.entries(TAPES)) for (const { id } of SLOTS) { const t = set[id]; ck(`${k} ${id} is there and credited`, !!t && existsSync('assets/music/' + t.f) && t.b > t.a && !!LICENCES[t.by] && doc.includes(t.t) && doc.includes(t.u)); } }
console.log(bad ? `${bad} of ${n} checks failed` : `all ${n} checks passed`); process.exit(bad ? 1 : 0);
