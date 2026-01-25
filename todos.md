# Feature Roadmap - Laravel Time Estimates

## Completed Tasks

### [DONE] Security: Fix User Enumeration in Password Reset

**File:** `app/Http/Controllers/Auth/PasswordResetLinkController.php`

**Implementation:** Always returns a generic success message (`passwords.sent`) regardless of whether the email exists in the database. This prevents attackers from discovering valid user emails.

**Tests added:**
- `test_reset_password_link_returns_success_for_nonexistent_email`
- `test_reset_password_link_returns_same_message_for_valid_and_invalid_email`

---

### [DONE] Security: Add Rate Limiting to Password Reset Route

**File:** `routes/auth.php`

**Implementation:** Added `throttle:5,1` middleware to limit password reset requests to 5 per minute per IP address. This prevents:
1. Inbox flooding attacks
2. Email enumeration attempts
3. Server resource exhaustion from email spam

**Tests added:**
- `test_reset_password_link_rate_limiting`

---

## Priority Tasks

No pending tasks.
