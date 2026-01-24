# Feature Roadmap - Laravel Time Estimates

## 📊 Overall Progress

| Phase | Status | Progress | Commit |
|-------|--------|----------|--------|
| **Phase 1: Core Workflow** | ✅ Complete | 100% | `86ba4d2` |
| **Phase 2: Knowledge Base** | ✅ Complete | 100% | `20f1251` |
| **Phase 3: Collaboration** | ⏳ Pending | 0% | - |
| **Phase 4: Polish** | ⏳ Pending | 10% | - |

**Last Updated:** 2026-01-24
**Tests Status:** 138 passing ✅

---

## 🎯 Next Immediate Actions

Choose one to start:

1. **Similar Projects Import** (1-2 hours) - Import rows from similar estimates
2. **Client Autocomplete** (30 min) - Autocomplete client names from existing values
3. **Team Assignments** (1-2 hours) - Database + backend for team collaboration

---

## 1. ✅ Workflow: Rough vs. Detailed Estimates (Phase 1)

**Status:** COMPLETE

### Database & Backend ✅
- [x] Add `estimate_type` field to estimates table (enum: `rough`, `detailed`)
- [x] Add `parent_estimate_id` field for versioning/inheritance (nullable, references estimates)
- [x] Create migration for new fields
- [x] Update Estimate model with new relationships (`parent()`, `children()`)
- [x] Add `duplicate()` method to convert rough → detailed estimate
  - **Location:** `EstimateController::duplicate()` (line 142)
  - **Route:** `POST /estimates/{estimate}/duplicate`
  - **Functionality:** Copies all rows, inputs, and tags to new detailed estimate

### Frontend & UI
 - [x] Add estimate type selector when creating new estimate (Grobschätzung / Schätzung)
   - **Location:** `Estimates/Index.jsx` - Create dialog
- [x] Visual badge to distinguish rough vs. detailed estimates in list view
  - **Location:** `Estimates/Index.jsx` - Table column
- [x] Add "Convert to Detailed" button on rough estimate detail page
  - **Location:** `Estimates/Show.jsx` - Header actions
  - Only shows for rough estimates
  - Calls `POST /estimates/{estimate}/duplicate` route
  - **Security:** Backend validates only rough estimates can be converted
- [x] Show version history/lineage on estimate detail page
  - **Location:** `Estimates/Show.jsx` - Version History card
  - Displays parent estimate (for detailed estimates)
  - Displays children estimates (for rough estimates)
  - **Security:** Filters out soft-deleted estimates from parent/children
  - Display `estimate.parent` and `estimate.children` relationships

---

## 2. ✅ Knowledge Base & Similar Projects Search (Phase 2)

**Status:** COMPLETE

### Database & Backend
- [x] Create `project_types` table (id, name, slug, created_at)
- [x] Add `project_type_id` foreign key to estimates table
- [x] Create ProjectType model with relationship to Estimate
 - [x] Seed default project types (Website Relaunch, TYPO3 Upgrade, Web Application, etc.)
   - **Run:** `php artisan db:seed --class=ProjectTypeSeeder`
 - [x] Add `tags` system for estimates
   - [x] Create `tags` table (id, name, slug)
   - [x] Create `estimate_tag` pivot table
   - [x] Tag & Estimate models have `belongsToMany` relationship
 - [x] **DONE:** Add admin UI to manage project types
   - Create `Admin/ProjectTypeController`
   - Add routes: `Route::resource('admin.project-types')`
   - Create `Admin/ProjectTypes/Index.jsx` for CRUD
   - **Location:** `Admin/ProjectTypes/Index.jsx`
   - **Tests:** 9 passing (ProjectTypeTest.php)
 - [x] **DONE:** Create search endpoint for similar projects
   - **Endpoint:** `GET /api/estimates/search`
   - **Parameters:** `?q=query&project_type_id=1&tags[]=2&tags[]=3&exclude_id=1`
   - **Search fields:** title, client_name
   - **Filters:** project_type, tags, exclude_id
   - **Sort:** newest first (created_at DESC)
   - **Limit:** 20 results
   - **Response:** JSON API Resource with total_hours
   - **Location:** `EstimateController::search()` (line 215)

### Frontend & UI
- [x] Add project type selector to estimate creation dialog
  - **Location:** `Estimates/Index.jsx`
- [x] Add "Convert to Detailed" button on rough estimate detail page
  - **Location:** `Estimates/Show.jsx` - Header actions
 - [x] **DONE:** Add sidebar/panel on estimate detail page: "Similar Projects"
   - **Location:** Add to `Estimates/Show.jsx`
   - **Position:** Right sidebar or collapsible section
   - **Auto-search:** Based on current estimate's project type and tags
- [ ] **TODO:** Implement search bar with filters (project type, tags)
  - Filter by project type dropdown
  - Filter by tags (multi-select)
  - Text search across title/client
- [ ] **TODO:** Display search results with key info
  - Show: title, client, project type, total hours, created date
  - Clickable to navigate to estimate
 - [x] **DONE:** Add tag management UI (add/remove tags on estimates)
  - **Location:** `Estimates/Show.jsx` - Settings modal
  - Display existing tags in header with badges
  - Tag selection in settings modal (click to toggle)
  - Create new tags inline via input field
  - Save via PATCH `/estimates/{id}` with `tags: [1, 2, 3]`

### Import Functionality
- [x] **DONE:** "Import positions" button on similar project search results
- [x] **DONE:** Modal to select which rows to import (checkboxes, select all)
  - Pass selected estimate ID and row IDs to import endpoint
- [x] **DONE:** Create import endpoint: `POST /estimates/{estimate}/import-rows`
  - **Body:** `{source_estimate_id: 1, row_ids: [1, 2, 3]}`
  - Copy selected rows without inputs initially
- [x] **DONE:** Mark imported rows as "suggested" (needs confirmation)
  - Add `is_suggested` boolean field to `estimate_rows` table
  - Migration: `$table->boolean('is_suggested')->default(false)`
- [x] **DONE:** Visual indicator for suggested/imported rows
  - Light yellow/blue background color
  - Icon badge (e.g., lightbulb, sparkles)
  - "Imported from: [Source Estimate Title]" text
- [x] **DONE:** "Confirm" / "Adjust" actions on suggested rows
  - Confirm: Set `is_suggested = false`, row becomes permanent
  - Adjust: Allow editing before confirming
  - Dismiss: Delete the suggested row

---

## Refinement Tasks (Code Review Fixes Required)

The following issues were identified during code review and MUST be fixed before the feature is production-ready:

### 1. CRITICAL - Add Authorization Check for Source Estimate

**File:** `app/Http/Controllers/EstimateController.php`  
**Method:** `importRows()` (around line 237)

**Problem:** The method authorizes access to the target estimate but not the source estimate. A user could import rows from any estimate they can guess the ID of.

**Fix Steps:**
1. After line `$sourceEstimate = Estimate::findOrFail($validated['source_estimate_id']);`
2. Add authorization check: `$this->authorize('view', $sourceEstimate);`

**Expected code after fix:**
```php
$sourceEstimate = Estimate::findOrFail($validated['source_estimate_id']);
$this->authorize('view', $sourceEstimate);
```

### 2. MEDIUM - Move max(order) Query Outside Loop

**File:** `app/Http/Controllers/EstimateController.php`  
**Method:** `importRows()` (around line 248)

**Problem:** The `max('order')` query runs inside the foreach loop, causing N+1 queries. For 10 imported rows, this runs 10 unnecessary queries.

**Fix Steps:**
1. Move `$maxOrder = $estimate->rows()->max('order') ?? -1;` BEFORE the foreach loop
2. Inside the loop, increment `$maxOrder` for each new row instead of re-querying

**Expected code after fix:**
```php
$maxOrder = $estimate->rows()->max('order') ?? -1;
$importedRows = [];
foreach ($validated['row_ids'] as $rowId) {
    $sourceRow = $sourceEstimate->rows()->findOrFail($rowId);
    $maxOrder++;
    
    $newRow = $sourceRow->replicate();
    $newRow->estimate_id = $estimate->id;
    $newRow->order = $maxOrder;
    $newRow->is_suggested = true;
    $newRow->save();
    // ... rest of loop
}
```

### 3. LOW - Add Tests for Import Functionality

**File to create:** `tests/Feature/EstimateImportRowsTest.php`

**Test cases needed:**
1. User can import rows from an estimate they have access to
2. User CANNOT import rows from an estimate they don't have access to (403 response)
3. Imported rows have `is_suggested = true`
4. Imported rows have correct sequential order values
5. User can confirm a suggested row (set `is_suggested = false`)

---

## 3. ⏳ Team Assignment & Collaboration (Phase 3)

**Status:** Not Started

### Database & Backend
- [ ] **TODO:** Create `estimate_user` pivot table for assignments
  - **Migration:** `create_estimate_user_table`
  - **Fields:**
    - `estimate_id` (foreign key)
    - `user_id` (foreign key)
    - `role` (nullable: 'assigned', 'reviewer', 'observer')
    - `assigned_at` (timestamp)
    - `assigned_by` (foreign key to users, nullable)
  - **Unique:** `[estimate_id, user_id]`
- [ ] **TODO:** Add relationship methods to Estimate model
  - `assignedUsers()` - belongsToMany with timestamps
- [ ] **TODO:** Add relationship methods to User model
  - `assignedEstimates()` - belongsToMany with timestamps

### Frontend & UI
- [ ] **TODO:** Add team assignment UI on estimate detail page
  - Multi-select dropdown to assign users
  - Show assigned users with avatars/names
  - Only admins/managers/owner can assign
  - **Location:** `Estimates/Show.jsx` - Settings section
- [ ] **TODO:** Create "My Assignments" filter on estimates index
  - Add filter button: "Assigned to Me"
  - Filter estimates where `auth()->user()->id` in `assignedUsers`
  - **Location:** `Estimates/Index.jsx` - Header filters
- [ ] **TODO:** Enhance Dashboard
  - [ ] Recently edited estimates (by current user)
    - Query: `Estimate::whereHas('rows.inputs', fn($q) => $q->where('user_id', auth()->id()))`
  - [ ] Estimates assigned to current user
    - Query: `auth()->user()->assignedEstimates()->latest()->take(5)`
  - [ ] Team activity feed (recent changes across all estimates)
    - Create `activities` table to track changes
    - Show: "User X added estimate Y", "User Z updated estimate W"

---

## 4. ⏳ Email Notifications (Phase 4)

**Status:** Not Started

### Infrastructure
- [ ] **TODO:** Install Resend package
  - `composer require resend/resend-laravel`
- [ ] **TODO:** Configure Resend in `.env`
  ```env
  MAIL_MAILER=resend
  RESEND_API_KEY=re_xxxxxxxxxxxxx
  MAIL_FROM_ADDRESS=noreply@yourdomain.com
  MAIL_FROM_NAME="${APP_NAME}"
  ```
- [ ] **TODO:** Test mail configuration
  ```php
  // php artisan tinker
  Mail::raw('Test email', function($msg) {
      $msg->to('your@email.com')->subject('Test');
  });
  ```

### Implementation
- [ ] **TODO:** Create `EstimateAssigned` notification class
  - `php artisan make:notification EstimateAssigned`
  - Implement `toMail()` method
- [ ] **TODO:** Trigger notification in assignment logic
  - **Location:** `EstimateController::assign()` method (to be created)
  - After adding user to `estimate_user`, send notification:
    ```php
    $user->notify(new EstimateAssigned($estimate, auth()->user()));
    ```
- [ ] **TODO:** Email content design
  - Subject: "You've been assigned to: {Estimate Title}"
  - Body:
    - Estimate title
    - Client name
    - Project type
    - Who assigned them
    - Direct link to estimate
    - CTA button: "View Estimate"
- [ ] **TODO:** Consider notification preferences
  - Add `email_notifications` boolean to users table
  - Check before sending: `if ($user->email_notifications) { ... }`
  - Add toggle in profile settings

---

## 5. ⏳ Permissions & Administration (Phase 4)

**Status:** Not Started

### Extended Delete Rights
- [ ] **TODO:** Review current row deletion logic
  - **File:** `RowController::destroy()` (line ~XX)
  - **Current:** Only row owner can delete
- [ ] **TODO:** Allow ALL authenticated users to delete ANY row in draft estimates
  - Update authorization check:
    ```php
    if ($row->estimate->status === 'finalized' && !auth()->user()->isAdminOrManager()) {
        abort(403, 'Cannot delete rows from finalized estimates');
    }
    // No owner check - everyone can delete draft rows
    ```
- [ ] **TODO:** Keep finalized estimate protection
  - Only admins/managers can modify finalized estimates (already implemented)
- [ ] **TODO:** Add tests for new permission logic
  - Test: Any user can delete any row in draft estimate
  - Test: No user (except admin) can delete row in finalized estimate

### Admin Project Type Management
- [x] **DONE:** Create ProjectType CRUD controller
  - `php artisan make:controller Admin/ProjectTypeController --resource`
  - Methods: index, store, update, destroy
  - **Location:** `Admin/ProjectTypeController.php`
- [x] **DONE:** Add routes
  ```php
  Route::prefix('admin')->name('admin.')->group(function () {
      Route::resource('project-types', ProjectTypeController::class);
  });
  ```
- [x] **DONE:** Create admin UI page
  - `resources/js/Pages/Admin/ProjectTypes/Index.jsx`
  - Table with name, slug, created date
  - Add/Edit/Delete modals
  - Only accessible by admins
  - **Tests:** 9 passing (ProjectTypeTest.php)

---

## 6. ⏳ Data Input & Filtering (Phase 4)

**Status:** Not Started

### Client Autocomplete
- [ ] **TODO:** Create API endpoint for client suggestions
  - **Route:** `GET /api/clients/search?q={query}`
  - **Controller:** Create `Api/ClientController::search()`
  - **Query:**
    ```php
    Estimate::select('client_name')
        ->distinct()
        ->where('client_name', 'like', "%{$query}%")
        ->orderBy('client_name')
        ->limit(10)
        ->pluck('client_name');
    ```
- [ ] **TODO:** Replace client_name input with combobox
  - **Location:** `Estimates/Index.jsx` - Create dialog
  - **Component:** Use shadcn/ui Combobox or Command component
  - **Behavior:**
    - Dropdown shows suggestions as user types
    - Allow selecting existing OR typing new
    - Debounce: 300ms
- [ ] **TODO:** Apply to estimate edit/update forms
  - Also update in `Estimates/Show.jsx` settings

### Tagging System UI
- [x] Backend tags system exists
- [x] Add tag filter on estimates index page
  - Dropdown: "Filter by tag"
  - **Location:** `Estimates/Index.jsx` - Header section
  - Update estimates query when tag selected
  - Clear button to remove filter
  - Filter only shown when tags are available
- [x] Add tag management UI (add/remove on estimates)
  - **Location:** `Estimates/Show.jsx` - Settings modal
  - Display existing tags in header with badges
  - Autocomplete input for tag selection
  - Show selected tags as removable badges
  - Display tag usage count in dropdown
  - Create new tags inline via search input
  - Delete unused tags via DELETE endpoint
  - Automatic cleanup of unused tags when removed from estimates
  - Automatic cleanup of unused tags when estimates are deleted
  - Save via PATCH `/estimates/{id}` with `tags: [1, 2, 3]`
  - Show popular tags with count
  - Click tag to filter
- [ ] **TODO:** Seed suggested tags
  - Create seeder: `TagSeeder`
  - Tags: "Komplex", "Bildungsangebot", "Custom Suche", "Performance Critical", etc.

---

## 📋 Implementation Notes

### Key Files Reference
```
Backend:
├── app/Models/
│   ├── Estimate.php         # Main estimate model
│   ├── ProjectType.php      # Project categorization
│   ├── Tag.php              # Tagging system
│   ├── EstimateRow.php      # Individual tasks
│   └── EstimateInput.php    # Team member inputs
├── app/Http/Controllers/
│   ├── EstimateController.php    # Main CRUD + duplicate()
│   └── Admin/
│       └── UserController.php    # User management
└── database/
    ├── migrations/
    │   ├── *_create_project_types_table.php
    │   ├── *_add_type_fields_to_estimates_table.php
    │   └── *_create_tags_table.php
    └── seeders/
        └── ProjectTypeSeeder.php

Frontend:
└── resources/js/Pages/
    ├── Estimates/
    │   ├── Index.jsx    # List view with filters
    │   └── Show.jsx     # Detail view + real-time updates
    └── Admin/
        └── Users/
            └── Index.jsx
```

### Database Relationships
```
Estimate
├── belongsTo: User (owner)
├── belongsTo: ProjectType
├── belongsTo: Estimate (parent)
├── hasMany: Estimate (children)
├── hasMany: EstimateRow
└── belongsToMany: Tag

EstimateRow
├── belongsTo: Estimate
└── hasMany: EstimateInput

EstimateInput
├── belongsTo: EstimateRow
└── belongsTo: User
```

---

## 🎯 Decisions Made

| Topic | Decision | Rationale |
|-------|----------|-----------|
| **Project Types** | Database table (admin manageable) | Flexibility to add/edit types without code changes |
| **Row Deletion** | All authenticated users | Collaborative tool - anyone should be able to clean up |
| **Password Reset** | Enable with Resend | User self-service for password recovery |
| **Client Management** | Autocomplete from existing values | Simpler than separate clients table, sufficient for now |
| **Tags** | Free-form with suggestions | Balance between structure and flexibility |
| **Estimate Types** | Enum (rough/detailed) | Simple 2-state system, can extend if needed |

---

## 🚀 Recommended Implementation Order

### Phase 2A: Complete Knowledge Base (Est: 2-4 hours)
1. ~~Tag Management UI (add/remove on estimates)~~ ✅
2. ~~~"Convert to Detailed" button~~~ ✅
3. ~~Similar projects search endpoint~~ ✅
4. ~~Similar projects UI panel~~ ✅
5. Row import functionality

### Phase 2B: Admin Tools (Est: 2-3 hours)
6. ~~Admin project type CRUD~~ ✅
7. ~~Tag filter on estimates index~~ ✅
8. ~~Client autocomplete~~ (pending)

### Phase 3: Collaboration (Est: 4-5 hours)
9. Team assignments (database + backend)
10. Assignment UI on estimate detail
11. "My Assignments" filter
12. Enhanced Dashboard

### Phase 4: Polish (Est: 3-4 hours)
13. Resend mail setup
14. Email notifications
15. Extended delete permissions
16. Final testing & refinements

**Total Estimated Time:** 13-18 hours for complete feature set

---

## 📝 Testing Checklist

- [x] Phase 1: All core tests passing (82/82)
- [x] Phase 2: Duplicate/convert functionality tests (8 tests)
- [x] Phase 2: Version history tests (5 tests)
- [x] Phase 2: Tag management tests (11 tests)
 - [x] Phase 2: Tag filtering tests (5 tests)
 - [x] Phase 2: Tag deletion authorization tests (3 tests)
  - [x] Phase 2: Search functionality tests (9 tests)
 - [x] Phase 2: Similar estimates display tests (1 test)
 - [ ] Phase 2: Import functionality tests (see Refinement Tasks section)
- [ ] Phase 3: Assignment relationship tests
- [ ] Phase 3: Permission tests (who can assign)
- [ ] Phase 4: Email notification tests (mocked)
- [ ] Phase 4: Delete permission tests

---

## 🐛 Known Issues / Technical Debt

- [x] **Frontend Type Safety** ✅ COMPLETE (2026-01-24)
  - Added TypeScript declarations for UI components and Inertia types
  - Added context default values to Dropdown component
  - TypeScript checking passes: `npm run test`
  - Build completes successfully: `npm run build`

_None currently_

---

**Questions or need clarification?** Ask before implementing!
