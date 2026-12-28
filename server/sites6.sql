-- المتجر الكامل: ألوان، جملة، دولاب الحظ، عروض بموعد، توصيل مجاني لكل منطقة
create table public.site_spins(id bigint generated always as identity primary key, site uuid not null references public.sites(id) on delete cascade, phone text not null check (phone ~ '^[0-9]{7,15}$'), at timestamptz not null default now(), h text not null, code text, k text, v numeric, min numeric, till timestamptz, used boolean not null default false);
create index on public.site_spins(site, phone, at desc); create unique index on public.site_spins(site, code);
create table private.site_tries(site uuid not null references public.sites(id) on delete cascade, at timestamptz not null default now());
create index on private.site_tries(site, at);
alter table public.site_spins enable row level security; alter table private.site_tries enable row level security;
revoke all on public.site_spins from public, anon, authenticated; revoke all on private.site_tries from public, anon, authenticated;
-- نسخة الزوار: بدون أسعار الجملة ولا رموز التجار ولا أوزان الدولاب
create function private.prod_pub(x jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select (x - 'w') || case when jsonb_typeof(x->'sz') = 'array' then jsonb_build_object('sz', (select coalesce(jsonb_agg(e - 'w' order by o), '[]') from jsonb_array_elements(x->'sz') with ordinality q(e, o) where jsonb_typeof(e) = 'object')) else '{}'::jsonb end $$;
create or replace function private.site_pub(d jsonb) returns jsonb language sql stable set search_path = '' as $$
  select (d - 'cp' - 'wk' - 'wmin') || jsonb_build_object('hascp', jsonb_array_length(private.arr(d->'cp')) > 0 or coalesce(d#>>'{wheel,on}','') = '1', 'haswk', jsonb_array_length(private.arr(d->'wk')) > 0,
    'prod', (select coalesce(jsonb_agg(private.prod_pub(x) order by o), '[]') from jsonb_array_elements(private.arr(d->'prod')) with ordinality e(x, o) where jsonb_typeof(x) = 'object' and coalesce(x->>'hide','') <> '1'),
    'post', (select coalesce(jsonb_agg(x order by o), '[]') from jsonb_array_elements(private.arr(d->'post')) with ordinality e(x, o) where coalesce(x->>'off','') <> '1' and coalesce(private.site_ts(x->>'at') <= now(), true)),
    'pages', (select coalesce(jsonb_agg(x order by o), '[]') from jsonb_array_elements(private.arr(d->'pages')) with ordinality e(x, o) where coalesce(x->>'off','') <> '1'))
    || case when jsonb_typeof(d->'wheel') = 'object' then jsonb_build_object('wheel', (d->'wheel') || jsonb_build_object('items', (select coalesce(jsonb_agg(jsonb_build_object('h', x->>'h') order by o), '[]') from jsonb_array_elements(private.arr(d#>'{wheel,items}')) with ordinality e(x, o)))) else '{}'::jsonb end $$;
create or replace function private.site_size(d jsonb) returns void language plpgsql immutable set search_path = '' as $$
begin
  if d is null or jsonb_typeof(d) <> 'object' or jsonb_typeof(d->'sec') is distinct from 'array' then perform private.x('site_data'); end if;
  if octet_length(d::text) > 700000 or jsonb_array_length(d->'sec') > 30 or jsonb_array_length(private.arr(d->'prod')) > 400 or jsonb_array_length(private.arr(d->'post')) > 100
    or jsonb_array_length(private.arr(d->'pages')) > 20 or jsonb_array_length(private.arr(d->'cp')) > 30 or jsonb_array_length(private.arr(d->'wk')) > 100 or jsonb_array_length(private.arr(d#>'{wheel,items}')) > 12 then perform private.x('site_big'); end if;
end $$;
create function private.trader(d jsonb, p_code text) returns jsonb language sql stable set search_path = '' as $$
  select x from jsonb_array_elements(private.arr(d->'wk')) x where char_length(btrim(x->>'c')) >= 6 and upper(btrim(x->>'c')) = upper(btrim(p_code)) and coalesce(x->>'off','') <> '1' limit 1 $$;
create function public.site_whole(p_slug text, p_code text) returns json language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_live(p_slug); w jsonb; begin if s.id is null then perform private.x('site_missing'); end if;
  if (select count(*) from private.site_tries where site = s.id and at > now() - interval '10 minutes') >= 20 then perform private.x('slow_down'); end if;
  w := private.trader(s.pub, left(p_code, 30));
  if w is null then delete from private.site_tries where site = s.id and at < now() - interval '1 day'; insert into private.site_tries(site) values (s.id); return null; end if;
  return json_build_object('h', w->>'h', 'min', private.num(s.pub->>'wmin'), 'p', (select coalesce(json_object_agg(e->>'id', json_build_object('w', private.num(e->>'w'), 'sz', (select json_object_agg(z->>'h', private.num(z->>'w')) from jsonb_array_elements(private.arr(e->'sz')) z where private.num(z->>'w') is not null and z->>'h' is not null))), '{}')
    from jsonb_array_elements(private.arr(s.pub->'prod')) e where coalesce(e->>'hide','') <> '1' and e->>'id' is not null)); end $$;
-- دولاب الحظ: السحب بالخادم، وكل رقم جوال إله لفة وحدة كل مدة، والكود بيمشي على نفس الرقم بس
create function public.site_spin(p_slug text, p_phone text) returns json language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_live(p_slug); ph text := regexp_replace(coalesce(p_phone,''), '[^0-9]', '', 'g'); g jsonb; it jsonb; n int; tot numeric; r numeric; a numeric := 0; k int := 0; x jsonb; c text; dd int; tl timestamptz; l public.site_spins;
begin
  if s.id is null then perform private.x('site_missing'); end if; g := s.pub->'wheel'; it := private.arr(g->'items'); n := jsonb_array_length(it);
  if coalesce(g->>'on','') <> '1' or n < 2 then perform private.x('gone'); end if;
  if ph !~ '^[0-9]{8,15}$' then perform private.x('bad_text'); end if;
  if exists (select 1 from public.site_blocks where site = s.id and phone = ph) then perform private.x('slow_down'); end if;
  perform pg_advisory_xact_lock(hashtext('spin' || s.id::text));
  if (select count(*) from public.site_spins where site = s.id and at > now() - interval '1 hour') >= 200 then perform private.x('slow_down'); end if;
  dd := least(greatest(coalesce(private.num(g->>'days'), 7), 1), 365)::int;
  select * into l from public.site_spins where site = s.id and phone = ph and at > now() - make_interval(days => dd) order by at desc limit 1;
  if found then return json_build_object('again', true, 'h', l.h, 'code', case when not l.used and l.till > now() then l.code end, 'till', l.till, 'next', l.at + make_interval(days => dd)); end if;
  select sum(greatest(coalesce(private.num(e->>'w'), 1), 0)) into tot from jsonb_array_elements(it) e; if coalesce(tot, 0) <= 0 then perform private.x('gone'); end if;
  r := (('x' || encode(extensions.gen_random_bytes(4), 'hex'))::bit(32)::bigint::numeric / 4294967296) * tot;
  for k in 0 .. n - 1 loop x := it->k; a := a + greatest(coalesce(private.num(x->>'w'), 1), 0); exit when r < a; end loop;
  k := (select min(o)::int - 1 from jsonb_array_elements(it) with ordinality e(y, o) where y = x);
  tl := now() + make_interval(days => least(greatest(coalesce(private.num(g->>'till'), 7), 1), 90)::int);
  if coalesce(x->>'k','') <> 'x' and private.num(x->>'v') > 0 then c := 'W' || upper(encode(extensions.gen_random_bytes(4), 'hex')); else c := null; end if;
  insert into public.site_spins(site, phone, h, code, k, v, min, till) values (s.id, ph, left(coalesce(x->>'h',''), 60), c, x->>'k', private.num(x->>'v'), private.num(g->>'min'), tl);
  return json_build_object('i', k, 'h', x->>'h', 'code', c, 'till', case when c is not null then tl end, 'min', private.num(g->>'min')); end $$;
create function private.spin_cp(s public.sites, p_code text, p_sum numeric, p_phone text, out v numeric, out id bigint) language plpgsql stable set search_path = '' as $$
declare l public.site_spins; begin select * into l from public.site_spins z where z.site = s.id and z.code = upper(btrim(p_code)) and not z.used and z.till > now();
  if not found or p_sum < coalesce(l.min, 0) then return; end if;
  if p_phone is not null and right(l.phone, 9) <> right(p_phone, 9) then perform private.x('spin_phone'); end if;
  v := round(least(case when l.k = 'n' then l.v else p_sum * least(l.v, 100) / 100 end, p_sum), 2); id := l.id; end $$;
create or replace function public.site_coupon(p_slug text, p_code text, p_sum numeric) returns numeric language plpgsql stable security definer set search_path = '' as $$
declare s public.sites := private.site_live(p_slug); r numeric; begin if s.id is null then perform private.x('site_missing'); end if; r := private.site_cp(s.pub, left(p_code, 30), p_sum); if r is null then select v into r from private.spin_cp(s, left(p_code, 30), p_sum, null); end if; if r is null then perform private.x('bad_coupon'); end if; return r; end $$;
create function public.site_spinlog(p_id uuid) returns json language plpgsql stable security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id); begin return (select coalesce(json_agg(x), '[]') from (select phone, h, code, used, at from public.site_spins where site = s.id order by at desc limit 200) x); end $$;
drop function public.site_send(text,text,text,text,text,jsonb,text,text,text);
create function public.site_send(p_slug text, p_kind text, p_name text, p_phone text, p_body text, p_items jsonb default '[]', p_code text default '', p_zone text default '', p_table text default '', p_whole text default '') returns json language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_live(p_slug); r bigint; i jsonb := '[]'; x jsonb; p jsonb; q int; pr numeric; ap numeric; st numeric; t numeric := 0; sh numeric := 0; o numeric; z jsonb; a text; ad jsonb; tb text; cl jsonb; w jsonb; ow numeric; sz0 text; sp bigint; ph text := regexp_replace(coalesce(p_phone,''), '[^0-9]', '', 'g');
begin
  if s.id is null then perform private.x('site_missing'); end if;
  if coalesce(p_table,'') <> '' then tb := private.tbl_ok(s, p_table); if length(ph) < 7 then ph := ''; end if; end if;
  if coalesce(btrim(p_whole),'') <> '' then w := private.trader(s.pub, p_whole); if w is null then perform private.x('bad_whole'); end if; end if;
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
      if p is null or coalesce(p->>'out','') = '1' or coalesce(p->>'sn','') = '1' then perform private.x('gone'); end if;
      if jsonb_array_length(private.arr(p->'sz')) > 0 then pr := private.opt_price(p->'sz', x->>'o'); else pr := private.num(p->>'pr'); if private.site_ts(p->>'til') < now() then pr := coalesce(private.num(p->>'old'), pr); end if; end if;
      if pr is null then perform private.x('gone'); end if;
      if w is not null then ow := case when jsonb_array_length(private.arr(p->'sz')) > 0 then (select private.num(e->>'w') from jsonb_array_elements(p->'sz') e where e->>'h' = x->>'o' limit 1) else private.num(p->>'w') end; pr := coalesce(ow, pr); end if;
      if jsonb_array_length(private.arr(p->'cl')) > 0 then
        cl := (select e from jsonb_array_elements(p->'cl') e where e->>'h' = x->>'c' limit 1); sz0 := coalesce(cl->>'sz','');
        if cl is null or coalesce(cl->>'out','') = '1' or (btrim(sz0) <> '' and coalesce(x->>'o','') <> '' and not exists (select 1 from regexp_split_to_table(sz0, '[,،]') e where btrim(e) = btrim(x->>'o'))) then perform private.x('gone'); end if;
      else cl := null; end if;
      ad := '[]';
      for a in select distinct jsonb_array_elements_text(private.arr(x->'a')) loop
        ap := private.opt_price(p->'ad', a); if ap is null then perform private.x('gone'); end if; pr := pr + ap; ad := ad || to_jsonb(left(a, 60)); end loop;
      q := least(greatest(coalesce((x->>'q')::int, 1), 1), 99); st := private.num(p->>'qty'); if st is not null and q > st then perform private.x('stock'); end if;
      t := t + pr * q; i := i || (jsonb_build_object('i', left(p->>'id', 20), 'h', left(coalesce(p->>'h',''), 120), 'o', left(coalesce(x->>'o',''), 60), 'q', q, 'p', pr::text) || case when cl is null then '{}'::jsonb else jsonb_build_object('c', left(cl->>'h', 40)) end || case when jsonb_array_length(ad) > 0 then jsonb_build_object('a', ad) else '{}'::jsonb end
        || case when coalesce(btrim(x->>'m'),'') <> '' then jsonb_build_object('m', left(regexp_replace(x->>'m', '[<>]', '', 'g'), 120)) else '{}'::jsonb end);
    end loop;
    if w is not null and t < coalesce(private.num(s.pub->>'wmin'), 0) then perform private.x('whole_min'); end if;
    if tb is null and coalesce(p_zone,'') <> '@' then
      if jsonb_array_length(private.arr(s.pub#>'{ship,z}')) > 0 then
        z := (select e from jsonb_array_elements(s.pub#>'{ship,z}') e where e->>'h' = p_zone limit 1); if z is null then perform private.x('zone'); end if; sh := coalesce(private.num(z->>'fee'), 0);
        if t >= coalesce(nullif(private.num(z->>'m2'), 0), 1e12) then sh := coalesce(private.num(z->>'f2'), sh); end if;
        if t >= coalesce(nullif(private.num(z->>'free'), 0), 1e12) then sh := 0; end if;
      else sh := coalesce(private.num(s.pub#>>'{ship,fee}'), 0); end if;
      if t >= coalesce(nullif(private.num(s.pub#>>'{ship,free}'), 0), 1e12) then sh := 0; end if;
    elsif tb is null and coalesce(s.pub#>>'{ship,pick}','') <> '1' then perform private.x('zone'); end if;
    if coalesce(p_code,'') <> '' then o := private.site_cp(s.pub, left(p_code, 30), t); if o is null then select v, id into o, sp from private.spin_cp(s, p_code, t, ph); end if; if o is null then perform private.x('bad_coupon'); end if; end if;
  end if;
  insert into public.site_msgs(site, kind, name, phone, body, items, sum, ship, off, cp, zone, tbl, note)
    values (s.id, p_kind, case when tb is not null and char_length(btrim(coalesce(p_name,''))) < 2 then 'طاولة ' || tb else btrim(regexp_replace(coalesce(p_name,''), '[[:cntrl:]<>]', '', 'g')) end, ph, btrim(coalesce(p_body,'')), i, case when p_kind = 'order' then t end, case when p_kind = 'order' then sh end, o,
      case when o is not null then upper(btrim(p_code)) end, case when tb is null and p_zone = '@' then 'استلام من المحل' else nullif(z->>'h','') end, tb, case when w is null then '' else left('جملة: ' || coalesce(w->>'h',''), 100) end) returning id into r;
  if sp is not null then update public.site_spins set used = true where id = sp; end if;
  return json_build_object('id', r, 'total', case when p_kind = 'order' then t + sh - coalesce(o, 0) end);
exception when check_violation or invalid_text_representation or numeric_value_out_of_range then raise exception 'bad_text' using errcode='P0001';
end $$;

revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.site_send(text,text,text,text,text,jsonb,text,text,text,text), public.site_whole(text,text), public.site_spin(text,text), public.site_spinlog(uuid) from public, anon, authenticated;
grant execute on function public.site_send(text,text,text,text,text,jsonb,text,text,text,text), public.site_whole(text,text), public.site_spin(text,text) to anon, authenticated;
grant execute on function public.site_spinlog(uuid) to authenticated;
