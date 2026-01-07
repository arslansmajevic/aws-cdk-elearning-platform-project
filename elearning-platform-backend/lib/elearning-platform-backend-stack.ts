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
  
    
    const databaseConstruct = new DatabaseConstruct(
      this,
      'DatabaseConstruct'
    );

    const generatorConstruct = new GeneratorConstruct(
      this, 
      'GeneratorConstruct', 
      databaseConstruct.dynamoTable
    );

    new cdk.CfnOutput(this, 'GeneratorAdditionTopic', {
      value: generatorConstruct.additionTopic.topicArn,
      description: 'The ARN of the Addition Topic',
    });

    new cdk.CfnOutput(this, 'GeneratorMultiplicationTopic', {
      value: generatorConstruct.multiplicationTopic.topicArn,
      description: 'The ARN of the Multiplication Topic',
    });

    new cdk.CfnOutput(this, 'GeneratorDerivativesTopic', {
      value: generatorConstruct.derivativesTopic.topicArn,
      description: 'The ARN of the Derivatives Topic',
    });
    
    const evaluatorConstruct = new EvaluatorConstruct(
      this, 
      'EvaluatorConstruct', 
      databaseConstruct.dynamoTable
    );
    const statisticsConstruct = new StatisticsConstruct(
      this, 
      'StatisticsConstruct', 
      databaseConstruct.dynamoTable
    );
    const watcherConstruct = new WatcherConstruct(
      this, 
      'WatcherConstruct',
      [
        generatorConstruct.additionTopic,
        generatorConstruct.multiplicationTopic,
        generatorConstruct.derivativesTopic
      ],
      databaseConstruct.dynamoTable
    );
    const coordinatorConstruct = new CoordinatorConstruct(
      this, 
      'CoordinatorConstruct',
      [
        evaluatorConstruct.additionTopic, 
        evaluatorConstruct.multiplicationTopic, 
        evaluatorConstruct.derivativesTopic
      ],
      databaseConstruct.dynamoTable
    );
    const authenticationConstruct = new AuthenticationConstruct(this, 'BackendAuthentication', generatorConstruct.generateExerciseLambda);
    
    const jwtRequriedFlag = true;

    const apiConstruct = new APIGatewayConstruct(
      this, 
      'BackendAPIGateway', 
      [
        generatorConstruct.additionTopic,
        generatorConstruct.multiplicationTopic,
        generatorConstruct.derivativesTopic
      ],
      [
        { function: coordinatorConstruct.exerciseLambda, method: 'GET', resourcePath: 'exercise', jwtRequired: jwtRequriedFlag },
        { function: coordinatorConstruct.solutionLambda, method: 'POST', resourcePath: 'solution', jwtRequired: jwtRequriedFlag },
        { function: statisticsConstruct.statisticsLambda, method: 'GET', resourcePath: 'profile', jwtRequired: jwtRequriedFlag },
        // { function: generatorConstruct.generateExerciseLambda, method: 'POST', resourcePath: 'generate' },
        { function: authenticationConstruct.uploadImageLambda, method: 'POST', resourcePath: 'image', jwtRequired: jwtRequriedFlag },
        { function: authenticationConstruct.getImageLambda, method: 'GET', resourcePath: 'image', jwtRequired: jwtRequriedFlag },
        { function: authenticationConstruct.registerLambda, method: 'POST', resourcePath: 'register' },
        { function: authenticationConstruct.loginLambda, method: 'POST', resourcePath: 'login' },
        { function: authenticationConstruct.refreshTokenLambda, method: 'POST', resourcePath: 'refresh' },
        { function: authenticationConstruct.listUsersLambda, method: 'GET', resourcePath: 'users', jwtRequired: jwtRequriedFlag },
        { function: statisticsConstruct.statisticsLambda, method: 'GET', resourcePath: 'statistics', jwtRequired: jwtRequriedFlag }
      ],
      authenticationConstruct.authorizer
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
