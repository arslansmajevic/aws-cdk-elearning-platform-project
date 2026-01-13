#!/bin/bash
set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}========================================"
echo "  API BENCHMARK SUITE"
echo "  3 configs × 6 runs = 18 total tests"
echo "  Estimated time: ~15 minutes"
echo -e "========================================${NC}"
echo ""

# Hardware configs
declare -A CPUS=( ["baseline"]=8 ["limited"]=4 ["constrained"]=2 )
declare -A MEMORY=( ["baseline"]="12g" ["limited"]="8g" ["constrained"]="4g" )

# Initialize CSV
CSV="api_results.csv"
echo "config,run,step,endpoint,time_ms,status,details" > "$CSV"

# Test each configuration
for config in baseline limited constrained; do
    echo ""
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}Testing: $config (${CPUS[$config]} CPUs, ${MEMORY[$config]} RAM)${NC}"
    echo -e "${GREEN}========================================${NC}"
    
    for run in {1..3}; do
        echo ""
        echo -e "${YELLOW}--- $config - Run $run/6 ---${NC}"
        
        
        # Run API tests
        ./test-lambdas.sh $config $run
        
                
        # Wait between runs
        if [ $run -lt 6 ]; then
            echo "Waiting 5s..."
            sleep 5
        fi
    done
done

echo ""
echo -e "${GREEN}========================================"
echo "  ✓ ALL TESTS COMPLETE!"
echo -e "========================================${NC}"
echo ""
echo "Results saved to: $CSV"
echo ""

# Show summary
echo "Summary by configuration:"
echo "========================="
for config in baseline limited constrained; do
    echo ""
    echo "$config:"
    grep "^$config," "$CSV" | awk -F',' '{
        if ($3 == "3-Generate-30-Exercises") print "  Generate 30: " $5 "ms"
        if ($3 == "4-Submit-Solution") print "  Submit: " $5 "ms"  
        if ($3 == "5-Check-Solved") print "  Check Solved: " $5 "ms (" $7 ")"
    }' | head -6
done