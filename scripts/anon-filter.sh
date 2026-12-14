#!/usr/bin/env bash
# Filtro git clean/smudge: el repo guarda marcadores (<AWS_ACCOUNT_ID>) y la copia local los valores reales.
# Los pares viven en .env.anonymize (ignorado por git), una línea por par: <MARCADOR>=valor
# Activación (una vez por clon), desde la raíz:
#   git config filter.anon.clean 'scripts/anon-filter.sh clean'
#   git config filter.anon.smudge 'scripts/anon-filter.sh smudge'
#   git config filter.anon.required true
set -euo pipefail
mode=${1:?uso: anon-filter.sh clean|smudge}
env_file=.env.anonymize

if [[ ! -f $env_file ]]; then
  # clean sin valores podría commitear datos reales: falla y git aborta el add (filter.anon.required).
  [[ $mode == smudge ]] && exec cat
  echo "anon-filter: falta $env_file" >&2; exit 1
fi

args=()
while IFS= read -r line || [[ -n $line ]]; do
  [[ -z $line || $line == \#* ]] && continue
  if [[ ! $line =~ ^(<[A-Z0-9_]+>)=([A-Za-z0-9._-]+)$ ]]; then
    echo "anon-filter: línea inválida en $env_file: $line" >&2; exit 1
  fi
  tag=${BASH_REMATCH[1]} value=${BASH_REMATCH[2]//./\\.}
  case $mode in
    clean) args+=(-e "s|$value|$tag|g") ;;
    smudge) args+=(-e "s|$tag|${BASH_REMATCH[2]}|g") ;;
    *) echo "anon-filter: modo inválido $mode" >&2; exit 1 ;;
  esac
done < "$env_file"

if (( ${#args[@]} )); then exec sed "${args[@]}"; else exec cat; fi
