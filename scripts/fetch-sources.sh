#!/bin/sh
# Downloads the exact library versions this comparison audits, without running any install scripts,
# prints their npm checksums, and checks react-native-deck-swiper's npm files against its GitHub tag.
# Nothing is fetched from rn-swiper-list's GitHub repository (see SOURCES.md).
set -eu
out=${1:-./sources}
mkdir -p "$out" && cd "$out"
for pkg in react-native-deck-swiper@2.0.19 rn-swiper-list@3.0.0; do
  npm pack "$pkg" --ignore-scripts --json | node -e 'const d=JSON.parse(require("fs").readFileSync(0))[0]; console.log(d.filename, d.integrity)'
done
for t in *.tgz; do mkdir -p "${t%.tgz}" && tar -xzf "$t" -C "${t%.tgz}"; done
sha=ecfc88b423130cba393f2439471f545155efbfb9 # tag 2.0.19
for f in Swiper.js index.js index.d.ts styles.js; do
  curl -sf "https://raw.githubusercontent.com/webraptor/react-native-deck-swiper/$sha/$f" -o "github-$f"
  if cmp -s "github-$f" "react-native-deck-swiper-2.0.19/package/$f"; then echo "$f: npm = GitHub"; else echo "$f: DIFFERS"; fi
done
