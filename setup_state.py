import boto3
import time
import os
import sys

# hardcode aws creds for localstack/windows
os.environ["AWS_DEFAULT_REGION"] = "us-east-1"
os.environ["AWS_ACCESS_KEY_ID"] = "test"
os.environ["AWS_SECRET_ACCESS_KEY"] = "test"

# config
user_email = "student@tuwien.ac.at"
user_password = "Password123!"
table_hint = "Exercises" 
endpoint_url = "http://localhost:4566"
region = "us-east-1"

def get_table_name(dynamodb):
    try:
        tables = dynamodb.list_tables()['TableNames']
        for t in tables:
            if table_hint in t:
                return t
        return tables[0] if tables else None
    except Exception as e:
        print(f"error listing tables: {e}")
        return None

def setup():
    print("setting up cloud pod state...")
    
    # init clients
    cognito = boto3.client("cognito-idp", endpoint_url=endpoint_url, region_name=region)
    dynamodb_client = boto3.client("dynamodb", endpoint_url=endpoint_url, region_name=region)
    
    # find user pool
    try:
        pools = cognito.list_user_pools(MaxResults=10)
    except Exception as e:
        print(f"error fetching pools: {e}")
        sys.exit(1)

    if not pools['UserPools']:
        print("no user pool found. did you run cdk deploy?")
        sys.exit(1)
    
    pool_id = pools['UserPools'][0]['Id']
    clients = cognito.list_user_pool_clients(UserPoolId=pool_id)
    if not clients['UserPoolClients']:
        print("no app client found")
        sys.exit(1)
        
    client_id = clients['UserPoolClients'][0]['ClientId']
    
    # register user
    print(f"registering {user_email}...")
    try:
        cognito.sign_up(
            ClientId=client_id,
            Username=user_email,
            Password=user_password,
            UserAttributes=[{'Name': 'email', 'Value': user_email}]
        )
        # auto confirm so we can login immediately
        cognito.admin_confirm_sign_up(
            UserPoolId=pool_id,
            Username=user_email
        )
        print("user registered and confirmed")
    except cognito.exceptions.UsernameExistsException:
        print("user already exists")
    except Exception as e:
        print(f"registration error: {e}")

    # wait for async generation
    table_name = get_table_name(dynamodb_client)
    if not table_name:
        print("error: no dynamodb table found")
        sys.exit(1)
        
    print(f"checking table '{table_name}' for exercises...")
    
    dynamodb = boto3.resource("dynamodb", endpoint_url=endpoint_url, region_name=region)
    table = dynamodb.Table(table_name)
    
    found = False
    for i in range(15):
        time.sleep(2)
        try:
            items = table.scan().get('Items', [])
            count = len(items)
            print(f"check {i+1}: {count} exercises found")
            
            if count >= 10:
                found = True
                break
        except Exception as e:
            print(f"scan error: {e}")
            
    if found:
        print("\nsuccess. state is ready.")
        print("run: localstack pod save elearning-ready-state")
    else:
        print("\nwarning: no exercises found.")
        print("check if lambda triggers are working")

if __name__ == "__main__":
    setup()