#!/usr/bin/env bash
# Put the newest CyberKit and BreachKit pages live on this server. cheatingkit-pages.timer runs it every 2 minutes.
# It changes nothing unless a merge published new pages and all of them arrived whole. The start page goes last, and older
# files stay, so somebody who has the page open keeps it working. The pages from before are in <kit>/web.previous.
set -euo pipefail

from=${PAGES_FROM:-https://github.com/matthewdonsemail-lab/cheatingkit/releases/download/pages}
data=${PAGES_DATA:-/data}
state=$data/pages
mkdir -p "$state"
exec 9> "$state/lock"
flock -n 9 || exit 0

sum=$(curl -fsSL -m 30 "$from/pages.sha256") || { echo 'no answer; nothing changed'; exit 0; }
[ "$sum" != "$(cat "$state/current" 2> /dev/null)" ] || exit 0

next=$(mktemp -d "$state/next.XXXXXX")
trap 'rm -rf "$next"' EXIT
curl -fsSL -m 120 -o "$next/pages.tar.gz" "$from/pages.tar.gz"
(cd "$next" && echo "$sum" | sha256sum -c --quiet) || { echo 'the download does not match yet; trying again later'; exit 0; }
tar -xzf "$next/pages.tar.gz" -C "$next" --no-same-owner
chmod -R u=rwX,go=rX "$next"

for kit in cyberkit breachkit; do
  [ -d "$data/$kit/web" ] || { echo "$data/$kit/web is missing; nothing changed"; exit 1; }
  grep -q '<h1' "$next/$kit/index.html" || { echo "$kit has an empty start page; nothing changed"; exit 1; }
  for file in $(grep -oE 'assets/[^"]+\.(js|css)' "$next/$kit/index.html"); do
    [ -s "$next/$kit/$file" ] || { echo "$kit misses $file; nothing changed"; exit 1; }
  done
done

for kit in cyberkit breachkit; do
  web=$data/$kit/web
  rm -rf "$web.previous"
  cp -a "$web" "$web.previous"
  mv "$next/$kit/index.html" "$next/$kit.html"
  cp -r "$next/$kit/assets" "$web/"
  cp -r "$next/$kit/." "$web/"
  cp "$next/$kit.html" "$web/.index.new"
  mv "$web/.index.new" "$web/index.html"
done
echo "$sum" > "$state/current"
echo "live: $(cat "$next/commit")"
