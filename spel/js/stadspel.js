// Storstaden i spelet: startar matcher mot bottar och kompisar, händelserna under matchen, resultatet, pånyttfödelsen och kompisrummet.
// Metoderna läggs på Spel i main.js.
import { ritaStad } from './stad.js';
import { Match, botar } from './match.js';
import { StadVarld } from './stadvarld.js';
import { bild, kn, stapel, esc, studs } from './ui.js';
import * as F from './framsteg.js';
import * as B from './balans.js';
import { t, tal } from './i18n.js';
import { ljud, musik, musikOppen } from './ljud.js';
import { stat, skaka, delaLank } from './telefon.js';
import { gladStund } from './rate.js';
import { vanner } from './vanner.js';
import { MINER } from './andrahal.js';
import { Rum } from './nat.js';
import { sagTill } from './notify.js';
import { dagNr } from './banor.js';
const $ = (id) => document.getElementById(id), K = document.body.classList, vanta = (ms) => new Promise((r) => setTimeout(r, ms)), KANTER = B.KANTER.map((k) => k.id), NED = 3, STADVER = 1;
export const StadSpel = {
  // ---------- start ----------
  k_stad(d) { const n = d === '' || d === undefined ? this.stadValt : +d; if (!F.delOppen(n)) return; this.stadDel = n; const l = this.stadLage; if (l === 'jatte' && !F.jatteIdag()) this.stadLage = ''; this.startaMatch(n, null, { lage: this.stadLage || '' }); },
  k_stadlage(d) { if (d === 'jatte' && !F.jatteIdag()) { ljud('oj', .5); this.ui.besked('kant-lava', t(F.S.stad.matcher < 2 ? 'j.jsen' : 'j.jimorgon')); return; } this.stadLage = d; this.ui.rita(); },
  k_stadval(d) { if (!F.delOppen(+d)) { ljud('oj', .5); this.ui.besked('krona', t('j.last', B.STAD.delar[+d].kronor)); return; } this.stadDel = +d; this.ui.rita(); },
  get stadValt() { return Math.min(this.stadDel ?? 9, F.hogstaDel()); },
  startaMatch(d, nat = null, o = {}) {
    if (!nat) this.lamnaRum();
    if (this.ui.oppet) { this.ui.oppet = null; $('ark').classList.add('bort'); setTimeout(() => { $('ark').className = ''; $('ark').innerHTML = ''; }, 200); }
    const t0 = performance.now(); return this.byt(() => {
      const S = F.S, s = S.stad, D = B.STAD.delar[d], u = o.utm, lage = this.mlage = nat ? nat.lag ? 'lag' : '' : u ? 'utm' : o.lage || '', fro = nat ? nat.fro : u ? u.fro : 1 + Math.floor(Math.random() * 9e5); if (this.lage === 'hem') this.grotta.dolj(); else this.varld.rensa();
      let sp; if (nat) { const jag = nat.du; sp = nat.sp.map((p) => ({ slot: p.slot, namn: p.namn, kant: KANTER.includes(p.kant) ? p.kant : 'jord', farg: 0, typ: p.slot === jag ? 'jag' : 'fjarr', skicklig: .5 })); if (nat.lag) sp.forEach((p, i) => { p.lag = sp.length < 3 ? 0 : i < Math.ceil(sp.length / 2) ? 0 : 1; }); const fler = nat.lag ? Math.max(4, sp.length + sp.length % 2) : D.halar; sp.push(...botar(fro, d, Math.max(0, fler - sp.length), { fran: 8, kanter: KANTER, upptagna: sp.map((p) => p.namn) })); if (nat.lag) for (const p of sp) if (p.lag === undefined) p.lag = sp.filter((q) => q.lag === 0).length < fler / 2 ? 0 : 1; let f = 1; for (const p of sp) if (p.typ !== 'jag') p.farg = f++ % 8 || 1; } else sp = [{ slot: 0, namn: S.namn, kant: S.kant, farg: 0, typ: 'jag', skicklig: 1 }, ...(u ? [{ slot: 1, namn: u.namn, kant: KANTER.includes(u.kant) ? u.kant : 'jord', typ: 'spoke' }] : []), ...botar(fro, d, lage === 'lag' ? 3 : D.halar - (u || lage === 'jatte' ? 2 : 1), { fran: u ? 2 : 1, reb: s.reb, latt: s.matcher ? s.matcher < 3 ? .8 : 1 : .5, kanter: KANTER, upptagna: [S.namn, u?.namn] })].map((p, i) => ({ ...p, farg: i, ...(lage === 'lag' ? { lag: i < 2 ? 0 : 1 } : {}) })); if (lage === 'jatte') sp.push({ slot: 9, namn: t('j.jatte'), kant: 'lava', farg: 2, typ: 'bott', skicklig: .8, jatte: 1 });
      this.banaV ||= this.varld; this.stadV ||= new StadVarld(this.scen); this.varld = this.stadV; this.lage = 'runda'; this.slag = 'stad'; this.n = d; this.paus = 0; this.intro = 0; this.storT = this.storL = -9; this.tuggT = 0; this.spak.pa = false; this.slowT = 0; $('spak').classList.remove('pa'); K.remove('hemma', 'rival'); K.add('runda', 'stad');
      this.R = new Match(ritaStad(d, fro, (nat ? nat.vinter : u ? u.vinter : F.vinter()) ? 1 : 0), sp, { vid: (h, x) => this['s_' + h]?.(x), nat: nat ? this.rum : null, vard: nat ? nat.vard === nat.du : true, reb: u ? Math.max(s.reb, u.reb) : s.reb, spela: !u, spoke: u ? u.sv === STADVER ? u.p : u.p.map((p) => p.slice(0, 7)) : null }); this.utm = u || null; this.minT = 0; this.varld.bygg(this.R, S.kant); this.varld.lampa.intensity = 0; this.varld.peka(null); this.varld.zoom = 1;
      this.ui.matchHud(this.R, d); musik(['bana1', 'bana2'][d % 2]); musikOppen(.12); this.fysikLjud(); this.natT = nat ? t0 + NED * 1000 : 0; this.nedR = NED; this.nedV = 9; this.jt = null; this.jtV = 0; stat('match_start', { plats: 'del' + (d + 1), slag: nat ? 'kompisar' : { lag: 'lag', jatte: 'jatte', utm: 'utmaning' }[lage] || 'bottar', n: sp.length });
      if (lage === 'jatte') { S.jatteDag = dagNr(); this.stadLage = ''; F.spara(); } if (lage === 'jatte' || lage === 'lag') { const m = sp.find((p) => p.typ !== 'jag' && p.lag === (sp.find((q) => q.typ === 'jag').lag)); this.jt = { id: 'lage', slut: 9 }; this.ui.tips(lage === 'jatte' ? t('j.jtip') : t('j.lagtip', esc(m?.namn || ''))); }
    });
  },
  lamnaStaden() { if (this.varld === this.stadV && this.stadV) { this.varld.rensa(); this.varld = this.banaV; } K.remove('stad', 'rival'); },
  // ---------- varje bildruta ----------
  stadSteg(dt) {
    const R = this.R; if (!R) return; if (this.slowT > 0) { this.slowT -= dt; if (!R.nat) dt *= .22; } const stilla = this.paus > 0 && !R.nat; if (this.nedR > 0) {
      if (!stilla) this.nedR = this.natT ? (this.natT - performance.now()) / 1000 : this.nedR - dt; const n = Math.ceil(this.nedR); if (n !== this.nedV) { this.nedV = n; if (n > 0 && n <= NED) { this.ui.lapp(String(n), innerWidth / 2, innerHeight * .42, 'stor'); ljud('tick', .8); } else if (n <= 0) { this.ui.lapp(t('b.kor'), innerWidth / 2, innerHeight * .42, 'stor'); ljud('klocka', .8); } }
    } else if (!stilla) { if (this.natT && R.nat && !R.slut) R.kvar = Math.max(.001, R.full - (performance.now() - this.natT) / 1000 + dt); R.steg(dt); if (!R.slut) this.stadTips(); }
    this.varld.steg(dt, R); this.ui.matchSteg();
  },
  k_rusa() { const R = this.R; if (this.slag !== 'stad' || this.nedR > 0 || this.paus && !R.nat) return; if (R.rusa()) { F.S.sett.j4 = 1; if (this.jt?.id === 'j4') this.jt.slut = 0; } },
  // korta tips, vart och ett tills man har gjort det en gång
  stadTips() {
    const R = this.R, H = R.jag, S = F.S.sett; let J = this.jt; const nara = (fn) => R.halar.some((o) => o !== H && o.lever && !o.skydd && !R.van(o, H) && Math.hypot(o.x - H.x, o.z - H.z) < H.r + o.r + 9 && fn(o)), klar = (id) => { S[id] = 1; };
    if (J && (R.t > J.slut || J.id === 'j1' && H.niva > R.start || !H.lever)) { if (J.id !== 'j4' && J.id !== 'lage') klar(J.id); this.jt = J = null; this.ui.tips(null); this.jtV = R.t + 1.2; } if (J || !H.lever || R.t < this.jtV) return;
    const id = !S.j1 ? 'j1' : !S.j2 && nara((o) => o.niva > H.niva) ? 'j2' : !S.j3 && nara((o) => o.niva < H.niva && H.r >= o.r * B.STAD.atMarg) ? 'j3' : !S.j4 && R.t > 18 ? 'j4' : null; if (!id) return; this.jt = { id, slut: R.t + (id === 'j1' ? 14 : id === 'j4' ? 12 : 5) }; this.ui.tips(t('j.' + id), id === 'j4');
  },
  // ---------- händelserna ----------
  s_at(k) { const R = this.R, kl = k.p.k, nu = this.t; if (nu - this.tuggT > .05) { this.tuggT = nu; ljud(kl < 4 ? 'plopp1' : kl < 8 ? 'plopp2' : 'plopp3', Math.min(.95, .42 + kl * .04), 1.25 - kl * .035); skaka(kl > 7 ? 22 : 8); } if (kl > 3) this.varld.luft.puff(R.x, .2, R.z, R.r * .9, 8); if (kl > 6 && kl >= R.niva - 1) this.varld.skak = Math.min(1, .35 + kl * .045); },
  s_vaxer(n) { this.v_vaxer(n); }, s_stor(k) { this.v_stor(k); }, s_duns(o) { this.v_duns(o); },
  s_rush() { ljud('fanfar', .8); skaka(25); this.ui.lapp(t('j.rush'), innerWidth / 2, innerHeight * .34, 'gul bryt'); const q = this.R.bana.mitt; this.varld.luft.konfetti(q.x, 1, q.z, 40, 14); },
  s_jattesmall(J) { ljud('magnet', .9, .8); ljud('fanfar', .6); skaka(25); this.varld.skak = .8; this.varld.luft.puff(J.x, .4, J.z, 5, 26); this.ui.lapp(t('j.jliten'), innerWidth / 2, innerHeight * .34, 'gul bryt'); },
  // ---------- minerna: fyra bilder ovanför hålet, aldrig fri text ----------
  k_min() { $('minval')?.classList.toggle('pa'); },
  k_mina(d) { const R = this.R, nu = performance.now(); $('minval')?.classList.remove('pa'); if (!R?.halar || R.slut || !R.jag.lever || nu < (this.minT || 0)) return; this.minT = nu + 1800; this.varld.andra.min(R.jag, +d); ljud('plopp1', .5, 1.3); if (R.nat) this.rum?.skicka({ t: 'min', v: +d }); stat('min', { v: MINER[+d].slice(6) }); },
  r_min(d) { const R = this.R, H = this.slag === 'stad' && R?.nat && R.halar.find((h) => h.slot === d.s); if (H) { this.varld.andra.min(H, d.v); ljud('plopp1', .4, 1.4); } },
  s_rus() { ljud('magnet', .45, 1.3); skaka(12); },
  s_uppaten({ b, a, v }) {
    const R = this.R; if (b.jatte) { this.ui.lapp(t('j.jvann'), innerWidth / 2, innerHeight * .3, 'gul bryt'); ljud('fanfar'); for (let i = 0; i < 3; i++) setTimeout(() => this.varld.luft.konfetti(b.x, .8, b.z, 40, 10), i * 200); } if (a.typ === 'bott' && (b === R.jag || Math.random() < .3)) setTimeout(() => this.R === R && a.lever && this.varld.andra.min(a, 1), 400); if (a === R.jag) { ljud('mums'); ljud('stjarna', .7); skaka(25); this.varld.vax = 1; this.varld.skak = .6; this.varld.luft.konfetti(b.x, .5, b.z, 26, 6); if (!b.jatte) this.hallapp(t('j.at', b.namn), 'gul'); this.slowT = .2; { const p = this.vid(); setTimeout(() => { if (this.paus || !this.R) return; this.ui.lapp('+' + tal(v), innerWidth / 2, p.y - 90, 'gul'); this.ui.flyg('kant-' + b.kant, p.x, p.y, 'platsk', 5); }, 520); } F.S.sett.j3 = 1; stat('hal_uppatet', { plats: 'del' + (this.n + 1), vem: b.typ === 'bott' ? 'bott' : 'kompis' }); } else if (b === R.jag) { ljud('oj'); skaka(25); this.varld.skak = .9; this.ui.uppaten(a); }
  },
  s_tillbaka() { const K = this.varld.kam; K.x = this.R.x; K.z = this.R.z; K.d = null; ljud('plopp1', .7); this.ui.uppaten(null); },
  // ---------- resultatet ----------
  async s_slut() {
    const R = this.R, S = F.S, d = this.n, nat = !!this.natT; this.ui.uppaten(null); this.ui.tips(null); this.spak.pa = false; $('spak').classList.remove('pa'); await vanta(nat ? 1000 : 500); if (this.R !== R) return; if (nat) this.rum?.skicka({ t: 'slut' }); const st = R.stallning(), plats = R.plats, ml = this.mlage, U = this.utm, lp = R.lag ? R.lagpoang().map(Math.round) : null, lagv = lp && lp[0] >= lp[1], slagen = !!R.jatte?.dodAv, L = B.STAD.lag, forsta = !S.stad.matcher, u = F.stadKlar(d, lp ? lagv ? L.vinst : L.forlust : plats, R.jag.atna, { bonus: slagen ? B.STAD.jatte.kronor : 0, vinst: lp ? lagv : plats === 1 }), vk = R.bana.vinter && (lp ? lagv : plats === 1) && (S.stad.vin = (S.stad.vin | 0) + 1) === 3, nya = F.suppKlar(R, lp ? lagv ? 1 : 9 : plats), spoke = U && st.find((h) => h.typ === 'spoke'), slog = spoke && R.jag.xp > U.xp; if (spoke) spoke.xp = U.xp; if (U) vanner.utmSvar(U.nr, Math.round(R.jag.xp)); void forsta; if (R.band) this.senast = { d, fro: R.bana.fro, xp: Math.round(R.jag.xp), reb: S.stad.reb, kant: S.kant, sv: STADVER, vinter: R.bana.vinter ? 1 : 0, p: R.band.p }; vanner.liga(F.ligan().v, F.ligan().kr); S.svalda += R.svalda; const forr = S.mynt - u.mynt; F.spara(); sagTill();
    ljud(plats <= 3 ? 'fanfar' : 'stjarna', .9); musikOppen(1); if (plats <= 3) for (let i = 0; i < 3; i++) setTimeout(() => this.varld.luft.konfetti(R.x + (Math.random() - .5) * R.r * 2, .8, R.z, 36, 9), i * 220); stat('match_klar', { plats: 'del' + (d + 1), nr: plats, niva: R.jag.niva, atna: R.jag.atna, slag: nat ? 'kompisar' : 'bottar' }); if (S.stad.matcher === 1) stat('forsta_match'); if (u.ny !== null) { stat('stadsdel_oppnad', { n: u.ny + 1 }); this.stadDel = u.ny; }
    await vanta(700); if (this.R !== R) return; const ihop = nat && this.rum && !this.rum.slut;
    const v = await this.ui.visa(`<div class="pl band"><h2>${lp ? t(lagv ? 'j.lagv' : 'j.lagf') : U ? t(slog ? 'j.utmslog' : 'j.utmforl', esc(U.namn)) : R.jatte ? t(slagen ? 'j.jvann' : 'j.jkvar') : plats === 1 ? t('j.vinst') : t('j.platsen', plats)}</h2></div>${lp ? `<div class="lagp"><b class="ni">${t('j.lagni')} ${tal(lp[0])}</b><b>${t('j.lagde')} ${tal(lp[1])}</b></div>` : ''}<div class="lista res">${st.map((h, i) => `<div class="pl li ${h === R.jag ? 'jag' : lp && h.lag === R.jag.lag ? 'mitt' : ''}"><b>${i + 1}</b>${bild('kant-' + h.kant)}<span>${esc(h.namn)}</span>${h.atna ? `<em>${bild('garderob')}${h.atna}</em>` : ''}<b class="nobr">${tal(Math.round(h.xp))}</b></div>`).join('')}</div><div class="vinst"><b id="v-kr">${bild('krona')}<span>+0</span></b><b>${bild('mynt')}+${tal(u.mynt)}</b></div>${nya.length ? `<div class="pl nytt">${bild('dagens')}<span>${t('j.Uklart')} ${this.ui.suppText(nya[0])}</span></div>` : ''}${u.ny !== null ? `<div class="pl nydel"><div class="nd">${bild('del' + u.ny)}${bild('las', 'l1')}${bild('las', 'l2')}</div><b>${t('j.nydel', t('j.d' + u.ny))}</b></div>` : ''}${this.stadMal()}${kn(ihop ? t('j.tillrum') : u.ny !== null ? t('j.d' + u.ny) : t('j.igen'), 'rut', { d: ihop ? 'rum' : 'igen', c: 'gron stor bred' })}<div class="rad2">${F.kanPanytt() ? kn(t('j.reb'), 'rut', { d: 'stad', c: 'gul', ik: 'panytt' }) : this.senast && !nat ? kn(t('j.utm'), 'rut', { d: 'utmana', c: 'gul', ik: 'kompisar' }) : ''}${kn(t('s.hem'), 'rut', { d: 'hem', c: 'ljus', ik: 'grotta' })}</div>`, { kryss: false, vid: (l) => this.kronorIn(l, u) });
    if (plats === 1 && S.stad.matcher >= 3) gladStund('stadsvinst', S.dagar); this.hemMynt = forr; if (v === 'igen') { this.hemMynt = undefined; this.startaMatch(u.ny ?? d, null, { lage: ml === 'lag' ? 'lag' : '' }); } else if (v === 'rum' && this.rum && !this.rum.slut) await this.hemMed('rum'); else { if (nat && v === 'hem') this.lamnaRum(); await this.hemMed(v === 'hem' ? null : v === 'utmana' ? 'utmana' : 'stad'); }
  },
  // kronorna räknas in en och en medan stapeln fylls på, och sedan spricker låset på en ny stadsdel
  kronorIn(l, u) {
    const e = l.querySelector('#v-kr'), st = l.querySelector('.malrad .stapel i'), s = F.S.stad, d = F.hogstaDel(), mal = this.stadTill(d), n = u.kronor; if (!e || !st) return; const satt = (k) => { st.style.width = Math.max(0, Math.min(1, (s.kronor - n + k) / mal)) * 100 + '%'; }; st.style.transition = 'none'; satt(0); void st.offsetWidth; st.style.transition = '';
    for (let i = 1; i <= n; i++) setTimeout(() => { if (!e.isConnected) return; const r = l.getBoundingClientRect(), q = document.createElement('img'); q.src = 'assets/ikon/krona.png'; q.className = 'kr-in'; q.style.setProperty('--dx', (i % 2 ? -1 : 1) * r.width * .4 + 'px'); e.append(q); setTimeout(() => { q.remove(); e.querySelector('span').textContent = '+' + i; studs(e.querySelector('span')); satt(i); ljud('mynt', .5, 1 + i * .04); }, 300); }, 350 + i * 105);
    if (u.ny !== null) setTimeout(() => { const c = l.querySelector('.nydel'); if (!c) return; c.classList.add('upp'); ljud('nyckel'); setTimeout(() => { ljud('fanfar', .8); skaka(25); }, 350); }, 700 + n * 105);
  },
  // nästa stadsdel, om den kommer före nästa pånyttfödelse
  nastaArDel(d = F.hogstaDel()) { return d < F.SISTADEL && B.STAD.delar[d + 1].kronor < F.panyttKrav(); },
  stadTill(d = F.hogstaDel()) { return this.nastaArDel(d) ? B.STAD.delar[d + 1].kronor : F.panyttKrav(); },
  // vad som är nästa mål i staden: stadsdel eller pånyttfödelse, med stapel
  stadMal() { const s = F.S.stad, d = F.hogstaDel(), kan = F.kanPanytt(), till = this.stadTill(d); return `<div class="malrad"><span>${kan ? t('j.rebkan') : this.nastaArDel(d) ? t('j.kvar', till - s.kronor, t('j.d' + (d + 1))) : t('j.kvar', till - s.kronor, t('j.reb'))}</span>${stapel(s.kronor / till, '#f7bd3f')}</div>`; },
  async stadPaus() {
    if (this.ui.iRuta || this.R?.slut) return; const nat = !!this.R.nat; this.paus = 1; this.R.styr(0, 0); F.spara(); const v = await this.ui.visa(`${bild('mumsa-huvud', 'stb')}<h2>${t('b.paus')}</h2>${nat ? `<p class="not">${t('j.gar')}</p>` : ''}${kn(t('p.fortsatt'), 'rut', { d: 'x', c: 'gron stor bred' })}<div class="lage" style="width:100%">${this.vaxlar().split('</button>').slice(0, 2).join('</button>')}</button></div><div class="rad2">${nat || this.mlage === 'jatte' ? '' : kn(t('p.om'), 'rut', { d: 'om', c: 'ljus' })}${kn(t(nat ? 'j.lamna' : 'p.hem'), 'rut', { d: 'hem', c: 'ljus', ik: 'grotta' })}</div>`);
    if (this.slag !== 'stad' || this.lage !== 'runda') return; if (v === 'om' && !this.R.slut) { this.startaMatch(this.n, null, { lage: this.mlage === 'lag' ? 'lag' : '', utm: this.utm }); return; } if (v === 'hem' && !this.R.slut) { stat('match_lamnad', { plats: 'del' + (this.n + 1) }); this.lamnaRum(); this.R.slut = 'lamnad'; this.visaHem(); return; } this.paus = 0;
  },
  // ---------- pånyttfödelsen ----------
  async k_panytt() {
    const s = F.S.stad; if (!F.kanPanytt()) { ljud('oj', .5); this.ui.besked('krona', t('j.kvar', F.panyttKrav() - s.kronor, t('j.reb'))); return; } const n = s.reb + 1, v = await this.ui.visa(`${bild('panytt', 'stb')}<h2>${t('j.rebn', n)}</h2><p>${this.rebBonus(n)}</p><div class="byte"><div class="pl"><span>${t('j.omrad')}</span><div>${bild('krona')}${bild('del1')}${bild('del5')}</div></div><div class="pl gr"><span>${t('j.kvarrad')}</span><div>${bild('mynt')}${bild('stjarna')}${bild('grotta')}${bild('kant-' + F.S.kant)}</div></div></div>${kn(t('j.rebja'), 'rut', { d: 'ja', c: 'gul stor bred', ik: 'panytt' })}${kn(t('i.nej'), 'rut', { d: 'x', c: 'ljus bred' })}`); if (v !== 'ja') return;
    const r = F.panyttfod(); if (!r) return; F.spara(); this.stadDel = 0; sagTill(true); stat('panyttfodd', { n: r.reb }); await this.ceremoni(r.kant || F.S.kant); ljud('fanfar'); skaka(25); if (this.lage === 'hem') this.jubel(); if (this.ui.oppet) this.ui.rita();
    const q = await this.ui.visa(`${bild('mumsa-jubla', 'mumsa')}<h2>${t('j.rebklar')}</h2><p>${this.rebBonus(r.reb)}</p>${r.kant ? `<div class="pl nytt">${bild('kant-' + r.kant)}<span>${t('s.nykant')}</span>${kn(t('q.satt'), 'rut', { d: 'kant', c: 'gul' })}</div>` : ''}${kn(t('j.spela'), 'rut', { d: 'spela', c: 'gron stor bred' })}`, { ljudet: 'gava' }); if (q === 'kant') { F.S.kant = r.kant; F.spara(); } if (q === 'spela') this.startaMatch(0);
  },
  // ceremonin: staden sugs ner i hålet, det blir mörkt och hålet kommer upp med sin nya kant. Tre sekunder, ett tryck hoppar över.
  ceremoni(kant) {
    const e = document.createElement('div'); e.id = 'cer'; e.innerHTML = `${bild('kant-' + F.S.kant, 'h1')}${[0, 1, 2, 3, 4, 5, 6, 7, 1, 2, 4, 5].map((d) => bild('del' + d, 'd')).join('')}<i class="sol"></i>${bild('kant-' + kant, 'h2')}${bild('mumsa-jubla', 'm')}`; document.body.append(e); ljud('magnet', .9, .7); skaka(18);
    e.querySelectorAll('.d').forEach((b, i) => { const v = i * Math.PI / 6, R = i % 2 ? 40 : 30, k = []; for (let q = 0; q <= 8; q++) { const f = q / 8, a = v + f * f * 5, r = R * (1 - f * f); k.push({ transform: `translate(-50%,-50%) translate(${Math.cos(a) * r}vmin,${Math.sin(a) * r * .8}vmin) scale(${1 - f * .9}) rotate(${f * f * 300}deg)`, opacity: f > .97 ? 0 : 1 }); } b.animate(k, { duration: 1150, delay: i * 32, fill: 'both' }); });
    const tm = [setTimeout(() => ljud('duns', .9), 1350), setTimeout(() => { ljud('gava'); skaka(25); }, 2000)]; return new Promise((ok) => { const klar = () => { tm.forEach(clearTimeout); clearTimeout(slut); if (!e.isConnected) return; e.classList.add('bort'); setTimeout(() => e.remove(), 200); ok(); }, slut = setTimeout(klar, 3000); e.addEventListener('click', klar); });
  },
  rebBonus(n) { return t('j.rebb', B.REB.start(n), Math.round(B.REB.vaxt(n) * 100), Math.round(B.REB.mynt(n) * 100)); },
  // ---------- kompisrummet ----------
  async k_rum(kod) {
    if (this.lage === 'runda') return; const S = F.S; if (kod === '') kod = null; if (this.rum && !this.rum.slut && this.rum.uppe && this.rum.kod === (kod || vanner.kod())) { this.ui.ark('rum'); return; }
    this.lamnaRum(); this.rumMal = kod || vanner.kod(); this.rumFel = false; const nr = this.rumNr = (this.rumNr || 0) + 1, kvar = () => this.rumNr === nr && this.ui.oppet === 'rum'; this.ui.ark('rum'); const r = await vanner.reg({ namn: S.namn }); if (!kvar()) return; if (!r) { this.rumFel = true; this.ui.rita(); return; } kod ||= vanner.kod(); this.rumMal = kod; this.ui.rita();
    let R; try { R = this.rum = new Rum(kod, { kant: S.kant, reb: S.stad.reb }, (h, d) => this.rum === R && this['r_' + h]?.(d)); } catch { this.rumFel = true; this.ui.rita(); return; } stat('kompisrum', { slag: kod === vanner.kod() ? 'eget' : 'med' }); this.bjodT = 0;
  },
  k_rumigen() { this.k_rum(this.rumMal); },
  lamnaRum() { this.rumNr = (this.rumNr || 0) + 1; const r = this.rum; this.rum = null; r?.stang(); },
  r_rum() { if (this.ui.oppet === 'rum') { if (this.rumN !== undefined && this.rum.spelare.length > this.rumN) ljud('gava', .6); this.ui.rita(); } this.rumN = this.rum.spelare.length; },
  r_start(d) { if (this.ui.oppet !== 'rum' || this.lage === 'runda' && !this.R?.slut) return; this.rum.slot = d.du; this.startaMatch(Math.max(0, Math.min(F.SISTADEL, d.d | 0)), d); },
  r_lage(l) { if (this.slag === 'stad' && this.R?.nat && !this.R.slut) this.R.fran(l); else if (this.slag === 'stad' && this.R?.nat) for (const p of l) { const H = this.R.halar.find((h) => h.slot === p[0]); if (H && H !== this.R.jag && H.typ === 'fjarr') H.xp = p[5]; } },
  r_at(d) { if (this.slag === 'stad' && this.R?.nat && !this.R.slut) this.R.franAt(d.v, d.s); },
  r_vard(d) { if (this.slag === 'stad' && this.R?.nat) { if (d.bort >= 0) this.R.lamnat(d.bort, d.vard === this.rum.slot); else this.R.vard = d.vard === this.rum.slot; } },
  r_brutet(fel) { const R = this.R, uppe = this.rum?.uppe; this.rum = null; if (this.lage === 'runda' && this.slag === 'stad' && R?.nat) { R.nat = null; R.vard = true; for (const h of R.halar) if (h.typ === 'fjarr') R.lamnat(h.slot, true); this.natT = 0; if (!R.slut) this.ui.besked('kompisar', t('j.brutet')); return; } if (this.ui.oppet === 'rum') { if (!uppe && fel === 'nat') { this.rumFel = true; this.ui.rita(); return; } this.ui.stang(); this.ui.besked('kompisar', t({ full: 'j.fullt', van: 'f.fel' }[fel] || 'f.nat')); } },
  k_rumdel(d) { if (this.rum?.arAgare && F.delOppen(+d)) this.rum.skicka({ t: 'del', d: +d }); },
  k_rumlag(d) { if (this.rum?.arAgare) this.rum.skicka({ t: 'lag', v: +d }); },
  // ---------- utmaningarna: ett sparat hål som en kompis möter när som helst ----------
  async k_utmskicka(till, e) { const u = this.senast; if (!u || e.disabled) return; e.disabled = true; const nr = await vanner.utmana(u, till); e.disabled = false; if (!nr) { this.ui.besked('kompisar', t('f.nat')); return; } stat('utmaning_skickad', { vag: till ? 'kompis' : 'lank' }); if (till) { (u.till ||= {})[till] = 1; this.ui.rita(); ljud('gava', .6); } else delaLank('Hole Game: Gobble Town', t('j.utmdelat', tal(u.xp)), vanner.utmLank(nr)).then((r) => r === 'kopierad' && this.ui.besked('dela', t('f.kopierad'))); },
  async k_utm(nr) { if (this.lage !== 'hem') return; const u = await vanner.utmaning(nr); if (this.lage !== 'hem') return; if (!u?.ok) { this.ui.besked('kompisar', t(u ? 'j.utmborta' : 'f.nat')); return; } this.ui._u = null; this.startaMatch(Math.min(F.SISTADEL, u.d), null, { utm: u }); },
  // nya svar på mina utmaningar och förra veckans liga, en gång per besök på hemskärmen
  async kollaPost() {
    if (!F.oppen('stad') || Date.now() - (this.postT || 0) < 9e4) return; this.postT = Date.now(); const L = F.ligan(), m = await vanner.utmMina(); if (m) { this.ui._u = m.till; if (this.ui.oppet === 'stad') this.ui.rita(); if (this.lage === 'hem') m.svar.slice(-2).forEach((s, i) => setTimeout(() => this.ui.besked('kompisar', t('j.utmsvar', esc(s.namn), tal(s.xp), tal(s.mitt))), 900 + i * 3600)); }
    if (L.forra) { const r = await vanner.liga(L.forra.v, L.forra.kr); if (!r || !L.forra) return; const p = r.liga.findIndex((x) => x.kod === r.kod) + 1, g = r.liga.length > 1 ? F.ligaPris(p) : F.ligaPris(0); F.spara(); if (g) { stat('liga_topp', { plats: p }); if (this.lage === 'hem' && !this.guide?.igang) { await this.ui.visa(`${bild('kant-lager', 'stb')}<h2>${t('j.Lforra', p)}</h2><div class="vinst"><b>${bild('mynt')}+${tal(g.mynt)}</b></div>${g.kant ? `<div class="pl nytt">${bild('kant-lager')}<span>${t('s.nykant')}</span></div>` : ''}${kn(t('j.hamta'), 'rut', { d: 'x', c: 'gron stor bred' })}`, { ljudet: 'gava' }); if (this.lage === 'hem') this.ui.hem(); } } }
  },
  k_supp(i) { const g = F.taSupp(+i); if (!g) return; F.spara(); ljud('stjarna'); stat('stadsuppdrag', { nr: +i + 1 }); this.ui.besked('krona', `+${g.kronor}  ·  +${g.mynt}`); this.ui.rita(); this.ui.hem?.(); },
  k_rumstart(_, e) { if (!this.rum?.arAgare) return; e.disabled = true; setTimeout(() => { e.disabled = false; }, 3000); this.rum.skicka({ t: 'start', vinter: F.vinter() ? 1 : 0 }); },
  async k_ropa() { if (Date.now() - (this.bjodT || 0) < 6e4) { this.ui.besked('kompisar', t('j.ropat')); return; } this.bjodT = Date.now(); stat('bjud_in', { plats: 'rum' }); const r = await vanner.ropa(); this.ui.besked('kompisar', t(r ? 'j.ropat' : 'f.nat')); if (!r) this.bjodT = 0; },
  k_rumlank() { stat('bjud_in', { plats: 'lank' }); const l = vanner.rumLank(); if (l) delaLank('Hole Game: Gobble Town', t('j.delat', vanner.kod()), l).then((r) => r === 'kopierad' && this.ui.besked('dela', t('f.kopierad'))); },
  // en länk eller notis öppnade spelet: lägg till kompisen och gå in i rummet
  async franLank(url) {
    const nr = vanner.utmUrLank(url); if (nr) { if (this.lage !== 'hem' || this.guide?.igang) return; if (!F.oppen('stad')) { this.ui.besked('las', t('h.oppnar', B.STAD.oppnar)); return; } const u = await vanner.utmaning(nr); if (!u?.ok) { this.ui.besked('kompisar', t(u ? 'j.utmborta' : 'f.nat')); return; } if (u.kod === vanner.kod()) return; if (!(vanner.cachad()?.vanner || []).some((v) => v.kod === u.kod) && (await vanner.laggTill(u.kod)).ok) { stat('van_tillagd'); stat('kompis_via', { vag: 'utmaning' }); } if (this.lage === 'hem') this.startaMatch(Math.min(F.SISTADEL, u.d), null, { utm: u }); return; }
    const kod = vanner.kodUrLank(url), rum = /\/r\/\d{6}/.test(String(url)); if (!kod || !F.oppen('stad') && rum && !F.S.bana) return; if (kod !== vanner.kod() && !(vanner.cachad()?.vanner || []).some((v) => v.kod === kod)) { const r = await vanner.laggTill(kod); if (!r.ok) return; stat('van_tillagd'); stat('kompis_via', { vag: rum ? 'rum' : 'lank' }); this.ui.besked('kompisar', t('f.klar')); } if (!rum || this.lage !== 'hem' || this.guide?.igang) return; if (!F.oppen('stad')) { this.ui.besked('las', t('h.oppnar', B.STAD.oppnar)); return; } this.k_rum(kod);
  },
};
