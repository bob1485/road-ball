-- Road Ball: fjern test-scores fra den 6. december 2026
-- Claudes skærmbillede-test kom ved en fejl til at sende små scores til online-listen (en ny tilfældig spiller per test).
-- Det er 29 rækker med score under 300, alle sendt mellem kl. 15:30 og 18:00 (UTC) den 6. december 2026.
-- Testen sender ikke længere noget til Supabase.
--
-- Kør i Supabase: SQL Editor -> New query -> indsæt -> Run.
-- Kør først trin 1 alene og se listen igennem. Kør derefter trin 2.

-- 1) Se rækkerne først (forventet: 29 rækker, scores på 11 eller mellem 141 og 271)
select username, score, updated_at
from public.highscores
where updated_at >= '2026-12-06 15:30:00+00'
  and updated_at <  '2026-12-06 18:00:00+00'
  and score < 300
order by updated_at;

-- 2) Slet dem
delete from public.highscores
where updated_at >= '2026-12-06 15:30:00+00'
  and updated_at <  '2026-12-06 18:00:00+00'
  and score < 300;
