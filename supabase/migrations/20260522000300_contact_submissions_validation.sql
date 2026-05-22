-- Enforce contact form validation at the database layer for public anon inserts.
-- Existing rows are left unvalidated; new rows must satisfy these checks.

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.contact_submissions'::regclass
      and conname = 'contact_submissions_name_length'
  ) then
    alter table public.contact_submissions
      add constraint contact_submissions_name_length
      check (name is not null and char_length(btrim(name)) between 1 and 120) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.contact_submissions'::regclass
      and conname = 'contact_submissions_email_format'
  ) then
    alter table public.contact_submissions
      add constraint contact_submissions_email_format
      check (
        email is not null
        and char_length(btrim(email)) between 1 and 254
        and btrim(email) ~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
      ) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.contact_submissions'::regclass
      and conname = 'contact_submissions_phone_format'
  ) then
    alter table public.contact_submissions
      add constraint contact_submissions_phone_format
      check (
        phone is not null
        and char_length(btrim(phone)) between 1 and 30
        and btrim(phone) ~ '^[0-9+()[:space:]-]+$'
      ) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.contact_submissions'::regclass
      and conname = 'contact_submissions_subject_length'
  ) then
    alter table public.contact_submissions
      add constraint contact_submissions_subject_length
      check (subject is not null and char_length(btrim(subject)) between 1 and 160) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.contact_submissions'::regclass
      and conname = 'contact_submissions_message_length'
  ) then
    alter table public.contact_submissions
      add constraint contact_submissions_message_length
      check (message is not null and char_length(btrim(message)) between 1 and 2000) not valid;
  end if;
end $$;
