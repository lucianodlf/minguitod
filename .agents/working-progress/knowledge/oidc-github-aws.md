# OIDC GitHub Actions a AWS (base de conocimiento)

**Fecha:** 2026-12-13
**Uso en el proyecto:** deploy del sitio estático desde GitHub Actions sin access keys (ver `docs/deploy-aws.md` paso 6 y `infra/lib/site-stack.ts:142`).

## Qué es

OIDC (OpenID Connect) es un mecanismo de federación de identidades: un workflow de GitHub Actions se autentica en AWS con credenciales temporales, sin guardar credenciales de AWS de larga duración en los secretos del repositorio.

## Piezas en AWS (CloudFormation/CDK)

- **Proveedor de identidad:** IAM registra GitHub como proveedor OIDC con la URL `https://token.actions.githubusercontent.com` y la audiencia `sts.amazonaws.com`. En CloudFormation es el recurso `AWS::IAM::OIDCProvider`.
- **Rol de IAM:** su política de confianza permite que los workflows autorizados lo asuman con `sts:AssumeRoleWithWebIdentity`. El rol necesita permisos para ejecutar el deploy (en este proyecto: S3 e invalidación de CloudFront).
- **Restricción de acceso:** limitar la condición `token.actions.githubusercontent.com:sub` a organización, repositorio y rama o environment concretos. Sin esa restricción, workflows de otras organizaciones o repos podrían asumir roles asociados al proveedor OIDC de GitHub.

## Flujo de deploy

1. GitHub Actions inicia el workflow y obtiene un token OIDC.
2. El workflow asume el rol de AWS con ese token.
3. Con las credenciales temporales del rol despliega o actualiza los recursos (stack o archivos del sitio).

Ventaja principal: se reemplazan credenciales permanentes por temporales y se limita exactamente qué repos y ramas pueden iniciar deploys.

## Cómo lo aplica MinguitoD

- Condición `aud` = `sts.amazonaws.com` y condición `sub` = `repo:<repo>:environment:<environment>` (`infra/lib/site-stack.ts:152`). Solo el environment `production` puede asumir el rol.
- AWS admite un solo proveedor OIDC por URL en la cuenta: si ya existe, se pasa `EXISTING_OIDC_PROVIDER_ARN` (`infra/lib/site-stack.ts:143`, `docs/deploy-aws.md`).
- Trampa: con `use_immutable_subject: true` en el repo, el `sub` del token usa IDs inmutables (`lucianodlf@<id>/minguitod@<id>`) y la condición con el nombre no coincide: `AssumeRoleWithWebIdentity` falla. `githubRepo` de `infra/cdk.json` lleva los IDs y cambiarlo exige redeploy de la infra ([007]).
- Las variables del environment (`AWS_ROLE_ARN`, `AWS_REGION`, `S3_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`, `SITE_URL`) no son secretos.

## Referencias

- GitHub, configurar OIDC en AWS: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws
- GitHub, concepto de OpenID Connect en Actions: https://docs.github.com/en/actions/concepts/security/openid-connect
- AWS IAM, crear un proveedor de identidad OIDC: https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_create_oidc.html
- CloudFormation, `AWS::IAM::OIDCProvider`: https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-resource-iam-oidcprovider.html
- Action oficial para asumir el rol: https://github.com/aws-actions/configure-aws-credentials

## Referencias complementarias (verificadas, HTTP 200 y título coincidente)

- AWS IAM, crear un rol para federación OIDC (incluye trust policies de ejemplo para GitHub Actions y buenas prácticas para asegurar roles OIDC de GitHub): https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html
- Amazon EKS, crear un proveedor OIDC de IAM para el clúster (la URL sale de `cluster.identity.oidc.issuer`): https://docs.aws.amazon.com/eks/latest/userguide/enable-iam-roles-for-service-accounts.html
- Amazon EC2, `OidcOptions` (campos `issuer`, `authorizationEndpoint`, `tokenEndpoint`, `userInfoEndpoint`): https://docs.aws.amazon.com/AWSEC2/latest/APIReference/API_OidcOptions.html
- IAM Identity Center, `RegisterClient` (`issuerUrl` = URL del portal de acceso AWS, `sso_oidc_start_url`): https://docs.aws.amazon.com/singlesignon/latest/OIDCAPIReference/API_RegisterClient.html

## Qué es "la OIDC URL" según el servicio

Es la URL del issuer del proveedor de identidad; su valor depende del servicio:

- **GitHub Actions (este proyecto):** `https://token.actions.githubusercontent.com`.
- **Amazon EKS:** `aws eks describe-cluster --name $cluster_name --query "cluster.identity.oidc.issuer" --output text`; se usa para crear o verificar el IAM OIDC provider del clúster.
- **IAM Identity Center:** la URL del portal de acceso de AWS (`https://<app_id>.awsapps.com/start`) como `sso_oidc_start_url`, usada como `issuerUrl` en `RegisterClient`.
- **Otros proveedores OIDC:** el campo `issuer` contiene la URL del proveedor.

## Fuentes citadas sin URL (no registradas)

No se pudo verificar su URL exacta, por eso no están enlazadas: "OIDC - Amazon EKS", ejemplo de bootstrap de pipeline con AWS SAM y OIDC de GitHub, y el patrón de Service Catalog con GitHub Actions y OIDC (portafolios de VPC), además de la guía de "Application Observability for AWS GitHub Action".

Nota: el texto original traía marcadores de cita [1] a [4] sin URLs; los enlaces de arriba se verificaron (HTTP 200) pero no se mapearon uno a uno a esas citas.
