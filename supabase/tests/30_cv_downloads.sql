-- CV download log (0010): anyone can log through the function, only admins can read.
\pset tuples_only on
\o /dev/null
reset role;
set role anon;
select public.log_cv_download('  Ayşe Yılmaz ', 'Örnek A.Ş.', 'en', 'test-agent');
do $$ begin
  begin
    perform public.log_cv_download('x');
    raise exception 'expected name check';
  exception when invalid_parameter_value then null;
  end;
  begin
    insert into public.cv_downloads (name) values ('direct insert');
    raise exception 'expected no direct insert';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub', '77777777-7777-7777-7777-777777777777', false);
do $$ begin assert (select count(*) from public.cv_downloads) = 0, 'non-admin sees nothing'; end $$;
reset role;
do $$ begin
  assert (select name from public.cv_downloads) = 'Ayşe Yılmaz', 'name trimmed';
  assert (select lang from public.cv_downloads) = 'en', 'lang stored';
end $$;
\o
select 'cv_downloads ok';
