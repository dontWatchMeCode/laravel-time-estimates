# Feature Roadmap - Laravel Time Estimates

## Completed

- [x] Add admin permission configuration for manager and member roles
    - Manager toggles: manage users, manage project types (managers can edit/delete/change all estimates)
    - Member toggles: can assign, can finalize/unfinalize, can change tags, can enforce blind estimation, can update project details (members can always update positions in estimates assigned to them)

## Upcoming

- [ ] Add empty state message to Project Types page when 0 records exist

## Missing Tests

- [ ] Test that non-admin users with `can_manage_users` cannot delete users (by design, deletion is admin-only)
- [ ] Test `can_enforce_blind_estimation` permission enforcement in actual blind estimation workflows
