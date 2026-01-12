import { Construct } from "constructs";
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import { RemovalPolicy } from 'aws-cdk-lib';
import * as path from 'path';

export class FrontendConstruct extends Construct {
    public readonly bucket: s3.Bucket;
    public readonly websiteUrl: string;

    constructor(scope: Construct, id: string) {
        super(scope, id);

        // Create S3 bucket for static website hosting
        this.bucket = new s3.Bucket(this, 'FrontendBucket', {
            bucketName: 'elearning-frontend',
            websiteIndexDocument: 'index.html',
            websiteErrorDocument: 'index.html',
            publicReadAccess: true,
            blockPublicAccess: s3.BlockPublicAccess.BLOCK_ACLS,
            removalPolicy: RemovalPolicy.DESTROY,
            autoDeleteObjects: true,
        });

        // Deploy frontend build to S3
        new s3deploy.BucketDeployment(this, 'DeployFrontend', {
            sources: [s3deploy.Source.asset(path.join(__dirname, '..', '..', '..', 'frontend', 'build'))],
            destinationBucket: this.bucket,
        });

        this.websiteUrl = this.bucket.bucketWebsiteUrl;
    }
}
