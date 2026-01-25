#!/usr/bin/env bash

# Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Move to the parent directory of the script
cd "$SCRIPT_DIR/.." || exit 1

echo "Planning mode - updating todos.md"
echo "Current directory: $(pwd)"
echo ""
echo "Enter your planning request (press Enter twice to submit):"
echo ""

# Read multi-line input
INPUT=""
while IFS= read -r line; do
    if [[ -z "$line" ]]; then
        break
    fi
    INPUT+="$line"$'\n'
done

if [[ -z "$INPUT" ]]; then
    echo "No input provided. Exiting."
    exit 1
fi

# Execute the planning agent
opencode run -m zai-coding-plan/glm-4.7 "
You are a project planning assistant. Your ONLY job is to update @todos.md based on the user's request.

STRICT RULES:
- ONLY update @todos.md - do NOT edit any other files
- Do NOT write or modify any code
- Do NOT create new files (except updating todos.md)
- Keep the existing structure of todos.md
- Be concise and clear in task descriptions

USER REQUEST:
$INPUT

After updating todos.md, commit the changes with a descriptive commit message starting with 'docs: '
"

echo ""
echo "Planning session completed."
