// Rivalhålen på de vanliga banorna: ett eller två hål som äter av det som blir över, jagar och kan bli jagade.
// De får aldrig ta det spelaren behöver, och de blir aldrig mer än en storlek större än spelaren.
import { Hal, flytta, sjunk, sjunkSteg, tank } from './hal.js';
import { RADIE, PLATS, XP, NIVA_XP, FART, RIVAL, STAD, KANTER } from './balans.js';
import { slump } from './banor.js';
const SPECIAL = new Set(['klocka', 'chili', 'igelkott', 'nyckel']), A = 'Grumpy Greedy Dizzy Wobbly Cheeky Rusty'.split(' '), O = 'Pothole Digger Muncher Gopher Beetle Bucket'.split(' ');
export class Rivaler {
  constructor(R, n) {
    const r = this.slump = slump(R.bana.n * 977 + 3); this.R = R; this.bana = R.bana; this.fysik = R.fysik; this.lugn = RIVAL.lugn; this.atMarg = STAD.atMarg; this.tak = Math.floor(R.saker.length * RIVAL.andel / n); const fria = KANTER.filter((k) => k.stj).map((k) => k.id);
    this.jag = { typ: 'jag', skydd: RIVAL.lugn, dod: 0, get x() { return R.x; }, get z() { return R.z; }, get r() { return R.r; }, get vx() { return R.vx; }, get vz() { return R.vz; }, get niva() { return R.storlek; }, lever: true }; R.jag = this.jag;
    this.l = Array.from({ length: n }, (_, i) => { const h = new Hal({ slot: i + 1, namn: A[Math.floor(r() * A.length)] + ' ' + O[Math.floor(r() * O.length)], kant: fria[Math.floor(r() * fria.length)], farg: 2 + i * 2, skicklig: Math.min(RIVAL.skicklig[1], RIVAL.skicklig[0] + R.bana.n * .004), niva: R.niva }); h.xp = NIVA_XP[h.niva]; h.r = RADIE[h.niva]; this.plats(h, i); return h; }); this.halar = [this.jag, ...this.l];
  }
  get t() { return this.R.t; }
  // så långt från spelaren som det går, innanför kanten och inte i en mur
  plats(h, i = 0) { const g = this.bana.B - 1.6; let b = null, bv = -1; for (const [x, z] of [[-g, -g], [g, -g], [-g, g], [g, g], [0, -g], [g, 0], [-g, 0], [0, g]]) { if (this.bana.sten.some((s) => Math.abs(x - s.x) < s.hx + 1 && Math.abs(z - s.z) < s.hz + 1)) continue; const v = Math.min(Math.hypot(x - this.R.x, z - this.R.z), ...(this.l || []).filter((o) => o !== h).map((o) => Math.hypot(x - o.x, z - o.z))) + i * this.slump(); if (v > bv) { bv = v; b = [x, z]; } } b ||= [-this.R.x, -this.R.z]; h.x = b[0]; h.z = b[1]; h.vx = h.vz = h.sx = h.sz = 0; h.mal = h.jagar = null; }
  // det rivalen får ta: inget som är speciellt, staplat eller guld, och av beställningen bara det som blir över
  far(k) { if (k.guld || k.last || k.ovanpa || k.barn?.length || SPECIAL.has(k.p.id)) return false; const m = this.R.mal.find((q) => q.id === k.p.id); if (!m || m.har >= m.n) return true; let n = 0; for (const o of this.R.saker) if (o.p.id === k.p.id && !o.borta && !o.svald && !o.guld) n++; return n > m.n - m.har + 1; }
  ryms(k, H) { return k.p.k <= H.niva && k.r <= PLATS[H.niva] + .001; }
  vill(H, k) { return H.tagna < this.tak && this.far(k) ? XP[k.p.k] + .4 : 0; }
  steg(dt) {
    const R = this.R; sjunkSteg(R, dt); if (!R.gang || R.slut) return; this.jag.skydd = Math.max(0, this.jag.skydd - dt);
    for (const H of this.l) {
      if (H.dod > 0) { if ((H.dod -= dt) <= 0) { H.dod = 0; H.skydd = 3; H.niva = Math.max(1, Math.min(H.niva, R.niva - 1)); H.xp = NIVA_XP[H.niva]; H.r = RADIE[H.niva] * .3; this.plats(H); } continue; }
      H.skydd = Math.max(0, H.skydd - dt); H.vax = Math.max(0, H.vax - dt * 2.2); H.r += (RADIE[H.niva] - H.r) * Math.min(1, dt * 6); H.tagna ||= 0; tank(this, H, dt); const v = (FART.bas + FART.perStorlek * H.niva) * RIVAL.fart; flytta(H, this.bana, dt, H.sx * v, H.sz * v, R.is);
      if (!(H.vantT > R.t)) for (const k of R.fysik.nara(H.x, H.z, H.r + 1.5)) if (!k.borta && !k.svald && !k.vaken && Math.hypot(k.x - H.x, k.z - H.z) < H.r * .9 && this.ryms(k, H) && this.vill(H, k)) { sjunk(R, k, H); H.tagna++; H.xp += XP[k.p.k] * RIVAL.vaxt; H.vantT = R.t + RIVAL.tugg; while (H.niva < Math.min(8, R.niva + 1, R.bana.stor || 8) && H.xp >= NIVA_XP[H.niva + 1]) { H.niva++; H.vax = 1; } break; }
      const J = this.jag; let d = Math.hypot(H.x - R.x, H.z - R.z); const m = (H.r + R.r) * .94, st = Math.max(H.r, R.r) >= Math.min(H.r, R.r) * STAD.atMarg && H.niva !== R.storlek;
      if (d < m && !st) { const a = d < .01 ? 1 : Math.atan2(H.z - R.z, H.x - R.x), s = (m - d) * Math.min(1, dt * 9), g = this.bana.B - H.r * .35; H.x = Math.max(-g, Math.min(g, H.x + Math.cos(a) * s)); H.z = Math.max(-g, Math.min(g, H.z + Math.sin(a) * s)); d += s; }   // lika stora hål glider isär
      if (H.skydd > 0 || J.skydd > 0) continue;
      if (R.r >= H.r * STAD.atMarg && R.storlek > H.niva && d < R.r * STAD.atNara) { H.dod = RIVAL.bort; H.dodAv = J; H.dx = H.x; H.dz = H.z; H.dr = H.r; R.kvar += RIVAL.vinst; R.vid('atrival', H); R.oka(XP[H.niva]); }
      else if (H.r >= R.r * STAD.atMarg && H.niva > R.storlek && d < H.r * STAD.atNara) { R.kvar = Math.max(.1, R.kvar - RIVAL.tapp); J.skydd = 4; R.x = R.bana.x; R.z = R.bana.z; R.vx = R.vz = 0; H.jagar = null; R.vid('rivalat', H); }
    }
  }
}
