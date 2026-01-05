import { Table } from "aws-cdk-lib/aws-dynamodb";
import { Code, Function, Runtime } from "aws-cdk-lib/aws-lambda";
import { Topic } from "aws-cdk-lib/aws-sns";
import { Construct } from "constructs";

export class CoordinatorConstruct extends Construct {

    public readonly exerciseLambda: Function;
    public readonly solutionLambda: Function;

    constructor(scope: Construct, id: string, topics: Topic[], dynamoDB: Table) {
        super(scope, id);

        this.exerciseLambda = new Function(this, 'ExerciseLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'exercise.handler',
            code: Code.fromAsset('lib/coordinator'),
            environment: {
                EXERCISES_TABLE_NAME: dynamoDB.tableName,
            }
        });

        this.solutionLambda = new Function(this, 'SolutionLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'solution.handler',
            code: Code.fromAsset('lib/coordinator'),
            environment: {
                'ADDITION_TOPIC_ARN': topics[0].topicArn,
                'MULTIPLICATION_TOPIC_ARN': topics[1].topicArn,
                'DERIVATIVES_TOPIC_ARN': topics[2].topicArn
            }
        });

        dynamoDB.grantReadData(this.exerciseLambda);
        // dynamoDB.grantReadData(this.solutionLambda);

        for (let topic of topics) {
            topic.grantPublish(this.solutionLambda);
        } 
    }
}