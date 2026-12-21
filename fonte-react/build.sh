#!/bin/sh
# Gera landing.js e landing.css a partir de src/ (React + componentes da React Bits).
npx esbuild src/landing.jsx --bundle --format=esm --jsx=automatic --loader:.jsx=jsx \
  --define:process.env.NODE_ENV='"production"' --legal-comments=inline --outfile=dist/landing.js
