// Storstaden ritas ur ett frö: rutnät av gator och kvarter. Samma frö och stadsdel ger exakt samma stad på alla telefoner (bara heltalsslump, inga vinklar).
import { PRYLAR, bred } from './prylar.js';
import { STAD } from './balans.js';
import { slump } from './banor.js';
export const RUTA = 26, GATA = 6, HK = (RUTA - GATA) / 2;            // kvartersmått, gatans bredd och halva kvarteret
// kvarterens innehåll: stora saker (id, antal), mellanstora och smått som ligger i rader
const TYP = {
  torg: { mark: 'sten', stor: [['klocktorn', 1], ['stand', 2], ['standgron', 2]], mellan: ['vagn', 'bank', 'tunna', 'hobal', 'planta', 'skylt'], sma: ['apple', 'kal', 'brod', 'mjolk', 'lada', 'pall'] },
  by: { mark: 'gras', stor: [['hus', 3], ['stortrad', 1]], mellan: ['trad', 'hack', 'planta', 'bank', 'karra'], sma: ['apple', 'kal', 'tulpan', 'morot', 'brandpost'] },
  park: { mark: 'gras', stor: [['stortrad', 4], ['damm', 1]], mellan: ['trad', 'trad', 'hack', 'bank', 'planta', 'fagelbad'], sma: ['tulpan', 'morot', 'blabar', 'kal', 'boll'] },
  villor: { mark: 'gras', stor: [['radhus', 2], ['vaxthus', 1]], mellan: ['trad', 'hack', 'skottkarra', 'planta', 'pumpa'], sma: ['tulpan', 'morot', 'blabar', 'kanna', 'fagelholk'] },
  hamn: { mark: 'plank', stor: [['kran', 1], ['container', 3], ['fyr', 1]], mellan: ['truck', 'eka', 'kiosk', 'fat', 'lastpall', 'pollare'], sma: ['snacka', 'flaska', 'boj', 'fisk', 'pall'] },
  kaj: { mark: 'plank', stor: [['container', 3], ['segelbat', 2]], mellan: ['kiosk', 'eka', 'tina', 'fat', 'ankare', 'lastpall'], sma: ['snacka', 'boj', 'fisk', 'flaska', 'lada'] },
  kop: { mark: 'sten', stor: [['varuhus', 1], ['kafe', 1], ['glassbil', 1]], mellan: ['kiosk', 'planta', 'bank', 'brevlada', 'trad', 'busskur'], sma: ['kloss', 'kula', 'skrap', 'boll', 'mjolk'] },
  kafe: { mark: 'sten', stor: [['kafe', 2], ['radhus', 1]], mellan: ['planta', 'bank', 'trad', 'brevlada', 'hack'], sma: ['agg', 'mugg', 'socker', 'skrap', 'apple'] },
  hog: { mark: 'sten', stor: [['hyreshus', 2], ['stortrad', 1]], mellan: ['trad', 'hack', 'bank', 'planta', 'brevlada'], sma: ['kon', 'boll', 'skrap', 'brandpost', 'apple'] },
  skola: { mark: 'gras', stor: [['skola', 1], ['hyreshus', 1]], mellan: ['trad', 'gunga', 'bank', 'planta', 'busskur'], sma: ['kula', 'boll', 'kloss', 'apple', 'skrap'] },
  hotell: { mark: 'sten', stor: [['hotell', 1], ['kyrka', 1]], mellan: ['trad', 'hack', 'planta', 'planta', 'bank'], sma: ['tulpan', 'kon', 'skrap', 'brandpost', 'kula'] },
  city: { mark: 'sten', stor: [['skyskrapa', 1], ['glassbil', 1]], mellan: ['trad', 'planta', 'busskur', 'bank', 'kiosk'], sma: ['kon', 'skrap', 'brandpost', 'mjolk', 'agg'] },
  kontor: { mark: 'sten', stor: [['kontor', 1], ['kafe', 1]], mellan: ['planta', 'trad', 'bank', 'brevlada', 'hack'], sma: ['kon', 'mugg', 'skrap', 'brandpost', 'agg'] },
  hjul: { mark: 'gras', stor: [['pariserhjul', 1], ['stand', 2]], mellan: ['trad', 'kiosk', 'bank', 'planta', 'gunga'], sma: ['boll', 'kula', 'kloss', 'snoboll', 'apple'] },
  stadion: { mark: 'sten', stor: [['stadion', 1]], mellan: ['planta', 'trad', 'brevlada'], sma: ['boll', 'kon', 'skrap', 'mjolk', 'brod'] },
  radhuset: { mark: 'sten', stor: [['stadshus', 1]], mellan: ['trad', 'hack', 'planta', 'bank'], sma: ['tulpan', 'kon', 'kula', 'brandpost', 'boll'] },
  flyg: { mark: 'asfalt', stor: [['flygplan', 1]], mellan: ['vindstrut', 'planta', 'vagnvaska', 'brevlada'], sma: ['vaska', 'kon', 'apple', 'skrap', 'vaska'] },
  hangar: { mark: 'asfalt', stor: [['hangar', 1], ['helikopter', 2]], mellan: ['vagnvaska', 'fat', 'vindstrut', 'tina', 'lastpall'], sma: ['kon', 'vaska', 'lada', 'pall', 'skrap'] },
  smaflyg: { mark: 'gras', stor: [['smaplan', 3]], mellan: ['vindstrut', 'vagnvaska', 'trad', 'bank', 'hack'], sma: ['vaska', 'boll', 'kon', 'apple', 'brandpost'] },
  terminal: { mark: 'sten', stor: [['flygtorn', 1], ['kafe', 1], ['helikopter', 1]], mellan: ['vagnvaska', 'busskur', 'planta', 'bank', 'vagnvaska'], sma: ['vaska', 'mugg', 'vaska', 'skrap', 'mjolk'] },
  bergbana: { mark: 'tivoli', stor: [['bergbana', 1]], mellan: ['planta', 'brevlada', 'hack'], sma: ['ballong', 'popcorn', 'kula', 'boll', 'apple'] },
  tivoli: { mark: 'tivoli', stor: [['kopparna', 1], ['karusell', 1], ['stand', 1]], mellan: ['radiobil', 'radiobil', 'kiosk', 'planta', 'radiobil', 'bank'], sma: ['ballong', 'popcorn', 'ballong', 'boll', 'kloss'] },
  cirkus: { mark: 'tivoli', stor: [['cirkustalt', 1], ['stand', 2]], mellan: ['vagn', 'planta', 'bank', 'kiosk', 'trad'], sma: ['popcorn', 'boll', 'ballong', 'kula', 'apple'] },
  falltorn: { mark: 'gras', stor: [['falltorn', 1], ['kopparna', 1], ['glassbil', 1]], mellan: ['trad', 'radiobil', 'bank', 'planta', 'hack'], sma: ['ballong', 'kula', 'popcorn', 'skrap', 'boll'] },
};
// vilka kvarter som finns i varje stadsdel; det nya kommer först och får flest rutor. mitt = kvarteret i mitten
const DEL = [
  { mitt: 'torg', nytt: ['by', 'park'], gamla: ['torg'] },
  { mitt: 'park', nytt: ['villor', 'villor', 'park'], gamla: ['by', 'torg'] },
  { mitt: 'hamn', nytt: ['hamn', 'kaj', 'kaj'], gamla: ['by', 'park', 'villor', 'torg'] },
  { mitt: 'kop', nytt: ['kop', 'kafe', 'kafe'], gamla: ['villor', 'park', 'kaj', 'by', 'torg'] },
  { mitt: 'hotell', nytt: ['hog', 'hog', 'skola', 'hotell'], gamla: ['kop', 'kafe', 'park', 'villor', 'kaj'] },
  { mitt: 'radhuset', nytt: ['city', 'kontor', 'city', 'hjul', 'stadion'], gamla: ['hog', 'hotell', 'kop', 'kafe', 'park', 'hamn', 'skola'] },
  { mitt: 'flyg', nytt: ['flyg', 'hangar', 'smaflyg', 'terminal', 'hangar'], gamla: ['hog', 'hotell', 'kop', 'kontor', 'city', 'park', 'kafe'] },
  { mitt: 'bergbana', nytt: ['bergbana', 'tivoli', 'cirkus', 'falltorn', 'tivoli', 'hjul'], gamla: ['city', 'hotell', 'kop', 'kafe', 'hog', 'park', 'hamn'] },
];
// vinterstaden: samma stad, men en del saker byts mot vintersaker i samma storlek
const VINTER = { stortrad: 'julgran', trad: 'liten', hus: 'stuga', radhus: 'pepparhus', tulpan: 'polkagris', kal: 'pepparkaka', blabar: 'snoboll', boll: 'klapp', planta: 'snogubbe', hobal: 'storklapp', standgron: 'glogg', kanna: 'lykta' };
export function ritaStad(del, fro, vinter = 0) {
  const r = slump(fro * 7919 + del * 101 + 13), D = DEL[del], N = STAD.delar[del].rutor, B = N * RUTA / 2 + GATA / 2, saker = [], kvarter = [], mitt = N >> 1, ta = (l) => l[Math.floor(r() * l.length)];
  const lagg = (id, x, z, sida = 0, rad = bred(PRYLAR[id])) => { const s = { id, x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100, vr: [0, Math.PI / 2, Math.PI, -Math.PI / 2][sida], rad }; saker.push(s); return s; };
  // varje nytt kvarter kommer med minst en gång, resten lottas: 55 % nytt
  const plan = []; for (let i = 0; i < N * N; i++) plan.push(r() < .55 ? ta(D.nytt) : ta(D.gamla)); const lediga = plan.map((_, i) => i).filter((i) => i !== mitt * N + mitt); for (const t of new Set([...D.nytt, ...D.gamla])) if (lediga.length) plan[lediga.splice(Math.floor(r() * lediga.length), 1)[0]] = t; plan[mitt * N + mitt] = D.mitt;
  if (del === 5) for (let i = 0; i < plan.length; i++) if (plan[i] === 'stadion' && i !== plan.indexOf('stadion')) plan[i] = 'city';
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const cx = -B + GATA + HK + i * RUTA, cz = -B + GATA + HK + j * RUTA, typ = plan[j * N + i], T = TYP[typ], egna = []; kvarter.push({ x: cx, z: cz, typ, mark: T.mark });
    const fri = (x, z, rad, marg) => Math.abs(x) <= HK - rad * .74 && Math.abs(z) <= HK - rad * .74 && egna.every((s) => { const dx = s.x - x, dz = s.z - z, q = s.rad + rad + marg; return dx * dx + dz * dz > q * q; });
    const satt = (id, x, z, sida) => { const s = lagg(id, cx + x, cz + z, sida); egna.push({ x, z, rad: s.rad }); return s; };
    // de stora husen: dörren mot närmaste gata, tätt intill trottoaren
    for (const [id, n] of T.stor) for (let k = 0; k < n; k++) { const rad = bred(PRYLAR[id]), dj = PRYLAR[id].m[2] ?? rad; for (let f = 0; f < 60; f++) { const sida = f < 40 ? (r() < .6 ? 0 : 1 + Math.floor(r() * 3)) : 0, ut = Math.max(0, HK - dj - .9 - (f > 20 ? r() * 3 : 0)), u = (r() * 2 - 1) * (HK - (PRYLAR[id].m[0] || rad) - .6), [x, z] = rad > 7 ? [0, 0] : [[u, ut], [ut, u], [u, -ut], [-ut, u]][sida]; if (fri(x, z, rad * .88, .15) || rad > 7) { satt(id, x, z, rad > 7 ? 0 : sida); break; } } }
    const mn = 7 + Math.floor(r() * 4); for (let k = 0; k < mn; k++) { const id = T.mellan[k % T.mellan.length], rad = bred(PRYLAR[id]); for (let f = 0; f < 26; f++) { const x = (r() * 2 - 1) * (HK - rad), z = (r() * 2 - 1) * (HK - rad); if (fri(x, z, rad, .2)) { satt(id, x, z, Math.floor(r() * 4)); break; } } }
    // smått i rader och rutor
    for (let v = 0, kvar = 22 + Math.floor(r() * 7); kvar > 0 && v < 44; v++) { const id = T.sma[v % T.sma.length], rad = bred(PRYLAR[id]), st = rad * 2 + .3, n = Math.min(kvar, 3 + Math.floor(r() * 4)), x0 = (r() * 2 - 1) * (HK - 1), z0 = (r() * 2 - 1) * (HK - 1), m = Math.floor(r() * 3); for (let q = 0; q < n; q++) { const [px, pz] = m === 0 ? [q * st, 0] : m === 1 ? [0, q * st] : [(q % 2) * st, (q >> 1) * st]; if (fri(x0 + px, z0 + pz, rad, .1)) { satt(id, x0 + px, z0 + pz, Math.floor(r() * 4)); kvar--; } } }
  }
  // gatorna: bilar i körfälten, lyktor i hörnen och koner och brandposter längs trottoaren
  for (let g = 0; g <= N; g++) for (let i = 0; i < N; i++) for (const led of [0, 1]) {
    const t = -B + GATA / 2 + g * RUTA, mitten = -B + GATA + HK + i * RUTA, P = (u, v) => (led ? [t + v, mitten + u] : [mitten + u, t + v]), bil = (id, u, fil) => { const [x, z] = P(u, fil * 1.45); lagg(id, x, z, led ? (fil > 0 ? 1 : 3) : (fil > 0 ? 0 : 2)); };
    if (r() < .72) bil(del > 1 && r() < .22 ? 'buss' : ta(['taxi', 'stadsbil']), -5 + r() * 3, 1); if (r() < .6) bil(ta(['stadsbil', 'taxi']), 2.4 + r() * 3, -1);
    if (r() < .5) for (let k = 0, n = 3 + Math.floor(r() * 3); k < n; k++) { const [x, z] = P(-1.4 + k * .75, r() < .5 ? .1 : -.1); lagg('kon', x, z); }
  }
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = -B + GATA / 2 + i * RUTA, z = -B + GATA / 2 + j * RUTA; if (i < N && j < N) lagg('lyktstolpe', x + 2.55, z + 2.55, 1); if (i && j) lagg(r() < .5 ? 'brandpost' : 'skrap', x - 2.6, z - 2.6); const sm = ta(['kon', 'boll', 'apple', 'skrap']), a = r() < .5; for (const [u, v] of [[1.5, 1.5], [-1.5, 1.5], [1.5, -1.5], [-1.5, -1.5]]) lagg('kon', x + u, z + v); for (const u of [-4.6, -3.9, -3.2, 3.2, 3.9, 4.6]) if (Math.max(Math.abs(a ? x + u : x), Math.abs(a ? z : z + u)) < B - 1) lagg(PRYLAR[sm].k > 1 ? 'apple' : sm, a ? x + u : x, a ? z : z + u); }   // mat vid varje startplats
  // startplatser: korsningarna, de i mitten först borta från varandra
  const starter = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) starter.push([-B + GATA / 2 + i * RUTA, -B + GATA / 2 + j * RUTA]);
  if (vinter) for (const s of saker) s.id = VINTER[s.id] || s.id;
  return { varld: 'stad', del, fro, vinter, w: 0, B, N, saker, kvarter, starter, sten: [], vand: new Set(), x: 0, z: 0, mal: [], start: 1, mitt: { ...(({ x, z }) => ({ x, z }))(kvarter[mitt * N + mitt]), h: HK } };
}
