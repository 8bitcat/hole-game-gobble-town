// Mullvaden Mumsa: gul hjälm med pannlampa, rosa nos, stora händer och hängselbyxor. Byggd av delar så att hon kan gå, vinka, gräva och jubla.
import * as T from '../vendor/three.module.js';
import { Form } from './form.js';
const PI = Math.PI, del = (f, mat) => { const m = new T.Mesh(f.klar(), mat); m.castShadow = true; return m; };
export class Mumsa {
  constructor(mat, { huvud = false } = {}) {
    const g = this.g = new T.Group(), P = '#5b4654', L = '#7a6070', H = this.huvud = new T.Group();
    H.add(del(new Form().s(P, .62, 0, 0, 0, 1, .92, .95, 2).s(L, .36, 0, -.14, .38, 1.12, .78, .9, 1).s('rosa', .15, 0, -.03, .74, 1.15, .9, .9, 1).b('vit', .17, .16, .05, 0, -.44, .62, .2)
      .s('#f0a8b0', .11, -.4, -.12, .38, 1, .7, .5, 1).s('#f0a8b0', .11, .4, -.12, .38, 1, .7, .5, 1), mat));
    // ögonen sitter löst så att de kan titta och blinka
    this.ogon = [-1, 1].map((s) => { const o = new T.Group(); o.add(del(new Form().s('vit', .135, 0, 0, 0, 1, 1.2, .6, 1), mat)); const p = del(new Form().s('#241820', .085, 0, 0, .05, 1, 1.15, .6, 1).s('vit', .028, -.03, .05, .1, 1, 1, 1, 0), mat); o.add(p); o.pupill = p; o.position.set(s * .215, .12, .5); H.add(o); return o; });
    this.hjalm = del(new Form().c('gul', .2, .5, .2, 9, 0, .5, -.03).c('gul', .5, .64, .22, 9, 0, .29, -.03).c('or', .76, .78, .07, 9, 0, .24, .04).b('or', .12, .1, 1.05, 0, .62, -.05, 0, 0, 0, .7).c('gra', .15, .17, .14, 8, 0, .47, .42, PI / 2).c('#fff6c8', .12, .12, .05, 8, 0, .47, .52, PI / 2), mat); H.add(this.hjalm);
    for (const s of [-1, 1]) { const m = del(new Form().b('#caa9b4', .3, .015, .015, s * .3, -.1, .6, 0, 0, s * .12).b('#caa9b4', .28, .015, .015, s * .3, -.17, .6, 0, 0, s * -.06), mat); m.castShadow = false; H.add(m); }
    g.add(H); if (huvud) { this.armar = this.tassar(mat, g, .62, -.28, .46); return; }
    H.position.y = 1.32;
    this.kropp = del(new Form().s(P, .56, 0, .68, 0, 1, 1.05, .92, 2).c('gron', .5, .56, .42, 9, 0, .26, 0).b('gron', .56, .36, .1, 0, .62, .46, -.14).b('#2f8475', .3, .2, .06, 0, .64, .54, -.14).s('gul', .05, -.2, .94, .5, 1, 1, 1, 0).s('gul', .05, .2, .94, .5, 1, 1, 1, 0).b('gron', .09, .5, .06, -.24, .78, .4, -.5).b('gron', .09, .5, .06, .24, .78, .4, -.5).s(L, .1, 0, .4, -.56, .8, .8, 1.5, 0), mat); g.add(this.kropp);
    this.armar = [-1, 1].map((s) => { const a = new T.Group(); a.add(del(new Form().c(P, .13, .15, .42, 7, 0, -.42, 0).s('rosa', .19, 0, -.5, .05, 1.1, .8, 1.1, 1).b('vit', .05, .05, .13, -.1, -.58, .2).b('vit', .05, .05, .13, 0, -.58, .23).b('vit', .05, .05, .13, .1, -.58, .2), mat)); a.position.set(s * .53, .96, .06); a.rotation.z = s * .35; g.add(a); return a; });
    this.ben = [-1, 1].map((s) => { const b = new T.Group(); b.add(del(new Form().c('gron', .17, .2, .22, 7, 0, -.2, 0).b('mork', .28, .14, .44, 0, -.3, .08, 0, 0, 0, .8), mat)); b.position.set(s * .25, .3, 0); g.add(b); return b; });
  }
  tassar(mat, g, x, y, z) { return [-1, 1].map((s) => { const a = new T.Group(); a.add(del(new Form().s('rosa', .2, 0, 0, 0, 1.15, .6, 1, 1).b('vit', .06, .05, .15, -.11, 0, .15).b('vit', .06, .05, .15, 0, 0, .18).b('vit', .06, .05, .15, .11, 0, .15), mat)); a.position.set(s * x, y, z); g.add(a); return a; }); }
  titta(x, y) { for (const o of this.ogon) o.pupill.position.set(Math.max(-1, Math.min(1, x)) * .055, Math.max(-1, Math.min(1, y)) * .06, .03); }
  // lage: sta | ga | vinka | jubla | grav
  rora(t, lage = 'sta', takt = 1) {
    const b = Math.sin(t * .9 + 1) > .985 || (t * .37) % 1 > .975; for (const o of this.ogon) o.scale.y += ((b ? .08 : 1) - o.scale.y) * .45;
    if (!this.kropp) return; const s = Math.sin(t * 9 * takt), H = this.huvud, [v, h] = this.armar, [bv, bh] = this.ben;
    H.rotation.set(0, 0, 0); H.position.y = 1.32 + Math.sin(t * 2.2) * .02; this.kropp.scale.y = 1 + Math.sin(t * 2.2) * .012; this.g.position.y = this.y0 || 0; bv.rotation.x = bh.rotation.x = 0; v.rotation.set(0, 0, -.35); h.rotation.set(0, 0, .35);
    if (lage === 'ga') { bv.rotation.x = s * .7; bh.rotation.x = -s * .7; v.rotation.x = -s * .8; h.rotation.x = s * .8; H.rotation.z = s * .05; this.g.position.y += Math.abs(s) * .07; }
    else if (lage === 'vinka') { h.rotation.z = 2.55 + Math.sin(t * 9) * .3; H.rotation.z = -.1; }
    else if (lage === 'jubla') { const j = Math.abs(Math.sin(t * 6)); this.g.position.y += j * .32; v.rotation.z = -2.6 - j * .2; h.rotation.z = 2.6 + j * .2; H.rotation.x = -.15; }
    else if (lage === 'grav') { v.rotation.x = -1.3 + Math.sin(t * 10) * .6; h.rotation.x = -1.3 - Math.sin(t * 10) * .6; H.rotation.x = .16 + Math.sin(t * 10) * .04; }
    else { H.rotation.y = Math.sin(t * .6) * .22; H.rotation.z = Math.sin(t * .8) * .03; }
  }
}
