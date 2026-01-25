# Feature Roadmap - Laravel Time Estimates

## Completed Tasks

- [x] Allow users to assign themselves to estimates
    - User can self-assign from the "Assign Team Members" modal
    - Self-assignment does not trigger email notification
    - Activity is logged when self-assigning
    - User can also unassign themselves

- [x] Improve similar projects and task display
    - Make similar projects accordion always visible when no similar projects exist
    - When searching with no similar projects, search should find all projects
    - When opening a project, display tasks with raw time (without buffer)
    - Show time in the correct position in the "Select tasks you want to import from this similar project." modal

- [x] Optimize RowController@reorder to use batch update instead of N individual queries
    - Replaced foreach loop with a single CASE WHEN query
    - Added explicit integer casting for defense in depth
    - All existing tests pass (9 tests in RowControllerReorderTest.php)

- [x] Implement optimistic updates for task add, delete, and reorder operations
    - `submitRow`: Adds new row optimistically with temporary negative ID, rolls back on error
    - `handleDelete`: Removes row optimistically, rolls back on error
    - `handleReorder`: Reorders rows optimistically, rolls back on error
    - All operations invalidate cache on success to sync with server

- [ ] Fix task ordering mismatch between optimistic updates and backend
    - Optimistic updates add new tasks to top of list
    - Backend logic adds new tasks to bottom of list
    - This causes strange jumping behavior when adding tasks
    - Need to align both approaches (both top or both bottom)

- [ ] Limit Team Activity display to latest 5 items with show more button
    - Modify Team Activity component to only show latest 5 activity entries
    - Add "Show More" button to display additional activity entries when clicked
