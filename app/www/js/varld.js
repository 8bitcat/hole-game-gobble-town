// Ritar en runda: marken med hålet, sakerna (en instansritning per sort), väder, partiklar och kameran som följer hålet.
import * as T from '../vendor/three.module.js';
import { Form } from './form.js';
import { form } from './modell.js';
import { kantForm, SKEN } from './kanter.js';
import { Mumsa } from './mumsa.js';
import { PRYLAR, hojd, bred } from './prylar.js';
import { slump } from './banor.js';
import { blomma } from './delar.js';
import { LUFT } from './luft.js';
import { MARK, gorMark } from './mark.js';
import { AndraHal } from './andrahal.js';
const PI = Math.PI, m4 = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), p = new T.Vector3(), sk = new T.Vector3(), fg = new T.Color();
export const lerp = (a, b, f) => a + (b - a) * f;
export const HAL = { value: new T.Vector4(0, 0, .5, 0) }, KAM = { value: new T.Vector3() }, TID = { value: 0 }, HAV = { value: 0 }, SNO = { value: 0 }, HALAR = { value: Array.from({ length: 7 }, () => new T.Vector4()) };   // HALAR: de andra hålen (x, z, radie)
const ANDRA = 'uniform vec4 uHalar[7];\n', ANDRAHAL = (g) => `for (int i = 0; i < 7; i++) { float rl = uHalar[i].z; if (rl > 0.) { float l2 = length(vW.xz - uHalar[i].xy); ${g} } }`;
// glimten på glas, metall och glasyr och en svag ljus kant uppåt. Räknas bara där solen når, så skuggorna förblir lugna.
const GLIMT = `
      #if NUM_DIR_LIGHTS > 0
      { vec3 vd = normalize(vViewPosition), hv = normalize(directionalLights[0].direction + vd); float sol = clamp(dot(reflectedLight.directDiffuse, vec3(1.2)), 0., 1.), gl = pow(max(dot(normal, hv), 0.), 26.);
        outgoingLight += vec3(1., .95, .84) * sol * gl * vG * .55 + diffuseColor.rgb * pow(1. - max(dot(normal, vd), 0.), 3.) * .22; }
      #endif
`;
// sakerna: mörknar nedåt i hålet, och det som skymmer hålet blir genombrutet
export function sakMat({ guld, mark, ...extra } = {}) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, ...extra });
  m.onBeforeCompile = (s) => {
    s.uniforms.uHal = HAL; s.uniforms.uKam = KAM; s.uniforms.uHalar = HALAR; s.uniforms.uSno = SNO;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; attribute float glans; varying float vG; varying float vSn;').replace('#include <project_vertex>', '#include <project_vertex>\nvG = glans; vSn = 0.;\nvec4 wq = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nvSn = step(.38, position.y); wq = instanceMatrix * wq;\n#endif\nvW = (modelMatrix * wq).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying float vG; varying float vSn; uniform float uSno; uniform vec4 uHal; uniform vec3 uKam; ' + ANDRA)
      .replace('#include <opaque_fragment>', GLIMT + '#include <opaque_fragment>')
      .replace('#include <color_fragment>', `#include <color_fragment>
      ${guld ? 'diffuseColor.rgb = vec3(1., .68, .13) * (.5 + .75 * dot(diffuseColor.rgb, vec3(.3, .6, .1)));' : ''}
      ${mark ? 'if (length(vW.xz - uHal.xy) < uHal.z * 1.04 && vW.y > -.4) discard; ' + ANDRAHAL('if (l2 < rl * 1.04 && vW.y > -.4) discard;') : ''}
      ${guld || mark ? '' : 'if (uSno > .5 && vSn > .5) { vec3 nw = normalize(cross(dFdx(vW), dFdy(vW))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.9, .95, 1.), smoothstep(.5, .72, nw.y)); }'}
      if (vW.y < 0.) diffuseColor.rgb *= clamp(1. + vW.y * .5 / uHal.z, .2, 1.);
      if (uHal.w > .5 && vW.y > .3 && vW.z - uHal.y > uHal.z * 1.12) { vec3 h = vec3(uHal.x, 0., uHal.y), d = normalize(uKam - h), v = vW - h; float a = length(v - d * dot(v, d)); float br = uHal.w > 1.5 ? uHal.z * 1.7 + 1.3 : uHal.z * 1.25 + .3; if (a < br) { vec2 f = mod(gl_FragCoord.xy, 4.); if (mod(f.x + f.y, 2.) < 1. || a < br * .78 && mod(f.x, 2.) < 1.) discard; } }`);
  };
  m.customProgramCacheKey = () => 'sak' + (guld ? 1 : 0) + (mark ? 'm' : '');   // annars delar guldet och det vanliga materialet program
  return m;
}
export const MAT = sakMat(), GULDMAT = sakMat({ emissive: '#5a3600', guld: true }), MARKMAT = sakMat({ mark: true });
// havet i hamnen: vågstråk som rör sig och skum mot kajen
const VATTEN = `if (vW.y < -.6) { float w = sin(vW.x * .9 + sin(vW.z * .7 + uTid * .7) * 1.7 + uTid * .4) * sin(vW.z * 1.3 + sin(vW.x * .55 - uTid * .5) * 1.5);
  diffuseColor.rgb += vec3(.16, .22, .24) * (smoothstep(.80, .84, w) - smoothstep(.93, .97, w) * .5);
  float kaj = max(abs(vW.x), abs(vW.z)) - uHav, sk = .34 + .16 * sin(vW.x * 1.7 + vW.z * 1.3 + uTid * 1.4) + .08 * sin(vW.x * 4.1 - vW.z * 3.3 - uTid); if (kaj < sk) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .96, .97), kaj < sk - .16 ? .75 : .35); }
`;
// skenet på marken runt en lysande kant
const SKENFORM = (() => { const g = new T.RingGeometry(1.0, 2.1, 40, 1), n = g.attributes.position.count, f = new Float32Array(n * 4).fill(1); for (let i = 0; i < n; i++) f[i * 4 + 3] = Math.hypot(g.attributes.position.getX(i), g.attributes.position.getY(i)) < 1.5 ? 1 : 0; g.setAttribute('color', new T.BufferAttribute(f, 4)); g.rotateX(-PI / 2); return g; })();
export function skenet(m, kant) { let s = m.userData.sken; if (!SKEN[kant]) { if (s) s.visible = false; return; } if (!s) { s = m.userData.sken = new T.Mesh(SKENFORM, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, opacity: .8, fog: false })); s.position.y = .035; s.renderOrder = 2; m.add(s); } s.visible = true; s.material.color.set(SKEN[kant][0]); }
export class Varld {
  constructor(scen) { // scen: Scen ur scen.js
    this.S = scen; this.g = new T.Group(); this.t = 0; this.skak = 0; this.zoom = 1;
    this.markMat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    this.markMat.onBeforeCompile = (s) => { s.uniforms.uHal = HAL; s.uniforms.uHalar = HALAR; s.uniforms.uTid = TID; s.uniforms.uHav = HAV; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform vec4 uHal; uniform float uTid; uniform float uHav; ' + ANDRA).replace('#include <color_fragment>', '#include <color_fragment>\n' + VATTEN + 'vec2 hd = vW.xz - uHal.xy; float l = length(hd); if (l < uHal.z && vW.y > -.4) discard; diffuseColor.rgb *= 1. - .28 * smoothstep(uHal.z * 1.75, uHal.z, l); ' + ANDRAHAL('if (l2 < rl && vW.y > -.4) discard; diffuseColor.rgb *= 1. - .28 * smoothstep(rl * 1.75, rl, l2);')); };
    // hålet: en schaktvägg i jordlager, mörk botten och Mumsa som tittar upp
    const A = new Form(), lag = ['#b57d52', '#9b6540', '#8d5937', '#7a4a2e', '#75482d', '#5b3826', '#4c2f22', '#43291f', '#2c1b18', '#1d1213'], hoj = [.1, .13, .19, .24, .28, .4, .5, .7, .9, .8], n = 26; let y = 0;
    for (let i = 0; i < lag.length; i++) { const h = hoj[i], a = 1 - i * .008, g = new T.CylinderGeometry(a + (i % 2 ? .0 : .012), a - .008 - (i % 2 ? .02 : 0), h, n, 1, true); g.scale(-1, 1, 1); A.lagg(g, lag[i], 0, y - h / 2, 0, 0, i * .13, 0, 1, 1, 1, .14); y -= h; }
    A.lagg(new T.CircleGeometry(.95, n), '#140c0e', 0, y, 0, -PI / 2);
    for (let i = 0; i < 22; i++) { const a = i * 2.4, d = -.1 - (i % 6) * .17, x = Math.cos(a), z = Math.sin(a), s = i % 7; if (s === 3) A.lagg(new T.OctahedronGeometry(.05), ['is', 'rosa', 'lila'][i % 3], x * .96, d, z * .96, .4, a); else if (s === 5) for (let k = 0; k < 3; k++) A.c('#b98a5c', .008, .014, .16, 4, x * (.96 - k * .02), d - .1 - k * .07, z * (.96 - k * .02) + k * .02, .2, 0, k * .3 - .3); else if (s === 6) A.b('vit', .13, .032, .032, x * .96, d, z * .96, 0, -a + PI / 2, .4).s('vit', .026, x * .96, d + .05, z * .96 + .04, 1, 1, 1, 0); else A.s(['#c39a6b', '#6d4430', '#93877b', '#b9a48c'][i % 4], .042 + (i % 3) * .014, x * .97, d, z * .97, 1.2, .9, 1, 1); }
    this.schakt = new T.Mesh(A.klar(), new T.MeshBasicMaterial({ vertexColors: true })); this.kant = new T.Mesh(kantForm('jord'), MAT); this.kant.castShadow = this.kant.receiveShadow = true;
    this.mumsa = new Mumsa(sakMat(), { huvud: true }); for (const o of this.mumsa.g.children) o.traverse((x) => { x.castShadow = false; }); this.duck = 0; this.hal = new T.Group(); this.hal.add(this.schakt, this.kant); this.g.add(this.hal, this.mumsa.g);
    this.lampa = new T.PointLight('#ffd98a', 0, 0, 1.4); this.g.add(this.lampa);
    // pilen vid kanten som visar vägen till det som fattas
    this.pil = new T.Mesh(new Form().c('gul', 0, .34, .5, 4, 0, -.25, 0).klar(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false })); this.pil.renderOrder = 9; this.pil.visible = false; this.g.add(this.pil);
    // magneten: två ringar som drar sig inåt, och streck efter sakerna som glider in
    this.mag = new T.Group(); for (let i = 0; i < 3; i++) { const o = new T.Mesh(new T.RingGeometry(.93, 1, 56).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#fff0c2', transparent: true, opacity: 0, depthTest: false })); o.renderOrder = 7; this.mag.add(o); } this.magO = 0; this.streck = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2).translate(-.5, 0, 0), new T.MeshBasicMaterial({ color: '#fff6dc', transparent: true, opacity: .75, depthTest: false }), 60); this.streck.frustumCulled = false; this.streck.count = 0; this.streck.renderOrder = 7; this.g.add(this.mag, this.streck);
    this.luft = new LUFT(this.g); this.typer = new Map(); this.andra = new AndraHal(this);
  }
  bygg(R, kant = 'jord') { // R = Runda
    this.rensa(); const b = this.b = R.bana; this.R = R; this.M = MARK[b.varld]; this.t = 0; this.v = b.vand; this.kant.geometry = kantForm(kant); this.kantId = kant; skenet(this.kant, kant);
    this.fast = new T.Group(); this.g.add(this.fast); this.markGor(b); this.dekor(b);
    const per = new Map(); for (const k of R.saker) { const id = (k.guld ? '*' : '') + k.p.id; if (!per.has(id)) per.set(id, []); per.get(id).push(k); }
    for (const [id, l] of per) { const guld = id[0] === '*', o = new T.InstancedMesh(form(guld ? id.slice(1) : id), guld ? GULDMAT : MAT, l.length); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; l.forEach((k, i) => { k.inst = o; k.nr = i; k.f0 = 1; this.satt(k); }); this.fast.add(o); this.typer.set(id, { o, l }); }
    this.hog = null; if (this.v.has('sno')) { const l = R.saker.filter((k) => k.p.k === 1 && !k.gar && !k.ovanpa && !k.guld && Math.hypot(k.x - b.x, k.z - b.z) > 3.4); this.hog = { l, o: new T.InstancedMesh(new Form().s('#ffffff', 1, 0, 0, 0, 1, .8, 1, 1).klar(), MAT, l.length || 1), s: l.map(() => 1) }; this.hog.o.castShadow = true; this.hog.o.frustumCulled = false; l.forEach((k, i) => this.sattHog(k, i)); this.fast.add(this.hog.o); }
    this.S.stamning(this.M, this.v); this.luft.satt(this.v, b); this.kam = { x: R.x, z: R.z, d: null }; this.duck = 0; this.steg(0, R); this.S.scen.add(this.g); this.S.forbered(this.g);
  }
  rensa() { if (!this.fast) return; this.andra.rensa(); this.fast.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (o.egen) o.geometry.dispose(); }); this.g.remove(this.fast); this.fast = null; this.typer.clear(); this.luft.rensa(); SNO.value = 0; this.S.scen.remove(this.g); }
  // golvet, kanten och omgivningen ritas i mark.js; här läggs murarna till
  markGor(b) {
    const { mark, upp, halv } = gorMark(b), o = new T.Mesh(mark, this.markMat), u = new T.Mesh(upp, MARKMAT), A = new Form(); o.receiveShadow = u.receiveShadow = u.castShadow = true; o.egen = u.egen = 1; HAV.value = halv; this.fast.add(o, u);
    // murar: det som hålet måste gå runt
    if (b.sten.length) {
      for (const s of b.sten) {
        const lang = s.hx > s.hz, L = lang ? s.hx : s.hz, D = lang ? s.hz : s.hx, P = (u, d) => (lang ? [s.x + u, s.z + d] : [s.x + d, s.z + u]);
        if (this.v.has('hack')) { const nn = Math.ceil(L * 2 / .7); A.b('#7d5a3d', s.hx * 2, .16, s.hz * 2, s.x, 0, s.z); for (let i = 0; i < nn; i++) { const w = -L + .4 + i * (L * 2 - .8) / Math.max(1, nn - 1), [x, z] = P(w, 0); A.s(['morkgron', '#4a9c62', '#4f9a4a'][i % 3], .6, x, .52, z, 1, 1.05, 1, 2).s('lov', .36, x + .1, .92, z - .05, 1, .7, 1, 1); for (let k = 0; k < 7; k++) { const a = k * 2.4 + i, t = .35 + (k % 3) * .4; A.l(k % 2 ? 'ljusgron' : 'lov', .26, .16, x + Math.cos(a) * .56 * Math.sin(t + .5), .5 + Math.cos(t) * .6, z - Math.sin(a) * .56 * Math.sin(t + .5), a, .5); } if (i % 2) blomma(A, i % 4 === 1 ? 'rosa' : 'vit', x + .12, 1.14, z + .2, .13); } }
        else { for (let v = 0; v < 2; v++) { const nn = Math.max(1, Math.ceil(L * 2 / .82)), fo = v ? .5 : 0; for (let i = 0; i < nn + (v ? 1 : 0); i++) { const a = Math.max(0, (i - fo) / nn), c = Math.min(1, (i - fo + 1) / nn), w = (c - a) * L * 2 * .965, [x, z] = P(-L + (a + c) * L, 0), d = D * 2 * (1 - v * .1); A.b(['sten', '#b3a28f', '#d2c5b6', '#bfae9b'][(i * 3 + v) % 4], lang ? w : d, .36, lang ? d : w, x, v * .36, z, 0, 0, 0, .95, .045); } } const nn = Math.max(1, Math.ceil(L * 2 / 1.3)); for (let i = 0; i < nn; i++) { const w = L * 2 / nn * .98, [x, z] = P(-L + (i + .5) * L * 2 / nn, 0), d = D * 2 * 1.02; A.b(i % 2 ? 'ljussten' : '#d6cab9', lang ? w : d, .14, lang ? d : w, x, .72, z, 0, 0, 0, .97, .04); if (i % 2 === 0) { const [q, t] = P(-L + (i + .3) * L * 2 / nn, D * .8); if (b.varld === 'vinter') A.s('sno', .3, x, .85, z, 1.5, .4, 1.1, 1); else A.s('lov', .11, q, .84, t, 1.6, .5, 1, 1).s('#6aa643', .09, q + .05, .7, t + .06, 1, 1, .7, 1); } } }
      }
      const m = new T.Mesh(A.klar(), MAT); m.castShadow = m.receiveShadow = true; m.egen = 1; this.fast.add(m); }
  }
  // kulisserna utanför banan: samma föremål, tätt runt kanten men lågt på kamerans sida
  dekor(b) {
    const r = slump(b.w * 31 + 9), per = new Map(), l = []; for (let f = 0; f < 420 && l.length < 60; f++) { const sida = r(), D = b.B + 2.6, a = (r() * 2 - 1) * (b.B + 9), ut = D + r() * 9, nara = sida > .62, [x, z] = sida < .34 ? [a, -ut] : sida < .48 ? [-ut, a] : sida < .62 ? [ut, a] : [(r() * 2 - 1) * (b.B + 3), ut - .4], id = this.M.dekor[nara ? 3 + Math.floor(r() * 3) : Math.floor(r() * 6)], pr = PRYLAR[id], rad = bred(pr) * 1.1; if (nara && hojd(pr) > 1.7 || x > D - 1 && z > b.B * .4 && hojd(pr) > 3 || Math.max(Math.abs(x), Math.abs(z)) - rad < b.B + 1.2 || l.some((o) => Math.hypot(o.x - x, o.z - z) < o.rad + rad + .3)) continue; l.push({ x, z, id, rad, vr: sida < .34 ? (r() - .5) * .4 : sida < .48 ? PI / 2 : sida < .62 ? -PI / 2 : r() * 6 }); }
    for (const o of l) { if (!per.has(o.id)) per.set(o.id, []); per.get(o.id).push(o); }
    const ner = b.varld === 'hamn' ? -.9 : 0; for (const [id, ol] of per) { const m = new T.InstancedMesh(form(id), MAT, ol.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; ol.forEach((o, i) => { m4.compose(p.set(o.x, hojd(PRYLAR[id]) / 2 + ner, o.z), q.setFromAxisAngle(sk.set(0, 1, 0), o.vr), sk.set(1, 1, 1)); m.setMatrixAt(i, m4); fg.setScalar(.9); m.setColorAt(i, fg); }); this.fast.add(m); }
    // vimplar runt marknaden, snören med lyktor om vintern
    if (b.varld === 'marknad' || b.varld === 'vinter') { const A = new Form(), D = b.B + 1.5, st = 4; for (const s of [-1, 1]) for (let z = -D; z <= D * .5; z += st) { A.c('mork', .06, .08, 2.6, 8, s * D, 0, z).s('guld', .11, s * D, 2.66, z, 1, 1, 1, 1); for (let i = 0; i < 6 && z + st <= D * .5 + st; i++) { const u = (i + .5) / 6; A.lagg(new T.CylinderGeometry(.16, 0, .34, 3), ['rod', 'gul', 'gron', 'vit', 'bla', 'rosa'][i], s * D, 2.35 - Math.sin(u * PI) * .5, z + u * st, 0, s * PI / 2, 0, 1, 1, .35); if (i < 6) { const u0 = i / 6, y0 = 2.54 - Math.sin(u0 * PI) * .5, y1 = 2.54 - Math.sin((i + 1) / 6 * PI) * .5; A.b('ljus', .03, .03, st / 6 * 1.05, s * D, (y0 + y1) / 2, z + u * st, -Math.atan2(y1 - y0, st / 6), 0, 0, 1, 0); } } } const m = new T.Mesh(A.klar(), MAT); m.castShadow = true; m.egen = 1; this.fast.add(m); }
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
    this.t += dt; TID.value = this.t; const H = this.hal, r = R.r, vit = this.inT > 0; if (vit) this.inT -= dt;
    if (vit || this.inT !== undefined) { if (vit || !this.inKlar) for (const k of R.saker) if (k.in < 1) { k.in = vit ? Math.min(1, k.in + dt * 3.4) : 1; this.satt(k); } this.inKlar = !vit; }
    for (const k of R.fysik.vakna) this.satt(k); for (const k of R.saker) { if (k.borta) { if (!k.stangd) { k.stangd = 1; this.satt(k); } continue; } if (k.vaken) { if (k.barn) for (const b of k.barn) this.satt(b); k.rord = 1; continue; } if (k.rord) { k.rord = 0; this.satt(k); } if (k.skakar > 0) { k.skakar -= dt * 1.8; this.satt(k); if (k.barn) for (const b of k.barn) this.satt(b); } else if (k.gar || k.guld || k.p.id === 'klocka') this.satt(k); }
    if (this.hog) this.hog.l.forEach((k, i) => { if (this.hog.s[i] <= 0) return; if (k.borta || k.vaken || Math.hypot(k.x - R.x, k.z - R.z) < r + 1.5 || this.hog.s[i] < 1) { if (this.hog.s[i] === 1) this.luft.puff(k.x, .3, k.z, .5, 6, '#ffffff'); this.hog.s[i] = Math.max(0, this.hog.s[i] - dt * 5); this.sattHog(k, i); } });
    // hålet studsar till när det växer
    this.vax = Math.max(0, (this.vax || 0) - dt * 2.2); const st = 1 + Math.sin(this.vax * PI) * .13, rr = r * st; H.position.set(R.x, 0, R.z); H.scale.set(rr, rr, rr); this.kant.rotation.y = this.kantId === 'jord' ? 0 : this.kant.rotation.y - (R.vx || 0) * dt * .12; HAL.value.set(R.x, R.z, rr, this.genom ?? 1); this.andra.steg(dt, R);
    // Mumsa tittar upp, duckar när något ramlar och tittar åt det håll man styr
    const M = this.mumsa; let nara = 0; for (const k of R.fysik.vakna) if (k.ryms && k.y < .35 && Math.hypot(k.x - R.x, k.z - R.z) < r * 1.1) nara = Math.max(nara, k.p.k > 2 ? 1 : .55); this.duck += ((nara ? nara : 0) - this.duck) * Math.min(1, dt * (nara ? 14 : 4)); const vx = R.vx / 5, vz = R.vz / 5; this.lx = lerp(this.lx || 0, vx, Math.min(1, dt * 6)); this.lz = lerp(this.lz || 0, vz, Math.min(1, dt * 6));
    const ms = rr * .62; M.g.scale.setScalar(ms); M.g.position.set(R.x + this.lx * rr * .12, -rr * (.5 + this.duck * 1.6) + Math.sin(this.t * 2.4) * rr * .02, R.z - rr * .06 + this.lz * rr * .08); M.g.rotation.set(-.98 - this.lz * .18, this.lx * .45, -this.lx * .1); M.titta(this.lx * 1.2, -this.lz + .4); M.rora(this.t); M.armar.forEach((a, i) => { a.position.y = -.12 + Math.sin(this.t * 3 + i) * .03; });
    this.magnetSteg(dt, R); this.lampa.position.set(R.x, rr * 1.4 + .8, R.z); this.luft.steg(dt, this.t, R, this.kam);
    this.kamera(dt, R, styr);
  }
  magnetSteg(dt, R) {
    this.magO += ((R.magnet > 0 ? 1 : 0) - this.magO) * Math.min(1, dt * 7); const M = this.mag, S = this.streck; M.visible = this.magO > .02; if (!M.visible) { S.count = 0; return; } const ute = R.r + 3.2, inne = R.r * 1.1;
    M.position.set(R.x, .07, R.z); M.children.forEach((o, i) => { const f = i ? (this.t * .75 + i * .5) % 1 : 0; o.scale.setScalar(i ? ute + (inne - ute) * f : ute); o.material.opacity = this.magO * (i ? Math.sin(f * PI) * .6 : .6); }); let n = 0;
    for (const k of R.fysik.vakna) { if (n >= 60 || k.borta || k.y < 0) continue; const v = Math.hypot(k.vx, k.vz); if (v < 1.2) continue; const l = Math.min(1.5, v * .22) + k.r; S.setMatrixAt(n++, m4.compose(p.set(k.x, .12, k.z), q.setFromAxisAngle(sk.set(0, 1, 0), Math.atan2(-k.vz, k.vx)), sk.set(l, 1, Math.min(.14, k.r * .5)))); } S.count = n; S.instanceMatrix.needsUpdate = true;
  }
  kamera(dt, R) {
    const C = this.S.kam, K = this.kam, fov = this.S.fov, asp = this.S.asp, bredd = 7.4 + R.r * 5.2, h = Math.tan(fov * PI / 360), d = Math.max(bredd / (2 * h * asp), (10 + R.r * 7) / (2 * h)) * this.zoom; K.d = K.d === null ? d : lerp(K.d, d, Math.min(1, dt * 2.2)); const f = Math.min(1, dt * 5.5), g = Math.max(0, this.b.B - bredd * .33); K.x = lerp(K.x, Math.max(-g, Math.min(g, R.x)), f); K.z = lerp(K.z, Math.max(-this.b.B + 3, Math.min(this.b.B - 1, R.z)), f);
    const v = 57 * PI / 180, s = this.skak; this.skak = Math.max(0, s - dt * 2.4); const sx = Math.sin(this.t * 71) * s * s * .5, sz = Math.cos(this.t * 63) * s * s * .5; C.position.set(K.x + sx, Math.sin(v) * K.d, K.z + Math.cos(v) * K.d + sz); C.lookAt(K.x + sx, 0, K.z + sz - K.d * .012); KAM.value.copy(C.position); this.S.ljusVid(K.x, K.z, bredd * 1.15 + 4);
  }
  // visar vägen: närmaste sak som fattas och som ryms
  peka(k) { const P = this.pil; P.visible = !!k; if (!k) return; const R = this.R, a = Math.atan2(k.x - R.x, k.z - R.z), d = R.r * 1.35 + .45 + Math.sin(this.t * 6) * .1, s = .7 + R.r * .35; P.position.set(R.x + Math.sin(a) * d, .35, R.z + Math.cos(a) * d); P.rotation.set(PI / 2, 0, -a, 'YXZ'); P.rotation.set(0, 0, 0); P.quaternion.setFromUnitVectors(sk.set(0, 1, 0), p.set(Math.sin(a), 0, Math.cos(a))); P.scale.setScalar(s); }
  skarm(x, y, z) { p.set(x, y, z).project(this.S.kam); return { x: (p.x + 1) / 2 * this.S.w, y: (1 - p.y) / 2 * this.S.h }; }
}
