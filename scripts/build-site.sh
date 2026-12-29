#!/usr/bin/env bash
set -euo pipefail

# Future Champs full editorial publication bundle.
# Publishes ONLY verified public routes and static assets; excludes backend, context, wiki, and content-studio.
rm -rf dist
mkdir -p dist/assets

cp index.html dist/index.html
cp 404.html dist/404.html
cp robots.txt dist/robots.txt
cp sitemap.xml dist/sitemap.xml
cp assets/future-champs.css dist/assets/future-champs.css
cp assets/future-champs-motion.js dist/assets/future-champs-motion.js
cp assets/future-champs-watch.js dist/assets/future-champs-watch.js
cp assets/future-champs-round8.svg dist/assets/future-champs-round8.svg
if [ -d assets/founder ]; then
  cp -R assets/founder dist/assets/founder
fi
if [ -d assets/story ]; then
  cp -R assets/story dist/assets/story
fi
if [ -d assets/fonts ]; then
  cp -R assets/fonts dist/assets/fonts
fi
if [ -d assets/brand ]; then
  cp -R assets/brand dist/assets/brand
fi
if [ -d assets/gyms ]; then
  cp -R assets/gyms dist/assets/gyms
fi
if [ -d assets/watch ]; then
  cp -R assets/watch dist/assets/watch
fi
if [ -d assets/editorial ]; then
  cp -R assets/editorial dist/assets/editorial
fi

for dir in blog watch fighters gyms-and-corners coaches founder our-story events about get-involved; do
  cp -R "$dir" "dist/$dir"
done

# Safety assertions: private/governance directories must never ship to public CDN
for forbidden in backend 00_CONTEXT content-studio wiki docs research strategy; do
  test ! -e "dist/$forbidden"
done

echo "Future Champs public bundle ready:"
find dist -type f | sort
