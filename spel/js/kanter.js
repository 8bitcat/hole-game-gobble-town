// Hålkanterna: en ring runt hålet med radien 1 som skalas med hålet. 16 utseenden.
import { Form } from './form.js';
const PI = Math.PI, varv = (n, f) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2; f(i, a, Math.cos(a), Math.sin(a)); } };
const steg = (A, farger, n = 16, r = 1.11, b = .24, h = .12) => varv(n, (i, a, c, s) => A.b(farger[i % farger.length], b, h, 2 * r * Math.tan(PI / n) * 1.04, c * r, 0, s * r, 0, -a, 0, .9));
const blomma = (A, f, x, y, z, r = .07) => { for (let i = 0; i < 5; i++) A.s(f, r * .72, x + Math.cos(i * 1.257) * r, y, z + Math.sin(i * 1.257) * r, 1, .6, 1, 0); A.s('gul', r * .55, x, y + r * .35, z, 1, .7, 1, 0); };
export const KANT = {
  jord: (A) => { steg(A, ['#9a6540', '#8b5936', '#a77149'], 18, 1.09, .2, .08); varv(22, (i, a, c, s) => A.s(['#8b5936', '#a77149', '#7b4d2f'][i % 3], .06 + (i * 7 % 5) * .011, c * (1.13 + (i % 3) * .04), .07, s * (1.13 + (i % 3) * .04), 1.2, .8, 1, 0)); },
  kakel: (A) => { steg(A, ['vit', 'gron'], 20, 1.12, .24, .09); A.r('or', 1.25, .035, 0, .05, 0, PI / 2, 0, 24, 4); },
  badring: (A) => { const n = 24; varv(n, (i, a, c, s) => A.c(i % 6 < 3 ? 'rod' : 'vit', .13, .13, .32, 7, c * 1.12, .1, s * 1.12, PI / 2, 0, 0).c(i % 6 < 3 ? 'rod' : 'vit', .01, .13, .001, 7, 0, -9, 0)); },
  pizza: (A) => { steg(A, ['#dd9a4a', '#c9843a'], 18, 1.2, .2, .15); steg(A, ['#ffd35c'], 18, 1.06, .16, .09); varv(9, (i, a, c, s) => { A.c('#c9402c', .075, .075, .05, 7, c * 1.07, .08, s * 1.07); if (i % 2) A.b('lov', .09, .03, .05, Math.cos(a + .3) * 1.06, .09, Math.sin(a + .3) * 1.06, 0, a, 0); }); },
  kugge: (A) => { steg(A, ['#8b95a3', '#7d8794'], 24, 1.1, .2, .13); varv(12, (i, a, c, s) => A.b('#a7b1bd', .16, .15, .19, c * 1.27, 0, s * 1.27, 0, -a, 0, .8).c('#5f6975', .03, .03, .04, 6, c * 1.1, .12, s * 1.1)); },
  stjarn: (A) => { steg(A, ['guld', '#f5b52e'], 20, 1.09, .18, .11); varv(10, (i, a, c, s) => A.lagg(kon(.13, .3), 'guld', c * 1.28, .06, s * 1.28, PI / 2, 0, -a + PI / 2, 1, 1, .5)); },
  krona: (A) => { steg(A, ['guld', '#f0ae2b'], 24, 1.1, .2, .16); varv(8, (i, a, c, s) => A.c('guld', 0, .1, .26, 4, c * 1.13, .15, s * 1.13).s(['rod', 'bla', 'gron', 'lila'][i % 4], .06, c * 1.13, .43, s * 1.13, 1, 1, 1, 0).s('vit', .035, Math.cos(a + .39) * 1.2, .13, Math.sin(a + .39) * 1.2, 1, 1, 1, 0)); },
  blomster: (A) => { steg(A, ['#4f9a4a', 'lov'], 18, 1.1, .2, .08); varv(16, (i, a, c, s) => blomma(A, ['rosa', 'vit', 'rod', 'lila'][i % 4], c * (1.1 + (i % 2) * .07), .12, s * (1.1 + (i % 2) * .07))); },
  munk: (A) => { A.r('#d8934c', 1.13, .15, 0, .06, 0, PI / 2, 0, 24, 8).r('rosa', 1.12, .135, 0, .12, 0, PI / 2, 0, 24, 7); varv(34, (i, a, c, s) => A.b(['gul', 'bla', 'vit', 'gron', 'rod'][i % 5], .035, .03, .1, c * (1.06 + (i * 5 % 4) * .045), .235, s * (1.06 + (i * 5 % 4) * .045), 0, i * 1.7, 0)); },
  brunn: (A) => varv(16, (i, a, c, s) => { A.b(['#b3a696', '#a19484', '#c4b8a8'][i % 3], .22, .16, .4, c * 1.12, 0, s * 1.12, 0, -a, 0, .92); A.b(['#c4b8a8', '#b3a696'][i % 2], .2, .13, .38, Math.cos(a + .196) * 1.12, .16, Math.sin(a + .196) * 1.12, 0, -a - .196, 0, .9); if (i % 5 === 0) A.s('lov', .08, c * 1.22, .2, s * 1.22, 1, .6, 1, 0); }),
  sno: (A) => { steg(A, ['#eaf6fb', '#d8edf6'], 18, 1.1, .22, .08); varv(20, (i, a, c, s) => A.s(['#ffffff', '#e3f2f9'][i % 2], .1 + (i * 3 % 4) * .02, c * (1.12 + (i % 2) * .05), .08, s * (1.12 + (i % 2) * .05), 1.1, .85, 1.1, 1)); },
  ros: (A) => { A.r('morkgron', 1.1, .08, 0, .06, 0, PI / 2, 0, 22, 5); varv(14, (i, a, c, s) => { const x = c * 1.12, z = s * 1.12; A.s('rod', .11, x, .14, z, 1, .8, 1, 1).s('#ff8a78', .06, x, .22, z, 1, .8, 1, 0).b('lov', .14, .03, .07, Math.cos(a + .22) * 1.16, .1, Math.sin(a + .22) * 1.16, 0, -a, .3); }); },
  lava: (A) => varv(15, (i, a, c, s) => { A.s('#40303a', .15 + (i % 3) * .02, c * 1.14, .07, s * 1.14, 1, .8, 1.1, 0).b(['#ff7a2a', '#ffc13b'][i % 2], .22, .06, .1, Math.cos(a + .21) * 1.09, .01, Math.sin(a + .21) * 1.09, 0, -a - .21, 0); }),
  regnbage: (A) => [['#e8593c', 1.33], ['#f7bd3f', 1.26], ['#7fb84e', 1.19], ['#4a93c9', 1.12], ['#8f6fb8', 1.05]].forEach(([f, r], i) => A.r(f, r, .042, 0, .03 + (4 - i) * .028, 0, PI / 2, 0, 28, 5)),
  kaka: (A) => { steg(A, ['#c98a4b', '#d79a5b'], 20, 1.12, .28, .12); varv(15, (i, a, c, s) => A.s('#5a3524', .055, c * (1.05 + (i % 3) * .07), .12, s * (1.05 + (i % 3) * .07), 1, .7, 1, 0)); },
  mane: (A) => { steg(A, ['#cfd3e2', '#bcc1d4'], 22, 1.12, .24, .11); varv(11, (i, a, c, s) => A.c('#8f95ad', .05 + (i % 3) * .012, .06, .015, 7, c * (1.08 + (i % 2) * .08), .11, s * (1.08 + (i % 2) * .08))); varv(5, (i, a, c, s) => A.s('guld', .05, Math.cos(a + .5) * 1.28, .1, Math.sin(a + .5) * 1.28, 1, 1, 1, 0)); },
};
import * as T from '../vendor/three.module.js';
function kon(r, h) { return new T.CylinderGeometry(0, r, h, 4); }
const klara = {}; export const kantForm = (id) => { if (klara[id]) return klara[id]; const A = new Form(); (KANT[id] || KANT.jord)(A); return (klara[id] = A.klar()); };
