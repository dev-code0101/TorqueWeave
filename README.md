# CRM Backend

This package provides a minimal Express + Mongoose API surface that mirrors the contracts expected by the AI CRM frontend proxy routes located under `frontend/app/api/{auth,users,sales-rep}`.
There are 2 types of seeding used. One is for setting up users and some initial data.
Second is seeding with radndom leads to tests system capability under load.

## Features

- In-memory MongoDB fallback (via `mongodb-memory-server`) when `MONGODB_URI` is not provided
- **Bulk operations**: Batch processing for large-scale lead creation (250 docs per batch) with pipeline metrics tracking
- **Aggregation queries**: Server-side data processing using MongoDB aggregation pipelines for dashboard and analytics
- **Pagination**: Server-side pagination with sorting and filtering for leads endpoint

## Bulk Operations & Performance

### Lead Bulk Creation (testing prod performance) (`POST /api/sales-rep/leads/bulk`)
- **Batch Processing**: Processes leads in batches of 250 documents for optimal performance
- **Pipeline Metrics**: Tracks stage increments and value accumulation during bulk creation
- **Memory Efficient**: Uses streaming approach to handle large lead counts (up to 5000 per request)
- **Error Handling**: Continues processing even if individual documents fail

### Aggregation Queries
- **Dashboard Data**: Uses MongoDB `$facet` pipelines for parallel metric computation
- **Performance Metrics**: Server-side aggregation replaces client-side filtering
- **Funnel Analysis**: Multi-stage aggregation for conversion tracking
- **Time-based Analytics**: Daily/weekly/monthly aggregations with date grouping

### Pagination & Filtering
- **Server-side Pagination**: Efficient cursor-based pagination with configurable page sizes
- **Dynamic Sorting**: Multi-field sorting with ascending/descending order
- **Search Integration**: Text search across multiple lead fields using regex patterns
- **Status Filtering**: Dynamic filtering by lead status with 'all' option

## Project Structure

```
mock-backend/
  package.json
  README.md
  src/
    server.js            # App bootstrap & Mongo connection
    middleware/auth.js   # JWT auth/role guards
    models/              # User, Lead, AuditLog, Interaction schemas
    routes/
      auth.js            # Auth, MFA, password lifecycle
      users.js           # Account info, profile, interactions
      sales-rep.js       # Sales rep dashboard + lead CRUD
    utils/tokens.js      # JWT helpers
    seeder.js           # Database seeding service
    scripts/
      seed.js           # Seed script runner
```

## Getting Started

1. **Install dependencies**

   ```bash
   cd mock-backend
   npm install
   ```

2. **Configure environment (optional)**

   Create a `.env` file if you want to override defaults:

   ```env
   PORT=4000
   MONGODB_URI=mongodb://localhost:27017/ai-crm
   JWT_SECRET=super-secret-key
   ```

   When `MONGODB_URI` is omitted the server automatically spins up an in-memory Mongo instance (useful for local testing without dependencies).

3. **Run the server**

   - Development (with auto-reload):

     ```bash
     npm run dev
     ```

   - Production:

     ```bash
     npm start
     ```

4. **Seed database (optional)**

   ```bash
   npm run seed
   ```

5. **Point frontend to mock backend**

   Ensure the frontend proxies target this server by setting `NEXT_PUBLIC_API_URL` (for the Next.js app) to the host/port you launched:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:4000
   ```

## API Overview

### Auth (`/auth`)

| Method | Path                  | Notes |
| ------ | --------------------- | ----- |
| POST   | `/auth/register`      | Returns `{ data: { user } }` |
| POST   | `/auth/login`         | Returns `{ data: { user, access_token, refresh_token, requiresMfa } }`; when `requiresMfa = true` only `refresh_token` is returned |
| POST   | `/auth/logout`        | Requires `Authorization: Bearer <access_token>` |
| POST   | `/auth/refresh`       | Exchange refresh token for new pair |
| POST   | `/auth/request-password-reset` | Always succeeds (does not leak existence) |
| POST   | `/auth/reset-password` | Validates stored reset token |
| POST   | `/auth/verify-email`  | Returns `{ access_token, refresh_token, user }` |
| GET    | `/auth/me`            | Returns `{ data: { user } }` |
| GET    | `/auth/mfa/generate`  | Requires access token |
| POST   | `/auth/mfa/verify`    | Requires access/refresh token |
| POST   | `/auth/mfa/enable`    | Enables MFA after verifying TOTP |
| POST   | `/auth/mfa/disable`   | Disables MFA |

### Users (`/users`)

| Method | Path                       | Notes |
| ------ | -------------------------- | ----- |
| GET    | `/users/account`           | Account summary compatible with `AccountDetails` type |
| POST   | `/users/interaction`       | Records an interaction |
| GET    | `/users`                   | Restricted to `admin`, `sales_manager` |
| GET    | `/users/:id`               | Restricted to `admin`, `sales_manager` |
| PUT    | `/users/:id`               | Admin-only update (hashes password if provided) |
| DELETE | `/users/:id`               | Admin-only |
| PUT    | `/users/:id/change-password` | Validates current password |
| PUT    | `/users/:id/profile`       | User can update own profile |

### Sales Rep (`/api/sales-rep`)

| Method | Path                         | Notes |
| ------ | ---------------------------- | ----- |
| GET    | `/api/sales-rep/stats`       | Returns `{ data: {...} }` metrics |
| GET    | `/api/sales-rep/leads`       | Returns list of leads for owner |
| POST   | `/api/sales-rep/leads`       | Creates lead for authenticated owner |
| POST   | `/api/sales-rep/leads/bulk`  | Bulk-generate leads with batch processing (250 docs/batch) and pipeline metrics tracking |
| DELETE | `/api/sales-rep/leads/:id`   | Delete by ID |
| GET    | `/api/sales-rep/leads/:id`   | Lead detail |
| PUT    | `/api/sales-rep/leads/:id`   | Update |
| PUT    | `/api/sales-rep/leads/:id/status` | Update status |
| PATCH  | `/api/sales-rep/leads/:id/status` | Alias for status update |
| POST   | `/api/sales-rep/leads/:id/email` | Validates payload, no-op send |
| GET    | `/api/sales-rep/performance` | Returns dashboard metrics |
| GET    | `/api/sales-rep/dashboard`   | Structured dashboard payload |
