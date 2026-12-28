-- Thư viện video của bản web: chỉ liên kết, trang chỉ đọc. An Yênnn thêm / sửa / xóa trong Table editor
-- (docs/trien-khai-web/QUAN-LY-VIDEO.md). Kế hoạch: docs/trien-khai-web/KE-HOACH.md mục 5.

create table public.videos (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (char_length(btrim(title)) between 1 and 200),
  subject     text not null check (subject in ('Toán','Vật lý','Hóa học','Sinh học','STEM')),
  grade       text not null default '' check (char_length(grade) <= 20),
  descr       text not null default '' check (char_length(descr) <= 1000),
  url         text not null check (url ~ '^https://[^\s"<>]+$' and char_length(url) <= 500),
  hien        boolean not null default true,
  created_at  timestamptz not null default now()
);
create index videos_created_idx on public.videos (created_at desc);

alter table public.videos enable row level security;
revoke all on public.videos from anon, authenticated;
grant select on public.videos to anon;
create policy "Mọi người xem video đang hiện" on public.videos for select to anon using (hien);
