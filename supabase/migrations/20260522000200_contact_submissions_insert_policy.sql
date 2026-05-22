-- Allow public contact form submissions through anon RLS insert only.
-- Admins keep existing manage policy; public users receive no read/update/delete policy.

create policy "Public can submit contact forms"
  on public.contact_submissions for insert
  to anon, authenticated
  with check (true);
