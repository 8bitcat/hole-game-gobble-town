// Ritverktyget: kantiga former med färg i hörnen slås ihop till en enda form per föremål (en ritning per sort).
// Lådor och cylindrar har fasade kanter som fångar ljuset. Färgen varierar per yta, aldrig mitt i en yta. Glansen (gl) ger glas och metall en glimt.
import * as T from '../vendor/three.module.js';
export const F = { tr: '#d99a5b', ljus: '#efc183', mork: '#8f5b3a', rod: '#e8593c', gron: '#3fa796', lov: '#7fb84e', gul: '#f7bd3f', vit: '#fff3dc', bla: '#4a93c9', rosa: '#f291a0', lila: '#8f6fb8', natt: '#3a2a35', gra: '#a3a9b3', is: '#bfe6f2', brun: '#6d4430', or: '#f08a3c', sten: '#c4b6a4', morkgron: '#3b8a55', guld: '#ffcf4d',
  morkrod: '#b93d2a', ljusrod: '#ff8d70', morkgul: '#d9942a', ljusgul: '#ffe08a', ljusgron: '#a9d46c', djupgron: '#2c6c48', morkbla: '#2f6b9c', ljusbla: '#8cc4e6', morkrosa: '#d9687e', ljusrosa: '#ffc2c8', morklila: '#6b4c96', ljuslila: '#bda3dc', morktr: '#b0713f', morksten: '#988a7c', ljussten: '#ddd2c2', sno: '#f4fbff', snoskugga: '#cfe4f2', stal: '#7d8794', hud: '#f3bd92', morkgronbla: '#2a7b70', ljusgronbla: '#6cc9b8' };
const GL = { is: 1, gra: .7, stal: .7, guld: .9, gul: .15, natt: .35, rod: .3, bla: .35, gron: .3, vit: .2, morkbla: .35, ljusbla: .5, morkrod: .3, rosa: .2, lila: .25, '#241820': 1 };
const farg = new T.Color(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(), a3 = new T.Vector3(), b3 = new T.Vector3(), c3 = new T.Vector3(), n3 = new T.Vector3();
const brus = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, PI = Math.PI, HORN = [-1, 1];
const geo = (p) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return g; };
// låda med fasade kanter: 6 ytor, 12 kanter och 8 hörn
const fasad = (w, h, d, c, topp) => {
  const v = (x, y, z, ax) => { const X = x * (w / 2 - (ax === 0 ? 0 : c)), Y = y * (h / 2 - (ax === 1 ? 0 : c)), Z = z * (d / 2 - (ax === 2 ? 0 : c)), k = y > 0 ? topp : 1; return [X * k, Y, Z * k]; }, p = [];
  const tri = (a, b, e) => { const nx = (b[1] - a[1]) * (e[2] - a[2]) - (b[2] - a[2]) * (e[1] - a[1]), ny = (b[2] - a[2]) * (e[0] - a[0]) - (b[0] - a[0]) * (e[2] - a[2]), nz = (b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0]); (nx * (a[0] + b[0] + e[0]) + ny * (a[1] + b[1] + e[1]) + nz * (a[2] + b[2] + e[2]) < 0) ? p.push(...a, ...e, ...b) : p.push(...a, ...b, ...e); }, fyr = (a, b, e, f) => { tri(a, b, e); tri(a, e, f); };
  for (const s of HORN) { fyr(v(s, -1, -1, 0), v(s, 1, -1, 0), v(s, 1, 1, 0), v(s, -1, 1, 0)); fyr(v(-1, s, -1, 1), v(1, s, -1, 1), v(1, s, 1, 1), v(-1, s, 1, 1)); fyr(v(-1, -1, s, 2), v(1, -1, s, 2), v(1, 1, s, 2), v(-1, 1, s, 2)); }
  for (const s of HORN) for (const t of HORN) { fyr(v(-1, s, t, 1), v(1, s, t, 1), v(1, s, t, 2), v(-1, s, t, 2)); fyr(v(s, -1, t, 0), v(s, 1, t, 0), v(s, 1, t, 2), v(s, -1, t, 2)); fyr(v(s, t, -1, 0), v(s, t, 1, 0), v(s, t, 1, 1), v(s, t, -1, 1)); for (const u of HORN) tri(v(s, t, u, 0), v(s, t, u, 1), v(s, t, u, 2)); }
  return geo(p);
};
// svarvad form: ringar [radie, höjd] nerifrån och upp
const svarv = (r, n) => {
  const p = [], v = (i, j) => { const a = i / n * PI * 2; return [Math.sin(a) * r[j][0], r[j][1], Math.cos(a) * r[j][0]]; }, u = r.length - 1;
  for (let i = 0; i < n; i++) { for (let j = 0; j < u; j++) { const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1); if (r[j][0] > 1e-4) p.push(...a, ...b, ...c); if (r[j + 1][0] > 1e-4) p.push(...a, ...c, ...d); } if (r[0][0] > 1e-4) p.push(0, r[0][1], 0, ...v(i + 1, 0), ...v(i, 0)); if (r[u][0] > 1e-4) p.push(0, r[u][1], 0, ...v(i, u), ...v(i + 1, u)); }
  return geo(p);
};
const MINNE = new Map(), minns = (k, f) => { let g = MINNE.get(k); if (!g) MINNE.set(k, g = f()); return g; };
const klot = (d) => minns('s' + d, () => new T.IcosahedronGeometry(1, d)), pinne = () => minns('p', () => new T.BoxGeometry(1, 1, 1).toNonIndexed());
const blad = () => minns('blad', () => { const R = [0, 0, 0], U = [2, 0, 0], C = [1, .24, 0], A = [.9, 0, 1], B = [.9, 0, -1]; return geo([R, A, C, A, U, C, R, C, B, B, C, U].flat()); });
export class Form {
  constructor() { this.p = []; this.fa = []; this.gl = []; this.i = 0; }
  lagg(g, f, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, spel = .09, glans) {
    const n = g.index ? g.toNonIndexed() : g, a = n.attributes.position, k = ++this.i * 7.3, G = glans ?? GL[f] ?? 0, vand = sx * sy * sz < 0; M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz)); farg.set(F[f] || f); const { r, g: gg, b } = farg;
    for (let i = 0; i < a.count; i += 3) {
      a3.fromBufferAttribute(a, i).applyMatrix4(M); b3.fromBufferAttribute(a, i + (vand ? 2 : 1)).applyMatrix4(M); c3.fromBufferAttribute(a, i + (vand ? 1 : 2)).applyMatrix4(M); n3.copy(b3).sub(a3).cross(P.copy(c3).sub(a3)); const L = n3.length(); if (L < 1e-9) continue; n3.divideScalar(L);
      const l = 1 - spel / 2 + brus(k + Math.round(n3.x * 12) * 3.1 + Math.round(n3.y * 12) * 17.7 + Math.round(n3.z * 12) * 5.3) * spel; for (const v of [a3, b3, c3]) { this.p.push(v.x, v.y, v.z); this.fa.push(r * l, gg * l, b * l); this.gl.push(G); }
    }
    return this;
  }
  // låda: bredd, höjd, djup; mitten av botten i x, y, z. topp = hur smal överkanten är, fas = kantens bredd (0 = skarp)
  b(f, w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, topp = 1, fas) { const m = Math.min(w, h, d), c = fas ?? (m < .055 || Math.max(w, h, d) < .16 ? 0 : Math.min(m * .24, .055)); if (c) return this.lagg(fasad(w, h, d, c, topp), f, x, y + h / 2, z, rx, ry, rz); if (topp === 1) return this.lagg(pinne(), f, x, y + h / 2, z, rx, ry, rz, w, h, d); const g = new T.BoxGeometry(w, h, d), a = g.attributes.position; for (let i = 0; i < a.count; i++) if (a.getY(i) > 0) { a.setX(i, a.getX(i) * topp); a.setZ(i, a.getZ(i) * topp); } return this.lagg(g, f, x, y + h / 2, z, rx, ry, rz); }
  // cylinder/kon: övre radie, nedre radie, höjd, kanter
  c(f, r1, r2, h, n = 8, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, glans) { if (n > 6) n = Math.min(26, Math.round(n * 1.4)); const c = r1 > .09 && h > .05 ? Math.min(h * .3, r1 * .16, .05) : 0; return this.lagg(svarv(c ? [[r2, -h / 2], [r1 + (r2 - r1) * c / h, h / 2 - c], [r1 - c, h / 2]] : [[r2, -h / 2], [r1, h / 2]], n), f, x, y + h / 2, z, rx, ry, rz, 1, 1, 1, .09, glans); }
  // svarvad form ur ringar [radie, höjd, färg på bandet ovanför ringen]
  v(f, ringar, n = 12, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, k = 1) { let i = 0; while (i < ringar.length - 1) { let j = i + 1; const fg = ringar[i][2] || f; while (j < ringar.length - 1 && (ringar[j][2] || f) === fg) j++; this.lagg(svarv(ringar.slice(i, j + 1), n), fg, x, y, z, rx, ry, rz, k, k, k); i = j; } return this; }
  // klot: radie, detalj 0–3 (väljs efter storleken)
  s(f, r, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, d, rz = 0) { d = d === undefined ? (r < .05 ? 0 : r < .13 ? 1 : r < .55 ? 2 : 3) : d === 0 && r >= .06 ? 1 : d; return this.lagg(klot(d), f, x, y, z, 0, 0, rz, sx * r, sy * r, sz * r); }
  // ring: radie, tjocklek
  r(f, r, t, x = 0, y = 0, z = 0, rx = PI / 2, ry = 0, n = 10, m = 5) { return this.lagg(new T.TorusGeometry(r, t, Math.max(m, t > .05 ? 6 : 4), Math.min(32, Math.round(n * 1.5))), f, x, y, z, rx, ry); }
  // blad: börjar i x, y, z och pekar ut åt sidan; l = längd, b = bredd, ry = riktning, rz = lutning uppåt
  l(f, l, b, x = 0, y = 0, z = 0, ry = 0, rz = 0) { E.order = 'YZX'; const n = this.p.length / 3; this.lagg(blad(), f, x, y, z, 0, ry, rz, l / 2, l / 2, b / 2); E.order = 'XYZ'; const m = this.p.length / 3; for (let i = n; i < m; i += 3) for (const j of [0, 2, 1]) { const k = (i + j) * 3; this.p.push(this.p[k], this.p[k + 1] - .004, this.p[k + 2]); this.fa.push(this.fa[k] * .8, this.fa[k + 1] * .8, this.fa[k + 2] * .8); this.gl.push(0); } return this; }
  // tak: sadeltak med gavlar
  tak(f, w, h, d, x = 0, y = 0, z = 0, ry = 0, gavel) { const a = w / 2, b = d / 2, v = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b], [-a, h, 0], [a, h, 0]], t = [[3, 2, 5], [3, 5, 4], [1, 0, 4], [1, 4, 5], [0, 1, 2], [0, 2, 3]], ga = [[0, 3, 4], [2, 1, 5]], gor = (l) => geo(l.flat().flatMap((i) => v[i])); this.lagg(gor(t), f, x, y, z, 0, ry, 0); return this.lagg(gor(ga), gavel || f, x, y, z, 0, ry, 0); }
  // tegeltak: sadeltak med rader av pannor, nock och vindskivor. Nocken går längs x.
  tegel(farger, w, h, d, x = 0, y = 0, z = 0, gavel = 'vit', rader = 4, kol = 6, kant = 'mork') {
    this.tak(gavel, w - .3, h - .04, d - .18, x, y, z, 0, gavel); const v = Math.atan2(h, d / 2), L = Math.hypot(h, d / 2), rl = L / rader;
    for (const s of HORN) for (let i = 0; i < rader; i++) { const u = (i + .42) / rader, fo = i % 2 ? .5 : 0; for (let k = 0; k < kol + (fo ? 1 : 0); k++) { const x1 = Math.max(0, (k - fo) / kol), x2 = Math.min(1, (k - fo + 1) / kol); this.lagg(pinne(), farger[(k * 5 + i * 3 + (s > 0 ? 1 : 0)) % farger.length], x - w / 2 + (x1 + x2) / 2 * w, y + h * u + .05, z + s * d / 2 * (1 - u), s * (v - .09), 0, 0, (x2 - x1) * w - .02, .085, rl * 1.12); } }
    for (const s of HORN) for (const e of HORN) this.b(kant, .09, .15, L * 1.03, x + e * (w / 2 - .02), y + h / 2 - .1, z + s * d / 4, s * v); return this.b(farger[0], w + .06, .13, .24, x, y + h - .01, z);
  }
  // fönster på en vägg som vetter mot +z
  fonster(x, y, z, w = .6, h = .6, luckor, glas = 'is') { this.b('vit', w + .14, h + .14, .08, x, y - .07, z).b(glas, w, h, .06, x, y, z + .03, 0, 0, 0, 1, 0).b('vit', .05, h, .05, x, y, z + .05).b('vit', w, .05, .05, x, y + h / 2 - .025, z + .05).b('tr', w + .24, .08, .18, x, y - .14, z + .06); if (luckor) for (const s of HORN) { const X = x + s * (w * .71 + .08); this.b(luckor, w * .42, h + .1, .06, X, y - .05, z + .02); for (let i = 0; i < 3; i++) this.b('vit', w * .28, .035, .02, X, y + h * (.18 + i * .28), z + .055); } return this; }
  // sätter in en annan ritning (Form) flyttad, vriden och skalad; dy = höjden över golvet
  in(rita, x = 0, y = 0, z = 0, k = 1, ry = 0) { const A = new Form(); rita(A); A.skugga(); const c = Math.cos(ry) * k, s = Math.sin(ry) * k; for (let i = 0; i < A.p.length; i += 3) { const a = A.p[i], b = A.p[i + 2]; this.p.push(x + a * c + b * s, y + A.p[i + 1] * k, z - a * s + b * c); } for (const v of A.fa) this.fa.push(v); for (const v of A.gl) this.gl.push(v); return this; }
  golv() { for (let i = 1; i < this.p.length; i += 3) if (this.p[i] < 0) this.p[i] = 0; return this; }
  // inbakad skugga: mörkare och lite violett nertill och på undersidor, varmare ljus på ovansidor
  skugga() {
    const p = this.p, f = this.fa; let h = 0; for (let i = 1; i < p.length; i += 3) if (p[i] > h) h = p[i]; const H = Math.max(.12, Math.min(1.5, h * .55)), styr = Math.min(1, h / .5) * .24;
    for (let i = 0; i < p.length; i += 9) { const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, n = ny / (Math.hypot(nx, ny, nz) || 1), sida = n < -.2 ? .8 : 1; for (let j = 0; j < 9; j += 3) { const u = Math.max(0, Math.min(1, p[i + j + 1] / H)), m = (1 - styr * (1 - u) ** 1.6) * sida, w = 1 - m; f[i + j] *= m + (n > .6 ? .05 : 0); f[i + j + 1] *= m - w * .06 + (n > .6 ? .035 : 0); f[i + j + 2] *= m + w * .16; } }
    return this;
  }
  klar(sank = 0) { const g = new T.BufferGeometry(); if (sank) for (let i = 1; i < this.p.length; i += 3) this.p[i] -= sank; g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.fa, 3)); g.setAttribute('glans', new T.Float32BufferAttribute(this.gl, 1)); g.computeVertexNormals(); g.computeBoundingSphere(); return g; }
}
