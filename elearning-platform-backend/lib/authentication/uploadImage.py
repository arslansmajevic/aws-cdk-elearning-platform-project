import os
import json
import base64
import boto3

s3_client = boto3.client('s3')

def handler(event, context):
    bucket_name = os.environ['BUCKET_NAME']
    
    try:
        body = json.loads(event.get('body', '{}'))
        query_params = event.get("queryStringParameters") or {}
        user_email = query_params.get("userId")
        #user_email = body.get('userId')
        image_data_base64 = body.get('image') 
    except Exception:
        return {"statusCode": 400, "body": json.dumps({"error": "Invalid JSON body"})}

    if not user_email or not image_data_base64:
        return {
            "statusCode": 400,
            "body": json.dumps({"error": "Missing userId or image data"})
        }

    try:
        if "base64," in image_data_base64:
            image_data_base64 = image_data_base64.split("base64,")[1]
            
        image_binary = base64.b64decode(image_data_base64)
    except Exception as e:
        return {
            "statusCode": 400, 
            "body": json.dumps({"error": "Invalid image encoding"})
        }

    object_key = user_email
    
    try:
        s3_client.put_object(
            Bucket=bucket_name,
            Key=object_key,
            Body=image_binary,
            ContentType='image/jpeg' 
        )
        
        return {
            "statusCode": 200,
            "headers": {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
            },
            "body": json.dumps({"message": "Upload successful", "key": object_key})
        }

    except Exception as e:
        print(f"Error saving to S3: {str(e)}")
        return {
            "statusCode": 500,
            "body": json.dumps({"error": "Could not save image"})
        }