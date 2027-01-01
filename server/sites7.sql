-- منع تكرار الطلب: نفس المفتاح لنفس الموقع بيرجّع الطلب الأول بدل ما يسجّل طلب ثاني
alter table public.site_msgs add column key uuid;
create unique index site_msgs_key on public.site_msgs(site, key) where key is not null;
create function public.site_send(p_slug text, p_kind text, p_name text, p_phone text, p_body text, p_items jsonb, p_code text, p_zone text, p_table text, p_whole text, p_key uuid) returns json language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_live(p_slug); m public.site_msgs; j json;
begin
  if s.id is null then perform private.x('site_missing'); end if;
  if p_key is not null then
    perform pg_advisory_xact_lock(hashtext('msg' || s.id::text));
    select * into m from public.site_msgs where site = s.id and key = p_key;
    if found then return json_build_object('id', m.id, 'total', case when m.kind = 'order' then m.sum + coalesce(m.ship, 0) - coalesce(m.off, 0) end); end if;
  end if;
  j := public.site_send(p_slug, p_kind, p_name, p_phone, p_body, p_items, p_code, p_zone, p_table, p_whole);
  if p_key is not null then update public.site_msgs set key = p_key where id = (j->>'id')::bigint; end if;
  return j;
end $$;
revoke execute on function public.site_send(text,text,text,text,text,jsonb,text,text,text,text,uuid) from public;
grant execute on function public.site_send(text,text,text,text,text,jsonb,text,text,text,text,uuid) to anon, authenticated, service_role;

-- مراقبة الموقع: كل 10 دقايق بنفتح ملف تاريخ البناء. فشلين ورا بعض = تنبيه على تيليجرام المسؤول
create function private.watch() returns void language plpgsql security definer set search_path = '' as $$
declare i bigint := (select nullif(v,'')::bigint from private.conf where k = 'watch_id'); b int := coalesce((select v::int from private.conf where k = 'watch_bad'), 0); c int; t text; ok boolean; old boolean;
begin
  if i is not null then
    select status_code, btrim(content, E' \n\r\t') into c, t from net._http_response where id = i;
    ok := coalesce(c, 0) = 200 and coalesce(t, '') ~ '^\d{4}-\d\d-\d\d$';
    old := ok and t::date < current_date - 2;
    if ok and not old then
      if b >= 2 then perform private.tg_me('✅ الموقع رجع يشتغل طبيعي.', 'home'); end if; b := 0;
    else
      b := b + 1;
      if b = 2 then perform private.tg_me(case when old then '⚠️ الموقع شغال، بس آخر تحديث تلقائي له كان ' || t || '. في مشكلة بالنشر.' else '⚠️ الموقع abuiyad1.com ما عم يفتح من 20 دقيقة تقريباً.' end, 'home'); end if;
    end if;
  end if;
  i := net.http_get(url := 'https://abuiyad1.com/assets/built.txt?t=' || floor(extract(epoch from now()))::text, timeout_milliseconds := 20000);
  insert into private.conf values ('watch_id', i::text), ('watch_bad', b::text) on conflict (k) do update set v = excluded.v;
end $$;
revoke execute on function private.watch() from public, anon, authenticated;
