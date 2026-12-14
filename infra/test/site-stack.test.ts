import * as cdk from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { INDEX_REWRITE_CODE, SiteStack, type SiteConfig } from '../lib/site-stack';

const baseConfig: SiteConfig = {
  domainName: 'minguitod.demo.example.com',
  githubRepo: 'owner@1/repo@2',
  githubEnvironment: 'production',
  budgetEmail: 'alertas@example.com',
  budgetLimitUsd: 1,
  existingOidcProviderArn: '',
};

function synth(config: Partial<SiteConfig> = {}) {
  const app = new cdk.App();
  const stack = new SiteStack(app, 'Test', {
    env: { account: '111111111111', region: 'us-east-1' },
    config: { ...baseConfig, ...config },
  });
  return Template.fromStack(stack);
}

describe('SiteStack', () => {
  const template = synth();

  it('keeps the bucket fully private and TLS-only', () => {
    template.hasResourceProperties('AWS::S3::Bucket', {
      PublicAccessBlockConfiguration: {
        BlockPublicAcls: true,
        BlockPublicPolicy: true,
        IgnorePublicAcls: true,
        RestrictPublicBuckets: true,
      },
    });
    template.hasResourceProperties('AWS::S3::BucketPolicy', {
      PolicyDocument: {
        Statement: Match.arrayWith([
          Match.objectLike({ Effect: 'Deny', Condition: { Bool: { 'aws:SecureTransport': 'false' } } }),
        ]),
      },
    });
  });

  it('serves through CloudFront with OAC, the index rewrite and the custom domain', () => {
    template.resourceCountIs('AWS::CloudFront::OriginAccessControl', 1);
    template.hasResourceProperties('AWS::CloudFront::Distribution', {
      DistributionConfig: Match.objectLike({
        Aliases: ['minguitod.demo.example.com'],
        DefaultRootObject: 'index.html',
        DefaultCacheBehavior: Match.objectLike({
          ViewerProtocolPolicy: 'redirect-to-https',
          FunctionAssociations: [Match.objectLike({ EventType: 'viewer-request' })],
        }),
        CustomErrorResponses: Match.arrayWith([Match.objectLike({ ErrorCode: 403, ResponseCode: 404, ResponsePagePath: '/404.html' })]),
      }),
    });
    template.hasResourceProperties('AWS::CertificateManager::Certificate', {
      DomainName: 'minguitod.demo.example.com',
      ValidationMethod: 'DNS',
    });
  });

  it('creates a 1 USD monthly budget with email alerts', () => {
    template.hasResourceProperties('AWS::Budgets::Budget', {
      Budget: { BudgetLimit: { Amount: 1, Unit: 'USD' }, BudgetType: 'COST', TimeUnit: 'MONTHLY' },
      NotificationsWithSubscribers: Match.arrayWith([
        Match.objectLike({ Subscribers: [{ SubscriptionType: 'EMAIL', Address: 'alertas@example.com' }] }),
      ]),
    });
  });

  it('limits the OIDC role to the repo environment', () => {
    template.hasResourceProperties('AWS::IAM::Role', {
      AssumeRolePolicyDocument: {
        Statement: [
          Match.objectLike({
            Action: 'sts:AssumeRoleWithWebIdentity',
            Condition: {
              StringEquals: {
                'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com',
                'token.actions.githubusercontent.com:sub': 'repo:owner@1/repo@2:environment:production',
              },
            },
          }),
        ],
      },
    });
    template.hasResourceProperties('AWS::IAM::Policy', {
      PolicyDocument: {
        Statement: Match.arrayWith([Match.objectLike({ Action: 'cloudfront:CreateInvalidation' })]),
      },
    });
  });

  it('works without custom domain, budget or new OIDC provider', () => {
    const minimal = synth({
      domainName: '',
      budgetEmail: '',
      existingOidcProviderArn: 'arn:aws:iam::111111111111:oidc-provider/token.actions.githubusercontent.com',
    });
    minimal.resourceCountIs('AWS::CertificateManager::Certificate', 0);
    minimal.resourceCountIs('AWS::Budgets::Budget', 0);
    minimal.resourceCountIs('AWS::IAM::OIDCProvider', 0);
  });
});

describe('index rewrite function', () => {
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  const handler = new Function(`${INDEX_REWRITE_CODE}; return handler;`)() as (e: unknown) => { uri: string };
  const rewrite = (uri: string) => handler({ request: { uri } }).uri;

  it('appends index.html to directories and extensionless paths', () => {
    expect(rewrite('/')).toBe('/index.html');
    expect(rewrite('/settings/')).toBe('/settings/index.html');
    expect(rewrite('/settings')).toBe('/settings/index.html');
  });

  it('leaves files untouched', () => {
    expect(rewrite('/_next/static/chunks/a.js')).toBe('/_next/static/chunks/a.js');
    expect(rewrite('/manifest.webmanifest')).toBe('/manifest.webmanifest');
  });
});
