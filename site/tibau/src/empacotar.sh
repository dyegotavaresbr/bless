#!/bin/bash
# empacota o tour 3D (src/tour.js + three r158) em js/tour.js; precisa de esbuild e three@0.158.0 em $NM (node_modules)
NM=${NM:-/tmp/claude-0/s/896661208227/scratchpad/tb/node_modules}
cd "$(dirname "$0")/.."
NODE_PATH=$NM "$NM/.bin/esbuild" src/tour.js --bundle --format=esm --minify --target=es2020 --legal-comments=none \
  --banner:js='/* Tibau Paradise, tour 3D. three.js r158 (MIT, Copyright 2010-2023 three.js authors) */' --outfile=js/tour.js
