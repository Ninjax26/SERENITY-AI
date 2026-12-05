-- Production repair for the AI quota gate only. No app data is replaced.
begin;
create schema if not exists private;
create table if not exists private.model_quota_hits (
  user_id uuid not null,
  hit_at timestamptz not null default now()
);
create index if not exists model_quota_hits_user_idx on private.model_quota_hits (user_id, hit_at);

-- The function lives in the public schema because PostgREST (and therefore
-- supabase.rpc) only exposes public by default; the hits table stays private
-- and ungranted, reachable only through this security-definer function.
create or replace function public.consume_model_quota(
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  hits integer;
  window_start timestamptz;
begin
  -- Match the API's fixed one-minute window. Callers must not shorten history retention.
  if auth.uid() is null or p_limit is null or p_limit not between 1 and 1000
     or p_window_seconds is distinct from 60 then
    return false;
  end if;
  window_start := now() - make_interval(secs => p_window_seconds);
  -- Serialize concurrent quota decisions for the same user.
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text, 0));
  delete from private.model_quota_hits where user_id = auth.uid() and hit_at < window_start;
  select count(*) into hits from private.model_quota_hits where user_id = auth.uid() and hit_at >= window_start;
  if hits >= p_limit then
    return false;
  end if;
  insert into private.model_quota_hits (user_id) values (auth.uid());
  return true;
end;
$$;
revoke all on function public.consume_model_quota(integer, integer) from public, anon;
revoke all on private.model_quota_hits from public, anon, authenticated;
alter table private.model_quota_hits enable row level security;
grant execute on function public.consume_model_quota(integer, integer) to authenticated;
notify pgrst, 'reload schema';
commit;
select has_function_privilege('authenticated', 'public.consume_model_quota(integer,integer)', 'execute') as quota_ready;
