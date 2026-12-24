// Allt ljud görs här i kod med WebAudio: pizzicato, klarinett, marimba och träklossar, plopp, dunsar och mynt. Inga ljudfiler.
import { minne } from './telefon.js';
const VAL = { musik: true, effekter: true, ...minne.las('ljud', {}) };
let A = null, buss = {}, brus = null, vill = 'grotta', spelas = null, filter = null, oppet = 1, tempo = 1; const NIVA = { musik: .55, effekter: .75 }, nyss = {};
export async function vackLjud() {
  if (A) { if (A.state !== 'running' && !document.hidden) A.resume()?.catch?.(() => {}); return; }
  try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  const ut = A.createDynamicsCompressor(); ut.threshold.value = -9; ut.ratio.value = 8; ut.attack.value = .003; ut.release.value = .12; ut.connect(A.destination);
  filter = A.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = klang(); filter.connect(ut);
  for (const k of ['musik', 'effekter']) { buss[k] = A.createGain(); buss[k].gain.value = VAL[k] ? NIVA[k] : 0; buss[k].connect(k === 'musik' ? filter : ut); }
  brus = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = brus.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  A.resume?.()?.catch?.(() => {}); musik(vill); setInterval(takta, 110);
}
const klang = () => 900 + oppet * oppet * 12000, N = (n) => 440 * 2 ** ((n - 69) / 12);
// en ton: f → till på tiden l, styrkan v, mjuk start på tiden in
function ton(f, t, l, v, { typ = 'sine', till, in: mjuk = .004, ut = buss.effekter, tak } = {}) {
  const o = A.createOscillator(), g = A.createGain(); o.type = typ; o.frequency.setValueAtTime(f, t); if (till) o.frequency.exponentialRampToValueAtTime(till, t + l); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + mjuk); g.gain.exponentialRampToValueAtTime(.0001, t + l);
  if (tak) { const q = A.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = tak; o.connect(q).connect(g); } else o.connect(g); g.connect(ut); o.start(t); o.stop(t + l + .02);
}
// brus genom ett filter: skrammel, damm och sus
function sus(t, l, v, f, { typ = 'bandpass', till, in: mjuk = .003, ut = buss.effekter, q = 1 } = {}) {
  const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = brus; s.loop = true; b.type = typ; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (till) b.frequency.exponentialRampToValueAtTime(till, t + l); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + mjuk); g.gain.exponentialRampToValueAtTime(.0001, t + l); s.connect(b).connect(g).connect(ut); s.start(t, Math.random() * .9); s.stop(t + l + .02);
}
const tra = (f, t, v, ut) => { ton(f, t, .09, v, { till: f * .8, ut }); ton(f * 2.7, t, .035, v * .4, { ut }); };                       // träkloss
const klocka = (f, t, l, v) => { ton(f, t, l, v); ton(f * 2.76, t, l * .5, v * .35); ton(f * 5.4, t, l * .25, v * .15); };             // klockspel
const plopp = (f, l, v) => (t, k) => { ton(f * k, t, l, v, { till: f * k * 2.1 }); ton(f * k * .5, t, l * .8, v * .5, { till: f * k * .8 }); };
const E = {
  plopp1: plopp(430, .1, .5), plopp2: plopp(250, .15, .6), plopp3: (t, k) => { plopp(125, .24, .75)(t, k); ton(75 * k, t, .3, .6, { till: 48 }); sus(t, .16, .25, 300, { typ: 'lowpass' }); },
  duns(t, k) { ton(135 * k, t, .17, .8, { till: 60 * k }); sus(t, .07, .5, 420 * k, { typ: 'lowpass' }); }, skrammel(t, k) { for (let i = 0; i < 8; i++) tra((320 + Math.random() * 420) * k, t + i * .07 + Math.random() * .04, .34 * (1 - i * .09)); sus(t, .5, .1, 900); },
  vaxer(t, k) { [65, 69, 72, 77].forEach((n, i) => { ton(N(n) * k, t + i * .08, .3, .32, { typ: 'triangle' }); tra(N(n + 12) * k, t + i * .08, .16); }); ton(N(84) * k, t + .34, .55, .16); },
  klick(t, k) { tra(780 * k, t, .3); }, tick(t, k) { tra(1250 * k, t, .22); }, mynt(t, k) { klocka(1568 * k, t, .16, .15); klocka(2093 * k, t + .06, .3, .15); },
  gava(t, k) { sus(t, .22, .16, 500, { till: 1400, q: 5 }); [72, 76, 79, 84, 88].forEach((n, i) => klocka(N(n) * k, t + .16 + i * .075, .5, .15)); },
  fanfar(t, k) { [[65, 0, .16], [65, .14, .1], [69, .24, .16], [72, .4, .2], [77, .58, .95]].forEach(([n, d, l]) => { ton(N(n) * k, t + d, l + .12, .2, { typ: 'square', in: .015, tak: 1900 }); ton(N(n - 12) * k, t + d, l + .1, .22, { typ: 'triangle' }); }); [69, 72, 81].forEach((n) => ton(N(n) * k, t + .58, 1, .12, { typ: 'triangle' })); [89, 93, 96].forEach((n, i) => klocka(N(n), t + .68 + i * .07, .6, .07)); },
  klocka(t) { for (const d of [0, .28]) klocka(1320, t + d, .55, .26); }, nys(t, k) { ton(520 * k, t, .13, .2, { typ: 'triangle', till: 760 * k, in: .05 }); sus(t + .14, .2, .42, 2600, { till: 1100 }); ton(700 * k, t + .14, .12, .16, { typ: 'triangle', till: 300 * k }); },
  mums(t, k) { for (let i = 0; i < 3; i++) { const u = t + i * .17; ton((210 + (i % 2) * 40) * k, u, .15, .5, { typ: 'triangle', till: 150 * k, in: .03, tak: 700 }); sus(u, .06, .2, 1100, { q: 2 }); } }, nyckel(t) { tra(1900, t, .22); sus(t + .03, .08, .16, 3200); tra(620, t + .17, .4); ton(170, t + .17, .12, .4, { till: 90 }); },
  stjarna(t, k) { klocka(N(84) * k, t, .6, .24); klocka(N(91) * k, t + .07, .5, .12); }, oj(t, k) { for (const [n, d, l] of [[67, 0, .24], [63, .22, .45]]) ton(N(n) * k, t + d, l, .24, { typ: 'square', till: N(n - .7) * k, in: .025, tak: 1100 }); },
  kop(t, k) { [72, 76, 84].forEach((n, i) => { ton(N(n) * k, t + i * .09, .35, .32, { typ: 'triangle' }); tra(N(n) * k, t + i * .09, .16); }); sus(t + .18, .2, .08, 6000, { typ: 'highpass' }); },
  bygg(t) { for (const d of [0, .17, .34]) { tra(430 + d * 260, t + d, .5); ton(150, t + d, .1, .5, { till: 85 }); } sus(t + .5, .4, .2, 700, { till: 260, in: .05 }); }, magnet(t) { for (let i = 0; i < 5; i++) ton(210 + i * 75, t + i * .12, .2, .2, { typ: 'triangle', till: 330 + i * 95, in: .05 }); sus(t, .75, .07, 700, { till: 2600, in: .2 }); },
};
export async function ljud(namn, styrka = 1, k = 1) {
  if (!A || !VAL.effekter || document.hidden || A.state !== 'running' || A.currentTime - (nyss[namn] ?? -9) < .05) return; nyss[namn] = A.currentTime;
  const g = A.createGain(), hel = buss.effekter; g.gain.value = styrka; g.connect(hel); buss.effekter = g; try { (E[namn] || E.klick)(A.currentTime + .005, k * (.96 + Math.random() * .08)); } finally { buss.effekter = hel; }
}
// ---------- musiken: tre egna låtar, 48 takter var. Ett tecken = en åttondel: 0–9 och a–j är halvtoner över grundtonen, punkt är paus ----------
const LAT = {
  grotta: { g: 65, st: .357, led: 'klar', ack: '0M9m5M7M0M4m5M7M', a: '7.4.0.2.|4...9...|5.9.c.9.|7...b...|c.7.4.7.|b..74...|9.7.5.9.|7.5.2...', b: '4.5.7.c.|9...7.4.|5.4.5.9.|b.9.7...|g.e.c.7.|b...7.4.|c.9.5.7.|7.b.2...' },
  bana1: { g: 62, st: .254, led: 'pizz', ack: '0M0M5M7M9m2M7M0M', a: '0.4.7.47|c.7.4...|5.9.c.9c|b.7.2...|9.c.g.cg|e..6.9..|b.97.5.2|0..07.0.', b: 'c..b7.4.|7.4.0...|9..75.9.|7.5.2..7|c..94.9.|6.9.e...|b.e.b.75|4.2.0...' },
  bana2: { g: 67, st: .238, led: 'marimba', ack: '0M7M9m5M0M7M5M0M', a: 'c.c7c.e.|b.b7b.e.|c.9.4.9c|9.5.9.c.|g.gcg.e.|b.e.b.7.|9.c.9.5.|c.7.c...', b: '4.7.c.7.|2.7.b.7.|4.9.c.g.|h.g.c.9.|g..ec.7.|e..b7.2.|5.9.c.b.|c.7.0...' },
};
const TAL = '0123456789abcdefghij', NOT = Object.fromEntries(Object.entries(LAT).map(([k, l]) => [k, { ...l, a: l.a.split('|'), b: l.b.split('|') }]));
const ROST = {
  pizz(f, t, v, ut) { ton(f, t, .26, v, { typ: 'triangle', ut }); ton(f * 2, t, .1, v * .3, { ut }); }, klar(f, t, v, ut) { ton(f, t, .52, v * .5, { typ: 'square', in: .035, ut, tak: 1500 }); ton(f, t, .56, v * .4, { in: .03, ut }); }, marimba(f, t, v, ut) { ton(f, t, .32, v * 1.1, { ut }); ton(f * 4, t, .07, v * .3, { ut }); },
};
function takta() {
  if (!A || A.state !== 'running' || !spelas) return; const S = spelas; if (!VAL.musik) { S.nasta = A.currentTime + .1; return; } if (S.nasta < A.currentTime - .4) S.nasta = A.currentTime + .05;
  while (S.nasta < A.currentTime + .4) {
    const L = NOT[S.namn], ut = S.g, takt = S.slag >> 3, s = S.slag & 7, del = takt % 48 >> 3, i = takt & 7, t = S.nasta + (s & 1 ? L.st * .1 : 0), rot = TAL.indexOf(L.ack[i * 2]), terts = L.ack[i * 2 + 1] === 'm' ? 3 : 4, lugn = S.namn === 'grotta', bas = L.g - 24 + (rot > 6 ? rot - 12 : rot);
    if (s === 0 || s === 4) ton(N(s ? bas + 7 : bas), t, L.st * 1.7, .5, { typ: 'triangle', ut });                                   // bas
    if (s === 2 || s === 6 || (lugn && s === 5)) for (const n of [rot, rot + terts, rot + 7]) ROST.pizz(N(L.g + n % 12), t, .1, ut);    // ackord
    const vers = [L.a, L.a, L.b, L.a, null, L.b][del]; const m = TAL.indexOf(vers ? vers[i][s] : '.'); if (m >= 0) { const f = N(L.g + 12 + m - (lugn ? 0 : S.namn === 'bana2' ? 12 : 0)), led = del === 2 ? (L.led === 'klar' ? 'marimba' : 'klar') : L.led; ROST[led](f, t, .3, ut); if (oppet > .6 && !lugn) ROST.marimba(f * 2, t, .07, ut); }
    if (del === 4 && !(s & 1)) ROST.marimba(N(L.g + 12 + (rot + [0, terts, 7, terts][s >> 1]) % 12), t, .2, ut);                         // mellanspel: brutna ackord
    if (lugn) { if (s === 4) sus(t, .09, .05, 3800, { ut }); } else { if (s === 2 || s === 6) sus(t, .06, .1, 2400, { ut }); if (oppet > .3 && [0, 3, 5].includes(s)) tra(s ? 900 : 660, t, .09, ut); if (S.namn === 'bana2' && !(s & 1)) sus(t, .03, .05, 7000, { typ: 'highpass', ut }); }
    S.slag++; S.nasta += L.st / tempo;
  }
}
export async function musik(namn) {
  vill = namn; tempo = 1; if (!A || !NOT[namn] || spelas?.namn === namn) return; const nu = A.currentTime, f = spelas; if (f) { f.g.gain.cancelScheduledValues(nu); f.g.gain.setTargetAtTime(0, nu, .2); setTimeout(() => f.g.disconnect(), 1800); }
  const g = A.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, nu, .3); g.connect(buss.musik); spelas = { namn, g, slag: 0, nasta: nu + .15 };
}
// musiken låter dovt när hålet är litet och får fler instrument när det växer (0–1)
export function musikOppen(v) { oppet = v; filter?.frequency.setTargetAtTime(klang(), A.currentTime, .5); }
// slutet av en match: samma låt i högre takt
export function musikFart(v) { tempo = v; }
export const ljudVal = () => VAL;
export function ljudSatt(k, pa) { VAL[k] = pa; minne.spara('ljud', VAL); buss[k]?.gain.setTargetAtTime(pa ? NIVA[k] : 0, A.currentTime, .05); }
document.addEventListener('visibilitychange', () => { if (A) document.hidden ? A.suspend() : A.resume(); });
