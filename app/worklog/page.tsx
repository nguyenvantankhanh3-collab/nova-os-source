'use client'
import { useEffect, useState, useCallback } from 'react'
import { db, WorkLog } from '@/lib/supabase'
import { Card, PageHeader, Button, Input, SectionTitle, Empty } from '@/components/ui'

export default function WorkLogPage() {
  const [logs, setLogs] = useState<WorkLog[]>([])
  const [loading, setLoading] = useState(true)
  const [newLog, setNewLog] = useState('')

  const load = useCallback(async () => {
    const { data } = await db.worklog.recent()
    if (data) setLogs(data as WorkLog[])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const addLog = async () => {
    if (!newLog.trim()) return
    const { data } = await db.worklog.create({
      description: newLog.trim(),
      log_date: new Date().toISOString().split('T')[0],
      log_time: new Date().toTimeString().slice(0, 8),
    })
    if (data) setLogs(prev => [data as WorkLog, ...prev])
    setNewLog('')
  }

  // Group by date
  const grouped = logs.reduce((acc, log) => {
    const d = log.log_date
    if (!acc[d]) acc[d] = []
    acc[d].push(log)
    return acc
  }, {} as Record<string, WorkLog[]>)

  const formatDate = (d: string) => {
    const date = new Date(d + 'T00:00:00')
    const today = new Date()
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1)
    if (d === today.toISOString().split('T')[0]) return 'Hôm nay'
    if (d === yesterday.toISOString().split('T')[0]) return 'Hôm qua'
    return date.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })
  }

  if (loading) return <div style={{ padding: 24, color: 'var(--text-muted)' }}>Đang tải...</div>

  return (
    <div style={{ padding: '20px 24px', maxWidth: 800 }}>
      <PageHeader title="Work Log" subtitle="Lịch sử hoạt động – có thể tra cứu nhiều năm" />

      <Card style={{ marginBottom: 20 }}>
        <SectionTitle>📋 Ghi lại ngay</SectionTitle>
        <div style={{ display: 'flex', gap: 8 }}>
          <Input value={newLog} onChange={setNewLog} placeholder="Vừa làm gì? Kết quả ra sao?" onKeyDown={e => e.key === 'Enter' && addLog()} style={{ flex: 1 }} />
          <Button variant="primary" onClick={addLog}>+ Ghi</Button>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
          Ví dụ: "Hoàn thành chương 3 sách Siêu Trí Nhớ – 2,400 từ" · "Đăng 3 TikTok Shopee – đã set affiliate link"
        </div>
      </Card>

      {Object.keys(grouped).length === 0 ? (
        <Empty icon="📋" text="Chưa có hoạt động nào. Bắt đầu ghi lại công việc!" />
      ) : (
        Object.entries(grouped)
          .sort(([a], [b]) => b.localeCompare(a))
          .map(([date, dayLogs]) => (
            <div key={date} style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 10 }}>
                {formatDate(date)} · {dayLogs.length} hoạt động
              </div>
              <Card>
                {dayLogs.map((log, i) => (
                  <div key={log.id} style={{ display: 'flex', gap: 14, padding: '9px 0', borderBottom: i < dayLogs.length - 1 ? '1px solid var(--card-border)' : 'none', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', flexShrink: 0, fontVariantNumeric: 'tabular-nums', minWidth: 40 }}>
                      {(log.log_time as string)?.slice(0, 5)}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 2 }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0 }} />
                    </div>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{log.description}</span>
                  </div>
                ))}
              </Card>
            </div>
          ))
      )}
    </div>
  )
}
