// node tools/omritning.cjs fore|efter [varldar,rum,ark,meny,guide,ikon] → tools/out/omritning/<scen>-<fore|efter>.png (samma vyer varje gång)
const { starta, UT, steg } = require('./pw.cjs'), { AUTO } = require('./spela.cjs'), fs = require('fs'), path = require('path'), N = process.argv[2] || 'efter', V = (process.argv[3] || 'varldar,rum,ark,meny,guide,ikon').split(','), D = path.join(__dirname, 'out', 'omritning'); fs.mkdirSync(D, { recursive: true });
const { spawnSync, spawn } = require('child_process');
(async () => {
  const s = await starta({ w: 390, h: 844, dpr: 2 }); try {
    const sida = async (url, n, o = {}) => { const p = await s.ny(o); await p.goto(s.bas + url); await p.waitForFunction(() => document.title.startsWith('klar'), null, { timeout: 60000 }); if (o.duk) await p.locator('canvas').screenshot({ path: `${D}/${n}-${N}.png` }); else { await p.waitForTimeout(150); await p.screenshot({ path: `${D}/${n}-${N}.png` }); } const t = await p.title(); const tri = o.duk ? await p.evaluate(() => JSON.stringify(window.tri)) : ''; console.log(n, t, tri, p.fel.slice(0, 2).join(' ')); await p.close(); };
    const alla = async (l, k = 4) => { l = [...l]; await Promise.all(Array.from({ length: k }, async () => { while (l.length) await l.shift()(); })); };
    const j = []; if (V.includes('varldar')) for (let w = 0; w < 6; w++) { j.push(() => sida(`prov.html?n=${w * 20 + 12}&t=${10 + w}`, `varld-${w}`)); j.push(() => sida(`prov.html?n=${w * 20 + 19}&t=30&stor=8&kant=${['kakel', 'pizza', 'blomster', 'badring', 'regnbage', 'sno'][w]}`, `stor-${w}`)); }
    if (V.includes('vader')) for (const v of ['natt', 'regn', 'dimma', 'sno', 'storm', 'norrsken']) j.push(() => sida(`prov.html?n=32&t=8&v=${v}`, `vader-${v}`));
    if (V.includes('rum')) for (let r = 0; r < 6; r++) j.push(() => sida(`prov2.html?r=${r}`, `rum-${r}`));
    if (V.includes('ark')) for (const v of ['marknad', 'kok', 'tradgard', 'hamn', 'leksak', 'vinter', 'alla', 'kanter', 'mumsa']) j.push(() => sida('ark.html?v=' + v, 'ark-' + v, { w: 1200, h: 1000, dpr: 1, duk: true }));
    await alla(j); steg('scener');
    if (V.includes('ikon')) { spawnSync('python', ['-c', `from PIL import Image\nimport glob\nl=sorted(glob.glob(r'${path.join(__dirname, '..', 'spel', 'assets', 'ikon')}/*.png'))\nn=12\nW=Image.new('RGB',(n*110,((len(l)-1)//n+1)*110),'#fff3dc')\nfor i,f in enumerate(l):\n  m=Image.open(f).convert('RGBA');m.thumbnail((104,104));W.paste(m,(i%n*110+3,i//n*110+3),m)\nW.save(r'${D}/ikoner-${N}.png')\nImage.open(r'${path.join(__dirname, '..', 'spel', 'assets', 'ui', 'appicon.png')}').save(r'${D}/appikon-${N}.png')\nImage.open(r'${path.join(__dirname, '..', 'spel', 'assets', 'ui', 'splash.png')}').convert('RGB').resize((1024,1024)).save(r'${D}/splash-${N}.png')`], { stdio: 'inherit' }); }
  } finally { await s.slut(); }
})().catch((e) => { console.log('STOPP', e.message.slice(0, 500)); process.exit(1); });
