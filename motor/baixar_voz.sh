#!/usr/bin/env bash
# Baixa vozes neurais grátis (Piper). Uso: ./baixar_voz.sh [pt en es]
set -e
cd "$(dirname "$0")"
mkdir -p vozes
HF="https://huggingface.co/rhasspy/piper-voices/resolve/main"
for l in ${@:-pt}; do
  case $l in
    pt) v=pt_BR-faber-medium; p=pt/pt_BR/faber/medium ;;
    en) v=en_US-lessac-medium; p=en/en_US/lessac/medium ;;
    es) v=es_MX-claude-high; p=es/es_MX/claude/high ;;
    *) echo "idioma sem voz: $l"; continue ;;
  esac
  [ -f vozes/$v.onnx ] || curl -fsL -o vozes/$v.onnx "$HF/$p/$v.onnx"
  [ -f vozes/$v.onnx.json ] || curl -fsL -o vozes/$v.onnx.json "$HF/$p/$v.onnx.json"
  echo "voz $l pronta: $v"
done
