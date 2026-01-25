# Feature Roadmap - Laravel Time Estimates

## Priority Tasks

### Security: Fix User Enumeration in Password Reset (Low Priority)

**File:** `app/Http/Controllers/Auth/PasswordResetLinkController.php`

**Problem:** The current implementation returns different error messages depending on whether an email exists in the database or not. This allows attackers to discover valid user emails by trying different addresses.

**Current code (lines 43-49):**
```php
if ($status == Password::RESET_LINK_SENT) {
    return back()->with('status', __($status));
}

throw ValidationException::withMessages([
    'email' => [trans($status)],
]);
```

**Fix:** Always return a success message regardless of whether the email exists. Replace the if/throw block with:
```php
// Always return success message to prevent user enumeration
return back()->with('status', __('passwords.sent'));
```

This way attackers cannot tell if an email is registered or not.

---

### Security: Add Rate Limiting to Password Reset Route (Low Priority)

**File:** `routes/auth.php`

**Problem:** The `POST /forgot-password` route is not rate-limited. An attacker could spam password reset requests to:
1. Flood a user's inbox
2. Enumerate emails (if the enumeration fix above is not applied)
3. Waste server resources sending emails

**Current code (line 22-23):**
```php
Route::post('forgot-password', [PasswordResetLinkController::class, 'store'])
    ->name('password.email');
```

**Fix:** Add throttle middleware to limit requests. Change to:
```php
Route::post('forgot-password', [PasswordResetLinkController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('password.email');
```

This limits to 5 requests per minute per IP address, matching the login rate limit.

---

No other pending tasks.

---

## Testing Status

217 tests passing (including 11 new ActivityService tests and 15 new feature tests)

---

## Tech Decisions

| Topic | Decision | Rationale |
|-------|----------|-----------|
| Project Types | Database table | Flexibility without code changes |
| Row Deletion | All authenticated users (draft) | Collaborative tool |
| Password Reset | Resend | User self-service |
| Client Management | Autocomplete | Simpler than separate table |
| Tags | Free-form with suggestions | Balance structure and flexibility |
| Estimate Types | Enum (rough/detailed) | Simple 2-state system |
