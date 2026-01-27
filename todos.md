# Feature Roadmap - Laravel Time Estimates

## Pending

## Completed

- [x] **Disable role select in Create User modal for managers**
    - File: `resources/js/Pages/Admin/Users/Index.jsx:320-325`
    - Issue: `CreateUserDialog`'s `RoleSelector` component doesn't disable when `currentUserRole === 'manager'`
    - Reference: `EditUserDialog` already has this check at line 386 (`disabled={user?.email === currentUserEmail || currentUserRole === 'manager'}`)
    - Fix: Add `disabled={currentUserRole === 'manager'}` prop to `RoleSelector` in `CreateUserDialog`

- [x] **Fix misleading error message for managers changing roles**
    - File: `app/Http/Controllers/Admin/UserController.php:95-106`
    - Issue: When managers attempt to change user roles (which they shouldn't be able to do), they receive generic "Cannot demote last admin user" error instead of clear permission message
    - Context: Managers with "Can Manage Users" permission SHOULD be able to update member user settings (like permissions for "Can Finalize/Unfinalize Estimates" or "Can Enforce Blind Estimation") but CANNOT change user roles
    - Root cause: `UserPolicy::changeRole` only allows admins (`$user->isAdmin()`), so managers always fail. Error message at line 99 is too generic; line 100-102 override only applies for manager/admin roles
    - Fix: Add explicit check for managers attempting role changes and return clear error "Managers cannot change user roles."

## Refinement Tasks

## Missing Tests
