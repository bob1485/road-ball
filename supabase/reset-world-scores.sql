-- Road Ball: nulstil World Scores (ejerens ønske, dec. 2026) – alle starter forfra på online-listen.
-- Det sletter ALLE rækker i public.highscores (score og avatar). Spillet virker som før: næste gang en spiller sender en score,
-- kommer de på listen igen med deres avatar. Spillernes egne "Your top 3"/best ligger i deres browser og røres ikke.
--
-- Kør i Supabase: SQL Editor -> New query -> indsæt -> Run.
-- Kør trin 1 og 2 først, se tallet, og kør så trin 3.

-- 1) Gem en kopi først (så kan det fortrydes – se nederst)
create table if not exists public.highscores_backup_2026_12 as
  select * from public.highscores;
-- kopien må ikke kunne ses eller ændres fra spillet/internettet (nye tabeller har ellers ingen beskyttelse)
alter table public.highscores_backup_2026_12 enable row level security;
revoke all on public.highscores_backup_2026_12 from anon, authenticated;

-- 2) Se, hvor mange rækker der er (de to tal skal være ens)
select (select count(*) from public.highscores) as now_on_list,
       (select count(*) from public.highscores_backup_2026_12) as in_backup;

-- 3) Nulstil listen
delete from public.highscores;

-- Fortryd (kun hvis det var en fejl):
--   insert into public.highscores select * from public.highscores_backup_2026_12 on conflict (username) do nothing;
-- Slet kopien, når du er sikker (den kan ikke ses fra spillet):
--   drop table public.highscores_backup_2026_12;
