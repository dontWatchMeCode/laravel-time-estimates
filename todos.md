# Feature Roadmap - Laravel Time Estimates

## Needs Manual Review/Testing

## Pending

- [ ] Add idle detection feature to sync/pulling logic (slow to 1-min polling after 30s idle, instant update on mouse movement)
- [ ] Add multiple tasks creation feature with markdown support
    - Create input with markdown heading & description text area
    - Implement live preview panel on right side showing tasks that will be created
    - Add format info modal explaining markdown structure

## Completed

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
