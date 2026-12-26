-- لوحة تحكم منصة أبو إياد. كل الجداول مغلقة، والوصول من خلال الدوال تحت فقط.
create table public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'مستخدم' check (char_length(name) between 2 and 40),
  role text not null default 'user' check (role in ('owner','admin','user')),
  blocked boolean not null default false,
  created_at timestamptz not null default now());
create unique index one_owner on public.profiles((role)) where role='owner';
create table public.posts(
  slug text primary key, id int unique, title text not null, section text not null,
  author uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.saves(
  user_id uuid references public.profiles(id) on delete cascade, post_id int not null,
  at timestamptz not null default now(), primary key(user_id, post_id));
create table public.comments(
  id bigint generated always as identity primary key, post_id int not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 2 and 600),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  at timestamptz not null default now());
create index on public.comments(post_id, status);
create table public.suggestions(
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 160),
  url text not null default '' check (url = '' or (url ~ '^https?://' and char_length(url) <= 500)),
  note text not null default '' check (char_length(note) <= 1000),
  status text not null default 'pending' check (status in ('pending','done','rejected')),
  at timestamptz not null default now());
create table public.reports(
  id bigint generated always as identity primary key, post_id int not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (reason in ('closed','broken','fake','wrong','other')),
  note text not null default '' check (char_length(note) <= 500),
  status text not null default 'pending' check (status in ('pending','done','rejected')),
  at timestamptz not null default now());
create table public.log(
  id bigint generated always as identity primary key, user_id uuid references public.profiles(id) on delete set null,
  who text not null default '', action text not null, target text not null default '', at timestamptz not null default now());

alter table public.profiles enable row level security;   alter table public.posts enable row level security;
alter table public.saves enable row level security;      alter table public.comments enable row level security;
alter table public.suggestions enable row level security; alter table public.reports enable row level security;
alter table public.log enable row level security;
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- حساب جديد = مستخدم عادي دائماً. الاسم فقط يؤخذ من بيانات التسجيل، والصلاحية لا.
create function private.new_user() returns trigger language plpgsql security definer set search_path = '' as $$
declare n text := btrim(regexp_replace(coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', ''), '[[:cntrl:]<>]', '', 'g'));
begin
  if char_length(n) < 2 then n := 'مستخدم'; end if;
  insert into public.profiles(id, name) values (new.id, left(n, 40)) on conflict do nothing;
  return new;
end $$;
create trigger on_new_user after insert on auth.users for each row execute function private.new_user();

-- من يطلب؟ يرفض الزائر والمحظور ومن لا يملك الصلاحية
create function private.actor(need text) returns public.profiles language plpgsql stable security definer set search_path = '' as $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = auth.uid();
  if p.id is null then raise exception 'login' using errcode='P0001'; end if;
  if p.blocked then raise exception 'blocked' using errcode='P0001'; end if;
  if need = 'owner' and p.role <> 'owner' or need = 'staff' and p.role = 'user' then raise exception 'forbidden' using errcode='P0001'; end if;
  return p;
end $$;
create function private.note(u uuid, w text, a text, t text) returns void language sql security definer set search_path = '' as
$$ insert into public.log(user_id, who, action, target) values (u, w, a, left(t, 200)) $$;

-- ===== الزائر =====
create function public.comments_for(p_post int) returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('name', p.name, 'body', c.body, 'at', c.at, 'staff', p.role <> 'user') order by c.at), '[]')
  from (select * from public.comments where post_id = p_post and status = 'approved' order by at desc limit 100) c
  join public.profiles p on p.id = c.user_id and not p.blocked $$;

-- ===== المستخدم =====
create function public.me() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('id', p.id, 'name', p.name, 'role', p.role, 'blocked', p.blocked, 'since', p.created_at) from public.profiles p where p.id = auth.uid() $$;
create function public.set_name(p_name text) returns void language plpgsql security definer set search_path = '' as $$
declare a public.profiles := private.actor('user'); n text := btrim(regexp_replace(coalesce(p_name,''), '[[:cntrl:]<>]', '', 'g'));
begin
  if char_length(n) not between 2 and 40 then raise exception 'bad_name' using errcode='P0001'; end if;
  update public.profiles set name = n where id = a.id;
end $$;
create function public.toggle_save(p_post int) returns boolean language plpgsql security definer set search_path = '' as $$
declare a public.profiles := private.actor('user');
begin
  delete from public.saves where user_id = a.id and post_id = p_post; if found then return false; end if;
  if (select count(*) from public.saves where user_id = a.id) >= 500 then raise exception 'too_many' using errcode='P0001'; end if;
  insert into public.saves(user_id, post_id) values (a.id, p_post); return true;
end $$;
create function public.my_stuff() returns json language plpgsql stable security definer set search_path = '' as $$
declare a public.profiles := private.actor('user');
begin return json_build_object(
  'saves', (select coalesce(json_agg(post_id order by at desc), '[]') from public.saves where user_id = a.id),
  'comments', (select coalesce(json_agg(json_build_object('id', id, 'post', post_id, 'body', body, 'status', status, 'at', at) order by at desc), '[]') from public.comments where user_id = a.id),
  'suggestions', (select coalesce(json_agg(json_build_object('id', id, 'title', title, 'status', status, 'at', at) order by at desc), '[]') from public.suggestions where user_id = a.id),
  'reports', (select coalesce(json_agg(json_build_object('id', id, 'post', post_id, 'status', status, 'at', at) order by at desc), '[]') from public.reports where user_id = a.id));
end $$;
create function public.add_comment(p_post int, p_body text) returns void language plpgsql security definer set search_path = '' as $$
declare a public.profiles := private.actor('user'); t text := btrim(coalesce(p_body,''));
begin
  if char_length(t) not between 2 and 600 then raise exception 'bad_text' using errcode='P0001'; end if;
  perform pg_advisory_xact_lock(hashtext(a.id::text));
  if (select count(*) from public.comments where user_id = a.id and at > now() - interval '1 hour') >= 8 then raise exception 'slow_down' using errcode='P0001'; end if;
  insert into public.comments(post_id, user_id, body, status) values (p_post, a.id, t, case when a.role = 'owner' then 'approved' else 'pending' end);
end $$;
create function public.del_my_comment(p_id bigint) returns void language plpgsql security definer set search_path = '' as $$
declare a public.profiles := private.actor('user'); begin delete from public.comments where id = p_id and user_id = a.id; end $$;
create function public.suggest(p_title text, p_url text, p_note text) returns void language plpgsql security definer set search_path = '' as $$
declare a public.profiles := private.actor('user');
begin
  perform pg_advisory_xact_lock(hashtext(a.id::text));
  if (select count(*) from public.suggestions where user_id = a.id and at > now() - interval '1 day') >= 10 then raise exception 'slow_down' using errcode='P0001'; end if;
  insert into public.suggestions(user_id, title, url, note) values (a.id, btrim(p_title), btrim(coalesce(p_url,'')), btrim(coalesce(p_note,'')));
exception when check_violation then raise exception 'bad_text' using errcode='P0001';
end $$;
create function public.report(p_post int, p_reason text, p_note text) returns void language plpgsql security definer set search_path = '' as $$
declare a public.profiles := private.actor('user');
begin
  perform pg_advisory_xact_lock(hashtext(a.id::text));
  if (select count(*) from public.reports where user_id = a.id and at > now() - interval '1 day') >= 15 then raise exception 'slow_down' using errcode='P0001'; end if;
  insert into public.reports(user_id, post_id, reason, note) values (a.id, p_post, p_reason, btrim(coalesce(p_note,'')));
exception when check_violation then raise exception 'bad_text' using errcode='P0001';
end $$;

-- ===== الأدمن =====
create function public.my_posts() returns json language plpgsql stable security definer set search_path = '' as $$
declare a public.profiles := private.actor('staff');
begin return (select coalesce(json_agg(json_build_object('slug', slug, 'id', id, 'title', title, 'section', section, 'updated', updated_at) order by updated_at desc), '[]') from public.posts where author = a.id); end $$;

-- ===== المسؤول =====
create function public.admin_overview() returns json language plpgsql stable security definer set search_path = '' as $$
begin perform private.actor('owner'); return json_build_object(
  'comments', (select count(*) from public.comments where status='pending'), 'suggestions', (select count(*) from public.suggestions where status='pending'),
  'reports', (select count(*) from public.reports where status='pending'), 'users', (select count(*) from public.profiles), 'admins', (select count(*) from public.profiles where role='admin'),
  'log', (select coalesce(json_agg(x), '[]') from (select who, action, target, at from public.log order by id desc limit 60) x)); end $$;
create function public.admin_inbox(p_kind text, p_all boolean default false) returns json language plpgsql stable security definer set search_path = '' as $$
begin perform private.actor('owner');
  if p_kind = 'comments' then return (select coalesce(json_agg(x), '[]') from (select c.id, c.post_id post, c.body, c.status, c.at, p.name, p.id uid from public.comments c join public.profiles p on p.id=c.user_id where p_all or c.status='pending' order by c.at desc limit 200) x);
  elsif p_kind = 'suggestions' then return (select coalesce(json_agg(x), '[]') from (select s.id, s.title, s.url, s.note, s.status, s.at, p.name, p.id uid from public.suggestions s join public.profiles p on p.id=s.user_id where p_all or s.status='pending' order by s.at desc limit 200) x);
  elsif p_kind = 'reports' then return (select coalesce(json_agg(x), '[]') from (select r.id, r.post_id post, r.reason, r.note, r.status, r.at, p.name, p.id uid from public.reports r join public.profiles p on p.id=r.user_id where p_all or r.status='pending' order by r.at desc limit 200) x);
  end if; raise exception 'bad_kind' using errcode='P0001'; end $$;
create function public.admin_decide(p_kind text, p_id bigint, p_status text) returns void language plpgsql security definer set search_path = '' as $$
declare a public.profiles := private.actor('owner');
begin
  if p_kind = 'comments' then if p_status = 'delete' then delete from public.comments where id = p_id; else update public.comments set status = p_status where id = p_id; end if;
  elsif p_kind = 'suggestions' then update public.suggestions set status = p_status where id = p_id;
  elsif p_kind = 'reports' then update public.reports set status = p_status where id = p_id;
  else raise exception 'bad_kind' using errcode='P0001'; end if;
exception when check_violation then raise exception 'bad_status' using errcode='P0001';
end $$;
create function public.admin_users(p_q text default '') returns json language plpgsql stable security definer set search_path = '' as $$
begin perform private.actor('owner'); return (select coalesce(json_agg(x), '[]') from (
  select p.id, p.name, u.email, p.role, p.blocked, p.created_at, u.email_confirmed_at is not null as confirmed, (select count(*) from public.posts where author=p.id) posts
  from public.profiles p join auth.users u on u.id=p.id
  where coalesce(p_q,'') = '' or strpos(lower(u.email), lower(p_q)) > 0 or strpos(lower(p.name), lower(p_q)) > 0
  order by array_position(array['owner','admin','user'], p.role), p.created_at desc limit 200) x); end $$;
create function public.admin_set_user(p_id uuid, p_role text, p_blocked boolean) returns void language plpgsql security definer set search_path = '' as $$
declare a public.profiles := private.actor('owner'); t public.profiles;
begin
  select * into t from public.profiles where id = p_id;
  if t.id is null or t.role = 'owner' or p_role not in ('admin','user') then raise exception 'forbidden' using errcode='P0001'; end if;
  if p_role = 'admin' and not exists (select 1 from auth.users where id = p_id and email_confirmed_at is not null) then raise exception 'unconfirmed' using errcode='P0001'; end if;
  update public.profiles set role = p_role, blocked = p_blocked where id = p_id;
  perform private.note(a.id, a.name, case when p_blocked and not t.blocked then 'حظر' when t.blocked and not p_blocked then 'فك حظر' when p_role='admin' then 'أعطى صلاحية أدمن' else 'سحب صلاحية أدمن' end, t.name);
end $$;

-- ===== لخدمة النشر فقط (المفتاح السري) =====
create function public.svc_who(p_uid uuid, p_slug text default null) returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('role', p.role, 'name', p.name, 'blocked', p.blocked, 'mine', exists(select 1 from public.posts where slug = p_slug and author = p.id),
    'recent', (select count(*) from public.log where user_id = p.id and at > now() - interval '1 hour')) from public.profiles p where p.id = p_uid $$;
create function public.svc_done(p_uid uuid, p_action text, p_slug text, p_id int, p_title text, p_section text) returns void language plpgsql security definer set search_path = '' as $$
declare w text := (select name from public.profiles where id = p_uid);
begin
  if p_action = 'نشر' then insert into public.posts(slug, id, title, section, author) values (p_slug, p_id, p_title, p_section, p_uid);
  elsif p_action = 'عدّل' then update public.posts set title = p_title, section = p_section, updated_at = now() where slug = p_slug;
  elsif p_action = 'حذف' then delete from public.posts where slug = p_slug; end if;
  perform private.note(p_uid, w, p_action, p_title);
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function public.comments_for(int) to anon, authenticated;
grant execute on function public.me(), public.set_name(text), public.toggle_save(int), public.my_stuff(), public.add_comment(int,text), public.del_my_comment(bigint),
  public.suggest(text,text,text), public.report(int,text,text), public.my_posts(), public.admin_overview(), public.admin_inbox(text,boolean), public.admin_decide(text,bigint,text),
  public.admin_users(text), public.admin_set_user(uuid,text,boolean) to authenticated;
grant execute on function public.svc_who(uuid,text), public.svc_done(uuid,text,text,int,text,text) to service_role;
