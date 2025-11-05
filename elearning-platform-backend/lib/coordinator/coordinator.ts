import { Code, Function, Runtime } from "aws-cdk-lib/aws-lambda";
import { Construct } from "constructs";

export class CoordinatorConstruct extends Construct {

    public readonly exerciseLambda: Function;
    public readonly solutionLambda: Function;

    constructor(scope: Construct, id: string) {
        super(scope, id);

        this.exerciseLambda = new Function(this, 'ExerciseLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'exercise.handler',
            code: Code.fromAsset('lib/coordinator')
        });

        this.solutionLambda = new Function(this, 'SolutionLambda', {
            runtime: Runtime.PYTHON_3_12,
            handler: 'solution.handler',
            code: Code.fromAsset('lib/coordinator')
        });

    }
}