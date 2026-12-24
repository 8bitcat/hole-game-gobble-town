// Delar som flera föremål delar: hjul, ögon, stånd, granar och hus.
import * as T from '../vendor/three.module.js';
const { PI, sin, cos } = Math;
export const varv = (n, f) => { for (let i = 0; i < n; i++) f(i / n * PI * 2, i); };
export const hjul = (A, x, y, z, r, f = 'natt', nav = 'gul', ekrar = 0) => { const s = Math.sign(z) || 1; A.c(f, r, r, .13, 11, x, y - .065, z, PI / 2).c(nav, r * .72, r * .72, .15, 11, x, y - .075, z, PI / 2).c(f, r * .56, r * .56, .16, 11, x, y - .08, z, PI / 2); if (ekrar) varv(ekrar, (a) => A.b(nav, r * .12, r * .66, .03, x + sin(a) * r * .33, y - r * .33 + cos(a) * r * .33, z + s * .08, 0, 0, -a)); A.c(nav, r * .22, r * .26, .2, 8, x, y - .1, z, PI / 2); };
// ögon som tittar längs +z: vit, pupill och en glimt
export const ogon = (A, y, z, d, r = .04) => { for (const s of [-1, 1]) A.s('#241820', r, s * d, y, z, 1, 1.15, .7, 1).s('#ffffff', r * .36, s * d - r * .25, y + r * .45, z + r * .6, 1, 1, 1, 0); };
// ögon på djur som tittar längs +x
export const ogonx = (A, x, y, d, r = .025) => { for (const s of [-1, 1]) A.s('#241820', r, x, y, s * d, .9, 1.15, .9, 1).s('#ffffff', r * .4, x + r * .5, y + r * .5, s * (d + r * .5), 1, 1, 1, 0); };
export const applen = (A, f, r, x, y, z, l = true) => { A.s(f, r, x, y, z, 1, .92, 1, 1); if (l) A.b('mork', r * .16, r * .45, r * .16, x, y + r * .75, z).l('lov', r * .8, r * .45, x, y + r * 1.0, z, x * 9, .5); };
export const kal = (A, r, x, y, z) => { A.s('ljusgron', r, x, y, z, 1, .9, 1, 1); varv(4, (a) => A.l('lov', r * 1.5, r * 1.3, x + cos(a) * r * .35, y - r * .5, z - sin(a) * r * .35, a, .95)); };
// marknadsstånd med randig markis, varor i lådor och en skylt
export const stand = (t1, t2, varor, sno) => (A) => {
  A.b('tr', 2.5, .74, 1.2, 0, .08).b('mork', 2.6, .1, 1.3); for (let i = 0; i < 6; i++) A.b(i % 2 ? 'tr' : 'morktr', .4, .66, .05, -1.05 + i * .42, .12, .61); A.b('ljus', 2.76, .11, 1.46, 0, .83).b(t1, 1.5, .3, .05, 0, .34, .65).b(t2, 1.2, .07, .03, 0, .5, .68).b(t2, .8, .06, .03, 0, .4, .68);
  for (const x of [-1.24, 1.24]) for (const z of [-.72, .72]) A.b('mork', .12, 2.0, .12, x, 0, z);
  for (let i = 0; i < 7; i++) { const f = i % 2 ? t2 : t1, x = -1.215 + i * .405; A.b(f, .4, .08, 1.95, x, 1.98, .02, .16, 0, 0, 1, .02).b(f, .4, .2, .06, x, 1.7, .98, 0, 0, 0, 1, .02).c(f, .2, .2, .06, 8, x, 1.67, .98, PI / 2); }
  A.b('mork', 2.86, .1, .12, 0, 2.17, -.9); for (const [u, x] of [[0, -.86], [1, 0], [2, .86]]) { A.b('morktr', .78, .16, .82, x, .93, .06, .12); for (let i = 0; i < 6; i++) { const f = varor[u % varor.length], X = x - .24 + (i % 3) * .24, Z = -.12 + (i > 2 ? .32 : 0); f === 'lov' ? kal(A, .13, X, 1.13 - (i > 2 ? .04 : 0), Z) : applen(A, f, .135, X, 1.13 - (i > 2 ? .04 : 0), Z, i % 2 === 0); } }
  if (sno) for (let i = 0; i < 7; i++) A.s('sno', .3, -1.15 + i * .38, 2.13, -.15 + (i % 3) * .3, 1.1, .4, 1.3 + (i % 2) * .4, 1); else A.r('gra', .1, .02, .95, 1.62, .4, 0, 0, 8, 4).b('gra', .02, .3, .02, .95, 1.72, .4).c('gra', .16, .1, .05, 8, .95, 1.45, .4);
};
// gran: lager med uddiga grenspetsar
export const gran = (A, h, r, lager, f = 'morkgron', sno) => { A.c('brun', r * .13, r * .18, h * .2, 7); for (let i = 0; i < lager; i++) { const q = 1 - i / (lager + .4), y = h * (.14 + i * .8 / lager), H = h * 1.02 / lager * .92, R = r * q, n = 9 + (lager - i) * 2; A.v(i % 2 ? f : '#35804f', [[R * .55, 0], [R * .92, H * .06], [R * .5, H * .5], [R * .12, H]], n, 0, y, 0, 0, i * .5); varv(n, (a) => { const b = a + i * .5; A.l(i % 2 ? '#4a9c62' : f, R * .42, R * .34, cos(b) * R * .68, y + H * .2, -sin(b) * R * .68, b, -.5); if (sno && (Math.round(a * 9) + i) % 2) A.s('sno', R * .17, cos(b) * R * .78, y + H * .2, -sin(b) * R * .78, 1.3, .5, 1, 0); }); } };
export const krona = (A, l) => l.forEach(([f, r, x, y, z, sy = .92]) => { A.s(f, r, x, y, z, 1, sy, 1, 2); });
// lövklungor som bryter kronans kant
export const lovkant = (A, r, x, y, z, n, l = .34, f = ['#91c75c', 'lov']) => { for (let i = 0; i < n; i++) { const t = Math.acos(1 - 1.35 * (i + .5) / n), a = i * 2.4, R = r * .97; A.l(f[i % f.length], l, l * .7, x + sin(t) * cos(a) * R, y + cos(t) * R * .92, z - sin(t) * sin(a) * R, a, PI / 2 - t - .9); } };
// blomma med kronblad, rakt uppåt
export const blomma = (A, f, x, y, z, r = .1, mitt = 'gul', n = 5) => { varv(n, (a) => A.s(f, r * .55, x + cos(a) * r * .62, y, z + sin(a) * r * .62, 1, .5, 1, 0)); A.s(mitt, r * .42, x, y + r * .2, z, 1, .7, 1, 0); };
// hus: stenfot, putsad vägg med stolpar, tegeltak, dörr med spröjs, fönsterluckor, blomlådor och skorsten
export const hus = ({ vagg = 'vit', tak = ['rod', '#d94c33', '#f06a4c'], w, h, d, dorr = 'gron', luckor = 'gron', stolpe = 'mork', timmer, takkant = 'mork', rader = 5, kol = 7 }) => (A) => {
  const v = h * .56, F = d / 2; A.b('morksten', w + .14, .22, d + .14).b(vagg, w, v - .1, d, 0, .12);
  if (timmer) for (let i = 0; i < 6; i++) A.c(i % 2 ? 'tr' : 'morktr', .16, .16, w + .16, 7, 0, .32 + i * (v - .3) / 6 - w / 2 - .08 + .06, F - .02, 0, 0, PI / 2).c(i % 2 ? 'tr' : 'morktr', .16, .16, d + .1, 7, w / 2 - .04, .32 + i * (v - .3) / 6 - d / 2 + .02, 0, PI / 2).c(i % 2 ? 'tr' : 'morktr', .16, .16, d + .1, 7, -w / 2 + .04, .32 + i * (v - .3) / 6 - d / 2 + .02, 0, PI / 2);
  else { for (const x of [-1, 1]) for (const z of [-1, 1]) A.b(stolpe, .16, v - .08, .16, x * (w / 2 - .03), .18, z * (F - .03)); A.b(stolpe, w + .06, .13, .1, 0, v - .1, F).b(stolpe, .1, v - .1, d, w / 2 + .01, v * .48, 0, 0, 0, 0, 1, 0); for (const s of [-1, 1]) A.b(stolpe, .09, .09, d, s * (w / 2 + .02), v * .52, 0); }
  A.tegel(tak, w + .44, h - v - .08, d + .62, 0, v, 0, timmer ? 'tr' : vagg, rader, kol, takkant).c('is', .2, .2, .08, 9, w / 2 - .1, v + (h - v) * .3, 0, 0, 0, PI / 2);
  A.b('vit', .86, 1.3, .1, 0, .16, F + .02).b(dorr, .68, 1.18, .1, 0, .18, F + .06).b('ljusgul', .4, .34, .04, 0, .88, F + .11).b('vit', .04, .34, .03, 0, .88, F + .13).s('guld', .05, .23, .7, F + .14, 1, 1, 1, 1).b('sten', .95, .12, .4, 0, .02, F + .24).b(tak[0], 1.05, .09, .42, 0, 1.5, F + .2, .3);
  for (const s of [-1, 1]) { const x = s * w * .33; A.fonster(x, v * .42, F + .01, .52, .56, luckor, timmer ? 'ljusgul' : 'is').b('morktr', .7, .16, .2, x, v * .42 - .24, F + .14); for (let i = 0; i < 4; i++) A.s(timmer ? 'sno' : ['rod', 'gul', 'rosa'][i % 3], .085, x - .24 + i * .16, v * .42 - .05, F + .16, 1, 1, 1, 0); }
  A.b('sten', .44, .9, .44, w * .27, h * .68, -d * .16).b('morksten', .54, .12, .54, w * .27, h * .68 + .84, -d * .16).c('natt', .13, .15, .12, 8, w * .27, h * .68 + .93, -d * .16);
};
export function sektor(r1, r2, h, i, y = 0, n = 8) { const g = new T.CylinderGeometry(r2, r1, h, 2, 1, true, i / n * PI * 2, PI * 2 / n); g.translate(0, y + h / 2, 0); return g; }
