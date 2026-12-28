-- المنيو: أحجام وإضافات بأسعارها، طلب من الطاولة برمز بالباركود، ونداء النادل
alter table public.sites add column tkey text not null default encode(extensions.gen_random_bytes(9), 'hex');
alter table public.site_msgs add column tbl text check (tbl ~ '^[0-9]{1,3}$');
alter table public.site_msgs drop constraint site_msgs_phone_check;
alter table public.site_msgs add constraint site_msgs_phone_check check (phone ~ '^\+?[0-9]{7,15}$' or (phone = '' and tbl is not null));
alter table public.site_msgs drop constraint site_msgs_kind_check;
alter table public.site_msgs add constraint site_msgs_kind_check check (kind in ('order','msg','form','call'));
-- رمز كل طاولة بينحسب من مفتاح سري للموقع، فما حدا بيقدر يطلب باسم طاولة بدون ما يمسح باركودها
create function private.tbl_code(k text, n text) returns text language sql immutable set search_path = '' as $$ select left(encode(sha256(convert_to(k || ':' || n, 'utf8')), 'hex'), 6) $$;
create function private.tbl_ok(s public.sites, t text) returns text language plpgsql immutable set search_path = '' as $$
declare a text[] := regexp_match(coalesce(t,''), '^([0-9]{1,3})-([0-9a-f]{6})$'); begin
  if a is null or private.tbl_code(s.tkey, a[1]) <> a[2] then perform private.x('bad_table'); end if; return a[1]; end $$;
create function public.site_tables(p_id uuid, p_n int, p_new boolean default false) returns json language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id); begin
  if p_new then update public.sites set tkey = encode(extensions.gen_random_bytes(9), 'hex') where id = s.id returning tkey into s.tkey; end if;
  return (select json_agg(i || '-' || private.tbl_code(s.tkey, i::text) order by i) from generate_series(1, least(greatest(coalesce(p_n,1),1),150)) i); end $$;
-- سعر سطر من نص "كبير | 12"
create function private.opt_price(j jsonb, k text) returns numeric language sql immutable set search_path = '' as $$
  select private.num(e->>'p') from jsonb_array_elements(private.arr(j)) e where e->>'h' = k and coalesce(e->>'h','') <> '' limit 1 $$;
drop function public.site_send(text,text,text,text,text,jsonb,text,text);
create function public.site_send(p_slug text, p_kind text, p_name text, p_phone text, p_body text, p_items jsonb default '[]', p_code text default '', p_zone text default '', p_table text default '') returns json language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_live(p_slug); r bigint; i jsonb := '[]'; x jsonb; p jsonb; q int; pr numeric; ap numeric; st numeric; t numeric := 0; sh numeric := 0; o numeric; z jsonb; a text; ad jsonb; tb text; ph text := regexp_replace(coalesce(p_phone,''), '[^0-9]', '', 'g');
begin
  if s.id is null then perform private.x('site_missing'); end if;
  if coalesce(p_table,'') <> '' then tb := private.tbl_ok(s, p_table); if length(ph) < 7 then ph := ''; end if; end if;
  if p_kind = 'call' and tb is null then perform private.x('bad_table'); end if;
  perform pg_advisory_xact_lock(hashtext('msg' || s.id::text));
  if ph <> '' and exists (select 1 from public.site_blocks where site = s.id and phone = ph) then perform private.x('slow_down'); end if;
  if tb is not null then
    if (select count(*) from public.site_msgs where site = s.id and tbl = tb and at > now() - interval '10 minutes') >= 8 or (select count(*) from public.site_msgs where site = s.id and at > now() - interval '1 hour') >= 300 then perform private.x('slow_down'); end if;
  elsif (select count(*) from public.site_msgs where site = s.id and tbl is null and at > now() - interval '1 hour') >= 40 or (select count(*) from public.site_msgs where site = s.id and phone = ph and at > now() - interval '10 minutes') >= 3 then perform private.x('slow_down'); end if;
  if (select count(*) from public.site_msgs where site = s.id) >= 20000 then perform private.x('slow_down'); end if;
  if p_kind = 'order' then
    if coalesce(s.pub#>>'{ship,view}','') = '1' then perform private.x('gone'); end if;
    if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 40 then perform private.x('bad_text'); end if;
    for x in select * from jsonb_array_elements(p_items) loop
      p := (select e from jsonb_array_elements(private.arr(s.pub->'prod')) e where e->>'id' = x->>'i' and coalesce(e->>'hide','') <> '1' limit 1);
      if p is null or coalesce(p->>'out','') = '1' then perform private.x('gone'); end if;
      if jsonb_array_length(private.arr(p->'sz')) > 0 then pr := private.opt_price(p->'sz', x->>'o'); else pr := private.num(p->>'pr'); end if;
      if pr is null then perform private.x('gone'); end if;
      ad := '[]';
      for a in select distinct jsonb_array_elements_text(private.arr(x->'a')) loop
        ap := private.opt_price(p->'ad', a); if ap is null then perform private.x('gone'); end if; pr := pr + ap; ad := ad || to_jsonb(left(a, 60)); end loop;
      q := least(greatest(coalesce((x->>'q')::int, 1), 1), 99); st := private.num(p->>'qty'); if st is not null and q > st then perform private.x('stock'); end if;
      t := t + pr * q; i := i || (jsonb_build_object('i', left(p->>'id', 20), 'h', left(coalesce(p->>'h',''), 120), 'o', left(coalesce(x->>'o',''), 60), 'q', q, 'p', pr::text) || case when jsonb_array_length(ad) > 0 then jsonb_build_object('a', ad) else '{}'::jsonb end
        || case when coalesce(btrim(x->>'m'),'') <> '' then jsonb_build_object('m', left(regexp_replace(x->>'m', '[<>]', '', 'g'), 120)) else '{}'::jsonb end);
    end loop;
    if tb is null and coalesce(p_zone,'') <> '@' then
      if jsonb_array_length(private.arr(s.pub#>'{ship,z}')) > 0 then
        z := (select e from jsonb_array_elements(s.pub#>'{ship,z}') e where e->>'h' = p_zone limit 1); if z is null then perform private.x('zone'); end if; sh := coalesce(private.num(z->>'fee'), 0);
      else sh := coalesce(private.num(s.pub#>>'{ship,fee}'), 0); end if;
      if t >= coalesce(nullif(private.num(s.pub#>>'{ship,free}'), 0), 1e12) then sh := 0; end if;
    elsif tb is null and coalesce(s.pub#>>'{ship,pick}','') <> '1' then perform private.x('zone'); end if;
    if coalesce(p_code,'') <> '' then o := private.site_cp(s.pub, left(p_code, 30), t); if o is null then perform private.x('bad_coupon'); end if; end if;
  end if;
  insert into public.site_msgs(site, kind, name, phone, body, items, sum, ship, off, cp, zone, tbl)
    values (s.id, p_kind, case when tb is not null and char_length(btrim(coalesce(p_name,''))) < 2 then 'طاولة ' || tb else btrim(regexp_replace(coalesce(p_name,''), '[[:cntrl:]<>]', '', 'g')) end, ph, btrim(coalesce(p_body,'')), i, case when p_kind = 'order' then t end, case when p_kind = 'order' then sh end, o,
      case when o is not null then upper(btrim(p_code)) end, case when tb is null and p_zone = '@' then 'استلام من المحل' else nullif(z->>'h','') end, tb) returning id into r;
  return json_build_object('id', r, 'total', case when p_kind = 'order' then t + sh - coalesce(o, 0) end);
exception when check_violation or invalid_text_representation or numeric_value_out_of_range then raise exception 'bad_text' using errcode='P0001';
end $$;
-- الزبون على الطاولة بيشوف وين وصل طلبه
create function public.site_tstate(p_slug text, p_table text, p_ids bigint[]) returns json language plpgsql stable security definer set search_path = '' as $$
declare s public.sites := private.site_live(p_slug); tb text; begin if s.id is null then return '[]'; end if; tb := private.tbl_ok(s, p_table);
  return (select coalesce(json_agg(json_build_object('id', m.id, 'st', m.status, 'total', m.sum + m.ship - coalesce(m.off,0)) order by m.id), '[]') from public.site_msgs m where m.site = s.id and m.tbl = tb and m.kind = 'order' and m.id = any(p_ids[1:20]) and m.at > now() - interval '12 hours'); end $$;
create or replace function public.site_inbox(p_id uuid) returns json language plpgsql stable security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id); t date := private.today();
begin return json_build_object('msgs', (select coalesce(json_agg(x), '[]') from (select id, kind, name, phone, body, items, status, at, paid, note, sum, ship, off, cp, zone, tbl from public.site_msgs where site = s.id order by status in ('done','cancel'), at desc limit 300) x),
  'days', (select json_agg(json_build_object('d', d::date, 'n', coalesce((select n from private.site_hits where site = s.id and day = d::date), 0)) order by d) from generate_series(t - 13, t, interval '1 day') d),
  'all', (select coalesce(sum(n),0) from private.site_hits where site = s.id),
  'sales', (select json_build_object('n', count(*), 'sum', coalesce(sum(m.sum + m.ship - coalesce(m.off,0)),0), 'month', coalesce(sum(m.sum + m.ship - coalesce(m.off,0)) filter (where m.at >= date_trunc('month', now())),0)) from public.site_msgs m where m.site = s.id and m.kind = 'order' and m.status = 'done'),
  'top', (select coalesce(json_agg(y), '[]') from (select e->>'h' h, sum((e->>'q')::int) q from public.site_msgs m, jsonb_array_elements(m.items) e where m.site = s.id and m.kind = 'order' and m.status <> 'cancel' group by 1 order by 2 desc limit 5) y)); end $$;
create or replace function public.site_customers(p_id uuid) returns json language plpgsql stable security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id);
begin return (select coalesce(json_agg(x), '[]') from (select m.phone, (array_agg(m.name order by m.at desc))[1] name, (array_agg(m.body order by m.at desc))[1] addr, count(*) filter (where m.kind = 'order') n,
  coalesce(sum(m.sum + m.ship - coalesce(m.off,0)) filter (where m.status = 'done'), 0) sum, max(m.at) at, exists(select 1 from public.site_blocks b where b.site = s.id and b.phone = m.phone) blocked
  from public.site_msgs m where m.site = s.id and m.phone <> '' group by m.phone order by max(m.at) desc limit 500) x); end $$;

revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.site_send(text,text,text,text,text,jsonb,text,text,text), public.site_tables(uuid,int,boolean), public.site_tstate(text,text,bigint[]) from public, anon, authenticated;
grant execute on function public.site_send(text,text,text,text,text,jsonb,text,text,text), public.site_tstate(text,text,bigint[]) to anon, authenticated;
grant execute on function public.site_tables(uuid,int,boolean) to authenticated;
