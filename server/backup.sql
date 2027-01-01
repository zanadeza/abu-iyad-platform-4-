-- نسخة احتياطية أسبوعية (server/functions/backup)
create function public.svc_backup() returns json language sql stable security definer set search_path = '' as $$
select json_build_object('at', now(),
 'users', (select json_agg(json_build_object('id', id, 'email', email, 'created_at', created_at, 'confirmed', email_confirmed_at is not null)) from auth.users),
 'profiles', (select json_agg(x) from public.profiles x), 'sites', (select json_agg(x) from public.sites x), 'site_versions', (select json_agg(x) from public.site_versions x),
 'site_msgs', (select json_agg(x) from public.site_msgs x), 'inv_replies', (select json_agg(x) from public.inv_replies x), 'site_blocks', (select json_agg(x) from public.site_blocks x),
 'site_spins', (select json_agg(x) from public.site_spins x), 'site_quota', (select json_agg(x) from public.site_quota x), 'site_flags', (select json_agg(x) from public.site_flags x),
 'posts', (select json_agg(x) from public.posts x), 'comments', (select json_agg(x) from public.comments x), 'reports', (select json_agg(x) from public.reports x),
 'suggestions', (select json_agg(x) from public.suggestions x), 'saves', (select json_agg(x) from public.saves x), 'log', (select json_agg(x) from public.log x),
 'hits', (select json_agg(x) from private.hits x), 'visits', (select json_agg(x) from private.visits x)) $$;
revoke execute on function public.svc_backup() from public, anon, authenticated;
grant execute on function public.svc_backup() to service_role;
-- إذا النسخة الماضية ما وصلت بننبّه المسؤول
create function private.backup() returns void language plpgsql security definer set search_path = '' as $$
declare l text := (select v from private.conf where k = 'bk_last'); begin
  if l is not null and l::date < current_date - 8 then perform private.tg_me('⚠️ آخر نسخة احتياطية وصلت كانت ' || l || '. في مشكلة بالنسخ الأسبوعي.', 'home'); end if;
  perform net.http_post(url := 'https://qejwxxugipekrgdlfedl.supabase.co/functions/v1/backup', body := '{}'::jsonb, headers := jsonb_build_object('Content-Type', 'application/json', 'x-tg-key', (select v from private.conf where k = 'tg_key')), timeout_milliseconds := 90000); end $$;
revoke execute on function private.backup() from public, anon, authenticated;
select cron.schedule('backup', '10 5 * * 0', 'select private.backup()');
