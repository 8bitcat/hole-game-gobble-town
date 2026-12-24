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
export const MYNT = { bana: (n) => Math.round(50 + 1.9 * Math.min(n, SISTA)), stjarna: (n) => 8 + Math.round(Math.min(n, SISTA) * .3), igen: .5, dagens: 150, veckans: 120, guldfynd: 100 };
export const STARTMYNT = 0;

// ----- uppgraderingar (gäller inte dagens beställning) -----
export const UPPG = {
  fart:   { max: 15, pris: (i) => uppPris(i, 0), v: .018 },   // +1,8 % fart per nivå
  sug:    { max: 15, pris: (i) => uppPris(i, 1), v: .02 },    // drar till sig saker vid kanten
  tid:    { max: 15, pris: (i) => uppPris(i, 2), v: .6 },     // +0,6 s per nivå
  mynt:   { max: 15, pris: (i) => uppPris(i, 3), v: .03 },    // +3 % mynt per nivå
  grav:   { max: 15, pris: (i) => uppPris(i, 4), v: .12 },    // +12 % grävfart i grottan
};
function uppPris(i, k) { return avrunda((60 + k * 12) * (1 + i * .8 + i * i * .032)); }
const UPPLAGE = ['fart', 'mynt', 'tid', 'sug', 'grav'];
export const uppNar = (k, i) => (i === 0 ? 1 + UPPLAGE.indexOf(k) : Math.round(i * 5 + UPPLAGE.indexOf(k) * 1.5));   // antal klarade banor som krävs för nivå i + 1

// ----- Mumsas grotta: 6 rum med 8 delar, varje del byggs och putsas sedan till guld -----
export const DELAR = 8;
export const delPris = (rum, del, steg) => avrunda(steg ? 340 + del * 35 + rum * 200 : 60 + del * 10 + rum * (135 + del * 14));
export const GRAV = { timmar: 4, stora: 12, perTimme: (delar) => 12 + delar * 1.1 };   // mynt per timme medan man är borta
export function avrunda(x) { const s = x < 200 ? 5 : x < 1000 ? 10 : 50; return Math.round(x / s) * s; }

// ----- gåvor -----
export const GAVOR = [{ mynt: 80 }, { magnet: 1 }, { mynt: 140 }, { storre: 1 }, { tid: 2, magnet: 1 }, { mynt: 260 }, { mynt: 400, magnet: 1, storre: 1, tid: 1 }];
export const SVIT = { perDag: .1, max: 1 };          // varje speldag ger mer mynt i gåvan (högst dubbelt), en missad dag tar ingenting
export const START_HJALP = { magnet: 1, storre: 1, tid: 1 };
export const TRE_STJARNOR_HJALP = 6;                 // var sjätte ny trestjärnig bana ger ett hjälpmedel

// ----- när saker öppnas (antal klarade banor) -----
export const OPPNAR = { uppgradera: 1, magnet: 2, storre: 4, dagens: 5, stad: 3, tid: 6, garderob: 8, museum: 9, kompisar: 5, veckans: 24 };
// varje världs egna nyheter, vid bana 1, 5, 9, 13 och 17 i världen
export const NYHET_VID = [0, 4, 8, 12, 16];

// ----- hålkanter: gratis med stjärnor, eller i köpet Hålkanter -----
export const KANTER = [
  { id: 'jord', stj: 0 }, { id: 'kakel', stj: 20 }, { id: 'badring', stj: 50 }, { id: 'pizza', stj: 85 }, { id: 'kugge', stj: 125 }, { id: 'stjarn', stj: 170 }, { id: 'krona', stj: 230 },
  { id: 'komet', reb: 1 }, { id: 'kristall', reb: 3 }, { id: 'stadsljus', reb: 5 },
  { id: 'lager', liga: 1 }, { id: 'istapp', vinter: 3 },
  { id: 'blomster', kop: 'matsack' },
  ...['neon', 'guldstad', 'stjarnfall'].map((id) => ({ id, kop: 'storstad' })),
  ...['munk', 'brunn', 'sno', 'ros', 'lava', 'regnbage', 'kaka', 'mane'].map((id) => ({ id, kop: 'halkanter' })),
];

// ----- köpen -----
export const PROVKANTER = ['regnbage', 'munk', 'lava', 'ros', 'mane', 'sno', 'kaka', 'brunn'];   // en köpkant om dagen är gratis i en match
export const KOP = {
  matsack:   { usd: '$0.99', sek: 12, en: true, magnet: 3, storre: 3, tid: 3, kant: 'blomster', timmar: 72, pass: 3, bana: 10 },
  hjalplada: { usd: '$2.99', sek: 29, magnet: 10, storre: 10, tid: 10 },
  halkanter: { usd: '$3.99', sek: 39, en: true },
  storstad:  { usd: '$2.99', sek: 39, en: true, kant: 'neon' },            // bara utseende: tre lysande kanter med spår och guldskylt
  ryggsack:  { usd: '$5.99', sek: 59, en: true },
  allt:      { usd: '$11.99', sek: 119, en: true, magnet: 25, storre: 25, tid: 25, pass: 5 },
};

// ----- Storstaden: match mot andra hål -----
export const STAD = {
  start: [[0, 0], [-4.4, -7.5], [4.4, 7.5], [4.4, -7.5], [-4.4, 7.5], [0, -14], [0, 14], [9.5, 0]],   // platserna runt mittkorsningen
  tid: 150, oppnar: 3,                                                  // sekunder per match, öppnas efter bana 3
  radie: [...RADIE, 3.95, 4.9, 6.1, 7.6, 9.4, 11.6], plats: [...PLATS, 3.7, 4.6, 5.75, 7.15, 8.8, 10.9], max: 14,
  xp: [...XP, 380, 640, 1050, 1700, 2700, 4300],
  niva: [0, 0, 9, 32, 85, 190, 400, 800, 1500, 2700, 4600, 7600, 12200, 19000, 29000],
  fart: (s) => 4.6 + .46 * Math.min(s, 8) + .62 * Math.max(0, s - 8),
  rus: { k: 1.65, tid: 1.4, vila: 7 },                                  // rusning: fart gånger k i tid sekunder, sedan vila
  atMarg: 1.12, atNara: .8, vinst: .35, minst: 14, tapp: .4, bort: 3, skydd: 3.5,   // äta ett annat hål: så mycket större, så nära; vinsten är en del av den andras poäng
  bott: (s) => .55 + .5 * s, tugg: (s) => .28 - .2 * s,                 // bottarnas tillväxt och hur länge de tuggar efter skicklighet
  rush: { tid: 30, ggr: 2 },                                            // guldrush: de sista sekunderna ger kvarteret i mitten dubbelt
  lag: { vinst: 2, forlust: 4 },                                        // lag två mot två: belönas som den här placeringen
  // jättehålet, en gång om dagen: gruppen växer tills jätten krymper, sedan gäller det att äta den. mal = gruppens samlade poäng, kronor = bonus till alla
  jatte: { niva: 9, liten: 2, fart: .85, mal: [800, 2000, 3000, 5500, 6500, 7500, 7500, 7500], kronor: 5 },
  spoke: .4,                                                            // så ofta hålet spelas in till en utmaning, i sekunder
  igen: { klass: 5, tid: 24, nara: 7 },                                 // små saker kommer tillbaka när inget hål är nära
  // stadsdelarna: kronor som krävs, kvarter per sida, antal hål och hur duktiga bottarna är
  delar: [
    { id: 'marknad', kronor: 0, rutor: 3, halar: 5, botar: [.2, .5] },
    { id: 'tradgard', kronor: 12, rutor: 4, halar: 6, botar: [.3, .65] },
    { id: 'hamn', kronor: 35, rutor: 5, halar: 6, botar: [.4, .75] },
    { id: 'kop', kronor: 70, rutor: 6, halar: 7, botar: [.45, .85] },
    { id: 'hog', kronor: 120, rutor: 7, halar: 8, botar: [.5, .92] },
    { id: 'centrum', kronor: 185, rutor: 8, halar: 8, botar: [.55, 1] },
    { id: 'flyg', kronor: 245, rutor: 8, halar: 8, botar: [.6, 1] },
    { id: 'noje', kronor: 310, rutor: 8, halar: 8, botar: [.65, 1] },
  ],
  kronor: [10, 7, 5, 3, 2, 1, 1, 1], krHal: 1, krHalMax: 3, krGammal: .5,            // kronor per plats och per uppätet hål; äldre stadsdelar ger hälften
  mynt: [2.2, 1.87, 1.6, 1.38, 1.21, 1.1, 1.1, 1.1],                           // gånger en vanlig banas mynt: en match tar dubbelt så lång tid
  varre: .03,                                                           // så mycket skickligare blir bottarna per pånyttfödelse
};
// ----- tre stadsuppdrag om dagen: ett ur varje grupp -----
export const SUPP = { mynt: 60, kronor: 2, grupper: [[['bil', 5], ['trad', 8], ['hus', 3], ['sak', 120]], [['hal', 2], ['topp', 1], ['guld', 10]], [['matcher', 2], ['niva', 7], ['rusa', 6]]] };
export const LIGA = { mynt: [300, 200, 120] };                              // topp tre i veckans liga, plus kanten Lager första gången
// ----- pånyttfödelsen: börja om i staden med en bonus som aldrig försvinner -----
export const REB = {
  krav: (n) => 240 + 60 * Math.min(n, 10), max: 99,
  start: (n) => (n >= 7 ? 4 : n >= 3 ? 3 : n >= 1 ? 2 : 1),             // storlek i början av matchen mot bottar
  vaxt: (n) => .05 * Math.min(n, 10),                                   // +5 % tillväxt i staden per gång
  mynt: (n) => .1 * Math.min(n, 10),                                    // +10 % mynt i staden per gång
};
// ----- rivalerna på de vanliga banorna -----
// var fjärde bana från bana 7; uppäten = −4 s, äta = +5 s; lugn = fred i början; andel = så stor del av sakerna får rivalerna ta; fart = jämfört med ett hål utan uppgraderingar
export const RIVAL = { fran: 7, var: 4, tva: 43, tapp: 4, vinst: 5, bort: 6, lugn: 8, andel: .14, skicklig: [.3, .65], fart: .72, vaxt: 2.2, tugg: .5 };
export const rivaler = (n) => (n >= RIVAL.fran && n % RIVAL.var === 3 ? (n >= RIVAL.tva && n % 8 === 3 ? 2 : 1) : 0);
