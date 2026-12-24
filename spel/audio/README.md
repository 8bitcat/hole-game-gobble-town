# Ljud i Hole Game: Gobble Town

Effekterna och musiken är gjorda med vår lokala AI på grafikkortet: **Stable Audio Open 1.0** för effekterna och **ACE-Step v1 3.5B** för musiken. Inget är köpt, stock eller från molnet.

Varje effekt genererades i tre varianter och varje låt i två. Den bästa valdes på mått (ingen tystnad, rätt längd, inga klipp, sömmen i slingan). Effekterna är trimmade, jämnade till ungefär samma ljudstyrka och kodade som mono AAC 96 kbit/s; musiken är stereo AAC 128 kbit/s, klippt där ackorden och takten liknar början och korsövertonad, så att den går att loopa. Inga toppar över -1 dBFS.

`manifest.json` listar filerna (relativa sökvägar).

## Musik (music/)

| Fil | Längd | Prompt |
|---|---|---|
| music/grotta.m4a | 68.8 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a playful toy town puzzle game, high quality, cozy underground burrow theme, 84 bpm, warm solo clarinet melody, soft pizzicato strings, music box, gentle upright bass, brushed percussion, homely, content, seamless loop, F major |
| music/bana1.m4a | 76.2 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a playful toy town puzzle game, high quality, bouncy mischievous tiptoe tune, 118 bpm, pizzicato strings lead, clarinet answers, wood blocks, marimba, light tuba bass, curious and cheeky, building energy, seamless loop, D major |
| music/bana2.m4a | 72.5 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a playful toy town puzzle game, high quality, lively toy parade groove, 126 bpm, marimba and xylophone lead, pizzicato strings, bassoon bass line, hand claps, snare brushes, whistling flute, cheerful and busy, seamless loop, G major |

## Effekter (sfx/)

| Fil | Längd | Prompt |
|---|---|---|
| sfx/plopp1.m4a | 0.07 s | One tiny cute mouth pop, a small round object dropping into a hole, short bright bubble plop, close up, isolated |
| sfx/plopp2.m4a | 0.50 s | One round hollow plop, a wooden ball dropping into a deep clay jar, short, close up foley, isolated |
| sfx/plopp3.m4a | 0.19 s | One deep heavy hollow gulp thump, a big wooden object falling into a deep earth pit, low round boom plop, isolated |
| sfx/duns.m4a | 0.08 s | One dull wooden thud, a small wooden crate tipping over onto dirt ground, short dry foley, isolated |
| sfx/skrammel.m4a | 1.20 s | Wooden toy blocks and planks tumbling down and rattling together briefly, close up foley, isolated |
| sfx/vaxer.m4a | 1.15 s | Rising pizzicato strings and wood xylophone run, four quick ascending notes, playful power up, video game, isolated |
| sfx/klick.m4a | 0.07 s | A single soft knock on a small hollow wood block, tiny, crisp, close up, isolated |
| sfx/mynt.m4a | 0.47 s | Two small coins clinking together once, bright short metal clink, close up foley, isolated |
| sfx/gava.m4a | 1.22 s | A wooden box lid creaking open, then a warm rising glockenspiel sparkle, video game, isolated |
| sfx/fanfar.m4a | 1.67 s | Short proud toy marching band fanfare, clarinet, pizzicato and glockenspiel, quick happy rising melody ending on a bright major chord, video game win |
| sfx/klocka.m4a | 0.80 s | A small brass alarm clock bell ringing once, two bright short dings, close up foley, isolated |
| sfx/nys.m4a | 0.41 s | One small cute cartoon animal sneeze, short high achoo, close up, isolated |
| sfx/mums.m4a | 0.61 s | A cute small cartoon mole happily munching and humming yum yum, short low cozy mumbling, close up, isolated |
| sfx/nyckel.m4a | 0.43 s | An old iron key turning in a wooden chest lock, one short click and clunk, close up foley, isolated |
| sfx/stjarna.m4a | 0.66 s | One bright glockenspiel note with a tiny sparkle, clean short bell, video game star, isolated |
| sfx/oj.m4a | 1.20 s | Two soft descending clarinet notes, a gentle funny try again sound, short, video game, isolated |
| sfx/kop.m4a | 0.64 s | Three quick rising marimba notes with a small wood shaker, short cheerful purchase chime, video game, isolated |
| sfx/bygg.m4a | 1.40 s | Three quick light hammer taps on wood, then a small dirt puff, close up foley, isolated |
| sfx/magnet.m4a | 0.86 s | A soft humming wobbling magnetic whoosh rising in pitch, short, cartoon, isolated |
| sfx/tick.m4a | 0.08 s | One single dry tick of a wooden metronome, very short, close up, isolated |

Skripten ligger i `tools/ljud/` (se `tools/ljud/README.md`).
