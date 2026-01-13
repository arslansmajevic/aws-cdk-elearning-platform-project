import pytest
import requests
import json
import time
import os
import boto3

# config
user_email = "student@tuwien.ac.at"
user_password = "Password123!"

# helper for boto3 client with localstack settings
def get_boto3_client(service):
    return boto3.client(service,
        endpoint_url="http://localhost:4566",
        region_name="us-east-1",
        aws_access_key_id="test",
        aws_secret_access_key="test"
    )

# find api gateway url
def get_api_url():
    client = get_boto3_client("apigateway")
    response = client.get_rest_apis()
    items = response.get("items", [])
    
    if not items:
        raise Exception("no api gateway found")
    
    api_id = items[0]["id"]
    print(f"using api gateway: {api_id}")
    return f"http://localhost:4566/restapis/{api_id}/prod/_user_request_"

api_base_url = get_api_url()

# get cognito tokens
def get_tokens():
    client = get_boto3_client("cognito-idp")
    user_pools = client.list_user_pools(MaxResults=10)
    
    if not user_pools["UserPools"]:
        raise Exception("no user pool found")

    pool_id = user_pools["UserPools"][0]["Id"]
    clients = client.list_user_pool_clients(UserPoolId=pool_id)
    client_id = clients["UserPoolClients"][0]["ClientId"]

    resp = client.initiate_auth(
        ClientId=client_id,
        AuthFlow="USER_PASSWORD_AUTH",
        AuthParameters={"USERNAME": user_email, "PASSWORD": user_password}
    )
    return resp["AuthenticationResult"]

# simple math solver
def solve_problem(problem, type_str):
    try:
        if type_str == "addition":
            parts = problem.split("+")
            return str(int(parts[0].strip()) + int(parts[1].strip()))
        elif type_str == "multiplication":
            parts = problem.split("*")
            return str(int(parts[0].strip()) * int(parts[1].strip()))
        elif type_str == "derivative":
            return "2x" 
    except:
        return "0"

# load cloud pod state
@pytest.fixture(scope="session", autouse=True)
def setup_cloud_pod():
    print("loading cloud pod...")
    os.system("localstack pod load elearning-ready-state")
    time.sleep(5) 
    yield

# test full flow
def test_full_exercise_lifecycle():
    tokens = get_tokens()
    headers = {"Authorization": f"Bearer {tokens['IdToken']}", "Content-Type": "application/json"}
    
    print("fetching exercises...")
    resp = requests.get(f"{api_base_url}/exercise?userId={user_email}", headers=headers)
    assert resp.status_code == 200
    
    data = resp.json()
    exercises = data.get("exercises", data if isinstance(data, list) else [])
    assert len(exercises) > 0

    # pick exercise
    target = exercises[0]
    for ex in exercises:
        if ex.get("type") in ["addition", "multiplication"]:
            target = ex
            break

    ex_id = target["exerciseId"].replace("EXERCISE#", "")
    ex_type = target.get("type", "unknown")
    problem = target.get("problem", "0+0")
    
    print(f"solving {ex_type}: {problem}")
    
    # solve
    answer = solve_problem(problem, ex_type)
    payload = {
        "userId": user_email,
        "userAnswer": answer,
        "exerciseType": ex_type
    }
    
    resp_sol = requests.post(f"{api_base_url}/solution?exerciseId={ex_id}", json=payload, headers=headers)
    assert resp_sol.status_code in [200, 202]
    
    # wait for async result
    print("waiting for evaluator...")
    success = False
    for _ in range(10):
        time.sleep(2)
        resp_check = requests.get(f"{api_base_url}/exercise?userId={user_email}&exerciseId={ex_id}", headers=headers)
        
        if resp_check.status_code == 200:
            details = resp_check.json()
            if len(details.get("solutionAttempts", [])) > 0:
                success = True
                break
        
    assert success

# test image upload
def test_image_upload_download():
    tokens = get_tokens()
    headers = {"Authorization": f"Bearer {tokens['IdToken']}", "Content-Type": "application/json"}
    b64 = "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
    
    print("uploading image...")
    resp = requests.post(
        f"{api_base_url}/image?userId={user_email}",
        json={"image": b64, "userId": user_email},
        headers=headers
    )
    assert resp.status_code == 200
    
    print("verifying upload...")
    resp_get = requests.get(f"{api_base_url}/image?userId={user_email}", headers=headers)
    assert resp_get.status_code == 200
    assert "imageUrl" in resp_get.json()