// Andra hål: samma kropp för spelaren, bottarna och kompisarna, och tänkandet som styr bottarna. Används på banorna och i Storstaden.
export class Hal {
  constructor(o) { Object.assign(this, { slot: 0, namn: '', kant: 'jord', farg: 0, typ: 'bott', skicklig: .5, x: 0, z: 0, vx: 0, vz: 0, sx: 0, sz: 0, xp: 0, niva: 1, r: .5, skydd: 0, dod: 0, rus: 0, rusVila: 0, atna: 0, vax: 0, tankT: 0, mal: null, jagar: null }, o); }
  get lever() { return this.dod <= 0; }
}
// flyttar ett hål med mjuk fart, runt murar och innanför kanten; ger tillbaka hålets riktiga hastighet
export function flytta(H, bana, dt, mx, mz, is = 13) {
  const f = 1 - Math.exp(-dt * is); H.vx += (mx - H.vx) * f; H.vz += (mz - H.vz) * f; let x = H.x + H.vx * dt, z = H.z + H.vz * dt; const g = bana.B - H.r * .35; x = Math.max(-g, Math.min(g, x)); z = Math.max(-g, Math.min(g, z));
  for (const s of bana.sten) { const m = Math.min(.75, H.r * .8), dx = x - s.x, dz = z - s.z, ox = s.hx + m - Math.abs(dx), oz = s.hz + m - Math.abs(dz); if (ox > 0 && oz > 0) { if (ox < oz) x = s.x + Math.sign(dx || 1) * (s.hx + m); else z = s.z + Math.sign(dz || 1) * (s.hz + m); } }
  const ux = (x - H.x) / dt, uz = (z - H.z) / dt; H.x = x; H.z = z; return [ux, uz];
}
// ---------- det förenklade fallet: det andra hål äter, och småsaker för ett stort hål ----------
export function sjunk(R, k, H) { if (k.faller || k.svald || k.borta) return; k.faller = { H, t: 0, x: k.x, z: k.z, y: k.y, a: ((k.x * 7 + k.z * 3) % 6.28 + 6.28) % 6.28, T: .3 + Math.min(.9, k.h * .05) }; k.svald = true; k.gar = null; R.fysik.ur(k); if (k.vaken) { k.vaken = false; const i = R.fysik.vakna.indexOf(k); if (i >= 0) R.fysik.vakna.splice(i, 1); } if (k.barn) { for (const b of k.barn) { b.ovanpa = null; sjunk(R, b, H); } k.barn = null; } if (k.ovanpa) { const f = k.ovanpa; f.barn = f.barn?.filter((b) => b !== k); k.ovanpa = null; } R.sjunker.push(k); }
export function sjunkSteg(R, dt) {
  let n = 0; for (const k of R.sjunker) { const f = k.faller; f.t += dt; const u = Math.min(1.6, f.t / f.T), m = Math.min(1, u), d = 1 - m * .55; k.x = f.H.x + (f.x - f.H.x) * d; k.z = f.H.z + (f.z - f.H.z) * d; k.y = f.y - (k.h + f.H.r * .8) * u * u; const v = Math.min(.55, u * .5) / 2, s = Math.sin(v), c = Math.cos(v), a = Math.cos(f.a) * s, b = Math.sin(f.a) * s, y = f.qy ??= k.qy, w = f.qw ??= k.qw; k.qx = a * w - b * y; k.qy = c * y; k.qz = b * w + a * y; k.qw = c * w; k.rord = 1; if (u >= 1.6) { k.borta = true; continue; } R.sjunker[n++] = k; } R.sjunker.length = n;
}
// ---------- tänkandet ----------
const RUTOR = [];
// R: { t, bana, fysik, halar }, ryms(H, k), vill(H, k) → värde, slump(). aggr = jagar andra hål
export function tank(R, H, dt) {
  H.tankT -= dt; const hot = [], byte = []; let fx = 0, fz = 0, rad = 0;
  for (const o of R.halar) { if (o === H || !o.lever || o.skydd > 0 || R.van?.(H, o)) continue; const dx = o.x - H.x, dz = o.z - H.z, d = Math.hypot(dx, dz); if (o.r > H.r * R.atMarg && d < o.r + H.r + 3.5 + H.skicklig * 5) { const v = 1 / Math.max(.4, d - o.r); fx -= dx / d * v; fz -= dz / d * v; hot.push(o); if (d < o.r * 1.5 + 2) rad = 1; } else if (H.r > o.r * R.atMarg * 1.04 && d < H.r * 3 + 7 * H.skicklig && H.skydd <= 0) byte.push([d, o]); }
  if (hot.length) { const g = R.bana.B; if (Math.abs(H.x) > g - 4) fz += Math.sign(fz || 1) * .6; if (Math.abs(H.z) > g - 4) fx += Math.sign(fx || 1) * .6; const l = Math.hypot(fx, fz) || 1; H.sx = fx / l; H.sz = fz / l; if (rad && H.skicklig > .4) H.villRusa = 1; H.mal = null; return; }
  if (H.jagar && (!H.jagar.lever || H.r <= H.jagar.r * R.atMarg || (H.jagT -= dt) < 0)) H.jagar = null;
  if (!H.jagar && byte.length && H.tankT <= 0 && R.t > R.lugn && R.slump() < .25 + H.skicklig * .5) { byte.sort((a, b) => a[0] - b[0]); H.jagar = byte[0][1]; H.jagT = 1.5 + H.skicklig * 3; }
  if (H.jagar) { const o = H.jagar, d = Math.hypot(o.x - H.x, o.z - H.z), f = H.skicklig * .35; styrMot(H, o.x + (o.vx || 0) * f, o.z + (o.vz || 0) * f); if (d < H.r * 2.4 && H.skicklig > .45) H.villRusa = 1; return; }
  const k = H.mal; if (H.tankT > 0 && k && !k.borta && !k.svald && !(k.vaken && H.typ === 'jag')) { styrMot(H, k.x, k.z); return; }
  if (H.tankT > 0 && !(H.typ === 'jag' && k?.vaken && H.tankT < .15)) return; H.tankT = .28 + (1 - H.skicklig) * .75 * R.slump(); let b = null, bv = 0;
  const sok = (rr) => { for (const k of R.fysik.nara(H.x, H.z, rr, RUTOR)) { if (k.borta || k.svald || k.ovanpa || k.vaken && H.typ === 'jag' || k.undvik > R.t) continue; if (!R.ryms(k, H)) continue; const v0 = R.vill(H, k); if (!v0) continue; const d = Math.hypot(k.x - H.x, k.z - H.z), v = v0 / (Math.max(0, d - H.r) + 1.1 + H.r * .3) * (1 - (1 - H.skicklig) * R.slump() * .9); if (v > bv) { bv = v; b = k; } } };
  sok(H.r + 6); if (!b || bv < .3 * H.r) sok(H.r * 2 + 15); if (!b) { H.mal = null; if (Math.hypot(H.x, H.z) > 3) styrMot(H, H.x * .3 + (R.slump() - .5) * R.bana.B, H.z * .3 + (R.slump() - .5) * R.bana.B); return; }
  if (H.mal === b && (H.sammaN = (H.sammaN || 0) + 1) > 7) { b.undvik = R.t + 5; H.sammaN = 0; H.mal = null; return; } if (H.mal !== b) H.sammaN = 0; H.mal = b; styrMot(H, b.x, b.z);
}
function styrMot(H, x, z) { const dx = x - H.x, dz = z - H.z, d = Math.hypot(dx, dz) || 1e-6, f = Math.min(1, d / (H.r * .5) + .2); H.sx = dx / d * f; H.sz = dz / d * f; }
