# Feature Roadmap - Laravel Time Estimates

## Upcoming

- [ ] Add admin permission configuration for manager and member roles
    - Manager toggles: manage users, manage project types (managers can edit/delete/change all estimates)
    - Member toggles: can assign, can finalize/unfinalize, can change tags, can enforce blind estimation, can update project details (members can always update positions in estimates assigned to them)

## Needs Manual Review/Testing

- [2026-01-26] Hide UI elements based on user role and permissions (members & managers should only see elements they have access to)
- [2026-01-26] Prevent users from inputting values on estimates they are not assigned to
- [2026-01-26] Clean up positions when a member is removed from an estimate
