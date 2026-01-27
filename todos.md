# Feature Roadmap - Laravel Time Estimates

## Pending

## Refinement Tasks

- [ ] Fix authorization bypass in UserController@update for user deactivation - Add authorization check before allowing is_active field updates to prevent managers with can_manage_users from deactivating other users (UserPolicy::deactivate is admin-only but update method bypasses it)
- [ ] Add authorization check for email field updates in UserController@update - Prevent managers with can_manage_users from modifying other users' email addresses to reduce account takeover risk
- [ ] Consider adding authorization check to UserController@update method entry point - Call $this->authorize('update', $user) at the beginning of the update method to enforce UserPolicy consistently across all operations

## Missing Tests

- [ ] Test that manager with can_manage_users can create users via UserController@store
- [ ] Test that manager with can_manage_users can update users via UserController@update
- [ ] Test that manager with can_manage_users CANNOT deactivate other users (attempt should fail with 403)
- [ ] Test that manager with can_manage_users CANNOT modify other users' email addresses (attempt should fail with 403)
- [ ] Test that manager with can_manage_users CANNOT change user roles (attempt should fail with 403)
- [ ] Test that manager with can_manage_users CANNOT send password reset emails (attempt should fail with 403)
- [ ] Test that member with can_manage_users CANNOT access/update/delete any users (all attempts should fail with 403)
