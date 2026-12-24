// ALLA siffror som styr tempot i Gobble Town. Ändra här och ingen annanstans, och mät om med balansagenten efteråt.
export const VARLDAR = ['marknad', 'kok', 'tradgard', 'hamn', 'leksak', 'vinter'];
export const PER_VARLD = 20, SISTA = VARLDAR.length * PER_VARLD;
// stjärnor som krävs för varje värld (kan alltid nås utan köp: 3 per bana)
export const VARLD_STJARNOR = [0, 30, 62, 96, 130, 165];

// ----- hålet i en runda -----
export const RADIE = [0, .55, .71, .92, 1.18, 1.52, 1.95, 2.5, 3.15];   // storlek 1–8
export const PLATS = [0, .5, .65, .85, 1.1, 1.42, 1.82, 2.34, 2.96];     // största föremål (radie) som ryms per storlek
export const XP = [0, 1, 3, 7, 15, 32, 64, 120, 220];                    // per föremålsklass
export const NIVA_XP = [0, 0, 10, 38, 100, 225, 470, 920, 1700];           // samlad xp för storlek s
export const FART = { bas: 3.9, perStorlek: .4 };
export const KLOCKA = 5, CHILI = 4, KRYMP = 5;                           // sekunder
export const HJALP = { magnet: { tid: 9, radie: 3.2 }, storre: { tid: 12, steg: 1 }, tid: { sek: 10 } };
export const STJARNGRANS = [.3, .13];                                   // andel tid kvar för 3 och 2 stjärnor
export const FORTSATT = { sek: 15, mynt: 150 };                          // en gång per bana

// tidsgränsen är banans provspelade tid gånger en faktor: snäll början, var femte bana svår
export function tidsfaktor(n) {
  if (n <= 3) return 2.6; if (n <= 8) return 2.1;
  const v = (n - 1) % PER_VARLD, djup = Math.min(1, n / SISTA);
  return (n % 5 === 0 ? 1.36 : 1.62 - .006 * v) - .1 * djup;
}

// ----- mynt -----
export const MYNT = { bana: (n) => 40 + 2 * Math.min(n, SISTA), stjarna: (n) => 8 + Math.round(Math.min(n, SISTA) * .3), igen: .5, dagens: 150, veckans: 120, guldfynd: 100 };
export const STARTMYNT = 0;

// ----- uppgraderingar (gäller inte dagens beställning) -----
export const UPPG = {
  fart:   { max: 15, pris: (i) => uppPris(i, 0), v: .018 },   // +1,8 % fart per nivå
  sug:    { max: 15, pris: (i) => uppPris(i, 1), v: .02 },    // drar till sig saker vid kanten
  tid:    { max: 15, pris: (i) => uppPris(i, 2), v: .6 },     // +0,6 s per nivå
  mynt:   { max: 15, pris: (i) => uppPris(i, 3), v: .03 },    // +3 % mynt per nivå
  grav:   { max: 15, pris: (i) => uppPris(i, 4), v: .12 },    // +12 % grävfart i grottan
};
function uppPris(i, k) { return avrunda((60 + k * 12) * (1 + i * .95 + i * i * .035)); }
const UPPLAGE = ['fart', 'mynt', 'tid', 'sug', 'grav'];
export const uppNar = (k, i) => (i === 0 ? 1 + UPPLAGE.indexOf(k) : Math.round(i * 7.6 + UPPLAGE.indexOf(k) * 1.5));   // antal klarade banor som krävs för nivå i + 1

// ----- Mumsas grotta: 6 rum med 8 delar, varje del byggs och putsas sedan till guld -----
export const DELAR = 8;
export const delPris = (rum, del, steg) => avrunda(steg ? 520 + del * 50 + rum * 240 : 60 + del * 10 + rum * (135 + del * 14));
export const GRAV = { timmar: 4, stora: 12, perTimme: (delar) => 12 + delar * 1.1 };   // mynt per timme medan man är borta
export function avrunda(x) { const s = x < 200 ? 5 : x < 1000 ? 10 : 50; return Math.round(x / s) * s; }

// ----- gåvor -----
export const GAVOR = [{ mynt: 80 }, { magnet: 1 }, { mynt: 140 }, { storre: 1 }, { tid: 2, magnet: 1 }, { mynt: 260 }, { mynt: 400, magnet: 1, storre: 1, tid: 1 }];
export const SVIT = { perDag: .1, max: 1 };          // varje speldag ger mer mynt i gåvan (högst dubbelt), en missad dag tar ingenting
export const START_HJALP = { magnet: 1, storre: 1, tid: 1 };
export const TRE_STJARNOR_HJALP = 6;                 // var sjätte ny trestjärnig bana ger ett hjälpmedel

// ----- när saker öppnas (antal klarade banor) -----
export const OPPNAR = { uppgradera: 1, magnet: 2, storre: 4, dagens: 5, tid: 6, garderob: 8, museum: 9, kompisar: 5, veckans: 24 };
// varje världs egna nyheter, vid bana 1, 5, 9, 13 och 17 i världen
export const NYHET_VID = [0, 4, 8, 12, 16];

// ----- hålkanter: gratis med stjärnor, eller i köpet Hålkanter -----
export const KANTER = [
  { id: 'jord', stj: 0 }, { id: 'kakel', stj: 20 }, { id: 'badring', stj: 50 }, { id: 'pizza', stj: 85 }, { id: 'kugge', stj: 125 }, { id: 'stjarn', stj: 170 }, { id: 'krona', stj: 230 },
  { id: 'blomster', kop: 'matsack' },
  ...['munk', 'brunn', 'sno', 'ros', 'lava', 'regnbage', 'kaka', 'mane'].map((id) => ({ id, kop: 'halkanter' })),
];

// ----- köpen -----
export const KOP = {
  matsack:   { usd: '$0.99', sek: 12, en: true, magnet: 3, storre: 3, tid: 3, kant: 'blomster', timmar: 72, pass: 3, bana: 10 },
  hjalplada: { usd: '$2.99', sek: 29, magnet: 10, storre: 10, tid: 10 },
  halkanter: { usd: '$3.99', sek: 39, en: true },
  ryggsack:  { usd: '$5.99', sek: 59, en: true },
  allt:      { usd: '$11.99', sek: 119, en: true, magnet: 25, storre: 25, tid: 25, pass: 5 },
};
