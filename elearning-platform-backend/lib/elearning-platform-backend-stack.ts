import * as cdk from 'aws-cdk-lib/core';
import { Construct } from 'constructs';
import { AuthenticationConstruct } from './authentication/cognitoConstruct';
import { APIGatewayConstruct } from './api/apiConstruct';
import { GeneratorConstruct } from './generator/generatorConstruct';
import { CoordinatorConstruct } from './coordinator/coordinatorConstruct';
import { EvaluatorConstruct } from './evaluator/evaluatorConstruct';
import { StatisticsConstruct } from './statistics/statisticsConstruct';
import { WatcherConstruct } from './watcher/watcherConstruct';
import { DatabaseConstruct } from './database/databaseConstruct';

export class ElearningPlatformBackendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);
    
    const authenticationConstruct = new AuthenticationConstruct(this, 'BackendAuthentication');
    const generatorConstruct = new GeneratorConstruct(this, 'GeneratorConstruct');
    const evaluatorConstruct = new EvaluatorConstruct(this, 'EvaluatorConstruct');
    const statisticsConstruct = new StatisticsConstruct(this, 'StatisticsConstruct');
    const watcherConstruct = new WatcherConstruct(
      this, 
      'WatcherConstruct',
      [
        generatorConstruct.additionTopic,
        generatorConstruct.multiplicationTopic,
        generatorConstruct.derivativesTopic
      ]
    );
    const coordinatorConstruct = new CoordinatorConstruct(
      this, 
      'CoordinatorConstruct',
      [
        evaluatorConstruct.additionTopic, 
        evaluatorConstruct.multiplicationTopic, 
        evaluatorConstruct.derivativesTopic]
    );
    const apiConstruct = new APIGatewayConstruct(
      this, 
      'BackendAPIGateway', 
      [
        generatorConstruct.additionTopic,
        generatorConstruct.multiplicationTopic,
        generatorConstruct.derivativesTopic
      ],
      [
        { function: coordinatorConstruct.exerciseLambda, method: 'GET', resourcePath: 'exercise' },
        { function: coordinatorConstruct.solutionLambda, method: 'POST', resourcePath: 'solution' },
        { function: statisticsConstruct.statisticsLambda, method: 'GET', resourcePath: 'profile' },
        { function: generatorConstruct.generateExerciseLambda, method: 'POST', resourcePath: 'generate' },
        { function: authenticationConstruct.uploadImageLambda, method: 'POST', resourcePath: 'image' },
        { function: authenticationConstruct.getImageLambda, method: 'GET', resourcePath: 'image' }
      ]
    );

    const databaseConstruct = new DatabaseConstruct(
      this, 
      'DatabaseConstruct',
      [ 
        generatorConstruct.additionLambda,
        generatorConstruct.multiplicationLambda,
        generatorConstruct.derivativesLambda
      ]
    );

    new cdk.CfnOutput(this, 'ApiUrl', {
      value: apiConstruct.api.url, // Print the full URL for the /hello endpoint
      description: 'The URL of the API Gateway endpoint',
    });

    new cdk.CfnOutput(this, 'UserPoolId', {
      value: authenticationConstruct.userPool.userPoolId,
      description: 'The ID of the Cognito User Pool',
    });

    new cdk.CfnOutput(this, 'UserPoolClientId', {
      value: authenticationConstruct.userPoolClient.userPoolClientId,
      description: 'The ID of the Cognito User Pool Client',
    });
    
  }
}
