# Feature Roadmap

## Status: Phase 1 Complete ✅

**Last Updated:** 2026-01-23
**Current Commit:** `86ba4d2` - Phase 1: Project types, estimate types, and tags system

---

## 1. Workflow: Grob- vs. Feinschätzung (Rough vs. Detailed Estimates)

### Database & Backend
- [x] Add `estimate_type` field to estimates table (enum: `rough`, `detailed`)
- [x] Add `parent_estimate_id` field for versioning/inheritance (nullable, references estimates)
- [x] Create migration for new fields
- [x] Update Estimate model with new relationships (`parent()`, `children()`)
- [x] Add duplicate() method to convert rough → detailed estimate

### Frontend & UI
- [x] Add estimate type selector when creating new estimate (Grobschätzung / Schätzung)
- [x] Visual badge to distinguish rough vs. detailed estimates in list view
- [ ] Add "Convert to detailed estimate" button on rough estimates
  - Backend method exists, needs frontend button
- [ ] Show version history/lineage on estimate detail page

---

## 2. Knowledge Base & Similar Projects Search

### Database & Backend
- [x] Create `project_types` table (id, name, slug, created_at)
- [x] Add `project_type_id` foreign key to estimates table
- [x] Create ProjectType model with relationship to Estimate
- [x] Seed default project types (Website Relaunch, TYPO3 Upgrade, Web Application, etc.)
- [ ] Add admin UI to manage project types
- [x] Add `tags` system for estimates
  - [x] Create `tags` table (id, name, slug)
  - [x] Create `estimate_tag` pivot table
- [ ] Create search endpoint for similar projects
  - Search across: title, client_name, project_type, tags
  - Sort by: newest first (created_at DESC)
  - Filter by: project_type, tags

### Frontend & UI
- [ ] Add sidebar/panel on estimate detail page: "Similar Projects"
- [ ] Implement search bar with filters (project type, tags)
- [ ] Display search results with key info (title, client, hours, date)
- [x] Add project type selector to estimate creation/settings
- [ ] Add tag management UI (add/remove tags on estimates)

### Import Functionality
- [ ] "Import positions" button on similar project search results
- [ ] Modal to select which rows to import (checkboxes, select all)
- [ ] Import selected rows into current estimate
- [ ] Mark imported rows as "suggested" (needs confirmation)
- [ ] Visual indicator for suggested/imported rows (different background color, icon)
- [ ] "Confirm" / "Adjust" actions on suggested rows

---

## 3. Team Assignment & Collaboration

### Database & Backend
- [ ] Create `estimate_user` pivot table for assignments
  - Fields: estimate_id, user_id, role (optional: 'assigned', 'reviewer'), created_at
- [ ] Add relationship methods to Estimate model (`assignedUsers()`)
- [ ] Add relationship methods to User model (`assignedEstimates()`)

### Frontend & UI
- [ ] Add team assignment UI on estimate detail page
  - Multi-select dropdown to assign users
  - Show assigned users with avatars
- [ ] Create "My Assignments" filter/view on estimates index
  - Filter estimates where current user is assigned
- [ ] Enhance Dashboard with:
  - [ ] Recently edited estimates (by current user)
  - [ ] Estimates assigned to current user
  - [ ] Team activity feed (recent changes across all estimates)

---

## 4. Email Notifications

### Infrastructure
- [ ] Configure mail provider (SMTP/Mailgun/SES) in `.env`
- [ ] Test mail configuration with `php artisan tinker`

### Implementation
- [ ] Create `EstimateAssigned` notification class
- [ ] Trigger notification when user is assigned to estimate
- [ ] Email content: estimate title, client, link to estimate, who assigned them
- [ ] Consider: notification preferences (opt-out per user?)

---

## 5. Permissions & Administration

### Extended Delete Rights
- [ ] Review current row deletion logic in `RowController`
- [ ] Allow ALL authenticated users to delete ANY row in a draft estimate
- [ ] Update authorization checks: remove owner/admin restriction for row deletion
- [ ] Keep finalized estimate protection (only admins can modify)
- [ ] Add tests for new permission logic

### Mail & Password Reset Setup (Resend)
- [ ] Install Resend Laravel package: `composer require resend/resend-laravel`
- [ ] Add Resend API key to `.env`: `RESEND_API_KEY=re_xxxxx`
- [ ] Configure mail settings in `.env`:
  ```
  MAIL_MAILER=resend
  MAIL_FROM_ADDRESS=noreply@yourdomain.com
  MAIL_FROM_NAME="${APP_NAME}"
  ```
- [ ] Verify password reset flow works end-to-end
- [ ] Ensure "Forgot password?" link is visible on login page

---

## 6. Data Input & Filtering Improvements

### Client Autocomplete
- [ ] Create API endpoint for client suggestions (`/api/clients/search?q=`)
  - Query: `SELECT DISTINCT client_name FROM estimates WHERE client_name LIKE ?`
  - Return sorted list of matching client names
- [ ] Replace client_name text input with autocomplete/combobox component
  - Allow selecting existing client OR typing new name
  - Use shadcn/ui Combobox or similar component
- [ ] Add debounced search (300ms) to avoid excessive API calls

### Tagging System
- [ ] (Covered in section 2 - Knowledge Base)
- [ ] Add tag filter on estimates index page
- [ ] Add tag cloud/list in sidebar for quick filtering
- [ ] Suggested tags: "Komplex", "Bildungsangebot", "Custom Suche", etc.

---

## Decisions Made

| Topic | Decision |
|-------|----------|
| Project Types | Database table (admin can manage) |
| Row Deletion | All authenticated users can delete any row |
| Password Reset | Enable with Resend mail provider |
| Client Management | Autocomplete from existing `client_name` values |

---

## Priority Suggestion

### Phase 1 - Core Workflow
1. Estimate types (rough/detailed) with versioning
2. Project types field
3. Basic tagging system

### Phase 2 - Knowledge Base
4. Similar projects search
5. Row import functionality
6. Suggested row confirmation UI

### Phase 3 - Collaboration
7. Team assignments
8. My Assignments view
9. Enhanced Dashboard

### Phase 4 - Polish
10. Email notifications (requires mail setup)
11. Client autocomplete
12. Permission refinements
13. Auth cleanup
