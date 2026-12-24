// Broar till telefonen: Capacitor-tillägg och statistiken. På webben finns inga tillägg och allt nedan blir tomt.
export const FRAGA = new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
export const iApp = () => !!window.Capacitor?.isNativePlatform?.();
export const tillagg = (namn) => (iApp() && window.Capacitor.Plugins?.[namn]) || null;
export const stat = (namn, falt) => { try { window.stats8?.h(namn, falt); } catch { /* mätningen får aldrig störa */ } };
export const stat8 = (metod, ...a) => { try { const s = window.stats8; if (typeof s?.[metod] === 'function') s[metod](...a); } catch { /* som ovan */ } };
export const minne = { las(k, f = null) { try { return JSON.parse(localStorage.getItem('gobble.' + k)) ?? f; } catch { return f; } }, spara(k, v) { try { localStorage.setItem('gobble.' + k, JSON.stringify(v)); return true; } catch { return false; } } };
export const oppna = (url) => { try { window.open(url, '_blank'); } catch { /* spärrat */ } };
export function skaka(styrka = 8) { const h = tillagg('Haptics'); try { if (h) h.impact({ style: styrka > 20 ? 'HEAVY' : styrka > 12 ? 'MEDIUM' : 'LIGHT' }); else navigator.vibrate?.(styrka); } catch { /* finns inte */ } }
export async function delaLank(title, text, url) { const S = tillagg('Share'); try { if (S) { await S.share({ title, text, url, dialogTitle: title }); return 'delad'; } if (navigator.share) { await navigator.share({ title, text, url }); return 'delad'; } } catch (e) { if (/cancel|abort/i.test(String(e?.message || e?.name))) return 'avbruten'; } try { await navigator.clipboard.writeText(`${text} ${url}`); return 'kopierad'; } catch { return 'avbruten'; } }
