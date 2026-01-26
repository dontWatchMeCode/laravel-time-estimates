# Feature Roadmap - Laravel Time Estimates

## Completed

- Move "Welcome to your dashboard" section above "Team Activity" if both are visible
- Hide project type select dropdown on estimate page when no project types exist
- Add idle detection feature to sync/pulling logic (slow to 1-min polling after 30s idle, instant update on mouse movement)
- Add multiple tasks creation feature with markdown support
- Add toast notification feedback when sending password reset link in user edit view
- Add focus ring styles to import modal checkboxes (accessibility)
- Allow users to assign themselves to estimates
- Improve similar projects and task display
- Optimize RowController@reorder to use batch update
- Implement optimistic updates for task add, delete, and reorder operations
- Fix task ordering mismatch between optimistic updates and backend
- Limit Team Activity display to latest 5 items with show more button
- Add password reset link button for admins in user list
- Add user edit modal for admins

## Upcoming

- [ ] Position drag estimate button on the far right of the actions bar
- [ ] Hide UI elements based on user role and permissions (members & managers should only see elements they have access to)
- [ ] Add admin permission configuration for manager and member roles
    - Manager toggles: manage users, manage project types (managers can edit/delete/change all estimates)
    - Member toggles: can assign, can finalize/unfinalize, can change tags, can enforce blind estimation, can update project details (members can always update positions in estimates assigned to them)
- [ ] Prevent users from inputting values on estimates they are not assigned to
- [ ] Clean up positions when a member is removed from an estimate

## Needs Manual Review/Testing

- Move "Welcome to your dashboard" section above "Team Activity" if both are visible
- Hide project type select dropdown on estimate page when no project types exist
- Add idle detection feature to sync/pulling logic (slow to 1-min polling after 30s idle, instant update on mouse movement)
- Add multiple tasks creation feature with markdown support
- Add toast notification feedback when sending password reset link in user edit view
- Add focus ring styles to import modal checkboxes (accessibility)
- Allow users to assign themselves to estimates
- Improve similar projects and task display
- Optimize RowController@reorder to use batch update
- Implement optimistic updates for task add, delete, and reorder operations
- Fix task ordering mismatch between optimistic updates and backend
- Limit Team Activity display to latest 5 items with show more button
- Add password reset link button for admins in user list
- Add user edit modal for admins
