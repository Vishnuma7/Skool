#!/usr/bin/env bash
# Robust chunked render (Video 3, Windows + macOS): video in chunks (muted, with retries) + one audio pass, then lossless concat + mux.
# usage: ./tools_render.sh <scale> <crf> <out_raw.mp4> [concurrency]
set -e
cd "$(dirname "$0")"
SCALE=$1; CRF=$2; OUT=$3; CONC=${4:-5}
COMP=V10
TOTAL=$(npx tsx -e "import {TOTAL_FRAMES} from './src/timeline'; console.log(TOTAL_FRAMES)")
CH=${CH:-4000}; DIR=work/chunks_$(basename "$OUT" .mp4); mkdir -p "$DIR" "$(dirname "$OUT")"
COMMON=(--scale=$SCALE --concurrency=$CONC --offthreadvideo-cache-size-in-bytes=${CACHE:-1500000000} --log=warn)
PCOMMON=(--scale=$SCALE --concurrency=${PCONC:-$CONC} --offthreadvideo-cache-size-in-bytes=${PCACHE:-${CACHE:-1500000000}} --log=warn)   # pieces (fallback) can run lighter
# a part counts as done only if it opens and has the expected frame count (a killed render can leave a broken file, 8 Dec)
ok() { [ -s "$1" ] && [ "$(bin/ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 "$1" 2>/dev/null | tr -d ',')" = "$2" ]; }
if [ ! -s "$DIR/audio.wav" ]; then npx remotion render $COMP "$DIR/audio.wav" --codec=wav --log=warn; fi
i=0; : > "$DIR/list.txt"
for ((a=0; a<TOTAL; a+=CH)); do
  b=$(( a+CH-1 < TOTAL-1 ? a+CH-1 : TOTAL-1 )); f=v_$(printf %03d $i).mp4
  if ! ok "$DIR/$f" $((b-a+1)); then
    rm -f "$DIR/$f"
    for try in 1 2; do
      echo "chunk $i frames $a-$b (try $try)"
      if npx remotion render $COMP "$DIR/$f" --frames=$a-$b --muted --codec=h264 --crf=$CRF --x264-preset=medium "${COMMON[@]}"; then break; fi
      rm -f "$DIR/$f"
    done
    if ! ok "$DIR/$f" $((b-a+1)); then   # Remotion's frame extractor can fail deep into a long chunk; smaller pieces avoid it
      SUB=${SUB:-500}; : > "$DIR/sub_$i.txt"
      for ((c=a; c<=b; c+=SUB)); do
        d=$(( c+SUB-1 < b ? c+SUB-1 : b )); g=s_${i}_$c.mp4
        for try in 1 2; do
          ok "$DIR/$g" $((d-c+1)) && break
          echo "chunk $i piece $c-$d (try $try)"
          npx remotion render $COMP "$DIR/$g" --frames=$c-$d --muted --codec=h264 --crf=$CRF --x264-preset=medium "${PCOMMON[@]}" && break
          rm -f "$DIR/$g"
        done
        if ! ok "$DIR/$g" $((d-c+1)); then   # last resort: 25-frame micro-pieces, one tab (never the <Video> tag: it shivers, review 8 Dec)
          : > "$DIR/m_${i}_$c.txt"
          for ((m=c; m<=d; m+=25)); do
            e=$(( m+24 < d ? m+24 : d )); h=m_${i}_$m.mp4
            for t2 in 1 2 3 4; do
              ok "$DIR/$h" $((e-m+1)) && break
              echo "chunk $i micro $m-$e (try $t2)"
              npx remotion render $COMP "$DIR/$h" --frames=$m-$e --muted --codec=h264 --crf=$CRF --x264-preset=medium --scale=$SCALE --concurrency=1 --offthreadvideo-cache-size-in-bytes=400000000 --log=warn && break
              rm -f "$DIR/$h"; [ $t2 = 4 ] && { echo "chunk $i micro $m failed"; exit 1; }
            done
            echo "file '$h'" >> "$DIR/m_${i}_$c.txt"
          done
          bin/ffmpeg -v error -y -f concat -safe 0 -i "$DIR/m_${i}_$c.txt" -c copy "$DIR/$g"
        fi
        echo "file '$g'" >> "$DIR/sub_$i.txt"
      done
      bin/ffmpeg -v error -y -f concat -safe 0 -i "$DIR/sub_$i.txt" -c copy "$DIR/$f"
      ok "$DIR/$f" $((b-a+1)) || { echo "chunk $i joined with wrong frame count"; exit 1; }
    fi
  fi
  echo "file '$f'" >> "$DIR/list.txt"; i=$((i+1))   # relative to list.txt (native ffmpeg can't read /d/... paths)
done
bin/ffmpeg -v error -y -f concat -safe 0 -i "$DIR/list.txt" -i "$DIR/audio.wav" -map 0:v -map 1:a -c:v copy -ac 2 -c:a aac -b:a 320k -movflags +faststart "$OUT"
bin/ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
echo "rendered -> $OUT"
