import os
import json
import boto3
from boto3.dynamodb.conditions import Key, Attr

dynamodb = boto3.resource('dynamodb')
sns = boto3.client('sns')

TABLE_NAME = os.environ['TABLE_NAME']
TOPIC_MAP = {
    "addition": os.environ['ADDITION_TOPIC_ARN'],
    "multiplication": os.environ['MULTIPLICATION_TOPIC_ARN'],
    "derivative": os.environ['DERIVATIVES_TOPIC_ARN']
}

table = dynamodb.Table(TABLE_NAME)

def handler(event, context):
    for record in event['Records']:
        if record['eventName'] == 'INSERT':
            new_image = record['dynamodb']['NewImage']
            exercise_id_attr = new_image['exerciseId']['S']
            
            if not exercise_id_attr.startswith("RESULT#"):
                continue
                
            user_id = new_image['userId']['S']
            exercise_type = new_image['type']['S']
            # The Evaluator stores the original exercise ID in 'exerciseRef'
            original_exercise_id = new_image['exerciseRef']['S']
            
            print(f"Result for {original_exercise_id} detected. Evaluating threshold...")

            # 1. Fetch current exercises and results for this user/type
            response = table.query(
                KeyConditionExpression=Key('userId').eq(user_id),
                FilterExpression=Attr('type').eq(exercise_type)
            )
            items = response.get('Items', [])
            
            # 2. Identify the specific Quiz ID for the current exercise
            # and check if a new quiz has already been generated for this set
            current_exercise_item = next((i for i in items if i['exerciseId'] == original_exercise_id), None)
            if not current_exercise_item or current_exercise_item.get('newQuizGenerated') is True:
                print("Quiz already marked as generated or exercise not found. Skipping.")
                continue

            target_quiz_id = current_exercise_item.get('quizId')

            # 3. Count unique attempted exercises within THIS quiz
            quiz_exercises = [i for i in items if i.get('quizId') == target_quiz_id]
            exercise_ids_in_quiz = {i['exerciseId'] for i in quiz_exercises}
            
            result_refs = {i['exerciseRef'] for i in items if i['exerciseId'].startswith("RESULT#")}
            
            attempted_in_quiz = exercise_ids_in_quiz.intersection(result_refs)
            attempted_count = len(attempted_in_quiz)
            
            print(f"Quiz {target_quiz_id}: {attempted_count} exercises attempted.")

            # 4. Trigger logic if threshold is reached
            if attempted_count >= 5:
                print(f"Threshold reached. Generating new quiz and updating flags...")
                
                # A. Mark all exercises in this quiz as 'newQuizGenerated = True'
                # This prevents this logic from running again on the 6th, 7th attempt
                for ex in quiz_exercises:
                    table.update_item(
                        Key={'userId': user_id, 'exerciseId': ex['exerciseId']},
                        UpdateExpression="SET newQuizGenerated = :t",
                        ExpressionAttributeValues={":t": True}
                    )

                # B. Notify the Generator
                topic_arn = TOPIC_MAP.get(exercise_type)
                if topic_arn:
                    sns.publish(
                        TopicArn=topic_arn,
                        Message=json.dumps({"userId": user_id, "count": 10})
                    )
                    print(f"SNS notification sent for {exercise_type}.")
            
    return {"statusCode": 200}