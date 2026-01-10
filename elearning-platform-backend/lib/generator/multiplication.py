import json
import boto3
import uuid
import random
import os
from datetime import datetime
import traceback

dynamodb = boto3.resource("dynamodb")
TABLE_NAME = os.environ["EXERCISES_TABLE_NAME"]
table = dynamodb.Table(TABLE_NAME)


def handler(event, context):

    print("Multiplication Generator event:", json.dumps(event))

    try:
        for record in event.get("Records", []):
            body = json.loads(record["body"])
            message = json.loads(body["Message"]) if "Message" in body else body

            user_id = message.get("userId")
            count = int(message.get("count", 10))

            if not user_id:
                print("Missing userId")
                continue

            print(f"Generating {count} multiplication exercises for user {user_id}")

            quiz_id = f"QUIZ#{uuid.uuid4()}"
            print(f"Created quiz {quiz_id}")

            for _ in range(count):
                a = random.randint(2, 20)
                b = random.randint(2, 20)

                exercise_id = f"EXERCISE#{uuid.uuid4()}"

                table.put_item(
                    Item={
                        "userId": user_id,
                        "exerciseId": exercise_id,
                        "entityType": "EXERCISE",
                        "type": "multiplication",
                        "problem": f"{a} * {b}",
                        "solved": False,
                        "createdAt": datetime.utcnow().isoformat(),
                        "quizId": quiz_id,
                        "newQuizGenerated": False
                    }
                )

                print(f"Created multiplication exercise {exercise_id}")

        return {
            "statusCode": 200,
            "body": json.dumps("Multiplication exercises generated")
        }

    except Exception as e:
        print("Multiplication Generator error:", str(e))
        traceback.print_exc()
        return {
            "statusCode": 500,
            "body": json.dumps(str(e))
        }
