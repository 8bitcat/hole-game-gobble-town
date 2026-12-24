// En runda: hålet, beställningen, klockan och hjälpmedlen. Ren simulering utan skärm: ny Runda(bana, upp), styr(x, z), steg(dt).
import { PRYLAR } from './prylar.js';
import { Kropp, Fysik } from './fysik.js';
import { Rivaler } from './rival.js';
import { rivaler, RADIE, PLATS, XP, NIVA_XP, FART, KLOCKA, CHILI, KRYMP, HJALP, STJARNGRANS, FORTSATT, UPPG } from './balans.js';
export class Runda {
  constructor(bana, upp = {}, vid = () => {}) {
    this.bana = bana; this.vid = vid; this.v = { fart: 1 + (upp.fart | 0) * UPPG.fart.v, sug: (upp.sug | 0) * UPPG.sug.v, tid: (upp.tid | 0) * UPPG.tid.v };
    this.full = bana.tid + this.v.tid; this.kvar = this.full; this.t = 0; this.slut = null; this.gang = false; this.fortsatt = false; this.svalda = 0; this.fynd = null; this.lista = {};
    this.mal = bana.mal.map((m) => ({ ...m, har: 0 }));
    this.x = bana.x; this.z = bana.z; this.vx = this.vz = 0; this.sx = this.sz = 0; this.niva = bana.start || 1; this.xp = NIVA_XP[this.niva]; this.magnet = 0; this.storre = 0; this.krympt = 0; this.r = RADIE[this.niva]; this.svit = 0; this.svitT = 0;
    const par = new Map(); this.saker = bana.saker.map((s) => { const k = new Kropp(PRYLAR[s.id], s.x, s.z, s.vr, s.y); k.guld = !!s.guld; k.last = !!s.last; k.gar = s.gar ? { ...s.gar } : null; par.set(s, k); if (s.pa) { k.ovanpa = par.get(s.pa); (k.ovanpa.barn ||= []).push(k); } return k; });
    this.fysik = new Fysik(this.saker.filter((k) => !k.ovanpa)); for (const k of this.saker) if (k.ovanpa) this.fysik.in(k);
    this.fysik.vidSvald = (k) => this.svalj(k); this.fysik.vidDuns = (k, v) => this.vid('duns', { k, v }); this.is = bana.vand.has('is') ? 1.9 : bana.vand.has('regn') ? 5.5 : 13; this.vind = bana.vand.has('storm') ? 1 : 0; this.sken = bana.vand.has('norrsken') ? 6 : 0; if (bana.vand.has('studs')) this.fysik.studs = .62; this.raket = bana.vand.has('raket') ? 1.6 : 1;
    const rn = bana.n && !bana.vecka && !bana.dag ? rivaler(bana.n) : 0; this.sjunker = []; this.rival = rn ? new Rivaler(this, rn) : null;
  }
  get storlek() { return Math.min(8, Math.max(1, this.niva + (this.storre > 0 ? HJALP.storre.steg : 0) - (this.krympt > 0 ? 1 : 0))); }
  get andel() { return this.niva >= 8 ? 1 : (this.xp - NIVA_XP[this.niva]) / (NIVA_XP[this.niva + 1] - NIVA_XP[this.niva]); }
  get fart() { return (FART.bas + FART.perStorlek * this.storlek) * this.v.fart * this.raket; }
  ryms(k) { return !k.last && k.p.k <= this.storlek && k.r <= PLATS[this.storlek] + .001; }
  styr(x, z) { const l = Math.hypot(x, z); this.sx = l > 1 ? x / l : x; this.sz = l > 1 ? z / l : z; if (l > .05) this.gang = true; }
  steg(dt) {
    if (this.slut) { if (this.slut === 'klar') this.rorHal(dt, 0, 0); this.fysik.steg(dt); return; }
    if (this.gang) { this.t += dt; this.kvar -= dt; }
    for (const k of ['magnet', 'storre', 'krympt']) if (this[k] > 0) { this[k] = Math.max(0, this[k] - dt); if (!this[k]) this.vid('over', k); }
    if (this.svitT > 0 && (this.svitT -= dt) <= 0) this.svit = 0;
    if (this.sken && this.gang && (this.sken -= dt) <= 0) { this.sken = 11; this.magnet = Math.max(this.magnet, 2.5); this.vid('sken'); }   // norrskenet drar till sig saker var elfte sekund
    const by = this.vind && this.gang ? Math.max(0, Math.sin(this.t * .8)) * .9 : 0; this.by = by;   // stormbyar knuffar hålet åt sidan
    this.rorHal(dt, this.sx * this.fart + by, this.sz * this.fart); this.ga(dt); this.kann(dt); this.fysik.steg(dt); if (this.rival) this.rival.steg(dt);
    if (!this.slut && this.kvar <= 0) { this.kvar = 0; this.slut = 'tid'; this.vid('slut', this.saknas()); }
  }
  rorHal(dt, mx, mz) {
    const f = 1 - Math.exp(-dt * this.is); this.vx += (mx - this.vx) * f; this.vz += (mz - this.vz) * f;
    let x = this.x + this.vx * dt, z = this.z + this.vz * dt; const g = this.bana.B - this.r * .35; x = Math.max(-g, Math.min(g, x)); z = Math.max(-g, Math.min(g, z));
    for (const s of this.bana.sten) { const m = Math.min(.75, this.r * .8), dx = x - s.x, dz = z - s.z, ox = s.hx + m - Math.abs(dx), oz = s.hz + m - Math.abs(dz); if (ox > 0 && oz > 0) { if (ox < oz) x = s.x + Math.sign(dx || 1) * (s.hx + m); else z = s.z + Math.sign(dz || 1) * (s.hz + m); } }
    const H = this.fysik.hal; H.vx = (x - this.x) / dt; H.vz = (z - this.z) / dt; this.x = H.x = x; this.z = H.z = z; this.r += (RADIE[this.storlek] - this.r) * Math.min(1, dt * 7); H.r = this.r;
  }
  ga(dt) { for (const k of this.saker) { const g = k.gar; if (!g || k.vaken || k.borta) continue; g.fas += g.fart / g.r * dt; const x = g.cx + Math.cos(g.fas) * g.r, z = g.cz + Math.sin(g.fas) * g.r, v = Math.atan2(-(z - k.z), x - k.x); k.x = x; k.z = z; k.qy = Math.sin(v / 2); k.qw = Math.cos(v / 2); this.fysik.flytta(k); } }
  kann(dt) {
    const drar = this.magnet > 0 ? HJALP.magnet.radie : this.v.sug * 1.4, plats = PLATS[this.storlek];
    for (const k of this.fysik.nara(this.x, this.z, this.r + 2.4 + drar)) {
      if (k.borta || k.svald) continue; const dx = this.x - k.x, dz = this.z - k.z, d = Math.hypot(dx, dz) || 1e-6; k.ryms = this.ryms(k);
      if (k.ovanpa) { if (d < this.r * .9 && k.ovanpa.ryms !== true && (k.ovanpa.skak += dt * .5) > .35) { k.ovanpa.skak = 0; this.fysik.vack(k); const a = this.t * 7 + k.x; k.vx = Math.cos(a) * 1.7; k.vz = Math.sin(a) * 1.7; k.vy = 3.2; } continue; }
      if (k.ryms) {
        if (d < this.r * (k.klot ? 1 : .98) + (k.klot ? 0 : k.r * .25) && !k.vaken) { this.fysik.vack(k); k.gar = null; }
        if (drar > 0 && d < this.r + k.r + drar && d > this.r * .5 && !k.last && !['chili', 'igelkott'].includes(k.p.id)) { const s = (this.magnet > 0 ? 34 : 15) * dt * (1 - d / (this.r + k.r + drar)) + (this.magnet > 0 ? 6 * dt : 0); this.fysik.vack(k); k.gar = null; k.vx += dx / d * s; k.vz += dz / d * s; if (k.y < k.h * .6) k.vy += (this.magnet > 0 ? 8 : 0) * dt; }
      } else if (d < this.r + .2) { if (!(k.skaktT > this.t - .7)) this.vid('stor', k); k.skaktT = this.t; k.skakar = 1; }
    }
  }
  svalj(k) {
    if (this.slut === 'tid') return; const id = k.p.id; this.svalda++;
    if (id === 'klocka') { this.kvar += KLOCKA; this.vid('klocka', k); return; } if (id === 'chili') { this.kvar = Math.max(.1, this.kvar - CHILI); this.vid('chili', k); return; }
    if (id === 'igelkott') { this.krympt = KRYMP; this.vid('krymp', k); return; } if (id === 'nyckel') { for (const s of this.saker) s.last = false; this.vid('nyckel', k); return; }
    if (k.guld) { this.fynd = id; this.vid('guld', k); return; }
    this.svit++; this.svitT = 1.1; this.lista[id] = (this.lista[id] || 0) + 1; const m = this.mal.find((q) => q.id === id && q.har < q.n); if (m) m.har++; this.vid('svald', { k, m, svit: this.svit });
    this.oka(XP[k.p.k]);
    if (m && m.har >= m.n) this.vid('malklart', m);
    if (!this.slut && this.mal.every((q) => q.har >= q.n)) { this.slut = 'klar'; const a = this.kvar / this.full; this.stj = a >= STJARNGRANS[0] ? 3 : a >= STJARNGRANS[1] ? 2 : 1; this.vid('klar', this.stj); }
  }
  oka(xp) { this.xp += xp; while (this.niva < 8 && this.xp >= NIVA_XP[this.niva + 1]) { this.niva++; this.vid('vaxer', this.niva); } }
  hjalp(slag) { if (this.slut || !this.gang || (slag !== 'tid' && this[slag] > 0)) return false; if (slag === 'tid') this.kvar += HJALP.tid.sek; else this[slag] = HJALP[slag].tid; return true; }
  saknas() { return this.mal.filter((m) => m.har < m.n).map((m) => ({ id: m.id, n: m.n - m.har })); }
  mer() { if (this.slut !== 'tid' || this.fortsatt) return false; this.fortsatt = true; this.slut = null; this.kvar = FORTSATT.sek; return true; }
}
