import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// ============================================================
// TYPES
// ============================================================

export type ProjectType = 'book' | 'youtube' | 'tiktok' | 'blog' | 'affiliate' | 'hr' | 'novacenter' | 'other'
export type ProjectStatus = 'active' | 'paused' | 'done' | 'archived'

export interface Project {
  id: string
  title: string
  description?: string
  type: ProjectType
  status: ProjectStatus
  progress: number
  target_date?: string
  color: string
  created_at: string
  updated_at: string
}

export interface Task {
  id: string
  project_id?: string
  title: string
  done: boolean
  priority: 'high' | 'medium' | 'low'
  due_date?: string
  tag?: string
  created_at: string
}

export interface Idea {
  id: string
  title: string
  body?: string
  routed_to?: 'book' | 'content' | 'affiliate' | 'knowledge'
  project_id?: string
  created_at: string
}

export interface Book {
  id: string
  project_id?: string
  title: string
  subtitle?: string
  description?: string
  target_words: number
  current_words: number
  status: 'idea' | 'outline' | 'writing' | 'review' | 'done'
  created_at: string
  updated_at: string
}

export interface BookChapter {
  id: string
  book_id: string
  chapter_number: number
  title: string
  body: string
  word_count: number
  status: 'todo' | 'writing' | 'done'
  created_at: string
  updated_at: string
}

export interface ContentItem {
  id: string
  project_id?: string
  title: string
  type: 'youtube_long' | 'youtube_short' | 'tiktok' | 'blog' | 'shorts_script' | 'facebook'
  platform?: string
  status: 'idea' | 'research' | 'outline' | 'script' | 'review' | 'published'
  body: string
  publish_date?: string
  created_at: string
  updated_at: string
}

export interface AffiliateProduct {
  id: string
  name: string
  platform: 'shopee' | 'lazada' | 'tiktok_shop' | 'accesstrade' | 'amazon' | 'other'
  product_url?: string
  affiliate_link?: string
  commission_rate?: number
  price?: number
  opportunity_score?: number
  status: 'research' | 'scripting' | 'published' | 'paused'
  clicks: number
  orders: number
  revenue: number
  notes?: string
  created_at: string
  updated_at: string
}

export interface KnowledgeItem {
  id: string
  title: string
  category: 'hr' | 'english' | 'book' | 'prompt' | 'sop' | 'lesson' | 'ai' | 'affiliate' | 'general'
  body: string
  tags: string[]
  source?: string
  created_at: string
  updated_at: string
}

export interface RevenueLog {
  id: string
  project_id?: string
  affiliate_product_id?: string
  source: string
  amount: number
  type: 'affiliate' | 'adsense' | 'consulting' | 'course' | 'book' | 'other'
  note?: string
  date: string
  created_at: string
}

export interface WorkLog {
  id: string
  description: string
  project_id?: string
  log_date: string
  log_time: string
  created_at: string
}

// ============================================================
// DATABASE HELPERS
// ============================================================

export const db = {
  // Projects
  projects: {
    list: () => supabase.from('projects').select('*').order('created_at', { ascending: false }),
    get: (id: string) => supabase.from('projects').select('*').eq('id', id).single(),
    create: (data: Partial<Project>) => supabase.from('projects').insert(data).select().single(),
    update: (id: string, data: Partial<Project>) => supabase.from('projects').update(data).eq('id', id).select().single(),
    delete: (id: string) => supabase.from('projects').delete().eq('id', id),
  },

  // Tasks
  tasks: {
    list: (filters?: { done?: boolean; project_id?: string }) => {
      let q = supabase.from('tasks').select('*, projects(title, color)').order('created_at', { ascending: false })
      if (filters?.done !== undefined) q = q.eq('done', filters.done)
      if (filters?.project_id) q = q.eq('project_id', filters.project_id)
      return q
    },
    today: () => supabase.from('tasks').select('*, projects(title, color)').eq('done', false).order('priority', { ascending: true }).limit(10),
    create: (data: Partial<Task>) => supabase.from('tasks').insert(data).select().single(),
    toggle: (id: string, done: boolean) => supabase.from('tasks').update({ done }).eq('id', id).select().single(),
    delete: (id: string) => supabase.from('tasks').delete().eq('id', id),
  },

  // Ideas
  ideas: {
    list: () => supabase.from('ideas').select('*').order('created_at', { ascending: false }).limit(20),
    create: (data: Partial<Idea>) => supabase.from('ideas').insert(data).select().single(),
    delete: (id: string) => supabase.from('ideas').delete().eq('id', id),
  },

  // Books
  books: {
    list: () => supabase.from('books').select('*, projects(title, color)').order('created_at', { ascending: false }),
    get: (id: string) => supabase.from('books').select('*, book_chapters(*)').eq('id', id).single(),
    create: (data: Partial<Book>) => supabase.from('books').insert(data).select().single(),
    update: (id: string, data: Partial<Book>) => supabase.from('books').update(data).eq('id', id),
  },

  // Chapters
  chapters: {
    list: (book_id: string) => supabase.from('book_chapters').select('*').eq('book_id', book_id).order('chapter_number'),
    get: (id: string) => supabase.from('book_chapters').select('*').eq('id', id).single(),
    update: (id: string, data: Partial<BookChapter>) => supabase.from('book_chapters').update(data).eq('id', id).select().single(),
    create: (data: Partial<BookChapter>) => supabase.from('book_chapters').insert(data).select().single(),
  },

  // Content
  content: {
    list: (filters?: { type?: string; status?: string }) => {
      let q = supabase.from('content_items').select('*, projects(title, color)').order('created_at', { ascending: false })
      if (filters?.type) q = q.eq('type', filters.type)
      if (filters?.status) q = q.eq('status', filters.status)
      return q
    },
    create: (data: Partial<ContentItem>) => supabase.from('content_items').insert(data).select().single(),
    update: (id: string, data: Partial<ContentItem>) => supabase.from('content_items').update(data).eq('id', id).select().single(),
    delete: (id: string) => supabase.from('content_items').delete().eq('id', id),
  },

  // Affiliate
  affiliate: {
    list: () => supabase.from('affiliate_products').select('*').order('opportunity_score', { ascending: false }),
    create: (data: Partial<AffiliateProduct>) => supabase.from('affiliate_products').insert(data).select().single(),
    update: (id: string, data: Partial<AffiliateProduct>) => supabase.from('affiliate_products').update(data).eq('id', id).select().single(),
    delete: (id: string) => supabase.from('affiliate_products').delete().eq('id', id),
  },

  // Knowledge
  knowledge: {
    list: (search?: string, category?: string) => {
      let q = supabase.from('knowledge_items').select('*').order('created_at', { ascending: false })
      if (category) q = q.eq('category', category)
      if (search) q = q.ilike('title', `%${search}%`)
      return q
    },
    create: (data: Partial<KnowledgeItem>) => supabase.from('knowledge_items').insert(data).select().single(),
    update: (id: string, data: Partial<KnowledgeItem>) => supabase.from('knowledge_items').update(data).eq('id', id),
    delete: (id: string) => supabase.from('knowledge_items').delete().eq('id', id),
  },

  // Revenue
  revenue: {
    list: () => supabase.from('revenue_logs').select('*').order('date', { ascending: false }).limit(50),
    monthTotal: () => {
      const start = new Date(); start.setDate(1)
      return supabase.from('revenue_logs').select('amount').gte('date', start.toISOString().split('T')[0])
    },
    create: (data: Partial<RevenueLog>) => supabase.from('revenue_logs').insert(data).select().single(),
  },

  // Work Log
  worklog: {
    today: () => supabase.from('work_logs').select('*, projects(title)').eq('log_date', new Date().toISOString().split('T')[0]).order('log_time'),
    recent: () => supabase.from('work_logs').select('*, projects(title)').order('log_date', { ascending: false }).order('log_time', { ascending: false }).limit(30),
    create: (data: Partial<WorkLog>) => supabase.from('work_logs').insert(data).select().single(),
  },
}
