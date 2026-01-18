# AI CRM Mock Backend

This package provides a minimal Express + Mongoose API surface that mirrors the contracts expected by the AI CRM frontend proxy routes located under `frontend/app/api/{auth,users,sales-rep}`. It is designed to be a drop-in stand-in ("stopgap replacement") for the existing NestJS backend while keeping the same request/response shapes.

## Project Structure

```
backend/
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

4. **Point the frontend to the mock backend**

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
| POST   | `/api/sales-rep/leads/bulk`  | Bulk-generate leads |
| DELETE | `/api/sales-rep/leads?id=`   | Delete by query param |
| GET    | `/api/sales-rep/leads/:id`   | Lead detail |
| PUT    | `/api/sales-rep/leads/:id`   | Update |
| PUT    | `/api/sales-rep/leads/:id/status` | Update status |
| PATCH  | `/api/sales-rep/leads/:id/status` | Alias for status update |
| POST   | `/api/sales-rep/leads/:id/email` | Validates payload, no-op send |
| GET    | `/api/sales-rep/performance` | Returns dashboard metrics |
| GET    | `/api/sales-rep/dashboard`   | Structured dashboard payload |

## Notes & Limitations

- Email sending/logging is stubbed; actions are logged via `AuditLog` but no external integrations run.
- MFA QR code response uses the `otpauth_url` from `speakeasy` directly (no QR image rendering).
- Lead metrics are intentionally lightweight and randomized to provide meaningful demo data for dashboards.
- This codebase focuses on matching the **shape** of the responses expected by the frontend, not on replicating all business logic from the original NestJS service.

## Troubleshooting

- **JWT_SECRET mismatch**: If you receive `Unauthorized` responses after a refresh, ensure both mock backend instances (if multiple) share the same `JWT_SECRET`.
- **Mongo connection errors**: Verify `MONGODB_URI` or allow the in-memory server to boot (requires Node.js 18+).
- **Role-based access issues**: The middleware expects user records to have the `role` field (defaults to `customer`). Adjust seed data accordingly if you need elevated roles.

---

Feel free to extend this mock server with additional routes or seed scripts as your frontend evolves.
