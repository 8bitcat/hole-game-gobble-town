// Roboten som provspelar banorna. skicklig 0–1: hur ofta den väljer rätt och hur snabbt den bestämmer sig.
import { Runda } from './runda.js';
import { XP } from './balans.js';
import { slump } from './banor.js';
export function spela(bana, { upp = {}, skicklig = .7, fro = 1, hjalp = null, max = 400 } = {}) {
  const r = slump(fro * 7717 + 3), R = new Runda(bana, upp), dt = 1 / 30; let mal = null, vanta = .4, sikt = [0, 0], fast = 0, px = 0, pz = 0, okT = 0; const forst = { t: null };
  const ond = (k) => k.p.id === 'chili' || k.p.id === 'igelkott';
  const valj = () => {
    let b = null, bv = -1; const kvar = new Set(R.saknas().map((s) => s.id));
    for (const k of R.saker) {
      if (k.borta || k.svald || ond(k) || k.undvik > R.t) continue; const kk = k.ovanpa || k; if (!R.ryms(kk) && !k.ovanpa) continue; if (k.ovanpa && !kvar.has(k.p.id)) continue; if (k.y < 0) continue;
      const d = Math.hypot(k.x - R.x, k.z - R.z); let v = (Math.min(4, XP[k.p.k]) + (kvar.has(k.p.id) ? 4 + k.p.k : 0) + (k.guld ? 8 : 0) + (['klocka', 'nyckel'].includes(k.p.id) ? 9 : 0) + XP[k.p.k] / 12) / (d + .9); v *= 1 - (1 - skicklig) * r() * 1.3; if (v > bv) { bv = v; b = k; }
    } return b;
  };
  while (!R.slut && R.t < max) {
    if (vanta > 0) { vanta -= dt; R.styr(sikt[0] * .35, sikt[1] * .35); R.gang = true; }
    else {
      if (!mal || mal.borta || mal.svald || mal.y < -.1 || (mal.vaken && Math.hypot(mal.x - R.x, mal.z - R.z) < R.r * .6 && fast > 1.2)) { mal = valj(); fast = 0; vanta = mal ? (1 - skicklig) * r() * .7 : .2; }
      if (mal) { const dx = mal.x - R.x, dz = mal.z - R.z, d = Math.hypot(dx, dz) || 1e-6, f = Math.min(1, d / .35 + .15); let ax = dx / d, az = dz / d; if (okT > R.t) { const q = ax; ax = -az; az = q; } sikt = [ax * f, az * f]; R.styr(...sikt); fast += dt; if (fast > 2.5 && Math.hypot(R.x - px, R.z - pz) < .02) { okT = R.t + .8; } if (fast > 7) { mal.undvik = R.t + 8; mal = null; } }
    }
    px = R.x; pz = R.z; if (hjalp && R.kvar < 12 && !R.hjT) { R.hjT = hjalp(R); } R.steg(dt); if (forst.t == null && R.svalda) forst.t = R.t;
  }
  return { ok: R.slut === 'klar', t: R.t, kvar: R.kvar, stj: R.stj || 0, niva: R.niva, saknas: R.saknas(), fynd: R.fynd, forst: forst.t, svalda: R.svalda, R };
}
