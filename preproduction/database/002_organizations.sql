-- Additional spaces only. The original workspace and its RPC stay intact.
create table sportcare_internal.organizations (
 id uuid primary key, label text not null check(length(btrim(label)) between 2 and 80),
 revision bigint not null default 0, settings jsonb not null default '{}', updated_at timestamptz not null default now()
);
create unique index sportcare_org_label on sportcare_internal.organizations(lower(btrim(label)));
create table sportcare_internal.profiles (
 organization uuid references sportcare_internal.organizations(id), id uuid, ordinal int not null, data jsonb not null,
 primary key(organization,id)
);
create table sportcare_internal.entries (
 organization uuid, id uuid, profile uuid not null, ordinal int not null, data jsonb not null,
 primary key(organization,id), foreign key(organization,profile) references sportcare_internal.profiles(organization,id)
);
create index sportcare_by_profile on sportcare_internal.entries(organization,profile);
alter table sportcare_internal.organizations enable row level security;
alter table sportcare_internal.profiles enable row level security;
alter table sportcare_internal.entries enable row level security;
revoke all on sportcare_internal.organizations,sportcare_internal.profiles,sportcare_internal.entries from public,anon,authenticated;
-- The gateway is held by the private Worker. No direct table access for clients.
create function sportcare_internal.scoped(action text, org uuid, label_in text, expected_version bigint, replacement jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v bigint; meta jsonb; names jsonb;
begin
 if not sportcare_internal.permitted() then raise insufficient_privilege; end if;
 if action='list' then
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',label) order by label),'[]') into names from sportcare_internal.organizations;
 return names;
 elsif action='create' then
 insert into sportcare_internal.organizations(id,label) values(org,btrim(label_in)) on conflict do nothing returning revision into v;
 if not found then return '{"conflict":true}'; end if;
 return jsonb_build_object('id',org);
 elsif action='read' then
 select revision,settings into v,meta from sportcare_internal.organizations where id=org for share;
 if not found then return '{"missing":true}'; end if;
 if v=0 then return '{"version":0,"payload":null}'; end if;
 return jsonb_build_object('version',v,'payload',meta||jsonb_build_object(
 'people',(select jsonb_agg(data order by ordinal) from sportcare_internal.profiles where organization=org),
 'rows',coalesce((select jsonb_agg(data order by ordinal) from sportcare_internal.entries where organization=org),'[]')));
 elsif action='save' and jsonb_array_length(replacement->'people')>0 and jsonb_typeof(replacement->'rows')='array' then
 update sportcare_internal.organizations set revision=revision+1,settings=replacement-'rows'-'people',updated_at=now()
 where id=org and revision=expected_version returning revision into v;
 if not found then return '{"conflict":true}'; end if;
 insert into sportcare_internal.profiles(organization,id,ordinal,data)
 select org,(x->>'id')::uuid,n,x from jsonb_array_elements(replacement->'people') with ordinality p(x,n)
 on conflict (organization,id) do update set data=excluded.data,ordinal=excluded.ordinal;
 insert into sportcare_internal.entries(organization,id,profile,ordinal,data)
 select org,(x->>'id')::uuid,(x->>'who')::uuid,n,x from jsonb_array_elements(replacement->'rows') with ordinality p(x,n)
 on conflict (organization,id) do update set data=excluded.data,ordinal=excluded.ordinal;
 return jsonb_build_object('version',v);
 end if;
 raise invalid_parameter_value;
end $$;
revoke all on function sportcare_internal.scoped(text,uuid,text,bigint,jsonb) from public,authenticated;
grant execute on function sportcare_internal.scoped(text,uuid,text,bigint,jsonb) to anon;
create function public.sportcare_organizations(action text, org uuid default null, label_in text default null, expected_version bigint default null,replacement jsonb default null)
returns jsonb language sql security invoker set search_path='' as $$
 select sportcare_internal.scoped(action,org,label_in,expected_version,replacement)
$$;
revoke all on function public.sportcare_organizations(text,uuid,text,bigint,jsonb) from public,authenticated;
grant execute on function public.sportcare_organizations(text,uuid,text,bigint,jsonb) to anon;
notify pgrst,'reload schema';
