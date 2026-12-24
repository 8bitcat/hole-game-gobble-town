// Marken i Storstaden: gator med linjer och övergångsställen, trottoarer och kvarter med gräs, plattor eller kajplank. En enda form.
import * as T from '../vendor/three.module.js';
import { F } from './form.js';
import { slump } from './banor.js';
import { RUTA, GATA, HK } from './stad.js';
const fg = new T.Color();
export function gorStadMark(b) {
  const pt = [], fa = [], r = slump(b.fro + 5), B = b.B, Y = B + 170;
  const tri = (x1, z1, x2, z2, x3, z3, f, y, l) => { if ((z2 - z1) * (x3 - x1) - (x2 - x1) * (z3 - z1) < 0) { [x2, z2, x3, z3] = [x3, z3, x2, z2]; } pt.push(x1, y, z1, x2, y, z2, x3, y, z3); fg.set(F[f] || f); for (let i = 0; i < 3; i++) fa.push(fg.r * l, fg.g * l, fg.b * l); };
  const fyr = (x, z, x2, z2, f, y = 0, l = 1) => { tri(x, z, x, z2, x2, z2, f, y, l); tri(x, z, x2, z2, x2, z, f, y, l); }, ring = (x, z, k, m, f, y, l = 1, ojamn = 0) => { const R = Array.from({ length: m }, () => k * (1 - ojamn * r())); for (let i = 0; i < m; i++) { const u = i / m * 6.2832, w = (i + 1) / m * 6.2832; tri(x, z, x + Math.cos(u) * R[i], z + Math.sin(u) * R[i], x + Math.cos(w) * R[(i + 1) % m], z + Math.sin(w) * R[(i + 1) % m], f, y, l); } };
  // utanför: ängar i mjuka fält
  for (const [x, z, x2, z2] of [[-Y, -Y, Y, -B], [-Y, B, Y, Y], [-Y, -B, -B, B], [B, -B, Y, B]]) fyr(x, z, x2, z2, '#9fce66', -.05); for (let i = 0; i < 90; i++) { const s = Math.floor(r() * 4), u = (r() * 2 - 1) * (B + 60), d = B + 9 + r() * 70, [x, z] = [[u, -d], [-d, u], [d, u], [u, d]][s]; ring(x, z, 4 + r() * 7, 10, i % 3 ? '#93c45c' : '#acd873', -.045 + (i % 9) * .002, 1, .25); }
  fyr(-B - .7, -B - .7, B + .7, B + .7, '#cdbfae', -.03); fyr(-B, -B, B, B, '#97899a', -.02);
  for (let i = 0; i < b.N * 26; i++) ring((r() * 2 - 1) * B, (r() * 2 - 1) * B, .5 + r() * 1.3, 7, i % 2 ? '#9f91a2' : '#8f8193', -.015 + (i % 5) * .001, 1, .4);
  // streckade mittlinjer och övergångsställen
  for (let g = 0; g <= b.N; g++) { const t = -B + GATA / 2 + g * RUTA; for (let k = 0; k < b.N; k++) { const m = -B + GATA + HK + k * RUTA; for (let s = -3; s <= 3; s++) { const u = m + s * 2.6; fyr(u - .7, t - .09, u + .7, t + .09, '#ffe9bd', .002); fyr(t - .09, u - .7, t + .09, u + .7, '#ffe9bd', .002); } for (const e of [-1, 1]) for (let q = 0; q < 6; q++) { const v = t - 2.45 + q * .98, u = m + e * (HK - .9); fyr(u - .75, v - .27, u + .75, v + .27, '#f6ead2', .003); fyr(v - .27, u - .75, v + .27, u + .75, '#f6ead2', .003); } } }
  // kvarteren: trottoar med ljus kantsten och en egen yta innanför
  for (const { x, z, mark } of b.kvarter) {
    const h = HK, k = .28, c = 1.15; fyr(x - h, z - h, x + h, z + h, '#f1e3cb', .006); fyr(x - h, z + h - k, x + h, z + h, '#c9b79f', .008); fyr(x + h - k, z - h, x + h, z + h, '#d6c5ac', .008); fyr(x - h + k, z - h + k, x + h - k, z + h - k, '#dfcdb1', .01); for (let i = 0; i < 10; i++) { const u = -h + (i + .5) * 2; for (const s of [-1, 1]) { fyr(x + u - .02, z + s * (h - .7) - .42, x + u + .02, z + s * (h - .7) + .42, '#c4b093', .012); fyr(x + s * (h - .7) - .42, z + u - .02, x + s * (h - .7) + .42, z + u + .02, '#c4b093', .012); } }
    const i0 = h - c; if (mark === 'gras') { fyr(x - i0, z - i0, x + i0, z + i0, '#8ec355', .014); for (let i = 0; i < 9; i++) if (i % 2) fyr(x - i0 + i * i0 * 2 / 9, z - i0, x - i0 + (i + 1) * i0 * 2 / 9, z + i0, '#99cc5e', .016); for (let i = 0; i < 9; i++) ring(x + (r() * 2 - 1) * (i0 - 1), z + (r() * 2 - 1) * (i0 - 1), .3 + r() * .7, 6, ['#7db648', '#a9d76f', '#86bd4e'][i % 3], .018 + i * .001, 1, .3); fyr(x - .8, z - i0, x + .8, z + i0, '#e6cf9f', .03); fyr(x - i0, z - .8, x + i0, z + .8, '#e6cf9f', .03); }
    else if (mark === 'plank') { for (let i = 0; i < 14; i++) { const s = i0 * 2 / 14; fyr(x - i0, z - i0 + i * s, x + i0, z - i0 + (i + 1) * s - .06, ['#cf9c66', '#c28d58', '#d8a872'][Math.floor(r() * 3)], .014, .97 + r() * .06); fyr(x - i0, z - i0 + (i + 1) * s - .06, x + i0, z - i0 + (i + 1) * s, '#8a6040', .014); } }
    else { const n = 8, s = i0 * 2 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) fyr(x - i0 + i * s + .04, z - i0 + j * s + .04, x - i0 + (i + 1) * s - .04, z - i0 + (j + 1) * s - .04, (i + j) % 2 ? '#ecd0a2' : '#e2c08e', .014, .97 + r() * .06); }
  }
  const g = new T.BufferGeometry(), n = new Float32Array(pt.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('position', new T.Float32BufferAttribute(pt, 3)); g.setAttribute('color', new T.Float32BufferAttribute(fa, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return g;
}
