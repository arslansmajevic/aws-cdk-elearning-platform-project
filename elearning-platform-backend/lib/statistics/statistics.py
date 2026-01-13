import json
import boto3
import os
from boto3.dynamodb.conditions import Key
from collections import defaultdict

dynamodb = boto3.resource("dynamodb")
TABLE_NAME = os.environ["DYNAMO_TABLE_NAME"]
table = dynamodb.Table(TABLE_NAME)

CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Content-Type': 'application/json'
}

def handler(event, context):
    try:
        body = json.loads(event.get("body", "{}")) if event.get("body") else {}
        user_id = body.get("userId") or (event.get("queryStringParameters") or {}).get("userId")

        if not user_id:
            return {"statusCode": 400, "headers": CORS_HEADERS, "body": json.dumps({"error": "userId is required"})}

        response = table.query(KeyConditionExpression=Key("userId").eq(user_id))
        items = response.get("Items", [])

        # 1. Map Exercise IDs to their Quiz IDs and store exercise details
        # We need this because RESULT items don't have quizId
        exercise_to_quiz = {}
        quizzes_data = defaultdict(lambda: {"exercises": [], "attempted_refs": set(), "result_timestamps": []})

        # First pass: Process all EXERCISE items
        for item in items:
            if item.get("entityType") == "EXERCISE":
                q_id = item.get("quizId")
                ex_id = item.get("exerciseId")
                if q_id and ex_id:
                    exercise_to_quiz[ex_id] = q_id
                    quizzes_data[q_id]["exercises"].append(item)

        # Second pass: Process all RESULT items to mark attempts
        for item in items:
            if item.get("entityType") == "RESULT":
                ex_ref = item.get("exerciseRef")
                if ex_ref in exercise_to_quiz:
                    target_quiz_id = exercise_to_quiz[ex_ref]
                    quizzes_data[target_quiz_id]["attempted_refs"].add(ex_ref)
                    timestamp = item.get("timestamp")
                    if timestamp:
                        quizzes_data[target_quiz_id]["result_timestamps"].append(timestamp)

        output = []

        # 3. Process each quiz to calculate stats
        for q_id, data in quizzes_data.items():
            exercises = data["exercises"]
            if not exercises:
                continue

            attempted_refs = data["attempted_refs"]

            # SORTING: Attempted items first, then by createdAt
            # (False < True, so we use 'is_not_attempted' to put attempted first)
            sorted_exercises = sorted(
                exercises, 
                key=lambda x: (x["exerciseId"] not in attempted_refs, x.get("createdAt", ""))
            )
            
            exercise_ids = []
            solved_count = 0
            last_answered_idx = 0
            
            for idx, ex in enumerate(sorted_exercises):
                ex_id = ex["exerciseId"]
                is_attempted = ex_id in attempted_refs
                
                # Append cleaned ID
                exercise_ids.append(ex_id.replace("EXERCISE#", ""))
                
                # Score: How many have 'solved': True
                if ex.get("solved") is True:
                    solved_count += 1
                
                # Last Answered: Index of the last item that has an attempt
                if is_attempted:
                    last_answered_idx = idx + 1

            total_count = len(exercises)
            # Finished: Do all exercises in this quiz have at least one result?
            is_finished = len(attempted_refs) >= total_count
            
            # Get the latest answer timestamp
            result_timestamps = data["result_timestamps"]
            last_answered_at = max(result_timestamps) if result_timestamps else ""

            output.append({
                "quizId": q_id.replace("QUIZ#", ""),
                "exerciseType": exercises[0].get("type", "unknown"),
                "exerciseIds": exercise_ids,
                "score": solved_count,
                "finished": is_finished,
                "lastAnsweredQuestion": last_answered_idx,
                "lastAnsweredAt": last_answered_at
            })

        return {
            "statusCode": 200,
            "headers": CORS_HEADERS,
            "body": json.dumps(output)
        }

    except Exception as e:
        print(f"Error: {str(e)}")
        return {"statusCode": 500, "headers": CORS_HEADERS, "body": json.dumps({"error": str(e)})}