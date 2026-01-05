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
```sh
awslocal sns publish \
  --topic-arn arn:aws:sns:us-east-1:000000000000:topic-aa2fe23e \
  --message '{"userId":"aaa-bbb-ccc-ddd","count":5}'
```
And then do the request on the generated exercises: (this goes via the coordinator construct)
```sh
curl https://ca0r6qjsrc.execute-api.localhost.localstack.cloud:4566/prod/exercise\?userId\=aaa-bbb-ccc-ddd | jq

curl https://ca0r6qjsrc.execute-api.localhost.localstack.cloud:4566/prod/exercise\?userId\=aaa-bbb-ccc-ddd\&quizId\=200325ee-5f71-4a95-8ea8-f4400d9b6e2b | jq
```

### Playing around with DynamoDB

```sh
❯ awslocal lambda list-functions | grep -C5 watcher
```

```sh
❯ awslocal dynamodb update-item \
    --table-name ExercisesTable \
    --key '{
        "userId": {"S": "aaa-bbb-ccc-ddd"},
        "exerciseId": {"S": "EXERCISE#ececc37a-02f8-4d70-b2c7-bf3800c8ac04"}
    }' \
    --update-expression "SET solved = :val" \
    --expression-attribute-values '{
        ":val": {"BOOL": true}
    }' \
    --return-values UPDATED_NEW
{
    "Attributes": {
        "solved": {
            "BOOL": true
        }
    }
}
```

```sh
❯ awslocal logs tail /aws/lambda/ElearningPlatformBackendStack-WatcherConstructWatcherL-c99526ad
2026-01-04T22:58:42.685000+00:00 2026/01/04/[$LATEST]6aae9b60b37e2f939bdbec1e72472a7a START RequestId: cc306eb5-b92c-4ee4-a98d-4380c4b5e983 Version: $LATEST
2026-01-04T22:58:42.685000+00:00 2026/01/04/[$LATEST]6aae9b60b37e2f939bdbec1e72472a7a END RequestId: cc306eb5-b92c-4ee4-a98d-4380c4b5e983
2026-01-04T22:58:42.685000+00:00 2026/01/04/[$LATEST]6aae9b60b37e2f939bdbec1e72472a7a REPORT RequestId: cc306eb5-b92c-4ee4-a98d-4380c4b5e983    Duration: 4.99 ms       Billed Duration: 5 ms    Memory Size: 128 MB     Max Memory Used: 128 MB
2026-01-04T22:58:43.710000+00:00 2026/01/04/[$LATEST]6aae9b60b37e2f939bdbec1e72472a7a START RequestId: cbc5d2c9-8166-405a-a6fb-b591ed4c19c1 Version: $LATEST
2026-01-04T22:58:43.710000+00:00 2026/01/04/[$LATEST]6aae9b60b37e2f939bdbec1e72472a7a END RequestId: cbc5d2c9-8166-405a-a6fb-b591ed4c19c1
2026-01-04T22:58:43.710000+00:00 2026/01/04/[$LATEST]6aae9b60b37e2f939bdbec1e72472a7a REPORT RequestId: cbc5d2c9-8166-405a-a6fb-b591ed4c19c1    Duration: 1.49 ms       Billed Duration: 2 ms    Memory Size: 128 MB     Max Memory Used: 128 MB
2026-01-04T23:02:04.162000+00:00 2026/01/04/[$LATEST]6aae9b60b37e2f939bdbec1e72472a7a START RequestId: 7be28641-167f-4e38-8f21-246c66742778 Version: $LATEST
2026-01-04T23:02:04.162000+00:00 2026/01/04/[$LATEST]6aae9b60b37e2f939bdbec1e72472a7a END RequestId: 7be28641-167f-4e38-8f21-246c66742778
2026-01-04T23:02:04.162000+00:00 2026/01/04/[$LATEST]6aae9b60b37e2f939bdbec1e72472a7a REPORT RequestId: 7be28641-167f-4e38-8f21-246c66742778    Duration: 27.55 ms      Billed Duration: 28 ms   Memory Size: 128 MB     Max Memory Used: 128 MB
```

### Posting a solution
Send a solution attempt to the backend. 
```sh
curl --location 'https://xa1sdnxto5.execute-api.localhost.localstack.cloud:4566/prod/solution?exerciseId=51e00dce-f71a-4c0e-9fb5-34fec9bfc52e' \
--header 'Content-Type: application/json' \
--data '{
    "userId": "aaa-bbb-ccc-ddd",
    "userAnswer": "1",
    "exerciseType": "addition"
}'
```

### Getting exercise and its attempts

```sh
❯ curl https://xa1sdnxto5.execute-api.localhost.localstack.cloud:4566/prod/exercise\?userId\=aaa-bbb-ccc-ddd\&exerciseId\=51e00dce-f71a-4c0e-9fb5-34fec9bfc52e | jq
  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current
                                 Dload  Upload   Total   Spent    Left  Speed
100   929  100   929    0     0   5503      0 --:--:-- --:--:-- --:--:--  5529
{
  "createdAt": "2026-01-04T23:08:14.334056",
  "problem": "73 + 35",
  "exerciseId": "EXERCISE#51e00dce-f71a-4c0e-9fb5-34fec9bfc52e",
  "quizId": "QUIZ#75238d5b-5ea9-4250-956e-50550ce4ea6f",
  "entityType": "EXERCISE",
  "solved": false,
  "type": "addition",
  "userId": "aaa-bbb-ccc-ddd",
  "solutionAttempts": [
    {
      "userAnswer": "1",
      "exerciseId": "RESULT#EXERCISE#51e00dce-f71a-4c0e-9fb5-34fec9bfc52e#2026-01-05T10:33:04.748268",
      "correct": false,
      "entityType": "RESULT",
      "type": "addition",
      "userId": "aaa-bbb-ccc-ddd",
      "exerciseRef": "EXERCISE#51e00dce-f71a-4c0e-9fb5-34fec9bfc52e",
      "timestamp": "2026-01-05T10:33:04.748268"
    },
    {
      "userAnswer": "1",
      "exerciseId": "RESULT#EXERCISE#51e00dce-f71a-4c0e-9fb5-34fec9bfc52e#2026-01-05T15:55:42.377423",
      "correct": false,
      "entityType": "RESULT",
      "type": "addition",
      "userId": "aaa-bbb-ccc-ddd",
      "exerciseRef": "EXERCISE#51e00dce-f71a-4c0e-9fb5-34fec9bfc52e",
      "timestamp": "2026-01-05T15:55:42.377423"
    }
  ]
}
```