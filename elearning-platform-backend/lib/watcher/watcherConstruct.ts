import { Code, Function, Runtime } from "aws-cdk-lib/aws-lambda";
import { Construct } from "constructs";

export class WatcherConstruct extends Construct {
    
    public readonly watcherLambda: Function;

    constructor(scope: Construct, id: string) {
        super(scope, id);
        this.watcherLambda = new Function(this, 'WatcherLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'watcher.handler',
            code: Code.fromAsset('lib/watcher')
        });

    }
}