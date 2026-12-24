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

## Läget 24 dec 2026: klart, väntar på Apple
Inget arbete pågår. Inga köjobb, vakter eller bakgrundsskal är igång.

**Klart**
- 1.0 (5) är VALID och IN_BETA_TESTING, Carl är INSTALLED. Den har 35 av apprapportens 38 delar. Koden är pushad på main.
- Balansen: I BALANS (mätt 2026-12-24 14:31 UTC) för den kod som byggdes.
- Servern ligger på egna servern sedan 24 dec. `server/test.mjs` och `tools/kompisprov.cjs` gick igenom efter flytten.

**Väntar på Apple**
- 1.0 (1) står i granskning. När du väcks av att den är READY_FOR_SALE: gör stegen under «Direkt när 1.0 är READY_FOR_SALE» nedan, utan att fråga. Blir den nekad: läs Apples svar och rätta enligt `D:/GamesProjects/APPLE-FEL.md`.

**Väntar på Carl**
- p1: ett testköp i TestFlight på Carls telefon. Köpen är inte bevisade hos Apple före det.

**Inte kontrollerat**
- Bildtakten på en riktig iPhone, särskilt i vinterstaden.
- Bilddelningen (BildDela) på en riktig telefon. Den är med i bygget men har bara provats i webbläsaren.
- Guideprovet i WebKit 375×667 gav 1 FEL en gång, okänt vilket steg. De fyra körningarna efter var ALLT OK.

**Öppna frågor:** inga.

**Bevisen:** `BESLUT.md` (tredje satsen, b1 och bygget), byggloggen `tools/ut/bygg5.log` och balansloggen `C:/GamesProjects/balansagenten/ut/gobble-kor.log` (ligger bara på datorn), framstegen i tornet: `--rapport hole-game-gobble-town` (35/38).

## Släppet och bakgrunden
- **1.0 (1) väntar på granskning med den gamla grafiken.** Rör inte inskicket, bilderna eller bygget där. Allt nytt finns bara i TestFlight, senast 1.0 (5).
- **1.0 (1) och (2) har 23 AI-ljudfiler som inte är godkända.** Från 1.0 (3) och 1.0.1 görs allt ljud i kod (`spel/js/ljud.js`, prov `node tools/ljudkoll.cjs`). Filerna ligger i `tools/ljud/ai-ljud/audio/`, som inte byggs med. `app/build.mjs` stoppar om en ljudfil hamnar i paketet. Nästa appversion byggs från main och får alltså inte heller med dem.
- **Direkt när 1.0 är READY_FOR_SALE, i den här ordningen:**
  1. **Släpp självuppdateringen direkt, den tar bort AI-ljudet:** `node tools/slapp.mjs 1.0.1 "Big City, friends and rebirth"`. Koden är klar på main. Kolla att bygget skriver «✓ 0 ljudfiler i paketet». Skriptet skapar `version.json` och `app-paket/` och GitHub Pages svarar redan. Kolla efteråt att `https://8bitcat.github.io/hole-game-gobble-town/version.json` ger 200.
  2. Ny appversion **1.1** (`asc/asc-ny-version.mjs`, bygge via byggkön) med:
     - bilderna i `app/store/skarmbilder-1.1/` (Storstaden först) och texterna i `asc/texter-1.1/`, båda på 15 språk. `asc/asc-app.mjs bilder --om`, bara 6,9 tum, det gamla 6,5-setet tas bort. Kräv «✓ bildkontrollen».
     - köpet `io.eightbitcat.gobbletown.storstad` (id 6851712923, READY_TO_SUBMIT) som `inAppPurchaseVersion` i samma reviewSubmission som appversionen.
     - inskickskollen, sedan inskick utan att fråga.
  3. PPO-testet av produktsidan (rapportens p8). Det går först när en version är ute.
- **Köpen är inte bevisade hos Apple** förrän ett testköp i TestFlight har gått igenom på Carls telefon (rapportens p1).
- Bildtakten på en riktig iPhone är inte mätt. En bild har upp till 345 000 trianglar (60 000 före). På datorn tar den 2–3 ms, ungefär som förut.
- Historiken står i `BESLUT.md`.
