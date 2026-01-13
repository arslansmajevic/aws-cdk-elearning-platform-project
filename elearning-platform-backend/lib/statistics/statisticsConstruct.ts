import { Table } from "aws-cdk-lib/aws-dynamodb";
import { Code, Function, Runtime } from "aws-cdk-lib/aws-lambda";
import { Construct } from "constructs";

export class StatisticsConstruct extends Construct {
    
    public readonly statisticsLambda: Function;
    
    constructor(scope: Construct, id: string, table: Table) {
        super(scope, id);

        this.statisticsLambda = new Function(this, 'StatisticsLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'statistics.handler',
            code: Code.fromAsset('lib/statistics'),
            environment: {
                DYNAMO_TABLE_NAME: table.tableName
            }
        });

        table.grantReadData(this.statisticsLambda);
    }
}