# Needs Manual Review/Testing

> **APPEND-ONLY**: This file is append-only. Never delete or modify existing entries.

- [2026-01-26] Position drag estimate button on the far right of the actions bar - Moved drag handle (GripVertical icon) from left side to right side of RowItem actions, changed margin from `mr-2` to `ml-2`
- [2026-01-26] Move "Welcome to your dashboard" section above "Team Activity" if both are visible
- [2026-01-26] Hide project type select dropdown on estimate page when no project types exist
- [2026-01-26] Add idle detection feature to sync/pulling logic (slow to 1-min polling after 30s idle, instant update on mouse movement)
- [2026-01-26] Add multiple tasks creation feature with markdown support
- [2026-01-26] Add toast notification feedback when sending password reset link in user edit view
- [2026-01-26] Add focus ring styles to import modal checkboxes (accessibility)
- [2026-01-26] Allow users to assign themselves to estimates
- [2026-01-26] Improve similar projects and task display
- [2026-01-26] Optimize RowController@reorder to use batch update
- [2026-01-26] Implement optimistic updates for task add, delete, and reorder operations
- [2026-01-26] Fix task ordering mismatch between optimistic updates and backend
- [2026-01-26] Limit Team Activity display to latest 5 items with show more button
- [2026-01-26] Add password reset link button for admins in user list
- [2026-01-26] Add user edit modal for admins
- [2026-01-26] Adjusted dropdown width for unit & mode to be only as wide as necessary (removed excess right empty space)
- [2026-01-26] Hide UI elements based on user role and permissions (members & managers should only see elements they have access to)
- [2026-01-26] Prevent users from inputting values on estimates they are not assigned to
- [2026-01-26] Clean up positions when a member is removed from an estimate
- [2026-01-26] Add admin permission configuration for manager and member roles - Added 7 permission toggles (can_manage_users, can_manage_project_types, can_assign, can_finalize, can_change_tags, can_enforce_blind_estimation, can_update_project_details), updated User model, policies (UserPolicy, ProjectTypePolicy, TagPolicy, EstimatePolicy), Admin/UserController, and admin user management UI with permission toggles in create/edit modals, plus comprehensive test suite
- [corrected] Above entry -> Note: User deletion remains admin-only (intentional privilege escalation prevention). Added missing permission validation rules to UserUpdateRequest. can_enforce_blind_estimation currently has no enforcement workflow to test against.
- [2026-01-26] Add empty state message to Project Types page when 0 records exist - Added empty state message "No project types found. Create your first one!" with proper styling matching the Estimates index page, added comprehensive tests for empty state scenarios
- [2026-01-26] Test that non-admin users with can_manage_users cannot delete users - Added comprehensive test suite (tests/Feature/Admin/UserDeleteTest.php) with 8 tests covering: admin can delete other user, admin cannot delete themselves, manager with can_manage_users cannot delete, member with can_manage_users cannot delete, manager without can_manage_users cannot delete, member without can_manage_users cannot delete, admin cannot delete last admin, admin can delete admin when multiple admins exist
- [2026-01-26] Test can_enforce_blind_estimation permission enforcement in actual blind estimation workflows - Updated EstimatePolicy with new enforceBlindMode method, updated EstimateController to check enforceBlindMode authorization when is_blind field is present, added comprehensive test suite (tests/Feature/BlindEstimationPermissionTest.php) with 10 tests covering: admin can toggle blind mode, manager with default permissions cannot, manager with can_enforce_blind_estimation permission can, member with permission can, member without permission cannot, enable/disable scenarios, and field-specific authorization
- [2026-01-26] Refactor permission system for Managers and Members - Made managers have implicit access to all "Can" actions (can_assign, can_finalize, can_change_tags, can_enforce_blind_estimation, can_update_project_details) regardless of stored boolean values, updated User model methods to check isManager() first, modified UserController to only save relevant permissions based on role (managers: can_manage_users, can_manage_project_types; members: 5 "Can" permissions), updated admin user management UI to conditionally show toggles based on role with helpful text, added comprehensive test suite (tests/Feature/ManagerImplicitPermissionsTest.php) with 14 tests covering implicit manager permissions, role-based permission saving, and controller behavior
- [2026-01-26] Add project type update capability in Estimate Settings - Managers can always update project type; Members can only update project type if "Can Update Project Details" permission is set; Added project_type_id field to EstimateController's update method permission check alongside hourly_rate and buffer_factor; Added project type dropdown to SettingsModal with permission check; Added canUpdateProjectDetails prop to Estimate show page and components; Added comprehensive test suite (tests/Feature/ProjectTypeUpdatePermissionTest.php) with 9 tests covering all permission scenarios for project type updates
- [2026-01-26] Hide "Manage Project Types" navigation item when manager has the option - Added canManageProjectTypes to shared Inertia props; Updated AuthenticatedLayout to check canManageProjectTypes for Project Types navigation visibility; Added 4 feature tests (NavigationTest.php) for admin, manager with/without permission, and member scenarios
- [2026-01-27] Show "Manage Users" navigation item when manager has the option - Added canManageUsers to shared Inertia props in HandleInertiaRequests; Updated AuthenticatedLayout to show Users navigation item for admins and managers with can_manage_users permission (both desktop and mobile navigation)
- [corrected] Above entry -> SECURITY NOTE: While frontend visibility and backend read access are correctly implemented, UserController@update allows managers with can_manage_users to modify sensitive fields (is_active, email) without proper authorization checks. This bypasses UserPolicy::deactivate() which is admin-only. See Refinement Tasks in todos.md for required fixes.
