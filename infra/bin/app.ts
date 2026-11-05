#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { SiteStack, readSiteConfig } from '../lib/site-stack';

const app = new cdk.App();

// Un solo stack en us-east-1: ACM para CloudFront exige esa región; Budget e IAM son globales.
// La cuenta la toma el CLI del perfil activo (CDK_DEFAULT_ACCOUNT); synth funciona sin credenciales.
new SiteStack(app, 'MinguitodSite', {
  env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: 'us-east-1' },
  description: 'MinguitoD: sitio estatico S3 + CloudFront, Budget y rol OIDC de GitHub Actions',
  config: readSiteConfig(app),
});
