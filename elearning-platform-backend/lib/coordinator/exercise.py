import json
import boto3
import os
from boto3.dynamodb.conditions import Key, Attr

dynamodb = boto3.resource("dynamodb")
TABLE_NAME = os.environ.get("TABLE_NAME", "ExercisesTable")
table = dynamodb.Table(TABLE_NAME)

def handler(event, context):
    print("Received event:", json.dumps(event))

    try:
        query_params = event.get("queryStringParameters") or {}
        # Supporting both user_id and userId to be safe
        user_id = query_params.get("user_id") or query_params.get("userId")
        quiz_id = query_params.get("quizId")

        if not user_id:
            return {
                "statusCode": 400,
                "body": json.dumps({"error": "Query parameter 'user_id' is required"})
            }

       # Query by Partition Key
        query_kwargs = {
            "KeyConditionExpression": Key("userId").eq(user_id)
        }

        # Combine Filters: entityType must be EXERCISE
        filter_expression = Attr("entityType").eq("EXERCISE")
        
        # Add quizId filter if present
        if quiz_id:
            filter_expression = filter_expression & Attr("quizId").eq("QUIZ#" + quiz_id)
            
        query_kwargs["FilterExpression"] = filter_expression

        # Execute the query
        response = table.query(**query_kwargs)
        items = response.get("Items", [])

        return {
            "statusCode": 200,
            "headers": {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
            },
            "body": json.dumps({
                "user_id": user_id,
                "quiz_id_filter": quiz_id if quiz_id else "none",
                "count": len(items),
                "exercises": items
            })
        }

    except Exception as e:
        print(f"Error: {str(e)}")
        return {
            "statusCode": 500,
            "body": json.dumps({"message": "Internal Server Error", "details": str(e)})
        }