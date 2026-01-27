#!/usr/bin/env bash

# Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Move to the parent directory of the script
cd "$SCRIPT_DIR/.." || exit 1

# Function to count pending tasks in todos.md
count_pending_tasks() {
    grep -c "^- \[ \]" todos.md 2>/dev/null || echo "0"
}

echo "Planning mode - updating todos.md"
echo "Current directory: $(pwd)"
PENDING=$(count_pending_tasks)
echo "Current pending tasks: $PENDING"
echo ""

# Logic to handle piped input vs interactive input
if [ -t 0 ]; then
    # Input is coming from a terminal (interactive)
    read -p "Enter your planning request: " INPUT
else
    # Input is being piped in
    INPUT=$(cat)
fi

if [[ -z "$INPUT" ]]; then
    echo "No input provided. Exiting."
    exit 1
fi

# Execute the planning agent
opencode run -m zai-coding-plan/glm-4.7 "
You are a project planning assistant. Your ONLY job is to update @todos.md based on the user's request.

BEFORE UPDATING TODOS.MD:
1. Read @AGENTS.md to understand the project guidelines and conventions
2. Check the project structure to understand the codebase architecture
3. Ask clarifying questions using the question tool if anything is unclear about the user's request

STRICT RULES:
- ONLY update @todos.md - do NOT edit any other files
- Do NOT write or modify any code
- Do NOT create new files (except updating todos.md)
- Keep the existing structure of todos.md
- Be concise and clear in task descriptions
- Mark new tasks with '- [ ]' to indicate they are pending (MANDATORY - the workflow script will break without this)
- Mark completed tasks with '- [x]' to indicate they are done
- If a task needs manual review, APPEND it to @todos-for-review.md (this file is APPEND-ONLY - never delete or modify existing entries)

USER REQUEST:
$INPUT

After updating todos.md, commit the changes with a descriptive message starting with 'docs: '
"

echo ""
echo "Planning session completed."
PENDING=$(count_pending_tasks)
echo "New pending tasks count: $PENDING"
