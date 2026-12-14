#!/usr/bin/env bash
# Muestra el diff y despliega el stack del sitio. Mientras CloudFormation espera el certificado,
# corré ./03-acm-dns-record.sh en otra terminal y creá el CNAME en Cloudflare.
source "$(dirname "$0")/_common.sh"
require_profile

CONTEXT=()
[[ -n "${BUDGET_EMAIL:-}" ]] && CONTEXT+=(-c "budgetEmail=$BUDGET_EMAIL")
[[ -n "${EXISTING_OIDC_PROVIDER_ARN:-}" ]] && CONTEXT+=(-c "existingOidcProviderArn=$EXISTING_OIDC_PROVIDER_ARN")
[[ -n "${DOMAIN_NAME+x}" ]] && CONTEXT+=(-c "domainName=$DOMAIN_NAME")
[[ -n "${BUDGET_EMAIL:-}" ]] || echo "AVISO: sin BUDGET_EMAIL no se crea el Budget (export BUDGET_EMAIL=tu@email)."

cd "$INFRA_DIR"
pnpm install --frozen-lockfile
pnpm test
info "Cambios que se van a aplicar"
pnpm cdk diff "${CONTEXT[@]}" || true
confirm "¿Desplegar $STACK_NAME en $REGION?"
pnpm cdk deploy "$STACK_NAME" "${CONTEXT[@]}" --require-approval broadening
# Los outputs se leen del stack ya desplegado: --outputs-file de CDK deja el archivo vacío en un run sin cambios.
aws cloudformation describe-stacks --stack-name "$STACK_NAME" --region "$REGION" \
  --query "Stacks[0].Outputs" --output json > "$INFRA_DIR/cdk-outputs.json"
info "Listo. Outputs guardados en infra/cdk-outputs.json (no se versiona)."
