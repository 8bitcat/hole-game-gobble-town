// Ljuden: musikslingor och effekter från spel/audio (gjorda med lokal AI, se tools/ljud). Saknas en fil hörs en kort ton.
import { minne } from './telefon.js';
const VAL = { musik: true, effekter: true, ...minne.las('ljud', {}) };
let A = null, lista = null, buss = {}, spelas = null, vill = 'park', fors = null; const klipp = {};
const TON = { klick: [520, .04], mynt: [1300, .09], kop: [880, .16], plask: [240, .2], plums: [180, .12], bygg: [200, .12], rita: [700, .03], gava: [990, .3], oj: [260, .18], fanfar: [780, .5], jubel: [660, .4], anka: [600, .1], vissla: [2000, .18] };
async function avkoda(fil) {
  const r = await fetch('audio/' + fil); if (!r.ok && r.status !== 0) throw new Error(fil + ' ' + r.status);   // status 0 = Capacitors filserver
  const b = await r.arrayBuffer(); if (!b.byteLength) throw new Error('tom ' + fil);
  return new Promise((ja, nej) => A.decodeAudioData(b, ja, nej));
}
const hamta = (slag, namn) => (klipp[namn] ||= lista?.[slag]?.[namn] ? avkoda(lista[slag][namn]).catch(() => null) : Promise.resolve(null));
export async function vackLjud() {
  if (A) { if (A.state === 'suspended' && !document.hidden) A.resume(); return; }
  try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  for (const k of ['musik', 'effekter']) { buss[k] = A.createGain(); buss[k].gain.value = VAL[k] ? NIVA[k] : 0; buss[k].connect(A.destination); }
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
// forsen under åkturen: slinga som höjs med farten. null = av
export async function forsLjud(v) {
  if (!A) return; if (v === null) { if (fors) { const f = fors; fors = null; f.g.gain.setTargetAtTime(0, A.currentTime, .12); f.s.stop(A.currentTime + .8); } return; }
  if (!fors) { const b = await hamta('sfx', 'fors'); if (!b || fors) return; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(buss.effekter); s.start(); fors = { s, g }; }
  fors.g.gain.setTargetAtTime(.15 + v * .55, A.currentTime, .1); fors.s.playbackRate.setTargetAtTime(.8 + v * .5, A.currentTime, .1);
}
export const ljudVal = () => VAL;
export function ljudSatt(k, pa) { VAL[k] = pa; minne.spara('ljud', VAL); buss[k]?.gain.setTargetAtTime(pa ? NIVA[k] : 0, A.currentTime, .05); }
document.addEventListener('visibilitychange', () => { if (A) document.hidden ? A.suspend() : A.resume(); });
