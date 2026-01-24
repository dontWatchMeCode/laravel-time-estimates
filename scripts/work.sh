#!/usr/bin/env bash

# Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Move to the parent directory of the script
cd "$SCRIPT_DIR/.." || exit 1

echo "Starting work on the project..."
echo "Current directory: $(pwd)"

# Run the opencode command
opencode run -m zai-coding-plan/glm-4.7 "Implement the top priority task from @todos.md.
Refactor the code to remove redundant logic and simplify complex/nested structures if you think it makes sense.
Additionally, include relevant automated tests (unit or feature) if they make sense for the use case.
DO NOT COMMIT.
VERIFICATION: Use the browser MCP tool to visit https://laravel-time-estimates.ddev.site/
Login with:
- Email: mcp@example.com
- Password: password
Verify that the new features work correctly on the frontend before stopping."

echo "Work session completed."
echo "Current directory: $(pwd)"

echo "Starting code review..."

opencode run -m anthropic/claude-opus-4-5 "Perform a code-only review of the uncommitted changes for logical bugs and security vulnerabilities.
1. IF (and only if) you find issues: Add a 'Refinement Tasks' section to @todos.md with explicit, step-by-step instructions for a weaker model to fix them.
2. If you identify areas that lack adequate test coverage, add a 'Missing Tests' section to @todos.md with detailed descriptions of the test cases that should be implemented.
3. Update @todos.md to mark the current task as complete.
4. Execute 'ddev npm test' and 'ddev npm run build'.
5. If the build succeeds, commit the changes with a descriptive message."
