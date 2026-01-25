# Feature Roadmap - Laravel Time Estimates

## Priority Tasks

1. **Refine Impersonation Feature**
   - Disabled users should have disabled impersonation button
   - Impersonation button should have a tooltip

---

## Completed

- [x] **Impersonation Feature** - Allow admins to impersonate users
  - Impersonate button in user management (admin only)
  - Visual indicator (red "Impersonating" badge) when active
  - "Exit Impersonation" replaces logout during impersonation
  - Session-based with database tracking via `impersonated_by` column
  - Full test coverage (12 tests)

---

## Testing Status

229 tests passing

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
| Impersonation | Session + DB tracking | Secure admin-only feature |
