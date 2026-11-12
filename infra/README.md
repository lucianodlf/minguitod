# infra — MinguitoD en AWS

Proyecto AWS CDK v2 (TypeScript) independiente de la app (su propio `package.json` y `pnpm-lock.yaml`).
Un stack, `MinguitodSite`, en `us-east-1`: S3 privado + CloudFront (OAC, función `IndexRewrite`, headers de seguridad), certificado ACM, AWS Budget y rol OIDC para GitHub Actions.

```bash
pnpm install
pnpm test     # aserciones sobre la plantilla (no necesita credenciales)
pnpm synth    # genera cdk.out/ (no necesita credenciales)
```

Configuración en `cdk.json` (`context`): `domainName`, `githubRepo`, `githubEnvironment`, `budgetEmail`, `budgetLimitUsd`, `existingOidcProviderArn`. Se sobreescribe con `-c clave=valor` (los scripts lo hacen desde variables de entorno).

Deploy paso a paso: [`docs/deploy-aws.md`](../docs/deploy-aws.md). Scripts en `scripts/` (numerados en orden; `00` y `05` son de solo lectura).
