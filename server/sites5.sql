-- باركود واحد للمحل: رمز "0" بيثبت إن الزبون مسح الباركود، ورقم الطاولة بيكتبه بنفسه
create or replace function private.tbl_ok(s public.sites, t text) returns text language plpgsql immutable set search_path = '' as $$
declare a text[] := regexp_match(coalesce(t,''), '^([1-9][0-9]{0,2})-([0-9a-f]{6})$'); begin
  if a is null or a[2] not in (private.tbl_code(s.tkey, a[1]), private.tbl_code(s.tkey, '0')) then perform private.x('bad_table'); end if; return a[1]; end $$;
create or replace function public.site_tables(p_id uuid, p_n int, p_new boolean default false) returns json language plpgsql security definer set search_path = '' as $$
declare s public.sites := private.site_mine(p_id); begin
  if p_new then update public.sites set tkey = encode(extensions.gen_random_bytes(9), 'hex') where id = s.id returning tkey into s.tkey; end if;
  if p_n = 0 then return json_build_array('0-' || private.tbl_code(s.tkey, '0')); end if;
  return (select json_agg(i || '-' || private.tbl_code(s.tkey, i::text) order by i) from generate_series(1, least(greatest(coalesce(p_n,1),1),150)) i); end $$;
