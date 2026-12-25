# Hole Game: Gobble Town – överlämning

- App: `io.eightbitcat.gobbletown`, Apple ID 6851404605, namn på telefonen «Gobble Town», version 1.0.
- Spelet: `spel/` (three.js, inget byggsteg). Siffror `balans.js`, banor `banor.js`, fysik `fysik.js`, runda `runda.js`, 3D `varld.js`/`modell.js`/`prylar.js`, grottan `grotta.js`, gränssnitt `ui.js`, guide `guide.js`, köp `shop.js` + `kopskydd.js` (ändras inte här, källan är köpkollen).
- Texter: `spel/js/i18n/<språk>.js` (15 språk), kontroll `node tools/sprakkoll.mjs`. Butikstexter `asc/texter/`, kontroll `node tools/butikskoll.mjs`.
- Prov: `node tools/bot.mjs koll` (alla banor går att klara), `tools/spela.cjs` (guiden), `tools/guidestor.cjs` (guiden när spelaren stör den), `tools/menyer.cjs <språk>` (alla rutor och mätning), `tools/kop.cjs` (köpen), `tools/film.cjs` (rörelser). `WEBKIT=1` kör Safaris motor, `TAK=<s>` höjer tidsgränsen.
- Bilder: `tools/storebilder.cjs <språk …>|iap`, `tools/ikoner.cjs`, `tools/appikon.cjs`.
- Balans: `C:/GamesProjects/balansagenten`, `node krav.mjs gobbletown`. Ändras `spel/js` ska koden kopieras och mätas igen.
- Servern: `server/` → gobbletown.8bitcat.io, `bash tools/server-deploy.sh`, prov `node server/test.mjs`. Sedan 24 dec 2026 ligger den på egna servern (stats8), inte hos Cloudflare. Kör aldrig `wrangler deploy`. Mer i `D:/GamesProjects/spelservrar/README.md`.
- Bygge: `ios-linux/bygg.sh gobble <version>` i WSL genom byggkön. App Store: `asc/asc-app.mjs`, `asc-iap.mjs`, `asc-testflight.mjs`, `apple-privacy.rb`.
- GitHub: 8bitcat/hole-game-gobble-town, `bash tools/push.sh origin main`. Självuppdatering: `tools/slapp.mjs`.

- Storstaden: `stad.js` (staden ur ett frö), `match.js` (matchen och bottarna), `stadspel.js` (skärmarna och kompisrummet), `nat.js` (WebSocket), `hal.js` (ett håls siffror). Andra hål på vanliga banor: `rival.js`. Siffrorna: `STAD`, `REB`, `RIVAL` i `balans.js`.
- Prov för staden: `tools/stadprov.cjs a|b|c <språk>` (kör delarna samtidigt), `tools/kompisprov.cjs` (två telefoner mot riktiga servern), `tools/rivalprov.cjs`, `node tools/stadsbot.mjs` (placeringarna).
- Omritningen: `spel/js/form.js` (ritverktyget), `delar.js`, `modell.js` + `modell2.js` (föremålen), `mark.js` (marken), `ark.html?v=<värld|kanter|mumsa>` visar modellerna. Före/efter: `node tools/omritning.cjs efter [varldar,rum,vader,ark,ikon]`.

## Läget 25 dec 2026: 1.1 väntar på Apple
Inget arbete pågår.

**Klart**
- 1.0 är ute i App Store (24–25 dec). Självuppdateringen 1.0.1 är släppt 25 dec: Storstaden, ny grafik, ljud i kod.
- 1.1 bygge 6 är inskickat 25 dec 20:53 med AFTER_APPROVAL, inskick a5a52904, tillsammans med köpet `storstad`. Nya bilder (8 per språk, 15 språk, bildkoll 120 rätt) och texterna ur `asc/texter-1.1/`.
- 1.1 är samma spelkod som 1.0.1. Balansen: I BALANS, mätt 2026-12-25 19:41 UTC.

**När 1.1 är READY_FOR_SALE**
1. Självuppdateringar får släppas igen (aldrig medan en version granskas). Nästa heter 1.1.1: appen jämför med VERSION i `config.js`, som är 1.0.1 även i bygge 6.
2. PPO-testet av produktsidan (rapportens p8): kopiera `crane-game-toy-grabber/asc/asc-ppo.mjs`, byt APP till 6851404605 och ordningen på bilderna.
- Nekas 1.1: läs Apples svar och rätta enligt `D:/GamesProjects/APPLE-FEL.md`.

**Väntar på Carl**
- p1: ett testköp i TestFlight på Carls telefon. Köpen är inte bevisade hos Apple före det.

**Inte kontrollerat**
- Bildtakten på en riktig iPhone, särskilt i vinterstaden. En bild har upp till 345 000 trianglar.
- Bilddelningen (BildDela) på en riktig telefon.

**Bra att veta**
- `asc-app.mjs version|granskning --texter texter-1.1`, `bilder|bildkoll --mapp skarmbilder-1.1`. Kör bildkoll före varje inskick.
- Guideprovet: kör `FALL=g1|g2|g3|g4|halv` två åt gången, annars når det tidsgränsen på en belastad dator.
- AI-ljudfilerna ligger i `tools/ljud/ai-ljud/audio/` och byggs aldrig med. `app/build.mjs` stoppar om en ljudfil hamnar i paketet.
- Historiken står i `BESLUT.md`.
