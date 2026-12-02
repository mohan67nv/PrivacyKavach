begin;
select plan(2);

-- Test events were inserted
select results_eq(
  $$ select count(*)::int from platform.event_types where type like 'digilocker.%' $$,
  $$ values (4) $$,
  'DigiLocker events should be registered in the catalog'
);

-- Test they can be emitted
select lives_ok(
  $$ insert into platform.event_log (type, payload) values ('digilocker.connected', '{"workspace_id":"00000000-0000-0000-0000-000000000000"}'::jsonb) $$,
  'Can emit digilocker.connected event'
);

select * from finish();
rollback;
