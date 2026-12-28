-- تنبيهات تيليجرام لأصحاب المتاجر والمنيو والدعوات. كل صاحب موقع بيربط جواله أو مجموعته برمز مؤقت
create table private.tg_subs(site uuid not null references public.sites(id) on delete cascade, chat bigint not null, title text not null default '', "full" boolean not null default true, at timestamptz not null default now(), primary key (site, chat));
create index on private.tg_subs(chat);
create table private.tg_codes(code text primary key, site uuid not null references public.sites(id) on delete cascade, till timestamptz not null);
alter table private.tg_subs enable row level security; alter table private.tg_codes enable row level security;
revoke all on private.tg_subs, private.tg_codes from public, anon, authenticated;
alter table private.tg_out add column wipe boolean not null default false; -- بيانات الزبون بتنمسح من عنا أول ما توصل الرسالة
create or replace function public.svc_tg_done(p_id bigint, p_err text, p_wait int default 0) returns void language sql security definer set search_path = '' as $$
  update private.tg_out set sent = (p_err = ''), err = left(p_err, 300), text = case when wipe and p_err = '' then '-' else text end, next = case when p_wait > 0 then now() + make_interval(secs => p_wait) else next end where id = p_id $$;
create function private.tg_shop(p_site uuid, p_text text, p_priv text, p_tab text) returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into private.tg_out(chat, text, url, label, wipe) select chat, left(p_text || case when "full" then p_priv else '' end, 3500), 'https://abuiyad1.com/' || p_tab, 'افتح اللوحة', true from private.tg_subs where site = p_site;
  if found then perform private.tg_kick(); end if;
exception when others then null; end $$;
create function private.on_order() returns trigger language plpgsql security definer set search_path = '' as $$
declare s public.sites; t text; c text; nl text := chr(10); begin
  if not exists (select 1 from private.tg_subs where site = new.site) then return new; end if;
  select * into s from public.sites where id = new.site; c := ' ' || private.h(coalesce(nullif(s.pub->>'cur',''), '₪'));
  t := case new.kind when 'order' then '🛒 <b>طلب جديد رقم ' || new.id || '</b>' when 'call' then '🔔 <b>نداء من طاولة ' || private.h(new.tbl) || '</b>' when 'form' then '📝 <b>طلب من نموذج</b>' else '✉️ <b>رسالة جديدة</b>' end || nl || private.h(s.name);
  if new.kind = 'order' then
    t := t || case when new.tbl is not null then nl || '🍽 طاولة ' || private.h(new.tbl) else '' end || nl || coalesce((select string_agg(nl || '• ' || private.h(x->>'h') || coalesce(' (' || nullif(private.h(concat_ws('، ', nullif(x->>'c',''), nullif(x->>'o',''), (select string_agg(a, '، ') from jsonb_array_elements_text(private.arr(x->'a')) a))), '') || ')', '') || ' × ' || (x->>'q') || coalesce(nl || '   ملاحظة: ' || nullif(private.h(x->>'m'), ''), ''), '' order by o) from jsonb_array_elements(new.items) with ordinality e(x, o)), '')
      || nl || nl || '<b>المجموع: ' || trim_scale(coalesce(new.sum,0) + coalesce(new.ship,0) - coalesce(new.off,0)) || c || '</b>' || case when coalesce(new.ship,0) > 0 then nl || 'منها توصيل ' || trim_scale(new.ship) || c else '' end || case when coalesce(new.off,0) > 0 then nl || 'خصم ' || trim_scale(new.off) || c else '' end || case when new.zone is not null then nl || '📍 ' || private.h(new.zone) else '' end || case when new.note <> '' then nl || private.h(new.note) else '' end;
  elsif new.kind = 'call' then t := t || nl || 'بدها: ' || private.h(new.body); end if;
  perform private.tg_shop(new.site, t, case when new.kind = 'call' or new.phone = '' and new.tbl is not null then case when new.kind = 'order' and new.body <> '' then nl || private.h(left(new.body, 600)) else '' end else nl || nl || '👤 ' || private.h(new.name) || case when new.phone <> '' then nl || '📞 ' || case when new.phone like '0%' then '' else '+' end || private.h(new.phone) else '' end || case when new.body <> '' then nl || private.h(left(new.body, 900)) else '' end end, 'builder/#' || new.site || '/in' || case when new.kind in ('order','call') then '' else '/msg' end);
  return new;
exception when others then return new; end $$;
create trigger tg_order after insert on public.site_msgs for each row execute function private.on_order();
create function private.on_reply() returns trigger language plpgsql security definer set search_path = '' as $$
declare nl text := chr(10); begin
  if not exists (select 1 from private.tg_subs where site = new.site) then return new; end if;
  perform private.tg_shop(new.site, case new.come when 'yes' then '🎉 <b>ضيف أكّد حضوره</b>' || case when coalesce(new.n,1) > 1 then ' (' || new.n || ' أشخاص)' else '' end when 'maybe' then '🤔 <b>ضيف ممكن يجي</b>' when 'no' then '💌 <b>ضيف اعتذر</b>' else '💐 <b>تهنئة جديدة</b>' end, nl || private.h(new.name) || case when coalesce(new.wish,'') <> '' then nl || nl || private.h(left(new.wish, 600)) else '' end, 'events/edit/#' || new.site);
  return new;
exception when others then return new; end $$;
create trigger tg_reply after insert on public.inv_replies for each row execute function private.on_reply();
-- لصاحب الموقع
create function public.site_tg(p_id uuid) returns json language plpgsql stable security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id); begin return json_build_object('subs', (select coalesce(json_agg(json_build_object('c', chat::text, 't', title, 'g', chat < 0, 'f', "full") order by at), '[]') from private.tg_subs where site = s.id)); end $$;
create function public.site_tg_link(p_id uuid) returns json language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id); b text := (select v from private.conf where k = 'tg_bot'); c text; begin
  if coalesce(b,'') = '' then perform private.x('tg_off'); end if;
  if (select count(*) from private.tg_subs where site = s.id) >= 5 then perform private.x('tg_full'); end if;
  delete from private.tg_codes where till < now() or site = s.id and (select count(*) from private.tg_codes z where z.site = s.id) >= 8;
  c := encode(extensions.gen_random_bytes(12), 'hex'); insert into private.tg_codes values (c, s.id, now() + interval '20 minutes'); return json_build_object('bot', b, 'code', 's' || c); end $$;
create function public.site_tg_set(p_id uuid, p_chat text, p_do text) returns void language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id); begin
  if p_do = 'drop' then delete from private.tg_subs where site = s.id and chat::text = p_chat; elsif p_do in ('full','brief') then update private.tg_subs set "full" = (p_do = 'full') where site = s.id and chat::text = p_chat; else perform private.x('forbidden'); end if; end $$;
-- لخدمة تيليجرام فقط
create function public.svc_tg_live() returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from private.tg_codes where till > now()) or exists (select 1 from private.tg_subs) $$;
create function public.svc_tg_sub(p_code text, p_chat bigint, p_title text) returns json language plpgsql security definer set search_path = '' as $$
declare c private.tg_codes; n text; begin
  select * into c from private.tg_codes where code = p_code and till > now(); if not found then return null; end if;
  if (select count(*) from private.tg_subs where site = c.site and chat <> p_chat) >= 5 then return json_build_object('full', true); end if;
  insert into private.tg_subs(site, chat, title) values (c.site, p_chat, left(coalesce(p_title,''), 80)) on conflict (site, chat) do update set title = excluded.title; delete from private.tg_codes where code = p_code;
  select name into n from public.sites where id = c.site; return json_build_object('name', n); end $$;
create function public.svc_tg_unsub(p_chat bigint, p_new bigint default null) returns int language plpgsql security definer set search_path = '' as $$
declare n int; begin if p_new is not null then insert into private.tg_subs(site, chat, title, "full") select site, p_new, title, "full" from private.tg_subs where chat = p_chat on conflict do nothing; end if;
  delete from private.tg_subs where chat = p_chat; get diagnostics n = row_count; delete from private.tg_out where chat = p_chat and wipe and not sent; return n; end $$;
revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.site_tg(uuid), public.site_tg_link(uuid), public.site_tg_set(uuid,text,text), public.svc_tg_live(), public.svc_tg_sub(text,bigint,text), public.svc_tg_unsub(bigint,bigint) from public, anon, authenticated;
grant execute on function public.site_tg(uuid), public.site_tg_link(uuid), public.site_tg_set(uuid,text,text) to authenticated;
grant execute on function public.svc_tg_live(), public.svc_tg_sub(text,bigint,text), public.svc_tg_unsub(bigint,bigint) to service_role;
