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
        response = table.query(
            KeyConditionExpression=Key("userId").eq(user_id)
        )
        items = response.get("Items", [])

        # 2. Structure data into Quizzes
        quizzes_data = defaultdict(lambda: {"exercises": [], "results": defaultdict(list)})

        for item in items:
            entity_type = item.get("entityType")
            q_id = item.get("quizId")

            if entity_type == "EXERCISE" and q_id:
                quizzes_data[q_id]["exercises"].append(item)
            
            elif entity_type == "RESULT":
                ex_ref = item.get("exerciseRef")
                quizzes_data[q_id]["results"][ex_ref].append(item)

        output = []

        # 3. Process each quiz to calculate stats
        for q_id, data in quizzes_data.items():
            if not data["exercises"]:
                continue

            # Sort exercises by ID
            sorted_exercises = sorted(data["exercises"], key=lambda x: x["exerciseId"])
            
            # --- UPDATED: Remove prefix from each ID in the list ---
            exercise_ids = [ex["exerciseId"].replace("EXERCISE#", "") for ex in sorted_exercises]
            
            # Extract type from the first exercise
            exercise_type = sorted_exercises[0].get("type", "unknown")
            
            total_exercises = len(sorted_exercises)
            correct_count = 0
            attempted_count = 0
            last_answered_idx = -1

            for idx, ex in enumerate(sorted_exercises):
                ex_id = ex["exerciseId"]
                attempts = data["results"].get(ex_id, [])
                
                if attempts:
                    attempted_count += 1
                    last_answered_idx = idx + 1 
                    
                    if any(att.get("correct") is True for att in attempts):
                        correct_count += 1

            score_ratio = correct_count / total_exercises if total_exercises > 0 else 0
            is_finished = (attempted_count >= total_exercises) and total_exercises > 0

            output.append({
                "quizId": q_id.replace("QUIZ#", ""),
                "exerciseType": exercise_type,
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