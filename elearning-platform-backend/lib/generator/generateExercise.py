import json
import os
from typing import cast, TypedDict, List, Literal

import boto3

# If you want to restrict allowed topics at type level:
ExerciseTopic = Literal["ADDITION", "MULTIPLICATION", "DERIVATIVES"]

class RequestPayload(TypedDict):
    userId: List[str]
    topic: List[ExerciseTopic]  # e.g. ["ADDITION", "MULTIPLICATION"]
    amount: int

sns_client = boto3.client("sns")

TOPIC_ARN_BY_TYPE: dict[str, str] = {
    "addition": os.environ["ADDITION_TOPIC_ARN"],
    "multiplication": os.environ["MULTIPLICATION_TOPIC_ARN"],
    "derivatives": os.environ["DERIVATIVES_TOPIC_ARN"],
}

def handler(event, context):
    raw_body = event["body"]
    body = json.loads(raw_body)
    payload = cast(RequestPayload, body)

    user_ids = payload["userId"]
    topics = payload["topic"]
    amount = payload["amount"]

    published = 0
    errors: list[str] = []

    for user_id in user_ids:
        for topic in topics:
            # normalize just in case (if your frontend sends lowercase etc.)
            topic_normalized = topic.lower()

            topic_arn = TOPIC_ARN_BY_TYPE.get(topic_normalized)
            if topic_arn is None:
                errors.append(f"Unsupported topic: {topic}")
                continue  # skip this one and continue with the others

            message_payload = {
                "userId": user_id,
                "topic": topic_normalized,
                "amount": amount,
            }

            sns_client.publish(
                TopicArn=topic_arn,
                Message=json.dumps(message_payload),
                MessageAttributes={
                    "topic": {
                        "DataType": "String",
                        "StringValue": topic_normalized,
                    },
                    "userId": {
                        "DataType": "String",
                        "StringValue": user_id,
                    },
                },
            )
            published += 1

    response_body = {
        "ok": len(errors) == 0,
        "topicsActivated": published,
    }
    if errors:
        response_body["errors"] = errors

    return {
        "statusCode": 200 if published > 0 else 400,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps(response_body),
    }
