'use client'
import { useEffect, useState, useCallback } from 'react'
import { db, Task, Idea, WorkLog } from '@/lib/supabase'
import { Card, MetricCard, Button, Input, Badge, SectionTitle, Empty } from '@/components/ui'

export default function TodayPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [logs, setLogs] = useState<WorkLog[]>([])
  const [newTask, setNewTask] = useState('')
  const [newIdea, setNewIdea] = useState('')
  const [newLog, setNewLog] = useState('')
  const [loading, setLoading] = useState(true)
  const [monthRevenue, setMonthRevenue] = useState(0)

  const today = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })

  const load = useCallback(async () => {
    setLoading(true)
    const [tasksRes, ideasRes, logsRes, revRes] = await Promise.all([
      db.tasks.today(),
      db.ideas.list(),
      db.worklog.today(),
      db.revenue.monthTotal(),
    ])
    if (tasksRes.data) setTasks(tasksRes.data as Task[])
    if (ideasRes.data) setIdeas(ideasRes.data as Idea[])
    if (logsRes.data) setLogs(logsRes.data as WorkLog[])
    if (revRes.data) {
      const total = (revRes.data as { amount: number }[]).reduce((sum, r) => sum + (r.amount || 0), 0)
      setMonthRevenue(total)
    }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const toggleTask = async (task: Task) => {
    await db.tasks.toggle(task.id, !task.done)
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, done: !t.done } : t))
  }

  const addTask = async () => {
    if (!newTask.trim()) return
    const { data } = await db.tasks.create({ title: newTask.trim(), done: false, priority: 'medium' })
    if (data) setTasks(prev => [data as Task, ...prev])
    setNewTask('')
  }

  const addIdea = async () => {
    if (!newIdea.trim()) return
    const { data } = await db.ideas.create({ title: newIdea.trim() })
    if (data) setIdeas(prev => [data as Idea, ...prev])
    setNewIdea('')
  }

  const addLog = async () => {
    if (!newLog.trim()) return
    const { data } = await db.worklog.create({
      description: newLog.trim(),
      log_date: new Date().toISOString().split('T')[0],
      log_time: new Date().toTimeString().slice(0, 8),
    })
    if (data) setLogs(prev => [...prev, data as WorkLog])
    setNewLog('')
  }

  const doneTasks = tasks.filter(t => t.done).length
  const pendingTasks = tasks.filter(t => !t.done).length

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: 'var(--text-muted)' }}>
      Đang tải...
    </div>
  )

  return (
    <div style={{ padding: '20px 24px', maxWidth: 1200 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>Chào anh Khanh 👋</h1>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{today}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        <MetricCard label="Việc đang chờ" value={pendingTasks} sub={`${doneTasks} đã xong hôm nay`} />
        <MetricCard label="Ý tưởng mới" value={ideas.length} sub="Chưa phân loại" />
        <MetricCard label="Logs hôm nay" value={logs.length} sub="Hoạt động ghi lại" />
        <MetricCard label="Doanh thu tháng" value={monthRevenue > 0 ? `${(monthRevenue/1000000).toFixed(1)}tr` : '0đ'} sub="Tất cả nguồn" color={monthRevenue > 0 ? 'var(--success)' : undefined} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card>
          <SectionTitle>🎯 Nhiệm vụ hôm nay</SectionTitle>
          <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
            <Input value={newTask} onChange={setNewTask} placeholder="Thêm nhiệm vụ..." onKeyDown={e => e.key === 'Enter' && addTask()} />
            <Button variant="primary" onClick={addTask}>+</Button>
          </div>
          {tasks.length === 0 ? <Empty icon="✓" text="Thêm việc cần làm hôm nay." /> : (
            <div>
              {tasks.filter(t => !t.done).map(task => <TaskRow key={task.id} task={task} onToggle={toggleTask} />)}
              {tasks.some(t => t.done) && (
                <>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', margin: '10px 0 6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Đã xong</div>
                  {tasks.filter(t => t.done).map(task => <TaskRow key={task.id} task={task} onToggle={toggleTask} />)}
                </>
              )}
            </div>
          )}
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            <SectionTitle>💡 Idea Inbox</SectionTitle>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <Input value={newIdea} onChange={setNewIdea} placeholder="Ghi ý tưởng ngay..." onKeyDown={e => e.key === 'Enter' && addIdea()} />
              <Button variant="primary" onClick={addIdea}>+</Button>
            </div>
            {ideas.length === 0 ? <Empty icon="💭" text="Chưa có ý tưởng nào." /> : (
              <div>
                {ideas.slice(0, 5).map(idea => (
                  <div key={idea.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '7px 0', borderBottom: '1px solid var(--card-border)', fontSize: 13, color: 'var(--text-secondary)' }}>
                    <span style={{ color: 'var(--text-muted)', marginTop: 1 }}>◦</span>
                    <span style={{ flex: 1 }}>{idea.title}</span>
                    {idea.routed_to && <Badge label={idea.routed_to} />}
                  </div>
                ))}
                {ideas.length > 5 && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>+{ideas.length - 5} ý tưởng khác</div>}
              </div>
            )}
          </Card>

          <Card>
            <SectionTitle>📋 Work Log hôm nay</SectionTitle>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <Input value={newLog} onChange={setNewLog} placeholder="Vừa làm gì? Ghi lại..." onKeyDown={e => e.key === 'Enter' && addLog()} />
              <Button variant="primary" onClick={addLog}>+</Button>
            </div>
            {logs.length === 0 ? <Empty icon="📝" text="Chưa có hoạt động nào hôm nay." /> : (
              <div>
                {logs.map(log => (
                  <div key={log.id} style={{ display: 'flex', gap: 10, padding: '6px 0', borderBottom: '1px solid var(--card-border)', fontSize: 12 }}>
                    <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>{(log.log_time as string)?.slice(0, 5)}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{log.description}</span>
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

function TaskRow({ task, onToggle }: { task: Task; onToggle: (t: Task) => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--card-border)' }}>
      <button onClick={() => onToggle(task)} style={{ width: 18, height: 18, borderRadius: 4, border: `1.5px solid ${task.done ? 'var(--accent)' : 'var(--text-muted)'}`, background: task.done ? 'var(--accent)' : 'transparent', cursor: 'pointer', flexShrink: 0, marginTop: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: 'white' }}>
        {task.done && '✓'}
      </button>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, color: task.done ? 'var(--text-muted)' : 'var(--text-primary)', textDecoration: task.done ? 'line-through' : 'none' }}>{task.title}</div>
        <div style={{ display: 'flex', gap: 6, marginTop: 3 }}>
          {task.tag && <Badge label={task.tag.toLowerCase()} />}
          {task.priority === 'high' && !task.done && <Badge label="high" />}
        </div>
      </div>
    </div>
  )
}
