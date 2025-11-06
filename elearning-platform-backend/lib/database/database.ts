import { AttributeType, Table } from "aws-cdk-lib/aws-dynamodb";
import { Construct } from "constructs";

export class DatabaseConstruct extends Construct {
    
    public readonly dynamoTable: Table;

    constructor(scope: Construct, id: string) {
        super(scope, id);

        this.dynamoTable = new Table(this, 'DynamoTable', {
            partitionKey: { name: 'message', type: AttributeType.STRING },
            tableName: 'DynamoTable'
        });
    }
}