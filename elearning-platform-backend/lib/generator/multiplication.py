import json

def handler(event, context):
    """
    Simple AWS Lambda hello world handler.
    """

    print("Received event:", json.dumps(event))
    return {
        "statusCode": 200,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps({"message": "Hello, World!"})
    }