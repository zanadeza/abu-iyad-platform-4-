-- الدعوات (kind = inv): ردود الحضور والتهاني، وعدّها منفصل عن المواقع. ومواقع التبرعات بتوصل للمسؤول قبل ما تنتشر
create table public.inv_replies(
  id bigint generated always as identity primary key, site uuid not null references public.sites(id) on delete cascade, key uuid not null,
  name text not null check (char_length(name) between 2 and 60), come text not null default '' check (come in ('yes','maybe','no','')), n int not null default 0 check (n between 0 and 20),
  wish text not null default '' check (char_length(wish) <= 300), shown boolean not null default true, at timestamptz not null default now(), unique(site, key));
create index on public.inv_replies(site, at desc);
alter table public.inv_replies enable row level security;
revoke all on public.inv_replies from public, anon, authenticated;

create or replace function public.site_create(p_kind text, p_name text, p_slug text, p_data jsonb) returns uuid language plpgsql security definer set search_path = '' as $$
declare a public.profiles := private.actor('user'); r uuid; n text := private.site_name(p_name);
begin
  if not exists (select 1 from auth.users where id = a.id and email_confirmed_at is not null) then perform private.x('site_confirm'); end if;
  perform private.site_slug_ok(p_slug); perform private.site_size(p_data);
  perform pg_advisory_xact_lock(hashtext('site' || a.id::text));
  if (select count(*) from public.sites where owner = a.id and (kind = 'inv') = (p_kind = 'inv')) >= private.site_max(a.id) then perform private.x('site_limit'); end if;
  insert into public.sites(owner, slug, kind, name, draft) values (a.id, p_slug, p_kind, n, p_data) returning id into r; return r;
exception when unique_violation then raise exception 'slug_taken' using errcode='P0001'; when check_violation then raise exception 'site_data' using errcode='P0001';
end $$;

-- صفحة فيها قسم تبرعات (بالرئيسية أو بصفحة داخلية)
create function private.site_gives(d jsonb) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(d @? '$.sec[*] ? (@.t == "give")' or d @? '$.pages[*].sec[*] ? (@.t == "give")', false) $$;
alter table public.sites add column give_ok boolean not null default false, add column asked timestamptz;
create or replace function public.site_publish(p_id uuid) returns text language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id);
begin
  if s.status = 'stopped' then perform private.x('site_stopped'); end if;
  if s.kind = 'inv' then
    if char_length(btrim(coalesce(s.draft->>'n1',''))) < 2 or private.site_ts(s.draft->>'dt') is null then perform private.x('inv_need'); end if;
  elsif coalesce(s.draft#>>'{ct,wa}','') = '' and coalesce(s.draft#>>'{ct,ph}','') = '' and coalesce(s.draft#>>'{ct,em}','') = '' then perform private.x('site_contact'); end if;
  perform private.site_check(s.draft, s.name);
  if private.site_gives(s.draft) and not s.give_ok then
    if s.asked is null or s.asked < now() - interval '12 hours' then
      update public.sites set asked = now() where id = s.id;
      perform private.tg_me('🟠 <b>موقع تبرعات بيستنى موافقتك</b>' || chr(10) || private.h(s.name) || chr(10) || 'افتح لوحة التحكم، قسم المواقع، وتأكد من صاحبه قبل ما تسمح بنشره.', 'sites');
    end if;
    return 'wait';
  end if;
  if s.pub is not null and s.pub is distinct from s.draft then
    insert into public.site_versions(site, name, data, at) values (s.id, s.name, s.pub, coalesce(s.published_at, now()));
    delete from public.site_versions where site = s.id and id not in (select id from public.site_versions where site = s.id order by id desc limit 10);
  end if;
  update public.sites set pub = draft, status = 'live', published_at = now() where id = s.id;
  if s.published_at is null then perform private.tg_me(case when s.kind = 'inv' then '💌 <b>دعوة جديدة انتشرت</b>' else '🌐 <b>موقع جديد انتشر</b>' end || chr(10) || private.h(s.name) || chr(10) || 'https://abuiyad1.com/s/' || s.slug || '/', 'sites'); end if;
  return s.slug;
end $$;

create function public.inv_reply(p_slug text, p_key uuid, p_name text, p_come text, p_n int, p_wish text) returns void language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_live(p_slug); c text := coalesce(p_come,''); w text := btrim(regexp_replace(coalesce(p_wish,''), '[<>]', '', 'g')); o public.inv_replies; mx int;
begin
  if s.id is null or s.kind <> 'inv' then perform private.x('site_missing'); end if;
  if p_key is null then perform private.x('bad_text'); end if;
  if coalesce(s.pub->>'rs','') <> '1' then c := ''; end if; if coalesce(s.pub->>'wl','') <> '1' then w := ''; end if;
  if c <> '' and private.site_ts((nullif(s.pub->>'rd','')) || ' 23:59') < now() then perform private.x('inv_closed'); end if;
  if c = '' and w = '' then perform private.x('bad_text'); end if;
  if w ~* '(https?:|www\.|t\.me|\.com)' then perform private.x('bad_text'); end if;
  mx := least(greatest(coalesce(private.num(s.pub->>'mx'), 6)::int, 1), 20);
  perform pg_advisory_xact_lock(hashtext('inv' || s.id::text));
  select * into o from public.inv_replies where site = s.id and key = p_key;
  if o.id is null and ((select count(*) from public.inv_replies where site = s.id) >= 3000 or (select count(*) from public.inv_replies where site = s.id and at > now() - interval '1 hour') >= 300) then perform private.x('slow_down'); end if;
  insert into public.inv_replies(site, key, name, come, n, wish, shown)
    values (s.id, p_key, btrim(regexp_replace(coalesce(p_name,''), '[[:cntrl:]<>]', '', 'g')), c, case when c in ('yes','maybe') then least(greatest(coalesce(p_n,1),1), mx) else 0 end, w, coalesce(s.pub->>'wm','') <> '1')
  on conflict (site, key) do update set name = excluded.name, come = case when excluded.come = '' then inv_replies.come else excluded.come end, n = case when excluded.come = '' then inv_replies.n else excluded.n end,
    wish = case when excluded.wish = '' then inv_replies.wish else excluded.wish end, shown = case when excluded.wish = '' or excluded.wish = inv_replies.wish then inv_replies.shown else inv_replies.shown and excluded.shown end;
exception when check_violation or numeric_value_out_of_range then raise exception 'bad_text' using errcode='P0001';
end $$;
create function public.inv_wall(p_slug text) returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('n', x.name, 'w', x.wish)), '[]') from (select r.name, r.wish from public.inv_replies r, private.site_live(p_slug) s
  where r.site = s.id and s.kind = 'inv' and coalesce(s.pub->>'wl','') = '1' and r.shown and r.wish <> '' order by r.at desc limit 60) x $$;
create function public.inv_panel(p_id uuid) returns json language plpgsql stable security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id);
begin return (select json_build_object('yes', count(*) filter (where come = 'yes'), 'maybe', count(*) filter (where come = 'maybe'), 'no', count(*) filter (where come = 'no'),
  'ppl', coalesce(sum(n) filter (where come = 'yes'), 0), 'pplm', coalesce(sum(n) filter (where come = 'maybe'), 0), 'views', (select coalesce(sum(h.n), 0) from private.site_hits h where h.site = s.id),
  'l', coalesce(json_agg(json_build_object('id', id, 'name', name, 'come', come, 'n', n, 'wish', wish, 'shown', shown, 'at', at) order by id desc), '[]')) from public.inv_replies where site = s.id); end $$;
create function public.inv_do(p_id uuid, p_reply bigint, p_do text) returns void language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id);
begin if p_do in ('show','hide') then update public.inv_replies set shown = p_do = 'show' where id = p_reply and site = s.id;
  elsif p_do = 'delete' then delete from public.inv_replies where id = p_reply and site = s.id; else perform private.x('forbidden'); end if; end $$;

create or replace function public.sites_list() returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('s', s.slug, 'n', case when s.kind = 'inv' then left(concat(s.pub->>'ti', ' ', s.pub->>'n1', case when coalesce(s.pub->>'n2','') <> '' then ' و' || (s.pub->>'n2') end), 160) else s.name end, 'k', s.kind,
    't', case when s.kind = 'inv' and s.pub->>'k' ~ '^[a-z]{2,16}$' then s.pub->>'k' end, 'dt', case when s.kind = 'inv' then left(s.pub->>'dt', 16) end,
    'd', left(coalesce(case when s.kind = 'inv' then concat_ws('، ', nullif(s.pub#>>'{pl,0,v}',''), nullif(s.pub#>>'{pl,0,ad}','')) else s.pub->>'tag' end,''), 200), 'i', s.idx and s.kind <> 'inv', 'u', s.published_at::date) order by s.published_at desc), '[]')
  from (select * from public.sites where status = 'live' order by published_at desc limit 3000) s join public.profiles p on p.id = s.owner and not p.blocked $$;
create or replace function public.admin_sites(p_q text default '') returns json language plpgsql stable security definer set search_path = '' as $$
begin perform private.actor('owner'); return (select coalesce(json_agg(x), '[]') from (
  select s.id, s.slug, s.name, s.kind, s.status, s.idx, s.created_at, s.published_at, p.name who, p.id uid, u.email, private.site_max(p.id) max, s.give_ok, (s.asked is not null and not s.give_ok) wait,
    case when s.asked is not null and not s.give_ok then s.draft end draft,
    (select count(*) from public.site_flags f where f.site = s.id and not f.seen) flags, (select f.reason || ': ' || f.note from public.site_flags f where f.site = s.id and not f.seen order by f.id desc limit 1) flag,
    (select coalesce(sum(n),0) from private.site_hits h where h.site = s.id and h.day > private.today() - 7) views
  from public.sites s join public.profiles p on p.id = s.owner join auth.users u on u.id = p.id
  where coalesce(p_q,'') = '' or strpos(lower(s.name || ' ' || s.slug || ' ' || p.name || ' ' || u.email), lower(p_q)) > 0
  order by (s.asked is not null and not s.give_ok) desc, (select count(*) from public.site_flags f where f.site = s.id and not f.seen) desc, s.created_at desc limit 200) x); end $$;
create or replace function public.admin_site(p_id uuid, p_do text) returns void language plpgsql security definer set search_path = '' as $$
declare a public.profiles := private.actor('owner'); s public.sites;
begin select * into s from public.sites where id = p_id; if s.id is null then perform private.x('site_missing'); end if;
  if p_do = 'stop' then update public.sites set status = 'stopped', idx = false where id = p_id;
  elsif p_do = 'allow' then update public.sites set status = case when pub is null then 'draft' else 'live' end where id = p_id;
  elsif p_do = 'index' then update public.sites set idx = true where id = p_id; elsif p_do = 'noindex' then update public.sites set idx = false where id = p_id;
  elsif p_do = 'give' then update public.sites set give_ok = true, asked = null, pub = draft, status = 'live', published_at = now() where id = p_id and private.site_gives(draft) and status <> 'stopped';
  elsif p_do = 'nogive' then update public.sites set give_ok = false, asked = null, status = case when private.site_gives(pub) and status = 'live' then 'draft' else status end where id = p_id;
  elsif p_do = 'seen' then update public.site_flags set seen = true where site = p_id; else perform private.x('forbidden'); end if;
  perform private.note(a.id, a.name, 'موقع مستخدم: ' || p_do, s.name); end $$;

revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.inv_reply(text,uuid,text,text,int,text), public.inv_wall(text), public.inv_panel(uuid), public.inv_do(uuid,bigint,text) from public, anon, authenticated;
grant execute on function public.inv_reply(text,uuid,text,text,int,text), public.inv_wall(text) to anon, authenticated;
grant execute on function public.inv_panel(uuid), public.inv_do(uuid,bigint,text) to authenticated;
