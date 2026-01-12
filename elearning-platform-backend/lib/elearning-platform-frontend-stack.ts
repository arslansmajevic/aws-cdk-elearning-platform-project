import * as cdk from 'aws-cdk-lib/core';
import { Construct } from 'constructs';
import { FrontendConstruct } from './frontend/frontendConstruct';

export class ElearningPlatformFrontendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Frontend hosting with S3
    const frontendConstruct = new FrontendConstruct(this, 'FrontendHosting');
    
    new cdk.CfnOutput(this, 'FrontendUrl', {
      value: frontendConstruct.websiteUrl,
      description: 'The URL of the frontend application',
    });
  }
}
