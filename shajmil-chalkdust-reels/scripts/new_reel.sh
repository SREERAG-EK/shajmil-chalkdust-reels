#!/bin/bash
# new_reel.sh <reel-folder> [voice.mp3] [port]
# Copies the storybook template into <reel-folder>, embeds the voice MP3 as audio.js,
# and prints the spoken-phrase timings you map captions and shots onto.
set -e
DIR="$1"; MP3="$2"; PORT="${3:-8770}"
[ -z "$DIR" ] && { echo "usage: new_reel.sh <reel-folder> [voice.mp3] [port]"; exit 1; }
HERE="$(cd "$(dirname "$0")" && pwd)"; TPL="$HERE/../assets/template"
mkdir -p "$DIR"
for f in engine.js library.js face2.js style.js player.js sfx.js index.html serve.rb gallery.html; do cp "$TPL/$f" "$DIR/"; done
[ -f "$DIR/story.js" ] || cp "$TPL/story.js" "$DIR/story.js"
[ -f "$DIR/audio.js" ] || cp "$TPL/audio.js" "$DIR/audio.js"
echo "Template ready in $DIR  (serve: ruby $DIR/serve.rb $PORT  →  http://127.0.0.1:$PORT)"
[ -z "$MP3" ] && exit 0
printf 'window.AUDIO_B64="' > "$DIR/audio.js"; base64 < "$MP3" | tr -d '\n' >> "$DIR/audio.js"; printf '";\n' >> "$DIR/audio.js"
WAV="$DIR/.voice16k.wav"
if command -v afconvert >/dev/null; then afconvert -f WAVE -d LEI16@16000 -c 1 "$MP3" "$WAV"
elif command -v ffmpeg >/dev/null; then ffmpeg -loglevel error -y -i "$MP3" -ac 1 -ar 16000 -c:a pcm_s16le "$WAV"
else echo "Need afconvert (macOS) or ffmpeg to read the MP3 timings."; exit 1; fi
if command -v afinfo >/dev/null; then afinfo "$MP3" | grep -i duration; fi
echo "Spoken phrases (start - end in seconds):"
perl "$HERE/seg.pl" "$WAV" 25
