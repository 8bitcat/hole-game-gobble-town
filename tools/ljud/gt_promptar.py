"""Hole Game: Gobble Town: promptarna till effekterna (Stable Audio Open). Används av gen_gt_sfx.py och gt_valj.py."""
F = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled, noise hiss, reverb tail"
M = "low quality, speech, voice, talking, singing, vocals, choir, distorted, muffled, out of tune"
R = "low quality, music, melody, singing, words, distorted, muffled, noise hiss, scary, horror, scream"
LJUD = {
    "plopp1": ("One tiny cute mouth pop, a small round object dropping into a hole, short bright bubble plop, close up, isolated", 1, F),
    "plopp2": ("One round hollow plop, a wooden ball dropping into a deep clay jar, short, close up foley, isolated", 1, F),
    "plopp3": ("One deep heavy hollow gulp thump, a big wooden object falling into a deep earth pit, low round boom plop, isolated", 2, F),
    "duns": ("One dull wooden thud, a small wooden crate tipping over onto dirt ground, short dry foley, isolated", 1, F),
    "skrammel": ("Wooden toy blocks and planks tumbling down and rattling together briefly, close up foley, isolated", 2, F),
    "vaxer": ("Rising pizzicato strings and wood xylophone run, four quick ascending notes, playful power up, video game, isolated", 2, M),
    "klick": ("A single soft knock on a small hollow wood block, tiny, crisp, close up, isolated", 1, F),
    "mynt": ("Two small coins clinking together once, bright short metal clink, close up foley, isolated", 1, F),
    "gava": ("A wooden box lid creaking open, then a warm rising glockenspiel sparkle, video game, isolated", 2, M),
    "fanfar": ("Short proud toy marching band fanfare, clarinet, pizzicato and glockenspiel, quick happy rising melody ending on a bright major chord, video game win", 3, M),
    "klocka": ("A small brass alarm clock bell ringing once, two bright short dings, close up foley, isolated", 1, F),
    "nys": ("One small cute cartoon animal sneeze, short high achoo, close up, isolated", 1, R),
    "mums": ("A cute small cartoon mole happily munching and humming yum yum, short low cozy mumbling, close up, isolated", 2, R),
    "nyckel": ("An old iron key turning in a wooden chest lock, one short click and clunk, close up foley, isolated", 1, F),
    "stjarna": ("One bright glockenspiel note with a tiny sparkle, clean short bell, video game star, isolated", 1, M),
    "oj": ("Two soft descending clarinet notes, a gentle funny try again sound, short, video game, isolated", 2, M),
    "kop": ("Three quick rising marimba notes with a small wood shaker, short cheerful purchase chime, video game, isolated", 2, M),
    "bygg": ("Three quick light hammer taps on wood, then a small dirt puff, close up foley, isolated", 2, F),
    "magnet": ("A soft humming wobbling magnetic whoosh rising in pitch, short, cartoon, isolated", 2, F),
    "tick": ("One single dry tick of a wooden metronome, very short, close up, isolated", 1, F),
}
