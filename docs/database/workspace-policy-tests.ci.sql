\set ON_ERROR_STOP on
begin;
-- Use actual RLS evaluation with simulated identity claims, not a production Auth server.
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","is_anonymous":false}',true);
insert into public.mokshagna_workspace_snapshots(user_id,payload) values ('11111111-1111-4111-8111-111111111111','[]');
do $$ begin
 if (select count(*) from public.mokshagna_workspace_snapshots)<>1 then raise exception 'owner insert/read failed'; end if;
 raise notice 'RLS PASS: owner can insert and read';
end $$;
do $$ begin
 begin
  insert into public.mokshagna_workspace_snapshots(user_id,payload) values ('22222222-2222-4222-8222-222222222222','[]');
  raise exception 'cross-owner insert unexpectedly succeeded';
 exception when insufficient_privilege then null; end;
 raise notice 'RLS PASS: cross-owner insert denied';
end $$;
do $$ begin
 begin
  update public.mokshagna_workspace_snapshots set user_id='22222222-2222-4222-8222-222222222222';
  raise exception 'ownership transfer unexpectedly succeeded';
 exception when insufficient_privilege then null; end;
 raise notice 'RLS PASS: ownership transfer denied';
end $$;
update public.mokshagna_workspace_snapshots set payload='[{"fixture":true}]',revision=gen_random_uuid();
do $$ begin
 if (select payload from public.mokshagna_workspace_snapshots)<>'[{"fixture":true}]'::jsonb then raise exception 'owner update failed'; end if;
 raise notice 'RLS PASS: owner update works';
end $$;
select set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","is_anonymous":false}',true);
do $$ declare n integer; begin
 if (select count(*) from public.mokshagna_workspace_snapshots)<>0 then raise exception 'cross-owner data exposed';end if;
 update public.mokshagna_workspace_snapshots set payload='[]';get diagnostics n=row_count;if n<>0 then raise exception 'cross-owner update succeeded';end if;
 delete from public.mokshagna_workspace_snapshots;get diagnostics n=row_count;if n<>0 then raise exception 'cross-owner delete succeeded';end if;
 raise notice 'RLS PASS: cross-owner read/update/delete denied';
end $$;
insert into public.mokshagna_workspace_snapshots(user_id,payload) values ('22222222-2222-4222-8222-222222222222','[]');
do $$ begin
 if (select count(*) from public.mokshagna_workspace_snapshots)<>1 then raise exception 'second owner isolation failed'; end if;
 raise notice 'RLS PASS: second owner sees only their own snapshot';
end $$;
select set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","is_anonymous":true}',true);
do $$ declare n integer; begin
 if (select count(*) from public.mokshagna_workspace_snapshots)<>0 then raise exception 'anonymous identity read';end if;
 update public.mokshagna_workspace_snapshots set payload='[]';get diagnostics n=row_count;if n<>0 then raise exception 'anonymous identity update';end if;
 delete from public.mokshagna_workspace_snapshots;get diagnostics n=row_count;if n<>0 then raise exception 'anonymous identity delete';end if;
 raise notice 'RLS PASS: anonymous Auth identity denied';
end $$;
select set_config('request.jwt.claims','{}',true);
do $$ begin
 if (select count(*) from public.mokshagna_workspace_snapshots)<>0 then raise exception 'missing identity exposed rows';end if;
 raise notice 'RLS PASS: missing identity denied';
end $$;
set local role anon;
do $$ begin
 begin perform count(*) from public.mokshagna_workspace_snapshots;raise exception 'anon role can read';exception when insufficient_privilege then null;end;
 raise notice 'RLS PASS: anon role lacks grants';
end $$;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","is_anonymous":false}',true);
do $$ begin
 begin update public.mokshagna_workspace_snapshots set payload='{}';raise exception 'invalid shape accepted';exception when check_violation then null;end;
 begin update public.mokshagna_workspace_snapshots set payload=(select jsonb_agg(i) from generate_series(1,101) i);raise exception 'oversized count accepted';exception when check_violation then null;end;
 begin update public.mokshagna_workspace_snapshots set payload=jsonb_build_array(repeat('x',1500001));raise exception 'oversized payload accepted';exception when check_violation then null;end;
 raise notice 'RLS PASS: snapshot constraints enforced';
 update public.mokshagna_workspace_snapshots set payload=jsonb_build_object('format','mokshagna-encrypted-backup-v1','kdf','PBKDF2-SHA256','iterations',600000,'cipher','AES-256-GCM','salt',repeat('A',22)||'==','iv',repeat('A',16),'data',repeat('A',22)||'==');
 if (select payload->>'format' from public.mokshagna_workspace_snapshots)<>'mokshagna-encrypted-backup-v1' then raise exception 'encrypted payload not retained';end if;
 begin update public.mokshagna_workspace_snapshots set payload=payload||'{"unexpected":"plaintext"}'::jsonb;raise exception 'extra fields accepted';exception when check_violation then null;end;
 begin update public.mokshagna_workspace_snapshots set payload=payload-'iv';raise exception 'missing envelope field accepted';exception when check_violation then null;end;
 begin update public.mokshagna_workspace_snapshots set payload=jsonb_set(payload,'{iterations}','1');raise exception 'wrong KDF parameters accepted';exception when check_violation then null;end;
 raise notice 'RLS PASS: encrypted payload shape and bounds enforced';
end $$;
do $$ declare n integer;begin
 delete from public.mokshagna_workspace_snapshots;get diagnostics n=row_count;if n<>1 then raise exception 'owner delete failed';end if;
 raise notice 'RLS PASS: owner delete only removes own row';
end $$;
reset role;
delete from auth.users where id='22222222-2222-4222-8222-222222222222';
do $$ begin
 if exists(select 1 from public.mokshagna_workspace_snapshots) then raise exception 'user deletion cascade failed';end if;
 raise notice 'RLS PASS: user deletion cascades to snapshot';
end $$;
rollback;
