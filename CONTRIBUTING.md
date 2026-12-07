# Contributing to ScholarMatch

Thank you for your interest in improving ScholarMatch!

## Local Development Workflow

1. Fork the repository and clone your fork.
2. Install dependencies and prepare your local SQLite database:
   ```bash
   npm install
   cp .env.example .env
   npm run db:push
   npm run db:seed
   ```
3. Create a feature branch from `main` (for example, `feat/whatsapp-reminders` or `fix/calendar-mobile-layout`).
4. Make your changes and verify all quality checks pass before opening a pull request:
   ```bash
   npm run lint
   npm test
   npm run build
   ```

## Commit & Code Guidelines

- Follow conventional commit messages (`feat:`, `fix:`, `chore:`, `docs:`, `test:`).
- Keep database queries strictly scoped to the authenticated session user (`user.id`).
- Add or update Vitest unit tests in `src/lib/__tests__/` when changing matching, reminder, or rate-limiting logic.
- Never commit `.env` files, API keys, or local SQLite database files.
