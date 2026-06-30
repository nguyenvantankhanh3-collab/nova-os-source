'use client'
import { useEffect, useState, useCallback } from 'react'
import { db, KnowledgeItem } from '@/lib/supabase'
import { Card, PageHeader, Button, Badge, SectionTitle, Input, Select, TextArea, Empty } from '@/components/ui'

const CAT_OPTS = [
  { value: 'hr', label: 'HR' }, { value: 'english', label: 'Tiếng Anh' },
  { value: 'book', label: 'Sách' }, { value: 'prompt', label: 'AI Prompt' },
  { value: 'sop', label: 'SOP' }, { value: 'lesson', label: 'Bài học' },
  { value: 'ai', label: 'AI/Tech' }, { value: 'affiliate', label: 'Affiliate' },
  { value: 'general', label: 'Chung' },
]

export default function KnowledgePage() {
  const [items, setItems] = useState<KnowledgeItem[]>([])
  const [selected, setSelected] = useState<KnowledgeItem | null>(null)
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(false)
  const [body, setBody] = useState('')
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ title: '', category: 'general', body: '', tags: '', source: '' })

  const load = useCallback(async () => {
    const { data } = await db.knowledge.list(search || undefined, catFilter !== 'all' ? catFilter : undefined)
    if (data) setItems(data as KnowledgeItem[])
    setLoading(false)
  }, [search, catFilter])

  useEffect(() => { load() }, [load])

  const create = async () => {
    if (!form.title.trim() || !form.body.trim()) return
    const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean)
    const { data } = await db.knowledge.create({ ...form, category: form.category as KnowledgeItem['category'], tags, source: form.source || undefined })
    if (data) { setItems(prev => [data as KnowledgeItem, ...prev]); setSelected(data as KnowledgeItem); setBody(data.body) }
    setForm({ title: '', category: 'general', body: '', tags: '', source: '' })
    setShowForm(false)
  }

  const saveEdit = async () => {
    if (!selected) return
    setSaving(true)
    await db.knowledge.update(selected.id, { body })
    setItems(prev => prev.map(i => i.id === selected.id ? { ...i, body } : i))
    setSelected(prev => prev ? { ...prev, body } : prev)
    setEditing(false)
    setSaving(false)
  }

  const filtered = items.filter(i => {
    const matchSearch = !search || i.title.toLowerCase().includes(search.toLowerCase()) || i.body.toLowerCase().includes(search.toLowerCase())
    const matchCat = catFilter === 'all' || i.category === catFilter
    return matchSearch && matchCat
  })

  if (loading) return <div style={{ padding: 24, color: 'var(--text-muted)' }}>Đang tải...</div>

  return (
    <div style={{ padding: '20px 24px' }}>
      <PageHeader
        title="Knowledge Vault"
        subtitle="Bộ não thứ hai – HR · Tiếng Anh · Prompt · SOP · Bài học"
        action={<Button variant="primary" onClick={() => setShowForm(!showForm)}>+ Ghi chú mới</Button>}
      />

      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <Input value={search} onChange={setSearch} placeholder="🔍 Tìm kiến thức, SOP, prompt..." style={{ flex: 1 }} />
        <Select value={catFilter} onChange={setCatFilter} options={[{ value: 'all', label: 'Tất cả' }, ...CAT_OPTS]} style={{ width: 160 }} />
      </div>

      {showForm && (
        <Card style={{ marginBottom: 16, borderColor: 'rgba(99,102,241,0.3)' }}>
          <SectionTitle>Ghi chú mới</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 10 }}>
            <Input value={form.title} onChange={v => setForm(f => ({ ...f, title: v }))} placeholder="Tiêu đề *" />
            <Select value={form.category} onChange={v => setForm(f => ({ ...f, category: v }))} options={CAT_OPTS} />
            <Input value={form.source} onChange={v => setForm(f => ({ ...f, source: v }))} placeholder="Nguồn (sách, URL...)" />
          </div>
          <TextArea value={form.body} onChange={v => setForm(f => ({ ...f, body: v }))} placeholder="Nội dung kiến thức *" rows={6} style={{ marginBottom: 10 }} />
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
            <Input value={form.tags} onChange={v => setForm(f => ({ ...f, tags: v }))} placeholder="Tags (phân cách bởi dấu phẩy): hr, prompt, tiktok" />
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button onClick={() => setShowForm(false)}>Hủy</Button>
            <Button variant="primary" onClick={create}>Lưu vào Vault</Button>
          </div>
        </Card>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 16 }}>
        {/* List */}
        <Card style={{ height: 'fit-content', maxHeight: '75vh', overflowY: 'auto' }}>
          <SectionTitle>{filtered.length} ghi chú</SectionTitle>
          {filtered.length === 0 ? (
            <Empty icon="🧠" text="Không tìm thấy. Thêm kiến thức mới!" />
          ) : (
            filtered.map(item => (
              <div key={item.id} onClick={() => { setSelected(item); setBody(item.body); setEditing(false) }}
                style={{ padding: '9px 8px', borderRadius: 8, cursor: 'pointer', background: selected?.id === item.id ? 'var(--accent-light)' : 'transparent', marginBottom: 2 }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: selected?.id === item.id ? 'var(--accent-hover)' : 'var(--text-primary)', marginBottom: 4 }}>{item.title}</div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  <Badge label={item.category} />
                  {item.tags?.slice(0, 2).map(t => (
                    <span key={t} style={{ fontSize: 9, padding: '1px 5px', borderRadius: 10, background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>{t}</span>
                  ))}
                </div>
              </div>
            ))
          )}
        </Card>

        {/* Detail */}
        <div>
          {!selected ? (
            <Card style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
              <Empty icon="◈" text="Chọn một ghi chú để đọc hoặc chỉnh sửa" />
            </Card>
          ) : (
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>{selected.title}</h2>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <Badge label={selected.category} />
                    {selected.tags?.map(t => <span key={t} style={{ fontSize: 10, padding: '2px 6px', borderRadius: 10, background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>{t}</span>)}
                    {selected.source && <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>📌 {selected.source}</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {editing ? (
                    <>
                      <Button size="sm" onClick={() => { setEditing(false); setBody(selected.body) }}>Hủy</Button>
                      <Button size="sm" variant="primary" onClick={saveEdit} disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu'}</Button>
                    </>
                  ) : (
                    <Button size="sm" onClick={() => setEditing(true)}>Chỉnh sửa</Button>
                  )}
                </div>
              </div>
              {editing ? (
                <TextArea value={body} onChange={setBody} rows={20} />
              ) : (
                <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.8, whiteSpace: 'pre-wrap', maxHeight: 500, overflowY: 'auto' }}>
                  {selected.body}
                </div>
              )}
              <div style={{ marginTop: 12, fontSize: 11, color: 'var(--text-muted)' }}>
                Cập nhật: {new Date(selected.updated_at).toLocaleDateString('vi-VN')}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
