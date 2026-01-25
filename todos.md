# Feature Roadmap - Laravel Time Estimates

## Needs Manual Review/Testing

- [x] Add focus ring styles to import modal checkboxes (accessibility)
- [x] Allow users to assign themselves to estimates
- [x] Improve similar projects and task display
- [x] Optimize RowController@reorder to use batch update
- [x] Implement optimistic updates for task add, delete, and reorder operations
- [x] Fix task ordering mismatch between optimistic updates and backend
- [x] Limit Team Activity display to latest 5 items with show more button

## Priority Tasks

- [ ] Add password reset link button for admins in user list
    - Add button similar to delete button for sending password reset link to users
    - Include tooltip on button explaining its purpose
    - Implement backend endpoint for sending password reset email

- [ ] Add user edit modal for admins
    - Create modal for editing user settings (name, email, Email Notifications)
    - Add edit button to user list for admins
    - Implement backend endpoint for updating user information
    - Include form validation for user fields
