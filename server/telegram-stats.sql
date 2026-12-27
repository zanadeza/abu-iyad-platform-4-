-- تيليجرام (تنبيهات ونشر تلقائي) وعدّاد الزيارات. يُشغّل بعد schema.sql.
create table private.conf(k text primary key, v text not null);
insert into private.conf values ('tg_key', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')), ('fn_url', '');
create table private.tg_chats(chat bigint primary key, kind text not null check (kind in ('me','channel','group')), title text not null default '', "on" boolean not null default true, at timestamptz not null default now());
create unique index on private.tg_chats((1)) where kind = 'me';
create table private.tg_out(id bigint generated always as identity primary key, chat bigint not null, text text not null, img text not null default '', url text not null default '', label text not null default '',
  tries int not null default 0, next timestamptz not null default now(), sent boolean not null default false, err text not null default '', at timestamptz not null default now());
create index on private.tg_out(next) where not sent;
create table private.pages(id int primary key, seen_at timestamptz not null default now());
create table private.hits(day date not null, page int not null, n int not null default 0, primary key(day, page));
create table private.visits(day date not null, src text not null, n int not null default 0, primary key(day, src));
alter table private.conf enable row level security; alter table private.tg_chats enable row level security; alter table private.tg_out enable row level security;
alter table private.pages enable row level security; alter table private.hits enable row level security; alter table private.visits enable row level security;
revoke all on all tables in schema private from public, anon, authenticated;

create function private.today() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'Asia/Gaza')::date $$;
create function private.h(t text) returns text language sql immutable set search_path = '' as $$ select replace(replace(replace(coalesce(t,''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;') $$;

-- يوقظ خدمة تيليجرام. أي خطأ هون ما بيوقف تعليق أو تسجيل حدا.
create function private.tg_kick() returns void language plpgsql security definer set search_path = '' as $$
declare u text := (select v from private.conf where k = 'fn_url');
begin
  if coalesce(u,'') = '' then return; end if;
  perform net.http_post(url := u, body := '{"action":"tick"}'::jsonb, headers := jsonb_build_object('Content-Type','application/json','x-tg-key',(select v from private.conf where k='tg_key')), timeout_milliseconds := 20000);
exception when others then null; end $$;
create function private.tg_me(t text, tab text) returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into private.tg_out(chat, text, url, label) select chat, left(t, 3500), 'https://abuiyad1.com/panel/#' || tab, 'افتح لوحة التحكم' from private.tg_chats where kind = 'me' and "on";
  if found then perform private.tg_kick(); end if;
exception when others then null; end $$;
create function private.on_event() returns trigger language plpgsql security definer set search_path = '' as $$
declare w text;
begin
  if tg_table_name = 'profiles' then perform private.tg_me('👤 <b>عضو جديد</b>' || chr(10) || private.h(new.name), 'users'); return new; end if;
  select private.h(name) into w from public.profiles where id = new.user_id;
  if tg_table_name = 'comments' then
    if new.status = 'pending' then perform private.tg_me('💬 <b>تعليق جديد بانتظار موافقتك</b>' || chr(10) || private.h(new.body) || chr(10) || chr(10) || w || '، على المنشور https://abuiyad1.com/' || new.post_id || '/', 'comments'); end if;
  elsif tg_table_name = 'suggestions' then perform private.tg_me('💡 <b>اقتراح جديد</b>' || chr(10) || private.h(new.title) || case when new.url <> '' then chr(10) || private.h(new.url) else '' end || case when new.note <> '' then chr(10) || private.h(new.note) else '' end || chr(10) || chr(10) || w, 'suggestions');
  else perform private.tg_me('⚠️ <b>بلاغ: ' || case new.reason when 'closed' then 'الرابط مغلق' when 'broken' then 'الرابط ما بيفتح' when 'fake' then 'رابط مزيف' when 'wrong' then 'معلومة غلط' else 'إشي ثاني' end || '</b>' || case when new.note <> '' then chr(10) || private.h(new.note) else '' end || chr(10) || chr(10) || w || '، على المنشور https://abuiyad1.com/' || new.post_id || '/', 'reports'); end if;
  return new;
end $$;
create trigger tg_event after insert on public.comments for each row execute function private.on_event();
create trigger tg_event after insert on public.suggestions for each row execute function private.on_event();
create trigger tg_event after insert on public.reports for each row execute function private.on_event();
create trigger tg_event after insert on public.profiles for each row execute function private.on_event();

-- رسالة للقناة والمجموعة (بيستخدمها المسؤول من خلال كلود)
create function private.tg_say(t text, p_url text default '', p_label text default '', p_img text default '') returns int language plpgsql security definer set search_path = '' as $$
declare n int; begin
  insert into private.tg_out(chat, text, img, url, label) select chat, t, p_img, p_url, p_label from private.tg_chats where kind <> 'me' and "on"; get diagnostics n = row_count; perform private.tg_kick(); return n; end $$;

-- ===== لخدمة تيليجرام فقط (المفتاح السري) =====
create function public.svc_tg_state() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('conf', (select json_object_agg(k, v) from private.conf where k <> 'fn_url'),
    'chats', (select coalesce(json_agg(json_build_object('chat', chat::text, 'kind', kind, 'title', title, 'on', "on") order by kind desc, at), '[]') from private.tg_chats),
    'bad', (select err from private.tg_out where not sent and tries >= 6 and at > now() - interval '3 days' order by id desc limit 1)) $$;
create function public.svc_tg_conf(p_k text, p_v text) returns void language sql security definer set search_path = '' as $$
  insert into private.conf values (p_k, p_v) on conflict (k) do update set v = excluded.v where private.conf.k not in ('tg_key','fn_url') $$;
create function public.svc_tg_chat(p_chat bigint, p_kind text, p_title text, p_on boolean default true) returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_kind = 'drop' then delete from private.tg_out where chat = p_chat and not sent; delete from private.tg_chats where chat = p_chat; return; end if;
  if p_kind = 'toggle' then update private.tg_chats set "on" = p_on where chat = p_chat; return; end if;
  if p_kind = 'me' then delete from private.tg_chats where kind = 'me' and chat <> p_chat; end if;
  insert into private.tg_chats(chat, kind, title) values (p_chat, p_kind, left(coalesce(p_title,''), 120)) on conflict (chat) do update set title = excluded.title, "on" = true;
end $$;
create function public.svc_tg_move(p_old bigint, p_new bigint) returns void language plpgsql security definer set search_path = '' as $$
begin update private.tg_chats set chat = p_new where chat = p_old; update private.tg_out set chat = p_new, next = now() where chat = p_old and not sent; end $$;
-- منشورات الموقع: أول مرة كلها قديمة، وبعدها كل جديد بينحط بالدور مرة وحدة
create function public.svc_tg_posts(p_ids int[], p_new jsonb) returns int language plpgsql security definer set search_path = '' as $$
declare first boolean := not exists (select 1 from private.pages); x jsonb; n int := 0;
begin
  perform pg_advisory_xact_lock(7391);
  if not first then
    for x in select v from jsonb_array_elements(p_new) with ordinality e(v, o) where not exists (select 1 from private.pages where id = (v->>'i')::int) order by o desc loop
      insert into private.pages(id) values ((x->>'i')::int) on conflict do nothing; if not found then continue; end if;
      if coalesce((x->>'q')::int, 0) = 1 then continue; end if;
      insert into private.tg_out(chat, text, img, url, label) select chat, x->>'text', coalesce(x->>'g',''), x->>'u', 'اقرأ التفاصيل' from private.tg_chats where kind <> 'me' and "on"; n := n + 1;
    end loop;
  end if;
  insert into private.pages(id) select unnest(p_ids) on conflict do nothing;
  return n;
end $$;
create function public.svc_tg_mute(p_id int) returns void language sql security definer set search_path = '' as $$ insert into private.pages(id) values (p_id) on conflict do nothing $$;
create function public.svc_tg_take() returns json language sql security definer set search_path = '' as $$
  with t as (select id from private.tg_out where not sent and tries < 6 and next <= now() order by id limit 12 for update skip locked),
  u as (update private.tg_out o set tries = tries + 1, next = now() + (o.tries + 1) * interval '3 minutes' from t where o.id = t.id returning o.id, o.chat::text chat, o.text, o.img, o.url, o.label)
  select coalesce(json_agg(u order by id), '[]') from u $$;
create function public.svc_tg_done(p_id bigint, p_err text, p_wait int default 0) returns void language sql security definer set search_path = '' as $$
  update private.tg_out set sent = (p_err = ''), err = left(p_err, 300), next = case when p_wait > 0 then now() + make_interval(secs => p_wait) else next end where id = p_id $$;

-- نشرة الطقس: كل نشرة (صبح أو مغرب) بتنحط بالدور مرة وحدة بس
create function public.svc_tg_wx(p_slot text, p_text text, p_url text, p_label text) returns int language plpgsql security definer set search_path = '' as $$
declare n int; begin
  insert into private.conf values ('wx_last', p_slot) on conflict (k) do update set v = excluded.v where private.conf.v <> excluded.v; if not found then return 0; end if;
  insert into private.tg_out(chat, text, url, label) select chat, left(p_text, 3500), p_url, p_label from private.tg_chats where kind <> 'me' and "on"; get diagnostics n = row_count; return n; end $$;
revoke execute on function public.svc_tg_wx(text,text,text,text) from public, anon, authenticated;
grant execute on function public.svc_tg_wx(text,text,text,text) to service_role;

-- ===== عدّاد الزيارات: أرقام مجمّعة فقط، بدون عنوان الجهاز أو أي شي عن الشخص =====
create function public.hit(p_page int, p_new boolean, p_src text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_page is null or p_page <> 0 and not exists (select 1 from private.pages where id = p_page) then return; end if;
  insert into private.hits values (private.today(), p_page, 1) on conflict (day, page) do update set n = private.hits.n + 1;
  if p_new then insert into private.visits values (private.today(), case when p_src in ('google','telegram','facebook','whatsapp','direct') then p_src else 'other' end, 1) on conflict (day, src) do update set n = private.visits.n + 1; end if;
end $$;
create function public.admin_stats() returns json language plpgsql stable security definer set search_path = '' as $$
declare t date := private.today();
begin perform private.actor('owner'); return json_build_object(
  'days', (select json_agg(json_build_object('d', d::date, 'v', (select coalesce(sum(n),0) from private.visits where day = d::date), 'p', (select coalesce(sum(n),0) from private.hits where day = d::date)) order by d) from generate_series(t - 29, t, interval '1 day') d),
  'top', (select coalesce(json_agg(x), '[]') from (select page, sum(n) n from private.hits where day > t - 7 and page <> 0 group by page order by 2 desc, 1 limit 15) x),
  'src', (select coalesce(json_agg(x), '[]') from (select src, sum(n) n from private.visits where day > t - 7 group by src order by 2 desc) x)); end $$;
create function private.tidy() returns void language sql security definer set search_path = '' as $$
  delete from private.tg_out where at < now() - interval '30 days'; delete from private.hits where day < private.today() - 400; delete from private.visits where day < private.today() - 400 $$;

revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.svc_tg_state(), public.svc_tg_conf(text,text), public.svc_tg_chat(bigint,text,text,boolean), public.svc_tg_move(bigint,bigint), public.svc_tg_posts(int[],jsonb), public.svc_tg_mute(int), public.svc_tg_take(), public.svc_tg_done(bigint,text,int), public.hit(int,boolean,text), public.admin_stats() from public, anon, authenticated;
grant execute on function public.svc_tg_state(), public.svc_tg_conf(text,text), public.svc_tg_chat(bigint,text,text,boolean), public.svc_tg_move(bigint,bigint), public.svc_tg_posts(int[],jsonb), public.svc_tg_mute(int), public.svc_tg_take(), public.svc_tg_done(bigint,text,int) to service_role;
grant execute on function public.hit(int,boolean,text) to anon, authenticated;
grant execute on function public.admin_stats() to authenticated;
