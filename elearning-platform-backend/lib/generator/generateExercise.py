import json
import os
from typing import List, Literal
import boto3

sns_client = boto3.client("sns")

TOPIC_ARN_BY_TYPE: dict[str, str] = {
    "addition": os.environ["ADDITION_TOPIC_ARN"],
    "multiplication": os.environ["MULTIPLICATION_TOPIC_ARN"],
    "derivatives": os.environ["DERIVATIVES_TOPIC_ARN"],
}

def handler(event, context):
    """
    Cognito Post-Confirmation Trigger
    Fires automatically after a user is confirmed.
    """
    print("Post-confirmation event:", json.dumps(event))
    user_id = event["userName"]
    
    # ALIGNMENT: Your generator uses 'addition', 'multiplication', etc.
    topics = ["addition", "multiplication", "derivatives"]
    
    # ALIGNMENT: Your generator looks for 'count', not 'amount'
    count = 10 

    for topic in topics:
        topic_arn = TOPIC_ARN_BY_TYPE.get(topic)
        if not topic_arn:
            continue

        # This payload matches message.get("userId") and message.get("count")
        message_payload = {
            "userId": user_id,
            "count": count,
            "topic": topic
        }

        sns_client.publish(
            TopicArn=topic_arn,
            Message=json.dumps(message_payload)
        )

    return event