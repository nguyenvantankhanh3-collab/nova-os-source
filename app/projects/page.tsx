'use client'
import { useEffect, useState, useCallback } from 'react'
import { db, Project } from '@/lib/supabase'
import { Card, PageHeader, Button, Badge, ProgressBar, Input, Select, SectionTitle, Empty } from '@/components/ui'

const TYPE_OPTS = [
  { value: 'book', label: 'Sách' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'blog', label: 'Blog' },
  { value: 'affiliate', label: 'Affiliate' },
  { value: 'hr', label: 'HR Consulting' },
  { value: 'novacenter', label: 'NovaCenter' },
  { value: 'other', label: 'Khác' },
]

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', type: 'book', color: '#6366f1' })

  const load = useCallback(async () => {
    const { data } = await db.projects.list()
    if (data) setProjects(data as Project[])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const create = async () => {
    if (!form.title.trim()) return
    const { data } = await db.projects.create({ ...form, status: 'active', progress: 0 } as Partial<Project>)
    if (data) setProjects(prev => [data as Project, ...prev])
    setForm({ title: '', description: '', type: 'book', color: '#6366f1' })
    setShowForm(false)
  }

  const updateProgress = async (id: string, progress: number) => {
    await db.projects.update(id, { progress })
    setProjects(prev => prev.map(p => p.id === id ? { ...p, progress } : p))
  }

  if (loading) return <div style={{ padding: 24, color: 'var(--text-muted)' }}>Đang tải...</div>

  const active = projects.filter(p => p.status === 'active')
  const others = projects.filter(p => p.status !== 'active')

  return (
    <div style={{ padding: '20px 24px' }}>
      <PageHeader
        title="Project Center"
        subtitle={`${active.length} dự án đang chạy`}
        action={<Button variant="primary" onClick={() => setShowForm(!showForm)}>+ Dự án mới</Button>}
      />

      {showForm && (
        <Card style={{ marginBottom: 20, borderColor: 'rgba(99,102,241,0.3)' }}>
          <SectionTitle>Tạo dự án mới</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
            <Input value={form.title} onChange={v => setForm(f => ({ ...f, title: v }))} placeholder="Tên dự án *" />
            <Select value={form.type} onChange={v => setForm(f => ({ ...f, type: v }))} options={TYPE_OPTS} />
          </div>
          <Input value={form.description} onChange={v => setForm(f => ({ ...f, description: v }))} placeholder="Mô tả ngắn..." style={{ marginBottom: 10 }} />
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Màu:</span>
            {['#6366f1','#ef4444','#22c55e','#f59e0b','#06b6d4','#ec4899'].map(c => (
              <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))} style={{ width: 22, height: 22, borderRadius: '50%', background: c, border: form.color === c ? '2px solid white' : '2px solid transparent', cursor: 'pointer' }} />
            ))}
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <Button onClick={() => setShowForm(false)}>Hủy</Button>
              <Button variant="primary" onClick={create}>Tạo dự án</Button>
            </div>
          </div>
        </Card>
      )}

      {active.length === 0 ? (
        <Empty icon="◫" text="Chưa có dự án nào. Tạo dự án đầu tiên!" />
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
            {active.map(p => <ProjectCard key={p.id} project={p} onProgressUpdate={updateProgress} />)}
          </div>
          {others.length > 0 && (
            <>
              <SectionTitle>Khác</SectionTitle>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                {others.map(p => <ProjectCard key={p.id} project={p} onProgressUpdate={updateProgress} />)}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}

function ProjectCard({ project: p, onProgressUpdate }: { project: Project; onProgressUpdate: (id: string, v: number) => void }) {
  return (
    <Card style={{ cursor: 'pointer' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <div style={{ width: 36, height: 36, borderRadius: 8, background: p.color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, border: `1px solid ${p.color}33` }}>
          {p.type === 'book' ? '📚' : p.type === 'youtube' ? '▶' : p.type === 'tiktok' ? '♪' : p.type === 'affiliate' ? '🛒' : p.type === 'hr' ? '👥' : p.type === 'novacenter' ? '🎓' : '◼'}
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{p.title}</div>
          <div style={{ marginTop: 3 }}><Badge label={p.type} /></div>
        </div>
        <div style={{ marginLeft: 'auto' }}><Badge label={p.status} /></div>
      </div>
      {p.description && <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>{p.description}</p>}
      <ProgressBar value={p.progress} color={p.color} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.progress}% hoàn thành</span>
        <div style={{ display: 'flex', gap: 4 }}>
          {[0,25,50,75,100].map(v => (
            <button key={v} onClick={() => onProgressUpdate(p.id, v)} style={{ fontSize: 10, padding: '2px 5px', borderRadius: 4, border: '1px solid var(--card-border)', background: p.progress >= v ? p.color + '33' : 'transparent', color: p.progress >= v ? p.color : 'var(--text-muted)', cursor: 'pointer' }}>{v}%</button>
          ))}
        </div>
      </div>
    </Card>
  )
}
