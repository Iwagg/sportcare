-- Run as database administrator on preproduction only, after migration 002.
-- No data is retained. The disposable gateway entry lives in this transaction only.
begin;
do $$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); p uuid:=gen_random_uuid(); k text:=gen_random_uuid()::text; val jsonb; doc jsonb;
begin
 perform set_config('request.headers','{}',true);
 begin perform public.sportcare_organizations('list');raise exception 'unexpected access';exception when insufficient_privilege then null;end;
 insert into sportcare_internal.gateway values(encode(sha256(convert_to(k,'UTF8')),'hex'));
 perform set_config('request.headers',jsonb_build_object('x-workspace-key',k)::text,true);
 set local role anon; perform public.sportcare_organizations('create',a,a::text);
 perform public.sportcare_organizations('create',b,b::text);
 doc=jsonb_build_object('people',jsonb_build_array(jsonb_build_object('id',p)),'rows',jsonb_build_array(jsonb_build_object('id',gen_random_uuid(),'who',p)),'members','[]'::jsonb);
 perform public.sportcare_organizations('save',a,null,0,doc);
 val=public.sportcare_organizations('read',a);
 if val->'payload' is distinct from doc or public.sportcare_organizations('read',b)->>'version'<>'0' or public.sportcare_organizations('save',a,null,0,doc)->>'conflict' is distinct from 'true' then raise exception 'test failed';end if;
end $$;select 'isolation and version checks passed' as status;rollback;
