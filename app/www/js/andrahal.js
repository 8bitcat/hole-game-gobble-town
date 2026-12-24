// De andra hålen på skärmen: schakt, kant, en mullvad i egen färg och namnskylten ovanför.
import * as T from '../vendor/three.module.js';
import { kantForm } from './kanter.js';
import { Mumsa } from './mumsa.js';
import { MAT, HALAR } from './varld.js';
// hjälm (ljus, mörk, brätte), päls (mörk, ljus, mage) och namnskyltens färg
export const FARGER = [
  { h: ['gul', 'morkgul', 'or'], f: '#ffd75e' }, { h: ['bla', 'morkbla', 'ljusbla'], p: ['#6b5a4a', '#7c6956', '#a08a72'], f: '#8fd0f5' }, { h: ['rod', 'morkrod', 'ljusrod'], p: ['#4b4a5e', '#5a5970', '#7d7c96'], f: '#ff9a80' }, { h: ['gron', 'morkgronbla', 'ljusgronbla'], p: ['#7a5a45', '#8c6a52', '#b38f72'], f: '#7fe0cc' },
  { h: ['rosa', 'morkrosa', 'ljusrosa'], p: ['#5a5560', '#6b6672', '#938d9c'], f: '#ffb0bd' }, { h: ['lila', 'morklila', 'ljuslila'], p: ['#544339', '#675347', '#8b7363'], f: '#d2b5f5' }, { h: ['#f4ead8', '#cdbfa6', 'gra'], p: ['#4e4a49', '#5e5a58', '#827c79'], f: '#ffffff' }, { h: ['lov', 'morkgron', 'ljusgron'], p: ['#6a4a52', '#7b5862', '#a07c86'], f: '#b9e07e' },
];
const mallar = {}, mall = (i) => (mallar[i] ||= new Mumsa(MAT, { huvud: true, hatt: FARGER[i].h, pals: FARGER[i].p }));
export class AndraHal {
  constructor(v) { this.v = v; this.l = []; this.rot = document.getElementById('halnamn'); }
  rensa() { for (const a of this.l) { this.v.g.remove(a.g); a.e?.remove(); } this.l.length = 0; for (const h of HALAR.value) h.set(0, 0, 0, 0); }
  // halar: alla andra än spelaren (Hal ur hal.js)
  bygg(halar) { this.rensa(); for (const H of halar.slice(0, 7)) { const g = new T.Group(), k = new T.Mesh(kantForm(H.kant), MAT), s = new T.Mesh(this.v.schakt.geometry, this.v.schakt.material), m = mall(H.farg % 8).g.clone(); k.castShadow = k.receiveShadow = true; m.traverse((x) => { x.castShadow = false; }); g.add(k, s, m); this.v.g.add(g); const e = document.createElement('b'); e.style.color = FARGER[H.farg % 8].f; e.innerHTML = '<i></i><span></span>'; e.lastChild.textContent = H.namn; this.rot?.append(e); this.l.push({ H, g, m, k, e, lx: 0, lz: 0 }); } }
  steg(dt, R) {
    this.l.forEach((a, i) => {
      const H = a.H, u = HALAR.value[i]; let r = H.r * (1 + Math.sin(H.vax * Math.PI) * .13), x = H.x, z = H.z;
      if (H.dod > 0) { a.dt = (a.dt || 0) + dt; const f = Math.min(1, a.dt / .45), o = H.dodAv; r = (H.dr || H.r) * (1 - f); if (o) { x = H.dx + (o.x - H.dx) * f; z = H.dz + (o.z - H.dz) * f; } } else a.dt = 0;
      a.g.visible = r > .02; if (r <= .02) { u.set(0, 0, 0, 0); a.e.style.display = 'none'; return; } a.g.position.set(x, 0, z); a.g.scale.setScalar(r); u.set(x, z, r, 0);
      a.k.visible = !(H.skydd > 0 && (R.t * 6) % 1 < .4); const f = Math.min(1, dt * 6); a.lx += (H.vx / 6 - a.lx) * f; a.lz += (H.vz / 6 - a.lz) * f; a.m.scale.setScalar(.62); a.m.position.set(a.lx * .12, -.5 + Math.sin(R.t * 2.4 + i) * .02, -.06 + a.lz * .08); a.m.rotation.set(-.98 - a.lz * .18, a.lx * .45, -a.lx * .1);
      const p = this.v.skarm(x, 0, z - r * 1.35), S = this.v.S, syns = p.x > -40 && p.x < S.w + 40 && p.y > 40 && p.y < S.h + 20; a.e.style.display = syns ? '' : 'none'; if (syns) { a.e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)`; if (a.n !== H.niva) { a.n = H.niva; a.e.firstChild.textContent = H.niva; } const fa = R.jag ? H.niva > R.jag.niva : 0; if (a.fa !== fa) { a.fa = fa; a.e.className = fa ? 'fara' : ''; } }
    });
  }
}
