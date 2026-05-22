# Phase 1A — Data contract foundation

## Implemented

- Added initial Supabase migration for MINA Hospital documented schema.
- Added typed `Database` contract matching migration tables, relationships, and helper types.
- Typed browser/server/admin Supabase clients with `Database` generic.
- Marked service-role admin client as server-only via `import "server-only"`.

## Changed files

- `supabase/migrations/20260522000100_initial_public_contract.sql` — full public schema, indexes, RLS policies, updated_at triggers, admin helper function.
- `src/types/database.ts` — manual Supabase database types for all migrated tables.
- `src/lib/supabase/client.ts` — browser client typed with `Database`.
- `src/lib/supabase/server.ts` — SSR server client typed with `Database`.
- `src/lib/supabase/admin.ts` — service-role client typed with `Database` and server-only guard.
- `.pi/waves/phase1-a.md` — this implementation report.

## SQL/schema decisions

- Used UUID primary keys with `gen_random_uuid()` for all domain tables.
- Kept documented core tables: `departments`, `doctors`, `locations`, `patients`, `appointments`, `medical_records`, `messages`, `blog_posts`, `contact_submissions`, `admin_users`.
- Used `admin_users.user_id -> auth.users.id` as admin identity source per project docs, not current middleware `admin_users.id = user.id` behavior.
- Used text columns plus CHECK constraints for statuses/roles/types instead of PostgreSQL enum types, keeping future migrations simpler.
- Used `jsonb` for `patients.emergency_contact` and `admin_users.permissions`.
- Used `messages.sender_id` / `receiver_id` against `auth.users(id)`.
- Used `blog_posts.author_id -> admin_users(id)`.
- Added `created_at`/`updated_at` timestamps to all mutable domain tables; `contact_submissions` has `created_at` only.

## Index decisions

- Public read indexes:
  - `departments(slug) where is_active = true`
  - `locations(slug) where is_active = true`
  - `doctors(is_active, is_featured)`
  - `doctors(department_id)`
- Protected/domain indexes:
  - `patients(user_id)`
  - appointment patient/doctor date indexes
  - appointment status index
  - medical record patient index
  - message receiver/read and sender indexes
  - admin user `user_id` index
  - published blog index
  - contact submission created date index

## RLS/policy decisions

- RLS enabled on every table.
- Public/anon can only `SELECT`:
  - active departments
  - active locations
  - active doctors
  - published blog posts with `published_at` null or in past
- No public insert/update/delete policies added.
- `contact_submissions` write kept admin-only for now; Phase 2 must choose anon insert RLS vs validated server action/service-role write.
- Patient tables use `auth.uid()` ownership through `patients.user_id`.
- Appointments and medical records are readable by owning patient; appointment insert/update allowed only for owning patient profile.
- Messages readable by sender/receiver; insert only as sender; update only by receiver.
- Admin access centralized with `public.is_admin()` security-definer helper, backed by `admin_users.user_id = auth.uid()`.

## Validation

- `bunx eslint src/lib/supabase/client.ts src/lib/supabase/server.ts src/lib/supabase/admin.ts src/types/database.ts` — pass.
- `bunx tsc --noEmit --pretty false` — pass.
- `bun lint` — pass.
- `bun run build` — pass. Warning remains from existing Next.js middleware convention deprecation.

## Open risks/questions

- Current `src/middleware.ts` still checks `admin_users.id = user.id`; schema now uses `admin_users.user_id`. Phase 3 must fix.
- No Supabase CLI/local database smoke run in this environment, so migration not applied/tested against PostgreSQL here.
- Appointment model remains authenticated patient-owned only in RLS; public unauthenticated booking behavior still Phase 2 product decision.
- Contact form write model unresolved by design.
- Manual types must be regenerated from Supabase after applying migrations to prevent drift.
