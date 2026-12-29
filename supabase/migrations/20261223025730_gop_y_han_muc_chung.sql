-- BM-2 / SEC-01: hạn mức góp ý toàn hệ thống (van-hanh/SPEC-PDFJS-GOPY.md mục 3, G1).
-- Thêm bộ đếm chung theo ngày (g:all) và theo phút (g:min) vào bảng feedback_rate sẵn có,
-- cùng giao dịch với bộ đếm thiết bị, IP. Không sửa bản chuyển đổi 20261209000001 (G1.1).

-- G1.2: cột đếm số MỤC (chỉ dùng cho g:all; bộ đếm thiết bị, IP, g:min để 0).
alter table public.feedback_rate add column if not exists items int not null default 0;

-- G1.10: xóa hàm cũ 8 tham số để không còn đường gọi bỏ qua hạn mức chung.
drop function if exists public.feedback_submit(jsonb, text, text, text, int, int, int, int);

-- Ghi một phiếu, kèm hạn mức chung. Thứ tự khóa: thiết bị → IP → g:min → g:all (G1.8).
-- Bộ đếm chỉ tăng sau khi ghi được mục, theo số dòng ghi thật (G1.7). p_now để kiểm thử (G1.9);
-- Edge Function không truyền p_now. Hàm chỉ cấp execute cho service_role.
create or replace function public.feedback_submit(
  p jsonb, p_dev text, p_ip text, p_ua text,
  gap_dev int default 30, day_dev int default 20, gap_ip int default 1, day_ip int default 600,
  day_all int default 1000, day_items int default 3000, burst_n int default 60,
  p_now timestamptz default now())
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  b uuid := (p->>'batch_id')::uuid;
  k int := jsonb_array_length(p->'items');             -- số mục của phiếu này
  vn timestamp := p_now at time zone 'Asia/Ho_Chi_Minh';
  d date := vn::date;
  to_midnight int := ceil(extract(epoch from (date_trunc('day', vn) + interval '1 day' - vn)))::int;
  m timestamptz := date_trunc('minute', p_now);
  r public.feedback_rate;
  n int;                                               -- số mục ghi được thật
  gc int;                                              -- count mới của g:all
  warn text := null;                                   -- cảnh báo 80% / đầy (G1.14)
begin
  -- (1) trùng phiếu (gửi bù): không tính lượt
  select count(*) into n from public.feedback where batch_id = b;
  if n > 0 then return jsonb_build_object('status','dup','count',n); end if;

  -- (2) thiết bị
  insert into public.feedback_rate(key, day, last_at, count) values (p_dev, d, '-infinity', 0) on conflict do nothing;
  select * into r from public.feedback_rate where key = p_dev and day = d for update;
  if r.count >= day_dev then
    return jsonb_build_object('status','rate','scope','day','retry_after', to_midnight); end if;
  if r.last_at > '-infinity' and p_now - r.last_at < make_interval(secs => gap_dev) then
    return jsonb_build_object('status','rate','scope','device',
      'retry_after', greatest(1, ceil(gap_dev - extract(epoch from p_now - r.last_at)))::int); end if;

  -- (3) IP
  if p_ip is not null then
    insert into public.feedback_rate(key, day, last_at, count) values (p_ip, d, '-infinity', 0) on conflict do nothing;
    select * into r from public.feedback_rate where key = p_ip and day = d for update;
    if r.count >= day_ip then
      return jsonb_build_object('status','rate','scope','ip','retry_after', to_midnight); end if;
    if r.last_at > '-infinity' and p_now - r.last_at < make_interval(secs => gap_ip) then
      return jsonb_build_object('status','rate','scope','ip','retry_after', gap_ip); end if;
  end if;

  -- (4a) đợt theo phút (chống dồn dập) — G1.6
  insert into public.feedback_rate(key, day, last_at, count) values ('g:min', d, m, 0) on conflict do nothing;
  select * into r from public.feedback_rate where key = 'g:min' and day = d for update;
  if r.last_at = m and r.count >= burst_n then
    return jsonb_build_object('status','rate','scope','global',
      'retry_after', greatest(1, ceil(extract(epoch from m + interval '1 minute' - p_now)))::int); end if;

  -- (4b) trong ngày — G1.4, G1.5
  insert into public.feedback_rate(key, day, last_at, count) values ('g:all', d, '-infinity', 0) on conflict do nothing;
  select * into r from public.feedback_rate where key = 'g:all' and day = d for update;
  if r.count >= day_all or r.items + k > day_items then
    insert into public.feedback_rate(key, day, last_at, count) values ('g:warnfull', d, p_now, 1) on conflict do nothing;
    if found then warn := 'global_full'; end if;
    return jsonb_build_object('status','rate','scope','global','retry_after', to_midnight, 'warn', warn); end if;

  -- (5) ghi mục (một giao dịch); trùng id hoặc (batch_id, view) do đua nhau → bỏ qua
  insert into public.feedback (id, batch_id, role, grade, view, stars, type, body, lang, app_version, ua_group)
  select (it->>'id')::uuid, b, p->>'role', p->>'grade', it->>'view', (it->>'stars')::smallint, it->>'type',
         coalesce(it->>'body',''), coalesce(p->>'lang','vi'), coalesce(p->>'app_version',''), coalesce(p_ua,'')
  from jsonb_array_elements(p->'items') it
  on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('status','dup','count',0); end if;   -- G1.7: ghi 0 mục → không tăng bộ đếm

  -- (6) tăng bộ đếm sau khi ghi
  if p_ip is not null then
    update public.feedback_rate set count = count + 1, last_at = p_now where key = p_ip and day = d;
  end if;
  update public.feedback_rate set count = count + 1, last_at = p_now where key = p_dev and day = d;
  update public.feedback_rate set count = case when last_at = m then count + 1 else 1 end, last_at = m
   where key = 'g:min' and day = d;
  update public.feedback_rate set count = count + 1, items = items + n, last_at = p_now
   where key = 'g:all' and day = d
   returning count into gc;
  if gc >= ceil(day_all * 0.8) then                    -- G1.14: cảnh báo 80% một lần/ngày
    insert into public.feedback_rate(key, day, last_at, count) values ('g:warn80', d, p_now, 1) on conflict do nothing;
    if found then warn := 'global_80'; end if;
  end if;
  return jsonb_build_object('status','ok','count', n, 'warn', warn);
end $$;

-- Quyền: chỉ service_role gọi được chữ ký mới (G1.10).
revoke all on function public.feedback_submit(jsonb, text, text, text, int, int, int, int, int, int, int, timestamptz)
  from public, anon, authenticated;
grant execute on function public.feedback_submit(jsonb, text, text, text, int, int, int, int, int, int, int, timestamptz)
  to service_role;

-- G1.11: feedback_cleanup() giữ nguyên (đã xóa mọi dòng feedback_rate cũ hơn 2 ngày, gồm g:*).
