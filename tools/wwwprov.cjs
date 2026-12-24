// Provar den paketerade appen (app/www): startar den, inga 404 och inga fel
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('C:/GamesProjects/supermarket-tycoon-grocery/node_modules/playwright');
const R = path.join(__dirname, '..', 'app', 'www'), T = { js: 'text/javascript', css: 'text/css', html: 'text/html', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', ttf: 'font/ttf', m4a: 'audio/mp4', mp3: 'audio/mpeg' }, fel = [];
const s = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0]), f = path.join(R, p === '/' ? 'index.html' : p); fs.readFile(f, (e, b) => { if (e) { fel.push('404 ' + p); r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--mute-audio'] }), p = await b.newPage({ viewport: { width: 390, height: 751 } });
  p.on('pageerror', (e) => fel.push(e.message)); p.on('console', (m) => m.type() === 'error' && fel.push(m.text()));
  await p.goto(`http://127.0.0.1:${s.address().port}/`); await p.waitForTimeout(6000); await p.mouse.click(195, 500); await p.waitForTimeout(3000);
  await p.screenshot({ path: path.join(__dirname, 'ut', 'www.png') }); console.log(fel.length ? fel : 'WWWPROV OK'); process.exit(fel.length ? 1 : 0);
});
