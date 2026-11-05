#!/usr/bin/env bash
# Chequeos de solo lectura antes de tocar la cuenta. No crea ni modifica nada.
source "$(dirname "$0")/_common.sh"

require_cmd aws "Instalá AWS CLI v2: https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html"
require_cmd node "Instalá Node 22 (ver .nvmrc)."
require_cmd pnpm "corepack enable && corepack prepare pnpm@10.30.2 --activate"
require_profile

info "Identidad del perfil '$AWS_PROFILE'"
ARN="$(aws sts get-caller-identity --query Arn --output text)" || die "No hay sesión. Corré: aws login --profile $AWS_PROFILE (o aws sso login)."
echo "    $ARN"
if [[ "$ARN" == *":root" ]]; then
  echo "    ATENCION: estás autenticado como root. Creá un usuario de IAM Identity Center con permisos"
  echo "    de administrador y usalo para el deploy (docs/deploy-aws.md, paso 1)."
fi

info "Cuenta y región"
echo "    cuenta: $(account_id)  región: $REGION"

info "Proveedor OIDC de GitHub existente (AWS admite uno por URL)"
OIDC="$(aws iam list-open-id-connect-providers --query "OpenIDConnectProviderList[?contains(Arn, 'token.actions.githubusercontent.com')].Arn" --output text)"
if [[ -n "$OIDC" && "$OIDC" != "None" ]]; then
  echo "    Ya existe: $OIDC"
  echo "    Usalo en el deploy: export EXISTING_OIDC_PROVIDER_ARN=$OIDC"
else
  echo "    No existe: el stack lo crea."
fi

info "Bootstrap de CDK en $REGION"
if aws cloudformation describe-stacks --stack-name CDKToolkit --region "$REGION" >/dev/null 2>&1; then
  echo "    CDKToolkit presente."
else
  echo "    Falta. Siguiente paso: ./01-bootstrap.sh"
fi

info "Stack $STACK_NAME"
if aws cloudformation describe-stacks --stack-name "$STACK_NAME" --region "$REGION" >/dev/null 2>&1; then
  echo "    Desplegado. Outputs:"
  aws cloudformation describe-stacks --stack-name "$STACK_NAME" --region "$REGION" \
    --query "Stacks[0].Outputs[].[OutputKey,OutputValue]" --output text | sed 's/^/      /'
else
  echo "    No desplegado todavía."
fi
