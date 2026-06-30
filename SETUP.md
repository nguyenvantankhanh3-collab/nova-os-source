# NOVA OS – Hướng dẫn setup (15 phút, 0đ)

## BƯỚC 1: Tạo tài khoản Supabase (database miễn phí)

1. Vào **supabase.com** → bấm "Start your project" → đăng nhập bằng GitHub
2. Bấm "New project"
   - Name: `nova-os`
   - Database Password: tự đặt (lưu lại, sẽ cần sau)
   - Region: chọn **Southeast Asia (Singapore)** để nhanh nhất từ Việt Nam
3. Đợi ~2 phút để Supabase khởi tạo project

## BƯỚC 2: Tạo database tables

1. Trong Supabase project, vào tab **SQL Editor** (icon `</>` ở sidebar trái)
2. Bấm "New query"
3. Mở file `supabase-schema.sql` (trong thư mục dự án này), copy toàn bộ nội dung
4. Paste vào SQL Editor → bấm **Run** (hoặc Ctrl+Enter)
5. Nếu thấy "Success. No rows returned" → đã xong. Database đã có đủ 9 bảng + dữ liệu mẫu

## BƯỚC 3: Lấy API keys

1. Trong Supabase project, vào **Settings** (icon bánh răng) → **API**
2. Copy 2 giá trị:
   - **Project URL** (dạng `https://xxxxx.supabase.co`)
   - **anon public key** (chuỗi dài bắt đầu `eyJ...`)

## BƯỚC 4: Kết nối vào web app

1. Mở file `.env.local` trong thư mục dự án
2. Thay 2 dòng:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```
3. Lưu file

## BƯỚC 5: Chạy thử trên máy

```bash
npm install
npm run dev
```

Mở trình duyệt: **http://localhost:3000**

→ Anh sẽ thấy NOVA OS với dữ liệu mẫu: sách Siêu Trí Nhớ Tiếng Anh, dự án HR Consulting, sản phẩm affiliate...

## BƯỚC 6: Deploy lên internet miễn phí (Vercel)

1. Đẩy code lên GitHub (tạo repo mới, push code)
2. Vào **vercel.com** → đăng nhập GitHub → "Add New Project" → chọn repo `nova-os`
3. Trong phần "Environment Variables", thêm 2 biến giống `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Bấm Deploy → đợi ~2 phút
5. Vercel cho anh 1 link dạng `nova-os-xxx.vercel.app` — dùng được trên điện thoại, máy tính, mọi nơi

---

## Cấu trúc hệ thống

```
NOVA OS
├── Today          → Nhiệm vụ, ý tưởng, work log hôm nay
├── Projects       → 5 dự án (sách, YouTube, TikTok, HR, NovaCenter)
├── Book Factory   → Viết sách theo chương, lưu tự động vào database
├── Content Factory→ Pipeline: Idea → Research → Outline → Script → Review → Publish
├── Affiliate      → Quản lý sản phẩm Shopee/Lazada/TikTok Shop + doanh thu
├── Knowledge Vault→ Lưu trữ kiến thức, prompt, SOP, tìm kiếm full-text
├── Work Log       → Lịch sử công việc theo ngày, tra cứu nhiều năm
└── Revenue        → Tổng hợp doanh thu theo nguồn
```

## Database (Supabase – PostgreSQL miễn phí)

9 bảng: `projects`, `tasks`, `ideas`, `books`, `book_chapters`, `content_items`, `affiliate_products`, `knowledge_items`, `revenue_logs`, `work_logs`

Free tier Supabase: 500MB database, 50,000 hàng, đủ dùng nhiều năm cho 1 người.

## Free tier giới hạn (khi nào cần nâng cấp)

| Dịch vụ | Free tier | Khi nào cần trả phí |
|---|---|---|
| Supabase | 500MB DB, tạm dừng sau 7 ngày không dùng | Khi database > 500MB hoặc cần uptime 24/7 |
| Vercel | Unlimited deploy, 100GB bandwidth/tháng | Khi traffic rất lớn (nhiều nghìn user/ngày) |

→ Với 1 người dùng (anh Khanh), free tier đủ dùng **vài năm**.

## Mở rộng sau này

- Thêm AI API (Claude/Gemini) để tự động gen script, outline → cần backend route `/api/generate`
- Thêm authentication nếu có nhiều người dùng (Supabase Auth có sẵn, miễn phí)
- Thêm file upload (ảnh bìa sách, video) → Supabase Storage (1GB free)
