// Texterna: varje språk är en fil i i18n/ med nyckel → text. Böjningar skrivs «{0} gäst|{0} gäster»; polskan har tre former.
export const SPRAK = { en: 'English', sv: 'Svenska', de: 'Deutsch', fr: 'Français', es: 'Español', it: 'Italiano', pt: 'Português', nl: 'Nederlands', da: 'Dansk', nb: 'Norsk', fi: 'Suomi', pl: 'Polski', tr: 'Türkçe', id: 'Indonesia', ms: 'Melayu' };
function valj() {
  let v = null; try { v = new URLSearchParams(location.search).get('lang') || JSON.parse(localStorage.getItem('gobble.sprak') || 'null'); } catch { /* inget sparat */ }
  if (SPRAK[v]) return v;
  for (const l of navigator.languages || [navigator.language || 'en']) { let k = l.toLowerCase().split(/[-_]/)[0]; k = { no: 'nb', nn: 'nb', in: 'id' }[k] || k; if (SPRAK[k]) return k; }
  return 'en';
}
export const LANG = valj();
const bas = (await import('./i18n/en.js')).default, egna = LANG === 'en' ? bas : (await import(`./i18n/${LANG}.js`).catch(() => ({ default: {} }))).default;
const BOJ = new Intl.PluralRules(LANG), DEC = (1.5).toLocaleString(LANG).charAt(1) || '.', MELLAN = (12345).toLocaleString(LANG).replace(/\d/g, '') || ' ';
export function tal(n) {
  n = Math.floor(n); const a = Math.abs(n); if (a < 1e5) return String(n).replace(/\B(?=(\d{3})+$)/g, MELLAN.trim() || '\u00a0');
  const [d, s] = a < 1e6 ? [1e3, 'K'] : a < 1e9 ? [1e6, 'M'] : a < 1e12 ? [1e9, 'B'] : [1e12, 'T'], v = n / d;
  return (v < 100 && d > 1e3 ? (Math.floor(v * 10) / 10).toString().replace('.', DEC) : String(Math.floor(v))) + s;
}
export const dec = (v) => (Math.round(v * 10) / 10).toFixed(1).replace('.', DEC);
export function t(k, ...a) {
  let s = egna[k] ?? bas[k]; if (s === undefined) { console.warn('text saknas', k); return k; }
  if (s.includes('|')) { const f = s.split('|'), r = BOJ.select(Math.abs(+a[0] || 0)); s = f.length > 2 ? f[{ one: 0, few: 1 }[r] ?? 2] : f[r === 'one' ? 0 : 1]; }
  return a.length ? s.replace(/\{(\d)\}/g, (_, i) => (typeof a[i] === 'number' ? tal(a[i]) : a[i] ?? '')) : s;
}
export function bytSprak(l) { if (!SPRAK[l]) return; localStorage.setItem('gobble.sprak', JSON.stringify(l)); const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u); }
document.documentElement.lang = LANG;
