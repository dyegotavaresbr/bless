#!/bin/sh
# Gera o index.html para a Hostinger, onde o site fica na raiz (e não em /facil/).
# Uso: sh site/facil/hostinger-index.sh > /caminho/index.html
sed 's#/facil/#/#g' "$(dirname "$0")/index.html"
