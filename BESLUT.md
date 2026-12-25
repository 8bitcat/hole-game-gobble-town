# Beslut – Hole Game: Gobble Town

Varje rad är ett rekommenderat val som togs utan att fråga (uppdraget 2026-12-24).

- **Stilen:** 3D low poly ritad i kod av Opus 5.6, enligt Carls kommentar vid släppet. Konceptets palett och figurer behålls. Inga köpta modeller.
- **Kärnan:** egen fallfysik där föremål tippar över hålkanten. 120 banor i sex världar, alla provspelade av en robot: 0 omöjliga utan hjälpmedel.
- **Kategori:** Games → Puzzle och Casual.
- **Köpen:** de fem köpen och priserna i konceptet (0,99 / 2,99 / 3,99 / 5,99 / 11,99 $). Mynt säljs inte för pengar.
- **Butiken syns i första passet när fem banor är klara:** K23 säger inga köpknappar i första passet, men App Review måste kunna hitta köpen. Inget erbjudande visas av sig självt före pass 3.
- **Dagens gåva:** bonusen följer antalet speldagar. En missad dag tar ingenting.
- **Hjälpmedel är avstängda i dagens beställning,** så att kompisar tävlar lika.
- **Kompisarnas namn** väljs ur en lista, ingen fri text. Åldersgränsen blir 4+.
- **iPhone, stående.** Ingen iPad i 1.0.
- **Game Center används inte i 1.0,** kompistopplistan går genom den egna servern.
- **Köpskyddet** (`js/kopskydd.js`, APPLE-FEL avsnitt D) är med från första bygget. Priset visas som «…» tills App Store har svarat.
- **Inget i App Store-bilderna är tillagt i efterhand** utom rubriken och den stora Mumsa på bild 1. Banorna är riktiga spelbilder.

## Avbockning före inskick (24 dec 2026)
Provkört i Chromium på 390×844 (de, fi, pl, tr, es, ms, fr), 430×932 (sv, it) och 375×667 (nl) och i Safaris motor (en, de, nl, nb).
- **K1–K7:** alla tryckytor minst 44 punkter, ingen knapp bakom en annan, ingen text klippt eller utanför. Butiken rullar 14 punkter på polska och 176 på den minsta telefonen (375×667).
- **K8–K12:** paus sparar, en ruta åt gången, nästa mål med siffror, låsta saker säger vad som fattas.
- **K13:** första föremålet nere efter 2–3 s, hålet växer efter cirka 8 s, första belöningen efter 14 s, bana 1 klar efter 21,5 s.
- **K14–K15:** guiden går bara vidare när spelaren gör det den pekar på. Den kan hoppas över och öppnas från menyn.
- **K16–K20:** filmat. Rutor tonar in och ut, mynt flyger till räknaren, stjärnorna tänds en i taget, bygget syns med damm och konfetti.
- **K21:** butik_oppnad, erbjudande_visat, kop_start, kop, kop_avbrutet, kop_fel, kop_vantar, pengar_racker_inte och guide_steg_N finns.
- **K22–K25:** köpet finns där bristen uppstår, prickar visar det som väntar.
- **K26:** egen notisfråga före Apples. Betygsfrågan kommer aldrig ovanpå en annan ruta.
- **K27:** sex butiksbilder med rubrik på 15 språk. Bild 1 visar kärnmomentet.
- **Köpprov:** `tools/kop.cjs` GODKÄNT (alla fem köp från varje plats). Köpkollens prov: 5 av 5, även avbrutet, väntande, utan nät, sent köp, omstart, ny telefon och återställning. Inget riktigt köp i TestFlight är gjort än.
- **Likhetskoll:** som mest 7 % mot ett annat spel (Build a Water Park), gräns 30 %.
- **App Privacy:** sju rader, ingen spårning, publicerad.

## Balans
```
I BALANS: Hole Game: Gobble Town – 14 av 18 mål klaras (mätt 2026-12-24 01:53 UTC)
– Inte aktuellt: Väntan växer, Hoppa över väntan, Första hoppet är gratis: inget i spelet tar tid att bygga
– Inte aktuellt: Gratisspelaren tjänar in ungefär hälften av valutan: ingen köpvaluta
```

## Släppet
- 24 dec: 1.0 (1) byggt hemma, VALID, inskickskoll 0 fel (en varning: butiksnamnet fanns inte i lägeskollen än). IN_BETA_TESTING, Carl är INVITED men har inte tackat ja.
- 24 dec: 1.0 (1) inskickad till App Review med alla fem köp, inskick a1389f81-08ae-4fd1-b972-e0cb2687ac62. Släpps av sig själv efter godkännande. Dra inte tillbaka det och byt inte bygge i det.
- **Återstår:** beställ apprapporten (`/api/rapport`) när `asc/asc-testflight.mjs` visar ACCEPTED eller INSTALLED. Gör ett riktigt provköp i TestFlight och kolla `kop_fel_rader`.
- Provet på dator säger inget om bildtakten på en riktig iPhone. Den är inte mätt.

## Omritningen (24 dec, Opus 5.6)
- All grafik är omritad i kod i spelets egen stil: sex världar, alla föremål, 16 kanter, Mumsa, grottan, 252 ikoner, appikonen, startbilden, menyerna och App Store-bilderna. Banor, fysik och siffror är orörda.
- Prov: alla banor går att klara (0 omöjliga), köpprov GODKÄNT, guiden hel, menyerna utan mätfel (en 390×844, de 375×667, fi 430×932), 15 språk klara, I BALANS (mätt 24 dec 03:57 UTC).
- 1.0 (1) väntar på granskning, så omritningen går till TestFlight som 1.0 (2). Självuppdateringen och nästa appversion görs efter godkännandet, se HANDOVER.md.
- App Store-bilderna görs bara i 6,9 tum. Apple skalar ner dem.
- Före och efter: https://kingensdator.taildec823.ts.net/rapport/hole-game-gobble-town-omritning/

## Ljudet görs i kod (24 dec)
- Regeln: bara ljud Carl har lyssnat på och godkänt får ligga i ett inskick eller en självuppdatering. Alla 23 ljudfiler var AI-gjorda (Stable Audio, ACE-Step) och ligger i det inskickade 1.0 (1). Inskicket är orört.
- 20 effekter och tre låtar är nu gjorda i kod med WebAudio. Prov: `tools/ljudkoll.cjs` GODKÄNT, köpprov GODKÄNT, guiden hel, 0 ljudfiler i paketet, I BALANS.
- Släpps som 1.0.1 direkt när 1.0 är godkänd, se HANDOVER.md. Fram till dess ligger det i TestFlight som 1.0 (3).

## Storstaden, andra hål och pånyttfödelse (24 dec, Carls önskemål)
Carl: «efter några banor möta på andra hål (bottar och att man ska kunna spela mot kompisar i jättestora städer …), låsa upp större och större stadsdelar … äta ett annat hål … rebirth för att komma högre upp».
- **När:** Storstaden öppnar efter bana 3, så att spelaren kan grunderna. Andra hål dyker upp på vanliga banor från bana 7, på var fjärde bana.
- **Matchen:** 2,5 minuter, 5–8 hål. Först koner och träd, sedan bilar, hus och torn. Ett större hål äter ett mindre.
- **Uppäten:** man är tillbaka efter 3 sekunder och behåller det mesta av storleken. På vanliga banor kostar det 4 sekunder, och äter man det andra hålet får man 5. Ingen match tar kronor ifrån en.
- **Stadsdelar:** sex stycken, Torget → Parkstaden 12 kronor → Hamnstaden 35 → Köpstaden 70 → Tornstaden 120 → Centrum 185.
- **Pånyttfödelse:** kostar 240 kronor första gången. Stadsdelarna börjar om, men man startar större, växer snabbare och får fler mynt i staden. Banor, stjärnor, mynt, grotta och köp rörs aldrig. Tre egna kanter visar hur många gånger man fötts om.
- **Kompisar:** ett rum med länk eller kompiskod, tomma platser fylls av bottar. Lämnar en kompis tar en bott över. Ingen chatt och bara namn ur listan, så åldersgränsen 4+ står kvar.
- **Inget nytt köp** och inga nya ljud. Staden återanvänder de ljud som redan finns i spelet.
- **Servern:** gratisnivån rymmer 100 namnrymder och är full. Rummen körs därför i den klass som redan finns, utan ny kostnad.
- **Mynten i staden** motsvarar ungefär en vanlig bana per match, så staden är inte en genväg förbi banorna.

## Guiden rättad (24 dec, köpkollens fynd G1–G4)
- **G1:** hemskärmen låste sig när guiden spelades om med allt byggt. Bygg-steget hoppas nu över när det inte går att bygga, och guiden släpper alla tryck när knappen den pekar på saknas. En gammal sparfil som fastnat blir hel vid nästa start.
- **G2:** guiden göms när en ruta eller meny är öppen.
- **G3:** stängs appen efter bana 1 fortsätter guiden på Bygg, eller på Spela om något redan är byggt.
- **G4:** mynten skjuts bara till i första passet. Långa ensamma ord krymps i stället för att brytas. Notiser heter «Alerty» på polska.
- Prov: `node tools/guidestor.cjs` (även `WEBKIT=1 W=375 H=667`) ska svara ALLT OK före varje bygge.
- 24 dec: 1.0 (4) VALID och IN_BETA_TESTING, Carl är INSTALLED. Storstaden, kompisrum, andra hål, pånyttfödelse och guiderättningarna. I BALANS (mätt 24 dec 11:41 UTC). Inskicket 1.0 (1) är orört.
- **Apprapporten (24 dec):** 38 förslag i sex flikar, 33 kan gå som självuppdatering. Ingen kod ändrad, Carl väljer i rapporten. https://kingensdator.taildec823.ts.net/rapport/hole-game-gobble-town/

## Apprapportens 38 förslag, första satsen (24 dec): matchen, menyerna och animationerna
- **u1** Alla hål börjar runt mittkorsningen, så minst två syns direkt. En pil vid skärmkanten visar närmaste hål och dess storlek.
- **u2** Vit ring och «Du» vid det egna hålet när ett annat är nära. Lika stora hål glider isär.
- **u3** Hemskärmen har fem ikoner: Dagens och Veckans ligger i Uppdrag, Kanter och Museum i Samling. Bara en röd prick i taget.
- **u4** Pånyttfödelsens knapp går i full bredd. **u6** «Leta på bana …» ligger överst i museet.
- **u5** Kompisrummet öppnas direkt med kod, platser och «Starta med bottar». Utan nät står det vad man kan göra.
- **u7** «… åt dig!» ligger högre upp och topplistan har tre rader.
- **m1** Storleken visas vid hålet när man växer. **m2** Efter bana 3 åker kameran upp, Storstaden visas och guiden pekar på knappen.
- **m3** Bana 7: spelet stannar 1,7 s första gången ett annat hål syns: «Större äter mindre!». **m4** Pånyttfödelsen visar i två bildrader vad som börjar om och vad som behålls.
- **a1** Ceremoni vid pånyttfödelsen, 3 s, ett tryck hoppar över. **a2** Placeringen visas först när någon leder och hoppar inte vid lika. **a3** Magneten har ringar och strimmor.
- **a4** Ett uppätet hål snurrar ner, 0,2 s slow motion (inte i kompismatcher) och poängen flyger till placeringen. **a5** Låset spricker på en ny stadsdel. **a6** Sista tio sekunderna: klockan slår, kanten glöder, musiken går fortare. **a7** Kronorna räknas in en och en.
- Prov: `node tools/nyttprov.cjs a|b`.

## Apprapporten, andra satsen (24 dec): spelsakerna
- **u8/s1** Resultatet har knappen «Utmana en kompis». Hela matchen spelas in (hålets väg, cirka 13 kB) och skickas som länk eller till en kompis. Kompisen möter hålet som det spelades, och svaret kommer tillbaka. Går ut efter 14 dagar.
- **s2** Tre uppdrag om dagen i staden, 2 kronor och 60 mynt för varje.
- **s3** Guldrush: de sista 30 sekunderna ger kvarteret i mitten dubbel poäng, sakerna blir av guld och en pil visar vägen.
- **s4** Veckoliga med kompisarna, efter vunna kronor. Topp tre får 300/200/120 mynt, och ettan får kanten Lager.
- **s5** Jättehålet en gång om dagen: gruppen äter tills jätten krymper och äter den sedan. 5 kronor till alla.
- **s7** Lag 2 mot 2, mot bottar eller i kompisrummet. Vinst räknas som plats 2, förlust som plats 4.
- **s8** Fyra miner i matchen, inga ord. Åldersgränsen 4+ står kvar.
- Prov: `node tools/lagenprov.cjs a|b|c`, `node server/test.mjs`.

## Apprapporten, tredje satsen (24 dec): nya stadsdelar, vinter och köpen
- **s6** Flygplatsen (245 kronor) och Nöjesfältet (310). De nås efter första och andra pånyttfödelsen, eftersom den första kostar 240. Femton nya modeller, bland annat flygplan, hangar, flygtorn, berg-och-dalbana, cirkustält och fritt fall.
- **s9** Vinterstaden i december och januari efter telefonens datum: snö på mark och tak, granar, pepparkakshus. Tre vinster i snön ger istappskanten.
- **p3** Mumsas matsäck erbjuds också efter en topp 3-placering i staden, högst en gång per pass.
- **p4** En köpkant är gratis i en match om dagen (från andra passet). Efteråt står «Behåll alla åtta kanterna» med butikens pris.
- **p5** Ett tryck på ett hål i resultatlistan visar dess kant och hur man får den.
- **p6** Storstadspaketet, 2,99 dollar (rekommenderat pris från rapporten): tre lysande kanter med spår och guldskylt, bara utseende. «Allt i grottan» innehåller paketet, eftersom det lovar alla kanter. Priset på «Allt» är oförändrat. Varan visas först när App Store svarar med ett pris.
- **p7** Mätpunkterna stad_resultat, stad_erbjudande och kompis_via.
- **p9** Resultatet delas som bild med en egen liten plugin (BildDela), så den kräver bygge 5. Äldre appar delar länken.
- Prov: `node tools/lagenprov.cjs d`, `node tools/kop.cjs`.
- **b1 Balansen** mättes om med de nya delarna. Den missade ett mål: nio av tio köp skulle komma inom 5 minuter, men det tog 6,8. En match i staden tar nästan 3 minuter men gav bara ungefär en halv banas mynt, och uppgraderingarna låg låsta för länge. Rättat i `balans.js`:
  - mynt i staden 1–0,3 → 2,2–1,1 gånger en bana
  - mynt per bana 40 + 2n → 50 + 1,9n
  - uppgraderingarna låses upp var 5:e bana i stället för 7,6 och blir billigare högre upp
  - gulddelarna i grottan 520 + 50 per del + 240 per rum → 340 + 35 + 200
  - Inga priser i kronor ändrades. Efter 26 dagar har spelaren köpt alla uppgraderingar och rumsdelar och har mynt över till hjälpmedel.
- Svaret efter rättningen: `I BALANS: Hole Game: Gobble Town – 14 av 18 mål klaras (mätt 2026-12-24 14:31 UTC)`. De fyra övriga är inte aktuella: spelet har ingen byggtid och ingen köpvaluta. Tiden mellan köpen är nu 4,9 minuter.
- Guideprovet i WebKit 375×667 gav 1 FEL en gång av fem. Vilket steg det var sparades inte. De fyra senaste gångerna, tre av dem under belastning, var ALLT OK.
- 24 dec: 1.0 (5) VALID och IN_BETA_TESTING, Carl är INSTALLED. Hela tredje satsen ovan. Inskicket 1.0 (1) är orört.

## 25 dec: 1.0 ute, 1.0.1 släppt, 1.1 inskickad
- 1.0.1 som självuppdatering direkt efter godkännandet: Storstaden, ny grafik och ljud gjort i kod.
- 1.1 (6) inskickad 20:53, inskick a5a52904, AFTER_APPROVAL, med Storstadspaketet (2,99 dollar). Högst 10 % kodlikhet mot 14 av våra andra spel.
- PPO-testet väntar tills 1.1 med de nya bilderna är ute.
- Guideprovets okända fel från 24 dec: provet tittade en gång efter 0,45 s om guiden var gömd. Det väntar nu in bildrutan. Spelet ändrades inte.
