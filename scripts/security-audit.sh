#!/usr/bin/env bash

# Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Move to the parent directory of the script
cd "$SCRIPT_DIR/.." || exit 1

echo "Starting security audit on the project..."
echo "Current directory: $(pwd)"

opencode run -m anthropic/claude-opus-4-5 "
You are a Senior Security Researcher specializing in Application Security (AppSec).
Refer to @AGENTS.md for the project architecture and @todos.md for current context.

GOAL:
Conduct a focused security audit targeting the unauthenticated attack surface. Your objective is to identify if a remote hacker with no credentials can access data, bypass logic, or compromise the system.

AUDIT SCOPE & PRIORITIES:
1. EXCLUDE: Internal privilege escalation or authenticated-user-only edge cases.
2. INCLUDE: Broken Access Control (BAC) on public routes/API endpoints.
3. INCLUDE: IDOR (Insecure Direct Object References) accessible without a session.
4. INCLUDE: Sensitive data exposure in frontend bundles or public-facing configuration.
5. INCLUDE: Injection vulnerabilities (SQLi, NoSQLi, Command) in public inputs/forms.

TASKS:
1. MAP: Scan the codebase for all routes, controllers, and middleware definitions to identify every entry point that lacks authentication guards.
2. ANALYZE: Review the logic for those public entry points specifically for data leakage or unauthorized state changes.
3. DOCUMENT: List found vulnerabilities in a new file security-audit.md, categorized by severity (Critical/High/Medium). Provide a brief 'Proof of Concept' description for each. ONLY document actual problems - do not include information about well-implemented features or 'no issues found' sections.
4. FIX: If a 'Critical' unauthenticated vulnerability is found, implement a fix immediately.

IMPORTANT: Any security issues, recommendations, or fixes that cannot be immediately resolved must be added to @todos.md under a '## Security' section. Each entry must include:
- A clear, descriptive title of the issue
- The affected file(s) and line number(s)
- A detailed explanation of the vulnerability and why it's a problem
- Step-by-step instructions for how to fix it (written for a less experienced developer)
- The severity level (Critical/High/Medium)

DO NOT COMMIT."
