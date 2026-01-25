#!/usr/bin/env bash

# Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Move to the parent directory of the script
cd "$SCRIPT_DIR/.." || exit 1

# Function to count pending tasks in todos.md
count_pending_tasks() {
    # Check if file exists first
    if [ ! -f "todos.md" ]; then
        echo "0"
        return
    fi

    # Use grep to find the pattern, then count lines manually with wc to avoid exit code issues
    # Added [[:space:]]* to handle potential indentation
    grep "^[[:space:]]*- \[ \]" todos.md | wc -l | tr -d ' '
}

# Loop while there are pending tasks
while true; do
    # Ensure we get a clean integer
    PENDING_TASKS=$(count_pending_tasks)

    # Safety check: if PENDING_TASKS is empty for some reason, default to 0
    : "${PENDING_TASKS:=0}"

    if [ "$PENDING_TASKS" -eq 0 ]; then
        echo "No pending tasks found. All tasks are complete."
        break
    fi

    echo "Starting work on the project... ($PENDING_TASKS pending tasks)"
    echo "Current directory: $(pwd)"

    # Step 1: Execute Implementation Agent
    echo "[TEST MODE] Skipping Implementation Agent..."
    # opencode run -m zai-coding-plan/glm-4.7 "..."

    echo "Work session completed."
    echo "Current directory: $(pwd)"

    echo "Starting code review..."

    # Step 2: Execute Review & QA Agent
    echo "[TEST MODE] Skipping Review & QA Agent..."
    # opencode run -m anthropic/claude-opus-4-5 "..."

    echo "----------------------------------------"
    echo "Task cycle completed. Checking for more tasks..."
    # Sleep 1 to prevent accidental infinite loop stress during testing
    sleep 1
    echo "----------------------------------------"
done

echo "All tasks completed!"
