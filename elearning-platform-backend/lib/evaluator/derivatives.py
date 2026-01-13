import json
import boto3
import os
from datetime import datetime
import traceback
import re

dynamodb = boto3.resource("dynamodb")
TABLE_NAME = os.environ["EXERCISES_TABLE_NAME"]
table = dynamodb.Table(TABLE_NAME)


def parse_polynomial(expr):
    """
    Parses '6x^2 + 3x - 5' into {2:6, 1:3, 0:-5}
    """
    expr = expr.replace(" ", "")
    terms = re.findall(r'[+-]?\d*x?\^?\d*', expr)

    poly = {}
    for term in terms:
        if not term:
            continue

        if 'x' not in term:
            poly[0] = poly.get(0, 0) + int(term)
        else:
            coeff_part, _, power_part = term.partition('x')
            coeff = int(coeff_part) if coeff_part not in ['', '+', '-'] else int(coeff_part + '1') if coeff_part else 1
            power = int(power_part[1:]) if power_part.startswith('^') else 1
            poly[power] = poly.get(power, 0) + coeff

    return poly


def differentiate(poly):
    """
    Differentiate polynomial map
    """
    result = {}
    for power, coeff in poly.items():
        if power > 0:
            result[power - 1] = coeff * power
    return result


def handler(event, context):

    print("Derivatives Evaluator event:", json.dumps(event))

    try:
        for record in event.get("Records", []):
            body = json.loads(record["body"])
            message = json.loads(body["Message"]) if "Message" in body else body

            user_id = message.get("userId")
            exercise_id = message.get("exerciseId")
            user_answer = message.get("userAnswer")

            if not all([user_id, exercise_id, user_answer]):
                continue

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
            original_expr = exercise["expression"]

            original_poly = parse_polynomial(original_expr)
            correct_poly = differentiate(original_poly)
            user_poly = parse_polynomial(user_answer)

            is_correct = correct_poly == user_poly
            timestamp = datetime.utcnow().isoformat()
            
            correct_answer = json.dumps(correct_poly)

            # Store RESULT
            table.put_item(
                Item={
                    "userId": user_id,
                    "exerciseId": f"RESULT#{exercise_id}",
                    "entityType": "RESULT",
                    "type": "derivative",
                    "exerciseRef": exercise_id,
                    "userAnswer": user_answer,
                    "correctAnswer": correct_answer,
                    "correct": is_correct,
                    "timestamp": timestamp
                }
            )


            if not is_correct:
                print(f"Answer incorrect. Not marking exercise as solved. User: {user_answer}, Correct: {correct_answer}")
                continue
            # Update EXERCISE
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
                    ":sol": json.dumps(correct_poly),
                    ":t": timestamp
                }
            )

            print(f"Derivative evaluated. Correct={is_correct}")

        return {
            "statusCode": 200,
            "body": json.dumps("Derivative evaluation complete")
        }

    except Exception as e:
        print("Derivatives Evaluator error:", str(e))
        traceback.print_exc()
        return {
            "statusCode": 500,
            "body": json.dumps(str(e))
        }
