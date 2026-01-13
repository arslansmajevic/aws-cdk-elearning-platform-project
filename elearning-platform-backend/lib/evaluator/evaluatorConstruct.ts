import { Duration } from "aws-cdk-lib";
import { Table } from "aws-cdk-lib/aws-dynamodb";
import { Code, Function, Runtime } from "aws-cdk-lib/aws-lambda";
import { SqsEventSource } from "aws-cdk-lib/aws-lambda-event-sources";
import { Topic } from "aws-cdk-lib/aws-sns";
import { SqsSubscription } from "aws-cdk-lib/aws-sns-subscriptions";
import { Queue } from "aws-cdk-lib/aws-sqs";
import { Construct } from "constructs";

export class EvaluatorConstruct extends Construct {
    public readonly additionTopic: Topic;
    public readonly multiplicationTopic: Topic;
    public readonly derivativesTopic: Topic;

    public readonly additionQueue: Queue;
    public readonly multiplicationQueue: Queue;
    public readonly derivativesQueue: Queue;

    public readonly additionLambda: Function;
    public readonly multiplicationLambda: Function
    public readonly derivativesLambda: Function;

    constructor(scope: Construct, id: string, table: Table) {
        super(scope, id);

        this.additionTopic = new Topic(this, 'EvaluatorAdditionTopic', {
            displayName: 'Evaluator Addition Topic',
        });

        this.multiplicationTopic = new Topic(this, 'MultiplicationTopic', {
            displayName: 'Evaluator Multiplication Topic',
        });

        this.derivativesTopic = new Topic(this, 'EvaluatorDerivativesTopic', {
            displayName: 'Evaluator Derivatives Topic',
        });

        this.additionQueue = new Queue(this, 'EvaluatorAdditionQueue', {
            visibilityTimeout: Duration.seconds(30),
            queueName: 'EvaluatorAdditionQueue'
        });

        this.multiplicationQueue = new Queue(this, 'EvaluatorMultiplicationQueue', {
            visibilityTimeout: Duration.seconds(30),
            queueName: 'EvaluatorMultiplicationQueue'
        });

        this.derivativesQueue = new Queue(this, 'EvaluatorDerivativesQueue', {
            visibilityTimeout: Duration.seconds(30),
            queueName: 'EvaluatorDerivativesQueue'
        });

        this.additionTopic.addSubscription(new SqsSubscription(this.additionQueue));
        this.multiplicationTopic.addSubscription(new SqsSubscription(this.multiplicationQueue));
        this.derivativesTopic.addSubscription(new SqsSubscription(this.derivativesQueue));

        this.additionLambda = new Function(this, 'EvaluatorAdditionLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'addition.handler',
            code: Code.fromAsset('lib/evaluator'),
            environment: {
                EXERCISES_TABLE_NAME: table.tableName,
            }
        });

        this.multiplicationLambda = new Function(this, 'EvaluatorMultiplicationLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'multiplication.handler',
            code: Code.fromAsset('lib/evaluator'),
            environment: {
                EXERCISES_TABLE_NAME: table.tableName,
            }
        });

        this.derivativesLambda = new Function(this, 'EvaluatorDerivativesLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'derivatives.handler',
            code: Code.fromAsset('lib/evaluator'),
            environment: {
                EXERCISES_TABLE_NAME: table.tableName,
            }
        });

        table.grantReadWriteData(this.additionLambda);
        table.grantReadWriteData(this.multiplicationLambda);
        table.grantReadWriteData(this.derivativesLambda);

        // Grant permissions that the Lambdas can consume messages from their respective queues
        this.additionQueue.grantConsumeMessages(this.additionLambda);
        // The lambda is triggered whenever a new message arrives in the SQS queue
        this.additionLambda.addEventSource(new SqsEventSource(this.additionQueue));

        this.multiplicationQueue.grantConsumeMessages(this.multiplicationLambda);
        this.multiplicationLambda.addEventSource(new SqsEventSource(this.multiplicationQueue));

        this.derivativesQueue.grantConsumeMessages(this.derivativesLambda);
        this.derivativesLambda.addEventSource(new SqsEventSource(this.derivativesQueue));

    }
}