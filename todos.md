# Feature Roadmap - Laravel Time Estimates

## Completed Tasks

- [x] Allow users to assign themselves to estimates
- [x] Improve similar projects and task display
- [x] Optimize RowController@reorder to use batch update
- [x] Implement optimistic updates for task add, delete, and reorder operations

## Priority Tasks

- [ ] Fix task ordering mismatch between optimistic updates and backend
    - Optimistic updates add new tasks to top of list
    - Backend logic adds new tasks to bottom of list
    - This causes strange jumping behavior when adding tasks
    - Need to align both approaches (both top or both bottom)

- [ ] Limit Team Activity display to latest 5 items with show more button
    - Modify Team Activity component to only show latest 5 activity entries
    - Add "Show More" button to display additional activity entries when clicked

- [ ] Fix focus border cut off on first checkbox in similar project import modal
    - Focus border on first checkbox is clipped on left side by parent container
    - Need to adjust parent container padding or overflow properties
