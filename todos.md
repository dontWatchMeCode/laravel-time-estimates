# Feature Roadmap - Laravel Time Estimates

## Priority Tasks

- Project Types improvements
  - Remove slug column (not used - only displayed in admin UI, not used for routing or API)
  - Allow managers to access Project Types page (currently admin-only)
  - Make project type name clickable to open the "Update the project type name" modal

## Completed

- Impersonation Feature - Allow admins to impersonate users
  - Impersonate button in user management (admin only)
  - Visual indicator (red "Impersonating" badge) when active
  - "Exit Impersonation" replaces logout during impersonation
  - Session-based with database tracking via `impersonated_by` column
  - Disabled users cannot be impersonated (policy + UI enforcement)
  - Tooltip explains impersonation button state
  - Full test coverage (14 tests)

## Testing Status

231 tests passing

## Tech Decisions

| Topic | Decision | Rationale |
|-------|----------|-----------|
| Project Types | Database table | Flexibility without code changes |
| Row Deletion | All authenticated users (draft) | Collaborative tool |
| Password Reset | Resend | User self-service |
| Client Management | Autocomplete | Simpler than separate table |
| Tags | Free-form with suggestions | Balance structure and flexibility |
| Estimate Types | Enum (rough/detailed) | Simple 2-state system |
| Impersonation | Session + DB tracking | Secure admin-only feature |
