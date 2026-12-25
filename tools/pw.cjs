// Gemensam provmiljö: egen filserver på ledig port, Edge med grafikkortet, och inga anrop släpps ut på nätet.
const fs = require('fs'), path = require('path'), http = require('http');
const PW = require(fs.existsSync('C:/GamesProjects/_pw/node_modules/playwright') ? 'C:/GamesProjects/_pw/node_modules/playwright' : 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.join(__dirname, '..', 'spel'), TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.m4a': 'audio/mp4' };
exports.UT = path.join(__dirname, 'ut'); fs.mkdirSync(exports.UT, { recursive: true });
// Egen tidsgräns: provet stänger alltid sin egen webbläsare (process.exit låter Playwright städa) i stället för att avbrytas utifrån och lämna den öppen.
const T0 = Date.now(), TAK = +(process.env.TAK || 100) * 1000; setTimeout(() => { console.log('TIDSGRÄNS', TAK / 1000, 's'); process.exit(3); }, TAK).unref();
exports.steg = (...a) => console.log('[' + ((Date.now() - T0) / 1000).toFixed(1) + ' s]', ...a);
exports.starta = async ({ w = 390, h = 844, dpr = 2, locale = 'en-US' } = {}) => {
  const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROT)) { s.writeHead(403); return s.end(); } fs.readFile(f, (e, b) => { s.writeHead(e ? 404 : 200, { 'content-type': TYP[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(e ? '' : b); }); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const bas = `http://127.0.0.1:${srv.address().port}/`;
  const STIL = process.env.STIL;
  const br = process.env.WEBKIT ? await PW.webkit.launch() : await PW.chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const ny = async (o = {}) => { const c = await br.newContext({ viewport: { width: o.w || w, height: o.h || h }, deviceScaleFactor: o.dpr || dpr, locale: o.locale || locale, hasTouch: true, isMobile: false }); if (STIL) await c.addInitScript((s) => { try { localStorage.setItem('gobble.stil', s); } catch { /* */ } }, STIL); const p = await c.newPage(); p.ute = []; p.fel = [];
    await p.route((u) => u.hostname !== '127.0.0.1' && !(o.natet && u.hostname === 'gobbletown.8bitcat.io') && u.protocol.startsWith('http'), (r) => { p.ute.push({ url: r.request().url(), body: r.request().postData() }); r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{}' }); });
    p.on('pageerror', (e) => p.fel.push('FEL ' + e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', (m) => { if (/outside nominal range.*clamped/.test(m.text())) return; /* datorns ljudenhet på 16 kHz, inte spelet */ if (['error', 'warning'].includes(m.type()) || m.text().startsWith('NEJ')) p.fel.push(m.text().slice(0, 400)); }); return p; };
  return { bas, br, ny, slut: async () => { await Promise.race([br.close(), new Promise((r) => setTimeout(r, 8000))]); srv.close(); srv.closeAllConnections?.(); setTimeout(() => process.exit(process.exitCode || 0), 300).unref(); } };
};
