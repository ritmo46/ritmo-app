-- Ritmo · todo lo que falta en Supabase (pégalo entero en SQL Editor y pulsa Run). Se puede ejecutar más de una vez.

-- 1) Foto del club
alter table public.clubs add column if not exists photo text;
drop policy if exists "dueño edita club" on public.clubs;
create policy "dueño edita club" on public.clubs for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
grant update on public.clubs to authenticated;

-- 2) Chat de los clubes
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  club_id uuid not null references public.clubs(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  name text not null,
  text text not null,
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;
drop policy if exists "ver chat" on public.messages;
drop policy if exists "escribir chat" on public.messages;
create policy "ver chat" on public.messages for select to authenticated using (exists (select 1 from public.members m where m.club_id = messages.club_id and m.user_id = auth.uid()));
create policy "escribir chat" on public.messages for insert to authenticated with check (user_id = auth.uid() and exists (select 1 from public.members m where m.club_id = messages.club_id and m.user_id = auth.uid()));
grant select, insert on public.messages to authenticated;

-- 3) Actividad de amigos y kudos
create table if not exists public.feed (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid(),
  name text not null,
  kind text not null,
  title text not null,
  km numeric not null,
  time text not null,
  created_at timestamptz not null default now()
);
alter table public.feed enable row level security;
drop policy if exists "ver feed" on public.feed;
drop policy if exists "publicar feed" on public.feed;
create policy "ver feed" on public.feed for select to authenticated using (
  user_id = auth.uid() or exists (
    select 1 from public.members a join public.members b on a.club_id = b.club_id
    where a.user_id = feed.user_id and b.user_id = auth.uid()));
create policy "publicar feed" on public.feed for insert to authenticated with check (user_id = auth.uid());
grant select, insert on public.feed to authenticated;

create table if not exists public.kudos (
  feed_id bigint not null references public.feed(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  primary key (feed_id, user_id)
);
alter table public.kudos enable row level security;
drop policy if exists "ver kudos" on public.kudos;
drop policy if exists "dar kudos" on public.kudos;
drop policy if exists "quitar kudos" on public.kudos;
create policy "ver kudos" on public.kudos for select to authenticated using (exists (select 1 from public.feed f where f.id = kudos.feed_id));
create policy "dar kudos" on public.kudos for insert to authenticated with check (user_id = auth.uid() and exists (select 1 from public.feed f where f.id = kudos.feed_id));
create policy "quitar kudos" on public.kudos for delete to authenticated using (user_id = auth.uid());
grant select, insert, delete on public.kudos to authenticated;
