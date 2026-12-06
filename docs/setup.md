# Setup

## Local Setup (DDEV)

```bash
ddev start
# Copy .env if absent (DDEV may do this automatically):
ddev exec bash -c 'test -f .env || cp .env.example .env'
ddev composer install
ddev artisan key:generate
ddev exec touch database/database.sqlite
ddev artisan migrate --seed
ddev npm install
ddev npm run build
```

DDEV serves the Laravel site at the URL reported by `ddev describe`. Use `ddev npm run dev` to rebuild frontend assets while editing. The optional `ddev composer run dev` command also starts an application server, queue listener, and Pail logs, but its application server is redundant when DDEV is already serving the site.

> The checked-in DDEV configuration binds its published development ports to `0.0.0.0` for access from outside a VM. Use it only on a trusted network and restrict exposed ports with the VM or host firewall. Vite's `server.host` setting applies only when the Vite development server is invoked directly; the standard `build --watch` workflow does not open a Vite port.

## Seeded Accounts

| Email | Password | Role |
|-------|----------|------|
| admin@company.com | password | Admin |
| manager@company.com | password | Manager |
| member@company.com | password | Member (default role) |

## Useful Commands

```bash
# Run tests
ddev artisan test --compact

# TypeScript type checking
ddev npm run typecheck

# Format PHP code (Laravel Pint)
ddev exec vendor/bin/pint --dirty

# Format frontend code (Prettier)
ddev npm run format
```
