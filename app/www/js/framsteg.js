// Allt som sparas mellan rundorna: mynt, stjärnor, grottan, uppgraderingar, gåvor och köp. Går att köra utan skärm.
import * as B from './balans.js';
import { dagNr, veckoNr, nyhetVid, varldFor } from './banor.js';
const NYCKEL = 'gobble.spar', TIM = 36e5;
const nytt = () => ({ v: 1, t: Date.now(), forst: Date.now(), bana: 0, stj: {}, mynt: B.STARTMYNT, hj: { ...B.START_HJALP }, upp: {}, delar: {}, kant: 'jord', kop: {}, tx: [], gava: { dag: 0, kort: 0 }, svit: 0, dagar: 0, sistDag: 0, pass: 0, dagens: { dag: 0, bast: 0 }, vecka: { nr: 0, klara: 0 }, guld: {}, gravT: Date.now(), treN: 0, sett: {}, erbj: { pass: -1, start: 0 }, gratisDag: 0, svalda: 0, forlust: 0, stad: { kronor: 0, reb: 0, matcher: 0, vinster: 0, atna: 0 } });
export let S = nytt();
export function nollstall() { S = nytt(); return S; }
export function las() { try { const j = JSON.parse(localStorage.getItem(NYCKEL) || 'null'); if (j?.v) { S = { ...nytt(), ...j }; return true; } } catch { /* trasig fil: börja om */ } return false; }
export function spara() { S.t = Date.now(); try { localStorage.setItem(NYCKEL, JSON.stringify(S)); return true; } catch { return false; } }

export const stjarnor = () => Object.values(S.stj).reduce((a, b) => a + b, 0);
export const nasta = () => S.bana + 1;
export const ager = (k) => !!(S.kop[k] || (S.kop.allt && (k === 'halkanter' || k === 'ryggsack')));
export const oppen = (vad) => S.bana >= B.OPPNAR[vad];
export const varldOppen = (w) => S.bana >= w * B.PER_VARLD && stjarnor() >= B.VARLD_STJARNOR[w] && (w === 0 || rumKlart(w - 1));
export const banaOppen = (n) => n <= S.bana + 1 && varldOppen(varldFor(n));

// ----- pass och dagar -----
export function startaPass() {
  S.pass++; const d = dagNr(); if (S.sistDag !== d) { S.svit++; S.dagar++; S.sistDag = d; }
  const v = veckoNr(); if (S.vecka.nr !== v) S.vecka = { nr: v, klara: 0 };
  if (ager('ryggsack') && S.gratisDag !== d) { S.gratisDag = d; const k = ['magnet', 'storre', 'tid'][d % 3]; S.hj[k]++; return k; }
  return null;
}
export const gavaKlar = () => S.bana >= 2 && S.gava.dag !== dagNr();
export function taGava() { if (!gavaKlar()) return null; const g = { ...B.GAVOR[S.gava.kort % 7] }; if (g.mynt) g.mynt = Math.round(g.mynt * (1 + Math.min(B.SVIT.max, (S.svit - 1) * B.SVIT.perDag))); S.gava = { dag: dagNr(), kort: S.gava.kort + 1 }; ge(g); return g; }
export function ge(g) { if (g.mynt) S.mynt += g.mynt; for (const k of ['magnet', 'storre', 'tid']) if (g[k]) S.hj[k] += g[k]; }

// ----- grottan gräver medan man är borta -----
export const delAntal = () => Object.values(S.delar).reduce((a, b) => a + b, 0);
export const gravTak = () => (ager('ryggsack') ? B.GRAV.stora : B.GRAV.timmar);
export const gravFart = () => B.GRAV.perTimme(delAntal()) * (1 + (S.upp.grav | 0) * B.UPPG.grav.v);
export const gravt = () => (S.bana < 3 ? 0 : Math.floor(Math.min(gravTak(), Math.max(0, Date.now() - S.gravT) / TIM) * gravFart()));
export const gravFull = () => Date.now() - S.gravT >= gravTak() * TIM;
export function borta() { const n = gravt(); S.mynt += n; S.gravT = Date.now(); return n; }

// ----- efter en runda -----
const faktor = () => 1 + (S.upp.mynt | 0) * B.UPPG.mynt.v;
export function vunnen(R, slag = 'bana') { // → vad spelaren fick
  const b = R.bana, ut = { mynt: 0, stj: R.stj, ny: false, nytt: [], hjalp: null, fynd: null }; S.svalda += R.svalda;
  const med = (m) => Math.round(m * faktor()), g = stjarnor();
  if (slag === 'bana') {
    const n = b.n, forr = S.stj[n] || 0, forsta = n > S.bana; ut.ny = forsta; ut.mynt = med((B.MYNT.bana(n) + B.MYNT.stjarna(n) * R.stj) * (forsta ? 1 : B.MYNT.igen));
    if (n <= B.SISTA && R.stj > forr) S.stj[n] = R.stj; if (forsta) S.bana = n;
    if (R.stj === 3 && forr < 3 && ++S.treN % B.TRE_STJARNOR_HJALP === 0) { ut.hjalp = ['magnet', 'storre', 'tid'][(S.treN / B.TRE_STJARNOR_HJALP - 1) % 3]; S.hj[ut.hjalp]++; }
    if (forsta) for (const [k, v] of Object.entries(B.OPPNAR)) if (v === n) ut.nytt.push(k);
  } else if (slag === 'dagens') { const p = poang(R); if (S.dagens.dag !== b.dag) { S.dagens = { dag: b.dag, bast: 0 }; ut.mynt = med(B.MYNT.dagens); ut.ny = true; } else ut.mynt = 20; if (p > S.dagens.bast) { S.dagens.bast = p; ut.rekord = true; } } else { ut.mynt = med(B.MYNT.veckans); S.vecka.klara = Math.min(5, S.vecka.klara + 1); if (S.vecka.klara === 5) { ge({ magnet: 1, storre: 1, tid: 1 }); ut.hjalp = 'alla'; } }
  if (R.fynd) { const f = b.varld + '-' + R.fynd; if (!S.guld[f]) { S.guld[f] = 1; ut.mynt += B.MYNT.guldfynd; ut.fynd = R.fynd; } }
  for (const k of B.KANTER) if (k.stj && g < k.stj && stjarnor() >= k.stj) ut.nytt.push('kant:' + k.id);
  S.mynt += ut.mynt; return ut;
}
export function forlorad(R) { S.forlust++; S.svalda += R.svalda; const m = Math.round(10 + 10 * R.mal.reduce((a, q) => a + q.har / q.n, 0) / R.mal.length); S.mynt += m; return m; }
export const poang = (R) => Math.max(1, Math.round((400 - R.t) * 10));   // dagens: snabbast vinner
export const poangTid = (p) => 400 - p / 10;

// ----- handla för mynt -----
export const uppPris = (k) => B.UPPG[k].pris(S.upp[k] | 0);
export const uppLage = (k) => { const i = S.upp[k] | 0; return i >= B.UPPG[k].max ? 'full' : S.bana < B.uppNar(k, i) ? 'last' : S.mynt < uppPris(k) ? 'dyr' : 'ok'; };
export function kopUpp(k) { if (uppLage(k) !== 'ok') return 0; const p = uppPris(k); S.mynt -= p; S.upp[k] = (S.upp[k] | 0) + 1; return p; }
export const delSteg = (r, d) => S.delar[r + '-' + d] | 0;
export const rumOppet = (r) => S.bana >= Math.max(1, r * B.PER_VARLD) && (r === 0 || varldOppen(r));
export const delLage = (r, d) => { const s = delSteg(r, d); return s >= 2 ? 'full' : !rumOppet(r) ? 'last' : s === 1 && !rumKlart(r) ? 'vantar' : S.mynt < B.delPris(r, d, s) ? 'dyr' : 'ok'; };
export const rumKlart = (r) => { for (let d = 0; d < B.DELAR; d++) if (!delSteg(r, d)) return false; return true; };
export const rumGuld = (r) => { for (let d = 0; d < B.DELAR; d++) if (delSteg(r, d) < 2) return false; return true; };
export function kopDel(r, d) { if (delLage(r, d) !== 'ok') return 0; const s = delSteg(r, d), p = B.delPris(r, d, s); S.mynt -= p; S.delar[r + '-' + d] = s + 1; return p; }
export const kopHjalpPris = 180;
export function kopHjalp(k) { if (S.mynt < kopHjalpPris) return 0; S.mynt -= kopHjalpPris; S.hj[k]++; return kopHjalpPris; }
export const nastaDel = () => { for (let s = 0; s < 2; s++) for (let r = 0; r < 6; r++) if (rumOppet(r)) { for (let d = 0; d < B.DELAR; d++) if (delSteg(r, d) === s) return { rum: r, del: d, steg: s, pris: B.delPris(r, d, s) }; } return null; };
export const kantOppen = (id) => { const k = B.KANTER.find((x) => x.id === id); return k.kop ? ager(k.kop) : k.reb ? S.stad.reb >= k.reb : stjarnor() >= k.stj; };
export const allt = () => S.bana >= B.SISTA && delAntal() >= 96 && Object.keys(B.UPPG).every((k) => (S.upp[k] | 0) >= B.UPPG[k].max);

// ----- Storstaden: kronor öppnar stadsdelar, pånyttfödelsen nollställer dem och ger en bonus som stannar -----
export const delOppen = (d) => S.stad.kronor >= B.STAD.delar[d].kronor;
export const hogstaDel = () => { let d = 0; while (d < 5 && delOppen(d + 1)) d++; return d; };
export const panyttKrav = () => B.REB.krav(S.stad.reb);
export const kanPanytt = () => S.stad.reb < B.REB.max && S.stad.kronor >= panyttKrav();
export function stadKlar(d, plats, atna) { // plats 1–8 → { kronor, mynt, ny: öppnad stadsdel eller null, panytt: nu går det }
  const s = S.stad, hog = hogstaDel(), kunde = kanPanytt(), n = Math.max(B.STAD.oppnar, Math.min(S.bana, B.SISTA)); let kr = B.STAD.kronor[plats - 1] + Math.min(B.STAD.krHalMax, atna * B.STAD.krHal); if (d < hog) kr = Math.max(1, Math.round(kr * B.STAD.krGammal));
  const mynt = Math.round((B.MYNT.bana(n) + 2 * B.MYNT.stjarna(n)) * B.STAD.mynt[plats - 1] * (1 + B.REB.mynt(s.reb)) * faktor()); s.kronor += kr; s.matcher++; if (plats === 1) s.vinster++; s.atna += atna; S.mynt += mynt; const nu = hogstaDel(); return { kronor: kr, mynt, ny: nu > hog ? nu : null, panytt: !kunde && kanPanytt() };
}
export function panyttfod() { if (!kanPanytt()) return null; const s = S.stad; s.reb++; s.kronor = 0; return { reb: s.reb, kant: B.KANTER.find((k) => k.reb === s.reb)?.id || null }; }

// ----- köpen och erbjudandena: högst ett erbjudande per pass, aldrig i första passet -----
export function geKop(k) { const v = B.KOP[k]; ge(v); if (v.en) S.kop[k] = Date.now(); if (v.kant) S.kant = v.kant; }
export const farErbjuda = () => S.pass >= 2 && S.erbj.pass !== S.pass;
export const harErbjudit = () => { S.erbj.pass = S.pass; };
export const matsackAktiv = () => !S.kop.matsack && S.erbj.start > 0 && Date.now() - S.erbj.start < B.KOP.matsack.timmar * TIM;
export function kollaMatsack() { if (S.erbj.start || S.kop.matsack || S.bana < B.KOP.matsack.bana || S.pass < B.KOP.matsack.pass || !farErbjuda()) return false; S.erbj.start = Date.now(); harErbjudit(); return true; }
