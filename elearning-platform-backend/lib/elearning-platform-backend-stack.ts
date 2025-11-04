import { LambdaIntegration, RestApi } from 'aws-cdk-lib/aws-apigateway';
import { Code, Function, Runtime } from 'aws-cdk-lib/aws-lambda';
import * as cdk from 'aws-cdk-lib/core';
import { Construct } from 'constructs';

// import * as sqs from 'aws-cdk-lib/aws-sqs';

export class ElearningPlatformBackendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // The code that defines your stack goes here

    // example resource
    // const queue = new sqs.Queue(this, 'ElearningPlatformBackendQueue', {
    //   visibilityTimeout: cdk.Duration.seconds(300)
    // });

    const helloLambda = new Function(this, 'HelloWorldFunction', {
      runtime: Runtime.PYTHON_3_12,
      handler: 'main.lambda_handler',
      code: Code.fromAsset('lambda/hello-world')
    });

    // Create an API Gateway REST API and connect it to the Lambda function
    const api = new RestApi(this, 'ElearningPlatformAPI', {
      restApiName: 'Elearning Platform Backend API',
      description: 'API for Elearning platform backend',
    });

    // Define a resource and method for the Lambda
    const hello = api.root.addResource('hello'); // `/hello` endpoint
    hello.addMethod('GET', new LambdaIntegration(helloLambda)); // Lambda integration for GET method
    
    // Output the API URL to the console
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.urlForPath('/hello'), // Print the full URL for the /hello endpoint
      description: 'The URL of the API Gateway endpoint',
    });
  }
}
