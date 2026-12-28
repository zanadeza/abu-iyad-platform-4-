-- الترجمة: كل جملة بتتترجم مرة وحدة لكل لغة وبتنحفظ. الوصول لخدمة الترجمة بس
create table private.tr_cache(scope text not null, lang text not null, h text not null, t text not null, n int not null default 0, at timestamptz not null default now(), primary key (scope, lang, h));
create index on private.tr_cache(at);
alter table private.tr_cache enable row level security; revoke all on private.tr_cache from public, anon, authenticated;
create function public.svc_tr_get(p_lang text, p_scope text[], p_h text[]) returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_array(c.scope, c.h, c.t)), '[]') from private.tr_cache c where c.lang = p_lang and c.scope = any(p_scope) and c.h = any(p_h) $$;
create function public.svc_tr_put(p_lang text, p_rows jsonb) returns void language sql security definer set search_path = '' as $$
  insert into private.tr_cache(scope, lang, h, t, n) select left(x->>0, 60), p_lang, left(x->>1, 40), left(x->>2, 8000), (x->>3)::int from jsonb_array_elements(p_rows) x on conflict (scope, lang, h) do nothing $$;
create function public.svc_tr_used(p_scope text) returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('all', coalesce(sum(n), 0), 'one', coalesce(sum(n) filter (where scope = p_scope), 0)) from private.tr_cache where at > now() - interval '1 day' $$;
revoke execute on function public.svc_tr_get(text,text[],text[]), public.svc_tr_put(text,jsonb), public.svc_tr_used(text) from public, anon, authenticated;
grant execute on function public.svc_tr_get(text,text[],text[]), public.svc_tr_put(text,jsonb), public.svc_tr_used(text) to service_role;
grant execute on function public.site_get(text) to service_role;
