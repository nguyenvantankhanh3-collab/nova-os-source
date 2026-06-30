'use client'
import { useEffect, useState, useCallback } from 'react'
import { db, ContentItem } from '@/lib/supabase'
import { Card, PageHeader, Button, Badge, SectionTitle, Input, Select, TextArea, Empty } from '@/components/ui'

const TYPE_OPTS = [
  { value: 'youtube_long', label: 'YouTube Long-form' },
  { value: 'youtube_short', label: 'YouTube Shorts' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'blog', label: 'Blog' },
  { value: 'shorts_script', label: 'Shorts Script' },
  { value: 'facebook', label: 'Facebook' },
]

const STATUS_STEPS = ['idea', 'research', 'outline', 'script', 'review', 'published']
const STATUS_LABELS: Record<string, string> = {
  idea: 'Ý tưởng', research: 'Research', outline: 'Outline',
  script: 'Script', review: 'Review', published: 'Đã đăng',
}

function getPlaceholder(type: string): string {
  if (type === 'tiktok' || type === 'shorts_script') {
    return 'Script format:\nHook (3 giây): ...\nVan de (10 giây): ...\nGiai phap (30 giây): ...\nCTA (5 giây): ...'
  }
  if (type === 'youtube_long') {
    return 'Outline:\n00:00 Hook\n00:30 Gioi thieu\n01:00 Noi dung chinh\n...\n\nScript:\n...'
  }
  return 'Bat dau viet noi dung...'
}

export default function ContentPage() {
  const [items, setItems] = useState<ContentItem[]>([])
  const [selected, setSelected] = useState<ContentItem | null>(null)
  const [body, setBody] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', type: 'youtube_long', platform: '' })

  const load = useCallback(async () => {
    const { data } = await db.content.list()
    if (data) setItems(data as ContentItem[])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const create = async () => {
    if (!form.title.trim()) return
    const { data } = await db.content.create({ title: form.title, type: form.type as ContentItem['type'], status: 'idea', body: '', platform: form.platform || undefined })
    if (data) {
      setItems(prev => [data as ContentItem, ...prev])
      setSelected(data as ContentItem)
      setBody('')
    }
    setForm({ title: '', type: 'youtube_long', platform: '' })
    setShowForm(false)
  }

  const save = async () => {
    if (!selected) return
    setSaving(true)
    const { data } = await db.content.update(selected.id, { body })
    if (data) {
      setItems(prev => prev.map(i => i.id === selected.id ? { ...i, body } : i))
    }
    setSaving(false)
  }

  const advanceStatus = async () => {
    if (!selected) return
    const idx = STATUS_STEPS.indexOf(selected.status)
    if (idx >= STATUS_STEPS.length - 1) return
    const next = STATUS_STEPS[idx + 1] as ContentItem['status']
    const { data } = await db.content.update(selected.id, { status: next, body })
    if (data) {
      setItems(prev => prev.map(i => i.id === selected.id ? { ...i, ...data } : i))
      setSelected(prev => prev ? { ...prev, status: next } : prev)
    }
  }

  const filtered = filter === 'all' ? items : items.filter(i => i.status === filter || i.type === filter)

  if (loading) return <div style={{ padding: 24, color: 'var(--text-muted)' }}>Đang tải...</div>

  return (
    <div style={{ padding: '20px 24px' }}>
      <PageHeader
        title="Content Factory"
        subtitle="YouTube · TikTok · Blog · Shorts"
        action={<Button variant="primary" onClick={() => setShowForm(!showForm)}>+ Nội dung mới</Button>}
      />

      {showForm && (
        <Card style={{ marginBottom: 16, borderColor: 'rgba(6,182,212,0.3)' }}>
          <SectionTitle>Tạo nội dung mới</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 10 }}>
            <Input value={form.title} onChange={v => setForm(f => ({ ...f, title: v }))} placeholder="Tiêu đề / Chủ đề *" />
            <Select value={form.type} onChange={v => setForm(f => ({ ...f, type: v }))} options={TYPE_OPTS} />
            <Input value={form.platform} onChange={v => setForm(f => ({ ...f, platform: v }))} placeholder="Kênh / Platform (tùy chọn)" />
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button onClick={() => setShowForm(false)}>Hủy</Button>
            <Button variant="primary" onClick={create}>Tạo</Button>
          </div>
        </Card>
      )}

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {['all', ...STATUS_STEPS].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{ padding: '5px 12px', borderRadius: 20, border: '1px solid', borderColor: filter === f ? 'var(--accent)' : 'var(--card-border)', background: filter === f ? 'var(--accent-light)' : 'transparent', color: filter === f ? 'var(--accent-hover)' : 'var(--text-muted)', fontSize: 12, cursor: 'pointer', fontWeight: filter === f ? 600 : 400 }}>
            {f === 'all' ? `Tất cả (${items.length})` : STATUS_LABELS[f]}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 16 }}>
        {/* List */}
        <Card style={{ height: 'fit-content' }}>
          {filtered.length === 0 ? (
            <Empty icon="📝" text="Chưa có nội dung nào." />
          ) : (
            filtered.map(item => (
              <div key={item.id} onClick={() => { setSelected(item); setBody(item.body || '') }}
                style={{ padding: '10px 8px', borderRadius: 8, cursor: 'pointer', background: selected?.id === item.id ? 'var(--accent-light)' : 'transparent', marginBottom: 4, borderLeft: `2px solid ${selected?.id === item.id ? 'var(--accent)' : 'transparent'}` }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: selected?.id === item.id ? 'var(--accent-hover)' : 'var(--text-primary)', marginBottom: 5 }}>{item.title}</div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  <Badge label={item.type} />
                  <Badge label={item.status} />
                </div>
              </div>
            ))
          )}
        </Card>

        {/* Editor */}
        <div>
          {!selected ? (
            <Card style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
              <Empty icon="✍️" text="Chọn một nội dung để viết script / outline" />
            </Card>
          ) : (
            <Card>
              {/* Pipeline */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 16, overflowX: 'auto', paddingBottom: 4 }}>
                {STATUS_STEPS.map((step, i) => {
                  const current = step === selected.status
                  const done = STATUS_STEPS.indexOf(selected.status) > i
                  return (
                    <div key={step} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, background: done ? 'rgba(99,102,241,0.15)' : current ? 'var(--accent)' : 'rgba(255,255,255,0.04)', color: done ? 'var(--accent-hover)' : current ? 'white' : 'var(--text-muted)', fontWeight: current ? 600 : 400, whiteSpace: 'nowrap' }}>
                        {done ? '✓ ' : ''}{STATUS_LABELS[step]}
                      </span>
                      {i < STATUS_STEPS.length - 1 && <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>→</span>}
                    </div>
                  )
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>{selected.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                    {selected.platform && `${selected.platform} · `}
                    <Badge label={selected.type} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button size="sm" onClick={save} disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu'}</Button>
                  {selected.status !== 'published' && (
                    <Button size="sm" variant="primary" onClick={advanceStatus}>
                      → {STATUS_LABELS[STATUS_STEPS[STATUS_STEPS.indexOf(selected.status) + 1]] || 'Done'}
                    </Button>
                  )}
                </div>
              </div>

              <TextArea
                value={body}
                onChange={setBody}
                placeholder={getPlaceholder(selected.type)}
                rows={18}
              />
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
