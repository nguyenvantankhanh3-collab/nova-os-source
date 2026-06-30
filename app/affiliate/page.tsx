'use client'
import { useEffect, useState, useCallback } from 'react'
import { db, AffiliateProduct, RevenueLog } from '@/lib/supabase'
import { Card, PageHeader, Button, Badge, MetricCard, SectionTitle, Input, Select, Empty } from '@/components/ui'

const PLATFORM_OPTS = [
  { value: 'shopee', label: 'Shopee' },
  { value: 'lazada', label: 'Lazada' },
  { value: 'tiktok_shop', label: 'TikTok Shop' },
  { value: 'accesstrade', label: 'Accesstrade' },
  { value: 'amazon', label: 'Amazon' },
  { value: 'other', label: 'Khác' },
]

const SCORE_COLOR = (s: number) => s >= 80 ? 'var(--success)' : s >= 60 ? 'var(--warning)' : 'var(--danger)'

export default function AffiliatePage() {
  const [products, setProducts] = useState<AffiliateProduct[]>([])
  const [logs, setLogs] = useState<RevenueLog[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', platform: 'shopee', commission_rate: '', price: '', affiliate_link: '', notes: '' })
  const [newRevenue, setNewRevenue] = useState({ source: 'shopee', amount: '', note: '' })

  const load = useCallback(async () => {
    const [prodRes, logRes] = await Promise.all([db.affiliate.list(), db.revenue.list()])
    if (prodRes.data) setProducts(prodRes.data as AffiliateProduct[])
    if (logRes.data) setLogs(logRes.data as RevenueLog[])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const create = async () => {
    if (!form.name.trim()) return
    const { data } = await db.affiliate.create({
      name: form.name,
      platform: form.platform as AffiliateProduct['platform'],
      commission_rate: form.commission_rate ? parseFloat(form.commission_rate) : undefined,
      price: form.price ? parseInt(form.price) : undefined,
      affiliate_link: form.affiliate_link || undefined,
      notes: form.notes || undefined,
      status: 'research',
      clicks: 0,
      orders: 0,
      revenue: 0,
    })
    if (data) setProducts(prev => [data as AffiliateProduct, ...prev])
    setForm({ name: '', platform: 'shopee', commission_rate: '', price: '', affiliate_link: '', notes: '' })
    setShowForm(false)
  }

  const updateStatus = async (id: string, status: AffiliateProduct['status']) => {
    await db.affiliate.update(id, { status })
    setProducts(prev => prev.map(p => p.id === id ? { ...p, status } : p))
  }

  const addRevenue = async () => {
    if (!newRevenue.amount) return
    const { data } = await db.revenue.create({
      source: newRevenue.source,
      amount: parseInt(newRevenue.amount),
      type: 'affiliate',
      note: newRevenue.note || undefined,
      date: new Date().toISOString().split('T')[0],
    })
    if (data) setLogs(prev => [data as RevenueLog, ...prev])
    setNewRevenue({ source: 'shopee', amount: '', note: '' })
  }

  const totalRevenue = logs.filter(l => l.type === 'affiliate').reduce((s, l) => s + l.amount, 0)
  const monthRevenue = logs.filter(l => {
    const d = new Date(l.date)
    const now = new Date()
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && l.type === 'affiliate'
  }).reduce((s, l) => s + l.amount, 0)

  if (loading) return <div style={{ padding: 24, color: 'var(--text-muted)' }}>Đang tải...</div>

  return (
    <div style={{ padding: '20px 24px' }}>
      <PageHeader
        title="Affiliate Factory"
        subtitle="Shopee · Lazada · TikTok Shop · Accesstrade"
        action={<Button variant="primary" onClick={() => setShowForm(!showForm)}>+ Sản phẩm mới</Button>}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <MetricCard label="Sản phẩm đang theo dõi" value={products.length} />
        <MetricCard label="Đang đăng bán" value={products.filter(p => p.status === 'published').length} sub="Đã có link" />
        <MetricCard label="Doanh thu tháng" value={monthRevenue > 0 ? `${(monthRevenue/1000).toFixed(0)}k` : '0đ'} color={monthRevenue > 0 ? 'var(--success)' : undefined} />
        <MetricCard label="Tổng doanh thu" value={totalRevenue > 0 ? `${(totalRevenue/1000000).toFixed(1)}tr` : '0đ'} />
      </div>

      {showForm && (
        <Card style={{ marginBottom: 20, borderColor: 'rgba(34,197,94,0.3)' }}>
          <SectionTitle>Thêm sản phẩm mới</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
            <Input value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} placeholder="Tên sản phẩm *" />
            <Select value={form.platform} onChange={v => setForm(f => ({ ...f, platform: v }))} options={PLATFORM_OPTS} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 10 }}>
            <Input value={form.commission_rate} onChange={v => setForm(f => ({ ...f, commission_rate: v }))} placeholder="Hoa hồng % (vd: 8)" type="number" />
            <Input value={form.price} onChange={v => setForm(f => ({ ...f, price: v }))} placeholder="Giá (VNĐ)" type="number" />
            <Input value={form.affiliate_link} onChange={v => setForm(f => ({ ...f, affiliate_link: v }))} placeholder="Link affiliate" />
          </div>
          <Input value={form.notes} onChange={v => setForm(f => ({ ...f, notes: v }))} placeholder="Ghi chú..." style={{ marginBottom: 10 }} />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button onClick={() => setShowForm(false)}>Hủy</Button>
            <Button variant="primary" onClick={create}>Thêm sản phẩm</Button>
          </div>
        </Card>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
        {/* Products table */}
        <Card>
          <SectionTitle>Danh sách sản phẩm</SectionTitle>
          {products.length === 0 ? (
            <Empty icon="🛒" text="Chưa có sản phẩm. Thêm sản phẩm để bắt đầu!" />
          ) : (
            <div>
              {/* Header */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 100px 80px 70px 130px', gap: 8, padding: '6px 0', borderBottom: '1px solid var(--card-border)', fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                <span>Sản phẩm</span><span>Platform</span><span>Hoa hồng</span><span>Score</span><span>Trạng thái</span>
              </div>
              {products.map(p => (
                <div key={p.id} style={{ display: 'grid', gridTemplateColumns: '2fr 100px 80px 70px 130px', gap: 8, padding: '10px 0', borderBottom: '1px solid var(--card-border)', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 2 }}>{p.name}</div>
                    {p.price && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.price.toLocaleString()}đ</div>}
                    {p.notes && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{p.notes}</div>}
                  </div>
                  <Badge label={p.platform} />
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {p.commission_rate ? `${p.commission_rate}%` : '–'}
                  </span>
                  <span style={{ fontSize: 16, fontWeight: 700, color: p.opportunity_score ? SCORE_COLOR(p.opportunity_score) : 'var(--text-muted)' }}>
                    {p.opportunity_score ?? '–'}
                  </span>
                  <Select
                    value={p.status}
                    onChange={v => updateStatus(p.id, v as AffiliateProduct['status'])}
                    options={[
                      { value: 'research', label: 'Research' },
                      { value: 'scripting', label: 'Scripting' },
                      { value: 'published', label: 'Published' },
                      { value: 'paused', label: 'Paused' },
                    ]}
                    style={{ fontSize: 11, padding: '4px 8px' }}
                  />
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Revenue log */}
        <div>
          <Card>
            <SectionTitle>💰 Ghi doanh thu</SectionTitle>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
              <Select value={newRevenue.source} onChange={v => setNewRevenue(r => ({ ...r, source: v }))} options={PLATFORM_OPTS} />
              <Input value={newRevenue.amount} onChange={v => setNewRevenue(r => ({ ...r, amount: v }))} placeholder="Số tiền (VNĐ)" type="number" />
              <Input value={newRevenue.note} onChange={v => setNewRevenue(r => ({ ...r, note: v }))} placeholder="Ghi chú (tùy chọn)" />
              <Button variant="primary" onClick={addRevenue}>+ Ghi nhận</Button>
            </div>
            {logs.length === 0 ? (
              <Empty icon="💰" text="Chưa có doanh thu. Bắt đầu đăng video!" />
            ) : (
              <div>
                {logs.slice(0, 10).map(log => (
                  <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid var(--card-border)', fontSize: 12 }}>
                    <div>
                      <Badge label={log.source} />
                      {log.note && <span style={{ marginLeft: 6, color: 'var(--text-muted)' }}>{log.note}</span>}
                    </div>
                    <span style={{ fontWeight: 600, color: 'var(--success)' }}>+{log.amount.toLocaleString()}đ</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
