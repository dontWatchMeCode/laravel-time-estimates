# Feature Roadmap - Laravel Time Estimates

## Pending

- [ ] Refactor permission system for Managers and Members
    - **Manager role changes:**
        - Managers should always have access to all "Can" actions (can_assign, can_finalize, can_change_tags, can_enforce_blind_estimation, can_update_project_details) - these are implicit, not toggleable
        - Manager UI should only show 2 toggles: `can_manage_users` and `can_manage_project_types`
    - **Member role changes:**
        - Members should only have access to "Can" action toggles (can_assign, can_finalize, can_change_tags, can_enforce_blind_estimation, can_update_project_details)
        - Members should NOT see `can_manage_users` or `can_manage_project_types` toggles
    - Update User model/policy logic to enforce implicit manager permissions
    - Update admin user management UI to conditionally show toggles based on role
    - Update tests to reflect new permission behavior

## Completed

- [x] Add admin permission configuration for manager and member roles
- [x] Add empty state message to Project Types page when 0 records exist
- [x] Test that non-admin users with `can_manage_users` cannot delete users (by design, deletion is admin-only)
- [x] Test `can_enforce_blind_estimation` permission enforcement in actual blind estimation workflows
