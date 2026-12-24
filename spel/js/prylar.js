// Föremålens mått och vikt. Ren data, så att simuleringen går utan skärm; hur de ser ut står i modell.js.
// form: s = klot [r], c = cylinder [r, höjd], b = låda [halv bredd, höjd, halv djup]. k = klass 1–8 (vilken hålstorlek som krävs); staden har klass 1–14.
const P = {}, lagg = (varld, rader) => { for (const [id, k, form, ...m] of rader) P[id] = { id, varld, k, form, m }; };
lagg('marknad', [
  ['apple', 1, 's', .22], ['kal', 1, 's', .3], ['brod', 1, 'b', .34, .26, .17], ['mjolk', 1, 'c', .15, .52],
  ['lada', 2, 'b', .38, .62, .38], ['korg', 2, 'c', .42, .46], ['pall', 2, 'c', .33, .6],
  ['tunna', 3, 'c', .46, 1.15], ['sack', 3, 'c', .44, .9], ['skylt', 3, 'b', .5, 1.5, .2],
  ['bank', 4, 'b', .98, .8, .34], ['hobal', 4, 'c', .62, .95], ['vagn', 5, 'b', 1.12, 1.25, .66], ['karra', 5, 'b', 1.0, 1.1, .6],
  ['stand', 6, 'b', 1.42, 2.3, .88], ['standgron', 6, 'b', 1.42, 2.3, .88], ['ek', 7, 'c', 1.15, 3.7], ['hus', 8, 'b', 1.95, 3.8, 1.75], ['klocktorn', 8, 'b', 1.35, 6.2, 1.35]]);
lagg('kok', [
  ['jordgubbe', 1, 's', .24], ['agg', 1, 's', .23], ['kaka', 1, 'c', .3, .13], ['socker', 1, 'b', .22, .4, .22],
  ['mugg', 2, 'c', .34, .6], ['muffin', 2, 'c', .38, .68], ['ost', 2, 'b', .44, .5, .34],
  ['syltburk', 3, 'c', .46, 1.0], ['paket', 3, 'b', .44, 1.4, .3], ['kvarn', 3, 'c', .34, 1.5],
  ['tekanna', 4, 'c', .72, 1.0], ['stekpanna', 4, 'b', .98, .4, .6], ['brodrost', 5, 'b', 1.02, 1.15, .6], ['tarta', 5, 'c', 1.05, 1.35],
  ['gryta', 6, 'c', 1.4, 1.6], ['mixer', 6, 'c', 1.0, 2.7], ['diskho', 7, 'b', 1.9, 1.7, 1.0], ['kyl', 8, 'b', 1.45, 4.5, 1.25], ['spis', 8, 'b', 1.8, 3.0, 1.45]]);
lagg('tradgard', [
  ['tulpan', 1, 'c', .17, .62], ['svamp', 1, 'c', .25, .4], ['morot', 1, 'c', .17, .5], ['blabar', 1, 's', .2],
  ['kruka', 2, 'c', .38, .75], ['kanna', 2, 'b', .5, .66, .28], ['fagelholk', 2, 'b', .32, .8, .32],
  ['tomte', 3, 'c', .4, 1.25], ['pumpa', 3, 's', .58], ['stubbe', 3, 'c', .58, .6],
  ['bikupa', 4, 'c', .66, 1.3], ['fagelbad', 4, 'c', .72, 1.2], ['skottkarra', 5, 'b', 1.15, 1.0, .58], ['buske', 5, 's', 1.0],
  ['gunga', 6, 'b', 1.5, 2.3, .8], ['damm', 6, 'c', 1.55, .5], ['appeltrad', 7, 'c', 1.2, 3.5], ['vaxthus', 8, 'b', 2.1, 2.7, 1.5], ['kvarnhus', 8, 'c', 1.4, 5.2]]);
lagg('hamn', [
  ['snacka', 1, 's', .24], ['fisk', 1, 'b', .36, .2, .13], ['sjostjarna', 1, 'c', .3, .14], ['flaska', 1, 'c', .15, .56],
  ['boj', 2, 'c', .4, .85], ['livboj', 2, 'c', .48, .26], ['rep', 2, 'c', .42, .4],
  ['fat', 3, 'c', .48, 1.2], ['tina', 3, 'b', .6, .65, .4], ['pollare', 3, 'c', .4, .9],
  ['ankare', 4, 'b', .8, 1.5, .3], ['lastpall', 4, 'b', .8, 1.05, .66], ['eka', 5, 'b', 1.25, .7, .58], ['kiosk', 5, 'b', .98, 1.9, .85],
  ['truck', 6, 'b', 1.5, 1.9, .75], ['container', 7, 'b', 2.05, 1.8, .85], ['segelbat', 7, 'b', 1.9, 3.9, .7], ['fyr', 8, 'c', 1.35, 5.8], ['kran', 8, 'b', 1.6, 5.4, 1.5]]);
lagg('leksak', [
  ['kula', 1, 's', .2], ['kloss', 1, 'b', .25, .5, .25], ['domino', 1, 'b', .24, .62, .09], ['fjader', 1, 'c', .24, .4],
  ['snurra', 2, 'c', .4, .65], ['bil', 2, 'b', .52, .46, .3], ['boll', 2, 's', .42],
  ['nalle', 3, 'c', .52, 1.15], ['trumma', 3, 'c', .56, .75], ['pyramid', 3, 'c', .5, 1.1],
  ['robot', 4, 'b', .6, 1.6, .42], ['raket', 4, 'c', .62, 1.9], ['gunghast', 5, 'b', 1.15, 1.6, .5], ['lok', 5, 'b', 1.2, 1.3, .6],
  ['talt', 6, 'c', 1.45, 2.3], ['piano', 6, 'b', 1.35, 1.7, .8], ['dockhus', 7, 'b', 1.6, 3.0, 1.1], ['slott', 8, 'b', 2.0, 3.8, 1.7], ['karusell', 8, 'c', 2.05, 3.6]]);
lagg('vinter', [
  ['kula2', 1, 's', .23], ['polkagris', 1, 'c', .16, .7], ['pepparkaka', 1, 'b', .28, .56, .1], ['snoboll', 1, 's', .27],
  ['klapp', 2, 'b', .4, .62, .4], ['lykta', 2, 'c', .3, .8], ['krans', 2, 'c', .46, .24],
  ['snogubbe', 3, 'c', .55, 1.4], ['ved', 3, 'b', .66, .6, .42], ['ljus', 3, 'c', .4, 1.2],
  ['slade', 4, 'b', 1.0, .6, .42], ['storklapp', 4, 'b', .72, 1.2, .72], ['liten', 5, 'c', .95, 2.4], ['vedspis', 5, 'c', .8, 1.9],
  ['glogg', 6, 'b', 1.4, 2.3, .95], ['iglo', 6, 'c', 1.5, 1.6], ['julgran', 7, 'c', 1.4, 4.4], ['stuga', 8, 'b', 2.0, 3.5, 1.7], ['isslott', 8, 'b', 1.8, 4.6, 1.6]]);
// finns i alla världar
lagg('alla', [['klocka', 1, 'c', .3, .62], ['chili', 1, 'b', .36, .22, .14], ['igelkott', 1, 's', .3], ['nyckel', 1, 'b', .34, .16, .14], ['kista', 3, 'b', .6, .8, .42],
  ['hona', 1, 'c', .26, .6], ['mus', 1, 'b', .3, .3, .17], ['groda', 1, 's', .28], ['krabba', 1, 'b', .36, .28, .24], ['ankungen', 1, 's', .26], ['pingvin', 2, 'c', .3, .8]]);
// Storstaden: klass 9–14 finns bara här
lagg('stad', [['kon', 1, 'c', .2, .52], ['brandpost', 2, 'c', .3, .82], ['skrap', 2, 'c', .32, .9], ['planta', 3, 'c', .5, 1.6], ['brevlada', 3, 'b', .4, 1.2, .34],
  ['lyktstolpe', 4, 'c', .36, 3.1], ['hack', 4, 'b', .96, .85, .4], ['trad', 5, 'c', .98, 3.0], ['busskur', 5, 'b', 1.15, 1.9, .6],
  ['taxi', 6, 'b', 1.5, 1.25, .74], ['stadsbil', 6, 'b', 1.5, 1.25, .74], ['glassbil', 7, 'b', 1.75, 2.2, .88], ['buss', 7, 'b', 2.15, 1.95, .8], ['stortrad', 7, 'c', 1.5, 4.7],
  ['radhus', 9, 'b', 2.4, 5.9, 2.2], ['kafe', 9, 'b', 2.6, 4.3, 2.4], ['hyreshus', 10, 'b', 3.2, 8.6, 2.7], ['skola', 10, 'b', 3.7, 5.6, 2.5],
  ['hotell', 11, 'b', 3.9, 12, 3.4], ['varuhus', 11, 'b', 4.4, 6.4, 3.4], ['kyrka', 11, 'b', 2.7, 11, 4.6], ['kontor', 12, 'b', 4.2, 16, 4.2], ['pariserhjul', 12, 'b', 5.6, 12, 2.6],
  ['skyskrapa', 13, 'b', 5, 23, 5], ['stadion', 13, 'c', 8.2, 4.6], ['stadshus', 14, 'b', 8.2, 14.5, 5.6],
  // Flygplatsen, Nöjesfältet och vinterns pepparkakshus
  ['vaska', 1, 'b', .26, .7, .14], ['vindstrut', 4, 'c', .48, 3.3], ['vagnvaska', 5, 'b', 1.3, 1.7, .6], ['smaplan', 9, 'b', 2.0, 2.1, 2.25], ['helikopter', 9, 'b', 2.3, 2.5, 1.1], ['hangar', 11, 'b', 4.3, 4.5, 3.6], ['flygtorn', 11, 'b', 1.95, 10.6, 1.95], ['flygplan', 14, 'b', 7.8, 6, 6.9],
  ['ballong', 1, 'c', .22, 1.0], ['popcorn', 1, 'b', .2, .56, .2], ['radiobil', 5, 'b', 1.05, 1.8, .7], ['kopparna', 9, 'c', 3.05, 2.1], ['cirkustalt', 11, 'c', 4.25, 7.3], ['falltorn', 12, 'c', 1.7, 14.2], ['bergbana', 14, 'b', 8.1, 8, 5.9], ['pepparhus', 9, 'b', 2.5, 5.1, 2.25]]);
export const PRYLAR = P;
export const VARELSE = { marknad: 'hona', kok: 'mus', tradgard: 'groda', hamn: 'krabba', leksak: 'ankungen', vinter: 'pingvin' };
export const GULD = { marknad: ['apple', 'brod', 'tunna'], kok: ['agg', 'mugg', 'tekanna'], tradgard: ['tulpan', 'morot', 'tomte'], hamn: ['snacka', 'fisk', 'ankare'], leksak: ['kloss', 'snurra', 'nalle'], vinter: ['polkagris', 'klapp', 'snogubbe'] };
export const iVarld = (v, k) => Object.values(P).filter((p) => p.varld === v && p.k === k).map((p) => p.id);
export const hojd = (p) => (p.form === 's' ? p.m[0] * 2 : p.m[1]);
// radien på marken (för placering) och radien som måste rymmas i hålet
export const bred = (p) => (p.form === 'b' ? Math.hypot(p.m[0], p.m[2]) : p.m[0]);
export const tyngd = (p) => Math.max(.12, (p.form === 's' ? 4.2 * p.m[0] ** 3 : p.form === 'c' ? 3.1 * p.m[0] ** 2 * p.m[1] : 4 * p.m[0] * p.m[2] * p.m[1]) * .8);
