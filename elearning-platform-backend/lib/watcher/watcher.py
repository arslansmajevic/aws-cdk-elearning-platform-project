import os
import json
import boto3
from boto3.dynamodb.conditions import Key, Attr

# Initialize clients outside the handler for performance (re-use across warm starts)
dynamodb = boto3.resource('dynamodb')
sns = boto3.client('sns')

TABLE_NAME = os.environ['TABLE_NAME']
# Map exercise types to the ARNs passed from CDK
TOPIC_MAP = {
    "addition": os.environ['ADDITION_TOPIC_ARN'],
    "multiplication": os.environ['MULTIPLICATION_TOPIC_ARN'],
    "derivative": os.environ['DERIVATIVES_TOPIC_ARN']
}

table = dynamodb.Table(TABLE_NAME)

def handler(event, context):
    for record in event['Records']:
        # Trigger logic on MODIFY (e.g., when 'solved' flips from False to True)
        if record['eventName'] == 'MODIFY':
            new_image = record['dynamodb']['NewImage']
            
            user_id = new_image['userId']['S']
            exercise_type = new_image['type']['S']
            
            # 1. Fetch count of remaining unsolved exercises
            response = table.query(
                KeyConditionExpression=Key('userId').eq(user_id),
                FilterExpression=Attr('type').eq(exercise_type) & Attr('solved').eq(False)
            )
            
            unsolved_count = response.get('Count', 0)
            
            # 2. Check threshold
            if unsolved_count < 5:
                print(f"Low stock: {unsolved_count} for {exercise_type}. Notifying generator...")
                
                # 3. Get the correct Topic ARN
                topic_arn = TOPIC_MAP.get(exercise_type)
                
                if topic_arn:
                    message = {
                        "userId": user_id,
                        "count": 10 # Requesting 10 new exercises
                    }
                    
                    sns.publish(
                        TopicArn=topic_arn,
                        Message=json.dumps(message)
                    )
                    print(f"Published to {exercise_type} topic.")
                else:
                    print(f"No topic found for type: {exercise_type}")
            
    return {"statusCode": 200}