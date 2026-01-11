import os
import json
import boto3
import logging

# Set up logging for better visibility in CloudWatch
logger = logging.getLogger()
logger.setLevel(logging.INFO)

sns_client = boto3.client("sns")

TOPIC_MAP = {
    "addition": os.environ.get('ADDITION_TOPIC_ARN'),
    "multiplication": os.environ.get('MULTIPLICATION_TOPIC_ARN'),
    "derivative": os.environ.get('DERIVATIVES_TOPIC_ARN')
}

CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Content-Type': 'application/json'
}

def handler(event, context):
    logger.info(f"Received event: {json.dumps(event)}")

    try:
        # 1. Parse data from the request body
        body = json.loads(event.get("body", "{}"))
        
        user_id = body.get("userId")
        user_answer = body.get("userAnswer")
        exercise_type = body.get("exerciseType")
        
        # 2. Parse exerciseId from Query String Parameters
        query_params = event.get("queryStringParameters") or {}
        exercise_id = query_params.get("exerciseId")

        # 3. Validation
        if not all([user_id, user_answer, exercise_type, exercise_id]):
            return {
                "statusCode": 400,
                "headers": CORS_HEADERS,
                "body": json.dumps({"error": "Missing required fields in body or query parameters"})
            }

        # 4. Identify the correct SNS Topic
        topic_arn = TOPIC_MAP.get(exercise_type)
        if not topic_arn:
            return {
                "statusCode": 400,
                "headers": CORS_HEADERS,
                "body": json.dumps({"error": f"Unsupported exercise type: {exercise_type}"})
            }

        # 5. Construct the message for the Evaluator Lambdas
        message_payload = {
            "userId": user_id,
            "exerciseId": f"EXERCISE#{exercise_id}",
            "userAnswer": user_answer
        }

        # 6. Publish to SNS
        response = sns_client.publish(
            TopicArn=topic_arn,
            Message=json.dumps(message_payload),
            Subject="Exercise Solution Submitted"
        )

        logger.info(f"Published to SNS: {response['MessageId']}")

        return {
            "statusCode": 202, # 202 Accepted is standard for async processing
            "headers": CORS_HEADERS,
            "body": json.dumps({
                "message": "Solution received and queued for evaluation",
                "messageId": response["MessageId"]
            })
        }

    except Exception as e:
        logger.error(f"Error processing request: {str(e)}")
        return {
            "statusCode": 500,
            "headers": CORS_HEADERS,
            "body": json.dumps({"error": "Internal Server Error"})
        }