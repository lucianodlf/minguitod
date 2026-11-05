#!/usr/bin/env bash
# Build estático y publicación en S3 + invalidación de CloudFront (lo mismo que hace deploy.yml).
source "$(dirname "$0")/_common.sh"
require_profile

BUCKET="$(stack_output BucketName)"
DIST_ID="$(stack_output DistributionId)"
[[ -n "$BUCKET" && "$BUCKET" != "None" ]] || die "No encuentro el stack $STACK_NAME. Corré ./02-deploy-infra.sh primero."

cd "$ROOT_DIR"
pnpm install --frozen-lockfile
pnpm build
[[ -f out/index.html ]] || die "El build no generó out/index.html"
VERSION="$(git describe --tags --always --dirty 2>/dev/null || echo dev)"
printf '{"version":"%s"}\n' "$VERSION" > out/version.json

confirm "Publicar $VERSION en s3://$BUCKET e invalidar $DIST_ID?"
info "Assets con hash (inmutables)"
aws s3 sync out/_next/static "s3://$BUCKET/_next/static" --cache-control "public,max-age=31536000,immutable"
info "HTML, service worker y resto (revalidan siempre)"
aws s3 sync out/ "s3://$BUCKET" --delete --exclude "_next/static/*" --cache-control "public,max-age=0,must-revalidate"
info "Invalidación"
aws cloudfront create-invalidation --distribution-id "$DIST_ID" --paths "/*" --query Invalidation.Id --output text
