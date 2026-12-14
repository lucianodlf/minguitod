import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import * as budgets from 'aws-cdk-lib/aws-budgets';
import * as iam from 'aws-cdk-lib/aws-iam';

export interface SiteConfig {
  /** Subdominio servido por CloudFront (DNS en Cloudflare). Vacío = solo `*.cloudfront.net`. */
  domainName: string;
  /** `owner@ownerId/repo@repoId` autorizado (el repo usa `sub` inmutable: `gh api repos/OWNER/REPO/actions/oidc/customization/sub`). */
  githubRepo: string;
  /** Environment de GitHub Actions autorizado (condición `sub`). */
  githubEnvironment: string;
  /** Email que recibe las alertas del Budget. Vacío = sin Budget. */
  budgetEmail: string;
  /** Límite mensual del Budget en USD. */
  budgetLimitUsd: number;
  /** ARN de un proveedor OIDC de GitHub ya existente en la cuenta (AWS admite uno por URL). */
  existingOidcProviderArn: string;
}

/** Lee la configuración del context de `cdk.json` (sobreescribible con `-c clave=valor`). */
export function readSiteConfig(scope: Construct): SiteConfig {
  const ctx = (key: string, fallback = ''): string => {
    const value = scope.node.tryGetContext(key);
    return value === undefined || value === null ? fallback : String(value);
  };
  return {
    domainName: ctx('domainName'),
    githubRepo: ctx('githubRepo', 'lucianodlf@25226996/minguitod@1437745830'),
    githubEnvironment: ctx('githubEnvironment', 'production'),
    budgetEmail: ctx('budgetEmail'),
    budgetLimitUsd: Number(ctx('budgetLimitUsd', '1')),
    existingOidcProviderArn: ctx('existingOidcProviderArn'),
  };
}

const GITHUB_OIDC_URL = 'https://token.actions.githubusercontent.com';

/**
 * CloudFront Function (viewer-request): resuelve `index.html` en subrutas del export estático
 * de Next (`trailingSlash: true`). `/settings` y `/settings/` sirven `/settings/index.html`.
 */
export const INDEX_REWRITE_CODE = `
function handler(event) {
  var request = event.request;
  var uri = request.uri;
  if (uri.endsWith('/')) {
    request.uri = uri + 'index.html';
  } else if (uri.lastIndexOf('.') < uri.lastIndexOf('/') + 1) {
    request.uri = uri + '/index.html';
  }
  return request;
}
`.trim();

export interface SiteStackProps extends cdk.StackProps {
  config: SiteConfig;
}

export class SiteStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: SiteStackProps) {
    super(scope, id, props);
    const { config } = props;

    // --- Bucket privado: solo CloudFront (OAC) lee --------------------------------------
    const bucket = new s3.Bucket(this, 'SiteBucket', {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      objectOwnership: s3.ObjectOwnership.BUCKET_OWNER_ENFORCED,
      // Demo descartable, pero sin custom resource que vacíe el bucket: borrar el stack
      // con objetos dentro falla a propósito (hay que vaciarlo a mano).
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: false,
    });

    const indexRewrite = new cloudfront.Function(this, 'IndexRewrite', {
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      comment: 'Resuelve index.html en subrutas del export estatico',
      code: cloudfront.FunctionCode.fromInline(INDEX_REWRITE_CODE),
    });

    // --- Certificado (solo si hay dominio propio) ----------------------------------------
    // Sin hosted zone: la validación DNS se resuelve con un CNAME en Cloudflare (DNS-only).
    const certificate = config.domainName
      ? new acm.Certificate(this, 'SiteCertificate', {
          domainName: config.domainName,
          validation: acm.CertificateValidation.fromDns(),
        })
      : undefined;

    const distribution = new cloudfront.Distribution(this, 'SiteDistribution', {
      comment: 'MinguitoD',
      defaultRootObject: 'index.html',
      priceClass: cloudfront.PriceClass.PRICE_CLASS_100,
      httpVersion: cloudfront.HttpVersion.HTTP2_AND_3,
      minimumProtocolVersion: cloudfront.SecurityPolicyProtocol.TLS_V1_2_2021,
      domainNames: config.domainName ? [config.domainName] : undefined,
      certificate,
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(bucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
        responseHeadersPolicy: cloudfront.ResponseHeadersPolicy.SECURITY_HEADERS,
        compress: true,
        functionAssociations: [{ function: indexRewrite, eventType: cloudfront.FunctionEventType.VIEWER_REQUEST }],
      },
      errorResponses: [
        // Con OAC, un objeto inexistente responde 403: se sirve la 404 de Next.
        { httpStatus: 403, responseHttpStatus: 404, responsePagePath: '/404.html', ttl: cdk.Duration.minutes(5) },
        { httpStatus: 404, responseHttpStatus: 404, responsePagePath: '/404.html', ttl: cdk.Duration.minutes(5) },
      ],
    });

    // --- Budget mensual con alertas por email ---------------------------------------------
    if (config.budgetEmail) {
      const subscribers = [{ subscriptionType: 'EMAIL', address: config.budgetEmail }];
      new budgets.CfnBudget(this, 'MonthlyBudget', {
        budget: {
          budgetName: 'minguitod-monthly',
          budgetType: 'COST',
          timeUnit: 'MONTHLY',
          budgetLimit: { amount: config.budgetLimitUsd, unit: 'USD' },
        },
        notificationsWithSubscribers: [
          {
            notification: { notificationType: 'ACTUAL', comparisonOperator: 'GREATER_THAN', threshold: 80, thresholdType: 'PERCENTAGE' },
            subscribers,
          },
          {
            notification: { notificationType: 'FORECASTED', comparisonOperator: 'GREATER_THAN', threshold: 100, thresholdType: 'PERCENTAGE' },
            subscribers,
          },
        ],
      });
    }

    // --- Rol de deploy para GitHub Actions (OIDC, sin access keys) -----------------------
    const provider = config.existingOidcProviderArn
      ? iam.OidcProviderNative.fromOidcProviderArn(this, 'GithubOidc', config.existingOidcProviderArn)
      : new iam.OidcProviderNative(this, 'GithubOidc', { url: GITHUB_OIDC_URL, clientIds: ['sts.amazonaws.com'] });

    const deployRole = new iam.Role(this, 'GithubDeployRole', {
      description: `Deploy de ${config.githubRepo} (environment ${config.githubEnvironment}) a S3 + CloudFront`,
      maxSessionDuration: cdk.Duration.hours(1),
      assumedBy: new iam.OpenIdConnectPrincipal(provider, {
        StringEquals: {
          'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com',
          'token.actions.githubusercontent.com:sub': `repo:${config.githubRepo}:environment:${config.githubEnvironment}`,
        },
      }),
    });
    bucket.grantReadWrite(deployRole);
    bucket.grantDelete(deployRole);
    distribution.grantCreateInvalidation(deployRole);

    // --- Outputs (los consumen el README, los scripts y las variables de GitHub) ---------
    new cdk.CfnOutput(this, 'BucketName', { value: bucket.bucketName });
    new cdk.CfnOutput(this, 'DistributionId', { value: distribution.distributionId });
    new cdk.CfnOutput(this, 'DistributionDomainName', { value: distribution.distributionDomainName });
    new cdk.CfnOutput(this, 'DeployRoleArn', { value: deployRole.roleArn });
    if (certificate) new cdk.CfnOutput(this, 'CertificateArn', { value: certificate.certificateArn });
  }
}
