// Hole Game: Gobble Town – servern (Cloudflare Worker + en SQLite-Durable Object, gratisnivån, ingen cron).
// Kopierad från build-a-waterpark/server 2026-12-24. Kompisar via sexsiffrig kod, dagens resultat (tiden
// på dagens beställning), kompispush och kom tillbaka-push. Inget konto, ingen inloggning. Hela kontraktet
// står i README.md. /lana, /tack och /tack/hamta finns kvar från skalet så att klientskalet (vanner.js) inte går sönder,
// men Gobble Town 1.0 behöver dem inte. Kort:
//   POST /reg        {id, namn, sprak, tz, token?, rang?, streak?}             → {kod}
//   POST /van        {id, kod}                                                → {ok, vanner} | {ok:false, fel:'kod'|'egen'|'full'|'id'}
//   POST /van/bort   {id, kod}                                                → {ok}
//   GET  /vanner?id=&dag=                                                    → {kod, vanner:[{kod, namn, rang, streak, idag, inne, lanad}]}
//   POST /dag        {id, dag, stjarnor, tips, ledtradar, streak, rang}       → {ok}   (stjarnor = poäng, (400 − sekunder) × 10; + push till kompisarna)
//   POST /lana       {id, hjalte: {namn, klass, niva} | null}                 → {ok}   (oanvänd)
//   POST /tack       {id, kod, guld, klass, namn}                             → {ok}   (oanvänd; + push till långivaren)
//   POST /tack/hamta {id}                                                     → {guld, fran:[{namn, klass, guld, hjalte, t}]}
//   POST /bort       {id}                                                     → {ok}   (tar bort allt om installationen)
//   GET  /rum/<kod>?id=&kant=&reb=   (WebSocket) kompisrummet i Storstaden: rummet heter som ägarens kompiskod, bara ägaren och
//                    ägarens kompisar släpps in. Meddelandena står vid klassen Rum längst ner.
//   POST /rum/ropa   {id}                                                     → {ok, antal}   (push till kompisarna: «spela med mig»)
//   GET  /r/<kod>    landningssida för en inbjudan till rummet
//   GET  /v/<kod>    landningssida för en delad kompislänk          GET /   → en rad text
//   GET  /handelse   → {id:'none', start, end}  (ingen händelse i 1.0; HANDELSE_ID/HANDELSE_START/HANDELSE_END slår på en)
//   POST /test/skicka {nyckel, token} · /test/tillbaka {nyckel, nu, koder:[]}
//        · /test/texter {nyckel, sprak} · /test/larm {nyckel}  (bara med TEST_NYCKEL)
// Kom tillbaka-pushen körs av hubbens larm (alarm) varje timme – kontots fem gratis cron-triggers är slut.
// Tysta timmar 21–08 i mottagarens tid (spelens notisregel).
// Lagras: id, kod, smeknamn, språk, tidszon, pushkod, rang (klarade banor), streak, dagens resultat och när appen senast
// hördes av. Hemligheter: APNS_KEY (Apples .p8), TEST_NYCKEL. Variabler: TEAM_ID, APNS_KEY_ID, TOPIC.
import { DurableObject } from 'cloudflare:workers';

const APP_ID = '6851404605'; // App Store-id (Apple ID för Hole Game: Gobble Town i ASC)
const APPSTORE = `https://apps.apple.com/app/id${APP_ID}`;
const TILLATNA = new Set(['capacitor://localhost', 'https://gobbletown.8bitcat.io']);
const LOKALT = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/; // utveckling i webbläsaren
function cors(req) {
  const o = req.headers.get('origin') || '';
  const h = { 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', vary: 'origin' };
  if (TILLATNA.has(o) || LOKALT.test(o)) h['access-control-allow-origin'] = o;
  return h;
}

const ID_RE = /^[0-9A-Za-z-]{16,64}$/;
const KOD_RE = /^[0-9]{6}$/;
const TOKEN_RE = /^[0-9a-f]{64,200}$/i;
const DAG_RE = /^\d{4}-\d{2}-\d{2}$/;
const MIN = 60e3, H = 3600e3, DAG = 24 * H;
const SEDD = 2 * MIN; // «senast sedd» skrivs högst så här ofta (INNE = 5 min räcker ändå); varje skrivning räknas mot Cloudflares radgräns
const MAX_VANNER = 30, INNE = 5 * MIN;
const TB = [3 * DAG, 7 * DAG, 14 * DAG], GLOM = 180 * DAG; // kom tillbaka efter 3, 7 och 14 dagar, sedan tyst
const PER_VARV = 40;          // gratisnivån: högst 50 utgående anrop per körning
const TACK_MAX = 500, TACK_PER_DYGN = 10, TACK_PAR = H; // tackguld: kläm, högst 10/långivare/dygn, 1/par/timme

// ---------- språk och texter (15 språk; okänt → en) ----------
const SPRAK = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
function sprakRen(v) {
  const s = String(v ?? '').toLowerCase().replace('_', '-').split('-')[0];
  if (s === 'no' || s === 'nn') return 'nb';
  if (s === 'in') return 'id';
  return SPRAK.includes(s) ? s : 'en';
}
// klasserna som /lana och /tack godtar (kvar från skalet, används inte av Gobble Town 1.0)
const KLASSER = ['knight', 'witch', 'thief', 'archer', 'priest', 'smith'];

const TITEL = 'Gobble Town';
const sek = (p) => Math.max(1, Math.round(400 - p / 10)); // poängen (stjarnor) = (400 − sekunder) × 10, se spel/js/framsteg.js
const TEXT = {
  // kompispush: {namn} klarade dagens beställning på {s} sekunder
  van: {
    en: (n, k) => { const s = sek(k); return `${n} filled today's order in ${s} seconds. Can your hole do it faster?`; },
    sv: (n, k) => { const s = sek(k); return `${n} klarade dagens beställning på ${s} sekunder. Kan ditt hål göra det snabbare?`; },
    de: (n, k) => { const s = sek(k); return `${n} hat die heutige Bestellung in ${s} Sekunden geschafft. Ist dein Loch schneller?`; },
    fr: (n, k) => { const s = sek(k); return `${n} a rempli la commande du jour en ${s} secondes. Ton trou peut-il faire mieux ?`; },
    es: (n, k) => { const s = sek(k); return `${n} completó el pedido de hoy en ${s} segundos. ¿Tu agujero puede hacerlo más rápido?`; },
    it: (n, k) => { const s = sek(k); return `${n} ha completato l’ordine di oggi in ${s} secondi. La tua buca sa fare di meglio?`; },
    pt: (n, k) => { const s = sek(k); return `${n} completou o pedido de hoje em ${s} segundos. Seu buraco consegue ser mais rápido?`; },
    nl: (n, k) => { const s = sek(k); return `${n} deed de bestelling van vandaag in ${s} seconden. Kan jouw gat het sneller?`; },
    da: (n, k) => { const s = sek(k); return `${n} klarede dagens bestilling på ${s} sekunder. Kan dit hul gøre det hurtigere?`; },
    nb: (n, k) => { const s = sek(k); return `${n} klarte dagens bestilling på ${s} sekunder. Klarer hullet ditt det raskere?`; },
    fi: (n, k) => { const s = sek(k); return `${n} täytti päivän tilauksen ajassa ${s} s. Pystyykö sinun kuoppasi nopeampaan?`; },
    pl: (n, k) => { const s = sek(k); return `Dzisiejsze zamówienie: ${n} ma czas ${s} s. Czy twoja dziura będzie szybsza?`; },
    tr: (n, k) => { const s = sek(k); return `${n} bugünün siparişini ${s} saniyede tamamladı. Senin deliğin daha hızlı mı?`; },
    id: (n, k) => { const s = sek(k); return `${n} menyelesaikan pesanan hari ini dalam ${s} detik. Bisakah lubangmu lebih cepat?`; },
    ms: (n, k) => { const s = sek(k); return `${n} menyiapkan pesanan hari ini dalam ${s} saat. Bolehkah lubang anda lebih pantas?`; },
  },
  // en utmaning: {namn} har sparat sitt hål
  utm: {
    en: (n, p) => `${n} challenges you in the Big City. Beat ${p} points!`,
    sv: (n, p) => `${n} utmanar dig i Storstaden. Slå ${p} poäng!`,
    de: (n, p) => `${n} fordert dich in der Großstadt heraus. Schlag ${p} Punkte!`,
    fr: (n, p) => `${n} te défie dans la grande ville. Bats ${p} points !`,
    es: (n, p) => `${n} te reta en la gran ciudad. ¡Supera ${p} puntos!`,
    it: (n, p) => `${n} ti sfida nella grande città. Batti ${p} punti!`,
    pt: (n, p) => `${n} desafia você na cidade grande. Passe de ${p} pontos!`,
    nl: (n, p) => `${n} daagt je uit in de grote stad. Versla ${p} punten!`,
    da: (n, p) => `${n} udfordrer dig i Storbyen. Slå ${p} point!`,
    nb: (n, p) => `${n} utfordrer deg i Storbyen. Slå ${p} poeng!`,
    fi: (n, p) => `${n} haastaa sinut Suurkaupungissa. Voita ${p} pistettä!`,
    pl: (n, p) => `${n} rzuca ci wyzwanie w Wielkim mieście. Pobij ${p} punktów!`,
    tr: (n, p) => `${n} Büyük Şehir’de sana meydan okuyor. ${p} puanı geç!`,
    id: (n, p) => `${n} menantangmu di Kota Besar. Kalahkan ${p} poin!`,
    ms: (n, p) => `${n} mencabar anda di Bandar Besar. Kalahkan ${p} mata!`,
  },
  // rop från kompisrummet: {namn} väntar i Storstaden
  rum: {
    en: (n) => `${n} is waiting for you in the Big City. Come and gobble!`,
    sv: (n) => `${n} väntar på dig i Storstaden. Kom och ät!`,
    de: (n) => `${n} wartet in der Großstadt auf dich. Komm und friss mit!`,
    fr: (n) => `${n} t’attend dans la grande ville. Viens tout avaler !`,
    es: (n) => `${n} te espera en la gran ciudad. ¡Ven a zampar!`,
    it: (n) => `${n} ti aspetta nella grande città. Vieni a divorare tutto!`,
    pt: (n) => `${n} está esperando por você na cidade grande. Venha devorar!`,
    nl: (n) => `${n} wacht op je in de grote stad. Kom mee schrokken!`,
    da: (n) => `${n} venter på dig i storbyen. Kom og spis!`,
    nb: (n) => `${n} venter på deg i storbyen. Kom og spis!`,
    fi: (n) => `${n} odottaa sinua suurkaupungissa. Tule ahmimaan!`,
    pl: (n) => `${n} czeka na ciebie w wielkim mieście. Chodź pożerać!`,
    tr: (n) => `${n} seni büyük şehirde bekliyor. Gel ve yut!`,
    id: (n) => `${n} menunggumu di kota besar. Ayo melahap!`,
    ms: (n) => `${n} menunggu anda di bandar besar. Jom ngap!`,
  },
  // tackpush: används inte av Gobble Town
  tack: { en: (n, g) => `${n} says thanks! (${g})` },
  // kom tillbaka (efter 3, 7 och 14 dagar utan spel)
  tillbaka: {
    en: () => "Mumsa is hungry! A new order is waiting in Gobble Town.",
    sv: () => "Mumsa är hungrig! En ny beställning väntar i Gobble Town.",
    de: () => "Mumsa hat Hunger! In Gobble Town wartet eine neue Bestellung.",
    fr: () => "Mumsa a faim ! Une nouvelle commande t’attend à Gobble Town.",
    es: () => "¡Mumsa tiene hambre! Te espera un nuevo pedido en Gobble Town.",
    it: () => "Mumsa ha fame! Un nuovo ordine ti aspetta a Gobble Town.",
    pt: () => "Mumsa está com fome! Um novo pedido espera por você em Gobble Town.",
    nl: () => "Mumsa heeft honger! Er wacht een nieuwe bestelling in Gobble Town.",
    da: () => "Mumsa er sulten! Der venter en ny bestilling i Gobble Town.",
    nb: () => "Mumsa er sulten! En ny bestilling venter i Gobble Town.",
    fi: () => "Mumsalla on nälkä! Uusi tilaus odottaa Gobble Townissa.",
    pl: () => "Mumsa jest głodna! W Gobble Town czeka nowe zamówienie.",
    tr: () => "Mumsa acıktı! Gobble Town’da yeni bir sipariş bekliyor.",
    id: () => "Mumsa lapar! Pesanan baru menunggu di Gobble Town.",
    ms: () => "Mumsa lapar! Pesanan baharu menunggu di Gobble Town.",
  },
};
// Spelets händelse: Gobble Town 1.0 har ingen. Standardsvaret är därför id 'none' med datum långt fram, så att
// en klient som jämför datum aldrig ser den som aktiv. En händelse slås på utan appbygge med Worker-variablerna
// HANDELSE_ID/HANDELSE_START/HANDELSE_END.
const HANDELSE = { id: 'none', start: '2099-12-30', end: '2099-12-31' };
const datumOk = (s) => DAG_RE.test(s) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
function handelse(env) {
  const id = String(env?.HANDELSE_ID || ''), start = String(env?.HANDELSE_START || ''), end = String(env?.HANDELSE_END || '');
  const h = {
    id: /^[0-9A-Za-z-]{1,40}$/.test(id) ? id : HANDELSE.id,
    start: datumOk(start) ? start : HANDELSE.start,
    end: datumOk(end) ? end : HANDELSE.end,
  };
  return h.start <= h.end ? h : { ...HANDELSE };
}
const text = (typ, sprak, ...a) => (TEXT[typ][sprak] || TEXT[typ].en)(...a);

// ---------- tvätt av indata ----------
const heltal = (v, min, max) => Math.max(min, Math.min(max, Math.round(+v || 0)));
const namnRen = (v, max = 24) => String(v ?? '').replace(/[^\p{L}\p{N} '.\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, max).trim();
function rangRen(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return heltal(v, 0, 9999);
  if (typeof v === 'string') return namnRen(v) || null;
  return null;
}
// hjälten som lånas ut: {namn ≤ 16, klass ur KLASSER, niva 1–50} – annars null
function hjalteRen(h) {
  if (!h || typeof h !== 'object' || Array.isArray(h)) return null;
  const namn = namnRen(h.namn, 16), klass = String(h.klass || ''), niva = Math.round(+h.niva);
  if (!namn || !KLASSER.includes(klass) || !Number.isFinite(niva) || niva < 1 || niva > 50) return null;
  return { namn, klass, niva };
}
// tz: IANA-namn («Europe/Stockholm») eller Date.getTimezoneOffset() i minuter (UTC − lokal)
function tzRen(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return String(heltal(v, -840, 720));
  const s = String(v ?? '');
  if (s.length <= 40 && /^[A-Za-z_]+(\/[A-Za-z0-9_+\-]+){0,2}$/.test(s)) {
    try { new Intl.DateTimeFormat('en-CA', { timeZone: s }); return s; } catch { /* okänd zon */ }
  }
  return '0';
}
// mottagarens lokala timme och datum
function lokal(nu, tz) {
  if (!/^-?\d+$/.test(tz || '')) {
    try {
      const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(nu));
      const g = (t) => p.find((x) => x.type === t).value;
      return { h: +g('hour') % 24, dag: `${g('year')}-${g('month')}-${g('day')}` };
    } catch { tz = '0'; }
  }
  const d = new Date(nu - +tz * 60000);
  return { h: d.getUTCHours(), dag: d.toISOString().slice(0, 10) };
}
const TYST_FRAN = 21, TYST_TILL = 8; // tysta timmar 21–08 hos mottagaren (spelens notisregel)
const tystH = (h) => h < TYST_TILL || h >= TYST_FRAN;
const tyst = (nu, tz) => tystH(lokal(nu, tz).h);
// dagen följer spelarens kalenderdag: godta UTC-dagen ± 1
const dagOk = (dag, nu) => DAG_RE.test(dag) && [-1, 0, 1].some((k) => new Date(nu + k * DAG).toISOString().slice(0, 10) === dag);

// ---------- APNs (samma upplägg som School Tycoon och Earn Your Time) ----------
let jwt = null, jwtT = 0;
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function apnsJwt(env) {
  const s = Math.floor(Date.now() / 1000);
  if (jwt && s - jwtT < 50 * 60) return jwt;
  const pem = String(env.APNS_KEY || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const enc = (o) => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const h = enc({ alg: 'ES256', kid: env.APNS_KEY_ID }), k = enc({ iss: env.TEAM_ID, iat: s });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(`${h}.${k}`));
  jwt = `${h}.${k}.${b64u(sig)}`; jwtT = s;
  return jwt;
}
const DJUP = { van: 'dagens', tillbaka: 'dagens', tack: 'tack', rum: 'rum', utm: 'utm' }; // appen öppnar dagens för allt utom tack
async function skickaPush(env, token, body, typ, extra = {}) {
  if (!env.APNS_KEY) return { status: 0, reason: 'ingen APNS_KEY' };
  try {
    const r = await fetch(`https://api.push.apple.com/3/device/${token}`, {
      method: 'POST',
      headers: {
        authorization: `bearer ${await apnsJwt(env)}`, 'apns-topic': env.TOPIC, 'apns-push-type': 'alert', 'apns-priority': '5',
        'apns-expiration': String(Math.floor(Date.now() / 1000) + 6 * 3600), 'apns-collapse-id': typ, 'content-type': 'application/json',
      },
      body: JSON.stringify({ aps: { alert: { title: TITEL, body }, sound: 'default' }, djup: DJUP[typ] || 'dagens', typ, ...extra }),
    });
    if (r.status === 200) return { status: 200 };
    const f = await r.json().catch(() => ({}));
    return { status: r.status, reason: f.reason || '' };
  } catch (e) { return { status: 0, reason: String(e) }; }
}
const borta = (r) => r.status === 410 || /BadDeviceToken|DeviceTokenNotForTopic|Unregistered/.test(r.reason || '');

const hubOf = (env) => env.HUB.get(env.HUB.idFromName('hub'));

// kompispush: listan kommer från hubben (som redan bokfört «en per mottagare och dag»)
async function kompisPush(env, namn, antal, lista) {
  const res = await Promise.all(lista.map((p) => skickaPush(env, p.token, text('van', p.sprak, namn, antal), 'van')));
  const bort = lista.filter((p, i) => borta(res[i])).map((p) => p.token);
  if (bort.length) await hubOf(env).glomToken(bort);
}
async function rumPush(env, namn, kod, lista) {
  const res = await Promise.all(lista.map((p) => skickaPush(env, p.token, text('rum', p.sprak, namn), 'rum', { rum: kod })));
  const bort = lista.filter((p, i) => borta(res[i])).map((p) => p.token);
  if (bort.length) await hubOf(env).glomToken(bort);
}
async function utmPush(env, namn, xp, nr, p) {
  const r = await skickaPush(env, p.token, text('utm', p.sprak, namn, xp), 'utm', { utm: nr });
  if (borta(r)) await hubOf(env).glomToken([p.token]);
}
async function tackPush(env, p) {
  const r = await skickaPush(env, p.token, text('tack', p.sprak, p.namn, p.guld), 'tack');
  if (borta(r)) await hubOf(env).glomToken([p.token]);
}
// kom tillbaka-push (hubbens larm, varje timme): efter 3, 7 och 14 dagar utan besök, sedan tyst
async function tillbaka(env, nu, hub = hubOf(env)) {
  if (new Date(nu).getUTCHours() === 3) await hub.rensa(nu); // en gång per dygn räcker (22 dec: radgränsen)
  const lista = await hub.plan(nu, null);
  const res = await Promise.all(lista.map((p) => skickaPush(env, p.token, text('tillbaka', p.sprak), 'tillbaka')));
  await hub.tbKlart(lista.filter((p, i) => res[i].status === 200).map((p) => ({ kod: p.kod, steg: p.steg })), nu);
  const bort = lista.filter((p, i) => borta(res[i])).map((p) => p.token);
  if (bort.length) await hub.glomToken(bort);
}

function landning(kod, rum = false, slag = rum ? 'r' : 'v') {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="apple-itunes-app" content="app-id=${APP_ID}"><meta name="robots" content="noindex"><title>Hole Game: Gobble Town</title>
<style>html,body{height:100%;margin:0}body{background:linear-gradient(180deg,#8fd3f4 0%,#ffe2b8 100%);color:#4a2a4f;font:700 18px/1.45 ui-rounded,system-ui,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center}
main{padding:30px 24px;max-width:340px;background:#fff8ec;border-radius:26px;margin:16px;box-shadow:0 8px 0 #4a2a4f33}h1{font-size:28px;line-height:1.1;margin:0 0 10px}p{margin:0 0 20px}
.kod{font:800 36px/1 ui-rounded,system-ui,sans-serif;letter-spacing:6px;color:#c2456b;margin:0 0 26px}
a.knapp{display:block;background:#ff7a59;color:#4a1420;text-decoration:none;font-weight:800;padding:16px 20px;border-radius:18px;margin:0 0 18px;box-shadow:0 5px 0 #c94f34}
a.lank{color:#6a3f8f;font-size:15px}</style></head><body><main>
<h1>Hole Game: Gobble Town</h1><p>${slag === 'u' ? 'A friend challenges you! Meet their hole in the Big City and see if you can grow bigger.' : rum ? 'A friend is waiting for you in the Big City. Open the game, join the match and see who becomes the biggest hole!' : 'A friend wants to race you. Add their code, steer your hole through today’s town and see who fills the order fastest!'}</p>
${slag === 'u' ? '' : `<div class="kod">${kod}</div>`}
<a class="knapp" href="gobbletown://${slag}/${kod}">Open Gobble Town</a>
<a class="lank" href="${APPSTORE}">Don't have the game? Get it on the App Store</a>
</main></body></html>`;
}

const UTM_RE = /^[a-z0-9]{10}$/;
// bara tal i inspelningen, och aldrig fler än en match ger
function utmaning(d) {
  const p = d.p; if (!Array.isArray(p) || p.length < 5 || p.length > 420) return null; const tal = (v) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e7;
  for (const r of p) { if (!Array.isArray(r) || r.length < 7 || r.length > 8) return null; for (let i = 0; i < 7; i++) if (!tal(r[i])) return null; if (r[7] !== undefined && !(Array.isArray(r[7]) && r[7].length < 200 && r[7].every((v) => Number.isInteger(v) && v >= 0 && v < 20000))) return null; }
  return { d: heltal(d.d, 0, 7), fro: heltal(d.fro, 1, 9999999), xp: heltal(d.xp, 0, 9999999), reb: heltal(d.reb, 0, 99), vinter: d.vinter ? 1 : 0, sv: heltal(d.sv, 0, 999), kant: /^[a-z]{2,12}$/.test(d.kant) ? d.kant : 'jord', p };
}
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), C = cors(req), sok = url.pathname.replace(/\/+$/, '') || '/';
    const svar = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...C } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: C });
    const hub = hubOf(env), nu = Date.now();

    if (req.method === 'GET' || req.method === 'HEAD') {
      if (sok === '/') return new Response('Hole Game: Gobble Town – Mumsa is hungry.\n', { headers: { 'content-type': 'text/plain; charset=utf-8', ...C } });
      if (sok.startsWith('/rum/')) return rumIn(req, env, sok.slice(5), url, nu);
      if (sok.startsWith('/v/') || sok.startsWith('/r/')) {
        const kod = sok.slice(3);
        if (!KOD_RE.test(kod)) return new Response('Not found\n', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
        return new Response(landning(kod, sok[1] === 'r'), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
      }
      if (sok.startsWith('/u/')) {
        const nr = sok.slice(3);
        if (!UTM_RE.test(nr)) return new Response('Not found\n', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
        return new Response(landning(nr, true, 'u'), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
      }
      if (sok.startsWith('/utm/')) return svar(UTM_RE.test(sok.slice(5)) ? await hub.utmLas(sok.slice(5), nu) : { ok: false, fel: 'nr' });
      if (sok === '/handelse') return svar(handelse(env));
      if (sok === '/vanner') {
        const id = url.searchParams.get('id') || '', dag = url.searchParams.get('dag') || '';
        if (!ID_RE.test(id)) return svar({ ok: false, fel: 'id', kod: null, vanner: [] }, 400);
        return svar(await hub.vanner(id, dagOk(dag, nu) ? dag : null, nu)); // skriver inget
      }
      return svar({ ok: false, fel: 'okänd adress' }, 404);
    }
    if (req.method !== 'POST') return svar({ ok: false, fel: 'metod' }, 405);

    let d;
    try { const t = await req.text(); if (t.length > (sok === '/utm' ? 60000 : 4000)) return svar({ ok: false, fel: 'för stort' }, 413); d = JSON.parse(t); } catch { return svar({ ok: false, fel: 'trasig JSON' }, 400); }
    if (!d || typeof d !== 'object' || Array.isArray(d)) return svar({ ok: false, fel: 'trasig JSON' }, 400);
    const test = !!env.TEST_NYCKEL && typeof d.nyckel === 'string' && d.nyckel === env.TEST_NYCKEL;

    if (sok.startsWith('/test/')) {
      if (!test) return svar({ ok: false, fel: 'fel nyckel' }, 403);
      if (sok === '/test/skicka') {
        const tok = String(d.token || '');
        if (!TOKEN_RE.test(tok)) return svar({ ok: false, fel: 'token' }, 400);
        return svar({ ok: true, apple: await skickaPush(env, tok, text('tillbaka', sprakRen(d.sprak)), 'tillbaka') });
      }
      // torrkörning av larmets plan vid tiden `nu`, bara för de uppräknade testkoderna (skickar inget, men bokför)
      if (sok === '/test/tillbaka') {
        const koder = (Array.isArray(d.koder) ? d.koder : []).map(String).filter((k) => KOD_RE.test(k));
        const vid = +d.nu || nu, lista = koder.length ? await hub.plan(vid, koder) : [];
        await hub.tbKlart(lista.map((p) => ({ kod: p.kod, steg: p.steg })), vid);
        return svar({ ok: true, plan: lista.map((p) => ({ kod: p.kod, steg: p.steg, text: text('tillbaka', p.sprak) })) });
      }
      // när hubbens larm (kom tillbaka-rundan) går nästa gång (ms, eller null)
      if (sok === '/test/larm') return svar({ ok: true, larm: await hub.larm() });
      // alla pushtexter på ett språk (för att granska översättningarna)
      if (sok === '/test/texter') {
        const s = sprakRen(d.sprak);
        return svar({ ok: true, sprak: s, van: [3800, 3500, 3201, 2750].map((k) => text('van', s, 'Ella', k)), tack: [1, 3, 120].map((g) => text('tack', s, 'Ella', g)), tillbaka: text('tillbaka', s) });
      }
      return svar({ ok: false, fel: 'okänd adress' }, 404);
    }

    const id = String(d.id || '');
    if (!ID_RE.test(id)) return svar({ ok: false, fel: 'id' }, 400);

    if (sok === '/reg') {
      const p = {
        namn: d.namn == null ? null : namnRen(d.namn) || null,
        sprak: d.sprak == null ? null : sprakRen(d.sprak),
        tz: d.tz == null ? null : tzRen(d.tz),
        rang: d.rang == null ? null : rangRen(d.rang),
        streak: d.streak == null ? null : heltal(d.streak, 0, 99999),
        stad: d.stad == null ? null : heltal(d.stad, 0, 999999), // pånyttfödelser × 10 000 + kronor
      };
      // token: utelämnad = oförändrad, null/'' = notiserna avstängda, annars APNs-koden
      if ('token' in d) {
        const tok = String(d.token || '');
        if (tok && !TOKEN_RE.test(tok)) return svar({ ok: false, fel: 'token' }, 400);
        p.token = tok ? tok.toLowerCase() : '';
      }
      return svar(await hub.reg(id, p, nu));
    }
    if (sok === '/van' || sok === '/van/bort') {
      const kod = String(d.kod ?? '').replace(/\D/g, '');
      if (!KOD_RE.test(kod)) return svar({ ok: false, fel: 'kod' });
      return svar(sok === '/van' ? await hub.van(id, kod, nu) : await hub.vanBort(id, kod, nu));
    }
    if (sok === '/rum/ropa') {
      const r = await hub.ropa(id, nu);
      if (!r.ok) return svar(r);
      if (test && d.torr) return svar({ ok: true, push: r.push.map((x) => ({ kod: x.kod, text: text('rum', x.sprak, r.namn) })) });
      if (r.push.length) ctx.waitUntil(rumPush(env, r.namn, r.kod, r.push));
      return svar({ ok: true, antal: r.push.length });
    }
    // utmaningen: ett sparat hål som en kompis (till) eller vem som helst med länken möter senare
    if (sok === '/utm') {
      const u = utmaning(d); if (!u) return svar({ ok: false, fel: 'trasig utmaning' }, 400);
      const r = await hub.utmNy(id, u, String(d.till ?? '').replace(/\D/g, ''), nu);
      if (r.push && !(test && d.torr)) ctx.waitUntil(utmPush(env, r.namn, u.xp, r.nr, r.push));
      return svar(test && d.torr ? { ...r, push: r.push && text('utm', r.push.sprak, r.namn, u.xp) } : { ok: r.ok, fel: r.fel, nr: r.nr });
    }
    if (sok === '/utm/svar') return svar(UTM_RE.test(String(d.nr)) ? await hub.utmSvar(id, d.nr, heltal(d.xp, 0, 9999999), nu) : { ok: false, fel: 'nr' });
    if (sok === '/utm/mina') return svar(await hub.utmMina(id, nu));
    // veckoligan: veckans kronor, höjs men sänks aldrig
    if (sok === '/liga') return svar(await hub.liga(id, heltal(d.v, 0, 99999), d.kr == null ? null : heltal(d.kr, 0, 5000), nu));
    if (sok === '/dag') {
      const dag = String(d.dag || '');
      if (!dagOk(dag, nu)) return svar({ ok: false, fel: 'dag' });
      const p = {
        dag, stjarnor: heltal(d.stjarnor, 0, 9999), tips: heltal(d.tips, 0, 99), ledtradar: heltal(d.ledtradar, 0, 99),
        streak: d.streak == null ? null : heltal(d.streak, 0, 99999), rang: d.rang == null ? null : rangRen(d.rang),
      };
      const r = await hub.dag(id, p, nu);
      if (!r.ok) return svar(r);
      if (test && d.torr) return svar({ ok: true, push: r.push.map((x) => ({ kod: x.kod, text: text('van', x.sprak, r.namn, r.stjarnor) })) });
      if (r.push.length) ctx.waitUntil(kompisPush(env, r.namn, r.stjarnor, r.push));
      return svar({ ok: true });
    }
    if (sok === '/lana') {
      const h = d.hjalte == null ? null : hjalteRen(d.hjalte);
      if (d.hjalte != null && !h) return svar({ ok: false, fel: 'hjalte' });
      return svar(await hub.lana(id, h, nu));
    }
    if (sok === '/tack') {
      const kod = String(d.kod ?? '').replace(/\D/g, '');
      if (!KOD_RE.test(kod)) return svar({ ok: false, fel: 'kod' });
      const klass = String(d.klass || '');
      if (!KLASSER.includes(klass)) return svar({ ok: false, fel: 'klass' });
      const p = { kod, klass, guld: heltal(d.guld, 0, TACK_MAX), hjalte: namnRen(d.namn, 16) || null };
      const r = await hub.tack(id, p, nu);
      if (!r.ok) return svar(r);
      if (test && d.torr) return svar({ ok: true, guld: p.guld, push: r.push ? { kod, text: text('tack', r.push.sprak, r.push.namn, p.guld) } : null });
      if (r.push) ctx.waitUntil(tackPush(env, { ...r.push, klass, guld: p.guld }));
      return svar({ ok: true });
    }
    if (sok === '/tack/hamta') return svar(await hub.tackHamta(id, nu));
    if (sok === '/bort') return svar(await hub.bort(id));
    return svar({ ok: false, fel: 'okänd adress' }, 404);
  },
};

// ---------- Hubben: allt i en SQLite-Durable Object ----------
// spelare  id (installationens uuid), kod (sex siffror), namn, sprak, tz, token, rang, streak,
//          sedd (ms, senast hörd), dag + stjarnor/tips/ledtradar/dag_t (dagens resultat),
//          vpush (lokalt datum för senaste kompispush), tb (0–3 = skickade kom tillbaka-push), tb_t,
//          lan_namn/lan_klass/lan_niva (hjälten som är utlånad till vännerna)
// vanner   (a, b) = två koder, en rad åt varje håll
// tack     till (långivarens kod), fran (låntagarens kod), namn (låntagarens smeknamn), klass, hjalte, guld, t, hamtad
export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    // samma klass har två roller (kontot har slut på gratis objekttyper): objektet «hub» är registret, alla andra är kompisrum
    if (!ctx.id.equals(env.HUB.idFromName('hub'))) { this.rummet = new Rum(ctx, env); return; }
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS spelare (id TEXT PRIMARY KEY, kod TEXT NOT NULL UNIQUE, namn TEXT NOT NULL, sprak TEXT NOT NULL, tz TEXT NOT NULL,
        token TEXT, rang, streak INTEGER NOT NULL DEFAULT 0, sedd INTEGER NOT NULL, dag TEXT, stjarnor INTEGER, tips INTEGER, ledtradar INTEGER, dag_t INTEGER,
        vpush TEXT, tb INTEGER NOT NULL DEFAULT 0, tb_t INTEGER, lan_namn TEXT, lan_klass TEXT, lan_niva INTEGER);
      CREATE INDEX IF NOT EXISTS spelare_sedd ON spelare (sedd);
      CREATE INDEX IF NOT EXISTS spelare_token ON spelare (token);
      CREATE TABLE IF NOT EXISTS vanner (a TEXT NOT NULL, b TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (a, b));
      CREATE TABLE IF NOT EXISTS tack (nr INTEGER PRIMARY KEY AUTOINCREMENT, till TEXT NOT NULL, fran TEXT NOT NULL, namn TEXT NOT NULL,
        klass TEXT NOT NULL, hjalte TEXT, guld INTEGER NOT NULL, t INTEGER NOT NULL, hamtad INTEGER NOT NULL DEFAULT 0);
      CREATE INDEX IF NOT EXISTS tack_till ON tack (till, t);
      CREATE TABLE IF NOT EXISTS utm (nr TEXT PRIMARY KEY, fran TEXT NOT NULL, till TEXT, t INTEGER NOT NULL, xp INTEGER NOT NULL, d INTEGER NOT NULL, data TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS utm_fran ON utm (fran, t);
      CREATE INDEX IF NOT EXISTS utm_till ON utm (till, t);
      CREATE TABLE IF NOT EXISTS utmsvar (nr TEXT NOT NULL, kod TEXT NOT NULL, xp INTEGER NOT NULL, t INTEGER NOT NULL, sett INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (nr, kod));
      CREATE TABLE IF NOT EXISTS liga (kod TEXT NOT NULL, v INTEGER NOT NULL, kr INTEGER NOT NULL, PRIMARY KEY (kod, v));`);
    // Storstaden (dec 2026): stad = pånyttfödelser × 10 000 + kronor, rum_t = kompisrummet öppet sedan, rpush = senaste ropet till spelaren
    const har = new Set(this.rader('PRAGMA table_info(spelare)').map((k) => k.name));
    for (const k of ['stad', 'rum_t', 'rpush']) if (!har.has(k)) this.sql.exec(`ALTER TABLE spelare ADD COLUMN ${k} INTEGER`);
  }
  fetch(req) { return this.rummet ? this.rummet.fetch(req) : new Response('Not found\n', { status: 404 }); }
  webSocketMessage(w, m) { return this.rummet?.webSocketMessage(w, m); }
  webSocketClose(w, kod) { return this.rummet?.webSocketClose(w, kod); }
  webSocketError(w) { return this.rummet?.webSocketError(w); }
  rader(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  rad(q, ...a) { return this.rader(q, ...a)[0] || null; }
  // larmet ersätter cron: väcks varje timme så länge det finns spelare (sätts av /reg)
  async vacka() { if ((await this.ctx.storage.getAlarm()) == null) await this.ctx.storage.setAlarm(Date.now() + H); }
  async larm() { return await this.ctx.storage.getAlarm(); }
  async alarm() {
    const nu = Date.now();
    try { await tillbaka(this.env, nu, this); } finally {
      if (this.rad('SELECT COUNT(*) AS n FROM spelare').n > 0) await this.ctx.storage.setAlarm(nu + H);
    }
  }
  // den som anropar: slår upp raden och noterar besöket (nollställer kom tillbaka-räknaren)
  // skriv = false: bara läsning (GET /vanner skriver aldrig, 22 dec)
  jag(id, nu, skriv = true) {
    const r = this.rad('SELECT * FROM spelare WHERE id = ?', id);
    if (skriv && r && (nu - r.sedd > SEDD || r.tb)) this.sql.exec('UPDATE spelare SET sedd = ?, tb = 0, tb_t = NULL WHERE id = ?', nu, id);
    return r;
  }
  nyKod() {
    const b = new Uint32Array(1);
    for (let i = 0; i < 200; i++) {
      crypto.getRandomValues(b);
      const k = String(100000 + (b[0] % 900000));
      if (!this.rad('SELECT 1 AS x FROM spelare WHERE kod = ?', k)) return k;
    }
    throw new Error('inga lediga koder');
  }
  async reg(id, p, nu) {
    // 22 dec: 1.0-klienten skickar /reg var 10:e sekund under spel – skriv bara när något faktiskt ändrats
    let r = this.rad('SELECT * FROM spelare WHERE id = ?', id);
    if (!r) {
      r = { kod: this.nyKod(), token: null };
      this.sql.exec('INSERT INTO spelare (id, kod, namn, sprak, tz, rang, streak, sedd) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        id, r.kod, p.namn || 'Athlete', p.sprak || 'en', p.tz || '0', p.rang, p.streak || 0, nu);
    } else {
      const ny = (v, gammal) => v != null && String(v) !== String(gammal ?? '');
      if (ny(p.namn, r.namn) || ny(p.sprak, r.sprak) || ny(p.tz, r.tz) || ny(p.rang, r.rang) || ny(p.streak, r.streak) || ny(p.stad, r.stad) || r.tb || nu - r.sedd > SEDD) {
        this.sql.exec(`UPDATE spelare SET namn = COALESCE(?, namn), sprak = COALESCE(?, sprak), tz = COALESCE(?, tz), rang = COALESCE(?, rang),
          streak = COALESCE(?, streak), stad = COALESCE(?, stad), sedd = ?, tb = 0, tb_t = NULL WHERE id = ?`, p.namn, p.sprak, p.tz, p.rang, p.streak, p.stad ?? null, nu, id);
      }
    }
    if (p.token !== undefined && (p.token || null) !== (r.token ?? null)) {
      if (p.token) this.sql.exec('UPDATE spelare SET token = NULL WHERE token = ? AND id <> ?', p.token, id); // en telefon = en spelare
      this.sql.exec('UPDATE spelare SET token = ? WHERE id = ?', p.token || null, id);
    }
    await this.vacka();
    return { kod: r.kod };
  }
  antal(kod) { return this.rad('SELECT COUNT(*) AS n FROM vanner WHERE a = ?', kod).n; }
  lista(kod, dag, nu) {
    return this.rader(`SELECT s.kod, s.namn, s.rang, s.streak, s.dag, s.stjarnor, s.tips, s.ledtradar, s.dag_t, s.sedd, s.stad, s.rum_t, s.lan_namn, s.lan_klass, s.lan_niva
      FROM vanner v JOIN spelare s ON s.kod = v.b WHERE v.a = ? ORDER BY v.t`, kod).map((s) => ({
      kod: s.kod, namn: s.namn, rang: s.rang ?? null, streak: s.streak,
      idag: s.dag && s.dag === dag ? { stjarnor: s.stjarnor, tips: s.tips, ledtradar: s.ledtradar, t: s.dag_t } : null,
      inne: nu - s.sedd < INNE, stad: s.stad || 0, rum: !!s.rum_t && nu - s.rum_t < 20 * MIN,
      lanad: s.lan_klass ? { namn: s.lan_namn, klass: s.lan_klass, niva: s.lan_niva } : null,
    }));
  }
  vanner(id, dag, nu) {
    const jag = this.jag(id, nu, false);
    if (!jag) return { ok: false, fel: 'id', kod: null, vanner: [] };
    return { kod: jag.kod, vanner: this.lista(jag.kod, dag || lokal(nu, jag.tz).dag, nu) };
  }
  van(id, kod, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id' };
    if (kod === jag.kod) return { ok: false, fel: 'egen' };
    if (!this.rad('SELECT 1 AS x FROM spelare WHERE kod = ?', kod)) return { ok: false, fel: 'kod' };
    if (!this.rad('SELECT 1 AS x FROM vanner WHERE a = ? AND b = ?', jag.kod, kod)) {
      if (this.antal(jag.kod) >= MAX_VANNER || this.antal(kod) >= MAX_VANNER) return { ok: false, fel: 'full' };
      this.sql.exec('INSERT OR IGNORE INTO vanner (a, b, t) VALUES (?, ?, ?), (?, ?, ?)', jag.kod, kod, nu, kod, jag.kod, nu);
    }
    return { ok: true, vanner: this.lista(jag.kod, lokal(nu, jag.tz).dag, nu) };
  }
  vanBort(id, kod, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id' };
    this.sql.exec('DELETE FROM vanner WHERE (a = ? AND b = ?) OR (a = ? AND b = ?)', jag.kod, kod, kod, jag.kod);
    return { ok: true };
  }
  // ---- kompisrummet: får den här spelaren gå in, är rummet öppet, och ropet till kompisarna ----
  rumLov(id, kod, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id' };
    if (kod !== jag.kod && !this.rad('SELECT 1 AS x FROM vanner WHERE a = ? AND b = ?', jag.kod, kod)) return { ok: false, fel: 'van' };
    return { ok: true, kod: jag.kod, namn: jag.namn };
  }
  rumLage(kod, uppe) { this.sql.exec('UPDATE spelare SET rum_t = ? WHERE kod = ?', uppe ? Date.now() : null, kod); }
  // högst ett rop per mottagare och halvtimme, aldrig under tysta timmar
  ropa(id, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id' };
    const push = [];
    for (const f of this.rader('SELECT s.id, s.kod, s.token, s.sprak, s.tz, s.rpush FROM vanner v JOIN spelare s ON s.kod = v.b WHERE v.a = ? AND s.token IS NOT NULL', jag.kod)) {
      if (tyst(nu, f.tz) || (f.rpush && nu - f.rpush < 30 * MIN)) continue;
      this.sql.exec('UPDATE spelare SET rpush = ? WHERE id = ?', nu, f.id);
      push.push({ kod: f.kod, token: f.token, sprak: f.sprak });
    }
    return { ok: true, kod: jag.kod, namn: jag.namn, push };
  }
  // ---- utmaningar: högst 12 sparade hål per spelare, i 14 dagar ----
  utmNy(id, u, till, nu) {
    const jag = this.jag(id, nu); if (!jag) return { ok: false, fel: 'id' };
    if (till && !this.rad('SELECT 1 AS x FROM vanner WHERE a = ? AND b = ?', jag.kod, till)) return { ok: false, fel: 'van' };
    const gamla = this.rader('SELECT nr FROM utm WHERE t < ? UNION SELECT nr FROM (SELECT nr FROM utm WHERE fran = ? ORDER BY t DESC LIMIT -1 OFFSET 11)', nu - 14 * DAG, jag.kod);
    for (const { nr } of gamla) { this.sql.exec('DELETE FROM utm WHERE nr = ?', nr); this.sql.exec('DELETE FROM utmsvar WHERE nr = ?', nr); }
    const b = new Uint8Array(10); crypto.getRandomValues(b); const nr = [...b].map((v) => 'abcdefghjkmnpqrstuvwxyz23456789'[v % 31]).join('');
    this.sql.exec('INSERT INTO utm (nr, fran, till, t, xp, d, data) VALUES (?, ?, ?, ?, ?, ?, ?)', nr, jag.kod, till || null, nu, u.xp, u.d, JSON.stringify(u));
    const m = till && this.rad('SELECT id, token, sprak, tz, rpush FROM spelare WHERE kod = ?', till); let push = null;
    if (m?.token && !tyst(nu, m.tz) && !(m.rpush && nu - m.rpush < 30 * MIN)) { this.sql.exec('UPDATE spelare SET rpush = ? WHERE id = ?', nu, m.id); push = { token: m.token, sprak: m.sprak }; }
    return { ok: true, nr, namn: jag.namn, push };
  }
  utmLas(nr, nu) { const r = this.rad('SELECT u.fran, u.data, s.namn FROM utm u JOIN spelare s ON s.kod = u.fran WHERE u.nr = ? AND u.t > ?', nr, nu - 14 * DAG); return r ? { ok: true, nr, kod: r.fran, namn: r.namn, ...JSON.parse(r.data) } : { ok: false, fel: 'nr' }; }
  utmSvar(id, nr, xp, nu) {
    const jag = this.jag(id, nu), u = this.rad('SELECT fran, xp FROM utm WHERE nr = ?', nr); if (!jag) return { ok: false, fel: 'id' }; if (!u || u.fran === jag.kod) return { ok: false, fel: 'nr' };
    const f = this.rad('SELECT xp FROM utmsvar WHERE nr = ? AND kod = ?', nr, jag.kod); if (!f) this.sql.exec('INSERT INTO utmsvar (nr, kod, xp, t) VALUES (?, ?, ?, ?)', nr, jag.kod, xp, nu); else if (xp > f.xp) this.sql.exec('UPDATE utmsvar SET xp = ?, t = ?, sett = 0 WHERE nr = ? AND kod = ?', xp, nu, nr, jag.kod);
    return { ok: true };
  }
  // till: utmaningar jag inte har svarat på. svar: nya svar på mina, visas en gång
  utmMina(id, nu) {
    const jag = this.jag(id, nu, false); if (!jag) return { ok: false, fel: 'id', till: [], svar: [] };
    const till = this.rader('SELECT u.nr, u.xp, u.d, s.namn FROM utm u JOIN spelare s ON s.kod = u.fran WHERE u.till = ? AND u.t > ? AND NOT EXISTS (SELECT 1 FROM utmsvar v WHERE v.nr = u.nr AND v.kod = ?) ORDER BY u.t DESC LIMIT 5', jag.kod, nu - 14 * DAG, jag.kod);
    const svar = this.rader('SELECT v.nr, v.kod, v.xp, u.xp AS mitt, s.namn FROM utm u JOIN utmsvar v ON v.nr = u.nr JOIN spelare s ON s.kod = v.kod WHERE u.fran = ? AND v.sett = 0 ORDER BY v.t LIMIT 10', jag.kod);
    for (const s of svar) this.sql.exec('UPDATE utmsvar SET sett = 1 WHERE nr = ? AND kod = ?', s.nr, s.kod); return { ok: true, till, svar };
  }
  liga(id, v, kr, nu) {
    const jag = this.jag(id, nu, false); if (!jag) return { ok: false, fel: 'id', liga: [] };
    if (kr > 0 && kr > (this.rad('SELECT kr FROM liga WHERE kod = ? AND v = ?', jag.kod, v)?.kr || 0)) this.sql.exec('INSERT OR REPLACE INTO liga (kod, v, kr) VALUES (?, ?, ?)', jag.kod, v, kr);
    const l = this.rader('SELECT s.kod, s.namn, l.kr FROM liga l JOIN spelare s ON s.kod = l.kod WHERE l.v = ? AND (l.kod = ? OR l.kod IN (SELECT b FROM vanner WHERE a = ?)) ORDER BY l.kr DESC, l.rowid LIMIT 31', v, jag.kod, jag.kod);
    return { ok: true, kod: jag.kod, liga: l };
  }
  // dagens resultat: poängen (stjarnor) höjs men sänks aldrig samma dag.
  // Kompispushen går första gången i dag som beställningen klaras.
  dag(id, p, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id' };
    if ((p.streak != null && p.streak !== jag.streak) || (p.rang != null && String(p.rang) !== String(jag.rang ?? ''))) {
      this.sql.exec('UPDATE spelare SET streak = COALESCE(?, streak), rang = COALESCE(?, rang) WHERE id = ?', p.streak, p.rang, id);
    }
    const inget = (s) => ({ ok: true, namn: jag.namn, stjarnor: s, push: [] });
    if (jag.dag && p.dag < jag.dag) return inget(p.stjarnor);           // gammal dag: bara streak och rang
    const sammaDag = jag.dag === p.dag, fore = sammaDag ? jag.stjarnor || 0 : 0;
    const s = Math.max(fore, p.stjarnor);
    if (sammaDag) {
      if (s === fore && p.tips <= (jag.tips || 0) && p.ledtradar <= (jag.ledtradar || 0)) return inget(s);
      this.sql.exec('UPDATE spelare SET stjarnor = ?, tips = MAX(tips, ?), ledtradar = MAX(ledtradar, ?), dag_t = ? WHERE id = ?', s, p.tips, p.ledtradar, nu, id);
    } else {
      this.sql.exec('UPDATE spelare SET dag = ?, stjarnor = ?, tips = ?, ledtradar = ?, dag_t = ? WHERE id = ?', p.dag, s, p.tips, p.ledtradar, nu, id);
    }
    if (fore > 0 || s < 1) return inget(s);
    const push = [];
    for (const f of this.rader(`SELECT s.id, s.kod, s.token, s.sprak, s.tz, s.dag, s.stjarnor, s.vpush FROM vanner v JOIN spelare s ON s.kod = v.b
      WHERE v.a = ? AND s.token IS NOT NULL`, jag.kod)) {
      if (f.dag && f.dag >= p.dag && f.stjarnor > 0) continue; // har redan spelat i dag
      const l = lokal(nu, f.tz);
      if (tystH(l.h)) continue;                       // tysta timmar 21–08 hos mottagaren
      if (f.vpush === l.dag) continue;                // högst en kompispush per mottagare och dag
      this.sql.exec('UPDATE spelare SET vpush = ? WHERE id = ?', l.dag, f.id);
      push.push({ kod: f.kod, token: f.token, sprak: f.sprak });
    }
    return { ok: true, namn: jag.namn, stjarnor: s, push };
  }
  // hjälten som spelaren lånar ut till vännerna (null = ingen)
  lana(id, h, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id' };
    this.sql.exec('UPDATE spelare SET lan_namn = ?, lan_klass = ?, lan_niva = ? WHERE id = ?', h?.namn ?? null, h?.klass ?? null, h?.niva ?? null, id);
    return { ok: true };
  }
  // låntagaren (id) tackar vännen med `kod`: tackguldet väntar hos långivaren tills /tack/hamta
  tack(id, p, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id' };
    if (p.kod === jag.kod) return { ok: false, fel: 'egen' };
    const till = this.rad('SELECT id, kod, token, sprak, tz FROM spelare WHERE kod = ?', p.kod);
    if (!till) return { ok: false, fel: 'kod' };
    if (!this.rad('SELECT 1 AS x FROM vanner WHERE a = ? AND b = ?', jag.kod, p.kod)) return { ok: false, fel: 'van' };
    if (this.rad('SELECT 1 AS x FROM tack WHERE till = ? AND fran = ? AND t > ?', p.kod, jag.kod, nu - TACK_PAR)) return { ok: false, fel: 'grans' };
    if (this.rad('SELECT COUNT(*) AS n FROM tack WHERE till = ? AND t > ?', p.kod, nu - DAG).n >= TACK_PER_DYGN) return { ok: false, fel: 'grans' };
    this.sql.exec('INSERT INTO tack (till, fran, namn, klass, hjalte, guld, t) VALUES (?, ?, ?, ?, ?, ?, ?)', p.kod, jag.kod, jag.namn, p.klass, p.hjalte, p.guld, nu);
    const push = till.token && !tyst(nu, till.tz) ? { token: till.token, sprak: till.sprak, namn: jag.namn } : null;
    return { ok: true, push };
  }
  tackHamta(id, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id', guld: 0, fran: [] };
    const fran = this.rader('SELECT nr, namn, klass, hjalte, guld, t FROM tack WHERE till = ? AND hamtad = 0 ORDER BY nr', jag.kod);
    if (fran.length) this.sql.exec('UPDATE tack SET hamtad = 1 WHERE till = ? AND hamtad = 0 AND nr <= ?', jag.kod, fran[fran.length - 1].nr);
    return { guld: fran.reduce((a, r) => a + r.guld, 0), fran: fran.map((r) => ({ namn: r.namn, klass: r.klass, guld: r.guld, hjalte: r.hjalte, t: r.t })) };
  }
  bort(id) {
    const r = this.rad('SELECT kod FROM spelare WHERE id = ?', id);
    if (r) {
      this.sql.exec('DELETE FROM vanner WHERE a = ? OR b = ?', r.kod, r.kod);
      this.sql.exec('DELETE FROM tack WHERE till = ? OR fran = ?', r.kod, r.kod);
      this.sql.exec('DELETE FROM utmsvar WHERE kod = ? OR nr IN (SELECT nr FROM utm WHERE fran = ?)', r.kod, r.kod);
      this.sql.exec('DELETE FROM utm WHERE fran = ? OR till = ?', r.kod, r.kod);
      this.sql.exec('DELETE FROM liga WHERE kod = ?', r.kod);
      this.sql.exec('DELETE FROM spelare WHERE id = ?', id);
    }
    return { ok: true };
  }
  glomToken(tokens) { for (const t of tokens) this.sql.exec('UPDATE spelare SET token = NULL WHERE token = ?', t); }
  // installationer som varit tysta i ett halvår glöms helt; hämtat tack äldre än två dygn behövs inte för gränserna
  rensa(nu) {
    this.sql.exec('DELETE FROM vanner WHERE a IN (SELECT kod FROM spelare WHERE sedd < ?) OR b IN (SELECT kod FROM spelare WHERE sedd < ?)', nu - GLOM, nu - GLOM);
    this.sql.exec('DELETE FROM tack WHERE till IN (SELECT kod FROM spelare WHERE sedd < ?) OR fran IN (SELECT kod FROM spelare WHERE sedd < ?)', nu - GLOM, nu - GLOM);
    this.sql.exec('DELETE FROM spelare WHERE sedd < ?', nu - GLOM);
    this.sql.exec('DELETE FROM utmsvar WHERE nr IN (SELECT nr FROM utm WHERE t < ?)', nu - 14 * DAG);
    this.sql.exec('DELETE FROM utm WHERE t < ?', nu - 14 * DAG);
    this.sql.exec('DELETE FROM liga WHERE v < ?', Math.floor((nu / DAG + 3) / 7) - 6);
    this.sql.exec('DELETE FROM tack WHERE hamtad = 1 AND t < ?', nu - 2 * DAG);
  }
  // kom tillbaka: steg 1 efter 3 dagar utan besök, steg 2 efter 7, steg 3 efter 14, sedan tyst.
  // Bara 17–20 i mottagarens egen tid och minst 3 dagar mellan två.
  plan(nu, bara) {
    return this.rader(`SELECT kod, token, sprak, tz, sedd, tb FROM spelare WHERE token IS NOT NULL AND tb < 3 AND sedd < ?
      AND (tb_t IS NULL OR tb_t < ?) ORDER BY sedd LIMIT 2000`, nu - TB[0], nu - TB[0])
      .filter((r) => !bara || bara.includes(r.kod))
      .map((r) => { const ald = nu - r.sedd; return { kod: r.kod, token: r.token, sprak: r.sprak, tz: r.tz, steg: ald >= TB[2] ? 3 : ald >= TB[1] ? 2 : 1, tb: r.tb }; })
      .filter((r) => r.steg > r.tb)
      .filter((r) => { const h = lokal(nu, r.tz).h; return h >= 17 && h < 20; })
      .slice(0, PER_VARV);
  }
  tbKlart(lista, nu) { for (const p of lista) this.sql.exec('UPDATE spelare SET tb = ?, tb_t = ? WHERE kod = ?', p.steg, nu, p.kod); }
}

// ---------- Kompisrummet i Storstaden ----------
// Ett objekt av klassen Hub per rum (namnet = «rum:» + ägarens kompiskod). Allt läge ligger i anslutningarnas bilagor, så rummet kan sova mellan
// meddelandena och skriver aldrig i någon databas. Lägena under matchen (en JSON-lista) skickas vidare orörda, 6 gånger i sekunden per spelare.
// Till servern:  {t:'del', d} · {t:'start'} (bara ägaren) · [läge, …] · {t:'at', v, s} · {t:'gomd', v:0|1} · {t:'slut'}
// Från servern:  {t:'rum', sp:[{namn, kant, reb, kod}], du, agare, del, pagar} · {t:'start', fro, d, sp:[{slot, namn, kant}], du, vard}
//                {t:'at', v, s} (hål s åt hål v; servern godtar en gång per 4 s) · {t:'vard', vard, bort} · {t:'fel', fel}
const RUM_MAX = 8, MATCH = 150e3 + 11e3;
const fel = (f) => { const p = new WebSocketPair(); p[1].accept(); p[1].send(JSON.stringify({ t: 'fel', fel: f })); p[1].close(1000, f); return new Response(null, { status: 101, webSocket: p[0] }); };
async function rumIn(req, env, kod, url, nu) {
  if (req.headers.get('upgrade') !== 'websocket') return new Response('WebSocket\n', { status: 426 });
  const id = url.searchParams.get('id') || '';
  if (!KOD_RE.test(kod) || !ID_RE.test(id)) return fel('kod');
  const r = await hubOf(env).rumLov(id, kod, nu);
  if (!r.ok) return fel(r.fel);
  const kant = String(url.searchParams.get('kant') || ''), u = new URL('https://rum/');
  u.search = new URLSearchParams({ rum: kod, kod: r.kod, namn: r.namn, kant: /^[a-z]{2,12}$/.test(kant) ? kant : 'jord', reb: heltal(url.searchParams.get('reb'), 0, 99) }).toString();
  return env.HUB.get(env.HUB.idFromName('rum:' + kod)).fetch(new Request(u, { headers: req.headers }));
}
class Rum {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; this.at = new Map(); this.min = new Map(); }
  alla() { return this.ctx.getWebSockets().map((w) => ({ w, a: w.deserializeAttachment() })).filter((x) => x.a && !x.a.borta && x.w.readyState === 1).sort((p, q) => p.a.ord - q.a.ord); }
  satt(x, o) { Object.assign(x.a, o); x.w.serializeAttachment(x.a); }
  skicka(x, o) { try { x.w.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch { /* stängd */ } }
  imatch(l, nu = Date.now()) { return l.filter((x) => x.a.slot >= 0 && x.a.slutT > nu); }
  agare(l) { return Math.max(0, l.findIndex((x) => x.a.kod === x.a.rum)); }
  rum() { const l = this.alla(), ag = this.agare(l), sp = l.map(({ a }) => ({ namn: a.namn, kant: a.kant, reb: a.reb, kod: a.kod })), pagar = this.imatch(l).length > 0; l.forEach((x, du) => this.skicka(x, { t: 'rum', sp, du, agare: ag, del: l[ag].a.del || 0, lag: l[ag].a.lag || 0, pagar })); }
  async fetch(req) {
    const q = new URL(req.url).searchParams, l = this.alla(), kod = q.get('kod');
    for (const x of l) if (x.a.kod === kod) { this.satt(x, { borta: 1 }); try { x.w.close(1000, 'ny'); } catch { /* redan stängd */ } this.gick(x.a); } // samma spelare igen: den gamla anslutningen lämnar
    if (this.alla().length >= RUM_MAX) return fel('full');
    const p = new WebSocketPair(); this.ctx.acceptWebSocket(p[1]);
    p[1].serializeAttachment({ rum: q.get('rum'), kod, namn: q.get('namn'), kant: q.get('kant'), reb: +q.get('reb') || 0, ord: 1 + Math.max(0, ...l.map((x) => x.a.ord)), slot: -1, slutT: 0, vard: 0, del: 0, gomd: 0 });
    this.rum(); await this.lage(q.get('rum'), true);
    return new Response(null, { status: 101, webSocket: p[0] });
  }
  async lage(kod, uppe) { try { await hubOf(this.env).rumLage(kod, uppe); } catch { /* bara listan hos kompisarna */ } }
  async webSocketMessage(w, m) {
    if (typeof m !== 'string' || m.length > 9000) return; const l = this.alla(), jag = l.find((x) => x.w === w), nu = Date.now(); if (!jag) return;
    if (m[0] === '[') { if (jag.a.slutT > nu) for (const x of this.imatch(l, nu)) if (x.w !== w) this.skicka(x, m); return; }
    let d; try { d = JSON.parse(m); } catch { return; }
    if (d.t === 'at') { if (jag.a.slutT <= nu || !Number.isInteger(d.v) || !Number.isInteger(d.s) || d.v === d.s || nu - (this.at.get(d.v) || 0) < 4000 || nu - (this.at.get(d.s) || 0) < 1500) return; this.at.set(d.v, nu); for (const x of this.imatch(l, nu)) this.skicka(x, { t: 'at', v: d.v, s: d.s }); return; }
    if (d.t === 'min') { if (jag.a.slutT > nu && Number.isInteger(d.v) && d.v >= 0 && d.v < 4 && nu - (this.min.get(jag.a.slot) || 0) > 1500) { this.min.set(jag.a.slot, nu); for (const x of this.imatch(l, nu)) if (x.w !== w) this.skicka(x, { t: 'min', s: jag.a.slot, v: d.v }); } return; }
    if (d.t === 'slut') { this.satt(jag, { slot: -1, slutT: 0, vard: 0 }); this.rum(); return; }
    if (d.t === 'gomd') { this.satt(jag, { gomd: d.v ? 1 : 0 }); if (d.v && jag.a.vard) this.nyVard(l, jag, -1); return; }
    if (l[this.agare(l)].w !== w || this.imatch(l, nu).length) return;
    if (d.t === 'del') { this.satt(jag, { del: heltal(d.d, 0, 7) }); this.rum(); return; }
    if (d.t === 'lag') { this.satt(jag, { lag: d.v ? 1 : 0 }); this.rum(); return; }
    if (d.t === 'start') {
      const b = new Uint32Array(1); crypto.getRandomValues(b); this.at.clear(); const slutT = nu + MATCH, sp = l.map((x, slot) => ({ slot, namn: x.a.namn, kant: x.a.kant })), agSlot = l.indexOf(jag);
      l.forEach((x, slot) => { this.satt(x, { slot, slutT, vard: x === jag ? 1 : 0, gomd: 0 }); this.skicka(x, { t: 'start', fro: 1 + b[0] % 900000, d: jag.a.del || 0, lag: jag.a.lag || 0, vinter: d.vinter ? 1 : 0, sp, du: slot, vard: agSlot }); }); await this.lage(jag.a.rum, true);
    }
  }
  nyVard(l, fran, bort) { const m = this.imatch(l).filter((x) => x !== fran && x.a.slot !== bort); let v = m.find((x) => x.a.vard && !x.a.gomd); if (!v) { v = m.find((x) => !x.a.gomd) || (bort >= 0 ? m[0] : null); if (!v) return; if (fran) this.satt(fran, { vard: 0 }); for (const x of m) if (x.a.vard && x !== v) this.satt(x, { vard: 0 }); this.satt(v, { vard: 1 }); } for (const x of this.imatch(l)) if (x.a.slot !== bort) this.skicka(x, { t: 'vard', vard: v.a.slot, bort }); }
  gick(a) { const l = this.alla(); if (a.slot >= 0 && a.slutT > Date.now()) this.nyVard(l, null, a.slot); if (l.length) this.rum(); return l.length; }
  async webSocketClose(w, kod) { const a = w.deserializeAttachment(); try { w.close(kod === 1005 || kod === 1006 ? 1000 : kod); } catch { /* redan stängd */ } if (!a || a.borta) return; w.serializeAttachment({ ...a, borta: 1 }); if (!this.gick(a)) await this.lage(a.rum, false); }
  async webSocketError(w) { await this.webSocketClose(w, 1000); }
}
