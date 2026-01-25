# Feature Roadmap - Laravel Time Estimates

## Priority Tasks

- Project Types navigation visibility
  - Bug: Navigation link only shows for admins (`user.isAdmin`), not managers
  - Fix: Update `AuthenticatedLayout.jsx` to show "Project Types" nav for managers too (lines 56 and 209)

## Completed

- Project Types improvements
  - Removed slug column from database, model, factory, and UI
  - Managers can now access Project Types page (policy updated to use `isAdminOrManager()`)
  - Project type name is now clickable to open the edit modal

## Testing Status

234 tests passing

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
