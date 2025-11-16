import { AttributeType, Table } from "aws-cdk-lib/aws-dynamodb";
import { Function } from "aws-cdk-lib/aws-lambda";
import { Construct } from "constructs";

export class DatabaseConstruct extends Construct {
    
    public readonly dynamoTable: Table;

    constructor(scope: Construct, id: string, functions: Function[]) {
        super(scope, id);

        this.dynamoTable = new Table(this, "ExercisesTable", {
            tableName: "ExercisesTable",
            partitionKey: { name: "userId", type: AttributeType.STRING },
            sortKey: { name: "exerciseId", type: AttributeType.STRING }
        });

        for (const func of functions) {
            this.dynamoTable.grantReadWriteData(func);
        }
    }
}