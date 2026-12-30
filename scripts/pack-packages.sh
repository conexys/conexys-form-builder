#!/usr/bin/env bash
# Empaqueta los tres paquetes publicables en ./tarballs con `pnpm pack` (resuelve workspace:*).
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf tarballs
mkdir -p tarballs

pnpm --filter @conexys/form-builder-schema pack --pack-destination "$PWD/tarballs"
pnpm --filter @conexys/form-builder-core pack --pack-destination "$PWD/tarballs"
pnpm --filter @conexys/form-builder pack --pack-destination "$PWD/tarballs"

ls -lh tarballs
