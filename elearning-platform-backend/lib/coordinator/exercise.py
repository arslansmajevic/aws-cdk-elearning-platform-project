import json
import boto3
import os
from boto3.dynamodb.conditions import Key, Attr

dynamodb = boto3.resource("dynamodb")
TABLE_NAME = os.environ["EXERCISES_TABLE_NAME"]
table = dynamodb.Table(TABLE_NAME)

CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Content-Type': 'application/json'
}

def handler(event, context):
    try:
        query_params = event.get("queryStringParameters") or {}
        user_id = query_params.get("userId")
        exercise_id = query_params.get("exerciseId")
        quiz_id = query_params.get("quizId")

        if not user_id:
            return {
                "statusCode": 400,
                "headers": CORS_HEADERS,
                "body": json.dumps({"error": "userId is required"})
            }

        # --- CASE 1: Fetch Specific Exercise + Its Attempts ---
        if exercise_id:
            # 1. Get the main exercise item
            ex_response = table.get_item(
                Key={
                    "userId": user_id,
                    "exerciseId": f"EXERCISE#{exercise_id}"
                }
            )
            exercise = ex_response.get("Item")

            if not exercise:
                return {
                    "statusCode": 404,
                    "headers": CORS_HEADERS,
                    "body": json.dumps({"error": "Exercise not found"})
                }

            # 2. Query for all results related to this exercise
            # Note: We use the userId + Filter on exerciseRef 
            # (since exerciseRef is NOT a primary key, this works!)
            attempts_response = table.query(
                KeyConditionExpression=Key("userId").eq(user_id),
                FilterExpression=Attr("entityType").eq("RESULT") & Attr("exerciseRef").eq(f"EXERCISE#{exercise_id}")
            )
            
            # 3. Attach attempts to the exercise object
            exercise["solutionAttempts"] = attempts_response.get("Items", [])

            return {
                "statusCode": 200,
                "headers": CORS_HEADERS,
                "body": json.dumps(exercise)
            }

        # --- CASE 2: Fetch List of Exercises (Existing Logic) ---
        query_kwargs = {
            "KeyConditionExpression": Key("userId").eq(user_id)
        }
        
        filter_expression = Attr("entityType").eq("EXERCISE")
        if quiz_id:
            filter_expression = filter_expression & Attr("quizId").eq("QUIZ#" + quiz_id)
            
        query_kwargs["FilterExpression"] = filter_expression
        
        response = table.query(**query_kwargs)
        return {
            "statusCode": 200,
            "headers": CORS_HEADERS,
            "body": json.dumps({
                "count": len(response.get("Items", [])),
                "exercises": response.get("Items", [])
            })
        }

    except Exception as e:
        print(f"Error: {str(e)}")
        return {
            "statusCode": 500,
            "headers": CORS_HEADERS,
            "body": json.dumps({"message": "Internal Server Error", "details": str(e)})
        }