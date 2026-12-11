#!/usr/bin/env sh
# Imprime las notas de un release: los commits desde el tag anterior hasta el dado.
# Uso: .github/release-notes.sh v1.2.3
set -eu

TAG="$1"
PREV=$(git describe --tags --abbrev=0 "$TAG^" 2>/dev/null || true)
RANGE=${PREV:+$PREV..}$TAG
REPO="https://github.com/FacturaAPI/ruc"
VERSION=${TAG#v}

echo "## Cambios"
echo
# Omite los commits de `npm version`, cuyo asunto es solo el número de versión.
git log --no-merges --pretty="- %s (%h)" "$RANGE" | grep -vE '^- v?[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.]+)? \(' || echo "- Sin cambios de código."
echo
echo "## Instalación"
echo
echo '```sh'
echo "pnpm add @factura-api/ruc@$VERSION"
echo '```'
echo
echo "Paquete: https://www.npmjs.com/package/@factura-api/ruc/v/$VERSION"
if [ -n "$PREV" ]; then
  echo
  echo "**Comparar:** $REPO/compare/$PREV...$TAG"
fi
