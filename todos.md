# Feature Roadmap - Laravel Time Estimates

## Pending

- [ ] Update UserPolicy to restrict managers from viewing other managers and admins - Modify view, update, and edit policies to return false when a manager tries to access users with manager or admin roles
- [ ] Update UserController@index to filter visible users for managers - Only show normal members (not managers or admins) when a manager is listing users
- [ ] Update UserController@store to prevent managers from creating managers or admins - Validate that managers can only assign 'member' role when creating users
- [ ] Update UserController@update to prevent managers from promoting users - Validate that managers cannot change a user's role to manager or admin
- [ ] Test that managers can only view normal members in user list
- [ ] Test that managers cannot view other managers or admins
- [ ] Test that managers cannot create users with manager or admin roles
- [ ] Test that managers cannot promote members to manager or admin roles
- [ ] Test that managers can still update normal member users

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
