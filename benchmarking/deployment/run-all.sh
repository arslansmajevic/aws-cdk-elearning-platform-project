#!/bin/bash
set -e

echo "========================================"
echo "  DEPLOYMENT BENCHMARK"
echo "  3 configs × 3 runs = 9 tests"
echo "  Estimated time: ~12 minutes"
echo "========================================"
echo ""
read -p "Press Enter to start..."

# Test baseline (full resources)
echo ""
echo "Testing BASELINE config (full resources)..."
for i in {1..3}; do
    ./benchmark.sh baseline $i
    [ $i -lt 3 ] && sleep 5
done

# Test limited (4 CPUs, 8GB)
echo ""
echo "Testing LIMITED config (4 CPUs, 8GB RAM)..."
for i in {1..3}; do
    ./benchmark.sh limited $i
    [ $i -lt 3 ] && sleep 5
done

# Test constrained (2 CPUs, 4GB)
echo ""
echo "Testing CONSTRAINED config (2 CPUs, 4GB RAM)..."
for i in {1..3}; do
    ./benchmark.sh constrained $i
    [ $i -lt 3 ] && sleep 5
done

echo ""
echo "========================================"
echo "  ✓ ALL TESTS COMPLETE!"
echo "========================================"
echo "Results saved to: results.csv"
echo ""
cat results.csv