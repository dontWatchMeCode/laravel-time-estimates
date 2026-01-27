# Feature Roadmap - Laravel Time Estimates

## Pending

- [ ] **Disable role select in Create User modal for managers**
    - File: `resources/js/Pages/Admin/Users/Index.jsx:320-325`
    - Issue: `CreateUserDialog`'s `RoleSelector` component doesn't disable when `currentUserRole === 'manager'`
    - Reference: `EditUserDialog` already has this check at line 386 (`disabled={user?.email === currentUserEmail || currentUserRole === 'manager'}`)
    - Fix: Add `disabled={currentUserRole === 'manager'}` prop to `RoleSelector` in `CreateUserDialog`

- [ ] **Fix misleading error message for managers changing roles**
    - File: `app/Http/Controllers/Admin/UserController.php:95-106`
    - Issue: When managers attempt to change user roles (which they shouldn't be able to do), they receive generic "Cannot demote last admin user" error instead of clear permission message
    - Root cause: `UserPolicy::changeRole` only allows admins (`$user->isAdmin()`), so managers always fail. Error message at line 99 is too generic; line 100-102 override only applies for manager/admin roles
    - Fix: Adjust error message logic to clearly state managers don't have permission to change roles

## Refinement Tasks

## Missing Tests
