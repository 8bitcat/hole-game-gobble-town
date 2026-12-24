# Hole Game: Gobble Town – överlämning

- App: `io.eightbitcat.gobbletown`, Apple ID 6851404605, namn på telefonen «Gobble Town», version 1.0.
- Spelet: `spel/` (three.js, inget byggsteg). Siffror `balans.js`, banor `banor.js`, fysik `fysik.js`, runda `runda.js`, 3D `varld.js`/`modell.js`/`prylar.js`, grottan `grotta.js`, gränssnitt `ui.js`, guide `guide.js`, köp `shop.js` + `kopskydd.js` (ändras inte här, källan är köpkollen).
- Texter: `spel/js/i18n/<språk>.js` (15 språk), kontroll `node tools/sprakkoll.mjs`. Butikstexter `asc/texter/`, kontroll `node tools/butikskoll.mjs`.
- Prov: `node tools/bot.mjs koll` (alla banor går att klara), `tools/spela.cjs` (guiden), `tools/menyer.cjs <språk>` (alla rutor och mätning), `tools/kop.cjs` (köpen), `tools/film.cjs` (rörelser). `WEBKIT=1` kör Safaris motor, `TAK=<s>` höjer tidsgränsen.
- Bilder: `tools/storebilder.cjs <språk …>|iap`, `tools/ikoner.cjs`, `tools/appikon.cjs`.
- Balans: `C:/GamesProjects/balansagenten`, `node krav.mjs gobbletown`. Ändras `spel/js` ska koden kopieras och mätas igen.
- Servern: `server/` → gobbletown.8bitcat.io, `bash tools/server-deploy.sh`, prov `node server/test.mjs`.
- Bygge: `ios-linux/bygg.sh gobble <version>` i WSL genom byggkön. App Store: `asc/asc-app.mjs`, `asc-iap.mjs`, `asc-testflight.mjs`, `apple-privacy.rb`.
- GitHub: 8bitcat/hole-game-gobble-town, `bash tools/push.sh origin main`. Självuppdatering: `tools/slapp.mjs`.

## Läget
Se sista raderna i `BESLUT.md`.
