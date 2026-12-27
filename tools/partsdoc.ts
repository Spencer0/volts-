/** Writes docs/PARTS.md from the game's own data. node tools/run.mjs tools/partsdoc.ts */
import { writeFileSync } from 'node:fs';
import { FAMILIES, MATS, PARTS, PartDef } from '../src/sim/parts';
import { COSMETICS } from '../src/data/text';
import { MISSIONS } from '../src/data/missions';

const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ').trim();
const money = (n: number) => n ? 'ϟ' + n.toLocaleString('en-US') : 'free';
const table = (head: string[], rows: string[][]) => [head, head.map(() => '---'), ...rows].map(r => `| ${r.map(cell).join(' | ')} |`).join('\n') + '\n';

const prize = new Map<string, string>();
for (const m of MISSIONS) for (const id of m.parts ?? []) prize.set(id, `won on "${m.name}" (act ${m.act})`);
const how = (p: PartDef) => p.src === 'start' ? 'yours from the start' : p.src === 'shop' ? `${p.snow ? 'the Winter Annexe' : 'shop'}, ${money(p.price)}` : p.src === 'pickup' ? (p.snow ? 'glowing somewhere in Snowland' : 'glowing somewhere in town') : p.src === 'crate' ? 'floating somewhere hidden' : prize.get(p.id) ?? 'won on a job still being written';

const count = (f: (p: PartDef) => boolean) => PARTS.filter(f).length;
const KINDS: Record<string, string> = { horn: 'Horns', pattern: 'Paint patterns', decal: 'Stickers', bobble: 'Dashboard figures', lawn: 'Lawn ornaments', light: 'Lights', plate: 'Number plates', glow: 'Underglow' };
const title = (k: string) => KINDS[k] ?? k[0].toUpperCase() + k.slice(1);

let o = `# Parts and cosmetics

Made from the game's data by \`node tools/run.mjs tools/partsdoc.ts\`. Do not edit by hand.

${PARTS.length} parts in ${FAMILIES.length} families, ${COSMETICS.length} cosmetics, ${MATS.length} materials. Unlocking a part once gives you as many as you like.

**How you get parts:** ${count(p => p.src === 'start')} are yours from the start, ${count(p => p.src === 'shop')} are sold in the shop, ${count(p => p.src === 'crate')} float at hiding places round town and ${count(p => p.src === 'mission')} are won on jobs. Drive into one and it is yours.

**Stage** is how far the story must be before a part turns up. It rises with main jobs won, and a little with hiding places found:

${table(['Stage', 'Main jobs won, without finds', 'Parts'], [0, 1, 5, 10, 17, 24].map((n, s) => [String(s), n ? String(n) : 'at the start', String(count(p => p.stage === s))]))}
The shop can order a part one stage early for 20% more.
`;
for (const f of FAMILIES) {
  const L = PARTS.filter(p => p.fam === f.id).sort((a, b) => a.stage - b.stage || a.n - b.n);
  o += `\n## ${f.name} (${L.length})\n\n*${f.blurb}.*\n\n` + table(['Part', 'Job', 'Drawback', 'Surprising trick', 'Stage', 'How you get it'], L.map(p => [`**${p.name}**`, p.job, p.draw, p.trick, String(p.stage), how(p)]));
}
o += `\n## Materials (${MATS.length})\n\nBody parts can be made of any material you own.\n\n` + table(['Material', 'What it is like', 'Weight', 'Strength', 'Stage', 'Price'], MATS.map(m => [`**${m.name}**`, m.note, `×${m.mass}`, `×${m.hp}`, String(m.stage), money(m.price)]));
o += `\n## Cosmetics (${COSMETICS.length})\n\nLooks and sounds only. None changes how a vehicle drives.\n`;
for (const k of [...new Set(COSMETICS.map(c => c.kind as string))]) {
  const L = COSMETICS.filter(c => c.kind === k);
  o += `\n### ${title(k)} (${L.length})\n\n` + table(['Name', 'What it is', 'Price'], L.map(c => [`**${c.name}**`, c.desc, money(c.price)]));
}
writeFileSync('docs/PARTS.md', o);
const bad = PARTS.filter(p => !p.job || !p.draw || !p.trick).map(p => p.id);
console.log(`docs/PARTS.md: ${PARTS.length} parts, ${COSMETICS.length} cosmetics, ${count(p => p.src === 'mission' && !prize.has(p.id))} prizes without a job yet${bad.length ? ', missing text: ' + bad.join(' ') : ''}`);
