# Laravel Time Estimates

A collaborative time and quote estimation prototype for teams. Create estimates, assign team members, collect private or open inputs, review team calculations, and finalise quotes.

> **This is an experimentation project.** It is built to validate look, feel, and needed features. Code is not production-ready or polished. Do not use in a live environment.

![Team calculation view](docs/team-estimate-calculations.png)

Stack: PHP 8.4, Laravel 12, Inertia 2, React 19, Tailwind CSS 3, SQLite, DDEV.

## Local setup

```bash
ddev start
# Copy .env if absent (DDEV may do this automatically):
ddev exec bash -c 'test -f .env || cp .env.example .env'
ddev composer install
ddev artisan key:generate
ddev artisan migrate --seed
ddev npm install
ddev npm run build
```

The checked-in DDEV configuration binds its published ports to `0.0.0.0`; use it only on a trusted network. Run the tests with `ddev artisan test --compact`.

- [Features](docs/features.md): feature map, workflow, roles, and current boundaries.
- [Setup](docs/setup.md): DDEV notes, seeded accounts, and useful commands.
- [Screenshots](docs/screenshots.md): the other five screens.
