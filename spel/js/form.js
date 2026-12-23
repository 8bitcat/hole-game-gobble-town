// Ritverktyget: enkla kantiga former med färg i hörnen slås ihop till en enda form per föremål (en ritning per sort).
import * as T from '../vendor/three.module.js';
export const F = { tr: '#d99a5b', ljus: '#efc183', mork: '#8f5b3a', rod: '#e8593c', gron: '#3fa796', lov: '#7fb84e', gul: '#f7bd3f', vit: '#fff3dc', bla: '#4a93c9', rosa: '#f291a0', lila: '#8f6fb8', natt: '#3a2a35', gra: '#a3a9b3', is: '#bfe6f2', brun: '#6d4430', or: '#f08a3c', sten: '#c4b6a4', morkgron: '#3b8a55', guld: '#ffcf4d' };
const farg = new T.Color(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3();
const brus = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export class Form {
  constructor() { this.p = []; this.fa = []; this.i = 0; }
  lagg(g, f, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, spel = .1) {
    const n = g.index ? g.toNonIndexed() : g, a = n.attributes.position; M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz)); farg.set(F[f] || f); const { r, g: gg, b } = farg;
    for (let i = 0; i < a.count; i += 3) { const l = 1 - spel / 2 + brus(++this.i) * spel; for (let j = 0; j < 3; j++) { P.fromBufferAttribute(a, i + j).applyMatrix4(M); this.p.push(P.x, P.y, P.z); this.fa.push(r * l, gg * l, b * l); } }
    return this;
  }
  // låda: bredd, höjd, djup; mitten av botten i x, y, z. topp = hur smal överkanten är
  b(f, w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, topp = 1) { const g = new T.BoxGeometry(w, h, d); if (topp !== 1) { const a = g.attributes.position; for (let i = 0; i < a.count; i++) if (a.getY(i) > 0) { a.setX(i, a.getX(i) * topp); a.setZ(i, a.getZ(i) * topp); } } return this.lagg(g, f, x, y + h / 2, z, rx, ry, rz); }
  // cylinder/kon: övre radie, nedre radie, höjd, kanter
  c(f, r1, r2, h, n = 8, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { return this.lagg(new T.CylinderGeometry(r1, r2, h, n), f, x, y + h / 2, z, rx, ry, rz); }
  // klot: radie, detalj 0–2
  s(f, r, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, d = 1, rz = 0) { return this.lagg(new T.IcosahedronGeometry(r, d), f, x, y, z, 0, 0, rz, sx, sy, sz); }
  // ring: radie, tjocklek
  r(f, r, t, x = 0, y = 0, z = 0, rx = Math.PI / 2, ry = 0, n = 10, m = 5) { return this.lagg(new T.TorusGeometry(r, t, m, n), f, x, y, z, rx, ry); }
  // tak: sadeltak med gavlar
  tak(f, w, h, d, x = 0, y = 0, z = 0, ry = 0, gavel) { const g = new T.BufferGeometry(), a = w / 2, b = d / 2, v = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b], [-a, h, 0], [a, h, 0]], t = [[3, 2, 5], [3, 5, 4], [1, 0, 4], [1, 4, 5]], ga = [[0, 3, 4], [2, 1, 5]]; const gor = (l) => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(l.flat().flatMap((i) => v[i]), 3)); return q; }; this.lagg(gor(t), f, x, y, z, 0, ry, 0); return this.lagg(gor(ga), gavel || f, x, y, z, 0, ry, 0); }
  // sätter in en annan ritning (Form) flyttad, vriden och skalad; dy = höjden över golvet
  in(rita, x = 0, y = 0, z = 0, k = 1, ry = 0) { const A = new Form(); rita(A); const c = Math.cos(ry) * k, s = Math.sin(ry) * k; for (let i = 0; i < A.p.length; i += 3) { const a = A.p[i], b = A.p[i + 2]; this.p.push(x + a * c + b * s, y + A.p[i + 1] * k, z - a * s + b * c); } this.fa.push(...A.fa); return this; }
  golv() { for (let i = 1; i < this.p.length; i += 3) if (this.p[i] < 0) this.p[i] = 0; return this; }
  klar(sank = 0) { const g = new T.BufferGeometry(); if (sank) for (let i = 1; i < this.p.length; i += 3) this.p[i] -= sank; g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.fa, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); return g; }
}
