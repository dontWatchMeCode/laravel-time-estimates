# Security Audit Report

**Date:** January 18, 2026
**Project:** Laravel Collaborative Time Estimates
**Environment:** DDEV local / Railway production

---

## Critical Issues

### 1. APP_DEBUG=true in production

- **Location:** `.env:4`
- **Issue:** `APP_DEBUG=true` exposes stack traces and sensitive configuration data when deployed
- **Fix:** Set `APP_DEBUG=false` in production

---

### 2. SESSION_ENCRYPT=false

- **Location:** `.env:32`
- **Issue:** Session data is not encrypted in storage. If database is compromised, session data could be read.
- **Fix:** Set `SESSION_ENCRYPT=true`

---

### 3. APP_ENV=local

- **Location:** `.env:2`
- **Issue:** Environment should be `production` when deployed on Railway
- **Fix:** Set `APP_ENV=production`

---

## Medium Issues

### 4. Trust proxies is overly permissive

- **Location:** `bootstrap/app.php:20`
- **Issue:** `$middleware->trustProxies(at: '*')` trusts all proxies, which could enable IP spoofing attacks
- **Fix:** Limit to specific proxy IPs or use `configure` array

---

## Low/Info Issues

### 5. Default admin email in configuration

- **Location:** `app/Models/User.php:54,59`
- **Issue:** Admin status checks `config('estimates.admin_email')`. Hardcoded admin email is discoverable in `.env`.
- **Consider:** Remove email-based admin check, use only database `role` field for authorization

---

### 6. Trust proxy headers not configured

- **Location:** Missing in `.env`
- **Issue:** Missing `TRUSTED_PROXIES` environment variable
- **Fix:** Add `TRUSTED_PROXIES=*` or specific IPs in `.env`

---

## Positive Security Findings

- **Dependencies:** No vulnerable dependencies (composer audit & npm audit passed)
- **Authorization:** Proper authorization checks on all sensitive operations
- **Rate Limiting:** Configured for login (5 attempts/min) and API polling (100/min)
- **Input Validation:** Proper validation on all form requests
- **Password Hashing:** bcrypt with 12 rounds
- **CSRF Protection:** Enabled (Laravel default)
- **Blind Mode:** Properly hides sensitive data during drafting
- **User Deactivation:** Deactivated users are logged out immediately

---

## Recommended Actions

### Update `.env` for production deployment:

```bash
APP_ENV=production
APP_DEBUG=false
SESSION_ENCRYPT=true
TRUSTED_PROXIES=*  # or specific IPs
```

### Optional improvement for User model:

Consider refactoring `User::isAdmin()` to use only the database `role` field rather than checking against `config('estimates.admin_email')`:

```php
// Current (lines 52-55)
public function isAdmin(): bool
{
    return $this->role === 'admin' || $this->email === config('estimates.admin_email');
}

// Recommended
public function isAdmin(): bool
{
    return $this->role === 'admin';
}
```

---

## Files Reviewed

- `.env` / `.env.example`
- `routes/web.php`, `routes/auth.php`
- `bootstrap/app.php`
- `app/Http/Controllers/Admin/UserController.php`
- `app/Http/Controllers/EstimateController.php`
- `app/Http/Controllers/RowController.php`
- `app/Http/Controllers/InputController.php`
- `app/Models/User.php`, `Estimate.php`, `EstimateRow.php`, `EstimateInput.php`
- `app/Http/Middleware/CheckActiveUser.php`, `HandleInertiaRequests.php`
- `app/Http/Requests/*` (Form Requests)
- `composer.json`, `package.json`
