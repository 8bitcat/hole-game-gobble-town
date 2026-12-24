// Banorna ritas ur ett frö: samma nummer ger alltid samma bana. Tiderna i tider.js är provspelade av tools/bot.mjs.
import { PRYLAR, iVarld, bred, hojd, GULD, VARELSE } from './prylar.js';
import { VARLDAR, PER_VARLD, SISTA, XP, NIVA_XP, NYHET_VID, tidsfaktor } from './balans.js';
import { TIDER, TIDER_DAG } from './tider.js';
export const slump = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// det nya i varje värld: bana 1, 5, 9, 13 och 17. Något som har öppnats kan komma tillbaka i alla senare banor.
export const NYHETER = { marknad: ['varld', 'klocka', 'djur', 'sten', 'chili'], kok: ['varld', 'stapel', 'djur', 'igelkott', 'natt'], tradgard: ['varld', 'hack', 'djur', 'nyckel', 'regn'], hamn: ['varld', 'dimma', 'djur', 'band', 'storm'], leksak: ['varld', 'tag', 'djur', 'studs', 'jatte'], vinter: ['varld', 'is', 'djur', 'sno', 'norrsken'] };
export const varldFor = (n) => Math.floor((Math.min(n, SISTA) - 1) / PER_VARLD);
export const nyhetVid = (n) => { if (n > SISTA) return null; const i = NYHET_VID.indexOf((n - 1) % PER_VARLD); return i < 0 ? null : NYHETER[VARLDAR[varldFor(n)]][i]; };
const maxStorlek = (n) => { const v = (n - 1) % PER_VARLD; return n <= PER_VARLD ? [3, 3, 4, 4, 5, 4, 5, 5, 6, 6, 5, 6, 6, 7, 7, 6, 7, 7, 7, 8][v] : [5, 5, 6, 6, 7, 5, 6, 6, 7, 8, 6, 6, 7, 7, 8, 6, 7, 7, 8, 8][v]; };

function drag(n) { // vilka vändningar banan har
  const w = varldFor(n), v = (n - 1) % PER_VARLD, egna = NYHETER[VARLDAR[w]], ut = new Set(), r = slump(n * 97 + 5);
  const ny = nyhetVid(n); if (ny && ny !== 'varld') ut.add(ny);
  for (let i = 1; i < 5; i++) if (v > NYHET_VID[i] && r() < .38) ut.add(egna[i]);
  if ((w > 0 || v > 4) && r() < .5) ut.add('klocka'); if (w > 0 && r() < .3) ut.add('sten'); if (w > 0 && r() < .3) ut.add('chili'); if (w > 1 && r() < .22) ut.add('igelkott'); if (w > 2 && r() < .2) ut.add('nyckel');
  return ut;
}
export function rita({ fro, w, stor, vand, antalMal = 3, svar = false, guld = null, spegel = false, start = 1 }) {
  const r = slump(fro), V = VARLDAR[w], B = 5.6 + stor * 1.32, saker = [], sten = [], lista = (k) => iVarld(V, k), ta = (l) => l[Math.floor(r() * l.length)], har = (x) => vand.has(x), ringar = [];
  if (har('jatte')) start = Math.max(start, 3); if (har('tag')) ringar.push(B * .62); if (har('band')) ringar.push(B * .42);
  const sx = 0, sz = B * .5, fri = (x, z, rad, marg = .16) => {
    if (Math.abs(x) > B - rad * .8 - .25 || Math.abs(z) > B - rad * .8 - .25 || Math.hypot(x - sx, z - sz) < rad + .95) return false;
    for (const g of ringar) if (Math.abs(Math.hypot(x, z) - g) < rad + .72) return false;
    for (const s of saker) if (!s.pa && Math.hypot(s.x - x, s.z - z) < s.rad + rad + marg) return false;
    for (const s of sten) if (Math.abs(x - s.x) < s.hx + rad + .55 && Math.abs(z - s.z) < s.hz + rad + .55) return false; return true;
  };
  const lagg = (id, x, z, vr = 0, mer = {}) => { const s = { id, x, z, vr, rad: bred(PRYLAR[id]), ...mer }; saker.push(s); return s; };
  if (har('sten') || har('hack')) for (let i = 0, n = 2 + Math.floor(stor / 3); i < n; i++) for (let f = 0; f < 30; f++) { const ligg = r() < .5, l = 1 + r() * 1.3, x = (r() * 2 - 1) * (B - 3.4), z = (r() * 2 - 1) * (B - 3.4), hx = ligg ? l : .5, hz = ligg ? .5 : l; if (Math.hypot(x - sx, z - sz) < l + 2.6 || sten.some((s) => Math.abs(s.x - x) < s.hx + hx + 2.6 && Math.abs(s.z - z) < s.hz + hz + 2.6)) continue; sten.push({ x, z, hx, hz }); break; }
  // stora saker först, runt kanten och vända mot mitten; hur många behövs för att hålet ska kunna växa?
  const antal = Array(9).fill(0); let xp = 0;
  for (let k = 1; k < stor; k++) { const mal = NIVA_XP[k + 1] * (svar ? 1.45 : 1.7); while (xp < mal) { antal[k]++; xp += XP[k]; } }
  antal[1] = Math.round(antal[1] * (start > 1 ? .8 : 1.5) + 4); antal[2] += 2; antal[stor] = stor > 6 ? 2 : 3;
  for (let k = 8; k >= 3; k--) { const ids = lista(k).slice(); if (ids.length > 2) ids.splice(Math.floor(r() * ids.length), 1); let grupp = null;
    for (let i = 0; i < antal[k]; i++) { const id = ids[i % ids.length], rad = bred(PRYLAR[id]);
      for (let f = 0; f < 70; f++) { let x, z, vr; const kant = k > 5 && f < 45;
        if (grupp && k < 6 && f < 25 && r() < .7) { const a = r() * 6.283; x = grupp.x + Math.cos(a) * (grupp.rad + rad + .25); z = grupp.z + Math.sin(a) * (grupp.rad + rad + .25); vr = grupp.vr; }
        else if (kant) { const u = r() * 2 - 1, sida = Math.floor(r() * 4), dj = B - rad - .3 - r() * 1.6; [x, z] = [[u * B, -dj], [-dj, u * B], [dj, u * B], [u * B, -dj]][sida]; vr = [0, Math.PI / 2, -Math.PI / 2, 0][sida]; }
        else { x = (r() * 2 - 1) * B; z = (r() * 2 - 1) * B; vr = Math.floor(r() * 4) * Math.PI / 2 + (r() - .5) * .5; }
        if (fri(x, z, rad, k > 5 ? .3 : .16)) { grupp = lagg(id, x, z, vr); break; } } } }
  // små saker i mönster: rader, ringar och rutor
  for (const k of [2, 1]) { const ids = lista(k); let kvar = antal[k], v = 0;
    if (k === 1) for (let i = 0; i < 4; i++) { const a = -2.2 + i * .42; lagg(ids[0], sx + Math.cos(a) * 1.75, sz + Math.sin(a) * 1.75, r() * 6); kvar--; }
    while (kvar > 0 && v++ < 160) { const id = ids[v % ids.length], rad = bred(PRYLAR[id]), steg = rad * 2 + .24, n = Math.min(kvar, 3 + Math.floor(r() * 4)), cx = (r() * 2 - 1) * B, cz = (r() * 2 - 1) * B, m = Math.floor(r() * 3), a = Math.floor(r() * 4) * Math.PI / 4;
      for (let i = 0; i < n; i++) { const [px, pz] = m === 0 ? [Math.cos(a) * i * steg, Math.sin(a) * i * steg] : m === 1 ? [Math.cos(i / n * 6.283) * steg * n / 5.5, Math.sin(i / n * 6.283) * steg * n / 5.5] : [(i % 2) * steg, Math.floor(i / 2) * steg]; if (fri(cx + px, cz + pz, rad)) { lagg(id, cx + px, cz + pz, m === 1 ? -i / n * 6.283 : a + (r() - .5) * .4); kvar--; } } } }
  // staplar: något litet eller likadant ovanpå
  const st = har('stapel') ? .6 : w || svar ? .22 : .12;
  for (const s of [...saker]) { const p = PRYLAR[s.id]; if (p.form === 's' || p.k < 2 || p.k > 4 || r() > st) continue; const barn = p.k < 4 && r() < .5 ? s.id : ta(lista(1)); let y = hojd(p); const lager = har('stapel') && barn === s.id && r() < .5 ? 2 : 1; for (let i = 0; i < lager; i++) { const q = PRYLAR[barn]; saker.push({ id: barn, x: s.x, z: s.z, vr: s.vr + (r() - .5) * .3, y: y + hojd(q) / 2, rad: bred(q), pa: s }); y += hojd(q); } }
  // vändningar
  const enstaka = (id, n, mer = {}) => { for (let i = 0; i < n; i++) for (let f = 0; f < 60; f++) { const x = (r() * 2 - 1) * (B - .6), z = (r() * 2 - 1) * (B - .6); if (fri(x, z, bred(PRYLAR[id]) + .1)) { lagg(id, x, z, r() * 6, mer); break; } } };
  if (har('klocka')) enstaka('klocka', 1 + Math.floor(stor / 4)); if (har('chili')) enstaka('chili', 2 + Math.floor(stor / 2)); if (har('igelkott')) enstaka('igelkott', 2 + Math.floor(stor / 4)); if (har('nyckel')) { enstaka('nyckel', 1); enstaka('kista', 1, { last: true }); }
  const gar = (id, cx, cz, cr, fas, fart) => lagg(id, cx + Math.cos(fas) * cr, cz + Math.sin(fas) * cr, 0, { gar: { cx, cz, r: cr, fas, fart }, pa: null, fritt: true }), hall = () => (r() < .5 ? -1 : 1);
  if (har('tag')) gar('lok', 0, 0, B * .62, r() * 6.283, 1.9 * hall());
  if (har('band')) for (let i = 0, f = r() * 6.283, h = hall(); i < 4; i++) gar('tina', 0, 0, B * .42, f + i * 1.571, 1.3 * h);
  if (har('djur')) for (let i = 0; i < 3 + Math.floor(stor / 2); i++) { const cr = 1 + r() * 1.6; gar(VARELSE[V], (r() * 2 - 1) * (B - cr - .8), (r() * 2 - 1) * (B - cr - .8), cr, r() * 6.283, (.8 + r() * .7) * hall()); }
  if (guld) enstaka(guld, 1, { guld: true });
  // beställningen
  const raknat = {}; for (const s of saker) if (!s.guld && !['chili', 'igelkott', 'klocka', 'nyckel'].includes(s.id)) raknat[s.id] = (raknat[s.id] || 0) + 1;
  const kl = (k) => Object.keys(raknat).filter((id) => PRYLAR[id].k === k && PRYLAR[id].varld !== 'alla').sort((a, b) => raknat[b] - raknat[a]), mal = [], in_ = (id, andel, minst = 1) => { if (id && raknat[id] && !mal.some((m) => m.id === id)) mal.push({ id, n: Math.max(minst, Math.min(raknat[id], Math.round(raknat[id] * andel))) }); };
  const hart = svar ? .92 : .8; in_(kl(1)[Math.floor(r() * Math.min(2, kl(1).length))], hart, 3); in_(ta(kl(Math.max(2, Math.min(4, stor - 2))).length ? kl(Math.max(2, Math.min(4, stor - 2))) : kl(2)), hart);
  if (antalMal > 3 && stor > 4) in_(kl(stor - 1)[0], .7); if (raknat[VARELSE[V]] > 1) in_(VARELSE[V], .75); else if (har('nyckel') && raknat.kista && raknat.kista < 2 && saker.some((s) => s.id === 'nyckel')) in_('kista', 1);
  in_(kl(stor)[0] || kl(stor - 1)[0], 1);
  if (spegel) { for (const s of saker) { s.x = -s.x; s.vr = -s.vr; if (s.gar) { s.gar.cx = -s.gar.cx; s.gar.fas = Math.PI - s.gar.fas; s.gar.fart = -s.gar.fart; } } for (const s of sten) s.x = -s.x; }
  return { w, varld: V, B, stor, start, saker, sten, ringar, mal: mal.slice(0, 4), vand, x: sx, z: sz };
}
export const arSvar = (n) => n % 5 === 0;
export function bana(n) {
  const bas = n <= SISTA ? n : SISTA - 59 + ((n - SISTA - 1) % 60), v = (bas - 1) % PER_VARLD, w = varldFor(bas), g = [5, 11, 17].indexOf(v);
  const b = rita({ fro: bas * 7919 + 11, w, stor: maxStorlek(bas), vand: drag(bas), antalMal: bas < 5 ? 3 : arSvar(bas) ? 4 : 3 + (bas % 2), svar: arSvar(bas), guld: g >= 0 && n <= SISTA ? GULD[VARLDAR[w]][g] : null, spegel: n > SISTA && Math.floor((n - SISTA - 1) / 60) % 2 === 0 });
  b.n = n; b.tid = Math.round((TIDER[bas - 1] || 60) * tidsfaktor(bas) / 5) * 5; return b;
}
export const dagNr = (t = Date.now()) => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
export const DAGAR = 60;
export function dagens(nr = dagNr()) {
  const i = ((nr % DAGAR) + DAGAR) % DAGAR, w = i % 6, egna = NYHETER[VARLDAR[w]], b = rita({ fro: 500009 + i * 131, w, stor: 5 + i % 3, vand: new Set(['klocka', egna[1 + i % 4]]), antalMal: 4 });
  b.dag = nr; b.tid = Math.round((TIDER_DAG[i] || 60) * 1.9 / 5) * 5; return b;
}
// veckans vändning: fem banor med samma egenhet, ny varje måndag
export const VECKOR = ['jatte', 'natt', 'flykt', 'raket'];
export const veckoNr = (t = Date.now()) => Math.floor((dagNr(t) + 3) / 7);
export function veckans(nr, i) {
  const slag = VECKOR[((nr % 4) + 4) % 4], j = ((nr * 5 + i) % DAGAR + DAGAR) % DAGAR, b = dagens(j); b.dag = null; b.vecka = slag; b.tid += 10;
  if (slag === 'jatte') { b.start = 3; b.tid -= 10; b.vand.add('jatte'); } if (slag === 'natt') b.vand.add('natt'); if (slag === 'raket') b.vand.add('raket');
  if (slag === 'flykt') for (const s of b.saker) if (!s.pa && !s.gar && PRYLAR[s.id].k === 1 && Math.abs(s.x) < b.B - 1.6 && Math.abs(s.z) < b.B - 1.6 && (s.x * 7 + s.z * 3) % 1 > -.4) s.gar = { cx: s.x, cz: s.z, r: .7, fas: s.x, fart: 1 };
  return b;
}
