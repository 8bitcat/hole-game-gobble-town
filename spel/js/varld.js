// Ritar en runda: marken med hålet, sakerna (en instansritning per sort), väder, partiklar och kameran som följer hålet.
import * as T from '../vendor/three.module.js';
import { Form } from './form.js';
import { form } from './modell.js';
import { kantForm } from './kanter.js';
import { Mumsa } from './mumsa.js';
import { PRYLAR, hojd, bred } from './prylar.js';
import { slump } from './banor.js';
import { LUFT } from './luft.js';
const PI = Math.PI, m4 = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), p = new T.Vector3(), sk = new T.Vector3(), fg = new T.Color();
export const lerp = (a, b, f) => a + (b - a) * f;
// ----- marken per värld: färgen på varje ruta, och det som står utanför banan -----
const MARK = {
  marknad: { ute: '#cf9f64', dis: '#f2d09a', himmel: ['#fff3da', '#b98a63'], ruta: (i, j, r) => ['#e9c48c', '#e2ba80', '#eecb96', '#dfb67c'][Math.floor(r() * 4)], st: 1.3, dekor: ['ek', 'hus', 'tunna', 'stand', 'hobal', 'lada'] },
  kok: { sol: 1.95, ute: '#9c6a44', dis: '#d9ab7d', himmel: ['#fff6e8', '#b08a70'], ruta: (i, j) => ((i + j) % 2 ? '#f6e6cd' : '#e2a282'), st: 1.7, dekor: ['kyl', 'spis', 'diskho', 'gryta', 'paket', 'kvarn'] },
  tradgard: { ute: '#6fa646', dis: '#bfdc8e', himmel: ['#f6ffe0', '#6f8d4d'], ruta: (i, j, r) => ['#8fc258', '#86ba50', '#98c961', '#8abf55'][Math.floor(r() * 4)], st: 1.5, dekor: ['appeltrad', 'buske', 'vaxthus', 'kvarnhus', 'pumpa', 'stubbe'] },
  hamn: { ute: '#3f8fae', dis: '#a9dbe2', himmel: ['#f0fbff', '#6d8f9d'], ruta: (i, j, r) => ['#c9a27a', '#bf986f', '#d1ab84'][Math.floor(r() * 3)], st: 1.0, plank: true, dekor: ['container', 'fyr', 'segelbat', 'lastpall', 'fat', 'boj'] },
  leksak: { ute: '#b88d62', dis: '#efd2b8', himmel: ['#fff5f0', '#a98a90'], ruta: (i, j) => ['#f6c5c0', '#bfe0d5', '#fbe0a4', '#c6d3ee'][((i % 2 + 2) % 2) * 2 + ((j % 2 + 2) % 2)], st: 2.1, dekor: ['slott', 'dockhus', 'karusell', 'talt', 'nalle', 'boll'] },
  vinter: { sol: 1.75, ute: '#a9c9dd', dis: '#dcedf5', himmel: ['#f4fbff', '#8ea6bd'], ruta: (i, j, r) => ['#e3eef6', '#d6e6f1', '#dce9f3', '#cfe1ee'][Math.floor(r() * 4)], st: 1.6, dekor: ['julgran', 'stuga', 'liten', 'snogubbe', 'julgran', 'ved'] },
};
export const HAL = { value: new T.Vector4(0, 0, .5, 0) }, KAM = { value: new T.Vector3() };
// sakerna: mörknar nedåt i hålet, och det som skymmer hålet blir genombrutet
export function sakMat({ guld, ...extra } = {}) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, ...extra });
  m.onBeforeCompile = (s) => {
    s.uniforms.uHal = HAL; s.uniforms.uKam = KAM;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwq = instanceMatrix * wq;\n#endif\nvW = (modelMatrix * wq).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform vec4 uHal; uniform vec3 uKam;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      ${guld ? 'diffuseColor.rgb = vec3(1., .68, .13) * (.5 + .75 * dot(diffuseColor.rgb, vec3(.3, .6, .1)));' : ''}
      if (vW.y < 0.) diffuseColor.rgb *= clamp(1. + vW.y * .5 / uHal.z, .2, 1.);
      if (uHal.w > .5 && vW.y > .3 && vW.z - uHal.y > uHal.z * 1.12) { vec3 h = vec3(uHal.x, 0., uHal.y), d = normalize(uKam - h), v = vW - h; float a = length(v - d * dot(v, d)); if (a < uHal.z * 1.25 + .3) { vec2 f = mod(gl_FragCoord.xy, 4.); if (mod(f.x + f.y, 2.) < 1. || a < uHal.z * .95 + .2 && mod(f.x, 2.) < 1.) discard; } }`);
  };
  m.customProgramCacheKey = () => 'sak' + (guld ? 1 : 0);   // annars delar guldet och det vanliga materialet program
  return m;
}
export const MAT = sakMat(), GULDMAT = sakMat({ emissive: '#5a3600', guld: true });
export class Varld {
  constructor(scen) { // scen: Scen ur scen.js
    this.S = scen; this.g = new T.Group(); this.t = 0; this.skak = 0; this.zoom = 1;
    this.markMat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    this.markMat.onBeforeCompile = (s) => { s.uniforms.uHal = HAL; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform vec4 uHal;').replace('#include <color_fragment>', '#include <color_fragment>\nvec2 hd = vW.xz - uHal.xy; float l = length(hd); if (l < uHal.z && vW.y > -.4) discard; diffuseColor.rgb *= 1. - .28 * smoothstep(uHal.z * 1.75, uHal.z, l);'); };
    // hålet: en schaktvägg i jordlager, mörk botten och Mumsa som tittar upp
    const A = new Form(), lag = ['#a9714a', '#8d5937', '#75482d', '#5b3826', '#43291f', '#2c1b18', '#1d1213'], n = 18; let y = 0;
    for (let i = 0; i < lag.length; i++) { const h = [.16, .24, .3, .42, .6, .9, 1.4][i], g = new T.CylinderGeometry(1 - i * .012, 1 - (i + 1) * .012, h, n, 1, true); g.scale(-1, 1, 1); A.lagg(g, lag[i], 0, y - h / 2, 0, 0, i * .17, 0, 1, 1, 1, .16); y -= h; }
    A.lagg(new T.CircleGeometry(.93, n), '#140c0e', 0, y, 0, -PI / 2); for (let i = 0; i < 9; i++) { const a = i * 2.4, d = -.14 - (i % 4) * .22; A.s(['#c39a6b', '#6d4430', '#93877b'][i % 3], .05 + (i % 3) * .016, Math.cos(a) * .97, d, Math.sin(a) * .97, 1, 1, 1, 0); }
    this.schakt = new T.Mesh(A.klar(), new T.MeshBasicMaterial({ vertexColors: true })); this.kant = new T.Mesh(kantForm('jord'), MAT); this.kant.castShadow = this.kant.receiveShadow = true;
    this.mumsa = new Mumsa(sakMat(), { huvud: true }); for (const o of this.mumsa.g.children) o.traverse((x) => { x.castShadow = false; }); this.duck = 0; this.hal = new T.Group(); this.hal.add(this.schakt, this.kant); this.g.add(this.hal, this.mumsa.g);
    this.lampa = new T.PointLight('#ffd98a', 0, 0, 1.4); this.g.add(this.lampa);
    // pilen vid kanten som visar vägen till det som fattas
    this.pil = new T.Mesh(new Form().c('gul', 0, .34, .5, 4, 0, -.25, 0).klar(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false })); this.pil.renderOrder = 9; this.pil.visible = false; this.g.add(this.pil);
    this.luft = new LUFT(this.g); this.typer = new Map(); this.kval = 1;
  }
  bygg(R, kant = 'jord') { // R = Runda
    this.rensa(); const b = this.b = R.bana; this.R = R; this.M = MARK[b.varld]; this.t = 0; this.v = b.vand; this.kant.geometry = kantForm(kant); this.kantId = kant;
    this.fast = new T.Group(); this.g.add(this.fast); this.markGor(b); this.dekor(b);
    const per = new Map(); for (const k of R.saker) { const id = (k.guld ? '*' : '') + k.p.id; if (!per.has(id)) per.set(id, []); per.get(id).push(k); }
    for (const [id, l] of per) { const guld = id[0] === '*', o = new T.InstancedMesh(form(guld ? id.slice(1) : id), guld ? GULDMAT : MAT, l.length); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; l.forEach((k, i) => { k.inst = o; k.nr = i; k.f0 = 1; this.satt(k); }); this.fast.add(o); this.typer.set(id, { o, l }); }
    this.hog = null; if (this.v.has('sno')) { const l = R.saker.filter((k) => k.p.k === 1 && !k.gar && !k.ovanpa && !k.guld && Math.hypot(k.x - b.x, k.z - b.z) > 3.4); this.hog = { l, o: new T.InstancedMesh(new Form().s('#ffffff', 1, 0, 0, 0, 1, .8, 1, 1).klar(), MAT, l.length || 1), s: l.map(() => 1) }; this.hog.o.castShadow = true; this.hog.o.frustumCulled = false; l.forEach((k, i) => this.sattHog(k, i)); this.fast.add(this.hog.o); }
    this.S.stamning(this.M, this.v); this.luft.satt(this.v, b); this.kam = { x: R.x, z: R.z, d: null }; this.duck = 0; this.steg(0, R); this.S.scen.add(this.g); this.S.forbered(this.g);
  }
  rensa() { if (!this.fast) return; this.fast.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (o.egen) o.geometry.dispose(); }); this.g.remove(this.fast); this.fast = null; this.typer.clear(); this.luft.rensa(); this.S.scen.remove(this.g); }
  // golvet av kantiga rutor med en kantremsa, mur och räls
  markGor(b) {
    const A = new Form(), M = this.M, r = slump(77 + b.w), B = b.B + .5, s = 2 * B / Math.round(2 * B / M.st), n = Math.round(2 * B / s), H = []; for (let i = 0; i <= n; i++) H.push(Array.from({ length: n + 1 }, () => 0)); const pt = [], fa = [];
    const tri = (x1, y1, z1, x2, y2, z2, x3, y3, z3, f, l = 1) => { pt.push(x1, y1, z1, x2, y2, z2, x3, y3, z3); fg.set(f); for (let i = 0; i < 3; i++) fa.push(fg.r * l, fg.g * l, fg.b * l); }, fyr = (x, z, x2, z2, y, f, l = 1, l2 = l) => { tri(x, y, z, x, y, z2, x2, y, z2, f, l); tri(x, y, z, x2, y, z2, x2, y, z, f, l2); };
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -B + i * s, z = -B + j * s, f = M.ruta(i, j, r), l = .97 + r() * .05; if (M.plank) { const d = 3; for (let u = 0; u < d; u++) fyr(x, z + u * s / d, x + s, z + (u + .94) * s / d, 0, M.ruta(i, j, r), .95 + r() * .08); fyr(x, z, x + s, z + s, -.01, '#7d5a3d'); } else if (b.varld === 'kok' || b.varld === 'leksak') { fyr(x + .025, z + .025, x + s - .025, z + s - .025, 0, f, l, l * .985); fyr(x, z, x + s, z + s, -.01, b.varld === 'kok' ? '#c98f6d' : '#d9a79a'); } else fyr(x, z, x + s, z + s, 0, f, l, l * (.965 + r() * .05)); }
    // stigar och fläckar så att marken lever
    if (['marknad', 'tradgard', 'vinter'].includes(b.varld)) for (let i = 0; i < 26; i++) { const x = (r() * 2 - 1) * B * .94, z = (r() * 2 - 1) * B * .94, k = .18 + r() * .3, a = r() * 6, f = { marknad: '#d3a76d', tradgard: '#a6d46c', vinter: '#ffffff' }[b.varld]; for (let u = 0; u < 5; u++) tri(x, .012, z, x + Math.cos(a - u * 1.257) * k, .012, z + Math.sin(a - u * 1.257) * k, x + Math.cos(a - (u + 1) * 1.257) * k, .012, z + Math.sin(a - (u + 1) * 1.257) * k, f); }
    for (const g of b.ringar || []) for (let i = 0; i < 48; i++) { const a = i / 48 * PI * 2, a2 = (i + 1) / 48 * PI * 2, kv = (r1, r2, f, aa, ab, y) => { tri(Math.cos(aa) * r1, y, Math.sin(aa) * r1, Math.cos(ab) * r2, y, Math.sin(ab) * r2, Math.cos(aa) * r2, y, Math.sin(aa) * r2, f); tri(Math.cos(aa) * r1, y, Math.sin(aa) * r1, Math.cos(ab) * r1, y, Math.sin(ab) * r1, Math.cos(ab) * r2, y, Math.sin(ab) * r2, f); }; if (b.varld === 'leksak') { if (i % 2) kv(g - .55, g + .55, '#9a6a45', a, a + .07, .014); kv(g - .36, g - .26, '#7f8894', a, a2, .02); kv(g + .26, g + .36, '#7f8894', a, a2, .02); } else { kv(g - .6, g + .6, i % 2 ? '#4a4651' : '#565260', a, a2, .014); kv(g - .72, g - .6, '#f7bd3f', a, a2, .018); kv(g + .6, g + .72, '#f7bd3f', a, a2, .018); } }
    const ytt = B + 60, kr = { marknad: '#b98550', kok: '#fff6e6', tradgard: '#d7b98c', hamn: '#8b684a', leksak: '#e8593c', vinter: '#a9c8dc' }[b.varld]; for (const [x, z, x2, z2] of [[-B - .5, -B - .5, B + .5, -B], [-B - .5, B, B + .5, B + .5], [-B - .5, -B, -B, B], [B, -B, B + .5, B]]) fyr(x, z, x2, z2, 0, kr, 1, .96);
    const y0 = b.varld === 'hamn' ? -.9 : 0; for (const [x, z, x2, z2] of [[-ytt, -ytt, ytt, -B - .5], [-ytt, B + .5, ytt, ytt], [-ytt, -B - .5, -B - .5, B + .5], [B + .5, -B - .5, ytt, B + .5]]) { const nx = Math.max(1, Math.round((x2 - x) / 7)), nz = Math.max(1, Math.round((z2 - z) / 7)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) fyr(lerp(x, x2, i / nx), lerp(z, z2, j / nz), lerp(x, x2, (i + 1) / nx), lerp(z, z2, (j + 1) / nz), y0, M.ute, .96 + r() * .07, .96 + r() * .07); }
    if (y0) for (const [x, z, x2, z2] of [[-B - .5, B + .5, B + .5, B + .5], [B + .5, B + .5, B + .5, -B - .5]]) { tri(x, 0, z, x, y0, z, x2, y0, z2, '#6d4d35'); tri(x, 0, z, x2, y0, z2, x2, 0, z2, '#76553b'); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pt, 3)); g.setAttribute('color', new T.Float32BufferAttribute(fa, 3)); g.computeVertexNormals(); const o = new T.Mesh(g, this.markMat); o.receiveShadow = true; o.egen = 1; this.fast.add(o);
    // murar: det som hålet måste gå runt
    if (b.sten.length) { for (const s of b.sten) { const lang = s.hx > s.hz, L = lang ? s.hx : s.hz; if (this.v.has('hack')) { for (let i = 0, nn = Math.ceil(L * 2 / .8); i < nn; i++) { const u = -L + .4 + i * (L * 2 - .8) / Math.max(1, nn - 1); A.s(['morkgron', 'lov', '#4f9a4a'][i % 3], .62, s.x + (lang ? u : 0), .55, s.z + (lang ? 0 : u), 1, 1.05, 1, 1); if (i % 2) A.s('rosa', .09, s.x + (lang ? u : 0) + .1, 1.1, s.z + (lang ? 0 : u) + .3, 1, 1, 1, 0); } A.b('#7d5a3d', s.hx * 2, .16, s.hz * 2, s.x, 0, s.z); } else for (let v = 0; v < 2; v++) for (let i = 0, nn = Math.ceil(L * 2 / .75); i < nn; i++) { const u = -L + (i + .5) * L * 2 / nn, w = L * 2 / nn * .94; A.b(['sten', '#b3a28f', '#d2c5b6'][(i + v) % 3], lang ? w : s.hz * 0 + s.hx * 2 * (1 - v * .12), .42, lang ? s.hz * 2 * (1 - v * .12) : w, s.x + (lang ? u : 0), v * .42, s.z + (lang ? 0 : u), 0, 0, 0, .93); } } const m = new T.Mesh(A.klar(), MAT); m.castShadow = m.receiveShadow = true; m.egen = 1; this.fast.add(m); }
  }
  // kulisserna utanför banan: samma föremål, tätt runt kanten men lågt på kamerans sida
  dekor(b) {
    const r = slump(b.w * 31 + 9), per = new Map(), l = []; for (let f = 0; f < 420 && l.length < 60; f++) { const sida = r(), D = b.B + 2.6, a = (r() * 2 - 1) * (b.B + 9), ut = D + r() * 9, nara = sida > .62, [x, z] = sida < .34 ? [a, -ut] : sida < .48 ? [-ut, a] : sida < .62 ? [ut, a] : [(r() * 2 - 1) * (b.B + 3), ut - .4], id = this.M.dekor[nara ? 3 + Math.floor(r() * 3) : Math.floor(r() * 6)], pr = PRYLAR[id], rad = bred(pr) * 1.1; if (nara && hojd(pr) > 1.7 || x > D - 1 && z > b.B * .4 && hojd(pr) > 3 || Math.max(Math.abs(x), Math.abs(z)) - rad < b.B + 1.2 || l.some((o) => Math.hypot(o.x - x, o.z - z) < o.rad + rad + .3)) continue; l.push({ x, z, id, rad, vr: sida < .34 ? (r() - .5) * .4 : sida < .48 ? PI / 2 : sida < .62 ? -PI / 2 : r() * 6 }); }
    for (const o of l) { if (!per.has(o.id)) per.set(o.id, []); per.get(o.id).push(o); }
    const ner = b.varld === 'hamn' ? -.9 : 0; for (const [id, ol] of per) { const m = new T.InstancedMesh(form(id), MAT, ol.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; ol.forEach((o, i) => { m4.compose(p.set(o.x, hojd(PRYLAR[id]) / 2 + ner, o.z), q.setFromAxisAngle(sk.set(0, 1, 0), o.vr), sk.set(1, 1, 1)); m.setMatrixAt(i, m4); fg.setScalar(.9); m.setColorAt(i, fg); }); this.fast.add(m); }
    // vimplar runt marknaden, snören med lyktor om vintern
    if (b.varld === 'marknad' || b.varld === 'vinter') { const A = new Form(), D = b.B + 1.5, st = 4; for (const s of [-1, 1]) for (let z = -D; z <= D * .5; z += st) { A.c('mork', .06, .08, 2.6, 6, s * D, 0, z); for (let i = 0; i < 6 && z + st <= D * .5 + st; i++) { const u = (i + .5) / 6; A.lagg(new T.CylinderGeometry(.16, 0, .34, 3), ['rod', 'gul', 'gron', 'vit', 'bla', 'rosa'][i], s * D, 2.35 - Math.sin(u * PI) * .5, z + u * st, 0, s * PI / 2, 0, 1, 1, .35); } } const m = new T.Mesh(A.klar(), MAT); m.castShadow = true; m.egen = 1; this.fast.add(m); }
  }
  satt(k) {
    let s = k.borta ? 0 : 1, x = k.x, y = k.y, z = k.z; q.set(k.qx, k.qy, k.qz, k.qw);
    if (k.skakar > 0 && !k.vaken) { const u = Math.sin(this.t * 46) * .055 * k.skakar; q2.setFromAxisAngle(sk.set(Math.cos(k.nr), 0, Math.sin(k.nr)), u); q.premultiply(q2); }
    if (k.gar && !k.vaken) { y += Math.abs(Math.sin(this.t * 9 + k.nr)) * (k.p.k > 2 ? .02 : .09); if (k.p.k < 3) { q2.setFromAxisAngle(sk.set(1, 0, 0), Math.sin(this.t * 9 + k.nr) * .1); q.multiply(q2); } if (k.p.id === 'lok') { q2.setFromAxisAngle(sk.set(0, 1, 0), k.gar.fart > 0 ? -PI / 2 : PI / 2); q.multiply(q2); } else if (k.p.varld === 'alla') { q2.setFromAxisAngle(sk.set(0, 1, 0), k.gar.fart > 0 ? -PI / 2 : PI / 2); q.multiply(q2); } }
    if (k.p.id === 'klocka' && !k.vaken) { y += .16 + Math.sin(this.t * 3 + k.nr) * .08; q2.setFromAxisAngle(sk.set(0, 1, 0), this.t * 1.4); q.multiply(q2); } if (k.guld && !k.vaken) { s = 1.15 + Math.sin(this.t * 4) * .05; }
    if (k.in < 1) { s *= k.in < 0 ? 0 : 1 + Math.sin(k.in * PI) * .25 - (1 - k.in) ; s = Math.max(0, s); }
    m4.compose(p.set(x, y, z), q, sk.set(s, s, s)); k.inst.setMatrixAt(k.nr, m4); k.inst.instanceMatrix.needsUpdate = true;
  }
  sattHog(k, i) { const s = this.hog.s[i] * (k.r + .14); m4.compose(p.set(k.x, .1 * s, k.z), q.identity(), sk.set(s, s * 1.15, s)); this.hog.o.setMatrixAt(i, m4); this.hog.o.instanceMatrix.needsUpdate = true; }
  // sakerna ramlar ner på plats när banan börjar
  in() { for (const k of this.R.saker) k.in = -Math.hypot(k.x - this.b.x, k.z - this.b.z) * .035 - .05; this.inT = 1.7; }
  steg(dt, R, styr = null) {
    this.t += dt; const H = this.hal, r = R.r, vit = this.inT > 0; if (vit) this.inT -= dt;
    if (vit || this.inT !== undefined) { if (vit || !this.inKlar) for (const k of R.saker) if (k.in < 1) { k.in = vit ? Math.min(1, k.in + dt * 3.4) : 1; this.satt(k); } this.inKlar = !vit; }
    for (const k of R.fysik.vakna) this.satt(k); for (const k of R.saker) { if (k.borta) { if (!k.stangd) { k.stangd = 1; this.satt(k); } continue; } if (k.vaken) { if (k.barn) for (const b of k.barn) this.satt(b); k.rord = 1; continue; } if (k.rord) { k.rord = 0; this.satt(k); } if (k.skakar > 0) { k.skakar -= dt * 1.8; this.satt(k); if (k.barn) for (const b of k.barn) this.satt(b); } else if (k.gar || k.guld || k.p.id === 'klocka') this.satt(k); }
    if (this.hog) this.hog.l.forEach((k, i) => { if (this.hog.s[i] <= 0) return; if (k.borta || k.vaken || Math.hypot(k.x - R.x, k.z - R.z) < r + 1.5 || this.hog.s[i] < 1) { if (this.hog.s[i] === 1) this.luft.puff(k.x, .3, k.z, .5, 6, '#ffffff'); this.hog.s[i] = Math.max(0, this.hog.s[i] - dt * 5); this.sattHog(k, i); } });
    // hålet studsar till när det växer
    this.vax = Math.max(0, (this.vax || 0) - dt * 2.2); const st = 1 + Math.sin(this.vax * PI) * .13, rr = r * st; H.position.set(R.x, 0, R.z); H.scale.set(rr, rr, rr); this.kant.rotation.y = this.kantId === 'jord' ? 0 : this.kant.rotation.y - (R.vx || 0) * dt * .12; HAL.value.set(R.x, R.z, rr, this.genom === false ? 0 : 1);
    // Mumsa tittar upp, duckar när något ramlar och tittar åt det håll man styr
    const M = this.mumsa; let nara = 0; for (const k of R.fysik.vakna) if (k.ryms && k.y < .35 && Math.hypot(k.x - R.x, k.z - R.z) < r * 1.1) nara = Math.max(nara, k.p.k > 2 ? 1 : .55); this.duck += ((nara ? nara : 0) - this.duck) * Math.min(1, dt * (nara ? 14 : 4)); const vx = R.vx / 5, vz = R.vz / 5; this.lx = lerp(this.lx || 0, vx, Math.min(1, dt * 6)); this.lz = lerp(this.lz || 0, vz, Math.min(1, dt * 6));
    const ms = rr * .62; M.g.scale.setScalar(ms); M.g.position.set(R.x + this.lx * rr * .12, -rr * (.5 + this.duck * 1.6) + Math.sin(this.t * 2.4) * rr * .02, R.z - rr * .06 + this.lz * rr * .08); M.g.rotation.set(-.98 - this.lz * .18, this.lx * .45, -this.lx * .1); M.titta(this.lx * 1.2, -this.lz + .4); M.rora(this.t); M.armar.forEach((a, i) => { a.position.y = -.12 + Math.sin(this.t * 3 + i) * .03; });
    this.lampa.position.set(R.x, rr * 1.4 + .8, R.z); this.luft.steg(dt, this.t, R, this.kam);
    this.kamera(dt, R, styr);
  }
  kamera(dt, R) {
    const C = this.S.kam, K = this.kam, fov = this.S.fov, asp = this.S.asp, bredd = 7.4 + R.r * 5.2, h = Math.tan(fov * PI / 360), d = Math.max(bredd / (2 * h * asp), (10 + R.r * 7) / (2 * h)) * this.zoom; K.d = K.d === null ? d : lerp(K.d, d, Math.min(1, dt * 2.2)); const f = Math.min(1, dt * 5.5), g = Math.max(0, this.b.B - bredd * .33); K.x = lerp(K.x, Math.max(-g, Math.min(g, R.x)), f); K.z = lerp(K.z, Math.max(-this.b.B + 3, Math.min(this.b.B - 1, R.z)), f);
    const v = 57 * PI / 180, s = this.skak; this.skak = Math.max(0, s - dt * 2.4); const sx = Math.sin(this.t * 71) * s * s * .5, sz = Math.cos(this.t * 63) * s * s * .5; C.position.set(K.x + sx, Math.sin(v) * K.d, K.z + Math.cos(v) * K.d + sz); C.lookAt(K.x + sx, 0, K.z + sz - K.d * .012); KAM.value.copy(C.position); this.S.ljusVid(K.x, K.z, bredd * 1.15 + 4);
  }
  // visar vägen: närmaste sak som fattas och som ryms
  peka(k) { const P = this.pil; P.visible = !!k; if (!k) return; const R = this.R, a = Math.atan2(k.x - R.x, k.z - R.z), d = R.r * 1.35 + .45 + Math.sin(this.t * 6) * .1, s = .7 + R.r * .35; P.position.set(R.x + Math.sin(a) * d, .35, R.z + Math.cos(a) * d); P.rotation.set(PI / 2, 0, -a, 'YXZ'); P.rotation.set(0, 0, 0); P.quaternion.setFromUnitVectors(sk.set(0, 1, 0), p.set(Math.sin(a), 0, Math.cos(a))); P.scale.setScalar(s); }
  skarm(x, y, z) { p.set(x, y, z).project(this.S.kam); return { x: (p.x + 1) / 2 * this.S.w, y: (1 - p.y) / 2 * this.S.h }; }
}
