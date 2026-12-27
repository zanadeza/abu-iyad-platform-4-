-- المرحلة الثانية: حالات الطلب، الكوبونات، المخزون، العملاء، النسخ السابقة، الجدولة
alter table public.site_msgs drop constraint site_msgs_status_check;
alter table public.site_msgs add constraint site_msgs_status_check check (status in ('new','work','ship','done','cancel'));
alter table public.site_msgs drop constraint site_msgs_kind_check;
alter table public.site_msgs add constraint site_msgs_kind_check check (kind in ('order','msg','form'));
alter table public.site_msgs add column paid boolean not null default false, add column note text not null default '' check (char_length(note) <= 500),
  add column sum numeric, add column ship numeric, add column off numeric, add column cp text, add column zone text, add column taken boolean not null default false;
create table public.site_versions(id bigint generated always as identity primary key, site uuid not null references public.sites(id) on delete cascade, name text not null, data jsonb not null, at timestamptz not null default now());
create index on public.site_versions(site, id desc);
create table public.site_blocks(site uuid not null references public.sites(id) on delete cascade, phone text not null check (phone ~ '^[0-9]{7,15}$'), at timestamptz not null default now(), primary key(site, phone));
alter table public.site_versions enable row level security; alter table public.site_blocks enable row level security;
revoke all on public.site_versions, public.site_blocks from public, anon, authenticated;

create function private.num(t text) returns numeric language sql immutable set search_path = '' as $$
  select case when v ~ '^[0-9]{1,9}(\.[0-9]{1,3})?$' then v::numeric end from (select replace(btrim(translate(coalesce(t,''), '٠١٢٣٤٥٦٧٨٩٫', '0123456789.')), ',', '') v) x $$;
create function private.arr(j jsonb) returns jsonb language sql immutable set search_path = '' as $$ select case when jsonb_typeof(j) = 'array' then j else '[]'::jsonb end $$;
create function private.site_ts(t text) returns timestamptz language plpgsql stable set search_path = '' as $$
begin if coalesce(t,'') = '' then return null; end if; return t::timestamp at time zone 'Asia/Gaza'; exception when others then return null; end $$;
-- نسخة الزوار: بدون الكوبونات والمخفي والمجدول
create function private.site_pub(d jsonb) returns jsonb language sql stable set search_path = '' as $$
  select (d - 'cp') || jsonb_build_object('hascp', jsonb_array_length(private.arr(d->'cp')) > 0,
    'prod', (select coalesce(jsonb_agg(x order by o), '[]') from jsonb_array_elements(private.arr(d->'prod')) with ordinality e(x, o) where coalesce(x->>'hide','') <> '1'),
    'post', (select coalesce(jsonb_agg(x order by o), '[]') from jsonb_array_elements(private.arr(d->'post')) with ordinality e(x, o) where coalesce(x->>'off','') <> '1' and coalesce(private.site_ts(x->>'at') <= now(), true)),
    'pages', (select coalesce(jsonb_agg(x order by o), '[]') from jsonb_array_elements(private.arr(d->'pages')) with ordinality e(x, o) where coalesce(x->>'off','') <> '1')) $$;
create or replace function public.site_get(p_slug text) returns json language plpgsql stable security definer set search_path = '' as $$
declare s public.sites := private.site_live(p_slug); begin if s.id is null then return null; end if; return json_build_object('slug', s.slug, 'name', s.name, 'kind', s.kind, 'data', private.site_pub(s.pub)); end $$;
create or replace function private.site_size(d jsonb) returns void language plpgsql immutable set search_path = '' as $$
begin
  if d is null or jsonb_typeof(d) <> 'object' or jsonb_typeof(d->'sec') is distinct from 'array' then perform private.x('site_data'); end if;
  if octet_length(d::text) > 400000 or jsonb_array_length(d->'sec') > 30 or jsonb_array_length(private.arr(d->'prod')) > 200 or jsonb_array_length(private.arr(d->'post')) > 100
    or jsonb_array_length(private.arr(d->'pages')) > 20 or jsonb_array_length(private.arr(d->'cp')) > 30 then perform private.x('site_big'); end if;
end $$;
-- الكوبون: بيرجع الخصم بدون ما يكشف باقي الأكواد
create function private.site_cp(d jsonb, p_code text, p_sum numeric) returns numeric language plpgsql stable set search_path = '' as $$
declare c jsonb; v numeric;
begin
  if coalesce(btrim(p_code),'') = '' then return null; end if;
  select x into c from jsonb_array_elements(private.arr(d->'cp')) x where upper(btrim(x->>'c')) = upper(btrim(p_code)) and coalesce(x->>'off','') <> '1' and coalesce(private.site_ts((x->>'till') || ' 23:59') >= now(), true) limit 1;
  v := private.num(c->>'v'); if c is null or v is null or p_sum < coalesce(private.num(c->>'min'), 0) then return null; end if;
  return round(least(case when c->>'k' = 'n' then v else p_sum * least(v, 100) / 100 end, p_sum), 2);
end $$;
create function public.site_coupon(p_slug text, p_code text, p_sum numeric) returns numeric language plpgsql stable security definer set search_path = '' as $$
declare s public.sites := private.site_live(p_slug); r numeric; begin if s.id is null then perform private.x('site_missing'); end if; r := private.site_cp(s.pub, left(p_code, 30), p_sum); if r is null then perform private.x('bad_coupon'); end if; return r; end $$;
drop function public.site_send(text,text,text,text,text,jsonb);
-- الأسعار والتوصيل والخصم بينحسبوا هون، مش من جهاز الزبون
create function public.site_send(p_slug text, p_kind text, p_name text, p_phone text, p_body text, p_items jsonb default '[]', p_code text default '', p_zone text default '') returns json language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_live(p_slug); r bigint; i jsonb := '[]'; x jsonb; p jsonb; q int; pr numeric; st numeric; t numeric := 0; sh numeric := 0; o numeric; z jsonb; ph text := regexp_replace(coalesce(p_phone,''), '[^0-9]', '', 'g');
begin
  if s.id is null then perform private.x('site_missing'); end if;
  perform pg_advisory_xact_lock(hashtext('msg' || s.id::text));
  if exists (select 1 from public.site_blocks where site = s.id and phone = ph) then perform private.x('slow_down'); end if;
  if (select count(*) from public.site_msgs where site = s.id and at > now() - interval '1 hour') >= 40 or (select count(*) from public.site_msgs where site = s.id and phone = ph and at > now() - interval '10 minutes') >= 3
    or (select count(*) from public.site_msgs where site = s.id) >= 5000 then perform private.x('slow_down'); end if;
  if p_kind = 'order' then
    if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 40 then perform private.x('bad_text'); end if;
    for x in select * from jsonb_array_elements(p_items) loop
      p := (select e from jsonb_array_elements(private.arr(s.pub->'prod')) e where e->>'id' = x->>'i' and coalesce(e->>'hide','') <> '1' limit 1);
      pr := private.num(p->>'pr'); if p is null or pr is null or coalesce(p->>'out','') = '1' then perform private.x('gone'); end if;
      q := least(greatest(coalesce((x->>'q')::int, 1), 1), 99); st := private.num(p->>'qty'); if st is not null and q > st then perform private.x('stock'); end if;
      t := t + pr * q; i := i || jsonb_build_object('i', left(p->>'id', 20), 'h', left(coalesce(p->>'h',''), 120), 'o', left(coalesce(x->>'o',''), 60), 'q', q, 'p', pr::text);
    end loop;
    if jsonb_array_length(private.arr(s.pub#>'{ship,z}')) > 0 then
      z := (select e from jsonb_array_elements(s.pub#>'{ship,z}') e where e->>'h' = p_zone limit 1); if z is null then perform private.x('zone'); end if; sh := coalesce(private.num(z->>'fee'), 0);
    else sh := coalesce(private.num(s.pub#>>'{ship,fee}'), 0); end if;
    if t >= coalesce(nullif(private.num(s.pub#>>'{ship,free}'), 0), 1e12) then sh := 0; end if;
    if coalesce(p_code,'') <> '' then o := private.site_cp(s.pub, left(p_code, 30), t); if o is null then perform private.x('bad_coupon'); end if; end if;
  end if;
  insert into public.site_msgs(site, kind, name, phone, body, items, sum, ship, off, cp, zone)
    values (s.id, p_kind, btrim(regexp_replace(coalesce(p_name,''), '[[:cntrl:]<>]', '', 'g')), ph, btrim(coalesce(p_body,'')), i, case when p_kind = 'order' then t end, case when p_kind = 'order' then sh end, o, case when o is not null then upper(btrim(p_code)) end, nullif(z->>'h','')) returning id into r;
  return json_build_object('id', r, 'total', case when p_kind = 'order' then t + sh - coalesce(o, 0) end);
exception when check_violation or invalid_text_representation or numeric_value_out_of_range then raise exception 'bad_text' using errcode='P0001';
end $$;
create function public.site_track(p_slug text, p_id bigint, p_phone text) returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('st', m.status, 'paid', m.paid, 'at', m.at, 'items', m.items, 'total', m.sum + m.ship - coalesce(m.off, 0)) from public.site_msgs m
  where m.site = (private.site_live(p_slug)).id and m.id = p_id and m.kind = 'order' and right(m.phone, 9) = right(regexp_replace(coalesce(p_phone,''), '[^0-9]', '', 'g'), 9) and length(regexp_replace(coalesce(p_phone,''), '[^0-9]', '', 'g')) >= 9 $$;

create or replace function public.site_inbox(p_id uuid) returns json language plpgsql stable security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id); t date := private.today();
begin return json_build_object('msgs', (select coalesce(json_agg(x), '[]') from (select id, kind, name, phone, body, items, status, at, paid, note, sum, ship, off, cp, zone from public.site_msgs where site = s.id order by status in ('done','cancel'), at desc limit 300) x),
  'days', (select json_agg(json_build_object('d', d::date, 'n', coalesce((select n from private.site_hits where site = s.id and day = d::date), 0)) order by d) from generate_series(t - 13, t, interval '1 day') d),
  'all', (select coalesce(sum(n),0) from private.site_hits where site = s.id),
  'sales', (select json_build_object('n', count(*), 'sum', coalesce(sum(m.sum + m.ship - coalesce(m.off,0)),0), 'month', coalesce(sum(m.sum + m.ship - coalesce(m.off,0)) filter (where m.at >= date_trunc('month', now())),0)) from public.site_msgs m where m.site = s.id and m.kind = 'order' and m.status = 'done'),
  'top', (select coalesce(json_agg(y), '[]') from (select e->>'h' h, sum((e->>'q')::int) q from public.site_msgs m, jsonb_array_elements(m.items) e where m.site = s.id and m.kind = 'order' and m.status <> 'cancel' group by 1 order by 2 desc limit 5) y)); end $$;
-- نقص المخزون أو رجوعه مرة وحدة لكل طلب، بالمسودة والمنشور
create function private.site_stock(p_site uuid, d jsonb, it jsonb, sg int) returns jsonb language sql stable set search_path = '' as $$
  select case when jsonb_typeof(d->'prod') = 'array' then jsonb_set(d, '{prod}', (select coalesce(jsonb_agg(case when private.num(p->>'qty') is not null and exists (select 1 from jsonb_array_elements(it) e where e->>'i' = p->>'id')
    then p || jsonb_build_object('qty', greatest(private.num(p->>'qty') + sg * (select sum((e->>'q')::int) from jsonb_array_elements(it) e where e->>'i' = p->>'id'), 0)::int::text) else p end order by o), '[]') from jsonb_array_elements(d->'prod') with ordinality z(p, o))) else d end $$;
drop function public.site_msg(uuid,bigint,text);
create function public.site_msg(p_id uuid, p_msg bigint, p_do text, p_note text default null) returns json language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id); m public.site_msgs; k int := 0;
begin
  select * into m from public.site_msgs where id = p_msg and site = s.id for update; if m.id is null then return json_build_object('rev', s.rev); end if;
  if p_do in ('work','ship','done') and m.kind = 'order' and not m.taken then k := -1; elsif p_do in ('cancel','new','delete') and m.taken then k := case when p_do = 'delete' and m.status in ('done','ship') then 0 else 1 end; end if;
  if p_do = 'delete' then delete from public.site_msgs where id = m.id;
  elsif p_do in ('new','work','ship','done','cancel') then update public.site_msgs set status = p_do, taken = case when k <> 0 then k < 0 else taken end where id = m.id;
  elsif p_do in ('paid','unpaid') then update public.site_msgs set paid = p_do = 'paid' where id = m.id;
  elsif p_do = 'note' then update public.site_msgs set note = left(coalesce(p_note,''), 500) where id = m.id;
  else perform private.x('forbidden'); end if;
  if k <> 0 and (s.draft @? '$.prod[*].qty' or s.pub @? '$.prod[*].qty') then
    update public.sites set draft = private.site_stock(id, draft, m.items, k), pub = private.site_stock(id, pub, m.items, k), rev = rev + 1 where id = s.id returning rev into s.rev; end if;
  return json_build_object('rev', s.rev);
end $$;
create function public.site_customers(p_id uuid) returns json language plpgsql stable security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id);
begin return (select coalesce(json_agg(x), '[]') from (select m.phone, (array_agg(m.name order by m.at desc))[1] name, (array_agg(m.body order by m.at desc))[1] addr, count(*) filter (where m.kind = 'order') n,
  coalesce(sum(m.sum + m.ship - coalesce(m.off,0)) filter (where m.status = 'done'), 0) sum, max(m.at) at, exists(select 1 from public.site_blocks b where b.site = s.id and b.phone = m.phone) blocked
  from public.site_msgs m where m.site = s.id group by m.phone order by max(m.at) desc limit 500) x); end $$;
create function public.site_block(p_id uuid, p_phone text, p_on boolean) returns void language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id);
begin if p_on then insert into public.site_blocks(site, phone) values (s.id, regexp_replace(p_phone, '[^0-9]', '', 'g')) on conflict do nothing; else delete from public.site_blocks where site = s.id and phone = regexp_replace(p_phone, '[^0-9]', '', 'g'); end if;
exception when check_violation then raise exception 'bad_phone' using errcode='P0001'; end $$;

create or replace function public.site_publish(p_id uuid) returns text language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id);
begin
  if s.status = 'stopped' then perform private.x('site_stopped'); end if;
  if coalesce(s.draft#>>'{ct,wa}','') = '' and coalesce(s.draft#>>'{ct,ph}','') = '' and coalesce(s.draft#>>'{ct,em}','') = '' then perform private.x('site_contact'); end if;
  perform private.site_check(s.draft, s.name);
  if s.pub is not null and s.pub is distinct from s.draft then
    insert into public.site_versions(site, name, data, at) values (s.id, s.name, s.pub, coalesce(s.published_at, now()));
    delete from public.site_versions where site = s.id and id not in (select id from public.site_versions where site = s.id order by id desc limit 10);
  end if;
  update public.sites set pub = draft, status = 'live', published_at = now() where id = s.id;
  if s.published_at is null then perform private.tg_me('🌐 <b>موقع جديد انتشر</b>' || chr(10) || private.h(s.name) || chr(10) || 'https://abuiyad1.com/s/' || s.slug || '/', 'sites'); end if;
  return s.slug;
end $$;
create function public.site_versions(p_id uuid) returns json language plpgsql stable security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id); begin return (select coalesce(json_agg(json_build_object('id', v.id, 'at', v.at, 'name', v.name, 'sec', jsonb_array_length(private.arr(v.data->'sec')), 'prod', jsonb_array_length(private.arr(v.data->'prod'))) order by v.id desc), '[]') from public.site_versions v where v.site = s.id); end $$;
create function public.site_restore(p_id uuid, p_ver bigint) returns int language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id); r int;
begin update public.sites t set draft = v.data, rev = t.rev + 1, updated_at = now() from public.site_versions v where v.id = p_ver and v.site = s.id and t.id = s.id returning t.rev into r; if r is null then perform private.x('site_missing'); end if; return r; end $$;

revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.site_coupon(text,text,numeric), public.site_send(text,text,text,text,text,jsonb,text,text), public.site_track(text,bigint,text), public.site_msg(uuid,bigint,text,text), public.site_customers(uuid), public.site_block(uuid,text,boolean), public.site_versions(uuid), public.site_restore(uuid,bigint) from public, anon, authenticated;
grant execute on function public.site_coupon(text,text,numeric), public.site_send(text,text,text,text,text,jsonb,text,text), public.site_track(text,bigint,text) to anon, authenticated;
grant execute on function public.site_msg(uuid,bigint,text,text), public.site_customers(uuid), public.site_block(uuid,text,boolean), public.site_versions(uuid), public.site_restore(uuid,bigint) to authenticated;
