// Mullvaden Mumsa: gul hjälm med pannlampa, rosa nos, stora händer och hängselbyxor. Byggd av delar så att hon kan gå, vinka, gräva och jubla.
import * as T from '../vendor/three.module.js';
import { Form } from './form.js';
const PI = Math.PI, del = (f, mat) => { const m = new T.Mesh(f.klar(), mat); m.castShadow = true; return m; }, P = '#5f4958', P2 = '#6d5565', L = '#87697a', N = '#f28d9c';
// hand med fyra klor och en rosa trampdyna; pekar nedåt (k = 1) eller framåt i hålet
const hand = (A, y, z, k = 1) => { A.s(N, .19, 0, y, z, 1.12, .8, 1.05, 2).s('ljusrosa', .1, 0, y - .03 * k, z + .13, 1.1, .8, .5, 1); for (let i = 0; i < 4; i++) { const u = (i - 1.5) / 1.5; A.c('vit', .012, .036, .15, 6, u * .13, y - .15 - (1 - u * u) * .03, z + .13, -.9, 0, u * -.25); } return A; };
export class Mumsa {
  constructor(mat, { huvud = false } = {}) {
    const g = this.g = new T.Group(), H = this.huvud = new T.Group(), A = new Form();
    A.s(P, .62, 0, 0, 0, 1, .92, .95, 3).s(L, .37, 0, -.15, .37, 1.14, .76, .9, 2).s(P2, .3, 0, .22, .3, 1.2, .8, .7, 2);
    A.s(N, .15, 0, -.03, .74, 1.2, .9, .9, 2).s('ljusrosa', .05, -.05, .03, .855, 1.4, .8, .5, 1); for (const s of [-1, 1]) A.s('#b8546a', .03, s * .055, -.075, .855, 1, 1, .5, 1);
    // öron, kinder, leende och två tänder
    for (const s of [-1, 1]) { A.s(P, .15, s * .57, .08, -.06, .55, 1, .9, 2).s(N, .09, s * .615, .08, -.03, .4, 1, .9, 1).s('#ee9dab', .105, s * .42, -.14, .4, 1, .68, .45, 1); for (let i = 0; i < 4; i++) A.b('#3d2a38', .062, .024, .02, s * (.035 + i * .052), -.312 + i * i * .009, .688 - i * .022, -.2, s * .2, s * (.05 + i * .13), 1, 0); A.b('vit', .075, .13, .045, s * .041, -.44, .665, .12, 0, 0, .92, .012); }
    A.b('#3d2a38', .02, .1, .02, 0, -.29, .705, 0, 0, 0, 1, 0); for (let i = 0; i < 5; i++) A.l(P2, .2, .1, (i - 2) * .07, -.42 - (i % 2) * .02, .44, -PI / 2 + (i - 2) * .3, -1.0);
    H.add(del(A, mat));
    // ögonen sitter löst så att de kan titta och blinka
    this.ogon = [-1, 1].map((s) => { const o = new T.Group(); o.add(del(new Form().s('#ffffff', .142, 0, 0, 0, 1, 1.2, .6, 2), mat)); const p = del(new Form().s('#6b3f2a', .098, 0, 0, .042, 1, 1.12, .5, 2).s('#241820', .074, 0, 0, .066, 1, 1.15, .55, 2).s('#ffffff', .032, -.032, .05, .1, 1, 1, .7, 1).s('#ffffff', .014, .03, -.035, .108, 1, 1, .7, 0), mat); o.add(p); o.pupill = p; o.position.set(s * .215, .12, .5); H.add(o); return o; });
    this.hjalm = del(new Form().v('gul', [[.52, .24], [.54, .33], [.47, .5], [.32, .64], [.12, .71], [.02, .715]], 16, 0, 0, -.03).b('morkgul', .13, .07, .74, 0, .665, -.05, 0, 0, 0, .7).b('morkgul', .1, .3, .06, 0, .4, -.53, .5).v('or', [[.53, .24], [.73, .22], [.75, .255], [.72, .29], [.5, .31]], 18, 0, 0, .02).c('mork', .545, .55, .05, 16, 0, .3, -.03)
      .c('gra', .165, .185, .13, 13, 0, .43, .43, PI / 2).c('stal', .135, .15, .06, 13, 0, .465, .5, PI / 2).c('#fff6c8', .115, .12, .05, 12, 0, .47, .525, PI / 2, 0, 0, .8).s('#ffffff', .03, -.04, .545, .55, 1.3, 1, .5, 0), mat); this.hjalm.position.set(0, .06, -.03); this.hjalm.rotation.x = -.13; H.add(this.hjalm);
    for (const s of [-1, 1]) { const m = del(new Form().b('#d8bcc6', .3, .013, .013, s * .3, -.1, .6, 0, 0, s * .14).b('#d8bcc6', .3, .013, .013, s * .31, -.155, .6, 0, 0, s * .02).b('#d8bcc6', .27, .013, .013, s * .3, -.21, .58, 0, 0, s * -.1), mat); m.castShadow = false; H.add(m); }
    g.add(H); if (huvud) { this.armar = this.tassar(mat, g, .62, -.28, .46); return; }
    H.position.y = 1.32;
    const K = new Form(), S = '#ffe08a'; K.s(P, .56, 0, .68, 0, 1, 1.05, .92, 3).s(L, .3, 0, .95, .33, 1.1, .7, .6, 2).v('gron', [[.44, .24], [.54, .3], [.575, .46], [.56, .62], [.54, .66]], 16).r('morkgronbla', .55, .028, 0, .65, 0, PI / 2, 0, 16, 5);
    K.b('gron', .58, .38, .09, 0, .62, .47, -.14, 0, 0, .94).b('morkgronbla', .34, .22, .05, 0, .64, .535, -.14, 0, 0, 1, .02).b(S, .3, .014, .02, 0, .82, .555, 0, 0, 0, 1, 0); for (let i = 0; i < 5; i++) K.b(S, .035, .012, .012, -.22 + i * .11, .96, .485, 0, 0, 0, 1, 0);
    // en liten morot sticker upp ur fickan
    K.c('or', .045, .02, .12, 7, .08, .82, .565, -.1, 0, -.15).l('lov', .1, .05, .09, .93, .56, .4, 1.1).l('lov', .1, .05, .09, .93, .56, 2.6, 1.1);
    for (const s of [-1, 1]) K.b('gron', .1, .54, .06, s * .25, .78, .4, -.5).b('gron', .1, .5, .06, s * .24, .72, -.44, .45).c('guld', .052, .055, .04, 9, s * .23, .93, .485, PI / 2 - .14).b('morkgronbla', .16, .18, .05, s * .44, .36, .34, 0, s * .9, 0, 1, .02).b('ljusgronbla', .14, .14, .04, s * .3, .3, -.42, 0, 0, s * .15, 1, .015);
    K.s(L, .1, 0, .42, -.58, .75, .75, 1.6, 1); this.kropp = del(K, mat); g.add(this.kropp);
    this.armar = [-1, 1].map((s) => { const a = new T.Group(); a.add(del(hand(new Form().v(P, [[.13, -.44], [.155, -.3], [.165, -.12], [.13, 0], [.02, .05]], 11).c(P2, .15, .14, .07, 11, 0, -.42, 0), -.5, .05), mat)); a.position.set(s * .53, .96, .06); a.rotation.z = s * .35; g.add(a); return a; });
    this.ben = [-1, 1].map((s) => { const b = new T.Group(); b.add(del(new Form().c('gron', .18, .19, .22, 11, 0, -.2, 0).c('ljusgronbla', .2, .2, .06, 11, 0, -.2, 0).b('mork', .28, .12, .46, 0, -.27, .08, 0, 0, 0, .84, .04).s('mork', .14, 0, -.18, .2, 1, .7, 1, 1).b('brun', .3, .045, .48, 0, -.31, .08, 0, 0, 0, 1, .012).b(S, .15, .02, .02, 0, -.13, .24, 0, 0, 0, 1, 0).b(S, .15, .02, .02, 0, -.15, .29, 0, 0, 0, 1, 0), mat)); b.position.set(s * .25, .3, 0); g.add(b); return b; });
  }
  tassar(mat, g, x, y, z) { return [-1, 1].map((s) => { const a = new T.Group(), f = new Form().s(N, .2, 0, 0, 0, 1.15, .6, 1, 2).s('ljusrosa', .1, 0, .1, -.02, 1.1, .4, 1, 1); for (let i = 0; i < 4; i++) { const u = (i - 1.5) / 1.5; f.c('vit', .012, .038, .17, 6, u * .15, -.06, .2 - u * u * .03, 1.35, 0, u * -.3); } a.add(del(f, mat)); a.position.set(s * x, y, z); g.add(a); return a; }); }
  titta(x, y) { for (const o of this.ogon) o.pupill.position.set(Math.max(-1, Math.min(1, x)) * .045, Math.max(-1, Math.min(1, y)) * .05, .03); }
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
