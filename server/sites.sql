-- مواقع المستخدمين: الجداول مقفلة بالكامل، وكل شي من خلال دوال بتتأكد من صاحب الموقع
create table public.sites(
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$' and slug !~ '--'),
  kind text not null check (kind ~ '^[a-z]{2,16}$'),
  name text not null check (char_length(name) between 2 and 60),
  draft jsonb not null, pub jsonb, rev int not null default 1,
  status text not null default 'draft' check (status in ('draft','live','stopped')),
  idx boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), published_at timestamptz);
create index on public.sites(owner);
create table public.site_msgs(
  id bigint generated always as identity primary key, site uuid not null references public.sites(id) on delete cascade,
  kind text not null check (kind in ('order','msg')), name text not null check (char_length(name) between 2 and 60),
  phone text not null check (phone ~ '^\+?[0-9]{7,15}$'), body text not null default '' check (char_length(body) <= 1000),
  items jsonb not null default '[]', status text not null default 'new' check (status in ('new','done')), at timestamptz not null default now());
create index on public.site_msgs(site, at desc);
create table public.site_flags(
  id bigint generated always as identity primary key, site uuid not null references public.sites(id) on delete cascade,
  reason text not null check (reason in ('scam','copy','bad','other')), note text not null default '' check (char_length(note) <= 500), seen boolean not null default false, at timestamptz not null default now());
create index on public.site_flags(site);
create table public.site_quota(user_id uuid primary key references public.profiles(id) on delete cascade, n int not null check (n between 0 and 50));
create table private.site_hits(site uuid not null references public.sites(id) on delete cascade, day date not null, n int not null default 0, primary key(site, day));
alter table public.sites enable row level security; alter table public.site_msgs enable row level security; alter table public.site_flags enable row level security;
alter table public.site_quota enable row level security; alter table private.site_hits enable row level security;
revoke all on public.sites, public.site_msgs, public.site_flags, public.site_quota from public, anon, authenticated;
revoke all on private.site_hits from public, anon, authenticated;

create function private.x(c text) returns void language plpgsql set search_path = '' as $$ begin raise exception '%', c using errcode='P0001'; end $$;
create function private.site_mine(p_id uuid) returns public.sites language plpgsql stable security definer set search_path = '' as $$
declare a public.profiles := private.actor('user'); s public.sites;
begin select * into s from public.sites where id = p_id and owner = a.id; if s.id is null then perform private.x('site_missing'); end if; return s; end $$;
create function private.site_max(p_u uuid) returns int language sql stable security definer set search_path = '' as $$
  select case when (select role from public.profiles where id = p_u) = 'owner' then 50 else coalesce((select n from public.site_quota where user_id = p_u), 1) end $$;
create function private.site_slug_ok(s text) returns void language plpgsql immutable set search_path = '' as $$
begin
  if s is null or s !~ '^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$' or s ~ '--' then perform private.x('bad_slug'); end if;
  if s ~ '(abuiyad|abu-iyad|admin|login|signin|account|panel|support|google|facebook|whatsapp|telegram|instagram|tiktok|paypal|palpay|jawwal|ooredoo|cellcom|partner|bank|unrwa|unicef|wfp|redcross|gov-|^gov$|mosa|egaza|visa|mastercard|binance|wallet)' then perform private.x('slug_reserved'); end if;
end $$;
-- فحص النشر: لا كلمات سر ولا أرقام بطاقات ولا انتحال جهات رسمية
create function private.site_check(d jsonb, p_name text) returns void language plpgsql immutable set search_path = '' as $$
declare t text := lower(regexp_replace(d::text, '[\u064B-\u0652\u0640]', '', 'g')); n text := lower(p_name);
begin
  if t ~ '(كلمة السر|كلمة المرور|الرقم السري|رمز التحقق|كود التحقق|رقم البطاقة|cvv|password|seed phrase|عبارة الاسترداد)' then perform private.x('site_words'); end if;
  if n ~ '(الأونروا|الاونروا|unrwa|unicef|اليونيسف|برنامج الأغذية|برنامج الاغذية|الصليب الأحمر|الصليب الاحمر|الهلال الأحمر|الهلال الاحمر|وزارة|بنك فلسطين|البنك الإسلامي|البنك الاسلامي|بال باي|palpay|jawwal|جوال باي|أوريدو|اوريدو|google|facebook|whatsapp|منصة أبو إياد|منصة ابو اياد)' then perform private.x('site_name_reserved'); end if;
end $$;
create function private.site_size(d jsonb) returns void language plpgsql immutable set search_path = '' as $$
begin
  if d is null or jsonb_typeof(d) <> 'object' or jsonb_typeof(d->'sec') is distinct from 'array' then perform private.x('site_data'); end if;
  if octet_length(d::text) > 300000 or jsonb_array_length(d->'sec') > 30 or jsonb_array_length(coalesce(d->'prod','[]')) > 200 or jsonb_array_length(coalesce(d->'post','[]')) > 100 then perform private.x('site_big'); end if;
end $$;
create function private.site_name(t text) returns text language plpgsql immutable set search_path = '' as $$
declare n text := btrim(regexp_replace(coalesce(t,''), '[[:cntrl:]<>]', '', 'g'));
begin if char_length(n) not between 2 and 60 then perform private.x('site_name'); end if; return n; end $$;

create function public.my_sites() returns json language plpgsql stable security definer set search_path = '' as $$
declare a public.profiles := private.actor('user');
begin return json_build_object('max', private.site_max(a.id), 'ok', exists(select 1 from auth.users where id = a.id and email_confirmed_at is not null),
  'sites', (select coalesce(json_agg(json_build_object('id', s.id, 'slug', s.slug, 'kind', s.kind, 'name', s.name, 'status', s.status, 'updated', s.updated_at, 'dirty', s.pub is distinct from s.draft,
    'new', (select count(*) from public.site_msgs m where m.site = s.id and m.status = 'new'), 'views', (select coalesce(sum(n),0) from private.site_hits h where h.site = s.id and h.day > private.today() - 7)) order by s.created_at), '[]') from public.sites s where s.owner = a.id)); end $$;
create function public.site_open(p_id uuid) returns json language plpgsql stable security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id);
begin return json_build_object('id', s.id, 'slug', s.slug, 'kind', s.kind, 'name', s.name, 'status', s.status, 'rev', s.rev, 'data', s.draft, 'dirty', s.pub is distinct from s.draft, 'published', s.published_at); end $$;
create function public.site_create(p_kind text, p_name text, p_slug text, p_data jsonb) returns uuid language plpgsql security definer set search_path = '' as $$
declare a public.profiles := private.actor('user'); r uuid; n text := private.site_name(p_name);
begin
  if not exists (select 1 from auth.users where id = a.id and email_confirmed_at is not null) then perform private.x('site_confirm'); end if;
  perform private.site_slug_ok(p_slug); perform private.site_size(p_data);
  perform pg_advisory_xact_lock(hashtext('site' || a.id::text));
  if (select count(*) from public.sites where owner = a.id) >= private.site_max(a.id) then perform private.x('site_limit'); end if;
  insert into public.sites(owner, slug, kind, name, draft) values (a.id, p_slug, p_kind, n, p_data) returning id into r; return r;
exception when unique_violation then raise exception 'slug_taken' using errcode='P0001'; when check_violation then raise exception 'site_data' using errcode='P0001';
end $$;
create function public.site_free(p_slug text) returns boolean language plpgsql stable security definer set search_path = '' as $$
begin perform private.actor('user'); perform private.site_slug_ok(p_slug); return not exists (select 1 from public.sites where slug = p_slug); end $$;
create function public.site_save(p_id uuid, p_rev int, p_name text, p_data jsonb) returns int language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id); r int;
begin
  perform private.site_size(p_data);
  update public.sites set draft = p_data, name = private.site_name(p_name), rev = rev + 1, updated_at = now() where id = s.id and rev = p_rev returning rev into r;
  if r is null then perform private.x('site_changed'); end if; return r;
end $$;
create function public.site_publish(p_id uuid) returns text language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id);
begin
  if s.status = 'stopped' then perform private.x('site_stopped'); end if;
  if coalesce(s.draft#>>'{ct,wa}','') = '' and coalesce(s.draft#>>'{ct,ph}','') = '' and coalesce(s.draft#>>'{ct,em}','') = '' then perform private.x('site_contact'); end if;
  perform private.site_check(s.draft, s.name);
  update public.sites set pub = draft, status = 'live', published_at = now() where id = s.id;
  if s.published_at is null then perform private.tg_me('🌐 <b>موقع جديد انتشر</b>' || chr(10) || private.h(s.name) || chr(10) || 'https://abuiyad1.com/s/' || s.slug || '/', 'sites'); end if;
  return s.slug;
end $$;
create function public.site_hide(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id); begin if s.status = 'live' then update public.sites set status = 'draft' where id = s.id; end if; end $$;
create function public.site_rename(p_id uuid, p_slug text) returns void language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id); begin perform private.site_slug_ok(p_slug); update public.sites set slug = p_slug where id = s.id;
exception when unique_violation then raise exception 'slug_taken' using errcode='P0001'; end $$;
create function public.site_delete(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id); begin if s.status = 'stopped' then perform private.x('site_stopped'); end if; delete from public.sites where id = s.id; end $$;
create function public.site_inbox(p_id uuid) returns json language plpgsql stable security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id); t date := private.today();
begin return json_build_object('msgs', (select coalesce(json_agg(x), '[]') from (select id, kind, name, phone, body, items, status, at from public.site_msgs where site = s.id order by status = 'done', at desc limit 200) x),
  'days', (select json_agg(json_build_object('d', d::date, 'n', coalesce((select n from private.site_hits where site = s.id and day = d::date), 0)) order by d) from generate_series(t - 13, t, interval '1 day') d),
  'all', (select coalesce(sum(n),0) from private.site_hits where site = s.id)); end $$;
create function public.site_msg(p_id uuid, p_msg bigint, p_do text) returns void language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id);
begin if p_do = 'delete' then delete from public.site_msgs where id = p_msg and site = s.id; elsif p_do in ('new','done') then update public.site_msgs set status = p_do where id = p_msg and site = s.id; end if; end $$;

-- للزوار
create function private.site_live(p_slug text) returns public.sites language sql stable security definer set search_path = '' as $$
  select s.* from public.sites s join public.profiles p on p.id = s.owner and not p.blocked where s.slug = p_slug and s.status = 'live' $$;
create function public.site_get(p_slug text) returns json language plpgsql stable security definer set search_path = '' as $$
declare s public.sites := private.site_live(p_slug); begin if s.id is null then return null; end if; return json_build_object('slug', s.slug, 'name', s.name, 'kind', s.kind, 'data', s.pub); end $$;
create function public.site_send(p_slug text, p_kind text, p_name text, p_phone text, p_body text, p_items jsonb default '[]') returns bigint language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_live(p_slug); r bigint; i jsonb := '[]'; x jsonb; ph text := regexp_replace(coalesce(p_phone,''), '[^0-9+]', '', 'g');
begin
  if s.id is null then perform private.x('site_missing'); end if;
  perform pg_advisory_xact_lock(hashtext('msg' || s.id::text));
  if (select count(*) from public.site_msgs where site = s.id and at > now() - interval '1 hour') >= 40 or (select count(*) from public.site_msgs where site = s.id and phone = ph and at > now() - interval '10 minutes') >= 3
    or (select count(*) from public.site_msgs where site = s.id) >= 5000 then perform private.x('slow_down'); end if;
  if jsonb_typeof(p_items) = 'array' then
    if jsonb_array_length(p_items) > 40 then perform private.x('bad_text'); end if;
    for x in select * from jsonb_array_elements(p_items) loop
      i := i || jsonb_build_object('h', left(coalesce(x->>'h',''), 120), 'o', left(coalesce(x->>'o',''), 60), 'q', least(greatest(coalesce((x->>'q')::int, 1), 1), 999), 'p', left(coalesce(x->>'p',''), 20)); end loop;
  end if;
  insert into public.site_msgs(site, kind, name, phone, body, items) values (s.id, p_kind, btrim(regexp_replace(coalesce(p_name,''), '[[:cntrl:]<>]', '', 'g')), ph, btrim(coalesce(p_body,'')), i) returning id into r; return r;
exception when check_violation or invalid_text_representation or numeric_value_out_of_range then raise exception 'bad_text' using errcode='P0001';
end $$;
create function public.site_hit(p_slug text) returns void language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_live(p_slug); begin if s.id is null then return; end if;
  insert into private.site_hits values (s.id, private.today(), 1) on conflict (site, day) do update set n = private.site_hits.n + 1; end $$;
create function public.site_flag(p_slug text, p_reason text, p_note text) returns void language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_live(p_slug);
begin
  if s.id is null then return; end if; perform pg_advisory_xact_lock(hashtext('flag' || s.id::text));
  if (select count(*) from public.site_flags where site = s.id and at > now() - interval '1 day') >= 20 then return; end if;
  insert into public.site_flags(site, reason, note) values (s.id, p_reason, btrim(coalesce(p_note,'')));
  perform private.tg_me('🚩 <b>بلاغ على موقع مستخدم</b>' || chr(10) || private.h(s.name) || chr(10) || 'https://abuiyad1.com/s/' || s.slug || '/' || chr(10) || private.h(left(coalesce(p_note,''), 300)), 'sites');
exception when check_violation then raise exception 'bad_text' using errcode='P0001';
end $$;
create function public.sites_list() returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('s', s.slug, 'n', s.name, 'k', s.kind, 'd', left(coalesce(s.pub->>'tag',''), 200), 'i', s.idx, 'u', s.published_at::date) order by s.published_at desc), '[]')
  from (select * from public.sites where status = 'live' order by published_at desc limit 3000) s join public.profiles p on p.id = s.owner and not p.blocked $$;

-- للمسؤول
create function public.admin_sites(p_q text default '') returns json language plpgsql stable security definer set search_path = '' as $$
begin perform private.actor('owner'); return (select coalesce(json_agg(x), '[]') from (
  select s.id, s.slug, s.name, s.kind, s.status, s.idx, s.created_at, s.published_at, p.name who, p.id uid, u.email, private.site_max(p.id) max,
    (select count(*) from public.site_flags f where f.site = s.id and not f.seen) flags, (select f.reason || ': ' || f.note from public.site_flags f where f.site = s.id and not f.seen order by f.id desc limit 1) flag,
    (select coalesce(sum(n),0) from private.site_hits h where h.site = s.id and h.day > private.today() - 7) views
  from public.sites s join public.profiles p on p.id = s.owner join auth.users u on u.id = p.id
  where coalesce(p_q,'') = '' or strpos(lower(s.name || ' ' || s.slug || ' ' || p.name || ' ' || u.email), lower(p_q)) > 0
  order by (select count(*) from public.site_flags f where f.site = s.id and not f.seen) desc, s.created_at desc limit 200) x); end $$;
create function public.admin_site(p_id uuid, p_do text) returns void language plpgsql security definer set search_path = '' as $$
declare a public.profiles := private.actor('owner'); s public.sites;
begin select * into s from public.sites where id = p_id; if s.id is null then perform private.x('site_missing'); end if;
  if p_do = 'stop' then update public.sites set status = 'stopped', idx = false where id = p_id;
  elsif p_do = 'allow' then update public.sites set status = case when pub is null then 'draft' else 'live' end where id = p_id;
  elsif p_do = 'index' then update public.sites set idx = true where id = p_id; elsif p_do = 'noindex' then update public.sites set idx = false where id = p_id;
  elsif p_do = 'seen' then update public.site_flags set seen = true where site = p_id; else perform private.x('forbidden'); end if;
  perform private.note(a.id, a.name, 'موقع مستخدم: ' || p_do, s.name); end $$;
create function public.admin_quota(p_user uuid, p_n int) returns void language plpgsql security definer set search_path = '' as $$
declare a public.profiles := private.actor('owner');
begin insert into public.site_quota values (p_user, least(greatest(p_n, 0), 50)) on conflict (user_id) do update set n = excluded.n;
  perform private.note(a.id, a.name, 'غيّر عدد المواقع المسموحة لـ ' || p_n, (select name from public.profiles where id = p_user)); end $$;

-- الصور
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types) values ('sites', 'sites', true, 512000, array['image/webp','image/jpeg']) on conflict (id) do nothing;
create function public.site_img_room() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p join auth.users u on u.id = p.id where p.id = auth.uid() and not p.blocked and u.email_confirmed_at is not null)
    and (select count(*) from storage.objects where bucket_id = 'sites' and (storage.foldername(name))[1] = auth.uid()::text) < 80 * greatest(private.site_max(auth.uid()), 1) $$;
create policy "sites up" on storage.objects for insert to authenticated with check (bucket_id = 'sites' and (storage.foldername(name))[1] = (select auth.uid())::text and name ~ '^[0-9a-f-]{36}/[a-z0-9]{6,24}\.(webp|jpg)$' and (select public.site_img_room()));
create policy "sites see" on storage.objects for select to authenticated using (bucket_id = 'sites' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "sites del" on storage.objects for delete to authenticated using (bucket_id = 'sites' and (storage.foldername(name))[1] = (select auth.uid())::text);

revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.my_sites(), public.site_open(uuid), public.site_create(text,text,text,jsonb), public.site_free(text), public.site_save(uuid,int,text,jsonb), public.site_publish(uuid), public.site_hide(uuid), public.site_rename(uuid,text), public.site_delete(uuid), public.site_inbox(uuid), public.site_msg(uuid,bigint,text),
  public.site_get(text), public.site_send(text,text,text,text,text,jsonb), public.site_hit(text), public.site_flag(text,text,text), public.sites_list(), public.admin_sites(text), public.admin_site(uuid,text), public.admin_quota(uuid,int), public.site_img_room() from public, anon, authenticated;
grant execute on function public.my_sites(), public.site_open(uuid), public.site_create(text,text,text,jsonb), public.site_free(text), public.site_save(uuid,int,text,jsonb), public.site_publish(uuid), public.site_hide(uuid), public.site_rename(uuid,text), public.site_delete(uuid), public.site_inbox(uuid), public.site_msg(uuid,bigint,text),
  public.admin_sites(text), public.admin_site(uuid,text), public.admin_quota(uuid,int), public.site_img_room() to authenticated;
grant execute on function public.site_get(text), public.site_send(text,text,text,text,text,jsonb), public.site_hit(text), public.site_flag(text,text,text), public.sites_list() to anon, authenticated;
