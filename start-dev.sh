#!/bin/bash

# This script starts LocalStack, deploys the backend, and starts the frontend

set -e  # Exit on error

echo "Starting E-Learning Platform Development Environment..."

# Color codes for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check and start LocalStack
echo -e "\n${YELLOW}[1/4] Checking LocalStack...${NC}"
if ! docker ps | grep -q localstack-main; then
    echo "Starting LocalStack..."
    localstack start -d
    echo "Waiting for LocalStack to be ready..."
    
    # Wait for LocalStack health endpoint to respond
    MAX_WAIT=60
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
    echo -e "${GREEN}✓ LocalStack started and ready${NC}"
else
    echo -e "${GREEN}✓ LocalStack is already running${NC}"
fi

# Deploy backend
echo -e "\n${YELLOW}[2/4] Deploying backend to LocalStack...${NC}"
cd elearning-platform-backend
npm run deploy
echo -e "\n${GREEN}✓ Backend deployed successfully${NC}"

# Start frontend
echo -e "\n${YELLOW}[3/4] Starting frontend development server...${NC}"
cd ../frontend
npm start > /dev/null 2>&1 &
FRONTEND_PID=$!

# Trap to cleanup on exit
trap "echo -e '\n${YELLOW}Stopping frontend server...${NC}'; kill $FRONTEND_PID 2>/dev/null; exit" INT TERM

echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}[4/4] Development environment is ready!${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "\nPress Ctrl+C to stop the frontend server"
echo -e "${GREEN}========================================${NC}\n"

# Wait for frontend process
wait $FRONTEND_PID
