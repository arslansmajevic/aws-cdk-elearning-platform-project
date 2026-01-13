#!/bin/bash
set -e

LOCALSTACK_AUTH_TOKEN="${LOCALSTACK_AUTH_TOKEN:- }" # SET YOUR LOCALSTACK TOKEN HERE

CONFIG=${1:-baseline}
RUN=${2:-1}
CSV="results.csv"

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}=== Benchmark: $CONFIG - Run #$RUN ===${NC}"

# Init CSV
[ ! -f "$CSV" ] && echo "config,run,startup_time,deploy_time,total_time" > "$CSV"

# Check and start LocalStack
echo -e "\n${YELLOW}[1/3] Checking LocalStack...${NC}"

if docker ps | grep -q localstack-main; then
    docker stop localstack-main
    docker rm localstack-main
fi

# START TIMING
LOCALSTACK_START=$(date +%s)

# Start LocalStack based on config
case $CONFIG in
    baseline)
        echo "Starting LocalStack (BASELINE - full resources)..."
        localstack start -d
        ;;
    limited)
        echo "Starting LocalStack (LIMITED - 6 CPUs, 10GB RAM)..."
        docker run -d --name localstack-main \
            --cpus=6 --memory=10g \
            -p 4566:4566 \
            -e LOCALSTACK_AUTH_TOKEN="$LOCALSTACK_AUTH_TOKEN" \
            -v /var/run/docker.sock:/var/run/docker.sock \
            localstack/localstack-pro
        ;;
    constrained)
        echo "Starting LocalStack (CONSTRAINED - 3 CPUs, 4GB RAM)..."
        docker run -d --name localstack-main \
            --cpus=3 --memory=4g \
            -p 4566:4566 \
            -e LOCALSTACK_AUTH_TOKEN="$LOCALSTACK_AUTH_TOKEN" \
            -v /var/run/docker.sock:/var/run/docker.sock \
            localstack/localstack-pro
        ;;
esac

echo "Waiting for LocalStack to be ready..."
MAX_WAIT=120
ELAPSED=0
while ! curl -s -o /dev/null http://localhost:4566/_localstack/health; do
    if [ $ELAPSED -ge $MAX_WAIT ]; then
        echo -e "${RED}❌ LocalStack failed to start within ${MAX_WAIT}s${NC}"
        exit 1
    fi
    sleep 2
    ELAPSED=$((ELAPSED + 2))
    echo -n "."
done

LOCALSTACK_TIME=$(($(date +%s) - LOCALSTACK_START))
echo -e "\n${GREEN}✓ LocalStack started and ready in ${LOCALSTACK_TIME}s${NC}"

# Deploy backend
echo -e "\n${YELLOW}[2/3] Deploying backend to LocalStack...${NC}"

cd ../..
cd elearning-platform-backend

DEPLOY_START=$(date +%s)
npm run deploy > ../deploy.log 2>&1
DEPLOY_TIME=$(($(date +%s) - DEPLOY_START))

echo -e "${GREEN}✓ Backend deployed successfully in ${DEPLOY_TIME}s${NC}"
cd ..

# Save results
TOTAL_TIME=$((LOCALSTACK_TIME + DEPLOY_TIME))
echo "$CONFIG,$RUN,$LOCALSTACK_TIME,$DEPLOY_TIME,$TOTAL_TIME" >> "$CSV"

echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}Results:${NC}"
echo -e "  Config:     $CONFIG"
echo -e "  Run:        #$RUN"
echo -e "  Startup:    ${LOCALSTACK_TIME}s"
echo -e "  Deploy:     ${DEPLOY_TIME}s"
echo -e "  Total:      ${TOTAL_TIME}s"
echo -e "${GREEN}========================================${NC}"

# Cleanup
echo -e "\n${YELLOW}[3/3] Cleaning up...${NC}"
if [ "$CONFIG" = "baseline" ]; then
    localstack stop
else
    docker stop localstack-main
    docker rm localstack-main
fi

echo -e "${GREEN}✓ Done${NC}\n"