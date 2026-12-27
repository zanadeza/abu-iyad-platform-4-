-- على Supabase فقط: التشغيل كل دقيقتين والتنظيف اليومي
create extension if not exists pg_net;
create extension if not exists pg_cron;
update private.conf set v = 'https://qejwxxugipekrgdlfedl.supabase.co/functions/v1/tg' where k = 'fn_url';
select cron.schedule('tg-tick', '*/2 * * * *', 'select private.tg_kick()');
select cron.schedule('tidy', '17 1 * * *', $$select private.tidy(); delete from cron.job_run_details where end_time < now() - interval '2 days'$$);
