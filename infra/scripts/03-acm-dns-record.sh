#!/usr/bin/env bash
# Imprime el CNAME de validación del certificado ACM para crearlo en Cloudflare (DNS-only, nube gris).
source "$(dirname "$0")/_common.sh"
require_profile
DOMAIN="${DOMAIN_NAME:-minguitod.demo.lucianodlf.com.ar}"

info "Buscando el certificado de $DOMAIN en $REGION"
for _ in $(seq 1 30); do
  CERT_ARN="$(aws acm list-certificates --region "$REGION" \
    --query "CertificateSummaryList[?DomainName=='$DOMAIN'].CertificateArn | [0]" --output text)"
  if [[ -n "$CERT_ARN" && "$CERT_ARN" != "None" ]]; then
    RECORD="$(aws acm describe-certificate --certificate-arn "$CERT_ARN" --region "$REGION" \
      --query "Certificate.DomainValidationOptions[0].ResourceRecord.[Name,Value]" --output text)"
    STATUS="$(aws acm describe-certificate --certificate-arn "$CERT_ARN" --region "$REGION" --query Certificate.Status --output text)"
    if [[ -n "$RECORD" && "$RECORD" != "None"* ]]; then
      read -r NAME VALUE <<<"$RECORD"
      echo
      echo "Estado del certificado: $STATUS"
      echo "Crear en Cloudflare (DNS > Records > Add record):"
      echo "  Tipo:    CNAME"
      echo "  Nombre:  ${NAME%.}"
      echo "  Destino: ${VALUE%.}"
      echo "  Proxy:   DNS only (nube gris)"
      exit 0
    fi
  fi
  sleep 10
done
die "No apareció el certificado. ¿Está corriendo ./02-deploy-infra.sh?"
