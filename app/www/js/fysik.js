// Fallfysiken. Varje sak är en stel kropp med kontaktpunkter; marken bär en punkt bara när den inte ligger över hålet.
// Därför vickar, välter och glider sakerna ner av sig själva. Det som inte ryms i hålet står kvar och skakar.
// Bara saker nära hålet räknas; resten sover. Ingen skärm behövs (balansagenten kör samma kod).
import { bred, hojd, tyngd } from './prylar.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), hyp3 = (a, b, c) => Math.sqrt(a * a + b * b + c * c);
const G = 21, STEG = 1 / 90, VARV = 5, STUDS = .16, FRIKTION = .5;
const punktlista = {};
function punkter(p) {
  if (punktlista[p.id]) return punktlista[p.id];
  const l = [], h = hojd(p) / 2;
  if (p.form === 's') return (punktlista[p.id] = [[0, 0, 0]]);
  const ring = p.form === 'c' ? Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4) * p.m[0], Math.sin(i * Math.PI / 4) * p.m[0]])
    : [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]].map(([x, z]) => [x * p.m[0], z * p.m[2]]);
  for (const y of [-h, 0, h]) for (const [x, z] of ring) l.push([x, y, z]);
  for (const [x, z] of ring) l.push([x / 2, -h, z / 2]); l.push([0, -h, 0]);
  return (punktlista[p.id] = l);
}
export class Kropp {
  constructor(p, x, z, vrid = 0, y = null) {
    this.p = p; this.r = bred(p); this.h = hojd(p); this.x = x; this.z = z; this.y = y ?? this.h / 2;
    this.qx = 0; this.qz = 0; this.qy = Math.sin(vrid / 2); this.qw = Math.cos(vrid / 2);
    this.vx = this.vy = this.vz = this.wx = this.wy = this.wz = 0;
    const m = tyngd(p), b = p.form === 'b' ? p.m[0] : p.m[0], d = p.form === 'b' ? p.m[2] : p.m[0], h = this.h;
    this.im = 1 / m; this.pt = punkter(p); this.klot = p.form === 's' ? p.m[0] : 0;
    const k = p.form === 's' ? [.4 * b * b, .4 * b * b, .4 * b * b] : [(h * h + 4 * d * d) / 12, (b * b + d * d) / 3, (h * h + 4 * b * b) / 12];
    this.ii = k.map((t) => 1 / (m * Math.max(t, .012)));
    this.vaken = false; this.lugn = 0; this.borta = false; this.svald = false; this.skak = 0; this.kil = 0; this.ovanpa = null; this.barn = null;
  }
  // upp-axelns lutning, 1 = står rakt
  get upp() { return 1 - 2 * (this.qx * this.qx + this.qz * this.qz); }
  vack() { this.vaken = true; this.lugn = 0; if (this.ovanpa) { const f = this.ovanpa; f.barn = f.barn.filter((b) => b !== this); this.ovanpa = null; } }
}
function vrid(b, v, o) { const { qx, qy, qz, qw } = b, tx = 2 * (qy * v[2] - qz * v[1]), ty = 2 * (qz * v[0] - qx * v[2]), tz = 2 * (qx * v[1] - qy * v[0]); o[0] = v[0] + qw * tx + qy * tz - qz * ty; o[1] = v[1] + qw * ty + qz * tx - qx * tz; o[2] = v[2] + qw * tz + qx * ty - qy * tx; }
const A1 = [0, 0, 0], A2 = [0, 0, 0];
function invTrog(b, x, y, z, o) { // världens tröghet gånger en vektor
  A1[0] = x; A1[1] = y; A1[2] = z; const a = A1, c = A2; b.qx = -b.qx; b.qy = -b.qy; b.qz = -b.qz; vrid(b, a, c); b.qx = -b.qx; b.qy = -b.qy; b.qz = -b.qz;
  c[0] *= b.ii[0]; c[1] *= b.ii[1]; c[2] *= b.ii[2]; vrid(b, c, o);
}
const GR = [], T = [0, 0, 0], R = [0, 0, 0];
function impuls(b, rx, ry, rz, jx, jy, jz) {
  b.vx += jx * b.im; b.vy += jy * b.im; b.vz += jz * b.im;
  invTrog(b, ry * jz - rz * jy, rz * jx - rx * jz, rx * jy - ry * jx, T); b.wx += T[0]; b.wy += T[1]; b.wz += T[2];
}
function trogVid(b, rx, ry, rz, nx, ny, nz) { invTrog(b, ry * nz - rz * ny, rz * nx - rx * nz, rx * ny - ry * nx, T); return b.im + nx * (T[1] * rz - T[2] * ry) + ny * (T[2] * rx - T[0] * rz) + nz * (T[0] * ry - T[1] * rx); }

export class Fysik {
  constructor(kroppar) { this.alla = kroppar; this.vakna = []; this.rest = 0; this.cell = 2.2; this.rutor = new Map(); for (const k of kroppar) this.in(k); this.hal = { x: 0, z: 0, r: .5, vx: 0, vz: 0 }; this.vidDuns = null; this.studs = STUDS; }
  nyckel(x, z) { return Math.round(x / this.cell) * 4096 + Math.round(z / this.cell); }
  in(k) { k.ruta = this.nyckel(k.x, k.z); let l = this.rutor.get(k.ruta); if (!l) this.rutor.set(k.ruta, l = []); l.push(k); }
  ur(k) { const l = this.rutor.get(k.ruta); if (l) { const i = l.indexOf(k); if (i >= 0) l.splice(i, 1); } }
  flytta(k) { const n = this.nyckel(k.x, k.z); if (n !== k.ruta) { this.ur(k); this.in(k); } }
  nara(x, z, r, ut = []) { ut.length = 0; const n = Math.ceil((r + 1) / this.cell), cx = Math.round(x / this.cell), cz = Math.round(z / this.cell); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const l = this.rutor.get((cx + i) * 4096 + cz + j); if (l) for (const k of l) ut.push(k); } return ut; }
  vack(k) { if (k.vaken || k.borta) return; k.vack(); this.vakna.push(k); }
  slappBarn(k) { if (!k.barn) return; for (const b of [...k.barn]) { b.vx = k.vx; b.vy = Math.max(0, k.vy); b.vz = k.vz; this.vack(b); } k.barn = null; }
  steg(dt) { this.rest = Math.min(this.rest + dt, .06); while (this.rest >= STEG) { this.rest -= STEG; this.ett(STEG); } }
  ett(dt) {
    const H = this.hal;
    for (const k of this.vakna) {
      const hx = H.x - k.x, hz = H.z - k.z, d = hyp(hx, hz) || 1e-6;
      k.vy -= G * dt;
      k.kil = k.ryms && d < H.r * .75 && !k.svald ? k.kil + dt : Math.max(0, k.kil - dt * 3);
      if (k.ryms && d < H.r * 1.02 && k.y < k.h * .62) { // hålet suger lite, så att inget fastnar på kanten
        const s = (4 + 9 * (d / H.r)) * dt; k.vx += hx / d * s; k.vz += hz / d * s;
        if (k.y < k.h * .3) { const f = Math.min(1, 7 * dt); k.vx += (H.vx - k.vx) * f; k.vz += (H.vz - k.vz) * f; }
      }
      const ro = 1 - .5 * dt; k.vx *= ro; k.vz *= ro; k.wx *= 1 - 1.1 * dt; k.wy *= 1 - 1.1 * dt; k.wz *= 1 - 1.1 * dt;
    }
    this.krockar();
    for (const k of this.vakna) this.kontakt(k, dt);
    let kvar = 0;
    for (const k of this.vakna) {
      k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt;
      const { qx, qy, qz, qw } = k, h = dt / 2; k.qx += h * (k.wx * qw + k.wy * qz - k.wz * qy); k.qy += h * (k.wy * qw + k.wz * qx - k.wx * qz); k.qz += h * (k.wz * qw + k.wx * qy - k.wy * qx); k.qw += h * (-k.wx * qx - k.wy * qy - k.wz * qz);
      const n = 1 / Math.sqrt(k.qx * k.qx + k.qy * k.qy + k.qz * k.qz + k.qw * k.qw); k.qx *= n; k.qy *= n; k.qz *= n; k.qw *= n;
      if (k.barn) { if (k.upp < .965 || k.y < k.h * .42) this.slappBarn(k); else for (const b of k.barn) { b.x += k.vx * dt; b.y += k.vy * dt; b.z += k.vz * dt; } }
      const djup = -(k.y + k.h * .3);
      if (!k.svald && k.ryms && (djup > 0 || k.y < -.55)) { k.svald = true; this.slappBarn(k); this.vidSvald?.(k); }
      if (k.y < -H.r * 2.2 - k.h - 1) { k.borta = true; this.ur(k); continue; }
      this.flytta(k);
      const e = k.vx * k.vx + k.vy * k.vy + k.vz * k.vz + (k.wx * k.wx + k.wy * k.wy + k.wz * k.wz) * k.r * k.r;
      k.lugn = e < .05 ? k.lugn + dt : 0;
      if (k.lugn > .35 && k.y > 0 && hyp(k.x - H.x, k.z - H.z) > H.r + k.r * .6) { k.vaken = false; k.vx = k.vy = k.vz = k.wx = k.wy = k.wz = 0; continue; }
      this.vakna[kvar++] = k;
    }
    this.vakna.length = kvar;
  }
  kontakt(k, dt) {
    const H = this.hal, hr = H.r * (1 + Math.max(0, k.kil - .55) * .9), inne = hyp(k.x - H.x, k.z - H.z) < H.r + k.r;
    for (let v = 0, traff = 1; v < VARV && traff; v++) { traff = 0; for (const pt of k.pt) {
      let rx, ry, rz, nx, ny, nz, dj;
      if (k.klot) {
        const dx = k.x - H.x, dz = k.z - H.z, d = hyp(dx, dz) || 1e-6;
        if (!k.ryms || d >= hr) { if (k.y < -.2 && k.ryms) { nx = -dx / d; ny = 0; nz = -dz / d; dj = d + k.klot - hr; } else { nx = 0; ny = 1; nz = 0; dj = k.klot - k.y; } }
        else if (k.y > 0) { const kx = dx - dx / d * hr, kz = dz - dz / d * hr, a = hyp3(kx, k.y, kz) || 1e-6; nx = kx / a; ny = k.y / a; nz = kz / a; dj = k.klot - a; }
        else { nx = -dx / d; ny = 0; nz = -dz / d; dj = d + k.klot - hr; }
        if (dj <= 0) continue; rx = -nx * k.klot; ry = -ny * k.klot; rz = -nz * k.klot;
      } else {
        vrid(k, pt, R); rx = R[0]; ry = R[1]; rz = R[2]; const y = k.y + ry; if (y >= 0) continue;
        nx = 0; ny = 1; nz = 0; dj = -y;
        if (inne && k.ryms) { const dx = k.x + rx - H.x, dz = k.z + rz - H.z, d = hyp(dx, dz) || 1e-6; if (d < hr) continue; if (d - hr < dj || k.y < 0) { nx = -dx / d; ny = 0; nz = -dz / d; dj = d - hr; } }
      }
      // väggen följer hålet, marken står still
      const vaggx = ny ? 0 : H.vx, vaggz = ny ? 0 : H.vz;
      const ux = k.vx + k.wy * rz - k.wz * ry - vaggx, uy = k.vy + k.wz * rx - k.wx * rz, uz = k.vz + k.wx * ry - k.wy * rx - vaggz, un = ux * nx + uy * ny + uz * nz;
      traff = 1; const mal = Math.min(3, Math.max(0, dj - .01) * .18 / dt) + (un < -1.6 && v === 0 ? -un * this.studs : 0); if (un >= mal) continue;
      if (v === 0 && un < -2.2 && ny > .5) this.vidDuns?.(k, -un);
      const j = (mal - un) / trogVid(k, rx, ry, rz, nx, ny, nz); impuls(k, rx, ry, rz, nx * j, ny * j, nz * j);
      const tx = ux - un * nx, ty = uy - un * ny, tz = uz - un * nz, tl = hyp3(tx, ty, tz);
      if (tl > 1e-4) { const a = tx / tl, b = ty / tl, c = tz / tl, jt = -Math.min(tl / trogVid(k, rx, ry, rz, a, b, c), FRIKTION * j * (ny < .5 ? .25 : 1)); impuls(k, rx, ry, rz, a * jt, b * jt, c * jt); }
    }
    }
  }
  // saker som ramlar knuffar varandra (runda grovformer räcker)
  krockar() {
    for (const a of this.vakna) for (const b of this.nara(a.x, a.z, a.r, GR)) {
      if (b === a || b.borta || b.ovanpa === a || a.ovanpa === b || (b.vaken && b.r < a.r)) continue;
      const ra = a.klot || Math.min(a.r, a.h * .5, a.p.m[2] ?? 9) * .95, rb = b.klot || Math.min(b.r, b.p.m[2] ?? 9) * .95, dx = a.x - b.x, dz = a.z - b.z, rr = ra + rb, d2 = dx * dx + dz * dz;
      if (d2 >= rr * rr || Math.abs(a.y - b.y) > (a.h + b.h) * .48) continue;
      const d = Math.sqrt(d2) || 1e-3, nx = dx / d, nz = dz / d, over = (a.y - b.y) / ((a.h + b.h) * .5);
      if (over > .75 && !b.vaken) { if (a.vy < 0) a.vy *= -.1; a.vx += nx * .25; a.vz += nz * .25; continue; }
      const un = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz, tr = Math.min(1.2, (rr - d) * 5), s = tr - un; if (s <= 0) continue;
      const tot = a.im + b.im, j = s / tot * .5; a.vx += nx * j * a.im; a.vz += nz * j * a.im;
      if (b.vaken) { b.vx -= nx * j * b.im; b.vz -= nz * j * b.im; } else if (j * b.im > .5 && !b.gar) { b.vx = -nx * j * b.im * .7; b.vz = -nz * j * b.im * .7; b.wx = -nz * j * b.im * .5; b.wz = nx * j * b.im * .5; this.vack(b); if (this.vakna.length > 70) return; }
    }
  }
}
