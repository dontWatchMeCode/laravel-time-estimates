# Feature Roadmap - Laravel Time Estimates

## Pending

## Refinement Tasks

- [ ] Fix frontend/backend permission mismatch for role changes - The frontend shows managers a role selector with "Member" option, but backend UserPolicy::changeRole() only allows admins to change roles. The role selector should be disabled/hidden for managers since they cannot change any user's role according to current policy.

- [ ] Clarify UI permissions for managers - Consider whether managers should see the delete button and status toggle in the user list. Currently: delete button is hidden for managers (good), status toggle is visible (works correctly via backend). Document the intentional design decision or adjust UI to match backend permissions more explicitly.

## Missing Tests

None - The ManagerUserRestrictionsTest.php suite provides comprehensive coverage for all manager permissions.
