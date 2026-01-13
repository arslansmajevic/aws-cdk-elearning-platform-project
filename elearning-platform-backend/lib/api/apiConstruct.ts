import { AuthorizationType, CognitoUserPoolsAuthorizer, LambdaIntegration, RestApi } from "aws-cdk-lib/aws-apigateway";
import { Role, ServicePrincipal } from "aws-cdk-lib/aws-iam";
import { Function } from "aws-cdk-lib/aws-lambda";
import { Topic } from "aws-cdk-lib/aws-sns";
import { Construct } from "constructs";

export class APIGatewayConstruct extends Construct {
    public readonly apiId: string;
    public readonly api: RestApi;

    constructor(
        scope: Construct, 
        id: string, 
        topics: Topic[],
        lambdaFunctions: { function: Function, method: string, resourcePath: string, jwtRequired?: boolean }[],
        authorizer: CognitoUserPoolsAuthorizer
    ) {
        super(scope, id);

        this.api = new RestApi(this, 'ElearningPlatformAPI', {
            restApiName: 'Elearning Platform Backend API',
            description: 'API for Elearning platform backend',
            deployOptions: {
                stageName: 'prod',
            },
            defaultCorsPreflightOptions: {
                allowOrigins: ['*'],
                allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
                allowHeaders: ['Content-Type', 'Authorization'],
                allowCredentials: false,
            },
        });

        //Give our gateway permissions to interact with SNS
        let apigwSnsRole = new Role(this, 'DefaultLambdaHanderRole', {
            assumedBy: new ServicePrincipal('apigateway.amazonaws.com')
        });

        for (let topic of topics) {
            topic.grantPublish(apigwSnsRole);
        }

        const resourcesByPath: { [path: string]: any } = {};

        for (let lambdaFunction of lambdaFunctions) {

            let resource = resourcesByPath[lambdaFunction.resourcePath];
            if (!resource) {
                resource = this.api.root.addResource(lambdaFunction.resourcePath);
                resourcesByPath[lambdaFunction.resourcePath] = resource;
            }

            const methodOptions = lambdaFunction.jwtRequired ? {
                authorizer: authorizer,
                authorizationType: AuthorizationType.COGNITO,
            } : undefined;

            // add method (GET, POST, ...) on same route
            resource.addMethod(
                lambdaFunction.method, 
                new LambdaIntegration(lambdaFunction.function),
                methodOptions
            );
        }

        this.apiId = this.api.restApiId;
    }
}