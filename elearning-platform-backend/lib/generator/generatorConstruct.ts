import { Duration } from "aws-cdk-lib";
import { Table } from "aws-cdk-lib/aws-dynamodb";
import { Code, Function, Runtime } from "aws-cdk-lib/aws-lambda";
import { SqsEventSource } from "aws-cdk-lib/aws-lambda-event-sources";
import { Topic } from "aws-cdk-lib/aws-sns";
import { SqsSubscription } from "aws-cdk-lib/aws-sns-subscriptions";
import { Queue } from "aws-cdk-lib/aws-sqs";
import { Construct } from "constructs";

export class GeneratorConstruct extends Construct {
    
    public readonly additionTopic: Topic;
    public readonly multiplicationTopic: Topic;
    public readonly derivativesTopic: Topic;

    public readonly additionQueue: Queue;
    public readonly multiplicationQueue: Queue;
    public readonly derivativesQueue: Queue;

    public readonly additionLambda: Function;
    public readonly multiplicationLambda: Function
    public readonly derivativesLambda: Function;
    public readonly generateExerciseLambda: Function;
    
    constructor(scope: Construct, id: string, dynamoDB: Table) {
        super(scope, id);

        this.additionTopic = new Topic(this, 'GeneratorAdditionTopic', {
            displayName: 'Generator Addition Topic',
        });

        this.multiplicationTopic = new Topic(this, 'GeneratorMultiplicationTopic', {
            displayName: 'Generator Multiplication Topic',
        });

        this.derivativesTopic = new Topic(this, 'Generator DerivativesTopic', {
            displayName: 'Generator Derivatives Topic',
        });
        
        this.additionQueue = new Queue(this, 'GeneratorAdditionQueue', {
            visibilityTimeout: Duration.seconds(30),
            queueName: 'GeneratorAdditionQueue'
        });

        this.multiplicationQueue = new Queue(this, 'GeneratorMultiplicationQueue', {
            visibilityTimeout: Duration.seconds(30),
            queueName: 'GeneratorMultiplicationQueue'
        });

        this.derivativesQueue = new Queue(this, 'GeneratorDerivativesQueue', {
            visibilityTimeout: Duration.seconds(30),
            queueName: 'GeneratorDerivativesQueue'
        });

        this.additionTopic.addSubscription(new SqsSubscription(this.additionQueue));
        this.multiplicationTopic.addSubscription(new SqsSubscription(this.multiplicationQueue));
        this.derivativesTopic.addSubscription(new SqsSubscription(this.derivativesQueue));
    
        this.additionLambda = new Function(this, 'GeneratorAdditionLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'addition.handler',
            code: Code.fromAsset('lib/generator'),
            environment: {
                EXERCISES_TABLE_NAME: dynamoDB.tableName,
            }
        });

        this.multiplicationLambda = new Function(this, 'GeneratorMultiplicationLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'multiplication.handler',
            code: Code.fromAsset('lib/generator'),
            environment: {
                EXERCISES_TABLE_NAME: dynamoDB.tableName,
            }
        });

        this.derivativesLambda = new Function(this, 'GeneratorDerivativesLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'derivatives.handler',
            code: Code.fromAsset('lib/generator'),
            environment: {
                EXERCISES_TABLE_NAME: dynamoDB.tableName,
            }
        });

        dynamoDB.grantWriteData(this.additionLambda);
        dynamoDB.grantWriteData(this.multiplicationLambda);
        dynamoDB.grantWriteData(this.derivativesLambda);

        // Grant permissions that the Lambdas can consume messages from their respective queues
        this.additionQueue.grantConsumeMessages(this.additionLambda);
        // The lambda is triggered whenever a new message arrives in the SQS queue
        this.additionLambda.addEventSource(new SqsEventSource(this.additionQueue));
        
        this.multiplicationQueue.grantConsumeMessages(this.multiplicationLambda);
        this.multiplicationLambda.addEventSource(new SqsEventSource(this.multiplicationQueue));
        
        this.derivativesQueue.grantConsumeMessages(this.derivativesLambda);
        this.derivativesLambda.addEventSource(new SqsEventSource(this.derivativesQueue));

        // not defined per the exercise
        this.generateExerciseLambda = new Function(this, 'GenerateExerciseLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'generateExercise.handler',
            code: Code.fromAsset('lib/generator'),
            environment: {
                'ADDITION_TOPIC_ARN': this.additionTopic.topicArn,
                'MULTIPLICATION_TOPIC_ARN': this.multiplicationTopic.topicArn,
                'DERIVATIVES_TOPIC_ARN': this.derivativesTopic.topicArn
            }
        });

        // the lambdaGenerator can publish messages to all three topics
        this.additionTopic.grantPublish(this.generateExerciseLambda);
        this.multiplicationTopic.grantPublish(this.generateExerciseLambda);
        this.derivativesTopic.grantPublish(this.generateExerciseLambda);
    }
    
}