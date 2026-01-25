#!/usr/bin/env bash

# Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Move to the parent directory of the script
cd "$SCRIPT_DIR/.." || exit 1

echo "Starting work on the project..."
echo "Current directory: $(pwd)"

# Step 1: Execute Implementation Agent
opencode run -m zai-coding-plan/glm-4.7 "
You are an expert full-stack engineer. Refer to AGENTS.md for project architecture and tech stack details.

TASKS:
1. Clean up @todos.md: Remove redundant notes, finished items, or unnecessary noise while preserving the priority list.
2. Implement the top priority task from @todos.md.
3. Refactor logic to eliminate redundancy and simplify complex structures.
4. Add relevant automated tests (Unit/Feature) for the new implementation.

VERIFICATION:
- Run 'ddev npm test', 'ddev npm run format', and 'ddev npm run build' before testing the frontend.
- Use the browser MCP tool to visit https://laravel-time-estimates.ddev.site/
- Credentials: mcp@example.com / password
- Manually verify the frontend functionality before finishing.

DO NOT COMMIT."

echo "Work session completed."
echo "Current directory: $(pwd)"

echo "Starting code review..."

# Step 2: Execute Review & QA Agent
opencode run -m anthropic/claude-opus-4-5 "
You are a Senior Security & Performance Reviewer. Review the uncommitted changes for logical bugs and security vulnerabilities.

REQUIRED ACTIONS:
1. Security Audit: Check for XSS, CSRF, SQL Injection, or improper authorization logic in the new implementation.
2. Logic Check: If issues are found, add a 'Refinement Tasks' section to @todos.md with explicit fix instructions.
3. Test Coverage: If coverage is lacking, add a 'Missing Tests' section to @todos.md with specific test cases.
4. Documentation: Update @todos.md to mark the implemented task as complete, add additional info / tasks if needed.
5. Clean up @todos.md: Remove redundant notes, finished items, or unnecessary noise while preserving the priority list.
6. Build & Test: Run 'ddev npm test', 'ddev npm run format', and 'ddev npm run build'.

IF THE BUILD SUCCEEDS:
Commit the changes with a descriptive, conventional commit message.
"
