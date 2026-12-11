#!/usr/bin/env bash
# Imprime (no ejecuta) los comandos `gh` para crear el environment `production` y sus variables
# a partir de los outputs del stack. Revisalos y corrélos vos.
source "$(dirname "$0")/_common.sh"
require_profile
REPO="${GITHUB_REPO:-lucianodlf/minguitod}"
cat <<CMDS
# 1) Environment production (sin secretos: OIDC no los necesita)
gh api -X PUT repos/$REPO/environments/production

# 2) Variables del environment
gh variable set AWS_ROLE_ARN --env production --repo $REPO --body "$(stack_output DeployRoleArn)"
gh variable set AWS_REGION --env production --repo $REPO --body "$REGION"
gh variable set S3_BUCKET --env production --repo $REPO --body "$(stack_output BucketName)"
gh variable set CLOUDFRONT_DISTRIBUTION_ID --env production --repo $REPO --body "$(stack_output DistributionId)"
gh variable set SITE_URL --env production --repo $REPO --body "https://${DOMAIN_NAME:-minguitod-demo.lucianodlf.com.ar}"

# 3) Activar releases automáticos (release-please)
gh variable set RELEASES_ENABLED --repo $REPO --body "true"
# y en Settings > Actions > General: "Allow GitHub Actions to create and approve pull requests"
CMDS
