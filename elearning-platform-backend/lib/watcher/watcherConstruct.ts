import { Code, Function, Runtime } from "aws-cdk-lib/aws-lambda";
import { Topic } from "aws-cdk-lib/aws-sns";
import { Construct } from "constructs";

export class WatcherConstruct extends Construct {
    
    public readonly watcherLambda: Function;

    constructor(scope: Construct, id: string, topics: Topic[]) {
        super(scope, id);
        this.watcherLambda = new Function(this, 'WatcherLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'watcher.handler',
            code: Code.fromAsset('lib/watcher')
        });

        // the watcher can publish to generator sns topics if the need arises
        // need being if the user has than less 5 exercises in the database
        for (let topic of topics) {
            topic.grantPublish(this.watcherLambda);
        }
    }
}