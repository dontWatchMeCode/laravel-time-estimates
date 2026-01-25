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

## Pending Tasks

- [ ] Optimize RowController@reorder to use batch update instead of N individual queries
    - Location: `app/Http/Controllers/RowController.php` lines 43-61
    - Current problem: The reorder method runs N UPDATE queries in a loop (one per row):
        ```php
        foreach ($request->ids as $index => $id) {
            $estimate->rows()->where('id', $id)->update(['order' => $index]);
        }
        ```
    - Solution: Replace the foreach loop with a single query using CASE WHEN:
        ```php
        $cases = collect($request->ids)->map(fn($id, $index) => "WHEN id = {$id} THEN {$index}")->implode(' ');
        EstimateRow::whereIn('id', $request->ids)->update(['order' => DB::raw("CASE {$cases} END")]);
        ```
    - Remember to import `use Illuminate\Support\Facades\DB;` at the top of the controller
    - Test: Create a feature test that verifies reorder works correctly with multiple rows

- [ ] Implement optimistic updates for task add, delete, and reorder operations
    - Location: `resources/js/Pages/Estimates/Show.jsx`
    - Current problem: UI waits for full server round-trip before updating, causing noticeable delay
    - Solution: Update UI immediately using React Query's `setQueryData`, then sync with server in background. Revert on error.
    - Changes needed:
        1. `submitRow` (around line 247): Use `queryClient.setQueryData` to add new row optimistically before `rowForm.post()`
        2. `handleDelete` (around line 1834 in RowItem component): Use `queryClient.setQueryData` to remove row optimistically before `destroy()`
        3. `handleReorder` (around line 291): Use `queryClient.setQueryData` to reorder rows optimistically before `axios.post()`
    - Pattern to follow for each operation:

        ```javascript
        // Save previous state for rollback
        const previousData = queryClient.getQueryData(['estimate', estimate.id]);

        // Optimistically update the cache
        queryClient.setQueryData(['estimate', estimate.id], (old) => ({
          ...old,
          rows: /* updated rows array */
        }));

        // Make the actual request
        // On success: invalidate query to sync with server
        // On error: rollback with queryClient.setQueryData(['estimate', estimate.id], previousData);
        ```

    - For add: Create a temporary row with a negative/temp ID, replace with real ID on success
    - For delete: Filter out the row from the array
    - For reorder: Reorder the rows array based on the new order
    - Test: Manually verify in browser that operations feel instant and revert properly on network error
