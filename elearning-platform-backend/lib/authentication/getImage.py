import os
import json
import boto3
from botocore.exceptions import ClientError
from botocore.config import Config

localHostFlag = True #flag for setting return link to localhost, instead of s3 internal link

s3_client = boto3.client('s3')

if localHostFlag:
    public_s3 = boto3.client('s3', 
        endpoint_url='http://localhost:4566',
        config=Config(
            s3={'addressing_style': 'path'}, 
            signature_version='s3v4'
        )
    )


def handler(event, context):
    bucket_name = os.environ['BUCKET_NAME']
    
    query_params = event.get("queryStringParameters") or {}
    user_email = query_params.get("userId")

    if not user_email:
        return {
            "statusCode": 400,
            "body": json.dumps({"error": "Missing userId parameter"})
        }

    object_key = user_email

    try:
        try:
            s3_client.head_object(Bucket=bucket_name, Key=object_key)
        except ClientError:
            return {
                "statusCode": 404,
                "body": json.dumps({"error": "Profile picture not found"})
            }
        if localHostFlag:
            presigned_url = public_s3.generate_presigned_url(
                'get_object',
                Params={'Bucket': bucket_name, 'Key': object_key},
                ExpiresIn=300
            )
        else:
            presigned_url = s3_client.generate_presigned_url(
                'get_object',
                Params={'Bucket': bucket_name, 'Key': object_key},
                ExpiresIn=300 
            )
        

        return {
            "statusCode": 200,
            "headers": {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
            },
            "body": json.dumps({"imageUrl": presigned_url})
        }

    except Exception as e:
        print(f"Error: {e}")
        return {
            "statusCode": 500,
            "body": json.dumps({"error": str(e)})
        }