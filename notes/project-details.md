# Project Details: Laravel Collaborative Time Estimates

## Overview
A real-time collaborative tool for teams to build project estimates. It allows team members to contribute their own time estimates (hours or days, single values or ranges) and confidence levels (1-5 dots) for project tasks.

## Tech Stack
- **Backend**: Laravel 12 (PHP 8.3)
- **Frontend**: React (via Inertia.js), Tailwind CSS, shadcn/ui
- **State Management**: TanStack Query (React Query) for real-time polling
- **Database**: SQLite/MySQL (supports Soft Deletes)
- **Environment**: DDEV

## Key Features

### 1. Collaborative Estimation
- **Skeleton Building**: Any member can add, edit, or reorder tasks in a "Draft" estimate.
- **Member Inputs**: Members provide hours/days and confidence. Data is normalized to hours (1 day = 8h) for calculations.
- **Real-Time Sync**: UI polls every 3 seconds to sync team inputs across all active users.
- **Frontend Engine**: Arithmetic mean, buffered totals, and project costs are calculated live in the browser.

### 2. Privacy & Blind Estimation
- **Enforced Blind Mode**: Admin can hide all team data until the estimate is finalized.
- **Personal Privacy**: Members can toggle "Only my estimate" to avoid being biased by others during the process.
- **Automatic Revelation**: Finalizing an estimate reveals all data to everyone.

### 3. Admin Oversight
- **Project Settings**: Admins can overwrite the default hourly rate and buffer factor per project.
- **Locking/Unlocking**: Only admins can finalize (lock) or undo finalization (unlock) of estimates.
- **User Management**: Admins can create, delete, and deactivate users. Deactivated users are instantly logged out.
- **Archive**: Deleted estimates are soft-deleted and accessible via an Admin-only Archive view for restoration.

### 4. User Experience (UX)
- **Theme Support**: Persistent Dark/Light mode toggle. Login pages are forced to light mode for consistency.
- **Interactive UI**: Tooltips for member details, confidence ratings, and team consensus.
- **Whole Number / Decimal Handling**: Inputs allow up to 1 decimal place (e.g., 0.5h), enforced via frontend normalization.
- **Click-to-Edit**: Users can click directly on task names/descriptions to open the edit modal.

## Setup Instructions
1. `ddev start`
2. `ddev composer install`
3. `ddev npm install`
4. `ddev php artisan migrate:fresh --seed`
5. `ddev npm run dev`

## Roles & Authentication
- **Admin**: Defined by `ADMIN_EMAIL` in `.env`.
- **Member**: Standard registered or admin-created users.
- **Middleware**: `CheckActiveUser` ensures deactivated users cannot access the system.
