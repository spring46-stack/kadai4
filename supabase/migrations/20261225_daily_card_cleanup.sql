alter table public.users
  add column if not exists created_at timestamptz not null default now();

alter table public.user_skill
  add column if not exists created_at timestamptz not null default now();

create or replace function public.cleanup_expired_business_cards(
  p_cutoff timestamptz
)
returns table (
  deleted_user_skill_count bigint,
  deleted_user_count bigint
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_deleted_user_skill_count bigint;
  v_deleted_user_count bigint;
begin
  if p_cutoff is null or p_cutoff > now() then
    raise exception 'Cleanup cutoff must not be in the future.';
  end if;

  delete from public.user_skill
  where created_at < p_cutoff
    or user_id in (
      select user_id
      from public.users
      where created_at < p_cutoff
    );
  get diagnostics v_deleted_user_skill_count = row_count;

  delete from public.users
  where created_at < p_cutoff;
  get diagnostics v_deleted_user_count = row_count;

  return query
    select v_deleted_user_skill_count, v_deleted_user_count;
end;
$$;

revoke all on function public.cleanup_expired_business_cards(timestamptz)
  from public, anon, authenticated;

grant execute on function public.cleanup_expired_business_cards(timestamptz)
  to service_role;
