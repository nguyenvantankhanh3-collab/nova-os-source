'use client'
import { useEffect, useState, useCallback } from 'react'
import { db, RevenueLog } from '@/lib/supabase'
import { Card, PageHeader, Button, Badge, MetricCard, SectionTitle, Input, Select, Empty } from '@/components/ui'

const SOURCE_OPTS = [
  { value: 'shopee', label: 'Shopee' },
  { value: 'lazada', label: 'Lazada' },
  { value: 'tiktok_shop', label: 'TikTok Shop' },
  { value: 'accesstrade', label: 'Accesstrade' },
  { value: 'amazon', label: 'Amazon' },
  { value: 'youtube', label: 'YouTube AdSense' },
  { value: 'hr_consulting', label: 'HR Consulting' },
  { value: 'novacenter', label: 'NovaCenter' },
  { value: 'other', label: 'Khác' },
]

const TYPE_OPTS = [
  { value: 'affiliate', label: 'Affiliate' },
  { value: 'adsense', label: 'AdSense' },
  { value: 'consulting', label: 'Tư vấn' },
  { value: 'course', label: 'Khóa học' },
  { value: 'book', label: 'Sách' },
  { value: 'other', label: 'Khác' },
]

export default function RevenuePage() {
  const [logs, setLogs] = useState<RevenueLog[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ source: 'shopee', type: 'affiliate', amount: '', note: '' })

  const load = useCallback(async () => {
    const { data } = await db.revenue.list()
    if (data) setLogs(data as RevenueLog[])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const create = async () => {
    if (!form.amount) return
    const { data } = await db.revenue.create({
      source: form.source,
      type: form.type as RevenueLog['type'],
      amount: parseInt(form.amount),
      note: form.note || undefined,
      date: new Date().toISOString().split('T')[0],
    })
    if (data) setLogs(prev => [data as RevenueLog, ...prev])
    setForm({ source: 'shopee', type: 'affiliate', amount: '', note: '' })
    setShowForm(false)
  }

  const now = new Date()
  const thisMonth = logs.filter(l => {
    const d = new Date(l.date)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })
  const monthTotal = thisMonth.reduce((s, l) => s + l.amount, 0)
  const allTimeTotal = logs.reduce((s, l) => s + l.amount, 0)

  const bySource = logs.reduce((acc, l) => {
    acc[l.source] = (acc[l.source] || 0) + l.amount
    return acc
  }, {} as Record<string, number>)
  const topSources = Object.entries(bySource).sort(([, a], [, b]) => b - a)

  if (loading) return <div style={{ padding: 24, color: 'var(--text-muted)' }}>Đang tải...</div>

  return (
    <div style={{ padding: '20px 24px' }}>
      <PageHeader
        title="Revenue"
        subtitle="Tất cả nguồn doanh thu trong một nơi"
        action={<Button variant="primary" onClick={() => setShowForm(!showForm)}>+ Ghi doanh thu</Button>}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <MetricCard label="Tháng này" value={monthTotal > 0 ? `${(monthTotal/1000000).toFixed(1)}tr` : '0đ'} sub={`${thisMonth.length} giao dịch`} color={monthTotal > 0 ? 'var(--success)' : undefined} />
        <MetricCard label="Tổng tất cả thời gian" value={allTimeTotal > 0 ? `${(allTimeTotal/1000000).toFixed(1)}tr` : '0đ'} sub={`${logs.length} giao dịch`} />
        <MetricCard label="Mục tiêu tháng" value="5tr" sub="Affiliate + HR" />
        <MetricCard label="Còn thiếu" value={monthTotal < 5000000 ? `${((5000000-monthTotal)/1000000).toFixed(1)}tr` : '✓ Đạt'} color={monthTotal >= 5000000 ? 'var(--success)' : 'var(--warning)'} />
      </div>

      {showForm && (
        <Card style={{ marginBottom: 20, borderColor: 'rgba(34,197,94,0.3)' }}>
          <SectionTitle>Ghi nhận doanh thu</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 10 }}>
            <Select value={form.source} onChange={v => setForm(f => ({ ...f, source: v }))} options={SOURCE_OPTS} />
            <Select value={form.type} onChange={v => setForm(f => ({ ...f, type: v }))} options={TYPE_OPTS} />
            <Input value={form.amount} onChange={v => setForm(f => ({ ...f, amount: v }))} placeholder="Số tiền (VNĐ) *" type="number" />
          </div>
          <Input value={form.note} onChange={v => setForm(f => ({ ...f, note: v }))} placeholder="Ghi chú..." style={{ marginBottom: 10 }} />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button onClick={() => setShowForm(false)}>Hủy</Button>
            <Button variant="primary" onClick={create}>Ghi nhận</Button>
          </div>
        </Card>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
        {/* Transaction list */}
        <Card>
          <SectionTitle>Lịch sử giao dịch</SectionTitle>
          {logs.length === 0 ? (
            <Empty icon="💰" text="Chưa có doanh thu nào. Ghi nhận giao dịch đầu tiên!" />
          ) : (
            logs.map(log => (
              <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--card-border)' }}>
                <div>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 4 }}>
                    <Badge label={log.source} />
                    <Badge label={log.type} />
                  </div>
                  {log.note && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{log.note}</div>}
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{new Date(log.date).toLocaleDateString('vi-VN')}</div>
                </div>
                <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--success)' }}>+{log.amount.toLocaleString()}đ</span>
              </div>
            ))
          )}
        </Card>

        {/* Sources breakdown */}
        <Card>
          <SectionTitle>Theo nguồn</SectionTitle>
          {topSources.length === 0 ? (
            <Empty icon="📊" text="Chưa có dữ liệu" />
          ) : (
            topSources.map(([source, total]) => (
              <div key={source} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Badge label={source} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{total.toLocaleString()}đ</span>
                </div>
                <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${(total / allTimeTotal) * 100}%`, background: 'var(--accent)', borderRadius: 2 }} />
                </div>
              </div>
            ))
          )}
        </Card>
      </div>
    </div>
  )
}
