// Köpen i App Store (StoreKit 2 genom @capgo/native-purchases). ?testkop=1 låtsas köpa i proven.
import { BUNDLE } from './config.js';
import { KOP } from './balans.js';
import { FRAGA, tillagg, stat, stat8 } from './telefon.js';
export const VAROR = KOP;   // sku → pris och innehåll står i balans.js. usd visas bara på webben, i appen står «…» tills App Store har svarat.
const PRE = BUNDLE + '.', pris = {}, np = () => tillagg('NativePurchases'), prov = FRAGA.has('testkop');
let K = { ge() {}, har: () => false, bokford() {}, ager: () => false }, igang = false;
export const koppla = (o) => { K = { ...K, ...o }; };
export const prisFor = (k) => pris[k] || (np() ? '…' : VAROR[k].usd);
// en ny vara visas först när App Store känner till den (den kan ligga i granskning medan spelet redan har den)
export const saljs = (k) => !np() || !!pris[k];
export const kopFinns = () => !!np() || prov;
function ta(tx) {
  const id = String(tx?.productIdentifier || ''), k = id.startsWith(PRE) ? id.slice(PRE.length) : '', nr = String(tx?.transactionId || tx?.id || '');
  if (!VAROR[k] || tx.revocationDate || (nr && K.har(nr))) return null;
  if (nr) K.bokford(nr);
  K.ge(k); return k;
}
// → ok | avbrutet | vantar | fel | webb | agt
export async function kop(k, plats) {
  const v = VAROR[k]; if (!v) return 'fel'; if (v.en && K.ager(k)) return 'agt';
  stat8('kopStart', k, plats);
  if (!np()) { if (!prov) return 'webb'; K.ge(k); stat8('kop', k, v.sek, 'SEK', plats); return 'ok'; }
  igang = true;
  try {
    const tx = await np().purchaseProduct({ productIdentifier: PRE + k, productType: 'inapp', quantity: 1, isConsumable: !v.en });
    if (!ta(tx) && !tx?.transactionId) K.ge(k);
    const p = pris[k] || ''; stat8('kop', k, parseFloat(p.replace(/[^\d.,]/g, '').replace(',', '.')) || v.sek, p.replace(/[\d.,\s]/g, '').slice(0, 3) || 'SEK', plats);
    return 'ok';
  } catch (e) {
    const m = String(e?.message || e || '');
    if (/pending|deferred/i.test(m)) { stat8('kopVantar', k, plats); return 'vantar'; }
    if (/cancel/i.test(m)) { stat8('kopAvbrutet', k, plats, 'avbrot'); return 'avbrutet'; }
    stat8('kopFel', k, plats, m.slice(0, 80)); return 'fel';
  } finally { igang = false; }
}
// → antalet köp som kom tillbaka, eller 'webb' / 'fel'
export async function aterstall(tyst) {
  if (!np()) return prov ? 0 : 'webb';
  try {
    if (!tyst) { await np().restorePurchases(); stat8('aterstall'); }
    const svar = await np().getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
    return (svar?.purchases || []).map(ta).filter(Boolean).length;
  } catch { return 'fel'; }
}
export function oppnaButiken(andrat) {
  const n = np(); if (!n) return;
  n.addListener?.('transactionUpdated', (tx) => { const k = ta(tx); if (k) { if (!igang) stat('kop'); andrat(k); } });
  n.getProducts({ productIdentifiers: Object.keys(VAROR).map((k) => PRE + k), productType: 'inapp', vantaTills: true }).then((r) => {
    for (const p of r?.products || []) { const k = String(p.identifier || p.productIdentifier || '').slice(PRE.length); if (VAROR[k] && p.priceString) pris[k] = String(p.priceString).replace(/[\u00a0\u202f\u2009]/g, ' '); }
    andrat(null);
  }).catch(() => {});
  setTimeout(() => aterstall(true).then((n2) => { if (n2 > 0) andrat(null); }), 3000);
}
