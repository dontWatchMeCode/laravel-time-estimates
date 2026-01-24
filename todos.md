# Feature Roadmap - Laravel Time Estimates

## Priority Tasks

1. **Run TagSeeder** - Execute `ddev artisan db:seed --class=TagSeeder` in production

---

## Completed Features

| Phase | Status |
|-------|--------|
| **Phase 1: Core Workflow** | Complete |
| **Phase 2: Knowledge Base** | Complete |
| **Phase 3: Collaboration** | Complete |
| **Phase 4: Email Notifications** | Complete |

---

## Email Notifications Implementation

- [x] Install Resend package (`resend/resend-laravel`)
- [x] Create `EstimateAssigned` notification class
- [x] Trigger notification in assignment logic
- [x] Notification preferences (opt-in/opt-out via `email_notifications_enabled`)
- [x] Database notifications table migration
- [x] Duplicate notification prevention (only notify newly assigned users)
- [x] Configure Resend mailer in `.env` (`MAIL_MAILER=resend`, `RESEND_API_KEY`)

---

## Testing

- [x] Core workflow tests
- [x] Knowledge base tests (duplicate, version history, tags, search, import)
- [x] Team assignment tests (relationship, activity feed, permissions)
- [x] Email notification tests (mocked)
- [x] Email mail configuration tests (Resend mailer)
- [x] Delete permission tests

**Tests Status:** 191 passing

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
