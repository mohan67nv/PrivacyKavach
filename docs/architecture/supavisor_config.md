# Supavisor Connection Pooling Configuration

To handle 10,000+ concurrent users, we MUST use Supabase's IPv4 connection pooler (Supavisor).

## 1. Dashboard Configuration
1. Go to Supabase Dashboard -> Database -> Connection Pooling.
2. Ensure **Connection Pooler** is Enabled.
3. Set **Pool Mode** to `Transaction` (this is critical for our serverless Edge Functions and Next.js APIs).
4. Set **Pool Size** to 15 (default is usually fine, Supavisor handles up to 200 clients per Postgres connection).

## 2. Environment Variables (.env)
Update any services using raw PostgreSQL connections (e.g., Prisma, Deno `postgres.js`) to use the pooled connection string (port 6543) instead of the direct connection string (port 5432).

**Correct (Pooled):**
`DATABASE_URL="postgres://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"`

**Incorrect (Direct - DO NOT USE IN SERVERLESS):**
`DATABASE_URL="postgres://postgres:[PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres"`

## 3. Flutter Client & Edge Functions
- The Flutter App uses the REST API (`supabase.supabaseUrl`), which is automatically load-balanced by Supabase's API gateway. No changes needed.
- Deno Edge Functions using `@supabase/supabase-js` also use the REST API. No changes needed.
- Only Edge Functions that execute raw SQL via `postgres.js` must use the pooled `DATABASE_URL`.
