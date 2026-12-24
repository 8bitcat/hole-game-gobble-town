// De andra hålen på skärmen: schakt, kant, en mullvad i egen färg och namnskylten ovanför.
import * as T from '../vendor/three.module.js';
import { kantForm, SKEN } from './kanter.js';
import { Mumsa } from './mumsa.js';
import { MAT, HALAR, skenet } from './varld.js';
import { t } from './i18n.js';
const PIL = '<svg viewBox="0 0 24 24"><path d="M4 6l17 6-17 6 4-6z" fill="currentColor" stroke="#3a2a35" stroke-width="2.500" stroke-linejoin="round"/></svg><i></i>';
// hjälm (ljus, mörk, brätte), päls (mörk, ljus, mage) och namnskyltens färg
export const FARGER = [
  { h: ['gul', 'morkgul', 'or'], f: '#ffd75e' }, { h: ['bla', 'morkbla', 'ljusbla'], p: ['#6b5a4a', '#7c6956', '#a08a72'], f: '#8fd0f5' }, { h: ['rod', 'morkrod', 'ljusrod'], p: ['#4b4a5e', '#5a5970', '#7d7c96'], f: '#ff9a80' }, { h: ['gron', 'morkgronbla', 'ljusgronbla'], p: ['#7a5a45', '#8c6a52', '#b38f72'], f: '#7fe0cc' },
  { h: ['rosa', 'morkrosa', 'ljusrosa'], p: ['#5a5560', '#6b6672', '#938d9c'], f: '#ffb0bd' }, { h: ['lila', 'morklila', 'ljuslila'], p: ['#544339', '#675347', '#8b7363'], f: '#d2b5f5' }, { h: ['#f4ead8', '#cdbfa6', 'gra'], p: ['#4e4a49', '#5e5a58', '#827c79'], f: '#ffffff' }, { h: ['lov', 'morkgron', 'ljusgron'], p: ['#6a4a52', '#7b5862', '#a07c86'], f: '#b9e07e' },
];
const mallar = {}, mall = (i) => (mallar[i] ||= new Mumsa(MAT, { huvud: true, hatt: FARGER[i].h, pals: FARGER[i].p }));
export const MINER = ['mumsa-vinka', 'mumsa-jubla', 'mumsa-huvud', 'mumsa-ledsen'];
export class AndraHal {
  constructor(v) {
    this.v = v; this.l = []; this.rot = document.getElementById('halnamn'); this.stl = 0;
    this.ring = new T.Mesh(new T.RingGeometry(1.2, 1.32, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false })); this.ring.renderOrder = 8; this.ring.visible = false; v.g.add(this.ring);
  }
  // skylten vid mitt eget hål: «Du» när ett annat hål är nära, storleken när något var för stort
  egen(dt, R) {
    let nara = 0; for (const a of this.l) if (a.H.lever && Math.hypot(a.H.x - R.x, a.H.z - R.z) < a.H.r + R.r + 5) nara = 1; this.stl = Math.max(0, this.stl - dt); const lever = !(R.jag?.dod > 0), pa = lever && (nara || this.stl > 0) ? 1 : 0; this.o = (this.o || 0) + (pa - (this.o || 0)) * Math.min(1, dt * 9);
    const M = this.ring, r = R.r, e = this.du ||= (() => { const b = document.createElement('u'); this.rot?.append(b); return b; })(); if (!e.isConnected) this.rot?.append(e); M.visible = this.o > .02 && nara > 0 && lever; M.position.set(R.x, .06, R.z); M.scale.setScalar(r * (1 + Math.sin(R.t * 5) * .025)); M.material.opacity = this.o * .95; M.material.color.set('#ffffff'); if (this.ljus && (this.ljus.t -= dt) > 0) { const H = this.ljus.H; M.visible = true; M.position.set(H.x, .06, H.z); M.scale.setScalar(H.r * (1.15 + Math.sin(this.ljus.t * 11) * .16)); M.material.color.set('#ffd75e'); M.material.opacity = 1; }
    e.style.opacity = this.o < .05 ? 0 : this.o; if (this.o < .05) return; const p = this.v.skarm(R.x, 0, R.z + r * 1.45), txt = this.stl > 0 ? t('b.storlek', R.niva) : t('j.du'); if (e._t !== txt) { e._t = txt; e.textContent = txt; e.className = this.stl > 0 ? 'stl' : SKEN[this.v.kantId] ? 'skylt' : ''; } e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,0)`;
  }
  lys(H) { this.ljus = { H, t: 1.7 }; }
  // en min ovanför ett hål i två sekunder
  min(H, v) { this.miner ||= new Map(); const g = this.miner.get(H); g?.e.remove(); const e = document.createElement('div'); e.className = 'min'; e.innerHTML = `<img src="assets/ikon/${MINER[v] || MINER[0]}.png" alt="">`; this.rot?.append(e); this.miner.set(H, { e, t: 2.2 }); }
  minSteg(dt, R) { if (!this.miner) return; for (const [H, m] of this.miner) { const jag = H === R.jag, p = this.v.skarm(jag ? R.x : H.x, 0, (jag ? R.z : H.z) - H.r * 1.35); if ((m.t -= dt) <= 0 || !H.lever) { m.e.remove(); this.miner.delete(H); continue; } m.e.style.display = p.y < 60 || p.x < 0 || p.x > this.v.S.w ? 'none' : ''; m.e.style.transform = `translate(${p.x.toFixed(1)}px,${(p.y - (jag ? 0 : 16)).toFixed(1)}px) translate(-50%,-100%) scale(${Math.min(1, m.t * 5, (2.2 - m.t) * 7 + .2)})`; } }
  // pilen vid skärmkanten mot det närmaste hålet som inte syns
  pilen(R) {
    this.guldpil(R);
    const S = this.v.S, e = this.pi ||= (() => { const b = document.createElement('em'); b.innerHTML = PIL; return b; })(); if (!e.isConnected) this.rot?.append(e); let b = null, bd = 1e9, bp; if (!(R.jag?.dod > 0)) for (const a of this.l) { if (!a.H.lever || (R.jatte ? a.H !== R.jatte : R.van?.(R.jag, a.H))) continue; const d = Math.hypot(a.H.x - R.x, a.H.z - R.z); if (d >= bd) continue; const p = this.v.skarm(a.H.x, 0, a.H.z); if (p.x > -8 && p.x < S.w + 8 && p.y > 60 && p.y < S.h) { bd = d; b = null; continue; } bd = d; b = a; bp = p; }
    e.style.display = b ? '' : 'none'; if (!b) return; void bp; this.kanten(e, R, b.H.x, b.H.z); const n = b.H.niva, f = n > (R.niva || 1) ? 'fara' : ''; if (e._n !== n) { e._n = n; e.lastChild.textContent = n; } if (e.className !== f) e.className = f;
  }
  kanten(e, R, x, z) { const S = this.v.S, m = this.v.skarm(R.x, 0, R.z), v = Math.atan2(z - R.z, x - R.x), c = Math.cos(v), s = Math.sin(v), x0 = 26, x1 = S.w - 26, y0 = 190, y1 = S.h - 190, k = Math.min(c > 0 ? (x1 - m.x) / c : c < 0 ? (x0 - m.x) / c : 1e9, s > 0 ? (y1 - m.y) / s : s < 0 ? (y0 - m.y) / s : 1e9); e.style.transform = `translate(${(m.x + c * k).toFixed(1)}px,${(m.y + s * k).toFixed(1)}px)`; e.firstChild.style.transform = `rotate(${v}rad)`; }
  // guldrushen: en gul pil mot kvarteret i mitten tills man är där
  guldpil(R) { const q = R.bana.mitt; if (!R.rush || R.slut) { if (this.gp) this.gp.style.display = 'none'; return; } const e = this.gp ||= (() => { const b = document.createElement('em'); b.innerHTML = PIL; b.className = 'guld'; return b; })(); if (!e.isConnected) this.rot?.append(e); const p = this.v.skarm(q.x, 0, q.z), S = this.v.S, inne = p.x > 20 && p.x < S.w - 20 && p.y > 150 && p.y < S.h - 120; e.style.display = inne ? 'none' : ''; if (!inne) this.kanten(e, R, q.x, q.z); }
  rensa() { this.gp?.remove(); if (this.miner) { for (const m of this.miner.values()) m.e.remove(); this.miner.clear(); } for (const a of this.l) { this.v.g.remove(a.g); a.e?.remove(); } this.l.length = 0; for (const h of HALAR.value) h.set(0, 0, 0, 0); this.du?.remove(); this.du = null; this.pi?.remove(); this.ring.visible = false; this.o = this.stl = 0; this.topp = null; }
  // halar: alla andra än spelaren (Hal ur hal.js)
  bygg(halar) { this.rensa(); for (const H of halar.slice(0, 7)) { const g = new T.Group(), k = new T.Mesh(kantForm(H.kant), MAT), s = new T.Mesh(this.v.schakt.geometry, this.v.schakt.material), m = mall(H.farg % 8).g.clone(); k.castShadow = k.receiveShadow = true; m.traverse((x) => { x.castShadow = false; }); g.add(k, s, m); if (SKEN[H.kant]) skenet(k, H.kant); this.v.g.add(g); const e = document.createElement('b'); e.style.color = FARGER[H.farg % 8].f; if (SKEN[H.kant]) e.classList.add('skylt'); e.innerHTML = '<i></i><span></span>'; e.lastChild.textContent = H.namn; this.rot?.append(e); this.l.push({ H, g, m, k, e, lx: 0, lz: 0 }); } }
  steg(dt, R) {
    this.egen(dt, R); this.minSteg(dt, R); if (R.halar) this.pilen(R); if (!this.topp || (this.toppT -= dt) < 0) { this.toppT = 1; const q = document.querySelector('.topplista')?.getBoundingClientRect(), m = document.querySelector('.matare')?.getBoundingClientRect(); this.topp = { x: q?.width ? q.left : 1e9, y: q?.width ? q.bottom + 16 : 0, m: (m?.bottom || 0) + 14 }; }
    this.l.forEach((a, i) => {
      const H = a.H, u = HALAR.value[i]; let r = H.r * (1 + Math.sin(H.vax * Math.PI) * .13), x = H.x, z = H.z, snurr = 0;
      if (H.dod > 0) { a.dt = (a.dt || 0) + dt; const f = Math.min(1, a.dt / .8), o = H.dodAv, u = f * f * (3 - 2 * f); r = (H.dr || H.r) * (f >= 1 ? 0 : 1 - u * .82); snurr = u * 9; if (o) { const l = (1 - u) * Math.min(1.1 * o.r, Math.hypot(H.dx - o.x, H.dz - o.z) || .01), v = Math.atan2(H.dz - o.z, H.dx - o.x) + u * 5; x = o.x + Math.cos(v) * l; z = o.z + Math.sin(v) * l; } } else a.dt = 0;
      a.g.visible = r > .02; if (r <= .02) { u.set(0, 0, 0, 0); a.e.style.display = 'none'; return; } a.g.position.set(x, snurr ? .05 + Math.sin(Math.min(1, snurr / 9) * Math.PI) * (H.dr || 1) * .5 : 0, z); a.g.scale.setScalar(r); a.g.rotation.y = snurr; u.set(x, z, snurr ? 0 : r, 0);
      a.k.visible = !(H.skydd > 0 && (R.t * 6) % 1 < .4); const f = Math.min(1, dt * 6); a.lx += (H.vx / 6 - a.lx) * f; a.lz += (H.vz / 6 - a.lz) * f; a.m.scale.setScalar(snurr ? .62 * Math.min(2.2, (H.dr || r) / r) : .62); a.m.position.set(a.lx * .12, snurr ? .1 : -.5 + Math.sin(R.t * 2.4 + i) * .02, -.06 + a.lz * .08); a.m.rotation.set(-.98 - a.lz * .18, a.lx * .45, -a.lx * .1);
      const p = this.v.skarm(x, 0, z - r * 1.35), S = this.v.S, syns = p.x > -40 && p.x < S.w + 40 && p.y > this.topp.m && p.y < S.h + 20 && !(p.y < this.topp.y && p.x > this.topp.x - 70) && !snurr; a.e.style.display = syns ? '' : 'none'; if (syns) { a.e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)`; if (a.n !== H.niva) { a.n = H.niva; a.e.firstChild.textContent = H.niva; } const fa = R.van?.(R.jag, H) && R.lag ? 2 : R.jag && !R.van?.(R.jag, H) && H.niva > R.jag.niva ? 1 : 0; if (a.fa !== fa) { a.fa = fa; a.e.className = ['', 'fara', 'van'][fa]; } }
    });
  }
}
