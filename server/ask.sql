-- المساعد الذكي: ذاكرة أجوبة، حدود استعمال، وأسئلة ما إلها جواب (بدون أي معلومة عن السائل)
create table private.ask_cache(h text primary key, a jsonb not null, at timestamptz not null default now());
create table private.ask_rate(k text not null, w text not null, n int not null default 0, at timestamptz not null default now(), primary key (k, w));
create table private.ask_miss(q text primary key check (char_length(q) <= 160), n int not null default 1, at timestamptz not null default now());
alter table private.ask_cache enable row level security; alter table private.ask_rate enable row level security; alter table private.ask_miss enable row level security;
revoke all on private.ask_cache, private.ask_rate, private.ask_miss from public, anon, authenticated;
create function public.svc_ask_in(p_h text, p_ip text) returns json language plpgsql security definer set search_path = '' as $$
declare j jsonb; a int; b int; c int; begin
  select x.a into j from private.ask_cache x where x.h = p_h and x.at > now() - interval '2 days'; if found then return json_build_object('hit', j); end if;
  delete from private.ask_rate where at < now() - interval '2 days'; delete from private.ask_cache where at < now() - interval '2 days'; delete from private.ask_miss where at < now() - interval '90 days';
  insert into private.ask_rate(k, w, n) values (p_ip, to_char(now(), 'YYMMDDHH24') || floor(extract(minute from now()) / 10), 1) on conflict (k, w) do update set n = private.ask_rate.n + 1 returning n into a;
  insert into private.ask_rate(k, w, n) values (p_ip, 'day' || private.today(), 1) on conflict (k, w) do update set n = private.ask_rate.n + 1 returning n into b;
  if a > 12 or b > 60 then return json_build_object('ok', false); end if;
  insert into private.ask_rate(k, w, n) values ('all', 'day' || private.today(), 1) on conflict (k, w) do update set n = private.ask_rate.n + 1 returning n into c;
  return json_build_object('ok', c <= 1200); end $$;
create function public.svc_ask_out(p_h text, p_a jsonb, p_miss text default '') returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_a is not null and p_h <> '' then insert into private.ask_cache(h, a) values (p_h, p_a) on conflict (h) do update set a = excluded.a, at = now(); end if;
  if coalesce(p_miss, '') <> '' and (select count(*) from private.ask_miss) < 3000 then insert into private.ask_miss(q) values (left(p_miss, 160)) on conflict (q) do update set n = private.ask_miss.n + 1, at = now(); end if; end $$;
revoke execute on function public.svc_ask_in(text,text), public.svc_ask_out(text,jsonb,text) from public, anon, authenticated;
grant execute on function public.svc_ask_in(text,text), public.svc_ask_out(text,jsonb,text) to service_role;
