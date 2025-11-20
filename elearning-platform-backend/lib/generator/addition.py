import json
import os
import uuid
import random
import datetime

import boto3

dynamodb = boto3.resource("dynamodb")
table_name = os.environ["EXERCISES_TABLE_NAME"]
table = dynamodb.Table(table_name)


def generate_addition_exercise() -> tuple[str, str]:
    a = random.randint(0, 10)
    b = random.randint(0, 10)
    content = f"{a} + {b} = ?"
    solution = str(a + b)
    return content, solution


def handler(event, context):
    print("Received event:")
    print(json.dumps(event, indent=2, sort_keys=True))

    for record in event.get("Records", []):
        # 1) SQS record -> get body (string)
        body_str = record.get("body", "{}")

        try:
            # 2) Body is an SNS envelope
            sns_envelope = json.loads(body_str)
        except json.JSONDecodeError:
            print(f"Skipping invalid SQS body: {body_str}")
            continue

        # 3) SNS envelope has Message as a JSON string
        raw_message = sns_envelope.get("Message", "{}")

        try:
            message = json.loads(raw_message)
        except json.JSONDecodeError:
            print(f"Skipping invalid SNS message: {raw_message}")
            continue

        user_id: str | None = message.get("userId")
        topic: str = message.get("topic", "addition")
        amount_raw = message.get("amount", 0)

        try:
            amount = int(amount_raw)
        except (TypeError, ValueError):
            amount = 0

        if not user_id or amount <= 0:
            print(f"Invalid message payload after parsing: {message}")
            continue

        now_iso = datetime.datetime.utcnow().isoformat()

        with table.batch_writer() as batch:
            for _ in range(amount):
                exercise_id = str(uuid.uuid4())
                content, solution = generate_addition_exercise()

                item = {
                    "userId": user_id,
                    "exerciseId": exercise_id,
                    "createdDate": now_iso,
                    "type": "addition",
                    "content": content,
                    "solution": solution,
                    "isSolved": False,
                }

                batch.put_item(Item=item)

        print(
            f"Created {amount} addition exercises for user {user_id} "
            f"in table {table_name}"
        )

    return {
        "statusCode": 200,
        "body": json.dumps({"message": "Processed SQS/SNS records"}),
    }
