#!/usr/bin/env bash

# Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Move to the parent directory of the script
cd "$SCRIPT_DIR/.." || exit 1

echo "========================================="
echo "Plan & Work Session"
echo "========================================="
echo ""

# Step 1: Execute planning
echo "Step 1: Planning Phase"
echo "----------------------------------------"
bash scripts/plan.sh

if [ $? -ne 0 ]; then
    echo "Planning failed. Exiting."
    exit 1
fi

echo ""
echo "========================================="
echo ""

# Step 2: Execute work
echo "Step 2: Work Phase"
echo "----------------------------------------"
bash scripts/work.sh

echo ""
echo "========================================="
echo "Plan & Work session completed."
echo "========================================="
