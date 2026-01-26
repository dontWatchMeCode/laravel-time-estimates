# Feature Roadmap - Laravel Time Estimates

## Pending

- [ ] Add project type update capability in Estimate Settings
    - Managers can always update project type
    - Members can only update project type if "Can Update Project Details" permission is set

## Completed

- [x] Refactor permission system for Managers and Members
    - Managers have implicit access to all "Can" actions (can_assign, can_finalize, can_change_tags, can_enforce_blind_estimation, can_update_project_details)
    - Manager UI shows only 2 toggles: `can_manage_users` and `can_manage_project_types`
    - Member UI shows only 5 "Can" permission toggles
    - User model checks role first before falling back to permission flags
    - Admin user management UI conditionally shows toggles based on role
    - Test coverage in `tests/Feature/ManagerImplicitPermissionsTest.php`
