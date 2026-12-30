-- إشعارات الجوال: بدون أسماء ولا أرقام، بس عنوان الإشعار اللي بيعطيه المتصفح والمواضيع المختارة. الوصول لخدمة push بس
create table private.push_conf(k text primary key, v jsonb not null);
create table private.push_sub(ep text primary key check (length(ep) between 20 and 700), topics text[] not null default '{}', pending boolean not null default false, last timestamptz, fails int not null default 0, at timestamptz not null default now());
create index on private.push_sub(last) where pending;
create table private.push_due(ep text not null references private.push_sub(ep) on delete cascade, page int not null, day date not null, primary key (ep, page, day));
create index on private.push_due(day);
create table private.push_seen(page int primary key, at timestamptz not null default now());
alter table private.push_conf enable row level security; alter table private.push_sub enable row level security; alter table private.push_due enable row level security; alter table private.push_seen enable row level security;
revoke all on private.push_conf, private.push_sub, private.push_due, private.push_seen from public, anon, authenticated;

create function public.svc_push_key(p_new jsonb default null) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_new is not null then insert into private.push_conf values ('vapid', p_new) on conflict (k) do nothing; end if;
  return (select v from private.push_conf where k = 'vapid');
end $$;
create function public.svc_push_sub(p_ep text, p_topics text[]) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from private.push_sub where ep = p_ep) and (select count(*) from private.push_sub) >= 50000 then return false; end if;
  insert into private.push_sub(ep, topics) values (p_ep, p_topics) on conflict (ep) do update set topics = excluded.topics, fails = 0;
  return true;
end $$;
create function public.svc_push_off(p_ep text) returns void language sql security definer set search_path = '' as $$ delete from private.push_sub where ep = p_ep $$;
create function public.svc_push_remind(p_ep text, p_page int, p_days date[]) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  delete from private.push_due where ep = p_ep and page = p_page;
  if cardinality(p_days) = 0 then return true; end if;
  if not exists (select 1 from private.push_sub where ep = p_ep) or (select count(*) from private.push_due where ep = p_ep) > 60 then return false; end if;
  insert into private.push_due select p_ep, p_page, d from unnest(p_days) d where d between private.today() and private.today() + 400 on conflict do nothing;
  return true;
end $$;
-- المنشورات الجديدة بتعلّم المشتركين بموضوعها. أول مرة بتعلّم الموجود كقديم بدون إرسال
create function public.svc_push_tick(p_items jsonb) returns int language plpgsql security definer set search_path = '' as $$
declare fresh boolean := not exists (select 1 from private.push_seen); t text[]; n int;
begin
  with a as (select (x->>'i')::int i, x->>'k' k from jsonb_array_elements(p_items) x), b as (insert into private.push_seen(page) select distinct i from a on conflict do nothing returning page)
    select array_agg(distinct a.k) into t from a join b on b.page = a.i;
  if not fresh and t is not null then update private.push_sub set pending = true where topics && t; end if;
  with d as (delete from private.push_due where day <= private.today() returning ep) update private.push_sub s set pending = true, last = null from d where d.ep = s.ep;
  select count(*) into n from private.push_sub where pending; return n;
end $$;
-- من 8 الصبح لـ 10 المسا بتوقيت غزة، وأقل شي ساعتين بين إشعار والثاني لنفس الجهاز
create function public.svc_push_take(p_n int) returns text[] language sql security definer set search_path = '' as $$
  with c as (select ep from private.push_sub where pending and (last is null or last < now() - interval '2 hours') and extract(hour from now() at time zone 'Asia/Gaza') between 8 and 21 order by last nulls first limit least(p_n, 500) for update skip locked),
  u as (update private.push_sub s set pending = false, last = now() from c where c.ep = s.ep returning s.ep) select coalesce(array_agg(ep), '{}') from u $$;
create function public.svc_push_mark(p_ok text[], p_dead text[], p_err text[]) returns void language sql security definer set search_path = '' as $$
  delete from private.push_sub where ep = any(p_dead);
  update private.push_sub set fails = 0 where ep = any(p_ok) and fails > 0;
  update private.push_sub set fails = fails + 1 where ep = any(p_err);
  delete from private.push_sub where fails >= 8 $$;
do $$ declare f text; begin foreach f in array array['svc_push_key(jsonb)','svc_push_sub(text,text[])','svc_push_off(text)','svc_push_remind(text,int,date[])','svc_push_tick(jsonb)','svc_push_take(int)','svc_push_mark(text[],text[],text[])'] loop
  execute 'revoke execute on function public.' || f || ' from public, anon, authenticated'; execute 'grant execute on function public.' || f || ' to service_role'; end loop; end $$;
create function private.push_kick() returns void language plpgsql security definer set search_path = '' as $$
declare u text := (select replace(v, '/tg', '/push') from private.conf where k = 'fn_url');
begin
  if coalesce(u,'') = '' then return; end if;
  perform net.http_post(url := u, body := '{"action":"tick"}'::jsonb, headers := jsonb_build_object('Content-Type','application/json','x-tg-key',(select v from private.conf where k='tg_key')), timeout_milliseconds := 25000);
exception when others then null; end $$;
revoke execute on function private.push_kick() from public, anon, authenticated;
select cron.schedule('push-tick', '7,22,37,52 * * * *', 'select private.push_kick()');
