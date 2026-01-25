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

- [ ] Dashboard changes
    - Team Activity show max 20 lines + an expand button
    - Update Assigned to You view to only show unlocked estimates
    - Assigned to You should be above Recently Edited
## Completed Tasks

- [x] Add admin test mail page with email input, send button, and error feedback to verify mail configuration
- [x] Add email notifications toggle in user settings to allow users to configure email_notifications_enabled
- [x] Use `notifyNow()` instead of `notify()` in EstimateController to send emails instantly without queue worker
