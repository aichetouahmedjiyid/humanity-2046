#!/bin/sh
set -eu
cd "$(dirname "$0")"
# Les options de compilation (par exemple --compiler=ldc2) vont à DUB.
dub test "$@"
dub build "$@"
npm ci
npm run check
npm run build
