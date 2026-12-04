#!/bin/sh
set -eu
cd "$(dirname "$0")"
dub test
dub build
npm run check
npm run build
