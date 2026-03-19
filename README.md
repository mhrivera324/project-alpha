# Project Alpha

Project Alpha is a production-grade Next.js starter focused on cloud-native readiness, secure defaults, and side-hustle-friendly traceability.

## Stack

- Next.js 16 with the App Router and TypeScript strict mode
- Tailwind CSS with a mobile-first responsive landing page
- Prisma ORM with PostgreSQL 16
- Redis for session-scale infrastructure hooks
- Auth.js provider patterns for Google and Apple
- Vitest for critical logic coverage

## Architecture

```mermaid
flowchart TD
    Browser[Responsive Landing Page] --> StatusAPI[/GET /api/system-status/]
    Browser --> AuthAPI[/Auth.js Route Handlers/]
    StatusAPI --> Prisma[Prisma ORM]
    Prisma --> PostgreSQL[(PostgreSQL 16)]
    StatusAPI --> Redis[(Redis)]
    AuthAPI --> Redis
```

## Local Setup

1. Copy `.env.example` to `.env.local` and replace placeholder secrets.
2. Start infrastructure with `docker-compose --env-file .env.local up -d`.
3. Generate Prisma artifacts with `pnpm prisma:generate`.
4. Create the database schema with `pnpm prisma:push`.
5. Start the application with `pnpm dev`.

The dashboard is available on `http://localhost:3000`.

## Scripts

- `pnpm dev`
- `pnpm build`
- `pnpm lint`
- `pnpm test`
- `pnpm prisma:generate`
- `pnpm prisma:push`

## Security Notes

- All database reads and writes go through Prisma ORM.
- The system status API validates its query string with Zod before executing logic.
- OAuth providers are conditionally enabled only when credentials exist.
- Redis is provisioned for session-adjacent caching and future high-performance session workflows.
