#!/usr/bin/env bash
# Bootstrap de CDK (una vez por cuenta y región): crea el stack CDKToolkit (bucket de assets y roles).
source "$(dirname "$0")/_common.sh"
require_profile
ACCOUNT="$(account_id)"
confirm "Se va a crear el stack CDKToolkit en aws://$ACCOUNT/$REGION. ¿Continuar?"
cd "$INFRA_DIR"
pnpm install --frozen-lockfile
pnpm cdk bootstrap "aws://$ACCOUNT/$REGION"
