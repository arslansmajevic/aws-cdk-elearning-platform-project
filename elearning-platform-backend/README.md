# Welcome to your CDK TypeScript project

This is a blank project for CDK development with TypeScript.

The `cdk.json` file tells the CDK Toolkit how to execute your app.

## Useful commands

* `localstack start -d` start a localstack container where your stack will be contained and all services coming from the application
* `npm install -g aws-cdk-local aws-cdk` install aws-cdk* dependencies globally 
* `npm install`     install all required dependencies
* `npm run deploy`   bootstrap and deploy cdk application to localstack

* `npm run build`   compile typescript to js
* `npm run watch`   watch for changes and compile
* `npm run test`    perform the jest unit tests
* `npx cdk deploy`  deploy this stack to your default AWS account/region
* `npx cdk diff`    compare deployed stack with current state
* `npx cdk synth`   emits the synthesized CloudFormation template

## awslocal CLI
Install the awslocal cli. awslocal is not the same thing as cdklocal.

If you want to make use of the awslocal cli, then sometimes, it can look for a valid account to access the localstack instance. 

Set your variables inside the shell and problem solved.
### Linux / MacOS
`export AWS_ACCESS_KEY_ID="test"`

`export AWS_SECRET_ACCESS_KEY="test"`

`export AWS_DEFAULT_REGION="us-east-1"`

### Windows
`$env:AWS_ACCESS_KEY_ID="test"`

`$env:AWS_SECRET_ACCESS_KEY="test"`

`$env:AWS_DEFAULT_REGION="us-east-1"`