import json
import boto3
import os
from boto3.dynamodb.conditions import Key, Attr
from collections import defaultdict

dynamodb = boto3.resource("dynamodb")
TABLE_NAME = os.environ["DYNAMO_TABLE_NAME"]
table = dynamodb.Table(TABLE_NAME)

def handler(event, context):
    try:
        # Get userId from event (body or query params)
        body = json.loads(event.get("body", "{}")) if event.get("body") else {}
        user_id = body.get("userId") or (event.get("queryStringParameters") or {}).get("userId")

        if not user_id:
            return {
                "statusCode": 400,
                "body": json.dumps({"error": "userId is required"})
            }

        # 1. Fetch ALL records for this user (Exercises and Results)
        # We query the table using the Partition Key (userId)
        response = table.query(
            KeyConditionExpression=Key("userId").eq(user_id)
        )
        items = response.get("Items", [])

        # 2. Structure data into Quizzes
        # format: { quiz_id: { "exercises": [], "results": {} } }
        quizzes_data = defaultdict(lambda: {"exercises": [], "results": defaultdict(list)})

        for item in items:
            entity_type = item.get("entityType")
            q_id = item.get("quizId")

            if entity_type == "EXERCISE" and q_id:
                # Store exercise details
                quizzes_data[q_id]["exercises"].append(item)
            
            elif entity_type == "RESULT":
                # Store result linked to the exercise reference
                ex_ref = item.get("exerciseRef")
                quizzes_data[q_id]["results"][ex_ref].append(item)

        output = []

        # 3. Process each quiz to calculate stats
        for q_id, data in quizzes_data.items():
            # Sort exercises by ID (assuming standard naming like "EXERCISE#01") 
            # to determine "lastAnsweredQuestion" order
            sorted_exercises = sorted(data["exercises"], key=lambda x: x["exerciseId"])
            
            exercise_ids = [ex["exerciseId"] for ex in sorted_exercises]
            
            total_exercises = len(sorted_exercises)
            correct_count = 0
            attempted_count = 0
            last_answered_idx = -1

            for idx, ex in enumerate(sorted_exercises):
                ex_id = ex["exerciseId"]
                attempts = data["results"].get(ex_id, [])
                
                if attempts:
                    attempted_count += 1
                    last_answered_idx = idx + 1 # 1-based index for questions
                    
                    # Check if any attempt for this exercise was correct
                    if any(att.get("correct") is True for att in attempts):
                        correct_count += 1

            # Calculations
            # Score as ratio (correct / total)
            score_ratio = correct_count / total_exercises if total_exercises > 0 else 0
            
            # A quiz is finished if all exercises have at least one attempt
            is_finished = (attempted_count >= total_exercises) and total_exercises > 0

            output.append({
                "quizId": q_id.replace("QUIZ#", ""), # Cleaning prefix if exists
                "exerciseIds": exercise_ids,
                "score": round(score_ratio, 2),
                "finished": is_finished,
                "lastAnsweredQuestion": last_answered_idx if last_answered_idx != -1 else 0
            })

        return {
            "statusCode": 200,
            "headers": {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
            },
            "body": json.dumps(output)
        }

    except Exception as e:
        print(f"Error: {str(e)}")
        return {
            "statusCode": 500,
            "body": json.dumps({"error": "Internal Server Error", "details": str(e)})
        }