// ALLA siffror som styr tempot i Gobble Town. Ändra här och ingen annanstans, och mät om med balansagenten efteråt.
export const VARLDAR = ['marknad', 'kok', 'tradgard', 'hamn', 'leksak', 'vinter'];
export const PER_VARLD = 20, SISTA = VARLDAR.length * PER_VARLD;
// stjärnor som krävs för varje värld (kan alltid nås utan köp: 3 per bana)
export const VARLD_STJARNOR = [0, 34, 70, 108, 148, 190];

// ----- hålet i en runda -----
export const RADIE = [0, .55, .71, .92, 1.18, 1.52, 1.95, 2.5, 3.15];   // storlek 1–8
export const PLATS = [0, .5, .65, .85, 1.1, 1.42, 1.82, 2.34, 2.96];     // största föremål (radie) som ryms per storlek
export const XP = [0, 1, 3, 7, 15, 32, 64, 120, 220];                    // per föremålsklass
export const NIVA_XP = [0, 0, 9, 32, 85, 190, 400, 800, 1500];           // samlad xp för storlek s
export const FART = { bas: 4.3, perStorlek: .42 };
export const KLOCKA = 5, CHILI = 4, KRYMP = 5;                           // sekunder
export const HJALP = { magnet: { tid: 9, radie: 3.2 }, storre: { tid: 12, steg: 1 }, tid: { sek: 10 } };
export const STJARNGRANS = [.34, .16];                                   // andel tid kvar för 3 och 2 stjärnor
export const FORTSATT = { sek: 15, mynt: 150 };                          // en gång per bana

// tidsgränsen är banans provspelade tid gånger en faktor: snäll början, var femte bana svår
export function tidsfaktor(n) {
  if (n <= 3) return 2.6; if (n <= 8) return 2.1;
  const v = (n - 1) % PER_VARLD, djup = Math.min(1, n / SISTA);
  return (n % 5 === 0 ? 1.42 : 1.75 - .006 * v) - .1 * djup;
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
function uppPris(i, k) { return avrunda((60 + k * 14) * (1 + i * .62 + i * i * .035)); }
export const uppTak = (bana) => Math.min(15, 1 + Math.floor(bana / 7));   // så många nivåer är öppna efter bana n

// ----- Mumsas grotta: 6 rum med 8 delar, varje del byggs och putsas sedan till guld -----
export const DELAR = 8;
export const delPris = (rum, del, steg) => avrunda((steg ? 1.45 : 1) * (70 + del * 9 + rum * (128 + del * 9)));
export const GRAV = { timmar: 4, stora: 12, perTimme: (delar) => 14 + delar * 2.2 };   // mynt per timme medan man är borta
export function avrunda(x) { const s = x < 200 ? 5 : x < 1000 ? 10 : 50; return Math.round(x / s) * s; }

// ----- gåvor -----
export const GAVOR = [{ mynt: 80 }, { magnet: 1 }, { mynt: 140 }, { storre: 1 }, { tid: 2, magnet: 1 }, { mynt: 260 }, { mynt: 400, magnet: 1, storre: 1, tid: 1 }];
export const SVIT = { perDag: .1, max: 1 };          // dagar i rad ger upp till dubbla mynt i gåvan, en missad dag tar inget annat
export const START_HJALP = { magnet: 1, storre: 1, tid: 1 };
export const TRE_STJARNOR_HJALP = 6;                 // var sjätte ny trestjärnig bana ger ett hjälpmedel

// ----- när saker öppnas (antal klarade banor) -----
export const OPPNAR = { uppgradera: 1, magnet: 2, storre: 4, dagens: 5, tid: 6, garderob: 8, museum: 9, kompisar: 5, veckans: 24 };
// varje världs egna nyheter, vid bana 1, 5, 9, 13 och 17 i världen
export const NYHET_VID = [0, 4, 8, 12, 16];

// ----- hålkanter: gratis med stjärnor, eller i köpet Hålkanter -----
export const KANTER = [
  { id: 'jord', stj: 0 }, { id: 'kakel', stj: 20 }, { id: 'badring', stj: 55 }, { id: 'pizza', stj: 95 }, { id: 'kugge', stj: 140 }, { id: 'stjarn', stj: 200 }, { id: 'krona', stj: 290 },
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
