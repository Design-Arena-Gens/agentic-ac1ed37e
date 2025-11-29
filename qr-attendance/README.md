## Pulse Attendance

QR-powered attendance management for hybrid teams, featuring role-based access for administrators and employees, QR generation, scanning, and real-time reporting dashboards.

## Features

- **Secure authentication** with NextAuth credentials provider and hashed passwords.
- **Role-aware dashboards** for admins (event + directory management) and employees (upcoming schedule + history).
- **Event creation workflow** with instant QR token generation and shareable links.
- **Camera-based QR scanning** and manual token fallback for employees.
- **Attendance analytics** including recent check-ins, active events, and workforce metrics.
- **Prisma data access** with ready-to-run seed data for local development.

## Local Development

1. Install dependencies:
   ```bash
   yarn install
   ```

2. Apply Prisma migrations and seed demo data:
   ```bash
   npx prisma migrate dev --name init
   yarn seed
   ```

3. Run the development server:
   ```bash
   yarn dev
   ```

4. Visit `http://localhost:3000`.

### Demo Credentials

- Admin: `admin@example.com` / `AdminPass123!`
- Employee: `employee@example.com` / `EmployeePass123!`

## Environment Variables

| Variable         | Description                                  | Default (local)                  |
| ---------------- | -------------------------------------------- | -------------------------------- |
| `DATABASE_URL`   | Prisma connection string (SQLite by default) | `file:./prisma/dev.db`           |
| `NEXTAUTH_SECRET`| Session encryption secret                    | `development-secret`             |
| `NEXTAUTH_URL`   | Base URL for NextAuth callbacks              | `http://localhost:3000`          |

For production, configure `DATABASE_URL` to point at a persistent Postgres instance (e.g., Vercel Postgres, Neon) and run `yarn prisma:migrate` followed by `yarn seed` once the database is provisioned.

## Production Build

```bash
yarn lint
yarn build
```

## Deployment

The project is optimized for Vercel. Ensure the production environment variables above are set, then deploy with:

```bash
vercel deploy --prod
```
