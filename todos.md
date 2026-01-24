# Feature Roadmap - Laravel Time Estimates

## Overall Progress

| Phase | Status | Progress |
|-------|--------|----------|
| **Phase 1: Core Workflow** | Complete | 100% |
| **Phase 2: Knowledge Base** | Complete | 100% |
| **Phase 3: Collaboration** | Complete | 100% |
| **Phase 4: Polish** | Pending | 10% |

**Last Updated:** 2026-01-24
**Tests Status:** 185 passing

---

## Next Immediate Actions

1. **Configure Resend API** - Add `RESEND_KEY` to `.env` and test email delivery
2. **Run TagSeeder** - Execute `ddev artisan db:seed --class=TagSeeder` in production

---

## Phase 3: Team Assignment & Collaboration

**Status:** Complete

### Completed
- [x] Create `estimate_user` pivot table for assignments
- [x] Add relationship methods to Estimate and User models
- [x] Add team assignment UI on estimate detail page
- [x] Create "My Assignments" filter on estimates index
- [x] Enhanced Dashboard with activity feed
- [x] Permission tests (who can assign)

---

## Phase 4: Email Notifications

**Status:** Implementation Complete (Pending Configuration)

### Infrastructure
- [x] Install Resend package (`composer require resend/resend-laravel`)
- [ ] Configure Resend in `.env` (add `RESEND_KEY`)
- [ ] Test mail configuration

### Implementation
- [x] Create `EstimateAssigned` notification class
- [x] Trigger notification in assignment logic
- [x] Email content design
- [x] Notification preferences (opt-in/opt-out via `email_notifications_enabled`)
- [x] Database notifications table migration
- [x] Duplicate notification prevention (only notify newly assigned users)

---

## Phase 4: Data Input & Filtering

### Completed
- [x] Seed suggested tags (TagSeeder created, run `ddev artisan db:seed --class=TagSeeder`)

---

## Testing Checklist

- [x] Phase 1: All core tests passing
- [x] Phase 2: Duplicate/convert, version history, tag management, search, import tests
- [x] Phase 3: Assignment relationship tests (team activity feed)
- [x] Phase 3: Permission tests (who can assign)
- [x] Phase 4: Email notification tests (mocked)
- [x] Phase 4: Delete permission tests

---

## Decisions Made

| Topic | Decision | Rationale |
|-------|----------|-----------|
| Project Types | Database table (admin manageable) | Flexibility without code changes |
| Row Deletion | All authenticated users (draft only) | Collaborative tool |
| Password Reset | Enable with Resend | User self-service |
| Client Management | Autocomplete from existing values | Simpler than separate table |
| Tags | Free-form with suggestions | Balance structure and flexibility |
| Estimate Types | Enum (rough/detailed) | Simple 2-state system |

---

## Key Files Reference

```
Backend:
├── app/Models/
│   ├── Estimate.php, ProjectType.php, Tag.php
│   ├── EstimateRow.php, EstimateInput.php
├── app/Http/Controllers/
│   ├── EstimateController.php
│   └── Admin/ProjectTypeController.php

Frontend:
└── resources/js/Pages/
    ├── Estimates/Index.jsx, Show.jsx
    └── Admin/ProjectTypes/Index.jsx, Users/Index.jsx
```

---

## Database Relationships

```
Estimate
├── belongsTo: User (owner), ProjectType, Estimate (parent)
├── hasMany: Estimate (children), EstimateRow
└── belongsToMany: Tag, User (assignments)

EstimateRow -> belongsTo: Estimate, hasMany: EstimateInput
EstimateInput -> belongsTo: EstimateRow, User
```
