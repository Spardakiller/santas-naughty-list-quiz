-- Database setup for the quiz, saved on 27 Dec 2026 when the Christmas 2026 show was taken down.
-- The live copy was deleted from Supabase after the show. To bring the quiz back (an Easter version, say):
--   1. run this whole file once in the Supabase project the new quiz will use,
--   2. change PUT-THE-HOST-PIN-HERE near the bottom to the host PIN first,
--   3. point public/config.js at that project.
-- The Naughty or Nice Show (Christmas quiz). Fully separate from WordCascade.
-- To remove it later: drop function public.nn_hello(text, text), public.nn_sync(text, bigint), public.nn_put(text, text, jsonb); drop schema quiz cascade;
create schema quiz;
revoke all on schema quiz from public, anon, authenticated;
create sequence quiz.ver;
create table quiz.docs (path text primary key, data jsonb, v bigint not null);
create index docs_v on quiz.docs (v);
create table quiz.hosts (id text primary key, at timestamptz not null default now());
create table quiz.guard (one boolean primary key default true check (one), pin_hash text not null, fails int not null default 0, locked_until timestamptz);
alter table quiz.docs enable row level security;
alter table quiz.hosts enable row level security;
alter table quiz.guard enable row level security;

create function quiz.who(secret text) returns text language sql immutable set search_path = '' as $$
  select case when secret ~ '^[A-Za-z0-9_-]{20,64}$' then 'p' || left(encode(sha256(convert_to(secret, 'UTF8')), 'hex'), 16) end $$;

create function public.nn_hello(secret text, pin text default '') returns jsonb language plpgsql security definer set search_path = '' as $$
declare me text := quiz.who(secret); g quiz.guard; ok boolean; note text := '';
begin
  if me is null then raise exception 'bad id'; end if;
  if coalesce(pin, '') <> '' then
    select * into g from quiz.guard for update;
    if g.locked_until > now() then note := 'locked';
    elsif encode(sha256(convert_to('nn:' || pin, 'UTF8')), 'hex') = g.pin_hash then
      insert into quiz.hosts (id) values (me) on conflict do nothing;
      update quiz.guard set fails = 0, locked_until = null where one;
    else
      note := 'wrong';
      update quiz.guard set fails = case when fails >= 9 then 0 else fails + 1 end, locked_until = case when fails >= 9 then now() + interval '5 minutes' end where one;
    end if;
  end if;
  select exists (select 1 from quiz.hosts where id = me) into ok;
  return jsonb_build_object('id', me, 'host', ok, 'note', note, 'time', floor(extract(epoch from clock_timestamp()) * 1000));
end $$;

create function public.nn_sync(secret text, since bigint default 0) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me text := quiz.who(secret); h boolean;
begin
  if me is null then raise exception 'bad id'; end if;
  select exists (select 1 from quiz.hosts where id = me) into h;
  return (select jsonb_build_object('v', coalesce(max(d.v), since), 'docs', coalesce(jsonb_agg(jsonb_build_array(d.path, d.data, d.v) order by d.v), '[]'::jsonb))
    from quiz.docs d where d.v > since and (since > 0 or d.data is not null)
      and (h or (d.path not like 'host/%' and (d.path !~ '^(answers|signup|secret|priv|draws)/' or split_part(d.path, '/', 2) = me))));
end $$;

create function public.nn_put(secret text, path text, data jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me text := quiz.who(secret); h boolean; col text := split_part(path, '/', 1); n bigint; size int := coalesce(length(data::text), 0);
begin
  if me is null then raise exception 'bad id'; end if;
  if path !~ '^(game|host|players|answers|pics|signup|secret|priv|draws)/[A-Za-z0-9_-]{1,64}$' then raise exception 'bad path'; end if;
  if jsonb_typeof(data) = 'null' then data := null; end if;
  if data is not null and jsonb_typeof(data) <> 'object' then raise exception 'bad data'; end if;
  select exists (select 1 from quiz.hosts where id = me) into h;
  perform pg_advisory_xact_lock(724118);
  if h then
    if size > 400000 then raise exception 'too big'; end if;
  else
    if split_part(path, '/', 2) <> me or data is null then raise exception 'not allowed'; end if;
    if size > (case col when 'players' then 2000 when 'signup' then 2000 when 'priv' then 4000 when 'answers' then 20000 when 'draws' then 120000 when 'pics' then 90000 else 0 end) then raise exception 'not allowed'; end if;
    if col = 'players' then
      if length(trim(coalesce(data->>'name', ''))) not between 1 and 12 then raise exception 'bad name'; end if;
      if not exists (select 1 from quiz.docs d where d.path = nn_put.path and d.data is not null)
        and (select count(*) from quiz.docs d where d.path like 'players/%' and d.data is not null) >= 12 then raise exception 'full'; end if;
    elsif not exists (select 1 from quiz.docs d where d.path = 'players/' || me and d.data is not null) then raise exception 'join first';
    end if;
  end if;
  n := nextval('quiz.ver');
  insert into quiz.docs as d (path, data, v) values (nn_put.path, nn_put.data, n) on conflict on constraint docs_pkey do update set data = excluded.data, v = excluded.v;
  return jsonb_build_object('v', n);
end $$;

revoke all on function public.nn_hello(text, text), public.nn_sync(text, bigint), public.nn_put(text, text, jsonb) from public, authenticated;
grant execute on function public.nn_hello(text, text), public.nn_sync(text, bigint), public.nn_put(text, text, jsonb) to anon;
insert into quiz.guard (pin_hash) values (encode(sha256(convert_to('nn:' || 'PUT-THE-HOST-PIN-HERE', 'UTF8')), 'hex'));
