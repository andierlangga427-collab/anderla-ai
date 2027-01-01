create or replace function public.plus_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select user_id from public.subscriptions
  where plan = 'plus' and expires_at > now()
$$;

revoke all on function public.plus_ids() from public, anon;
grant execute on function public.plus_ids() to authenticated;
