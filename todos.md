# Feature Roadmap - Laravel Time Estimates

## Priority Tasks

1. **Impersonation Feature** - Allow admins to impersonate users
   - Add impersonate button in user management
   - Show red pill indicator when impersonating
   - Replace logout with "Exit Impersonation" button during impersonation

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
