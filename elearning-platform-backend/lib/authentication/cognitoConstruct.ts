import { RemovalPolicy } from "aws-cdk-lib";
import { UserPool, UserPoolClient } from "aws-cdk-lib/aws-cognito";
import { Code, Function, Runtime } from "aws-cdk-lib/aws-lambda";
import { Bucket } from "aws-cdk-lib/aws-s3";
import { Construct } from "constructs";

export class AuthenticationConstruct extends Construct {

    public readonly userPool: UserPool;
    public readonly userPoolClient: UserPoolClient;
    public readonly userS3Bucket: Bucket;
    public readonly uploadImageLambda: Function;
    public readonly getImageLambda: Function;

    constructor(scope: Construct, id: string) {
        super(scope, id);
        
        this.uploadImageLambda = new Function(this, 'UploadImageLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'uploadImage.handler',
            code: Code.fromAsset('lib/authentication')
        });

        this.getImageLambda = new Function(this, 'GetImageLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'getImage.handler',
            code: Code.fromAsset('lib/authentication')
        });

        this.userPool = new UserPool(this, 'UserPool', {
            selfSignUpEnabled: true,
            signInAliases: { username: true, email: true },
            standardAttributes: {
                givenName: { required: true, mutable: true },
                familyName: { required: true, mutable: true }
            },
            passwordPolicy: {
                minLength: 6,
                requireLowercase: true
            }
        });

        this.userPoolClient = new UserPoolClient(this, 'UserPoolClient', {
            userPool: this.userPool,
            generateSecret: false,
            authFlows: {
                userSrp: true,
                userPassword: true
            }
        });

        this.userS3Bucket = new Bucket(this, 'UserImagesBucket', {
            removalPolicy: RemovalPolicy.DESTROY, 
            publicReadAccess: false
        });
    }
}
