-- Public appointment request intake for hybrid booking flow.

create table public.appointment_requests (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid references public.doctors(id) on delete set null,
  doctor_slug text not null,
  doctor_name text not null,
  specialty text not null,
  requested_date date not null,
  requested_time text not null,
  patient_name text not null,
  phone text not null,
  email text,
  age integer not null,
  reason text,
  status text not null default 'pending',
  source text not null default 'public_booking',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointment_requests_doctor_slug_format check (doctor_slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint appointment_requests_age_range check (age >= 0 and age <= 120),
  constraint appointment_requests_status_allowed check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  constraint appointment_requests_source_allowed check (source in ('public_booking'))
);

create trigger set_appointment_requests_updated_at
  before update on public.appointment_requests
  for each row execute function public.set_updated_at();

create index idx_appointment_requests_created_at on public.appointment_requests(created_at desc);
create index idx_appointment_requests_doctor_date on public.appointment_requests(doctor_id, requested_date desc);
create index idx_appointment_requests_status on public.appointment_requests(status);

alter table public.appointment_requests enable row level security;

create policy "Admins can manage appointment requests"
  on public.appointment_requests for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
