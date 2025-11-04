import json

def lambda_handler(event, context):
    """
    Simple AWS Lambda hello world handler.
    """
    return {
        "statusCode": 200,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps({"message": "Hello, World!"})
    }