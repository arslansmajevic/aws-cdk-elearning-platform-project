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

### Playing around with SNS
You get the topic ARN from the console. 
Sample request to the SNS that is to be saved later. (generate 5 exercise quiz for user)
```
awslocal sns publish \
  --topic-arn arn:aws:sns:us-east-1:000000000000:topic-aa2fe23e \
  --message '{"userId":"aaa-bbb-ccc-ddd","count":5}'
```
And then do the request on the generated exercises: (this goes via the coordinator construct)
````
curl https://ca0r6qjsrc.execute-api.localhost.localstack.cloud:4566/prod/exercise\?userId\=aaa-bbb-ccc-ddd | jq

curl https://ca0r6qjsrc.execute-api.localhost.localstack.cloud:4566/prod/exercise\?userId\=aaa-bbb-ccc-ddd\&quizId\=200325ee-5f71-4a95-8ea8-f4400d9b6e2b | jq
```