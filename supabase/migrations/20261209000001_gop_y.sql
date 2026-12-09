-- Góp ý – đánh giá: bảng theo docs/gop-y/SPEC-QUAN-TRI-MAY-CHU.md mục 5 (giữ nguyên tên cột, ràng buộc
-- để sau này pg_dump sang máy chủ công ty). Bỏ admin_users, admin_audit: chưa có trang quản trị
-- (An Yênnn xem trong bảng điều khiển Supabase). Kế hoạch: docs/trien-khai-web/KE-HOACH.md mục 4.

create table public.feedback (
  id           uuid primary key,
  batch_id     uuid not null,
  created_at   timestamptz not null default now(),
  role         text not null check (role in ('gv','hs')),
  grade        text not null check (grade in ('6','7','8','9','10','11','12','khac','thcs','thpt')),
  view         text not null check (view in ('notemath','soan-de','mo-phong','phan-tu','thi-nghiem',
                                              'stem','toan','video','may-tinh','khac')),
  stars        smallint not null check (stars between 1 and 5),
  type         text not null check (type in ('loi','de-xuat','noi-dung','khen')),
  body         text not null default '' check (char_length(body) <= 1000),
  lang         text not null default 'vi' check (lang in ('vi','en')),
  app_version  text not null default '' check (char_length(app_version) <= 40),
  ua_group     text not null default '' check (char_length(ua_group) <= 40),
  status       text not null default 'moi' check (status in ('moi','da-xem','da-xu-ly')),
  admin_note   text not null default '' check (char_length(admin_note) <= 1000),
  updated_at   timestamptz not null default now(),
  updated_by   text not null default '',
  check ((role = 'hs' and grade in ('6','7','8','9','10','11','12','khac')) or (role = 'gv' and grade in ('thcs','thpt')))
);
create index feedback_created_idx on public.feedback (created_at desc);
create index feedback_view_idx    on public.feedback (view, created_at desc);
create index feedback_batch_idx   on public.feedback (batch_id);
create unique index feedback_batch_view_uq on public.feedback (batch_id, view);

create table public.feedback_rate (
  key      text not null,
  day      date not null,
  last_at  timestamptz not null,
  count    int  not null default 0,
  primary key (key, day)
);

-- Không ai ngoài hàm feedback (khóa bí mật, vai trò service_role) đọc / ghi được.
alter table public.feedback enable row level security;
alter table public.feedback_rate enable row level security;
revoke all on public.feedback, public.feedback_rate from anon, authenticated;

-- Ghi một phiếu: bỏ qua phiếu đã có (gửi bù), giới hạn tần suất, ghi mọi mục trong một giao dịch.
-- p: thân yêu cầu đã kiểm (batch_id, role, grade, lang, app_version, items[]); p_dev, p_ip: khóa đã băm
-- (p_ip null khi không biết IP). Trả {status:'ok'|'dup', count} hoặc {status:'rate', scope, retry_after}.
create or replace function public.feedback_submit(
  p jsonb, p_dev text, p_ip text, p_ua text,
  gap_dev int default 30, day_dev int default 20, gap_ip int default 1, day_ip int default 600)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  b uuid := (p->>'batch_id')::uuid;
  vn timestamp := now() at time zone 'Asia/Ho_Chi_Minh';
  d date := vn::date;
  to_midnight int := ceil(extract(epoch from (date_trunc('day', vn) + interval '1 day' - vn)))::int;
  r public.feedback_rate;
  n int;
begin
  select count(*) into n from public.feedback where batch_id = b;
  if n > 0 then return jsonb_build_object('status','dup','count',n); end if;

  insert into public.feedback_rate(key, day, last_at, count) values (p_dev, d, '-infinity', 0) on conflict do nothing;
  select * into r from public.feedback_rate where key = p_dev and day = d for update;
  if r.count >= day_dev then
    return jsonb_build_object('status','rate','scope','day','retry_after', to_midnight); end if;
  if now() - r.last_at < make_interval(secs => gap_dev) then
    return jsonb_build_object('status','rate','scope','device',
      'retry_after', greatest(1, ceil(gap_dev - extract(epoch from now() - r.last_at)))::int); end if;

  if p_ip is not null then
    insert into public.feedback_rate(key, day, last_at, count) values (p_ip, d, '-infinity', 0) on conflict do nothing;
    select * into r from public.feedback_rate where key = p_ip and day = d for update;
    if r.count >= day_ip then
      return jsonb_build_object('status','rate','scope','ip','retry_after', to_midnight); end if;
    if now() - r.last_at < make_interval(secs => gap_ip) then
      return jsonb_build_object('status','rate','scope','ip','retry_after', gap_ip); end if;
    update public.feedback_rate set count = count + 1, last_at = now() where key = p_ip and day = d;
  end if;
  update public.feedback_rate set count = count + 1, last_at = now() where key = p_dev and day = d;

  insert into public.feedback (id, batch_id, role, grade, view, stars, type, body, lang, app_version, ua_group)
  select (it->>'id')::uuid, b, p->>'role', p->>'grade', it->>'view', (it->>'stars')::smallint, it->>'type',
         coalesce(it->>'body',''), coalesce(p->>'lang','vi'), coalesce(p->>'app_version',''), coalesce(p_ua,'')
  from jsonb_array_elements(p->'items') it
  on conflict do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('status','ok','count', n);
end $$;

revoke all on function public.feedback_submit(jsonb, text, text, text, int, int, int, int) from public, anon, authenticated;
grant execute on function public.feedback_submit(jsonb, text, text, text, int, int, int, int) to service_role;

-- Dọn hằng ngày (spec mục 11): khóa giới hạn tần suất cũ hơn 2 ngày; nội dung nhận xét cũ hơn 24 tháng.
create or replace function public.feedback_cleanup() returns void
language sql security definer set search_path = public as $$
  delete from public.feedback_rate where day < current_date - 2;
  update public.feedback set body = '', admin_note = '', updated_at = now(), updated_by = 'tu-dong'
   where created_at < now() - interval '24 months' and (body <> '' or admin_note <> '');
$$;
revoke all on function public.feedback_cleanup() from public, anon, authenticated;

create extension if not exists pg_cron;
select cron.schedule('gop-y-don-dep', '17 19 * * *', 'select public.feedback_cleanup()');  -- 02:17 giờ Việt Nam
