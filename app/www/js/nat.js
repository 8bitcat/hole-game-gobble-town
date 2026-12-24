// Kompisrummet: en WebSocket till gobbletown.8bitcat.io/rum/<kompiskod>. Rummet heter som ägarens kompiskod.
// Servern håller reda på vilka som är med, startar matchen samtidigt för alla, skickar lägena vidare och avgör vem som åt vem.
import { SERVER, vanner } from './vanner.js';
export class Rum {
  constructor(kod, { kant, reb }, vid) { this.kod = kod; this.vid = vid; this.spelare = []; this.du = -1; this.agare = -1; this.del = 0; this.pagar = false; this.uppe = false; this.slut = false; this.oppna({ kant, reb }); }
  oppna({ kant, reb }) {
    const w = this.w = new WebSocket(`${SERVER.replace(/^http/, 'ws')}/rum/${this.kod}?id=${encodeURIComponent(vanner.id())}&kant=${encodeURIComponent(kant)}&reb=${reb | 0}`); this.tm = setTimeout(() => { if (!this.uppe) this.brutet('nat'); }, 7000);
    w.onmessage = (e) => { let d; try { d = JSON.parse(e.data); } catch { return; } if (Array.isArray(d)) { this.vid('lage', d); return; } if (d.t === 'rum') { this.uppe = true; clearTimeout(this.tm); this.spelare = d.sp; this.du = d.du; this.agare = d.agare; this.del = d.del; this.lag = d.lag | 0; this.pagar = d.pagar; } if (d.t === 'fel') { this.brutet(d.fel); return; } this.vid(d.t, d); };
    w.onclose = w.onerror = () => this.brutet('nat');
  }
  get arAgare() { return this.du >= 0 && this.du === this.agare; }
  skicka(o) { if (this.w?.readyState === 1) this.w.send(JSON.stringify(o)); }
  brutet(fel) { if (this.slut) return; this.stang(); this.vid('brutet', fel); }
  stang() { this.slut = true; clearTimeout(this.tm); const w = this.w; if (w) { w.onmessage = w.onclose = w.onerror = null; try { w.close(1000); } catch { /* redan stängd */ } } }
  // det Match behöver
  lage(l) { this.skicka(l); } at(v, s) { this.skicka({ t: 'at', v, s }); }
}
