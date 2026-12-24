# Varianten för bygget i WSL (kopierat från heroes-tycoon/ios-linux 2026-12-20, som kom från mobilfabriken).
# Hole Game: Gobble Town har bara en variant.
#   . ios-linux/variant.sh [gobble]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut-<APPNAMN>/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-gobble}
case "$VARIANT" in
  gobble) APPNAMN=GobbleTown; BUNDLE=io.eightbitcat.gobbletown; APPID=6851404605; NAMN="Hole Game: Gobble Town"; SCHEMA=gobbletown ;;
  *) echo "okänd variant «$VARIANT» (gobble)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
