// Ritmotorn: en enda WebGL-yta som delas av banorna och grottan. Storleken sätts en gång (och när telefonen vrids).
import * as T from '../vendor/three.module.js';
export class Scen {
  constructor(duk) {
    this.duk = duk; this.r = new T.WebGLRenderer({ canvas: duk, antialias: true, stencil: true, powerPreference: 'high-performance' }); this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFShadowMap; this.scen = new T.Scene(); this.scen.background = new T.Color('#2b1d26'); this.kam = new T.PerspectiveCamera(36, 1, .5, 700); this.fov = 36;
    this.hemi = new T.HemisphereLight('#fff3da', '#b98a63', 1.9); this.sol = new T.DirectionalLight('#fff0d0', 2.5); this.sol.castShadow = true; this.sol.shadow.mapSize.set(2048, 2048); this.sol.shadow.bias = -.0006; this.sol.shadow.normalBias = .03; this.sol.shadow.radius = 1.8; this.scen.add(this.hemi, this.sol, this.sol.target); this.matt(); let v = innerWidth > innerHeight; addEventListener('resize', () => { const n = innerWidth > innerHeight; if (n !== v || Math.abs(innerWidth - this.w) > 40 || Math.abs(innerHeight - this.h) > 160) { v = n; this.matt(); this.vidVrid?.(); } });
  }
  matt() { this.w = innerWidth; this.h = innerHeight; const px = this.w * this.h, d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / px)); this.r.setPixelRatio(d); this.r.setSize(this.w, this.h, false); this.asp = this.kam.aspect = this.w / this.h; this.kam.updateProjectionMatrix(); }
  stamning(M, v) {
    const natt = v.has('natt') || v.has('norrsken'), mulen = v.has('regn') || v.has('storm') || v.has('dimma'), dis = natt ? (v.has('norrsken') ? '#25465f' : '#2a2742') : v.has('dimma') ? '#dfe5e2' : mulen ? '#a9b7b8' : M.dis; this.norr = v.has('norrsken');
    this.scen.background.set(dis); this.hemi.color.set(natt ? '#8f9ee0' : mulen ? '#e6eef0' : M.himmel[0]); this.hemi.groundColor.set(natt ? '#2c2a4a' : M.himmel[1]); this.hemi.intensity = natt ? .95 : mulen ? 1.9 : 1.95; this.sol.color.set(natt ? '#8fa8ff' : mulen ? '#e9eef0' : '#ffeccb'); this.sol.intensity = natt ? .55 : mulen ? 1.35 : M.sol || 2.4; this.natt = natt; this.dis = v.has('dimma') ? 1 : 0; this.scen.fog = new T.Fog(dis, 1, 100);
  }
  // ljuset och skuggorna följer kameran; r = halva bredden som syns
  ljusVid(x, z, r) { const s = this.sol, c = s.shadow.camera, R = Math.ceil(r / 2) * 2, L = Math.max(1, R / 26), st = 2 * R / 2048 * 8; x = Math.round(x / st) * st; z = Math.round(z / st) * st; s.position.set(x - 13 * L, 24 * L, z + 9 * L); s.target.position.set(x, 0, z); if (c.right !== R) { c.left = -R; c.right = R; c.top = R; c.bottom = -R; c.near = 1; c.far = 70 * L; c.updateProjectionMatrix(); } const d = this.kam.position.y / .839; if (this.scen.fog) { this.scen.fog.near = this.dis ? d * .93 : d * 1.25; this.scen.fog.far = this.dis ? d * 1.42 : d * 2.6; } }
  forbered(g) { try { this.r.compile(this.scen, this.kam); } catch { /* ritas ändå */ } void g; }
  rita(t) { if (this.norr) { this.hemi.color.setHSL(.42 + Math.sin(t * .5) * .13, .7, .68); } this.r.render(this.scen, this.kam); }
}
