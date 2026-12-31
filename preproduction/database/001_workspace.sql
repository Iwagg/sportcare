create schema if not exists sportcare_internal;
revoke all on schema sportcare_internal from public, anon, authenticated;
grant usage on schema sportcare_internal to anon;
create table sportcare_internal.gateway(digest text primary key);
alter table sportcare_internal.gateway enable row level security;
create function sportcare_internal.permitted() returns boolean language sql stable security definer set search_path='' as $$
 select exists (select 1 from sportcare_internal.gateway
 where digest = encode(sha256(convert_to(current_setting('request.headers',true)::jsonb->>'x-workspace-key','UTF8')),'hex'))
$$;
revoke all on function sportcare_internal.permitted() from public,authenticated;
grant execute on function sportcare_internal.permitted() to anon;
create table sportcare_internal.workspace (
 slot smallint primary key default 1 check(slot=1), version bigint not null default 0,
 payload jsonb, updated_at timestamptz not null default now(),
 check(payload is null or (jsonb_typeof(payload)='object' and jsonb_typeof(payload->'rows')='array'
 and jsonb_typeof(payload->'people')='array' and jsonb_array_length(payload->'people')>0)));
insert into sportcare_internal.workspace(slot) values(1);
alter table sportcare_internal.workspace enable row level security;
grant select,update on sportcare_internal.workspace to anon;
create policy read_pilot on sportcare_internal.workspace for select to anon using ((select sportcare_internal.permitted()));
create policy save_pilot on sportcare_internal.workspace for update to anon using ((select sportcare_internal.permitted())) with check ((select sportcare_internal.permitted()));
create function public.sportcare_sync(expected_version bigint default null, replacement jsonb default null) returns jsonb language plpgsql security invoker set search_path='' as $$
declare result jsonb;
begin
 if not sportcare_internal.permitted() then raise insufficient_privilege; end if;
 if replacement is null then
 select jsonb_build_object('version',version,'payload',payload) into result from sportcare_internal.workspace where slot=1;
 else
 update sportcare_internal.workspace set payload=replacement, version=version+1, updated_at=now()
 where slot=1 and version=expected_version returning jsonb_build_object('version',version) into result;
 end if;
 return coalesce(result,'{"conflict":true}'::jsonb);
end $$;
revoke all on function public.sportcare_sync(bigint,jsonb) from public,authenticated;
grant execute on function public.sportcare_sync(bigint,jsonb) to anon;
notify pgrst,'reload schema';
