#!/bin/bash
set -e

CONFIG=${1:-baseline}
RUN=${2:-1}

echo "=== API Performance Test - $CONFIG Config - Run #$RUN ==="
echo ""

# Read backend URL from frontend/.env
if [ -f "../frontend/.env" ]; then
    API_URL=$(grep REACT_APP_API_URL ../frontend/.env | cut -d'=' -f2 | tr -d ' ')
    echo "✓ API URL: $API_URL"
else
    echo "❌ frontend/.env not found!"
    exit 1
fi

echo ""

# CSV file
CSV="api_results.csv"
if [ ! -f "$CSV" ]; then
    echo "config,run,step,endpoint,time_ms,status,details" > "$CSV"
fi

# Test user
TEST_EMAIL="benchmark-$(date +%s)@test.com"
TEST_PASSWORD="Test123!"

# Measure single request
measure() {
    local name=$1
    local method=$2
    local path=$3
    local data=$4
    local auth=$5
    
    echo -n "$name... "
    
    start=$(date +%s%3N)
    
    if [ -z "$data" ]; then
        if [ ! -z "$auth" ]; then
            response=$(curl -sk -w "\n%{http_code}" \
                -X $method "$API_URL$path" \
                -H "Authorization: Bearer $auth" 2>/dev/null)
        else
            response=$(curl -sk -w "\n%{http_code}" -X $method "$API_URL$path" 2>/dev/null)
        fi
    else
        if [ ! -z "$auth" ]; then
            response=$(curl -sk -w "\n%{http_code}" \
                -X $method "$API_URL$path" \
                -H "Content-Type: application/json" \
                -H "Authorization: Bearer $auth" \
                -d "$data" 2>/dev/null)
        else
            response=$(curl -sk -w "\n%{http_code}" \
                -X $method "$API_URL$path" \
                -H "Content-Type: application/json" \
                -d "$data" 2>/dev/null)
        fi
    fi
    
    end=$(date +%s%3N)
    time_ms=$((end - start))
    
    status=$(echo "$response" | tail -1)
    body=$(echo "$response" | head -n -1)
    
    echo "$body" > /tmp/response.json
    
    if [ "$status" -ge "200" ] && [ "$status" -lt "400" ]; then
        echo "✓ ${time_ms}ms"
        echo "$CONFIG,$RUN,$name,$method $path,$time_ms,OK," >> "$CSV"
        return 0
    else
        echo "❌ Failed (HTTP $status)"
        echo "$CONFIG,$RUN,$name,$method $path,$time_ms,FAILED," >> "$CSV"
        return 1
    fi
}

echo "=== Running Tests ==="
echo ""

# 1. Register
measure "1-Register" "POST" "/register" \
    "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASSWORD\",\"givenName\":\"Test\",\"familyName\":\"User\"}" ""

# 2. Login
measure "2-Login" "POST" "/login" \
    "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASSWORD\"}" ""

# Extract token
TOKEN=$(cat /tmp/response.json | grep -o '"IdToken"[[:space:]]*:[[:space:]]*"[^"]*"' | sed 's/.*"\([^"]*\)"$/\1/')

# 3. Get Exercise + Wait for all 30 to load
echo ""
echo -n "3-Get Exercise & Wait for 30... "

GEN_START=$(date +%s%3N)

# Initial request
curl -sk "$API_URL/exercise?userId=$TEST_EMAIL" \
    -H "Authorization: Bearer $TOKEN" > /tmp/response.json 2>/dev/null

EXERCISE_COUNT=$(cat /tmp/response.json | grep -o '"count"[[:space:]]*:[[:space:]]*[0-9]*' | grep -o '[0-9]*$')

# Wait for 30 exercises
MAX_WAIT=60
ELAPSED=0

while [ "${EXERCISE_COUNT:-0}" -lt 30 ] && [ $ELAPSED -lt $MAX_WAIT ]; do
    sleep 2
    ELAPSED=$((ELAPSED + 2))
    
    curl -sk "$API_URL/exercise?userId=$TEST_EMAIL" \
        -H "Authorization: Bearer $TOKEN" > /tmp/response.json 2>/dev/null
    
    EXERCISE_COUNT=$(cat /tmp/response.json | grep -o '"count"[[:space:]]*:[[:space:]]*[0-9]*' | grep -o '[0-9]*$')
    echo -n "."
done

GEN_TIME=$(($(date +%s%3N) - GEN_START))

if [ "${EXERCISE_COUNT:-0}" -ge 30 ]; then
    echo " ✓ ${GEN_TIME}ms (30 exercises generated)"
    echo "$CONFIG,$RUN,3-Generate-30-Exercises,GET /exercise,$GEN_TIME,OK,30 exercises" >> "$CSV"
else
    echo " ⚠️ Only ${EXERCISE_COUNT:-0} exercises after ${MAX_WAIT}s"
    echo "$CONFIG,$RUN,3-Generate-30-Exercises,GET /exercise,$GEN_TIME,PARTIAL,${EXERCISE_COUNT} exercises" >> "$CSV"
fi

# Extract first unsolved addition exercise
python3 << 'EOF' > /tmp/exercise_info.txt 2>/dev/null || echo "" > /tmp/exercise_info.txt
import json

try:
    with open('/tmp/response.json', 'r') as f:
        data = json.load(f)
    
    if 'exercises' in data:
        for ex in data['exercises']:
            if ex.get('type') == 'addition' and not ex.get('solved', False):
                exercise_id = ex.get('exerciseId', '').replace('EXERCISE#', '')
                problem = ex.get('problem', '')
                print(f"{exercise_id}|{problem}")
                break
except:
    pass
EOF

EXERCISE_INFO=$(cat /tmp/exercise_info.txt)

if [ ! -z "$EXERCISE_INFO" ]; then
    EXERCISE_ID=$(echo "$EXERCISE_INFO" | cut -d'|' -f1)
    PROBLEM=$(echo "$EXERCISE_INFO" | cut -d'|' -f2)
    
    echo "   Problem: $PROBLEM"
    
    # Calculate answer
    NUM1=$(echo "$PROBLEM" | awk '{print $1}')
    NUM2=$(echo "$PROBLEM" | awk '{print $3}')
    ANSWER=$((NUM1 + NUM2))
    
    # 4. Submit Solution
    measure "4-Submit-Solution" "POST" "/solution?exerciseId=$EXERCISE_ID" \
        "{\"userId\":\"$TEST_EMAIL\",\"userAnswer\":\"$ANSWER\",\"exerciseType\":\"addition\"}" "$TOKEN"
    
    # 5. Poll for solved status
    echo ""
    echo -n "5-Check-Solved... "
    MAX_WAIT_SOLVE=15
    ELAPSED_SOLVE=0
    SOLVED="false"
    CHECK_START=$(date +%s%3N)
    
    while [ "$SOLVED" = "false" ] && [ $ELAPSED_SOLVE -lt $MAX_WAIT_SOLVE ]; do
        sleep 1
        ELAPSED_SOLVE=$((ELAPSED_SOLVE + 1))
        
        response=$(curl -sk "$API_URL/exercise?userId=$TEST_EMAIL&exerciseId=$EXERCISE_ID" \
            -H "Authorization: Bearer $TOKEN" 2>/dev/null)
        
        if echo "$response" | grep -q '"solved"[[:space:]]*:[[:space:]]*true'; then
            SOLVED="true"
            CHECK_TIME=$(($(date +%s%3N) - CHECK_START))
            echo " ✓ ${CHECK_TIME}ms (solved after ${ELAPSED_SOLVE}s)"
            echo "$CONFIG,$RUN,5-Check-Solved,GET /exercise,$CHECK_TIME,OK,solved after ${ELAPSED_SOLVE}s" >> "$CSV"
            break
        fi
        echo -n "."
    done
    
    if [ "$SOLVED" = "false" ]; then
        CHECK_TIME=$(($(date +%s%3N) - CHECK_START))
        echo " ⚠️ Not solved after ${MAX_WAIT_SOLVE}s"
        echo "$CONFIG,$RUN,5-Check-Solved,GET /exercise,$CHECK_TIME,NOT_SOLVED," >> "$CSV"
    fi
    
    # 6. Get Statistics
    measure "6-Statistics" "GET" "/statistics?userId=$TEST_EMAIL" "" "$TOKEN"
fi

echo ""

rm -f /tmp/response.json /tmp/exercise_info.txt