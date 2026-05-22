-- MINA Hospital data contract foundation
-- Source of truth: CLAUDE.md documented Supabase schema.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  icon text,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint departments_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create table public.locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  address text not null,
  city text not null,
  state text not null,
  pincode text not null,
  phone text not null,
  lat numeric(10, 8),
  lng numeric(11, 8),
  google_maps_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint locations_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create table public.doctors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  department_id uuid references public.departments(id) on delete set null,
  qualification text not null,
  experience_years integer not null default 0,
  bio text,
  image_url text,
  rating numeric(2, 1) not null default 0,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint doctors_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint doctors_experience_years_nonnegative check (experience_years >= 0),
  constraint doctors_rating_range check (rating >= 0 and rating <= 5)
);

create table public.patients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  email text,
  date_of_birth date,
  gender text,
  address text,
  emergency_contact jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint patients_gender_allowed check (
    gender is null or gender in ('female', 'male', 'non_binary', 'other', 'prefer_not_to_say')
  )
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  doctor_id uuid references public.doctors(id) on delete set null,
  location_id uuid references public.locations(id) on delete set null,
  department_id uuid references public.departments(id) on delete set null,
  appointment_date date not null,
  appointment_time time not null,
  type text not null default 'consultation',
  status text not null default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointments_status_allowed check (status in ('pending', 'confirmed', 'scheduled', 'completed', 'cancelled', 'no_show')),
  constraint appointments_type_allowed check (type in ('consultation', 'follow_up', 'emergency', 'telemedicine', 'diagnostic'))
);

create table public.medical_records (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  doctor_id uuid references public.doctors(id) on delete set null,
  appointment_id uuid references public.appointments(id) on delete set null,
  record_type text not null,
  title text not null,
  diagnosis text,
  prescription text,
  file_urls text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  receiver_id uuid not null references auth.users(id) on delete cascade,
  subject text not null,
  content text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint messages_no_self_message check (sender_id <> receiver_id)
);

create table public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  role text not null default 'admin',
  permissions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint admin_users_role_allowed check (role in ('super_admin', 'admin', 'staff'))
);

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  content text not null,
  excerpt text,
  image_url text,
  author_id uuid references public.admin_users(id) on delete set null,
  category text,
  status text not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint blog_posts_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint blog_posts_status_allowed check (status in ('draft', 'published', 'archived'))
);

create table public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now(),
  constraint contact_submissions_name_length check (char_length(btrim(name)) between 1 and 120),
  constraint contact_submissions_email_format check (
    char_length(btrim(email)) between 1 and 254
    and btrim(email) ~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
  ),
  constraint contact_submissions_phone_format check (
    char_length(btrim(phone)) between 1 and 30
    and btrim(phone) ~ '^[0-9+()[:space:]-]+$'
  ),
  constraint contact_submissions_subject_length check (char_length(btrim(subject)) between 1 and 160),
  constraint contact_submissions_message_length check (char_length(btrim(message)) between 1 and 2000)
);

create trigger set_departments_updated_at
  before update on public.departments
  for each row execute function public.set_updated_at();

create trigger set_locations_updated_at
  before update on public.locations
  for each row execute function public.set_updated_at();

create trigger set_doctors_updated_at
  before update on public.doctors
  for each row execute function public.set_updated_at();

create trigger set_patients_updated_at
  before update on public.patients
  for each row execute function public.set_updated_at();

create trigger set_appointments_updated_at
  before update on public.appointments
  for each row execute function public.set_updated_at();

create trigger set_medical_records_updated_at
  before update on public.medical_records
  for each row execute function public.set_updated_at();

create trigger set_messages_updated_at
  before update on public.messages
  for each row execute function public.set_updated_at();

create trigger set_admin_users_updated_at
  before update on public.admin_users
  for each row execute function public.set_updated_at();

create trigger set_blog_posts_updated_at
  before update on public.blog_posts
  for each row execute function public.set_updated_at();

create index idx_departments_active_slug on public.departments(slug) where is_active = true;
create index idx_locations_active_slug on public.locations(slug) where is_active = true;
create index idx_doctors_active_featured on public.doctors(is_active, is_featured);
create index idx_doctors_department_id on public.doctors(department_id);
create index idx_patients_user_id on public.patients(user_id);
create index idx_appointments_patient_date on public.appointments(patient_id, appointment_date desc);
create index idx_appointments_doctor_date on public.appointments(doctor_id, appointment_date desc);
create index idx_appointments_status on public.appointments(status);
create index idx_medical_records_patient_id on public.medical_records(patient_id);
create index idx_messages_receiver_read on public.messages(receiver_id, is_read);
create index idx_messages_sender_id on public.messages(sender_id);
create index idx_admin_users_user_id on public.admin_users(user_id);
create index idx_blog_posts_public on public.blog_posts(status, published_at desc) where status = 'published';
create index idx_contact_submissions_created_at on public.contact_submissions(created_at desc);

alter table public.departments enable row level security;
alter table public.locations enable row level security;
alter table public.doctors enable row level security;
alter table public.patients enable row level security;
alter table public.appointments enable row level security;
alter table public.medical_records enable row level security;
alter table public.messages enable row level security;
alter table public.admin_users enable row level security;
alter table public.blog_posts enable row level security;
alter table public.contact_submissions enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
      and role in ('super_admin', 'admin')
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
      and role = 'super_admin'
  );
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.is_super_admin() from public;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_super_admin() to authenticated;

create policy "Public can read active departments"
  on public.departments for select
  to anon, authenticated
  using (is_active = true);

create policy "Admins can manage departments"
  on public.departments for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Public can read active locations"
  on public.locations for select
  to anon, authenticated
  using (is_active = true);

create policy "Admins can manage locations"
  on public.locations for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Public can read active doctors"
  on public.doctors for select
  to anon, authenticated
  using (is_active = true);

create policy "Admins can manage doctors"
  on public.doctors for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Patients can read own profile"
  on public.patients for select
  to authenticated
  using (user_id = auth.uid());

create policy "Patients can create own profile"
  on public.patients for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "Patients can update own profile"
  on public.patients for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "Admins can manage patients"
  on public.patients for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Patients can read own appointments"
  on public.appointments for select
  to authenticated
  using (
    patient_id in (
      select id from public.patients where user_id = auth.uid()
    )
  );

create policy "Admins can manage appointments"
  on public.appointments for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Patients can read own medical records"
  on public.medical_records for select
  to authenticated
  using (
    patient_id in (
      select id from public.patients where user_id = auth.uid()
    )
  );

create policy "Admins can manage medical records"
  on public.medical_records for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Users can read own messages"
  on public.messages for select
  to authenticated
  using (sender_id = auth.uid() or receiver_id = auth.uid());

create policy "Users can send messages as self"
  on public.messages for insert
  to authenticated
  with check (sender_id = auth.uid());

create policy "Admins can manage messages"
  on public.messages for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Users can read own admin row"
  on public.admin_users for select
  to authenticated
  using (user_id = auth.uid());

create policy "Super admins can manage admin users"
  on public.admin_users for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

create policy "Public can read published blog posts"
  on public.blog_posts for select
  to anon, authenticated
  using (status = 'published' and (published_at is null or published_at <= now()));

create policy "Admins can manage blog posts"
  on public.blog_posts for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can manage contact submissions"
  on public.contact_submissions for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
