-- Road Ball: avatarer i stedet for skrevne navne
-- Kør det hele i Supabase: SQL Editor -> New query -> indsæt -> Run

-- Avatar-kode (kun 0-9 og a-z), fx "3a0715..."
alter table public.highscores add column if not exists avatar text;
alter table public.highscores drop constraint if exists highscores_avatar_check;
alter table public.highscores add constraint highscores_avatar_check
  check (avatar is null or avatar ~ '^[0-9a-z]{1,32}$');

-- Ny måde at indsende på: et tilfældigt spiller-id + avatar-kode. Ingen kan skrive fri tekst.
-- Avataren opdateres altid, scoren kun hvis den er højere.
create or replace function public.submit_score_v2(p_player text, p_score integer, p_avatar text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_player !~ '^[0-9a-z]{10}$' or p_score not between 0 and 1000000 or p_avatar !~ '^[0-9a-z]{1,32}$' then
    raise exception 'Ugyldige data';
  end if;
  insert into public.highscores (username, score, avatar)
  values (p_player, p_score, p_avatar)
  on conflict (username) do update
    set score      = greatest(highscores.score, excluded.score),
        avatar     = excluded.avatar,
        updated_at = case when excluded.score > highscores.score then now() else highscores.updated_at end;
end;
$$;

revoke all on function public.submit_score_v2(text, integer, text) from public;
grant execute on function public.submit_score_v2(text, integer, text) to anon, authenticated;

-- Den gamle funktion (med skrevne navne) må ikke længere bruges
revoke execute on function public.submit_score(text, integer) from anon, authenticated;
