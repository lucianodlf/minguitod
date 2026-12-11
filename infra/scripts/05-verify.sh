#!/usr/bin/env bash
# Chequeos HTTP públicos (no requiere credenciales).
set -euo pipefail
BASE="${1:-https://minguitod-demo.lucianodlf.com.ar}"
fail=0
check() {
  local path="$1" expect="$2"
  local code
  code="$(curl -s -o /dev/null -w '%{http_code}' "$BASE$path")"
  if [[ "$code" == "$expect" ]]; then echo "ok   $code $path"; else echo "FAIL $code $path (esperado $expect)"; fail=1; fi
}
check / 200
check /settings/ 200
check /settings 200
check /manifest.webmanifest 200
check /sw.js 200
check /no-existe/ 404
echo "Headers de seguridad:"
curl -sI "$BASE/" | grep -iE 'strict-transport-security|x-content-type-options|x-frame-options' || { echo "FAIL faltan headers"; fail=1; }
curl -s "$BASE/version.json" && echo
exit $fail
