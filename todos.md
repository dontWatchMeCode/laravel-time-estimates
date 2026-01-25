# Feature Roadmap - Laravel Time Estimates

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

## Next Tasks

- [ ] Improve estimate teammate assignment feature
    - Hide already assigned teammates in Assign Team Members modal
    - Prevent email notification when user assigns themselves

## Completed Tasks

- [x] Dashboard improvements
    - Team Activity shows max 20 lines with expand/collapse button
    - Assigned to You only shows draft (unlocked) estimates
    - Assigned to You section moved above Recently Edited

- [x] Add admin test mail page with email input, send button, and error feedback to verify mail configuration
- [x] Add email notifications toggle in user settings to allow users to configure email_notifications_enabled
- [x] Use `notifyNow()` instead of `notify()` in EstimateController to send emails instantly without queue worker
