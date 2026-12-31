-- Lockin database. Every row belongs to one person. Friends can read only
-- what the owner has switched on in "What you share".
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default '' check (char_length(name) <= 60),
  created_at timestamptz not null default now()
);
create table public.records (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null check (kind in ('me','workout','routine','food','water','weight','measure','dish','goal','photo','run','steps')),
  id text not null check (char_length(id) <= 80),
  date date,
  data jsonb not null default '{}' check (octet_length(data::text) < 100000),
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, id)
);
create index records_sync on public.records (user_id, updated_at);
create table public.shares (
  owner uuid not null references auth.users on delete cascade,
  viewer uuid not null references auth.users on delete cascade,
  workouts boolean not null default true,
  goals boolean not null default true,
  food boolean not null default false,
  body boolean not null default false,
  photos boolean not null default false,
  steps boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (owner, viewer), check (owner <> viewer)
);
create index shares_viewer on public.shares (viewer);
create table public.invites (
  code text primary key,
  owner uuid not null references auth.users on delete cascade,
  expires_at timestamptz not null default now() + interval '7 days',
  used_at timestamptz
);
create table public.reactions (
  from_id uuid not null default auth.uid() references auth.users on delete cascade,
  to_id uuid not null references auth.users on delete cascade,
  workout_id text not null check (char_length(workout_id) <= 80),
  created_at timestamptz not null default now(),
  primary key (from_id, to_id, workout_id)
);

create function public.touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := clock_timestamp(); return new; end $$;
create trigger records_touch before insert or update on public.records for each row execute function public.touch();

create function public.is_friend(other uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.shares where owner = other and viewer = (select auth.uid())) $$;
create function public.can_read(person uuid, k text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.shares s where s.owner = person and s.viewer = (select auth.uid()) and case k
    when 'workout' then s.workouts when 'goal' then s.goals when 'food' then s.food when 'water' then s.food
    when 'weight' then s.body when 'measure' then s.body when 'photo' then s.photos when 'steps' then s.steps else false end) $$;

create function public.create_invite() returns text language plpgsql security definer set search_path = '' as $$
declare c text; me uuid := auth.uid(); b bytea; abc text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  if me is null then raise exception 'Sign in first'; end if;
  delete from public.invites where owner = me;
  b := decode(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'hex');
  select string_agg(substr(abc, get_byte(b, i * 2) % 31 + 1, 1), '') into c from generate_series(0, 7) i;
  insert into public.invites (code, owner) values (c, me);
  return c;
end $$;
create function public.accept_invite(invite text) returns text language plpgsql security definer set search_path = '' as $$
declare o uuid; me uuid := auth.uid(); nm text;
begin
  if me is null then raise exception 'Sign in first'; end if;
  update public.invites set used_at = now() where code = upper(regexp_replace(invite, '[^A-Za-z0-9]', '', 'g')) and used_at is null and expires_at > now() and owner <> me returning owner into o;
  if o is null then raise exception 'That code has expired, was already used, or is your own'; end if;
  insert into public.shares (owner, viewer) values (o, me), (me, o) on conflict do nothing;
  select name into nm from public.profiles where id = o;
  return coalesce(nm, 'Your friend');
end $$;
create function public.remove_friend(other uuid) returns void language sql security definer set search_path = '' as $$
  delete from public.shares where (owner = other and viewer = auth.uid()) or (owner = auth.uid() and viewer = other) $$;
create function public.delete_my_account() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid() $$;

alter table public.profiles enable row level security;
alter table public.records enable row level security;
alter table public.shares enable row level security;
alter table public.invites enable row level security;
alter table public.reactions enable row level security;

create policy "own or friend" on public.profiles for select to authenticated using (id = (select auth.uid()) or public.is_friend(id));
create policy "add own" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "change own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "own or shared" on public.records for select to authenticated using (
  user_id = (select auth.uid()) or (not deleted and (public.can_read(user_id, kind) or (kind = 'dish' and data->>'shared' = 'true' and public.is_friend(user_id)))));
create policy "add own" on public.records for insert to authenticated with check (user_id = (select auth.uid()));
create policy "change own" on public.records for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "delete own" on public.records for delete to authenticated using (user_id = (select auth.uid()));
create policy "either side" on public.shares for select to authenticated using ((select auth.uid()) in (owner, viewer));
create policy "change own" on public.shares for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
create policy "own" on public.invites for select to authenticated using (owner = (select auth.uid()));
create policy "either side" on public.reactions for select to authenticated using ((select auth.uid()) in (from_id, to_id));
create policy "react to friends" on public.reactions for insert to authenticated with check (from_id = (select auth.uid()) and public.can_read(to_id, 'workout'));
create policy "take back" on public.reactions for delete to authenticated using (from_id = (select auth.uid()));

revoke all on public.profiles, public.records, public.shares, public.invites, public.reactions from anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.records to authenticated;
grant select, update (workouts, goals, food, body, photos, steps) on public.shares to authenticated;
grant select on public.invites to authenticated;
grant select, insert, delete on public.reactions to authenticated;
revoke execute on all functions in schema public from public, anon;
grant execute on function public.is_friend(uuid), public.can_read(uuid, text), public.create_invite(), public.accept_invite(text), public.remove_friend(uuid), public.delete_my_account() to authenticated;
