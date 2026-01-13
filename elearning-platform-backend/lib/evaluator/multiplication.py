import json
import boto3
import os
from datetime import datetime
import traceback

dynamodb = boto3.resource("dynamodb")
TABLE_NAME = os.environ["EXERCISES_TABLE_NAME"]
table = dynamodb.Table(TABLE_NAME)


def handler(event, context):
    """
    Evaluates MULTIPLICATION exercises.
    Stores RESULT item and marks EXERCISE as solved.
    Triggered asynchronously via SNS -> SQS.
    """

    print("Multiplication Evaluator event:", json.dumps(event))

    try:
        for record in event.get("Records", []):
            body = json.loads(record["body"])
            message = json.loads(body["Message"]) if "Message" in body else body

            user_id = message.get("userId")
            exercise_id = message.get("exerciseId")  
            user_answer = message.get("userAnswer")

            if not all([user_id, exercise_id, user_answer]):
                print("Missing required fields")
                continue

            print(f"Evaluating multiplication exercise {exercise_id} for user {user_id}")

            # Fetch exercise
            response = table.get_item(
                Key={
                    "userId": user_id,
                    "exerciseId": exercise_id
                }
            )

            if "Item" not in response:
                print("Exercise not found")
                continue

            exercise = response["Item"]
            problem = exercise["problem"]

            a, b = map(int, problem.split(" * "))
            correct_answer = a * b
            is_correct = int(user_answer) == correct_answer

            timestamp = datetime.utcnow().isoformat()

            # Store RESULT item
            table.put_item(
                Item={
                    "userId": user_id,
                    "exerciseId": f"RESULT#{exercise_id}",
                    "entityType": "RESULT",
                    "type": "multiplication",
                    "exerciseRef": exercise_id,
                    "userAnswer": str(user_answer),
                    "correctAnswer": str(correct_answer),
                    "correct": is_correct,
                    "timestamp": timestamp
                }
            )
    
            if not is_correct:
                print(f"Answer incorrect. Not marking exercise as solved. User: {user_answer}, Correct: {correct_answer}")
                continue
            # Update EXERCISE item 
            table.update_item(
                Key={
                    "userId": user_id,
                    "exerciseId": exercise_id
                },
                UpdateExpression="""
                    SET solved = :s,
                        solution = :sol,
                        solvedAt = :t
                """,
                ConditionExpression="solved = :f",
                ExpressionAttributeValues={
                    ":s": True,
                    ":f": False,
                    ":sol": str(correct_answer),
                    ":t": timestamp
                }
            )

            print(
                f"Multiplication solved. "
                f"User={user_answer}, Correct={correct_answer}, Result={is_correct}"
            )

        return {
            "statusCode": 200,
            "body": json.dumps("Multiplication evaluation complete")
        }

    except Exception as e:
        print("Multiplication Evaluator error:", str(e))
        traceback.print_exc()
        return {
            "statusCode": 500,
            "body": json.dumps(str(e))
        }
