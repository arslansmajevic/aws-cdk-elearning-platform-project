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


def generate_polynomial():
    """
    Generates a simple polynomial like:
    3x^2 + 5x - 7
    """
    degree = random.randint(1, 3)
    terms = []

    for power in range(degree, -1, -1):
        coeff = random.randint(-5, 5)
        if coeff == 0:
            continue

        if power == 0:
            terms.append(str(coeff))
        elif power == 1:
            terms.append(f"{coeff}x")
        else:
            terms.append(f"{coeff}x^{power}")

    return " + ".join(terms).replace("+ -", "- ")


def handler(event, context):

    print("Derivatives Generator event:", json.dumps(event))

    try:
        for record in event.get("Records", []):
            body = json.loads(record["body"])
            message = json.loads(body["Message"]) if "Message" in body else body

            user_id = message.get("userId")
            count = int(message.get("count", 10))

            if not user_id:
                continue

            print(f"Generating {count} derivative exercises for {user_id}")

            quiz_id = f"QUIZ#{uuid.uuid4()}"
            print(f"Created quiz {quiz_id}")

            for _ in range(count):
                polynomial = generate_polynomial()
                exercise_id = f"EXERCISE#{uuid.uuid4()}"

                table.put_item(
                    Item={
                        "userId": user_id,
                        "exerciseId": exercise_id,
                        "entityType": "EXERCISE",
                        "type": "derivative",
                        "problem": f"d/dx ({polynomial})",
                        "expression": polynomial,  # for evaluator
                        "solved": False,
                        "createdAt": datetime.utcnow().isoformat(),
                        "quizId": quiz_id,
                        "newQuizGenerated": False
                    }
                )

                print(f"Created derivative exercise {exercise_id}: {polynomial}")

        return {
            "statusCode": 200,
            "body": json.dumps("Derivative exercises generated")
        }

    except Exception as e:
        print("Derivatives Generator error:", str(e))
        traceback.print_exc()
        return {
            "statusCode": 500,
            "body": json.dumps(str(e))
        }
