// Guiden: spelaren lär sig genom att göra. Varje steg går vidare när saken är gjord. Går att hoppa över och öppna igen.
import { t } from './i18n.js';
import { bild } from './ui.js';
import { ljud } from './ljud.js';
import { stat } from './telefon.js';
import * as F from './framsteg.js';
const rot = document.getElementById('guide');
export const STEG = [{ id: 'dra' }, { id: 'at' }, { id: 'vaxt' }, { id: 'hem', pa: '#g-hem' }, { id: 'bygg', pa: '#n-bygg' }, { id: 'spela', pa: '#n-spela' }, { id: 'stad', pa: '#n-stad' }];
export class Guide {
  constructor(sp, fran = 'dra') { this.sp = sp; this.i = -1; this.igang = true; this.till(fran); }
  // steget Bygg finns bara när det går att bygga: i första passet skjuter spelet till mynten, vid en omspelad guide gör det inte det
  static kanBygga() { const d = F.nastaDel(); return !!d && (F.S.bana <= 1 || F.S.mynt >= d.pris); }
  get steg() { return STEG[this.i] || {}; }
  till(id) { if (!this.igang) return; if (id === 'bygg' && !Guide.kanBygga()) id = 'spela'; const i = STEG.findIndex((s) => s.id === id); if (i <= this.i) return; this.i = i; if (id === 'stad') this.extra = true; stat('guide_steg_' + (i + 1)); clearTimeout(this.tm); rot.innerHTML = ''; this.tm = setTimeout(() => this.rita(), id === 'dra' ? 0 : 260); }
  rita() {
    if (!this.igang) return; const s = this.steg; rot.innerHTML = `${s.pa ? '<div class="tack"></div><div class="hal"></div><svg class="pilen" viewBox="0 0 46 46"><path d="M23 42L6 22h10V4h14v18h10z" fill="#ffd75e" stroke="#3a2a35" stroke-width="3" stroke-linejoin="miter"/></svg>' : s.id === 'dra' ? `<svg class="hand" viewBox="0 0 54 54"><path d="M19 50l-9-15c-3-5 2-8 5-5l4 4V9c0-6 8-6 8 0v13l14 4c4 1 5 4 4 8l-4 16z" fill="#fff3dc" stroke="#3a2a35" stroke-width="3.500" stroke-linejoin="round"/></svg>` : ''}<div class="pl bubbla">${bild('mumsa-huvud')}<span>${t('g.' + s.id)}</span><button class="hoppa" data-a="hoppa">${t('g.hoppa')}</button></div>`;
    rot.querySelector('.tack')?.addEventListener('click', (e) => { const r = this.r; if (r && e.clientX > r.left - 6 && e.clientX < r.right + 6 && e.clientY > r.top - 6 && e.clientY < r.bottom + 6) document.querySelector(s.pa)?.click(); else this.fel(); }); this.stall(0);
  }
  fel() { ljud('oj', .5); const h = rot.querySelector('.hal'); if (h) { h.classList.remove('skak'); void h.offsetWidth; h.classList.add('skak'); } }
  stall(tid) {
    if (!this.igang || !rot.firstChild) return; if (this.steg.id === 'bygg' && this.sp.lage === 'hem' && !this.sp.bygger && !Guide.kanBygga()) { this.till('spela'); return; }
    // en ruta eller meny ovanpå, eller en knapp som inte finns: guiden göms och släpper alla tryck
    { const m = this.steg.pa && document.querySelector(this.steg.pa), ui = this.sp.ui; this.vilar = this.steg.pa ? !m || !m.offsetWidth || !!ui.oppet || !!ui.iRuta && !m.closest('#ruta') : this.sp.paus > 0 || !!ui.oppet || !!ui.iRuta; rot.classList.toggle('vilar', this.vilar); if (this.vilar) return; }
    const s = this.steg, b = rot.querySelector('.bubbla'), H = innerHeight;
    if (s.pa) { const m = document.querySelector(s.pa), h = rot.querySelector('.hal'), p = rot.querySelector('.pilen'), r = this.r = m.getBoundingClientRect(); Object.assign(h.style, { left: r.left - 5 + 'px', top: r.top - 5 + 'px', width: r.width + 10 + 'px', height: r.height + 12 + 'px' }); Object.assign(p.style, { left: r.left + r.width / 2 - 23 + 'px', top: r.top - 68 + 'px' }); const l = s.id === 'hem' && m.closest('.lada')?.getBoundingClientRect(); b.style.top = l ? Math.max(8, l.top - b.offsetHeight - 14) + 'px' : r.top > H * .4 ? Math.max(70, r.top - 78 - b.offsetHeight) + 'px' : r.bottom + 30 + 'px'; return; }
    const nere = document.querySelector('.hjalp')?.getBoundingClientRect().top || H - 100; b.style.top = nere - b.offsetHeight - 16 + 'px';
    const hand = rot.querySelector('.hand'); if (hand) { const p = this.sp.varld.skarm(this.sp.R.x, 0, this.sp.R.z), u = (tid * .55) % 1, k = Math.min(1, u * 1.5), e = k * k * (3 - 2 * k); hand.style.transform = `translate(${p.x + Math.sin(e * 2.2) * 46 - 8}px,${p.y + 74 - e * 96}px)`; hand.style.opacity = this.sp.spak.pa ? 0 : u > .85 ? 0 : 1; }
  }
  // händelser ur spelet
  svald() { if (this.steg.id === 'dra') this.till('at'); } vaxer() { if (this.i < 2) this.till('vaxt'); } klar() { clearTimeout(this.tm); rot.innerHTML = ''; }
  sparr(b) { if (!this.igang || this.vilar || b.dataset.a === 'hoppa' || !this.steg.pa || !rot.firstChild) return false; if (b.matches(this.steg.pa)) return false; this.fel(); return true; }
  tryckt(b) { if (!this.igang || !this.steg.pa || !b.matches(this.steg.pa)) return; const id = this.steg.id; if (id === 'spela' || id === 'stad') this.slut(); else { clearTimeout(this.tm); rot.innerHTML = ''; } }
  slut(hoppad) { if (!this.igang) return; this.igang = false; clearTimeout(this.tm); rot.innerHTML = ''; stat(hoppad ? 'guide_hoppad' : this.extra ? 'guide_stad' : 'intro_klar', { steg: this.i + 1 }); this.sp.guideSlut(); }
}
