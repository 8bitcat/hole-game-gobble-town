// node tools/nyttprov.cjs <a|b> [språk] → bilder n-<del>.jpg: a = arken, rummet utan nät, stadsscenen + guiden; b = slutsekunderna, kronräkningen, ceremonin
process.env.TAK ||= '60'; const { starta, UT, steg } = require('./pw.cjs'), { spar, AUTO } = require('./stadprov.cjs'), D = process.argv[2] || 'a', L = process.argv[3] || 'sv';
(async () => { const s = await starta({ w: +(process.env.W || 390), h: +(process.env.H || 844), dpr: 1 }), p = await s.ny(), l = [], bild = async (n) => { l.push(n); await p.screenshot({ path: `${UT}/n-${D}-${n}.jpg`, type: 'jpeg', quality: 85 }); steg(n); }, vt = (ms) => p.waitForTimeout(ms), v = (f, ms = 12000) => p.waitForFunction(f, null, { timeout: ms });
  const sp = spar(D === 'a' ? { bana: 3 } : {}); if (D === 'a') { sp.bana = 3; delete sp.sett?.stadsc; }
  await p.addInitScript((x) => { if (!localStorage.getItem('gobble.spar')) localStorage.setItem('gobble.spar', JSON.stringify(x)); }, sp); await p.goto(s.bas + 'index.html?prov=1&testkop=1&lang=' + L); await v(() => window.__s?.lage); await vt(700); await p.evaluate(AUTO);
  try {
    if (D === 'a') {
      await p.evaluate(() => { __s.visaStaden(); }); await vt(2500); await bild('scen'); await v(() => document.querySelector('.tack')); await vt(700); await bild('guide'); await p.mouse.click(195, 715); await vt(600); await bild('stad');
      await p.evaluate(() => { __s.F.S.bana = 19; __s.F.S.vecka.klara = 0; __s.ui.ark('uppdrag'); }); await vt(450); await bild('uppdrag'); await p.evaluate(() => __s.ui.ark('samling')); await vt(450); await bild('samling'); await p.evaluate(() => __s.ui.ark('museum')); await vt(450); await bild('museum');
      await p.evaluate(() => { __s.k_rum(''); }); await vt(120); await bild('rum'); await v(() => document.querySelector('[data-a=rumigen]'), 15000); await vt(300); await bild('rumfel');
    } else {
      await p.evaluate(() => { __s.startaMatch(0); }); await v(() => __s.R?.halar && __s.nedR > 0); await p.evaluate(() => { __s.nedR = .05; }); await v(() => __s.R.t > .2); await p.evaluate(() => __st(60)); await p.evaluate(() => { __s.R.kvar = 8.6; }); await vt(1200); await bild('slut10'); await p.evaluate(() => { __s.R.kvar = .2; }); await v(() => document.querySelector('.res')); await vt(1000); await bild('kronor'); await vt(1900); await bild('nydel'); await p.evaluate(() => { __s.ui.svara('hem'); }); await vt(1200);
      await p.evaluate(() => { __s.ceremoni('krona'); }); await vt(1700); await bild('mork'); await vt(700); await bild('upp'); await vt(1200); steg(await p.evaluate(() => 'kvar: ' + !!document.getElementById('cer')));
    }
  } catch (e) { console.log('STOPP', e.message.slice(0, 300)); await bild('stopp'); }
  console.log(D, p.fel.slice(0, 8)); require('child_process').execFileSync('python', ['-c', `from PIL import Image\nl=[Image.open(r'${UT}/n-${D}-%s.jpg'%i) for i in '${l.join(',')}'.split(',')]\nn=4;w,h=l[0].size\nW=Image.new('RGB',(n*(w+6),((len(l)-1)//n+1)*(h+6)))\nfor i,m in enumerate(l): W.paste(m,(i%n*(w+6),i//n*(h+6)))\nW.save(r'${UT}/n-${D}.jpg',quality=85)`]); await s.slut();
})().catch((e) => { console.log('STOPP', e.message.slice(0, 600)); process.exit(1); });
