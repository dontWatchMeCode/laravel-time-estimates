# Feature Roadmap - Laravel Time Estimates

## Completed

- [x] Add admin permission configuration for manager and member roles
- [x] Add empty state message to Project Types page when 0 records exist

## Missing Tests

- [ ] Test that non-admin users with `can_manage_users` cannot delete users (by design, deletion is admin-only)
- [ ] Test `can_enforce_blind_estimation` permission enforcement in actual blind estimation workflows
