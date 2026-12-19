#!/usr/bin/env bash
# Transcode the demo recordings into web-friendly H.264 files plus poster images.
# Usage: bash showcase/build_media.sh [source_dir]   (default: ~/Videos)
# Re-running skips files that already exist; delete docs/media/<name>.mp4 to rebuild.
set -euo pipefail
SRC="${1:-$HOME/Videos}"
OUT="$(cd "$(dirname "$0")" && pwd)/docs/media"
mkdir -p "$OUT"

# name | source file | crop filter ("-" = none) | poster time (s)
# Phone clips were recorded vertically inside a 16:9 frame; crop away the black bars.
JOBS=(
  "pyramid_screen|搭积木.mp4|-|40"
  "pyramid_phone|build3.mp4|crop=474:1056:688:0|60"
  "pyramid_phone2|build.mp4|crop=590:1050:630:0|55"
  "stack_screen|叠高积木.mp4|-|30"
  "stack_phone|cubs.mp4|crop=594:1050:628:0|80"
  "pick_screen|pick.mp4|-|60"
  "pick_phone|pick2.mp4|-|50"
  "toilet_screen|toilet.mp4|-|40"
  "toilet_phone|toilet2.mp4|-|40"
  "counter_screen|taimian.mp4|-|25"
  "counter_phone|wipe.mp4|-|18"
  "tea_phone|tea.mp4|crop=590:1050:630:0|12"
  "gamepad_screen|control1.mp4|-|80"
  "gamepad_phone|control2.mp4|crop=594:1056:628:0|120"
  "interact_screen|inter.mp4|-|100"
  "interact_phone|inter2.mp4|crop=594:1056:628:0|75"
)

for job in "${JOBS[@]}"; do
  IFS='|' read -r name file crop poster <<<"$job"
  in="$SRC/$file"
  [[ -f "$in" ]] || { echo "skip (missing): $in"; continue; }
  if [[ "$crop" == "-" ]]; then
    vf="scale=1280:-2:flags=lanczos,fps=30"
  else
    vf="$crop,scale=-2:960:flags=lanczos,fps=30"
  fi
  if [[ ! -f "$OUT/$name.mp4" ]]; then
    echo "encode $file -> $name.mp4"
    ffmpeg -v error -y -i "$in" -vf "$vf" -c:v libx264 -preset medium -crf 20 \
      -pix_fmt yuv420p -profile:v high -c:a aac -b:a 96k -ac 2 \
      -movflags +faststart "$OUT/$name.tmp.mp4"
    mv "$OUT/$name.tmp.mp4" "$OUT/$name.mp4"
  fi
  if [[ ! -f "$OUT/$name.jpg" ]]; then
    ffmpeg -v error -y -ss "$poster" -i "$in" -frames:v 1 -vf "${vf%,fps=30}" -q:v 4 "$OUT/$name.jpg"
  fi
done
echo "done -> $OUT"
du -sh "$OUT"
