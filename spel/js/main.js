// Startar spelet och binder ihop banan, grottan, menyerna, köpen och ljudet.
import { Scen } from './scen.js';
import { Varld } from './varld.js';
import { Grotta, rumY } from './grotta.js';
import { Runda } from './runda.js';
import { Guide } from './guide.js';
import { UI, bild, kn, stapel, HJ, hjNamn, studs, nyttNamn } from './ui.js';
import * as F from './framsteg.js';
import * as B from './balans.js';
import { bana, dagens, veckans, dagNr, veckoNr, nyhetVid, varldFor } from './banor.js';
import { t, tal } from './i18n.js';
import * as butik from './shop.js';
import * as notis from './notify.js';
import { gladStund } from './rate.js';
import { startaUppdatering } from './appupdate.js';
import { ljud, musik, musikOppen, vackLjud } from './ljud.js';
import { FRAGA, stat, stat8, skaka, tillagg } from './telefon.js';
import { VERSION, STATS_APP } from './config.js';
import { StadSpel } from './stadspel.js';
const $ = (id) => document.getElementById(id), K = document.body.classList, vanta = (ms) => new Promise((r) => setTimeout(r, ms));
class Spel {
  constructor() {
    this.gammal = F.las(); const S = F.S; this.lage = ''; this.paus = 0; this.t = 0; this.spak = { pa: false }; if (!S.namn) S.namn = nyttNamn();
    this.nySession(); this.scen = new Scen($('duk')); this.varld = new Varld(this.scen); this.grotta = new Grotta(this.scen); this.ui = new UI(this); this.scen.vidVrid = () => { if (this.lage === 'hem') this.ui.hem(); };
    butik.koppla({ ge: (k) => this.ge(k), har: (id) => S.tx.includes(id), bokford: (id) => { S.tx.push(id); F.spara(); }, ager: (k) => B.KOP[k].en && F.ager(k) }); butik.oppnaButiken((k) => { if (k) this.ui.besked(k, t('c.' + k)); if (this.ui.oppet === 'butik') this.ui.rita(); });
    notis.startaNotiser({ lage: () => ({ fullt: S.bana >= 3 ? S.gravT + F.gravTak() * 36e5 : 0, summa: tal(Math.floor(F.gravTak() * F.gravFart())) }), jag: () => ({ namn: S.namn, svit: S.svit, rang: Math.min(120, S.bana), stad: Math.min(999999, S.stad.reb * 1e4 + S.stad.kronor), idag: S.dagens.dag === dagNr() ? S.dagens.bast : 0 }), oppnad: (d) => { if (d.rum || d.utm) setTimeout(() => this.franLank(d.rum ? '/r/' + d.rum : '/u/' + d.utm), 900); } });
    tillagg('App')?.addListener?.('appUrlOpen', (e) => this.franLank(e?.url)); tillagg('App')?.getLaunchUrl?.().then((e) => e?.url && setTimeout(() => this.franLank(e.url), 1500)).catch(() => {});
    document.addEventListener('visibilitychange', () => { this.rum?.skicka({ t: 'gomd', v: document.hidden ? 1 : 0 }); if (document.hidden) { this.gomd = Date.now(); F.spara(); if (this.lage === 'runda' && this.R && !this.R.slut && this.R.gang && !this.ui.iRuta) this.k_paus(); } else if (this.gomd && Date.now() - this.gomd > 18e5) { this.nySession(); if (this.lage === 'hem') this.valkommen(); } }); addEventListener('pagehide', () => F.spara());
    this.forladda(); this.styrning(); const vack = () => vackLjud(); addEventListener('pointerdown', vack); addEventListener('touchend', vack); startaUppdatering();
    let f = performance.now(); const varv = (nu) => { requestAnimationFrame(varv); const dt = Math.min(.05, (nu - f) / 1000); f = nu; this.t += dt; this.steg(dt); }; this.varv = varv;
    if (S.bana > 1) S.sett.guide = 1; if (!S.bana && !S.sett.guide) this.startaRunda('bana', 1, true); else { this.visaHem(true); if (!S.sett.guide) this.guide = new Guide(this, F.delAntal() ? 'spela' : 'bygg'); } requestAnimationFrame(varv); setTimeout(() => $('tona').classList.add('bort'), 350); if (this.lage === 'hem') setTimeout(() => this.valkommen(), 700);
  }
  nySession() { const S = F.S, forsta = S.pass === 0; this.gratis = F.startaPass(); this.brister = 0; this.pMynt = S.mynt; stat8('start', STATS_APP, { version: VERSION, befintlig: this.gammal && !forsta && S.forst < Date.now() - 864e5 }); F.spara(); }
  // ---------- varje bildruta ----------
  steg(dt) {
    if (this.lage === 'runda' && this.slag === 'stad') this.stadSteg(dt);
    else if (this.lage === 'runda') { const R = this.R; if (this.visaT > 0) this.visaT -= dt; else this.forstaRival(); const stilla = this.paus > 0 || this.intro || this.visaT > 0; if (this.guide?.igang && R.kvar < 12) R.kvar = 12; if (!stilla) R.steg(dt); else if (R.slut) R.fysik.steg(dt); this.varld.steg(dt, R); if (!stilla) { this.ui.hudSteg(); this.led(dt); } if (this.scen.natt) this.varld.lampa.intensity = R.r * 11 + 9; }
    else if (this.lage === 'hem') this.grotta.steg(dt, this.t);
    this.guide?.stall(this.t); this.scen.rita(this.t);
  }
  // bana 7: första gången ett annat hål kommer in i bild stannar spelet en stund och säger vad som gäller
  forstaRival() { const R = this.R, S = F.S; if (S.sett.riv || !R.rival || !R.gang || R.slut || this.paus) return; const H = R.rival.l.find((h) => { if (!h.lever) return false; const p = this.varld.skarm(h.x, 0, h.z); return p.x > 40 && p.x < innerWidth - 40 && p.y > 190 && p.y < innerHeight - 170; }); if (!H) return; S.sett.riv = 1; F.spara(); this.visaT = 1.7; R.styr(0, 0); this.varld.andra.lys(H); ljud('gava', .6); this.ui.lapp(t('j.storre'), innerWidth / 2, innerHeight * .36, 'gul bryt'); }
  pausa() { if (this.lage === 'runda') this.paus = 1; } arkStangt(v) { if (v === 'rum' && this.lage === 'hem') this.lamnaRum(); if (this.lage === 'hem') { this.ui.hem(); this.grotta.synka(F.nastaDel()); } if (this.lage === 'runda' && !this.ui.iRuta) this.paus = 0; }
  // bilderna hämtas i förväg, så att ingen ruta visas tom
  async forladda() { const l = await fetch('assets/ikon/lista.json').then((r) => r.json()).catch(() => []); this.bilder = []; for (let i = 0; i < l.length; i += 24) { await Promise.all(l.slice(i, i + 24).map((n) => { const b = new Image(); b.src = `assets/ikon/${n}.png`; this.bilder.push(b); return b.decode().catch(() => {}); })); } }
  // tummen: dra var som helst, hålet följer riktningen
  styrning() {
    const d = $('duk'), s = this.spak, e = $('spak'), R0 = 52; let id = null, y0 = 0, drog = 0;
    d.addEventListener('pointerdown', (p) => { if (id !== null) return; id = p.pointerId; s.x = p.clientX; s.y = y0 = p.clientY; drog = 0; d.setPointerCapture?.(id); if (this.lage === 'runda') { this.hoppaIntro?.(); s.pa = true; e.style.transform = `translate(${s.x}px,${s.y}px)`; e.firstElementChild.style.transform = ''; e.classList.add('pa'); } });
    d.addEventListener('pointermove', (p) => { if (p.pointerId !== id) return; if (this.lage === 'hem') { const dy = p.clientY - y0; y0 = p.clientY; drog += Math.abs(dy); if (drog > 6 && !this.guide?.igang) this.grotta.dra(dy / innerHeight * this.grotta.hel); return; } if (!s.pa) return; let x = p.clientX - s.x, y = p.clientY - s.y; const l = Math.hypot(x, y); if (l > R0 * 1.25) { const k = (l - R0 * 1.25) / l; s.x += x * k; s.y += y * k; e.style.transform = `translate(${s.x}px,${s.y}px)`; x = p.clientX - s.x; y = p.clientY - s.y; } const m = Math.hypot(x, y) || 1, k = Math.min(1, m / R0), a = k < .12 ? 0 : k; e.firstElementChild.style.transform = `translate(${x / m * k * 40}px,${y / m * k * 40}px)`; if (!this.paus && !this.intro) this.R.styr(x / m * a, y / m * a); });
    const upp = (p) => { if (p.pointerId !== id) return; id = null; s.pa = false; e.classList.remove('pa'); if (this.lage === 'runda') this.R?.styr(0, 0); else if (this.lage === 'hem') this.grotta.slapp(); }; d.addEventListener('pointerup', upp); d.addEventListener('pointercancel', upp);
  }
  async byt(fn) { const T = $('tona'); T.className = 'kort'; await vanta(this.lage ? 230 : 0); fn(); await vanta(60); T.classList.add('bort'); }
  // ---------- hemma ----------
  visaHem(direkt, rum) { const gor = () => { if (this.lage === 'runda') this.varld.rensa(); this.lamnaStaden(); this.R = null; this.lage = 'hem'; K.remove('runda', 'rival'); K.add('hemma'); const d = F.nastaDel(); this.grotta.synka(d); this.grotta.under = -.13; this.grotta.till(rum ?? d?.rum ?? Math.min(5, Math.floor(F.S.bana / 20)), true); this.grotta.visa(); this.ui.hem(); musik('grotta'); musikOppen(1); setTimeout(() => this.lage === 'hem' && this.kollaPost(), 1600); }; if (direkt) { gor(); return Promise.resolve(); } return this.byt(gor); }
  async valkommen() { // högst en ruta av sig själv per start
    const S = F.S; if (this.guide?.igang) return; const full = F.gravFull(), n = F.gravt(); if (n >= 20 && S.gravT < Date.now() - 6e5 && S.bana >= 3) {
      const erbj = full && !F.ager('ryggsack') && F.farErbjuda(); if (erbj) { F.harErbjudit(); stat('erbjudande_visat', { id: 'ryggsack', plats: 'valkommen' }); }
      const v = await this.ui.visa(`${bild('mumsa-vinka', 'mumsa')}<h2>${t('x.titel')}</h2><p>${t('x.gravt')}</p><div class="vinst"><b>${bild('mynt')}${tal(n)}</b></div>${full ? `<p class="not">${t('x.full', F.gravTak())}</p>` : ''}${this.gratis ? `<div class="pl nytt">${bild(this.gratis)}<span>${t('x.gratis')}</span></div>` : ''}${kn(t('x.ta'), 'rut', { d: 'ta', c: 'gron stor bred' })}${erbj ? `<div class="pl kort" style="width:100%;text-align:left">${bild('ryggsack')}<div class="txt"><b>${t('c.ryggsack')}</b><span>${t('c.ryggsackt')}</span></div>${kn(butik.prisFor('ryggsack'), 'rut', { d: 'kop', c: 'rod' })}</div>` : ''}`, { kryss: false, ljudet: 'gava' });
      const f = S.mynt; F.borta(); F.spara(); this.gratis = null; this.ui.flyg('mynt', innerWidth / 2, innerHeight / 2, 'r-mynt', 12); this.ui.raknaMynt(f); setTimeout(() => this.lage === 'hem' && !this.ui.oppet && this.ui.hem(), 1300); if (v === 'kop') this.kopet('ryggsack', 'valkommen');
    }
  }
  k_bygg(_, e) {
    const d = F.nastaDel(); if (!d || this.bygger) return; if (this.guide?.igang && F.S.bana <= 1 && F.S.mynt < d.pris) F.S.mynt = d.pris; if (F.S.mynt < d.pris) return this.brist(d.pris - F.S.mynt, 'bygge');
    this.bygger = 1; const f = F.S.mynt, r = e.getBoundingClientRect(), op = d.rum < 5 && F.varldOppen(d.rum + 1); F.kopDel(d.rum, d.del); F.spara(); stat('bygge', { rum: d.rum, del: d.del, steg: d.steg + 1 }); this.grotta.till(d.rum); $('hem').classList.add('undan'); const c = this.grotta.mitt(d.rum, d.del); void f;
    setTimeout(() => { const p = this.grotta.skarm(c.x, c.y, c.z); this.ui.flyg('mynt', r.left + r.width / 2, r.top, { getBoundingClientRect: () => ({ left: p.x - 10, top: p.y - 10, width: 20, height: 20 }) }, 6); }, 120);
    setTimeout(() => { this.grotta.bygger(d.rum, d.del, d.steg); this.grotta.synka(null); ljud('bygg'); setTimeout(() => ljud(d.steg ? 'stjarna' : 'mums', .8), 300); skaka(18); }, 640);
    setTimeout(async () => { this.bygger = 0; const klart = d.steg ? F.rumGuld(d.rum) : F.rumKlart(d.rum); if (klart) { ljud('fanfar'); this.jubel(); await this.ui.visa(`${bild('mumsa-jubla', 'mumsa')}<h2>${t('z.rumklart', t('r.' + d.rum))}</h2>${d.steg ? `<p>${t('z.guld')}</p>` : ''}${this.nastaMal()}${kn(t('p.fortsatt'), 'rut', { c: 'gron stor bred' })}`, { kryss: false }); }
      if (!op && d.rum < 5 && F.varldOppen(d.rum + 1)) { await this.oppna(d.rum + 1); if (this.lage === 'hem') this.guide?.till('spela'); return; } $('hem').classList.remove('undan'); this.ui.hem(); this.grotta.synka(F.nastaDel()); const nn = F.nastaDel(); if (nn && nn.rum !== this.grotta.rum) this.grotta.till(nn.rum); if (this.guide?.igang) this.guide.till('spela'); }, 1950);
  }
  // ett nytt rum: jorden rasar och nästa värld öppnas
  async oppna(r) { $('hem').classList.add('undan'); this.grotta.oppnar(r); ljud('skrammel'); setTimeout(() => { ljud('fanfar'); skaka(25); this.grotta.synka(F.nastaDel()); }, 750); stat('varld_oppnad', { n: r + 1 }); await vanta(2000); this.jubel(); const v = await this.ui.visa(`${bild('v' + r, 'stb')}<h2>${t('s.nyvarld', t('v.' + r))}</h2><p>${t('z.rumt')}</p>${kn(`${t('h.spela')} · ${t('h.bana', F.nasta())}`, 'rut', { d: 'spela', c: 'gron stor bred' })}`, { ljudet: 'gava' }); $('hem').classList.remove('undan'); this.ui.hem(); if (v === 'spela') this.k_spela(); }
  jubel() { const y = rumY(this.grotta.rum); for (const x of [-2, 0, 2]) this.grotta.luft.konfetti(x, y + 2.6, 2, 30, 5); }
  // nästa mål med siffror och stapel (K10)
  nastaMal() {
    const S = F.S, d = F.nastaDel(), st = F.stjarnor(), w = Math.min(5, Math.floor(S.bana / 20)) + 1; let x, a; if (w < 6 && S.bana >= (w - 1) * 20 + 10 && st < B.VARLD_STJARNOR[w]) { x = t('h.stj', st, B.VARLD_STJARNOR[w], t('v.' + w)); a = st / B.VARLD_STJARNOR[w]; } else if (d) { x = `${d.steg ? t('h.guld') + ': ' + t('d.' + d.del) : t('h.nasta', t('d.' + d.del))} · ${tal(Math.min(S.mynt, d.pris))}/${tal(d.pris)}`; a = S.mynt / d.pris; } else if (w < 6) { x = t('h.banorkvar', w * 20 - S.bana, t('v.' + w)); a = 1 - (w * 20 - S.bana) / 20; } else { x = t('h.museikvar', Object.keys(S.guld).length); a = Object.keys(S.guld).length / 18; }
    return `<div class="malrad"><span>${x}</span>${stapel(a, '#f7bd3f')}</div>`;
  }
  async brist(fattas, plats) {
    ljud('oj', .6); stat('pengar_racker_inte', { plats }); const S = F.S, n = Math.max(1, Math.ceil(fattas / (B.MYNT.bana(S.bana + 1) + 2 * B.MYNT.stjarna(S.bana + 1)))); if (this.brister || this.guide?.igang) { this.ui.besked('mynt', t('m.fattas', fattas)); return; } this.brister = 1; const fler = S.pass > 1 && !F.ager('ryggsack') && plats !== 'hjalp', lada = S.pass > 1 && plats === 'hjalp';
    const v = await this.ui.visa(`${bild('pengar', 'stb')}<h2>${t('m.fattas', fattas)}</h2><p>${t('m.fria', n)}</p>${kn(t('m.spela'), 'rut', { d: 'spela', c: 'gron stor bred' })}${F.gavaKlar() ? kn(t('m.gava'), 'rut', { d: 'gava', c: 'gul bred', ik: 'gava' }) : ''}${fler || lada ? `<div class="pl kort" style="width:100%;text-align:left">${bild(lada ? 'hjalplada' : 'ryggsack')}<div class="txt"><b>${t(lada ? 'c.hjalplada' : 'c.ryggsack')}</b><span>${t(lada ? 'c.hjalpladat' : 'c.ryggsackt')}</span></div>${kn(butik.prisFor(lada ? 'hjalplada' : 'ryggsack'), 'rut', { d: 'kop', c: 'rod' })}</div>` : ''}`);
    if (v === 'spela') this.k_spela(); if (v === 'gava') this.ui.ark('gava'); if (v === 'kop') this.kopet(lada ? 'hjalplada' : 'ryggsack', 'brist');
  }
  // ---------- en runda ----------
  k_spela() { const n = F.nasta(); if (!F.banaOppen(n)) { const w = varldFor(n); if (this.lage === 'hem') { if (!F.rumKlart(w - 1)) { this.ui.stang(); const k = Array.from({ length: 8 }, (_, d) => F.delSteg(w - 1, d)).filter((x) => !x).length; this.ui.besked('v' + w, k > 1 ? t('h.rumkvar', k, t('v.' + w)) : t('h.rumkvar1', t('v.' + w))); studs($('n-bygg')); ljud('oj', .5); } else this.ui.ark('banor'); } else this.visaHem(); return; } this.startaRunda('bana', n); }
  k_bana(d) { if (F.banaOppen(+d)) this.startaRunda('bana', +d); } k_dagens() { this.startaRunda('dagens'); } k_vecka() { this.startaRunda('vecka', F.S.vecka.klara); }
  k_guideom() { if (this.guide) { this.guide.igang = false; this.guide.klar(); } this.ui.stang(); F.S.sett.guide = 0; this.startaRunda('bana', 1); setTimeout(() => {}, 0); }
  startaRunda(slag, n, direkt) {
    if (this.ui.oppet) { this.ui.oppet = null; $('ark').classList.add('bort'); setTimeout(() => { $('ark').className = ''; $('ark').innerHTML = ''; }, 200); }
    const S = F.S, gor = () => {
      this.lamnaStaden(); this.storT = this.storL = -9; this.slag = slag; this.n = n; const b = slag === 'bana' ? bana(n) : slag === 'dagens' ? dagens() : veckans(veckoNr(), n); if (this.lage === 'hem') this.grotta.dolj(); this.lage = 'runda'; K.remove('hemma', 'rival'); K.add('runda'); this.paus = this.visaT = 0;
      this.R = new Runda(b, slag === 'dagens' ? {} : S.upp, (h, d) => this['v_' + h]?.(d)); this.varld.bygg(this.R, S.kant); this.varld.in(); this.varld.lampa.intensity = 0; this.varld.peka(null); this.stilla = 0; K.toggle('rival', !!this.R.rival); if (this.R.rival) this.varld.andra.bygg(this.R.rival.l);
      this.ui.hud(this.R, slag === 'bana' ? `${t('h.bana', '')}<b>${n}</b>` : slag === 'dagens' ? `${bild('dagens').replace('<img', '<img style="width:26px;height:26px"')}${t('h.dagens')}` : `${t('h.vecka')}<b>${n + 1}/5</b>`, slag !== 'dagens'); this.ui.hudSteg(); musik(['bana1', 'bana2'][b.w % 2]); musikOppen(.12); stat('bana_start', { plats: slag + (n ?? '') }); this.fysikLjud();
      if (slag === 'bana' && n === 1 && !S.sett.guide) { this.guide = new Guide(this); this.intro = 0; } else this.bestallning(b);
    }; return direkt ? gor() : this.byt(gor);
  }
  fysikLjud() { this.dunsT = 0; }
  // beställningen: Mumsa säger vad hon vill ha, och en rad om det som är nytt
  bestallning(b) {
    const ny = this.slag === 'bana' && this.n > F.S.bana ? nyhetVid(this.n) : null, riv = this.slag === 'bana' && this.n === B.RIVAL.fran && this.n > F.S.bana, vit = riv ? 'n.rival' : this.slag === 'vecka' ? ({ jatte: 'n.jatte', flykt: 'n.flykt', raket: 'n.raket', natt: 'n.natt' })[b.vecka] : ny && ny !== 'varld' ? 'n.' + ny : null, hj = this.slag === 'bana' && this.n > F.S.bana ? HJ.find((k) => B.OPPNAR[k] === this.n - 1) : null; this.intro = 1;
    const ik = { rival: 'kant-badring', klocka: 'klocka', djur: { marknad: 'hona', kok: 'mus', tradgard: 'groda', hamn: 'krabba', leksak: 'ankungen', vinter: 'pingvin' }[b.varld], chili: 'chili', igelkott: 'igelkott', nyckel: 'nyckel', tag: 'lok', band: 'tina', stapel: 'lada', natt: 'lykta', jatte: 'storre', studs: 'boll', sno: 'snoboll', is: 'slade', hack: 'buske', raket: 'raket', flykt: 'hona' }[vit?.slice(2)] || 'mumsa-huvud';
    const p = this.ui.visa(`${bild('mumsa', 'mumsa')}<h2>${this.n % 20 === 1 && this.slag === 'bana' && this.n < 121 ? t('v.' + b.w) : t('b.vill')}</h2><div class="bestr">${b.mal.map((m) => `<div class="pl">${bild(m.id)}${m.n}</div>`).join('')}</div>${vit ? `<div class="pl nyhet">${bild(ik)}<span>${t(vit)}</span></div>` : ''}${hj ? `<div class="pl nyhet">${bild(hj)}<span><b>${t('k.nytt', hjNamn(hj))}</b><br>${t(`k.${hj}t`)}</span></div>` : ''}${kn(t('b.kor'), 'rut', { d: 'kor', c: 'gron stor bred' })}`, { kryss: false }); p.then(() => { this.intro = 0; });
  }
  // pilen kommer fram när man inte har fått något på listan på en stund
  led(dt) { const R = this.R; this.stilla += dt; if (R.slut || !R.gang && !this.guide?.igang || this.stilla < (this.guide?.igang ? 1.2 : 5)) { this.varld.peka(null); return; } let b = null, bd = 1e9; for (const m of R.mal) if (m.har < m.n) for (const k of R.saker) if (k.p.id === m.id && !k.borta && !k.svald && !k.guld) { const d = Math.hypot(k.x - R.x, k.z - R.z) + (R.ryms(k) ? 0 : 100); if (d < bd) { bd = d; b = k; } } if (bd > 100) { b = null; bd = 1e9; for (const k of R.saker) if (!k.borta && !k.svald && R.ryms(k) && !['chili', 'igelkott'].includes(k.p.id)) { const d = Math.hypot(k.x - R.x, k.z - R.z) - k.p.k; if (d < bd) { bd = d; b = k; } } } this.varld.peka(b); }
  vid() { const p = this.varld.skarm(this.R.x, 0, this.R.z); return p; }
  v_svald({ k, m, svit }) {
    const kl = k.p.k, R = this.R; ljud(kl < 3 ? 'plopp1' : kl < 6 ? 'plopp2' : 'plopp3', .5 + kl * .06, (1.25 - kl * .05) * (1 + Math.min(10, svit) * .035)); if (kl > 3) this.varld.luft.puff(R.x, .2, R.z, R.r * .9, 10); skaka(kl > 4 ? 22 : 8); this.guide?.svald(); if (kl > 5) this.varld.skak = .5 + kl * .06;
    if (m) { this.stilla = 0; const i = R.mal.indexOf(m), p = this.vid(); this.ui.flyg(m.id, p.x, p.y, 'mk' + i, 1, () => this.ui.R === R && this.ui.malNer(m, i)); } if (svit && svit % 6 === 0) { const p = this.vid(); this.ui.lapp(t('b.svit', svit), p.x, p.y - 60, 'gul'); ljud('mums', .7); }
  }
  v_vaxer(n) { this.varld.vax = 1; ljud('vaxer'); skaka(16); musikOppen(Math.min(1, .12 + n * .125)); const p = this.vid(); this.ui.lapp(t('b.storre'), p.x, p.y - 70, 'stor'); this.varld.luft.gnista(this.R.x, .3, this.R.z, 16, '#ffe08a', 5); this.guide?.vaxer(); }
  v_malklart() { ljud('stjarna', .7); }
  v_stor(k) { const nu = this.R.t; this.varld.andra.stl = 1.4; if (nu - (this.storT ?? -9) > .5) { this.storT = nu; ljud('duns', .25, 1.4); if (nu - (this.storL ?? -9) > 6 && !this.guide?.igang) { this.storL = nu; const p = this.varld.skarm(k.x, k.h, k.z); this.ui.lapp(k.last ? t('b.last') : k.p.k > this.R.storlek ? t('b.forstor2', k.p.k) : t('b.forstor'), p.x, p.y); } } }
  v_duns({ v }) { if (v > 3 && this.t - this.dunsT > .12) { this.dunsT = this.t; ljud(Math.random() < .5 ? 'skrammel' : 'duns', Math.min(.6, v * .06), 1.2); } }
  hallapp(x, c) { const p = this.vid(); this.ui.lapp(x, p.x, p.y - 60, c); }
  v_klocka() { ljud('klocka'); this.hallapp(t('b.sek', B.KLOCKA), 'gul'); this.ui.flyg('klocka', this.vid().x, this.vid().y, 'tid', 1); } v_chili() { ljud('nys'); this.varld.skak = .9; this.hallapp(t('b.minsek', B.CHILI), 'rod'); this.varld.luft.gnista(this.R.x, .4, this.R.z, 18, '#ff7a3a', 6); studs($('tid')); } v_krymp() { ljud('oj'); this.varld.skak = .7; this.hallapp(t('b.krympt'), 'rod'); }
  v_atrival(H) { ljud('mums'); ljud('stjarna', .7); skaka(25); this.varld.vax = 1; this.varld.luft.konfetti(H.x, .5, H.z, 26, 6); this.hallapp(`${t('j.at', H.namn)} ${t('b.sek', B.RIVAL.vinst)}`, 'gul'); this.ui.flyg('klocka', this.vid().x, this.vid().y, 'tid', 2); stat('hal_uppatet', { plats: 'bana' + this.n, vem: 'rival' }); }
  v_rivalat(H) { ljud('oj'); skaka(25); this.varld.skak = .9; this.ui.lapp(t('j.uppat', H.namn), innerWidth / 2, innerHeight * .4, 'rod'); this.ui.lapp(t('b.minsek', B.RIVAL.tapp), innerWidth / 2, innerHeight * .4 + 38, 'rod'); studs($('tid')); }
  v_nyckel() { ljud('nyckel'); this.hallapp(t('b.upplast'), 'gul'); } v_guld() { ljud('fanfar', .8); this.hallapp(t('b.guld'), 'gul'); this.varld.luft.gnista(this.R.x, .4, this.R.z, 26, '#ffcf4d', 6); } v_sken() { ljud('magnet', .7); this.hallapp(t('b.sken'), 'gul'); }
  k_hjalp(k, e) {
    const S = F.S, R = this.R; if (S.bana < B.OPPNAR[k]) { ljud('oj', .5); this.ui.besked('las', t('h.oppnar', B.OPPNAR[k])); return; } if (R.slut) return; if (!S.hj[k]) return this.hjalpSlut(k); if (!R.gang) { this.ui.besked(k, t('k.start')); return; } if (!R.hjalp(k)) return;
    S.hj[k]--; F.spara(); stat('hjalp', { k, plats: this.slag + (this.n ?? '') }); ljud(k === 'tid' ? 'klocka' : k === 'magnet' ? 'magnet' : 'vaxer'); if (k === 'tid') { this.hallapp(t('b.sek', B.HJALP.tid.sek), 'gul'); const r = e.getBoundingClientRect(); this.ui.flyg('klocka', r.left + 38, r.top, 'tid', 3); } if (k === 'storre') this.varld.vax = 1; e.outerHTML = this.ui.hj(k);
  }
  async hjalpSlut(k) {
    this.paus = 1; ljud('oj', .5); const S = F.S, kan = S.mynt >= F.kopHjalpPris, erbj = S.pass > 1; if (erbj) stat('erbjudande_visat', { id: 'hjalplada', plats: 'hjalp' });
    const v = await this.ui.visa(`${bild(k, 'stb')}<h2>${t('k.slut', hjNamn(k))}</h2><p class="not">${t('k.gratis')}</p>${kn(`${t('k.kop1')} · ${F.kopHjalpPris}`, 'rut', { d: 'mynt', c: kan ? 'gul stor bred' : 'gra stor bred', ik: 'mynt', lill: kan ? '' : t('m.fattas', F.kopHjalpPris - S.mynt) })}${erbj ? `<div class="pl kort" style="width:100%;text-align:left">${bild('hjalplada')}<div class="txt"><b>${t('c.hjalplada')}</b><span>${t('c.hjalpladat')}</span></div>${kn(butik.prisFor('hjalplada'), 'rut', { d: 'kop', c: 'rod' })}</div>` : ''}${kn(t('p.fortsatt'), 'rut', { d: 'x', c: 'ljus bred' })}`);
    if (v === 'mynt' && F.kopHjalp(k)) { ljud('kop'); stat('hjalp_kopt', { k }); F.spara(); } else if (v === 'kop') await this.kopet('hjalplada', 'hjalp'); for (const h of HJ) if ($('hj-' + h)) $('hj-' + h).outerHTML = this.ui.hj(h); this.paus = 0;
  }
  // ---------- slut på rundan ----------
  async v_klar(stj) {
    const R = this.R, slag = this.slag; this.varld.peka(null); this.guide?.klar(); ljud('fanfar'); skaka(25); musikOppen(1); for (let i = 0; i < 4; i++) setTimeout(() => { this.varld.luft.konfetti(R.x + (Math.random() - .5) * 3, .8, R.z, 40, 9); }, i * 200); const S = F.S, forr = S.mynt, u = F.vunnen(R, slag); F.spara(); notis.sagTill(slag === 'dagens');
    stat('bana_klar', { plats: slag + (this.n ?? ''), stj, tid: Math.round(R.t) }); if (S.bana === 1 && u.ny && slag === 'bana') stat('forsta_vinst'); if (u.ny && slag === 'bana' && [3, 10, 20, 40, 60, 120].includes(this.n)) stat(`bana${this.n}_klar`); await vanta(1150); if (this.R !== R) return;
    const g = !!this.guide?.igang, nytt = u.nytt.filter((x) => !HJ.includes(x)).slice(0, 2).map((x) => (x.startsWith('kant:') ? `<div class="pl nytt">${bild('kant-' + x.slice(5))}<span>${t('s.nykant')}</span>${kn(t('q.satt'), 'rut', { d: 'kant:' + x.slice(5), c: 'gul' })}</div>` : `<div class="pl nytt">${bild({ dagens: 'dagens', kompisar: 'kompisar', garderob: 'garderob', museum: 'museum', veckans: 'vecka', uppgradera: 'uppgradera', stad: 'stad' }[x])}<span>${t('s.nytt', t({ veckans: 'h.vecka' }[x] || 'h.' + x))}</span>${g ? '' : kn(t('s.oppna'), 'rut', { d: 'ark:' + ({ veckans: 'vecka', uppgradera: 'upp' }[x] || x), c: 'gul' })}</div>`)).join('');
    const dag = slag === 'dagens', nasta = F.nasta(), v = await this.ui.visa(`<div class="pl band"><h2>${t('s.klar')}</h2></div>${dag ? `${bild('mumsa-jubla', 'stb')}<p>${t('s.dagstid', R.t.toFixed(1))}</p><p class="not">${u.rekord ? t('s.rekord') : t('s.bast', F.poangTid(S.dagens.bast).toFixed(1))}</p>` : `<div class="stj3">${[1, 2, 3].map((i) => `<span>${bild('stjarna0')}${bild('stjarna', i <= stj ? 'full' : 'gomd')}</span>`).join('')}</div><p class="not">${t('s.tidkvar', Math.floor(R.kvar))}</p>`}<div class="vinst"><b id="v-mynt">${bild('mynt')}+${tal(u.mynt)}</b>${u.hjalp ? (u.hjalp === 'alla' ? HJ : [u.hjalp]).map((k) => `<b>${bild(k)}+1</b>`).join('') : ''}</div>${u.fynd ? `<div class="pl nytt">${bild('guld-' + u.fynd)}<span>${t('s.fynd')}</span></div>` : ''}${nytt}${g ? '' : this.nastaMal()}${g ? `<button class="pl kn gron stor bred" id="g-hem" data-a="rut" data-d="hem">${bild('grotta')}<span>${t('s.hem')}</span></button>` : slag === 'vecka' ? kn(S.vecka.klara < 5 ? t('w.spela', S.vecka.klara + 1) : t('s.hem'), 'rut', { d: S.vecka.klara < 5 ? 'vecka' : 'hem', c: 'gron stor bred' }) : dag ? kn(t('s.battre'), 'rut', { d: 'igen', c: 'gron stor bred' }) : kn(t('s.nasta'), 'rut', { d: 'nasta', c: 'gron stor bred', lill: t('h.bana', nasta) })}${g ? '' : `<div class="rad2">${dag || (stj === 3 && slag === 'bana') || slag === 'vecka' ? '' : kn(t('s.battre'), 'rut', { d: 'igen', c: 'ljus' })}${kn(t('s.hem'), 'rut', { d: 'hem', c: 'ljus', ik: 'grotta' })}</div>`}`, { kryss: false, vid: (l) => { l.querySelectorAll('.full').forEach((e, i) => setTimeout(() => { e.classList.add('pa'); ljud('stjarna', .8, 1 + i * .18); skaka(12); }, 320 + i * 330)); if (g) setTimeout(() => this.guide?.till('hem'), 900 + stj * 200); } });
    if (S.bana >= 6 && stj === 3 && slag === 'bana') gladStund('tre_stjarnor', S.dagar);
    this.hemMynt = forr; if (v?.startsWith('kant:')) { S.kant = v.slice(5); F.spara(); stat('kant', { id: S.kant }); } if (S.bana >= 10 && slag === 'bana' && F.kollaMatsack()) { F.spara(); await this.erbjudMatsack(); }
    if (v === 'igen') this.startaRunda(slag, this.n); else if (v === 'vecka') this.startaRunda('vecka', S.vecka.klara); else if (v === 'nasta' || v?.startsWith('kant:')) { if (F.banaOppen(nasta)) this.startaRunda('bana', nasta); else await this.hemMed(); } else await this.hemMed(v?.startsWith('ark:') ? v.slice(4) : null);
  }
  // hem med vinsten: mynten flyger in i räknaren
  async hemMed(ark) {
    const f = this.hemMynt ?? F.S.mynt; this.hemMynt = undefined; this.ui.visatMynt = f; const w = Math.min(5, Math.floor(F.S.bana / 20)); await this.visaHem(); const n = F.S.mynt - f; if (n > 0) { this.ui.flyg('mynt', innerWidth / 2, innerHeight * .5, 'r-mynt', 10); this.ui.raknaMynt(f); } else this.ui.visatMynt = undefined;
    if (this.guide?.igang) { setTimeout(() => this.guide.till('bygg'), 900); return; } if (w > 0 && F.varldOppen(w) && !F.S.sett['v' + w]) { F.S.sett['v' + w] = 1; F.spara(); if (!F.delSteg(w, 0)) { await vanta(900); await this.oppna(w); return; } } if (F.oppen('stad') && !F.S.sett.stadsc && !F.S.stad.matcher) { F.S.sett.stadsc = 1; F.spara(); if (ark !== 'stad') { await this.visaStaden(); return; } } if (ark) { await vanta(500); this.ui.ark(ark); return; }
    if (F.S.bana >= 3 && notis.kanFraga() && !this.fragad) { this.fragad = 1; await vanta(1300); if (this.lage !== 'hem' || this.ui.oppet) return; const v = await this.ui.visa(`${bild('mumsa-vinka', 'mumsa')}<h2>${t('o.titel')}</h2><p>${t('o.text', notis.timmen())}</p>${kn(t('o.ja'), 'rut', { d: 'ja', c: 'gron stor bred' })}${kn(t('o.nej'), 'rut', { d: 'x', c: 'ljus bred' })}`); if (v === 'ja') notis.fragaApple(); else notis.nejTack(); }
  }
  // Storstaden öppnas: kameran åker upp ur grottan, staden visas och guiden pekar på knappen
  async visaStaden() {
    const h = $('hem'), g = this.grotta; await vanta(500); h.classList.add('undan'); g.maly = rumY(0) + 5.2; ljud('gava'); await vanta(900); if (this.lage !== 'hem') return; ljud('fanfar'); skaka(25); for (const x of [-2.4, 0, 2.4]) g.luft.konfetti(x, rumY(0) + 9, 2, 34, 6);
    const e = document.createElement('div'); e.id = 'stadsc'; e.innerHTML = `<h2>${t('h.stad')}</h2><div>${[0, 1, 2, 3, 4, 5].map((d) => bild('del' + d)).join('')}</div>`; document.body.append(e); await vanta(2300); e.classList.add('bort'); setTimeout(() => e.remove(), 300); if (this.lage !== 'hem') return; g.till(F.nastaDel()?.rum ?? 0); h.classList.remove('undan'); this.ui.hem(); await vanta(350); if (this.lage === 'hem' && !this.ui.oppet && !this.guide?.igang) this.guide = new Guide(this, 'stad');
  }
  async v_slut(kvar) {
    const R = this.R, S = F.S; this.varld.peka(null); this.spak.pa = false; $('spak').classList.remove('pa'); ljud('oj'); await vanta(500); if (this.R !== R) return; const nara = kvar.reduce((a, q) => a + q.n, 0) <= 3, rad = `<div class="bestr">${kvar.map((m) => `<div class="pl">${bild(m.id)}${m.n}</div>`).join('')}</div>`, kan = !R.fortsatt && this.slag !== 'dagens' && !this.guide?.igang, rakar = S.mynt >= B.FORTSATT.mynt, tips = S.forlust % 4;
    if (this.guide?.igang) { this.startaRunda('bana', 1); this.guide.slut(true); F.S.sett.guide = 0; return; }
    const v = await this.ui.visa(`${bild('mumsa-ledsen', 'mumsa')}<h2>${t('s.slut')}</h2><p>${t(nara ? 's.nara' : 's.kvar')}</p>${rad}<p class="not">${t('s.tips' + tips)}</p>${kan ? kn(t('s.mer'), 'rut', { d: 'mer', c: rakar ? 'gul bred' : 'gra bred', ik: 'mynt', lill: rakar ? tal(B.FORTSATT.mynt) : t('m.fattas', B.FORTSATT.mynt - S.mynt) }) : ''}${kn(t('s.igen'), 'rut', { d: 'igen', c: 'gron stor bred' })}${kn(t('s.hem'), 'rut', { d: 'hem', c: 'ljus bred', ik: 'grotta' })}`, { kryss: false });
    if (v === 'mer' && rakar) { S.mynt -= B.FORTSATT.mynt; F.spara(); R.mer(); stat('fortsatt', { plats: this.slag + (this.n ?? '') }); ljud('klocka'); this.hallapp(t('b.sek', B.FORTSATT.sek), 'gul'); return; }
    stat('bana_forlust', { plats: this.slag + (this.n ?? ''), kvar: kvar.reduce((a, q) => a + q.n, 0) }); const f = S.mynt; if (this.slag !== 'dagens') F.forlorad(R); F.spara(); if (v === 'hem') { this.hemMynt = f; await this.hemMed(); } else { this.startaRunda(this.slag, this.n); if (S.mynt > f) this.ui.besked('mynt', t('s.trost', S.mynt - f)); }
  }
  async k_paus() {
    if (this.slag === 'stad') return this.stadPaus(); if (this.ui.iRuta || this.R?.slut || this.intro) return; this.paus = 1; F.spara(); const v = await this.ui.visa(`${bild('mumsa-huvud', 'stb')}<h2>${t('b.paus')}</h2>${kn(t('p.fortsatt'), 'rut', { d: 'x', c: 'gron stor bred' })}<div class="lage" style="width:100%">${this.vaxlar()}</div><div class="rad2">${kn(t('p.om'), 'rut', { d: 'om', c: 'ljus' })}${kn(t('p.hem'), 'rut', { d: 'hem', c: 'ljus', ik: 'grotta' })}</div>`);
    if (v === 'om') { this.startaRunda(this.slag, this.n); return; } if (v === 'hem') { this.guide?.slut(true); this.visaHem(); return; } if (v === 'guide') { this.k_guideom(); return; } if (v === 'sprak') { this.ui.ark('sprak'); return; } this.paus = 0;
  }
  vaxlar() { const v = this.ui.m_inst()[2].match(/<button class="pl vx[^]*?<\/button>/g); return v[0].replace('data-a="vx"', 'data-a="pvx"') + v[1].replace('data-a="vx"', 'data-a="pvx"') + v[4].replace('data-a="guideom"', 'data-a="rut" data-d="guide"') + v[3].replace('data-a="ark" data-d="sprak"', 'data-a="rut" data-d="sprak"'); }
  k_pvx(d, e) { this.ui.a.vx(d); const l = e.parentElement; l.innerHTML = this.vaxlar(); }
  // ---------- guiden ----------
  k_hoppa() { this.guide?.slut(true); } guideSlut() { F.S.sett.guide = 1; F.spara(); if (this.lage === 'runda' && this.ui.iRuta) { const g = $('g-hem'); if (g) g.id = ''; } if (this.lage === 'hem') { $('hem').classList.remove('undan'); this.ui.hem(); } }
  // ---------- köp ----------
  ge(k) { const v = B.KOP[k]; if (v.en && F.S.kop[k]) return; F.geKop(k); F.spara(); ljud('fanfar'); if (this.lage === 'hem') this.jubel(); if (this.ui.oppet) this.ui.rita(); for (const h of HJ) if (v[h]) this.ui.flyg(h, innerWidth / 2, innerHeight / 2, this.lage === 'runda' ? 'hj-' + h : 'n-spela', 3); }
  async kopet(k, plats) {
    const r = await butik.kop(k, plats); if (r === 'ok') { const v = B.KOP[k], ny = v.kant || (k === 'halkanter' || k === 'allt' ? 'kaka' : null); const s = await this.ui.visa(`${bild(k, 'stb')}<h2>${t('c.tack')}</h2><p>${t('c.' + k)}</p><p class="not">${t('c.' + k + 't')}</p>${ny && ny !== F.S.kant ? kn(t('h.garderob'), 'rut', { d: 'garderob', c: 'gul bred', ik: 'garderob' }) : ''}${kn(t('p.fortsatt'), 'rut', { d: 'x', c: 'gron stor bred' })}`, { ljudet: 'gava' }); if (s === 'garderob' && this.lage === 'hem') this.ui.ark('garderob'); } else if (r !== 'avbrutet' && r !== 'agt') this.ui.besked('butik', t({ webb: 'c.webb', vantar: 'c.vantar' }[r] || 'c.fel')); if (this.ui.oppet) this.ui.rita(); return r;
  }
  async erbjudMatsack() { stat('erbjudande_visat', { id: 'matsack', plats: 'efter_vinst' }); const v = await this.ui.visa(`${bild('matsack', 'stb')}<h2>${t('c.matsack')}</h2><p class="not">${t('c.erbj')} · ${t('c.kvar', B.KOP.matsack.timmar)}</p><div class="vinst">${HJ.map((k) => `<b>${bild(k)}3</b>`).join('')}<b>${bild('kant-blomster')}</b></div><p>${t('c.matsackt')}</p>${kn(butik.prisFor('matsack'), 'rut', { d: 'kop', c: 'rod stor bred' })}${kn(t('c.nej'), 'rut', { d: 'x', c: 'ljus bred' })}`, { ljudet: 'gava' }); if (v === 'kop') await this.kopet('matsack', 'efter_vinst'); }
}
Object.defineProperties(Spel.prototype, Object.getOwnPropertyDescriptors(StadSpel));
const start = () => { const s = new Spel(); if (FRAGA.has('prov')) window.__s = Object.assign(s, { F, B }); };
Promise.race([Promise.all([document.fonts.load('20px Titan'), document.fonts.load('700 16px Grand')]), new Promise((r) => setTimeout(r, 1500))]).catch(() => {}).then(start);
