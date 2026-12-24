// En match i Storstaden: flera hål i samma stad, två och en halv minut. Ren simulering utan skärm. Mot kompisar går samma kod med ett nät (nat.js):
// var och en räknar sitt eget hål, värdens telefon räknar bottarna, och servern avgör när ett hål äter ett annat.
import { PRYLAR } from './prylar.js';
import { Kropp, Fysik } from './fysik.js';
import { STAD, REB } from './balans.js';
import { Hal, flytta, sjunk, sjunkSteg, tank } from './hal.js';
import { slump } from './banor.js';
const SLAG = { taxi: 'bil', stadsbil: 'bil', buss: 'bil', glassbil: 'bil', trad: 'trad', stortrad: 'trad', liten: 'trad', julgran: 'trad' };
// bottarna i en match, lika på alla telefoner: samma frö ger samma namn, kanter och skicklighet
const A = 'Hungry Speedy Lucky Muddy Sunny Sneaky Happy Mighty Sleepy Bouncy Golden Tiny'.split(' '), O = 'Mole Badger Carrot Apple Pumpkin Teapot Barrel Muffin Turnip Acorn Shovel Lantern'.split(' ');
export function botar(fro, del, n, { reb = 0, latt = 1, kanter = ['jord'], fran = 1, upptagna = [] } = {}) { const r = slump(fro * 13 + 5), [lo, hi] = STAD.delar[del].botar, ut = [], namn = new Set(upptagna); for (let i = 0; i < n; i++) { let x; do x = A[Math.floor(r() * 12)] + ' ' + O[Math.floor(r() * 12)]; while (namn.has(x)); namn.add(x); ut.push({ slot: fran + i, namn: x, kant: kanter[Math.floor(r() * kanter.length)], typ: 'bott', skicklig: Math.min(1, (n > 1 ? lo + (hi - lo) * i / (n - 1) : hi) * latt + reb * STAD.varre) }); } return ut; }
export class Match {
  // spelare: [{ slot, namn, kant, typ: 'jag'|'bott'|'fjarr', skicklig }]; reb = antal pånyttfödelser (bara mot bottar)
  constructor(stad, spelare, { vid = () => {}, nat = null, vard = true, reb = 0, tid = STAD.tid, spoke = null, spela = false } = {}) {
    this.bana = stad; this.vid = vid; this.nat = nat; this.vard = vard; this.kvar = this.full = tid; this.t = 0; this.slut = null; this.gang = true; this.svalda = 0; this.atMarg = STAD.atMarg; this.lugn = 12; this.slump = slump(stad.fro * 31 + 7); this.sjunker = []; this.magnet = this.storre = 0; this.mal = []; this.start = reb && !nat ? REB.start(reb) : 1; this.vaxt = reb && !nat ? 1 + REB.vaxt(reb) : 1;
    this.saker = stad.saker.map((s, i) => { const k = new Kropp(PRYLAR[s.id], s.x, s.z, s.vr); k.i = i; k.hem = s; return k; }); this.borta = []; this.fysik = new Fysik(this.saker); this.fysik.vidSvald = (k) => this.svalj(k); this.fysik.vidDuns = (k, v) => this.vid('duns', { k, v });
    const st = this.startplatser(spelare.length); this.halar = spelare.map((s, i) => { const h = new Hal({ ...s, x: st[i][0], z: st[i][1] }); h.niva = h.typ === 'jag' ? this.start : 1; h.xp = STAD.niva[h.niva]; h.r = STAD.radie[h.niva]; h.skydd = STAD.skydd + 2; h.tx = h.x; h.tz = h.z; return h; }); this.jag = this.halar.find((h) => h.typ === 'jag') || this.halar[0]; this.ny = new Map(); this.sandT = 0;
    const q = stad.mitt; for (const k of this.saker) if (Math.abs(k.x - q.x) < q.h && Math.abs(k.z - q.z) < q.h) k.gu = 1; this.rush = false; this.lag = this.halar.some((h) => h.lag); this.antal = {}; this.spoke = spoke ? { p: spoke, i: 0 } : null; this.band = spela && !nat ? { p: [], t: 0, at: [] } : null;
    const J = this.jatte = this.halar.find((h) => h.jatte) || null; if (J) { J.niva = STAD.jatte.niva; J.xp = STAD.niva[J.niva]; J.r = STAD.radie[J.niva]; const f = [...stad.starter].sort((a, b) => Math.hypot(b[0] - this.jag.x, b[1] - this.jag.z) - Math.hypot(a[0] - this.jag.x, a[1] - this.jag.z))[0]; J.x = f[0]; J.z = f[1]; J.skydd = 0; this.jliv = 1; this.jbas = this.halar.reduce((a, h) => a + (h === J ? 0 : h.xp), 0); }
  }
  // alla börjar runt en korsning mitt i staden, med minst två andra hål i bild; samma platser på alla telefoner
  startplatser(n) { const v = (p) => Math.abs(p[0]) + Math.abs(p[1]), l = this.bana.starter, m = Math.min(...l.map(v)), lika = l.filter((p) => v(p) < m + .1), c = lika[this.bana.fro % lika.length]; return STAD.start.slice(0, n).map((p) => [c[0] + p[0], c[1] + p[1]]); }
  // samma namn som i Runda, så att ritningen och tummen fungerar likadant
  get x() { return this.jag.x; } get z() { return this.jag.z; } get r() { return this.jag.r; } get vx() { return this.jag.vx; } get vz() { return this.jag.vz; } get niva() { return this.jag.niva; } get storlek() { return this.jag.niva; }
  get andel() { return andel(this.jag); }
  get plats() { return this.stallning().indexOf(this.jag) + 1; }
  stallning() { return this.halar.filter((h) => !h.jatte).sort((a, b) => b.xp - a.xp || a.slot - b.slot); }
  // lagens poäng: [mitt lag, det andra]
  lagpoang() { const l = this.jag.lag, s = [0, 0]; for (const h of this.halar) s[h.lag === l ? 0 : 1] += h.xp; return s; }
  // de sista sekunderna blir kvarteret i mitten till guld: allt där är tillbaka och ger dubbelt
  rusha() { this.rush = true; for (const k of this.saker) if (k.gu) { if (k.borta) this.ater(k); k.rord = 1; k.in = Math.min(k.in ?? 1, .3); } this.borta = this.borta.filter((b) => b.k.borta); this.vid('rush'); }
  // jätten: ju mer gruppen äter, desto närmare är den att krympa
  jattekoll() { const J = this.jatte; if (this.jliv <= 0) return; let s = -this.jbas; for (const h of this.halar) if (h !== J) s += h.xp; this.jliv = Math.max(0, Math.min(this.jliv, 1 - s / STAD.jatte.mal[this.bana.del])); if (this.jliv <= 0) { J.xp = STAD.niva[STAD.jatte.liten]; this.vaxer(J); J.mal = J.jagar = null; this.vid('jattesmall', J); } }
  styr(x, z) { const l = Math.hypot(x, z), H = this.jag; H.sx = l > 1 ? x / l : x; H.sz = l > 1 ? z / l : z; }
  rusa(H = this.jag) { if (H.rusVila > 0 || !H.lever || this.slut) return false; H.rus = STAD.rus.tid; H.rusVila = STAD.rus.vila; if (H === this.jag) { this.rakna('rusa'); this.vid('rus', H); } return true; }
  ryms(k, H = this.jag) { return k.p.k <= H.niva && k.r <= STAD.plats[H.niva] + .001; }
  vill(H, k) { const v = STAD.xp[k.p.k]; return Math.min(v, STAD.xp[H.niva] * 1.5) + .4; }
  steg(dt) {
    if (this.slut) { this.fysik.steg(dt); sjunkSteg(this, dt); return; } this.t += dt; this.kvar = Math.max(0, this.kvar - dt); if (!this.rush && this.kvar <= STAD.rush.tid && !this.jatte) this.rusha(); if (this.jatte) this.jattekoll();
    if (this.spoke) { const S = this.spoke, H = this.halar.find((h) => h.typ === 'spoke'); while (S.i < S.p.length && S.p[S.i][0] <= this.t) this.fran([[H.slot, ...S.p[S.i++].slice(1)]]); } if (this.band && (this.band.t -= dt) <= 0) this.bandet();
    for (const H of this.halar) this.hal(H, dt); this.moten(); this.igen(); this.fysik.steg(dt); sjunkSteg(this, dt); if (this.nat) this.sand(dt);
    if (this.kvar <= 0) { if (this.band) this.bandet(); this.slut = 'klar'; if (this.nat) this.sand(0, true); this.vid('slut'); }
  }
  // spelar in mitt hål, så att en kompis kan möta det senare
  bandet() { const B = this.band, H = this.jag, q = (v) => Math.round(v * 10) / 10, p = [q(this.t), q(H.x), q(H.z), q(H.vx), q(H.vz), Math.round(H.xp), H.lever ? H.skydd > 0 ? 2 : 1 : 0]; if (B.at.length) p.push(B.at); B.at = []; B.t += STAD.spoke; B.p.push(p); }
  rakna(vad, n = 1) { this.antal[vad] = (this.antal[vad] || 0) + n; }
  egen(H) { return H.typ === 'jag' || (H.typ === 'bott' && this.vard); }
  hal(H, dt) {
    if (H.dod > 0) { if ((H.dod -= dt) <= 0) { H.dod = 0; if (this.egen(H)) this.upp(H); else H.dod = .001; } return; }
    H.skydd = Math.max(0, H.skydd - dt); H.rus = Math.max(0, H.rus - dt); H.rusVila = Math.max(0, H.rusVila - dt); H.vax = Math.max(0, H.vax - dt * 2.2); const g = STAD.radie[H.niva]; H.r += (g - H.r) * Math.min(1, dt * 6);
    if (!this.egen(H)) { const f = Math.min(1, dt * 9), x = H.x, z = H.z; if (Math.hypot(H.tx - H.x, H.tz - H.z) > 25) { H.x = H.tx; H.z = H.tz; } else { H.tx += (H.tvx || 0) * dt; H.tz += (H.tvz || 0) * dt; H.x += (H.tx - H.x) * f; H.z += (H.tz - H.z) * f; } H.vx = (H.x - x) / dt; H.vz = (H.z - z) / dt; return; }
    if (H.typ === 'bott') { H.villRusa = 0; tank(this, H, dt); if (H.villRusa && H.skicklig > .4) this.rusa(H); }
    const v = STAD.fart(H.niva) * (H.rus > 0 ? STAD.rus.k : 1) * (H.typ === 'bott' ? .8 + H.skicklig * .2 : 1) * (H.jatte && this.jliv > 0 ? STAD.jatte.fart : 1), [ux, uz] = flytta(H, this.bana, dt, H.sx * v, H.sz * v), F = this.fysik.hal, jag = H === this.jag; this.isar(H, dt); if (jag) { F.x = H.x; F.z = H.z; F.r = H.r; F.vx = ux; F.vz = uz; }
    for (const k of this.fysik.nara(H.x, H.z, H.r + 2.6)) {
      if (k.borta || k.svald) continue; const dx = H.x - k.x, dz = H.z - k.z, d2 = dx * dx + dz * dz, n = H.r + .3 + k.r * .25; if (d2 > n * n) continue; const d = Math.sqrt(d2), ryms = this.ryms(k, H);
      if (!ryms) { if (jag) { k.ryms = false; if (!(k.skaktT > this.t - .7)) this.vid('stor', k); k.skaktT = this.t; k.skakar = 1; } continue; }
      if (jag && k.p.k > H.niva - 4 && this.fysik.vakna.length < 46) { k.ryms = true; if (d < H.r * (k.klot ? 1 : .98) + (k.klot ? 0 : k.r * .25) && !k.vaken) this.fysik.vack(k); } else if (d < H.r * .92 && (jag || !(H.vantT > this.t))) { sjunk(this, k, H); this.fick(H, k); if (!jag) H.vantT = this.t + STAD.tugg(H.skicklig) * (.5 + .1 * k.p.k); }
    }
  }
  // två hål som inte kan äta varandra glider isär i stället för att ligga på varandra
  isar(H, dt) { for (const o of this.halar) { if (o === H || !o.lever) continue; const dx = H.x - o.x, dz = H.z - o.z, d = Math.hypot(dx, dz), m = (H.r + o.r) * .94; if (d >= m || !this.van(H, o) && H.niva !== o.niva && Math.max(H.r, o.r) >= Math.min(H.r, o.r) * STAD.atMarg) continue; const s = (m - d) * Math.min(1, dt * 9) * (this.egen(o) ? .5 : 1), g = this.bana.B - H.r * .35, a = d < .01 ? H.slot * 2.1 : Math.atan2(dz, dx); H.x = Math.max(-g, Math.min(g, H.x + Math.cos(a) * s)); H.z = Math.max(-g, Math.min(g, H.z + Math.sin(a) * s)); } }
  // två hål som inte äter varandra: samma lag, eller alla utom jätten i jättematchen
  van(a, b) { return this.lag && a.lag === b.lag || !!this.jatte && !a.jatte && !b.jatte; }
  svalj(k) { this.fick(this.jag, k); }
  // småsaker växer ut igen, så att även den som är liten har något att äta
  igen() { const b = this.borta[0], G = STAD.igen; if (!b || b.t > this.t) return; this.borta.shift(); const k = b.k, h = k.hem; if (!k.borta || this.halar.some((o) => Math.hypot(o.x - h.x, o.z - h.z) < o.r + G.nara)) { b.t = this.t + 4; this.borta.push(b); return; } this.ater(k); }
  ater(k) { const h = k.hem; k.x = h.x; k.z = h.z; k.y = k.h / 2; k.qx = k.qz = 0; k.qy = Math.sin(h.vr / 2); k.qw = Math.cos(h.vr / 2); k.vx = k.vy = k.vz = k.wx = k.wy = k.wz = 0; k.borta = k.svald = k.vaken = false; k.faller = null; k.kil = k.lugn = 0; k.rord = 1; k.in = 0; this.fysik.in(k); }
  fick(H, k) {
    H.tagna = (H.tagna || 0) + 1; const gu = this.rush && k.gu; if (k.p.k <= STAD.igen.klass) this.borta.push({ k, t: this.t + STAD.igen.tid }); if (!H.jatte) H.xp += STAD.xp[k.p.k] * (gu ? STAD.rush.ggr : 1) * (H === this.jag ? this.vaxt : H.typ === 'bott' ? STAD.bott(H.skicklig) : 1); if (H === this.jag) { this.svalda++; if (this.band) this.band.at.push(k.i); this.rakna('sak'); if (gu) this.rakna('guld'); const v = SLAG[k.p.id] || (k.p.k >= 8 ? 'hus' : 0); if (v) this.rakna(v); this.vid('at', k); } if (this.nat && this.egen(H)) { if (!this.ny.has(H.slot)) this.ny.set(H.slot, []); this.ny.get(H.slot).push(k.i); } this.vaxer(H);
  }
  vaxer(H) { while (H.niva < STAD.max && H.xp >= STAD.niva[H.niva + 1]) { H.niva++; H.vax = 1; if (H === this.jag) this.vid('vaxer', H.niva); } while (H.niva > 1 && H.xp < STAD.niva[H.niva]) H.niva--; }
  // hål som möts: det större äter det mindre
  moten() {
    for (const a of this.halar) { if (!a.lever || a.skydd > 0 || !this.egen(a) && a.typ !== 'spoke') continue; for (const b of this.halar) { if (a === b || !b.lever || b.skydd > 0 || a.r < b.r * STAD.atMarg || a.niva <= b.niva || this.van(a, b)) continue; if (Math.hypot(a.x - b.x, a.z - b.z) > a.r * STAD.atNara) continue; if (this.nat) { if (!(b.fragad > this.t - 1)) { b.fragad = this.t; this.nat.at(b.slot, a.slot); } } else this.uppaten(b, a); } }
  }
  uppaten(b, a) {
    if (!b.lever) return; const v = Math.max(STAD.minst, Math.round(b.xp * STAD.vinst)); a.atna++; b.aten = (b.aten || 0) + 1; if (this.egen(a) && !a.jatte) { a.xp += v; this.vaxer(a); } if (this.egen(b)) b.xp = Math.round(b.xp * (1 - STAD.tapp)); b.dod = b.jatte ? 1e9 : STAD.bort; if (b.jatte) this.kvar = Math.min(this.kvar, 2.2); b.dodAv = a; b.sx = b.sz = b.rus = 0; b.jagar = b.mal = null; b.dx = b.x; b.dz = b.z; b.dr = b.r; this.vaxer(b); this.vid('uppaten', { b, a, v });
  }
  upp(H) { // tillbaka på en korsning långt från större hål
    let b = null, bv = -1; for (const [x, z] of this.bana.starter) { let v = 60; for (const o of this.halar) if (o !== H && o.lever) v = Math.min(v, Math.hypot(o.x - x, o.z - z) - o.r); v += this.slump() * 12; if (v > bv) { bv = v; b = [x, z]; } } H.x = H.tx = b[0]; H.z = H.tz = b[1]; H.vx = H.vz = 0; H.skydd = STAD.skydd; H.r = STAD.radie[H.niva] * .3; if (H === this.jag) this.vid('tillbaka');
  }
  // ---------- nätet ----------
  paket(H) { const a = this.ny.get(H.slot); this.ny.delete(H.slot); const q = (v) => Math.round(v * 100) / 100, p = [H.slot, q(H.x), q(H.z), q(H.vx), q(H.vz), Math.round(H.xp), H.lever ? H.skydd > 0 ? 2 : 1 : 0]; if (a?.length) p.push(a); return p; }
  sand(dt, nu) { this.sandT -= dt; if (this.sandT > 0 && !nu) return; this.sandT = .16; this.nat.lage(this.halar.filter((h) => this.egen(h)).map((h) => this.paket(h))); }
  // andras lägen
  fran(l) { for (const [slot, x, z, vx, vz, xp, lever, at] of l) { const H = this.halar.find((h) => h.slot === slot); if (!H || this.egen(H)) continue; if (H.dod > 0 && lever) { H.dod = 0; H.x = x; H.z = z; H.r = STAD.radie[H.niva] * .3; } H.tx = x; H.tz = z; H.tvx = vx; H.tvz = vz; H.xp = xp; H.skydd = lever === 2 ? .5 : 0; this.vaxer(H); if (at) for (const i of at) { const k = this.saker[i]; if (k && !k.svald && !k.borta) { sjunk(this, k, H); if (k.p.k <= STAD.igen.klass) this.borta.push({ k, t: this.t + STAD.igen.tid }); } } } }
  franAt(v, s) { const b = this.halar.find((h) => h.slot === v), a = this.halar.find((h) => h.slot === s); if (b && a) this.uppaten(b, a); }
  // någon tappade kontakten: hålet blir en bott som värden styr
  lamnat(slot, vard) { this.vard = vard; const H = this.halar.find((h) => h.slot === slot); if (H && H.typ === 'fjarr') { H.typ = 'bott'; H.skicklig = .5; if (H.dod > 0) H.dod = Math.max(H.dod, .1); } }
}
export const andel = (H) => (H.niva >= STAD.max ? 1 : (H.xp - STAD.niva[H.niva]) / (STAD.niva[H.niva + 1] - STAD.niva[H.niva]));
