# Contributing to Crave Hub

1. Fork the repository and create a feature or fix branch from `main`.
2. Copy `.env.example` to `.env`, install dependencies with `npm ci`, and initialize the local SQLite database:
   ```bash
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   ```
3. Run verification checks before opening a pull request:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```
4. Never commit `.env` files, database files (`*.db`), or payment credentials.
