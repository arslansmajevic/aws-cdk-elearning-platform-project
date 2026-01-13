import { Table } from "aws-cdk-lib/aws-dynamodb";
import { Code, Function, Runtime, StartingPosition } from "aws-cdk-lib/aws-lambda";
import { DynamoEventSource } from "aws-cdk-lib/aws-lambda-event-sources";
import { Topic } from "aws-cdk-lib/aws-sns";
import { Construct } from "constructs";

export class WatcherConstruct extends Construct {
    
    public readonly watcherLambda: Function;

    constructor(scope: Construct, id: string, topics: Topic[], dynamoDB: Table) {
        super(scope, id);
        this.watcherLambda = new Function(this, 'WatcherLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'watcher.handler',
            code: Code.fromAsset('lib/watcher'),
            environment: {
                TABLE_NAME: dynamoDB.tableName,
                ADDITION_TOPIC_ARN: topics[0].topicArn,
                MULTIPLICATION_TOPIC_ARN: topics[1].topicArn,
                DERIVATIVES_TOPIC_ARN: topics[2].topicArn
            }
        });

        dynamoDB.grantReadWriteData(this.watcherLambda);

        // 2. Add DynamoDB Stream as the trigger
        this.watcherLambda.addEventSource(new DynamoEventSource(dynamoDB, {
            startingPosition: StartingPosition.LATEST,
            batchSize: 5, // Process up to 5 records at once
            retryAttempts: 2
        }));

        // the watcher can publish to generator sns topics if the need arises
        // need being if the user has than less 5 exercises in the database
        for (let topic of topics) {
            topic.grantPublish(this.watcherLambda);
        }
    }
}