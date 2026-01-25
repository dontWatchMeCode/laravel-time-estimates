# Feature Roadmap - Laravel Time Estimates

## Needs Manual Review/Testing

- Idle detection: verify 30s idle -> 1-min polling, instant resume on activity
- Multiple tasks modal: test markdown parsing and bulk task creation
- Dashboard: verify welcome section appears above team activity when both visible
- Estimates page: verify project type dropdowns hidden when no project types exist

## Pending

## Completed

- [x] Move "Welcome to your dashboard" section above "Team Activity" if both are visible
- [x] Hide project type select dropdown on estimate page when no project types exist
- [x] Add idle detection feature to sync/pulling logic (slow to 1-min polling after 30s idle, instant update on mouse movement)
- [x] Add multiple tasks creation feature with markdown support
- [x] Add toast notification feedback when sending password reset link in user edit view
- [x] Add focus ring styles to import modal checkboxes (accessibility)
- [x] Allow users to assign themselves to estimates
- [x] Improve similar projects and task display
- [x] Optimize RowController@reorder to use batch update
- [x] Implement optimistic updates for task add, delete, and reorder operations
- [x] Fix task ordering mismatch between optimistic updates and backend
- [x] Limit Team Activity display to latest 5 items with show more button
- [x] Add password reset link button for admins in user list
- [x] Add user edit modal for admins
