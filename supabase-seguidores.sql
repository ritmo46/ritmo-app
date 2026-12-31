-- Ritmo · seguidores y siguiendo. Pégalo en SQL Editor y pulsa Run (se puede repetir sin problema).

create table if not exists public.profiles (
  user_id uuid primary key default auth.uid(),
  username text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "ver perfiles" on public.profiles;
drop policy if exists "crear mi perfil" on public.profiles;
drop policy if exists "editar mi perfil" on public.profiles;
create policy "ver perfiles" on public.profiles for select to authenticated using (true);
create policy "crear mi perfil" on public.profiles for insert to authenticated with check (user_id = auth.uid());
create policy "editar mi perfil" on public.profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.profiles to authenticated;

create table if not exists public.follows (
  follower uuid not null default auth.uid(),
  followed uuid not null,
  created_at timestamptz not null default now(),
  primary key (follower, followed),
  check (follower <> followed)
);
alter table public.follows enable row level security;
drop policy if exists "ver follows" on public.follows;
drop policy if exists "seguir" on public.follows;
drop policy if exists "dejar de seguir" on public.follows;
create policy "ver follows" on public.follows for select to authenticated using (follower = auth.uid() or followed = auth.uid());
create policy "seguir" on public.follows for insert to authenticated with check (follower = auth.uid());
create policy "dejar de seguir" on public.follows for delete to authenticated using (follower = auth.uid());
grant select, insert, delete on public.follows to authenticated;

-- La actividad de la gente a la que sigues también aparece en tu feed
drop policy if exists "ver feed" on public.feed;
create policy "ver feed" on public.feed for select to authenticated using (
  user_id = auth.uid()
  or exists (select 1 from public.follows f where f.follower = auth.uid() and f.followed = feed.user_id)
  or exists (select 1 from public.members a join public.members b on a.club_id = b.club_id where a.user_id = feed.user_id and b.user_id = auth.uid()));
