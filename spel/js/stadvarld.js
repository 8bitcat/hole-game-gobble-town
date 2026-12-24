// Ritar en match i Storstaden. Tusentals saker, men bara de som syns läggs i ritningen varje bild; småsaker försvinner när hålet är jättestort.
import * as T from '../vendor/three.module.js';
import { Varld, lerp, MAT, GULDMAT, HAV, KAM, SNO } from './varld.js';
import { form } from './modell.js';
import { kantForm } from './kanter.js';
import { PRYLAR, hojd } from './prylar.js';
import { slump } from './banor.js';
import { gorStadMark } from './stadmark.js';
const m4 = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), PI = Math.PI;
const M = { dis: '#cfe3d6', himmel: ['#fff6e4', '#9a9080'], sol: 2.35 }, MV = { dis: '#dcedf5', himmel: ['#f4fbff', '#8a9fc0'], sol: 1.95 }, FALL = new Set(['sno']);
export class StadVarld extends Varld {
  bygg(R, kant = 'jord') {
    this.rensa(); const b = this.b = R.bana; this.R = R; this.M = b.vinter ? MV : M; SNO.value = b.vinter ? 1 : 0; this.t = 0; this.v = b.vand; this.kant.geometry = kantForm(kant); this.kantId = kant; this.genom = 2; this.hog = null; this.inT = 0; this.inKlar = true;
    this.fast = new T.Group(); this.g.add(this.fast); const o = new T.Mesh(gorStadMark(b), this.markMat); o.receiveShadow = true; o.egen = 1; HAV.value = 0; this.fast.add(o); this.ram(b);
    const per = new Map(); for (const k of R.saker) { k.m = new Float32Array(16); k.in = 1; this.matris(k); if (!per.has(k.p.id)) per.set(k.p.id, []); per.get(k.p.id).push(k); }
    for (const [id, l] of per) { const o = new T.InstancedMesh(form(id), MAT, l.length); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.count = 0; o.instanceMatrix.setUsage(T.DynamicDrawUsage); this.fast.add(o); this.typer.set(id, { o, l, k: PRYLAR[id].k, h: hojd(PRYLAR[id]) }); }
    // guldrushen: samma saker en gång till i guld, tända först när rushen börjar
    for (const [id, l] of per) { const g = l.filter((k) => k.gu); if (!g.length) continue; const o = new T.InstancedMesh(form(id), GULDMAT, g.length); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.count = 0; o.visible = false; o.instanceMatrix.setUsage(T.DynamicDrawUsage); this.fast.add(o); this.typer.set('*' + id, { o, l: g, k: PRYLAR[id].k, h: hojd(PRYLAR[id]), guld: 1 }); }
    this.S.stamning(this.M, this.v); this.luft.satt(b.vinter ? FALL : this.v, b); this.kam = { x: R.x, z: R.z, d: null }; this.duck = 0; this.andra.bygg(R.halar.filter((h) => h !== R.jag)); this.steg(0, R); this.S.scen.add(this.g); this.S.forbered(this.g);
  }
  // träd och hus runt staden, så att den inte tar slut i tomma intet
  ram(b) { const r = slump(b.fro + 77), per = new Map(), D = b.B + 4; for (let i = 0; i < 46 + b.N * 10; i++) { const sida = Math.floor(r() * 4), u = (r() * 2 - 1) * (D + 16), d = D + r() * 22, [x, z] = [[u, -d], [-d, u], [d, u], [u, d]][sida], id0 = r() < .72 ? (r() < .5 ? 'stortrad' : 'trad') : sida === 3 ? 'hack' : ['radhus', 'hus'][Math.floor(r() * 2)], id = b.vinter && { stortrad: 'liten', trad: 'liten', radhus: 'pepparhus', hus: 'stuga' }[id0] || id0; if (!per.has(id)) per.set(id, []); per.get(id).push([x, z, sida === 1 ? PI / 2 : sida === 2 ? -PI / 2 : 0]); } for (const [id, l] of per) { const m = new T.InstancedMesh(form(id), MAT, l.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; l.forEach(([x, z, v], i) => m.setMatrixAt(i, m4.compose(p.set(x, hojd(PRYLAR[id]) / 2, z), q.setFromAxisAngle(s.set(0, 1, 0), v), s.set(1, 1, 1)))); this.fast.add(m); } }
  matris(k) { let f = 1; q.set(k.qx, k.qy, k.qz, k.qw); if (k.skakar > 0 && !k.vaken) { q2.setFromAxisAngle(s.set(Math.cos(k.i), 0, Math.sin(k.i)), Math.sin(this.t * 46) * .055 * k.skakar / Math.max(1, k.h / 5)); q.premultiply(q2); } if (k.in < 1) f = Math.max(0, k.in + Math.sin(k.in * PI) * .25); m4.compose(p.set(k.x, k.y, k.z), q, s.set(f, f, f)); k.m.set(m4.elements); }
  steg(dt, R, styr) {
    super.steg(dt, R, styr); const C = this.S.kam, K = this.kam, br = this.bredd, h = K.d * Math.tan(this.S.fov * PI / 360), x1 = K.x - br * .5 - 3, x2 = K.x + br * .5 + 3, upp = K.z - h * 1.75 - 4, ner = K.z + h * 1.15 + 3, liten = R.r > 4.5 ? (R.r > 9 ? 4 : R.r > 6.8 ? 3 : 2) : 0, smal = br / Math.max(1, K.d); void C;
    let tri = 0; for (const T_ of this.typer.values()) { if (T_.guld ? !R.rush : T_.k <= liten) { T_.o.count = 0; T_.o.visible = false; continue; } const a = T_.o.instanceMatrix.array, ned = ner + T_.h * .66; let n = 0; for (const k of T_.l) { if (k.borta || !T_.guld && R.rush && k.gu) continue; if (k.vaken || k.faller || k.rord || k.skakar > 0 || k.in < 1) { if (k.skakar > 0) k.skakar -= dt * 1.8; if (k.in < 1) k.in = Math.min(1, k.in + dt * 3); k.rord = k.vaken || k.skakar > 0 ? 1 : 0; this.matris(k); } const m = k.r + 1, ut = Math.max(0, K.z - k.z) * smal * .22; if (k.x < x1 - m - ut || k.x > x2 + m + ut || k.z < upp - m || k.z > ned + m) continue; a.set(k.m, n * 16); n++; } T_.o.count = n; T_.o.visible = n > 0; if (n) { T_.o.instanceMatrix.clearUpdateRanges(); T_.o.instanceMatrix.addUpdateRange(0, n * 16); T_.o.instanceMatrix.needsUpdate = true; } tri += n; } this.antal = tri;
  }
  satt() { /* matriserna sköts i steg */ }
  kamera(dt, R) {
    const C = this.S.kam, K = this.kam, asp = this.S.asp, r = R.dodVy || R.r, bredd = this.bredd = 8.6 + Math.min(r, 3.15) * 5.2 + Math.max(0, r - 3.15) * 3.5, h = Math.tan(this.S.fov * PI / 360), d = Math.max(bredd / (2 * h * asp), (12 + r * 6) / (2 * h)) * this.zoom; K.d = K.d === null ? d : lerp(K.d, d, Math.min(1, dt * 1.8)); this.bredd = Math.max(bredd, K.d * 2 * h * asp); const f = Math.min(1, dt * 5.5), mal = R.jag.dod > 0 && R.jag.dodAv ? R.jag.dodAv : R, g = Math.max(0, this.b.B - bredd * .3); K.x = lerp(K.x, Math.max(-g, Math.min(g, mal.x)), f); K.z = lerp(K.z, Math.max(-this.b.B + 4, Math.min(this.b.B - 2, mal.z)), f);
    const v = 57 * PI / 180, sk = this.skak; this.skak = Math.max(0, sk - dt * 2.4); const sx = Math.sin(this.t * 71) * sk * sk * .5, sz = Math.cos(this.t * 63) * sk * sk * .5; C.position.set(K.x + sx, Math.sin(v) * K.d, K.z + Math.cos(v) * K.d + sz); C.lookAt(K.x + sx, 0, K.z + sz - K.d * .012); KAM.value.copy(C.position); this.S.ljusVid(K.x, K.z, this.bredd * 1.05 + 5);
  }
}
