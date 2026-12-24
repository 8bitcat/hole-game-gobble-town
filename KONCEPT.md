# Hole Game: Gobble Town

*Hålspel (svälj rätt föremål på tid)* · koncept k-202612221812-3 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-24 00:11:47

**Carls kommentar vid släppet:** Kör detta i poly grafik låt opus 5.6 rita det

> Styr ett hungrigt hål genom små leksaksvärldar, svälj det som står på listan och väx tills till och med husen ramlar ner.

Under staden Gobbelby bor mullvaden Mumsa, som samlar saker till sitt museum under jorden. Du styr hennes hål genom marknader, kök och hamnar och sväljer det som står på beställningen. Allt du sväljer landar i Mumsas grottor, där hon bygger rum av fynden.

## Namn och sökord
Undertitel: **Eat all objects, puzzle rush**. «Hole Game: Gobble Town» innehåller sökordet «hole game»: de tio första träffarna i App Store har 2,3 mn betyg tillsammans, och 2 av dem har över 100 000. Det ger 57 poäng, mot 57 för «Hole Eater: Mole Market».

Sökord: hole game, black hole, hole puzzle, eating games, satisfying games, hole eater, swallow, physics puzzle

## Grafikstilen (jämförelse, 1–5)
- 3D (three.js): genre 5, målgrupp 5, sticker ut 3, bygga 2 = **15** – Föremål som tippar, välter och faller ner i hålet kräver riktig fysik och djup, och målat trä och lera skiljer sig något från de stora spelens blanka plast, men det tar längst tid att bygga.
- low poly: genre 4, målgrupp 4, sticker ut 2, bygga 3 = **13** – Förrenderade modeller från Blender-skripten ger 3D-känsla, men föremålen kan inte tippa fritt över hålkanten och kantiga former liknar det Hole.io redan visar.
- pixel: genre 2, målgrupp 2, sticker ut 5, bygga 4 = **13** – Ingen av de stora ser ut så och den går snabbt att rita, men fallet ner i hålet blir platt och publiken för hålspel väntar sig mjuk 3D.

## Så spelas det
- Mumsa visar beställningen, till exempel tio äpplen, fyra tunnor och ett marknadsstånd.
- Du drar med tummen och hålet glider under de minsta sakerna, som tippar och ramlar ner.
- Mätaren fylls och hålet växer, så att större saker får plats.
- Du väljer väg så att rätt saker sväljs i tid och låter klockorna som ger extra sekunder falla ner.
- Det sista stora föremålet vickar på kanten och faller med ett djupt plopp.
- Du får stjärnor och mynt och ser fynden landa i Mumsas grotta.
- Du bygger klart en del av ett rum och startar nästa bana.

## Kärnloop
- Läs beställningen
- Svälj små saker
- Väx till ett större hål
- Svälj det stora målet före tiden
- Inred Mumsas grotta med fynden

## Huvudskärmen (skiss)
```
+----------------------------+
|[Paus]  Tid 0:52   Bana 14  |
| Äpple 6/10  Tunna 1/4      |
| Storlek 2 [#####---]       |
|                            |
|   o o    [stånd]    /\     |
|  o o o              ||     |
|        .-----.    tunna    |
|  låda (  HÅL  )   tunna    |
|        '-----'             |
|   bänk      o o   [vagn]   |
|                            |
| [Magnet 2] [Större 1] [+10]|
+----------------------------+
```

## Progression
Sex världar med tjugo banor var: marknad, kök, trädgård, hamn, leksaksaffär och vinterstad. Varje värld ger föremål till ett eget rum i Mumsas grotta, och rummet visar som en skugga vad som fattas. Startskärmen visar nästa rumsdel med siffror, till exempel «12/15 stjärnor till Äppelköket», och hålets utseende låses upp längs vägen.

## Skäl att komma tillbaka
- Dagens beställning är en ny bana som är samma för alla, med topplista bland vänner.
- Mumsas grottor gräver fram mynt och ett fynd medan du är borta.
- Sällsynta guldföremål göms på banorna och fyller museets montrar, och en ny temavärld kommer med säsongen.

## Notiser
- Lokal: «Mumsa har grävt fram något som glittrar. Kom och titta!»
- Lokal: «Dagens beställning är här: hela fruktståndet, tack.»
- Server: «Din vän Noor svalde dagens marknad på 41 sekunder. Slå det!»

## Pengar och drivkrafter
**Kroken** (de första 30 sekunderna: vad får spelaren att börja och fastna): Spelaren drar med tummen och på två sekunder ramlar det första äpplet ner med ett plopp. Efter tjugo sekunder växer hålet, och tunnan som nyss fastnade på kanten tippar i. När hela marknadsståndet försvinner vill man direkt veta vad mer som går att svälja.

**Loopen** (kärnloopen och varför man spelar en runda till): En bana tar en till två minuter, och hålet går från litet till stort varje gång, så varje runda har sin egen uppbyggnad. När tiden tar slut visar spelet hur nära det var, till exempel «1 tunna kvar», och en ny väg kan räcka. Fynden bygger dessutom vidare på ett rum som nästan är klart.

**Återkomsten** (varför man kommer tillbaka i morgon): Dagens beställning är ny varje dag och har topplista bland vänner. Grottorna gräver fram mynt och ett fynd under natten, och de gömda guldföremålen lockar tillbaka till gamla banor. Säsongsvärldar, till exempel en vintermarknad, ger ett nytt rum varje gång.

**Så tjänar vi pengar** (köpen, priserna och modellen): Spelet är gratis och säljer Mumsas matsäck för 12 kr, Hjälplåda för 29 kr, Hålkanter för 39 kr, Större ryggsäck för 59 kr och Allt i grottan för 119 kr. Hjälplådan kan köpas flera gånger, medan resten är varaktiga köp. Det finns inga annonser och ingen spårning.

**Varför man köper** (vad som får spelaren att vilja köpa, och i vilket ögonblick köpet erbjuds): Hjälplådan visas när spelaren själv trycker på en magnet som är slut, bredvid vägen att få en gratis. Hålkanterna visas i garderoben när den första gratiskanten just har provats. Större ryggsäck visas när grottan blev full under natten och spelaren ser vad som inte fick plats.

**Längre fram med köp** (hur köpen tar spelaren längre fram utan att det blir orättvist): Hjälpmedlen gör en svår bana lättare, men de tjänas också in i dagens gåva och på banor med tre stjärnor. På dagens beställning är hjälpmedel avstängda, så topplistan är lika för alla. Alla världar öppnas med stjärnor, aldrig med pengar.

## Så får vi folk att betala
Spelet är gratis och säljer hjälpmedel, utseenden för hålet och ett samlat paket. Spelaren vill betala för att klara en bana som var mycket nära och för att hålet, som syns hela tiden, ska få en egen stil.

- Mumsas matsäck (12 kr): 3 magneter, 3 större hål, 3 tidsklockor och hålkanten Blomsterkrans – erbjuds: En gång efter att den första världens tionde bana är klar, tidigast i tredje passet, och gäller i 72 timmar
- Hjälplåda (29 kr): 10 av varje hjälpmedel – erbjuds: När spelaren trycker på ett hjälpmedel som är slut
- Hålkanter (39 kr): Åtta utseenden, bland annat munk, brunn, snögrop och rosenträdgård – erbjuds: I garderoben när den första gratiskanten låses upp
- Större ryggsäck (59 kr): Grottorna samlar i 12 timmar i stället för 4, och ett gratis hjälpmedel per dag, för alltid – erbjuds: I välkommen tillbaka-rutan när grottan är full
- Allt i grottan (119 kr): Hålkanter, Större ryggsäck och 25 av varje hjälpmedel – erbjuds: I butiken som bästa köp, från femte passet

Första erbjudandet: Efter bana tio och tidigast i tredje passet, aldrig direkt efter en förlust. Inga annonser och inga liv som tar slut, och varje bana är provspelad och går att klara utan hjälpmedel.

## Balansplan
Alla siffror ligger i `spel/js/balans.js`. Mätt med balansagenten 2026-12-24 (vanlig spelare, 20 minuter om dagen).

| Mål | Plan | Mätt |
|---|---|---|
| Första belöningen | inom 30 s | 14 s |
| Första uppgraderingen | inom 5 min | 45 s |
| Tid mellan köp för mynt | nio av tio inom 1–5 min | 4,4 min |
| Något nytt | varje dag i 14 dagar | 14 av 14 |
| Allt upplåst | tidigast dag 21 | dag 23 |
| Bortavaro | högst 2 gånger spelandet | 0,3 gånger |
| Den som köper | högst 2 gånger fortare | 1,2 gånger |
| Väntan | finns inte i spelet | inte aktuellt |

**Mynten går till:** uppgraderingar (5 sorter × 15), rumsdelar (48), putsa rum till guld (48), hjälpmedel och 15 sekunder till på en bana.

### Köpplan
| Köp | Svarar på | När det visas | Gratisvägen | Hur mycket fortare |
|---|---|---|---|---|
| Mumsas matsäck 12 kr | en första knuff och en egen kant | en gång efter bana 10, från pass 3, i 72 timmar | hjälpmedel i dagens gåva | 1,0 |
| Hjälplåda 29 kr | hjälpmedlen är slut | när spelaren trycker på ett slut hjälpmedel | gåvan, var sjätte bana med tre stjärnor, mynt | 1,0 |
| Hålkanter 39 kr | hålet ska få en egen stil | i garderoben | sju kanter med stjärnor | bara utseende |
| Större ryggsäck 59 kr | grottan blev full | i välkommen tillbaka-rutan | gräver i 4 timmar i stället för 12 | 1,2 |
| Allt i grottan 119 kr | allt på en gång | i butiken från pass 5 | allt ovan | 1,2 |

### Funktionsplan (vanlig spelare)
| Dag | Nytt |
|---|---|
| 1 | Marknaden, uppgraderingar, magnet, större hål, klockor, dagens beställning, kompisar, guldfynd, första rummet |
| 2 | Heta chilin, köket, badringen, veckans vändning, staplar |
| 3 | Veckans vändning på natten, igelkottar, museets första hylla, första rummet klart |
| 4 | Pizzakanten, kökets nattbanor, trädgården |
| 5 | Häckar, nycklar, kugghjulskanten |
| 6 | Regn, hamnen, dimma, veckans flykt |
| 7 | Hamnens djur, rullbandet, stjärnkanten |
| 8 | Storm, leksaksaffären, tåget |
| 9 | Studsbollar, jättebanor, kronan |
| 10 | Vinterstaden, is och snö |
| 11 | Norrsken, sjätte rummet klart |
| 12 | Första rummet i guld |
| 13 | Veckans raket |
| 14 | Andra rummet i guld |

**Dag 21 och framåt:** dagens beställning med kompisar, veckans vändning (fyra sorter), tre stjärnor på 120 banor, museets guldfynd och uppgraderingarnas sista steg.

## Stil
Grafikstil: **3D (three.js)** – 3D vann med 15 poäng mot 13 för både low poly och pixel, eftersom hela nöjet i ett hålspel är att se saker tippa och falla med riktig fysik. Det tar längre tid att bygga, men leksaksvärlden i målat trä och lera med mullvaden Mumsa ger ett eget utseende bland topp 10 utan att bryta mot vad spelarna väntar sig.

Riktig 3D med enkla, rundade leksaksmodeller i målat trä och lera, sedda snett uppifrån med mjuka skuggor. Marknadsstånd med randiga tak, äpplen, tunnor, vagnar, bänkar och små hus på varm sandfärgad mark. Hålet har en jordkant och Mumsa, en rund mullvad med gul hjälm och pannlampa, tittar upp i menyerna.

Palett: #3a2a35, #c98a54, #ffe8c4, #e8593c, #3fa796

## Ljud
Lekfull musik med pizzicato, klarinett och träslagverk som får fler instrument när hålet växer. Plopp i olika tonhöjd efter storlek, träskrammel, dova dunsar och ett nöjt mumlande från Mumsa.

## Motor
Three.js-grunden från Santa Surfer och Last Fire återanvänds, men hålet och den enkla tipp- och fallfysiken är nya

## Konkurrensen i App Store (App Store-data)
- Hole.io - Original Hole Game (Voodoo): 1974573 betyg, 4.6★, Free
- All in Hole: Black Hole Games (HOMA GAMES): 136080 betyg, 4.9★, Free
- Hole Em All: Black Hole Game (BRAINWORKS PUBLISHING PTE. LTD.): 50396 betyg, 4.9★, Free
- Hole Stars: Puzzle Game (Moon Active LTD): 43109 betyg, 4.9★, Free
- Hole It 3D (SUPERSONIC STUDIOS LTD): 41361 betyg, 4.7★, Free

## Risker
- Fallfysiken är ny för oss och måste provas först, eftersom hela spelet faller om den känns stel.
- Hundratals föremål samtidigt kan ge låg bildfrekvens i webbvyn, så instansiering och ett tak per bana behövs.
- Konkurrensen om sökorden är hård, så namnet och första skärmbilden måste sticka ut.

## Varför
Spelet förstås på en sekund och passar i korta filmklipp, och Mumsas grotta ger ett långsiktigt mål samtidigt som spelet är helt fritt från annonser.

Konceptsidan med bilder: tornet → Studio → Öppna sidan
