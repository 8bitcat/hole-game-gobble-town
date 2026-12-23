// Provspelar varje bana och skriver spel/js/tider.js (grundtiden per bana). Delar upp arbetet på flera processer.
//   node tools/bot.mjs            alla banor   ·   node tools/bot.mjs koll   vinstandel per bana med dagens tider
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
const F = fileURLToPath(import.meta.url), JS = path.join(path.dirname(F), '../spel/js/');
if (isMainThread) {
  const koll = process.argv[2] === 'koll', N = 6, jobb = [...Array.from({ length: 120 }, (_, i) => i + 1), ...(Array.from({ length: 60 }, (_, i) => -1 - i))], t0 = Date.now(), ut = {};
  await Promise.all(Array.from({ length: N }, (_, w) => new Promise((ja, nej) => { const W = new Worker(F, { workerData: { l: jobb.filter((_, i) => i % N === w), koll } }); W.on('message', (m) => { ut[m.n] = m; }); W.on('error', nej); W.on('exit', ja); })));
  const T = Array.from({ length: 120 }, (_, i) => ut[i + 1]), D = Array.from({ length: 60 }, (_, i) => ut[-1 - i]);
  if (!koll) fs.writeFileSync(JS + 'tider.js', `// Provspelade tider i sekunder (tools/bot.mjs). Ändra inte för hand.\nexport const TIDER = [${T.map((x) => x.t)}];\nexport const TIDER_DAG = [${D.map((x) => x.t)}];\n`);
  const fel = [...T, ...D].filter((x) => x.fel); console.log(koll ? 'vinst% ' + T.map((x) => x.v).join(' ') + '\ndagens ' + D.map((x) => x.v).join(' ') : 'tider ' + T.map((x) => x.t).join(' ') + '\ndagens ' + D.map((x) => x.t).join(' ')); if (koll) console.log('gränser ' + T.map((x) => x.g).join(' ')); console.log('omöjliga:', fel.length, fel.slice(0, 12).map((x) => x.n + ' ' + x.fel).join(' | ')); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s');
} else {
  const { bana, dagens } = await import('file:///' + (JS + 'banor.js').replace(/\\/g, '/')), { spela } = await import('file:///' + (JS + 'robot.js').replace(/\\/g, '/'));
  for (const n of workerData.l) { const gor = () => (n > 0 ? bana(n) : dagens(-1 - n)); const l = []; let g = 0;
    for (let f = 1; f <= (workerData.koll ? 6 : 3); f++) { const b = gor(); g = b.tid; if (!workerData.koll) b.tid = 400; l.push(spela(b, { fro: f, skicklig: .7 })); }
    const ok = l.filter((x) => x.ok), t = ok.map((x) => x.t).sort((a, b) => a - b); parentPort.postMessage({ n, g, t: t.length ? Math.round(t[t.length >> 1]) : 0, v: Math.round(ok.length / l.length * 100), fel: workerData.koll ? (ok.length ? '' : 'aldrig') : ok.length < 3 ? JSON.stringify(l.find((x) => !x.ok).saknas) : '' }); }
}
