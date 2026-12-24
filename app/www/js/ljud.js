// Ljuden: musikslingor och effekter från spel/audio (gjorda med lokal AI, se tools/ljud). Saknas en fil hörs en kort ton.
import { minne } from './telefon.js';
const VAL = { musik: true, effekter: true, ...minne.las('ljud', {}) };
let A = null, lista = null, buss = {}, spelas = null, vill = 'grotta', filter = null, oppet = 1; const klipp = {};
const TON = { plopp1: [420, .09], plopp2: [300, .12], plopp3: [190, .18], duns: [90, .12], skrammel: [500, .08], vaxer: [640, .3], klick: [520, .04], mynt: [1300, .09], gava: [990, .3], fanfar: [780, .5], klocka: [1500, .16], nys: [330, .15], mums: [240, .14], nyckel: [1700, .15], stjarna: [1100, .2], oj: [260, .18], kop: [880, .16], bygg: [200, .12], magnet: [360, .3], tick: [900, .03] };
async function avkoda(fil) {
  const r = await fetch('audio/' + fil); if (!r.ok && r.status !== 0) throw new Error(fil + ' ' + r.status);   // status 0 = Capacitors filserver
  const b = await r.arrayBuffer(); if (!b.byteLength) throw new Error('tom ' + fil);
  return new Promise((ja, nej) => A.decodeAudioData(b, ja, nej));
}
const hamta = (slag, namn) => (klipp[namn] ||= lista?.[slag]?.[namn] ? avkoda(lista[slag][namn]).catch(() => null) : Promise.resolve(null));
export async function vackLjud() {
  if (A) { if (A.state === 'suspended' && !document.hidden) A.resume(); return; }
  try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  for (const k of ['musik', 'effekter']) { buss[k] = A.createGain(); buss[k].gain.value = VAL[k] ? NIVA[k] : 0; buss[k].connect(k === 'musik' ? (filter = A.createBiquadFilter()) : A.destination); }
  filter.type = 'lowpass'; filter.frequency.value = 500 + oppet * oppet * 17000; filter.connect(A.destination);
  try { const r = await fetch('audio/manifest.json'); lista = r.ok || r.status === 0 ? await r.json() : {}; } catch { lista = {}; }
  for (const n of Object.keys(lista.sfx || {})) hamta('sfx', n);
  musik(vill);
}
const NIVA = { musik: .38, effekter: .75 }, nyss = {};
export async function ljud(namn, styrka = 1, ton = 1) {
  if (!A || !VAL.effekter || document.hidden || A.currentTime - (nyss[namn] ?? -9) < .05) return; nyss[namn] = A.currentTime;
  const k = await hamta('sfx', namn), g = A.createGain(); g.connect(buss.effekter);
  if (k) { const s = A.createBufferSource(); s.buffer = k; s.playbackRate.value = ton * (.95 + Math.random() * .1); g.gain.value = styrka; s.connect(g); s.start(); return; }
  const [f, l] = TON[namn] || TON.klick, o = A.createOscillator(); o.type = 'triangle'; o.frequency.value = f * ton; o.frequency.linearRampToValueAtTime(f * 1.4 * ton, A.currentTime + l); g.gain.value = .12 * styrka; g.gain.linearRampToValueAtTime(0, A.currentTime + l); o.connect(g); o.start(); o.stop(A.currentTime + l);
}
export async function musik(namn) {
  vill = namn; if (!A || !lista || spelas?.namn === namn) return; const b = await hamta('music', namn); if (!b || vill !== namn || spelas?.namn === namn) return;
  const nu = A.currentTime, f = spelas; if (f) { f.g.gain.cancelScheduledValues(nu); f.g.gain.setTargetAtTime(0, nu, .25); f.s.stop(nu + 1.5); }
  const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(1, nu, .35); s.connect(g).connect(buss.musik); s.start(); spelas = { namn, s, g };
}
// musiken låter dovt när hålet är litet och öppnar sig när det växer (0–1)
export function musikOppen(v) { oppet = v; filter?.frequency.setTargetAtTime(500 + v * v * 17000, A.currentTime, .5); }
export const ljudVal = () => VAL;
export function ljudSatt(k, pa) { VAL[k] = pa; minne.spara('ljud', VAL); buss[k]?.gain.setTargetAtTime(pa ? NIVA[k] : 0, A.currentTime, .05); }
document.addEventListener('visibilitychange', () => { if (A) document.hidden ? A.suspend() : A.resume(); });
