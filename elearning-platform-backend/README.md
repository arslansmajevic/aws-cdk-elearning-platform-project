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

### Playing around with Cognito and auth

Example of registering a user request:
```sh
curl --location 'https://kcgenkbb3p.execute-api.localhost.localstack.cloud:4566/prod/register' \
--header 'Content-Type: application/json' \
--data-raw '{
    "email": "arslan.smajevic@gmail.com",
    "password": "Test123!",
    "givenName": "Arslan",
    "familyName": "Smajevic"
}'
```

Get all users: 
```sh
curl --location 'https://kcgenkbb3p.execute-api.localhost.localstack.cloud:4566/prod/users'

{
    "users": [
        {
            "username": "e0061c91-cafd-40f8-bbc7-010c19c37e2b",
            "status": "CONFIRMED",
            "enabled": true,
            "created": "2026-01-05 22:37:34.360013+00:00",
            "given_name": "Arslan",
            "family_name": "Smajevic",
            "email": "arslan.smajevic@gmail.com",
            "sub": "e0061c91-cafd-40f8-bbc7-010c19c37e2b"
        }
    ]
}
```

Login user request example: 
```sh
curl --location 'https://kcgenkbb3p.execute-api.localhost.localstack.cloud:4566/prod/login' \
--header 'Content-Type: application/json' \
--data-raw '{
    "email": "arslan.smajevic@gmail.com",
    "password": "Test123!"
}'

{
    "AccessToken": "eyJhbGciOiJSUzI1NiIsImtpZCI6IjAxZmVhMzI3LTYyZGMtNDk4MS1hMmFiLWM5YmIwMDQ4OTljMyIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3Njc2NTYyNjQsImlzcyI6Imh0dHA6Ly9sb2NhbGhvc3QubG9jYWxzdGFjay5jbG91ZDo0NTY2L3VzLWVhc3QtMV83NzEzYjQ5NmI3NDc0YTE5YWE5NDI4NGJkZjQ2ZTg3NSIsInN1YiI6ImUwMDYxYzkxLWNhZmQtNDBmOC1iYmM3LTAxMGMxOWMzN2UyYiIsImF1dGhfdGltZSI6MTc2NzY1MjY2NCwiaWF0IjoxNzY3NjUyNjY0LCJldmVudF9pZCI6ImUwZDU4ZWJjLTE0YzctNDA1NS1hMWI3LWU0ZTE4NjFhMDAyYiIsInRva2VuX3VzZSI6ImFjY2VzcyIsImp0aSI6IjRlZTY5NGI1LWU0NWItNGViYi1hY2VjLWM4NDI2ZjU2NDQwZCIsInVzZXJuYW1lIjoiZTAwNjFjOTEtY2FmZC00MGY4LWJiYzctMDEwYzE5YzM3ZTJiIiwiY2xpZW50X2lkIjoiMTBrY3liNGwxdW1weG4xOWgzdWQyc2s2bjkiLCJzY29wZSI6ImF3cy5jb2duaXRvLnNpZ25pbi51c2VyLmFkbWluIn0.mKsfw4GRJRx-OQnKVfOUZpC6y0gw16ZHm0jn9WZ7XO_Xit3mZ5MoCUd-HPbRg8h4XUzDH3VbsPST7Jl_9RhciMaB_yGzRMyVO1-XFzU5fUBSeMGvcDEpHhEddP0lgRLIzuoQcHoBxvbewAyqNRmqa6phq1xPS6fHqhCSp3fLmbcXI8jDuPbScpLtE-9rOe7sHItxqP0QihHKZMy_2TuA9yYau8oCWDwXDqtFf5vxWK0fspSly2E7upHfllfmXHa9vLG9Gmdvs8OtSGuTeWf4t1vJngDMvzuIzdIM-tda4nOC2XKO33n8ZrFY1JZNylILk7YiJ8afLbATju6jYzyK_Q",
    "ExpiresIn": 3600,
    "TokenType": "Bearer",
    "RefreshToken": "26e560a1",
    "IdToken": "eyJhbGciOiJSUzI1NiIsImtpZCI6IjAxZmVhMzI3LTYyZGMtNDk4MS1hMmFiLWM5YmIwMDQ4OTljMyIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3Njc2NTYyNjQsImlzcyI6Imh0dHA6Ly9sb2NhbGhvc3QubG9jYWxzdGFjay5jbG91ZDo0NTY2L3VzLWVhc3QtMV83NzEzYjQ5NmI3NDc0YTE5YWE5NDI4NGJkZjQ2ZTg3NSIsInN1YiI6ImUwMDYxYzkxLWNhZmQtNDBmOC1iYmM3LTAxMGMxOWMzN2UyYiIsImF1dGhfdGltZSI6MTc2NzY1MjY2NCwiaWF0IjoxNzY3NjUyNjY0LCJldmVudF9pZCI6ImUwZDU4ZWJjLTE0YzctNDA1NS1hMWI3LWU0ZTE4NjFhMDAyYiIsInRva2VuX3VzZSI6ImlkIiwianRpIjoiZTI1MTAzYWYtZWM2NS00ODc5LTgxYzMtNGZkMTE0NTBhNDBmIiwiY29nbml0bzp1c2VybmFtZSI6ImUwMDYxYzkxLWNhZmQtNDBmOC1iYmM3LTAxMGMxOWMzN2UyYiIsImdpdmVuX25hbWUiOiJBcnNsYW4iLCJmYW1pbHlfbmFtZSI6IlNtYWpldmljIiwiZW1haWwiOiJhcnNsYW4uc21hamV2aWNAZ21haWwuY29tIiwiY29nbml0bzp1c2VyX3N0YXR1cyI6IkNPTkZJUk1FRCIsImF1ZCI6IjEwa2N5YjRsMXVtcHhuMTloM3VkMnNrNm45In0.tOnXMqVvMQZSTL626ZcAsMxrOBjRILfiGNoRGaOg2jP1xBkE-z3wHCcIvvgn05HsXbhRSwEc-PyIz8Da6FFnnA_8d992hB9hdf5qKCCRFEic38rHJC7oOP3pSi6ukEMQcCfT0SeaQUxhgW_Yqcjj7Ci3jUz1jC62OW13wQzpFrDo5J_Nze4FElZB84WADa2_v8EQFdBH0jYG3K2yNgGAUQu6Z7w4HTPoEfmuY1zLjOu_aFNOnoXGM3ZQsA07OaoUwnisb09i8qyvz-A5oP80yfaoFOQw8J_G-uTprYjrjQVAjo3GnYw0A4uF3rJ0kzd8CjU5vvz3NPkBMkLBo_-zjQ"
}
```

Because some routes require the JWT, after you get the token - test it like this (THE IdToken IS ALWAYS THE ONE USED):
```sh
curl --location 'https://m6mxn0jke8.execute-api.localhost.localstack.cloud:4566/prod/exercise?userId=ilhana.smajevic%40gmail.com' \
--header 'Authorization: eyJhbGciOiJSUzI1NiIsImtpZCI6IjZkMDQ1NTEyLTk1NTMtNGJkZC1hNzQ4LWE3YTNmMjY1ZDNmNSIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3Njc3MDU0ODAsImlzcyI6Imh0dHA6Ly9sb2NhbGhvc3QubG9jYWxzdGFjay5jbG91ZDo0NTY2L3VzLWVhc3QtMV80MGMzNTkwM2ZhMjk0YTVmOTNiMmEwYzgwZTc5Y2JlOSIsInN1YiI6IjZiM2U2OTVmLTE5M2MtNGQzMy1hZjQyLWI5ODZlNzhkZWI5ZCIsImF1dGhfdGltZSI6MTc2NzcwMTg4MCwiaWF0IjoxNzY3NzAxODgwLCJldmVudF9pZCI6IjdlNzA2NTM0LWY5MGMtNDczZS05ZjcwLTI4OTY4MzdmZWE4MSIsInRva2VuX3VzZSI6ImlkIiwianRpIjoiYTI0NWU1OGEtOGQxZi00NmRmLTlmZTItNmQyY2FlMzUwMzEwIiwiY29nbml0bzp1c2VybmFtZSI6IjZiM2U2OTVmLTE5M2MtNGQzMy1hZjQyLWI5ODZlNzhkZWI5ZCIsImdpdmVuX25hbWUiOiJJbGhhbmEiLCJmYW1pbHlfbmFtZSI6IlNtYWpldmljIiwiZW1haWwiOiJpbGhhbmEuc21hamV2aWNAZ21haWwuY29tIiwiY29nbml0bzp1c2VyX3N0YXR1cyI6IkNPTkZJUk1FRCIsImF1ZCI6InkwNTZ3ZXhzaDZ1ZTBmczRudTdudDdnOGNwIn0.VvpRUwibYw0RcjXZJrb16TrTi3s3MWcd7gSdMTBplybDZlCfOGyr6mUntudehrUSDiLQGJndaY-FQTgZ-NmIed6vil23u8WAokNySvuh5LjehK65EuN16wuJ3aMlMv8E-NCuXRZ934oLXxuf-z-8RtihBeGF6ETHA4VxjxtcCTCdZjsj37xV_RCtvYy_czNQL6hRV1jQqmygMF7CBurCqGU-TyYK8eyt0cK1S0f_Zi59SiBlDFyEw6CyuPteXbP2W2p0EamioFhWvUlsQ5wFgEPLYNGNcKIIw2FN2JhQ4fmUqZwSomsjsXMgPLHBwIAgBQ9YpDPlNM1avj0CtEFoQA'
```

How to renew an expired token - call the refresh endpoint and get new ones:
```sh
curl --location 'https://sq0jnnukdv.execute-api.localhost.localstack.cloud:4566/prod/refresh' \
--header 'Content-Type: application/json' \
--data '{
    "refreshToken": "4a6edb6c"
}'
Output:
{
    "IdToken": "eyJhbGciOiJSUzI1NiIsImtpZCI6ImQzMzM2Y2ZiLWZhZDEtNDczNy05MDM3LTNmZGZjOTk1YmQxMCIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3Njc3MDczNzEsImlzcyI6Imh0dHA6Ly9sb2NhbGhvc3QubG9jYWxzdGFjay5jbG91ZDo0NTY2L3VzLWVhc3QtMV8yMTRkOTBjMTUwNDE0YzAxOWJjYTg4NmExZGRjNDVmZSIsInN1YiI6IjJmMzlkNDg0LTk0MzEtNDI5MS1hOThhLWVhY2ZiZThkZjE5NCIsImF1dGhfdGltZSI6MTc2NzcwMzc3MSwiaWF0IjoxNzY3NzAzNzcxLCJldmVudF9pZCI6ImY4ZTZiNDYwLWUyODQtNDhmZS1iN2RkLTRlYmEzY2IzN2E3ZCIsInRva2VuX3VzZSI6ImlkIiwianRpIjoiOTI2MDE3ZDktOTk1YS00MDZiLTkyMTctNWVmOTg4YzMxNzVkIiwiY29nbml0bzp1c2VybmFtZSI6IjJmMzlkNDg0LTk0MzEtNDI5MS1hOThhLWVhY2ZiZThkZjE5NCIsImdpdmVuX25hbWUiOiJJbGhhbmEiLCJmYW1pbHlfbmFtZSI6IlNtYWpldmljIiwiZW1haWwiOiJpbGhhbmEuc21hamV2aWNAZ21haWwuY29tIiwiY29nbml0bzp1c2VyX3N0YXR1cyI6IkNPTkZJUk1FRCIsImF1ZCI6Imxsb3kydTBoOXEyMXdhZHN3eXB1Njg5ODMzIn0.jlqGd-o4c4KUucHoHsrumYRj4BLt0-bzYmLVzaZGFb9ObemtsrAy8Eyl1kPRutlwcp_OUlX0q0uitjgPViMtRymYo_nzs9iYXLcHOuflsOa8HHaEZI_3kbZmopRfTXQyte5pP_9QLZHSPYaIxqFLZ_OLs0SslXT0Krog50eH4noVgLiCdYvlapeV5Y8fCp1kYUrsrfkB_H92JQEde_wOaDiJUc-4D8pbMupmDh7Y5ocACFMSGW7v3-96vfZXGuHyuq2BWtTtIoLIQz-t5VJL8xDwTIoJ_oSjFdREDn84v8h0KuqQ4hQJQ7ZeRY9uhLdnR8hPvvoPC9YPZyQC5xxWWg",
    "AccessToken": "eyJhbGciOiJSUzI1NiIsImtpZCI6ImQzMzM2Y2ZiLWZhZDEtNDczNy05MDM3LTNmZGZjOTk1YmQxMCIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3Njc3MDczNzEsImlzcyI6Imh0dHA6Ly9sb2NhbGhvc3QubG9jYWxzdGFjay5jbG91ZDo0NTY2L3VzLWVhc3QtMV8yMTRkOTBjMTUwNDE0YzAxOWJjYTg4NmExZGRjNDVmZSIsInN1YiI6IjJmMzlkNDg0LTk0MzEtNDI5MS1hOThhLWVhY2ZiZThkZjE5NCIsImF1dGhfdGltZSI6MTc2NzcwMzc3MSwiaWF0IjoxNzY3NzAzNzcxLCJldmVudF9pZCI6ImY4ZTZiNDYwLWUyODQtNDhmZS1iN2RkLTRlYmEzY2IzN2E3ZCIsInRva2VuX3VzZSI6ImFjY2VzcyIsImp0aSI6IjAxZGIwMWQwLTIzYTMtNDk3ZC1hNWE4LWNhODFiNDNiZWUwMyIsInVzZXJuYW1lIjoiMmYzOWQ0ODQtOTQzMS00MjkxLWE5OGEtZWFjZmJlOGRmMTk0IiwiY2xpZW50X2lkIjoibGxveTJ1MGg5cTIxd2Fkc3d5cHU2ODk4MzMiLCJzY29wZSI6ImF3cy5jb2duaXRvLnNpZ25pbi51c2VyLmFkbWluIn0.pO-aozaeDXSrDWpctAqbGiNUwHy3aC49p5MnxZepD0p8hJlbfjJp-2-NFOqS-i_VWULeEn7t66YRsT-tp5PLPWNICL3Pprnzpy5l1g6uL3XrgGZ5YkfvMj541ymuzwqIyLVZam8HLMOs1dSITGGr-SADocnDiaf9Bc53SOG7UJT221dEdk39ILl5TdMHGcodOSzj6OERe3RLLMrlg3jiIWTAeUNR6l6VFRda9LPTPxCCrf1Eze5kMRQJBbD2akQwq_5y2CIYxkDjm3HdhPDbThzSEe97BPgLNMnyEn-7RAeRzoLKH5pxloJniBqytswKXMYESXlYp7DvWp140dqDFQ",
    "ExpiresIn": 3600
}
````