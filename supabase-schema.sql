-- NOVA OS Database Schema
-- Paste this entire file into Supabase SQL Editor and run

-- ============================================================
-- PROJECTS
-- ============================================================
create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  type text not null check (type in ('book','youtube','tiktok','blog','affiliate','hr','novacenter','other')),
  status text not null default 'active' check (status in ('active','paused','done','archived')),
  progress integer default 0 check (progress >= 0 and progress <= 100),
  target_date date,
  color text default '#6366f1',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- TASKS
-- ============================================================
create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete set null,
  title text not null,
  done boolean default false,
  priority text default 'medium' check (priority in ('high','medium','low')),
  due_date date,
  tag text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- IDEAS
-- ============================================================
create table if not exists ideas (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text,
  routed_to text check (routed_to in ('book','content','affiliate','knowledge',null)),
  project_id uuid references projects(id) on delete set null,
  created_at timestamptz default now()
);

-- ============================================================
-- BOOKS
-- ============================================================
create table if not exists books (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade,
  title text not null,
  subtitle text,
  description text,
  target_words integer default 30000,
  current_words integer default 0,
  status text default 'writing' check (status in ('idea','outline','writing','review','done')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- BOOK CHAPTERS
-- ============================================================
create table if not exists book_chapters (
  id uuid primary key default gen_random_uuid(),
  book_id uuid references books(id) on delete cascade,
  chapter_number integer not null,
  title text not null,
  body text default '',
  word_count integer default 0,
  status text default 'todo' check (status in ('todo','writing','done')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- CONTENT ITEMS (YouTube scripts, TikTok scripts, Blog posts)
-- ============================================================
create table if not exists content_items (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete set null,
  title text not null,
  type text not null check (type in ('youtube_long','youtube_short','tiktok','blog','shorts_script','facebook')),
  platform text,
  status text default 'idea' check (status in ('idea','research','outline','script','review','published')),
  body text default '',
  publish_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- AFFILIATE PRODUCTS
-- ============================================================
create table if not exists affiliate_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  platform text not null check (platform in ('shopee','lazada','tiktok_shop','accesstrade','amazon','other')),
  product_url text,
  affiliate_link text,
  commission_rate numeric(5,2),
  price numeric(12,0),
  opportunity_score integer check (opportunity_score >= 0 and opportunity_score <= 100),
  status text default 'research' check (status in ('research','scripting','published','paused')),
  clicks integer default 0,
  orders integer default 0,
  revenue numeric(12,0) default 0,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- KNOWLEDGE VAULT
-- ============================================================
create table if not exists knowledge_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('hr','english','book','prompt','sop','lesson','ai','affiliate','general')),
  body text not null,
  tags text[] default '{}',
  source text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- REVENUE LOGS
-- ============================================================
create table if not exists revenue_logs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete set null,
  affiliate_product_id uuid references affiliate_products(id) on delete set null,
  source text not null check (source in ('shopee','lazada','tiktok_shop','accesstrade','amazon','youtube','hr_consulting','novacenter','other')),
  amount numeric(12,0) not null,
  type text not null check (type in ('affiliate','adsense','consulting','course','book','other')),
  note text,
  date date default current_date,
  created_at timestamptz default now()
);

-- ============================================================
-- WORK LOG
-- ============================================================
create table if not exists work_logs (
  id uuid primary key default gen_random_uuid(),
  description text not null,
  project_id uuid references projects(id) on delete set null,
  log_date date default current_date,
  log_time time default current_time,
  created_at timestamptz default now()
);

-- ============================================================
-- INDEXES for performance
-- ============================================================
create index if not exists idx_tasks_project on tasks(project_id);
create index if not exists idx_tasks_done on tasks(done);
create index if not exists idx_book_chapters_book on book_chapters(book_id);
create index if not exists idx_content_project on content_items(project_id);
create index if not exists idx_content_status on content_items(status);
create index if not exists idx_knowledge_category on knowledge_items(category);
create index if not exists idx_revenue_date on revenue_logs(date);
create index if not exists idx_worklog_date on work_logs(log_date);

-- Full text search on knowledge vault
create index if not exists idx_knowledge_fts on knowledge_items 
  using gin(to_tsvector('simple', title || ' ' || body));

-- ============================================================
-- UPDATED_AT trigger function
-- ============================================================
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create or replace trigger trg_projects_updated_at before update on projects
  for each row execute function update_updated_at();
create or replace trigger trg_books_updated_at before update on books
  for each row execute function update_updated_at();
create or replace trigger trg_chapters_updated_at before update on book_chapters
  for each row execute function update_updated_at();
create or replace trigger trg_content_updated_at before update on content_items
  for each row execute function update_updated_at();
create or replace trigger trg_affiliate_updated_at before update on affiliate_products
  for each row execute function update_updated_at();
create or replace trigger trg_knowledge_updated_at before update on knowledge_items
  for each row execute function update_updated_at();

-- ============================================================
-- SEED DATA - Dữ liệu mẫu cho anh Khanh
-- ============================================================
insert into projects (title, description, type, status, progress, color) values
  ('Siêu Trí Nhớ Tiếng Anh', 'Sách 7 chương về phương pháp ghi nhớ từ vựng', 'book', 'active', 45, '#6366f1'),
  ('YouTube History', 'Kênh lịch sử thế giới dạng long-form', 'youtube', 'active', 20, '#ef4444'),
  ('TikTok Affiliate – Gia dụng', 'Kênh TikTok affiliate sản phẩm gia dụng Shopee/Lazada', 'tiktok', 'active', 35, '#22c55e'),
  ('HR Consulting – A Nam', 'Tư vấn xây dựng hệ thống HR cho A Nam', 'hr', 'active', 60, '#f59e0b'),
  ('NovaCenter', 'Xây dựng trung tâm đào tạo tiếng Anh và HR', 'novacenter', 'active', 10, '#06b6d4');

-- Seed book
with p as (select id from projects where title = 'Siêu Trí Nhớ Tiếng Anh' limit 1)
insert into books (project_id, title, subtitle, target_words, current_words, status)
select id, 'Siêu Trí Nhớ Tiếng Anh', 'Phương pháp ghi nhớ từ vựng theo não bộ', 30000, 8500, 'writing' from p;

-- Seed chapters
with b as (select id from books where title = 'Siêu Trí Nhớ Tiếng Anh' limit 1)
insert into book_chapters (book_id, chapter_number, title, status, word_count) 
select id, 1, 'Tại sao não bộ quên?', 'done', 3200 from b union all
select id, 2, 'Nguyên lý liên tưởng', 'done', 2800 from b union all
select id, 3, 'Phương pháp loci – Cung điện ký ức', 'writing', 2500 from b union all
select id, 4, 'Kỹ thuật chuỗi từ', 'todo', 0 from b union all
select id, 5, 'Spaced repetition thực chiến', 'todo', 0 from b union all
select id, 6, 'Ứng dụng IELTS và giao tiếp', 'todo', 0 from b union all
select id, 7, 'Hệ thống ôn tập 90 ngày', 'todo', 0 from b;

-- Seed tasks
with p as (select id from projects where title = 'Siêu Trí Nhớ Tiếng Anh' limit 1)
insert into tasks (project_id, title, done, priority, tag)
select id, 'Viết chương 3 – Phương pháp loci', false, 'high', 'Sách' from p union all
select id, 'Hoàn thiện ví dụ chương 2', true, 'medium', 'Sách' from p;

with p as (select id from projects where title = 'TikTok Affiliate – Gia dụng' limit 1)
insert into tasks (project_id, title, done, priority, tag)
select id, 'Script TikTok – bàn học gấp gọn', false, 'high', 'Affiliate' from p union all
select id, 'Research sản phẩm hot Shopee tuần này', false, 'medium', 'Affiliate' from p;

-- Seed affiliate products
insert into affiliate_products (name, platform, commission_rate, price, opportunity_score, status) values
  ('Bàn học gấp gọn thông minh', 'shopee', 8.0, 450000, 92, 'scripting'),
  ('Tai nghe học tiếng Anh chống ồn', 'lazada', 12.0, 890000, 87, 'research'),
  ('Sách luyện trí nhớ – NXB Trẻ', 'tiktok_shop', 15.0, 120000, 95, 'research'),
  ('Đèn bàn học chống cận LED', 'shopee', 6.0, 280000, 65, 'research');

-- Seed knowledge
insert into knowledge_items (title, category, body, tags) values
  ('Bộ luật Lao động 2019 – Điều khoản quan trọng', 'hr', 'Tổng hợp các điều khoản quan trọng nhất trong BLLĐ 2019 cho HR manufacturing: hợp đồng lao động, thử việc, chấm dứt HĐLĐ, xử lý kỷ luật...', ARRAY['hr','pháp lý','labor law']),
  ('Phương pháp loci – Tổng hợp nghiên cứu', 'book', 'Method of Loci được nghiên cứu bởi Simonides of Ceos (477 BC). Các bước cơ bản: 1) Chọn địa điểm quen thuộc. 2) Tạo hành trình cố định. 3) Đặt hình ảnh vào từng điểm...', ARRAY['memory','loci','siêu trí nhớ']),
  ('Prompt: Viết chương sách theo style storytelling', 'prompt', 'System: Bạn là một nhà văn chuyên nghiệp viết sách giáo dục theo phong cách storytelling. Mỗi chương bắt đầu bằng một câu chuyện thực tế 200-300 từ, sau đó giải thích lý thuyết, cuối chương có bài tập ứng dụng. Tránh bullet point, viết prose mượt mà.', ARRAY['prompt','book','claude']),
  ('SOP đăng TikTok Affiliate chuẩn', 'sop', 'B1: Research sản phẩm (30p) → B2: Viết script 60s: hook 3s + vấn đề 10s + giải pháp 30s + CTA 5s → B3: Record → B4: Edit caption + hashtag → B5: Đăng giờ vàng (12h, 18h, 21h) → B6: Ghi link vào Affiliate Factory', ARRAY['sop','tiktok','affiliate']);

-- Seed work logs
insert into work_logs (description, log_date, log_time) values
  ('Hoàn thành outline chương 2 – Siêu Trí Nhớ Tiếng Anh', current_date, '08:15:00'),
  ('Viết script TikTok affiliate bàn học gấp gọn (Shopee)', current_date, '09:30:00'),
  ('Đăng blog tiếng Anh: 10 từ vựng IELTS topic Environment', current_date, '10:45:00');
