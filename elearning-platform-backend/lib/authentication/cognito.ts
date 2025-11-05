import { UserPool, UserPoolClient } from "aws-cdk-lib/aws-cognito";
import { Construct } from "constructs";

export class CognitoAuth extends Construct {

    public readonly userPool: UserPool;
    public readonly userPoolClient: UserPoolClient;

    constructor(scope: Construct, id: string) {
        super(scope, id);
        
        this.userPool = new UserPool(this, 'UserPool', {
            selfSignUpEnabled: true,
            signInAliases: { username: true, email: true },
        });

        this.userPoolClient = new UserPoolClient(this, 'UserPoolClient', {
            userPool: this.userPool,
        });
    }
}
