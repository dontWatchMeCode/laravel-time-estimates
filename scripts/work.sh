#!/usr/bin/env bash

# Model configuration
IMPLEMENTATION_MODEL="zai-coding-plan/glm-4.7"
REVIEW_MODEL="anthropic/claude-opus-4-5"

# Parse command line arguments
USE_OPUS=true
for arg in "$@"; do
    case $arg in
    --no-opus)
        USE_OPUS=false
        REVIEW_MODEL="zai-coding-plan/glm-4.7"
        shift
        ;;
    *)
        echo "Unknown option: $arg"
        echo "Usage: $0 [--no-opus]"
        exit 1
        ;;
    esac
done

# Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Move to the parent directory of the script
cd "$SCRIPT_DIR/.." || exit 1

# Print model configuration and request confirmation
echo "=========================================="
echo "Work Session Configuration"
echo "=========================================="
echo "Implementation Model: $IMPLEMENTATION_MODEL"
echo "Review Model: $REVIEW_MODEL"
echo "=========================================="
read -p "Proceed with these models? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Aborted."
    exit 1
fi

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
    opencode run -m "$IMPLEMENTATION_MODEL" "
    You are an expert full-stack engineer. Refer to AGENTS.md for project architecture and tech stack details. For frontend work, follow @guides/react.md for React development standards.

TASKS:
1. Scan @todos.md and aggressively identify all related/similar tasks that can be completed together (same feature area, same component, overlapping logic, dependent tasks). This is REQUIRED - do not work on isolated tasks unless absolutely necessary.
2. Implement ALL identified related tasks in a single session, marking each completed task with '- [x]' in todos.md.
3. Refactor logic to eliminate redundancy and simplify complex structures across all implemented features.
4. Add relevant automated tests (Unit/Feature) for all new implementations.

IMPORTANT: When tasks are completed & tested, APPEND them to @todos-for-review.md with a one-line description and timestamp. This file is APPEND-ONLY - never delete or modify existing entries.

VERIFICATION:
- Run 'ddev artisan test' for relevant PHP unit tests, 'ddev npm test', 'ddev npm run format', and 'ddev npm run build'.
- Use the browser MCP tool to visit https://laravel-time-estimates.ddev.site/
- Credentials: mcp@example.com / password
- Manually verify the frontend functionality before finishing.

DO NOT COMMIT."

    echo "Work session completed."
    echo "Current directory: $(pwd)"

    echo "Starting code review..."

    # Step 2: Execute Review & QA Agent
    opencode run -m "$REVIEW_MODEL" "
You are a Senior Security & Performance Reviewer. Review the uncommitted changes for logical bugs and security vulnerabilities.

REQUIRED ACTIONS:
1. Security Audit: Check for XSS, CSRF, SQL Injection, or improper authorization logic in the new implementation.
2. Logic Check: If issues are found, add a 'Refinement Tasks' section to @todos.md with explicit fix instructions.
3. Test Coverage: If coverage is lacking, add a 'Missing Tests' section to @todos.md with specific test cases.
4. Documentation: Update @todos.md to mark the implemented task as complete with '- [x]', add additional info / tasks if needed.
5. Clean up @todos.md: Remove redundant notes, finished items, or unnecessary noise while preserving the priority list.
6. Review @todos-for-review.md: Check the items appended by the implementation agent. If descriptions are unclear, incomplete, or incorrect, APPEND corrected/improved entries (do not modify existing lines - this file is APPEND-ONLY). Use format: '- [corrected] Original item description -> Improved description'

DO NOT RUN TESTS, BUILD, OR USE BROWSER/PLAYWRIGHT TOOLS. Initial testing was already done by the implementation agent.

IF THE BUILD SUCCEEDS:
Commit the changes with a descriptive, conventional commit message. If the current branch is 'dev', 'dev/*', 'feat/*', or any other non-main/master branch, also push the changes to remote after committing.
"

    echo "----------------------------------------"
    echo "Task cycle completed. Checking for more tasks..."
    # Sleep 1 to prevent accidental infinite loop stress during testing
    sleep 1
    echo "----------------------------------------"
done

echo "All tasks completed!"
