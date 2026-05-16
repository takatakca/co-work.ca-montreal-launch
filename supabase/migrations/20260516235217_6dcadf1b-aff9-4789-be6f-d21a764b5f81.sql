
-- Roles enum + table (admin gate for leads)
create type public.app_role as enum ('admin', 'staff');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique(user_id, role)
);

alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "users view own roles" on public.user_roles
  for select to authenticated using (user_id = auth.uid());

create policy "admins manage roles" on public.user_roles
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- Leads table
create type public.lead_status as enum ('new', 'contacted', 'qualified', 'closed', 'spam');

create table public.workspace_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text,
  company text,
  team_size text,
  workspace_interest text,
  preferred_neighborhood text,
  message text,
  source_path text,
  language text not null default 'en' check (language in ('en','fr')),
  status public.lead_status not null default 'new',
  honeypot text,
  user_agent text,
  constraint workspace_leads_email_chk check (char_length(email) between 3 and 320),
  constraint workspace_leads_first_chk check (char_length(first_name) between 1 and 100),
  constraint workspace_leads_last_chk check (char_length(last_name) between 1 and 100),
  constraint workspace_leads_msg_chk check (message is null or char_length(message) <= 4000)
);

alter table public.workspace_leads enable row level security;

-- Public can submit leads (honeypot must be empty)
create policy "anyone can submit a lead" on public.workspace_leads
  for insert to anon, authenticated
  with check (coalesce(honeypot, '') = '');

-- Only admins can view/update/delete leads
create policy "admins view leads" on public.workspace_leads
  for select to authenticated using (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'staff'));

create policy "admins update leads" on public.workspace_leads
  for update to authenticated using (public.has_role(auth.uid(), 'admin'));

create policy "admins delete leads" on public.workspace_leads
  for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

-- updated_at trigger
create or replace function public.tg_set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger workspace_leads_set_updated_at
before update on public.workspace_leads
for each row execute function public.tg_set_updated_at();

create index workspace_leads_created_idx on public.workspace_leads (created_at desc);
create index workspace_leads_status_idx on public.workspace_leads (status);
