-- Road Ball: fælles online highscore-liste
-- Kør det hele i Supabase: SQL Editor -> New query -> indsæt -> Run

-- Én række per spiller med deres bedste score
create table if not exists public.highscores (
  username   text primary key check (char_length(username) between 1 and 16),
  score      integer not null check (score between 0 and 1000000),
  updated_at timestamptz not null default now()
);

-- Alle må se listen, men ingen må skrive direkte i tabellen
alter table public.highscores enable row level security;
grant select on public.highscores to anon, authenticated;
drop policy if exists "Alle kan se highscores" on public.highscores;
create policy "Alle kan se highscores" on public.highscores
  for select to anon, authenticated using (true);

-- Scores indsendes via denne funktion. Den gemmer kun, hvis den nye score er højere.
create or replace function public.submit_score(p_username text, p_score integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  name text := trim(p_username);
begin
  if char_length(name) not between 1 and 16 or p_score not between 0 and 1000000 then
    raise exception 'Ugyldigt navn eller score';
  end if;
  insert into public.highscores (username, score)
  values (name, p_score)
  on conflict (username) do update
    set score = excluded.score, updated_at = now()
    where highscores.score < excluded.score;
end;
$$;

revoke all on function public.submit_score(text, integer) from public;
grant execute on function public.submit_score(text, integer) to anon, authenticated;
