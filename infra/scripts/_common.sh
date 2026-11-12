#!/usr/bin/env bash
# Funciones compartidas por los scripts de deploy. No ejecuta nada contra AWS por sí mismo.
set -euo pipefail

INFRA_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ROOT_DIR="$(cd "$INFRA_DIR/.." && pwd)"
STACK_NAME="MinguitodSite"
REGION="us-east-1"

die() { echo "ERROR: $*" >&2; exit 1; }
info() { echo "==> $*"; }

require_cmd() {
  command -v "$1" >/dev/null 2>&1 || die "Falta '$1' en el PATH. $2"
}

# El perfil es obligatorio y explícito: nunca se usa el default por accidente.
require_profile() {
  [[ -n "${AWS_PROFILE:-}" ]] || die "Definí AWS_PROFILE (por ejemplo: export AWS_PROFILE=minguitod). Ver docs/deploy-aws.md."
  export AWS_REGION="$REGION"
}

confirm() {
  local prompt="$1"
  if [[ "${YES:-}" == "1" ]]; then return 0; fi
  read -r -p "$prompt [s/N] " answer
  [[ "$answer" =~ ^[sSyY]$ ]] || die "Cancelado."
}

account_id() {
  aws sts get-caller-identity --query Account --output text
}

stack_output() {
  aws cloudformation describe-stacks --stack-name "$STACK_NAME" --region "$REGION" \
    --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text
}
