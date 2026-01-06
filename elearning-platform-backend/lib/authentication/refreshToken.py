import json
import boto3
import os

client = boto3.client('cognito-idp')

def handler(event, context):
    try:
        # 1. Parse the body to get the refresh token
        body = json.loads(event.get('body', '{}'))
        refresh_token = body.get('refreshToken')

        if not refresh_token:
            return {
                "statusCode": 400,
                "body": json.dumps({"message": "Missing refreshToken in request body"})
            }

        # 2. Call Cognito to exchange the Refresh Token for new ID/Access tokens
        response = client.initiate_auth(
            ClientId=os.environ['CLIENT_ID'],
            AuthFlow='REFRESH_TOKEN_AUTH',
            AuthParameters={
                'REFRESH_TOKEN': refresh_token
            }
        )

        # 3. Extract the new tokens
        auth_result = response.get('AuthenticationResult', {})

        return {
            "statusCode": 200,
            "headers": {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*" # Adjust for your CORS needs
            },
            "body": json.dumps({
                "IdToken": auth_result.get('IdToken'),
                "AccessToken": auth_result.get('AccessToken'),
                "ExpiresIn": auth_result.get('ExpiresIn')
            })
        }

    except client.exceptions.NotAuthorizedException:
        return {
            "statusCode": 401,
            "body": json.dumps({"message": "Invalid or expired refresh token. Please log in again."})
        }
    except Exception as e:
        print(f"Error: {str(e)}")
        return {
            "statusCode": 500,
            "body": json.dumps({"message": "Could not refresh token"})
        }