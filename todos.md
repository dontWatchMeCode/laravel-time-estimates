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

- [ ] Use `notifyNow()` instead of `notify()` in EstimateController to send emails instantly without a queue worker - keeps ShouldQueue interface but bypasses queuing for this specific call, solving the issue where notification emails aren't being sent because no queue worker is running

## Completed Tasks

- [x] Add admin test mail page with email input, send button, and error feedback to verify mail configuration
- [x] Add email notifications toggle in user settings to allow users to configure email_notifications_enabled
