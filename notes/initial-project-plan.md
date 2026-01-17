# Project Estimate Tool (Simplified)

## 1. Authentication & Access

* **Simple Auth:** Driven by **Laravel Breeze**.
* **Roles:**
  * **Admin:** Defined via `.env` credentials (e.g., `ADMIN_EMAIL` / `ADMIN_PASSWORD`). Has the ability to create/delete estimates and set global rates.
  * **Team Member:** Any registered user. Can contribute time/confidence data to existing estimates.
* **Multi-tenancy:** Not required. Single-instance internal tool.

## 2. Data Structure

### Estimate Object

* **Header:** Title, Client/Project Name, and Status (`Draft`, `Finalized`).
* **Config:**
  * `buffer_factor`: Default multiplier (e.g., 1.2).
  * `hourly_rate`: Standard company rate.

### Estimate Row (Line Item)

* **Task Details:** `Title`, `Description`.
* **Collaborative Inputs:** A collection of inputs from Team Members:
  * `user_id`: Identifying the contributor.
  * `hours`: Estimated time.
  * `confidence`: 1-100 scale (used to highlight "High Risk" items).

## 3. Estimation Workflow

1. **Define Scope:** An Admin creates the Estimate and adds the row items (the "Skeleton").
2. **Team Input:** Members log in, select the Estimate, and enter their hours/confidence for each row.
3. **Real-Time Sync:** Uses **TanStack Query (polling)** to refresh the aggregate view every few seconds, showing the team's consensus as it builds.
4. **Calculation:**
    * The system calculates the **Arithmetic Mean** of all member inputs per row.
    * Applies the `buffer_factor` to the total average.
    * Multiplies by `hourly_rate` for the final quote.

## 4. Simplified Tech Stack

* **Backend:** **Laravel 12** (PHP 8.2+).
* **Auth:** **Laravel Breeze** (Inertia/React stack).
* **Frontend:** **React** with **Inertia.js**.
* **UI:** **shadcn/ui** + **Tailwind CSS**.
* **State/Sync:** **TanStack Query** for short-polling the backend API.
* **Code Quality:** **PHPStan** (Level 5+) for basic type safety.
* **Environment:** **ddev** + **Laravel Boost** for local development and performance.

## 5. Environment Configuration (`.env`)

```text
# Hardcoded Admin Credentials
ADMIN_EMAIL=admin@company.com
ADMIN_PASSWORD=change-me-locally

# Default Project Constants
DEFAULT_HOURLY_RATE=150
DEFAULT_BUFFER=1.2
```
