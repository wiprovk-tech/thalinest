-- ThaliNest household collaboration foundation.
-- Membership and invitation state are database-enforced; no client-supplied role is trusted.
begin;

create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 80),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.household_members (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'member', 'cook')),
  joined_at timestamptz not null default now(),
  unique (household_id, user_id),
  unique (id, household_id)
);

create table public.household_invitations (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  invited_email text not null check (invited_email = lower(trim(invited_email))),
  role text not null default 'member' check (role in ('admin', 'member', 'cook')),
  token_hash text not null unique,
  invited_by uuid not null references auth.users(id) on delete restrict,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  check (expires_at > created_at)
);

create index household_members_user_idx on public.household_members(user_id, household_id);
create index household_invitations_household_idx on public.household_invitations(household_id, created_at desc);
create index household_invitations_pending_email_idx on public.household_invitations(invited_email, expires_at)
  where accepted_at is null and revoked_at is null;

create trigger set_households_updated_at before update on public.households
for each row execute function public.set_updated_at();

alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.household_invitations enable row level security;

create or replace function public.is_household_member(p_household_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.household_members hm
    where hm.household_id = p_household_id
      and hm.user_id = (select auth.uid())
  );
$$;

create or replace function public.has_household_role(p_household_id uuid, p_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.household_members hm
    where hm.household_id = p_household_id
      and hm.user_id = (select auth.uid())
      and hm.role = any(p_roles)
  );
$$;

revoke all on function public.is_household_member(uuid) from public, anon;
revoke all on function public.has_household_role(uuid,text[]) from public, anon;
grant execute on function public.is_household_member(uuid) to authenticated;
grant execute on function public.has_household_role(uuid,text[]) to authenticated;

create policy "members can read their households" on public.households
for select to authenticated using (public.is_household_member(id));
create policy "members can read household membership" on public.household_members
for select to authenticated using (public.is_household_member(household_id));
create policy "owners and admins can manage household details" on public.households
for update to authenticated
using (public.has_household_role(id, array['owner','admin']::text[]))
with check (public.has_household_role(id, array['owner','admin']::text[]));
create policy "owners and admins can manage household invitations" on public.household_invitations
for select to authenticated
using (public.has_household_role(household_id, array['owner','admin']::text[]));
create policy "owners and admins can create household invitations" on public.household_invitations
for insert to authenticated
with check (
  invited_by = (select auth.uid())
  and public.has_household_role(household_id, array['owner','admin']::text[])
);
create policy "owners and admins can revoke invitations" on public.household_invitations
for update to authenticated
using (public.has_household_role(household_id, array['owner','admin']::text[]))
with check (public.has_household_role(household_id, array['owner','admin']::text[]));

-- Create an owner-controlled household and its initial membership atomically.
create or replace function public.create_household(p_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_household_id uuid;
begin
  if v_user_id is null then
    raise exception 'Sign in to create a household' using errcode = '28000';
  end if;
  if p_name is null or char_length(trim(p_name)) not between 1 and 80 then
    raise exception 'Household name must be between 1 and 80 characters' using errcode = '22023';
  end if;

  insert into public.households(name, created_by)
  values (trim(p_name), v_user_id)
  returning id into v_household_id;

  insert into public.household_members(household_id, user_id, role)
  values (v_household_id, v_user_id, 'owner');

  return v_household_id;
end;
$$;

-- Invite creation stores only a SHA-256 token digest. The raw token must be
-- generated and delivered by a trusted server-side Edge Function.
create or replace function public.create_household_invitation(
  p_household_id uuid,
  p_invited_email text,
  p_role text,
  p_token_hash text,
  p_expires_at timestamptz
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_invitation_id uuid;
  v_email text := lower(trim(p_invited_email));
begin
  if v_user_id is null then
    raise exception 'Sign in to invite a household member' using errcode = '28000';
  end if;
  if not public.has_household_role(p_household_id, array['owner','admin']::text[]) then
    raise exception 'Only household owners or admins can invite members' using errcode = '42501';
  end if;
  if v_email is null or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'Enter a valid email address' using errcode = '22023';
  end if;
  if p_role not in ('admin','member','cook') then
    raise exception 'Unsupported invitation role' using errcode = '22023';
  end if;
  if p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'Invitation token digest is invalid' using errcode = '22023';
  end if;
  if p_expires_at is null or p_expires_at <= now() or p_expires_at > now() + interval '7 days' then
    raise exception 'Invitation expiry must be within seven days' using errcode = '22023';
  end if;

  insert into public.household_invitations(
    household_id, invited_email, role, token_hash, invited_by, expires_at
  ) values (
    p_household_id, v_email, p_role, p_token_hash, v_user_id, p_expires_at
  ) returning id into v_invitation_id;

  return v_invitation_id;
end;
$$;

-- Acceptance validates the signed-in email, token digest and expiry in one
-- transaction; the caller never receives access based on a client role claim.
create or replace function public.accept_household_invitation(p_token_hash text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_email text;
  v_household_id uuid;
  v_invitation_role text;
begin
  if v_user_id is null then
    raise exception 'Sign in to accept this invitation' using errcode = '28000';
  end if;
  select lower(u.email) into v_email
  from auth.users u
  where u.id = v_user_id and u.email_confirmed_at is not null;
  if v_email is null then
    raise exception 'Confirm your account email before accepting a household invitation' using errcode = '42501';
  end if;

  select hi.household_id, hi.role into v_household_id, v_invitation_role
  from public.household_invitations hi
  where hi.token_hash = p_token_hash
    and hi.invited_email = v_email
    and hi.accepted_at is null
    and hi.revoked_at is null
    and hi.expires_at > now()
  for update;

  if v_household_id is null then
    raise exception 'Invitation is invalid, expired, revoked, or belongs to another email' using errcode = '22023';
  end if;

  insert into public.household_members(household_id, user_id, role)
  values (v_household_id, v_user_id, v_invitation_role)
  on conflict (household_id, user_id) do nothing;

  update public.household_invitations
  set accepted_at = now()
  where token_hash = p_token_hash;

  return v_household_id;
end;
$$;

revoke all on function public.create_household(text) from public, anon;
revoke all on function public.create_household_invitation(uuid,text,text,text,timestamptz) from public, anon;
revoke all on function public.accept_household_invitation(text) from public, anon;
grant execute on function public.create_household(text) to authenticated;
grant execute on function public.create_household_invitation(uuid,text,text,text,timestamptz) to authenticated;
grant execute on function public.accept_household_invitation(text) to authenticated;

commit;
