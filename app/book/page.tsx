'use client'
import { useEffect, useState, useCallback } from 'react'
import { db, Book, BookChapter } from '@/lib/supabase'
import { Card, PageHeader, Button, Badge, ProgressBar, SectionTitle, TextArea, Empty } from '@/components/ui'

const STATUS_LABEL: Record<string, string> = { todo: 'Chưa viết', writing: 'Đang viết', done: 'Hoàn thành' }

export default function BookPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const [chapters, setChapters] = useState<BookChapter[]>([])
  const [selectedChapter, setSelectedChapter] = useState<BookChapter | null>(null)
  const [body, setBody] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const { data } = await db.books.list()
    if (data) {
      setBooks(data as Book[])
      if (data.length > 0 && !selectedBook) {
        const book = data[0] as Book
        setSelectedBook(book)
        loadChapters(book.id)
      }
    }
    setLoading(false)
  }, [selectedBook])

  const loadChapters = async (bookId: string) => {
    const { data } = await db.chapters.list(bookId)
    if (data) setChapters(data as BookChapter[])
  }

  useEffect(() => { load() }, [load])

  const selectChapter = (ch: BookChapter) => {
    setSelectedChapter(ch)
    setBody(ch.body || '')
  }

  const saveChapter = async () => {
    if (!selectedChapter) return
    setSaving(true)
    const wordCount = body.trim().split(/\s+/).filter(Boolean).length
    const { data } = await db.chapters.update(selectedChapter.id, {
      body,
      word_count: wordCount,
      status: body.trim().length > 100 ? 'writing' : 'todo',
    })
    if (data) {
      setChapters(prev => prev.map(c => c.id === selectedChapter.id ? { ...c, ...data } : c))
      setSelectedChapter(prev => prev ? { ...prev, ...data } : prev)
    }
    setSaving(false)
  }

  const markDone = async () => {
    if (!selectedChapter) return
    const wordCount = body.trim().split(/\s+/).filter(Boolean).length
    await db.chapters.update(selectedChapter.id, { body, word_count: wordCount, status: 'done' })
    setChapters(prev => prev.map(c => c.id === selectedChapter.id ? { ...c, body, word_count: wordCount, status: 'done' } : c))
    setSelectedChapter(prev => prev ? { ...prev, status: 'done' } : prev)
  }

  const wordCount = body.trim().split(/\s+/).filter(Boolean).length
  const totalWords = chapters.reduce((s, c) => s + (c.word_count || 0), 0)
  const progress = selectedBook ? Math.round((totalWords / selectedBook.target_words) * 100) : 0

  if (loading) return <div style={{ padding: 24, color: 'var(--text-muted)' }}>Đang tải...</div>

  return (
    <div style={{ padding: '20px 24px' }}>
      <PageHeader title="Book Factory" subtitle="Viết sách theo chương, lưu tự động" />

      {/* Book selector */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, overflowX: 'auto', paddingBottom: 4 }}>
        {books.map(b => (
          <button key={b.id} onClick={() => { setSelectedBook(b); setSelectedChapter(null); setBody(''); loadChapters(b.id) }}
            style={{ padding: '8px 14px', borderRadius: 8, border: `1px solid ${selectedBook?.id === b.id ? 'var(--accent)' : 'var(--card-border)'}`, background: selectedBook?.id === b.id ? 'var(--accent-light)' : 'transparent', color: selectedBook?.id === b.id ? 'var(--accent-hover)' : 'var(--text-secondary)', cursor: 'pointer', fontSize: 13, fontWeight: selectedBook?.id === b.id ? 600 : 400, whiteSpace: 'nowrap' }}>
            {b.title}
          </button>
        ))}
      </div>

      {!selectedBook ? (
        <Empty icon="📚" text="Chưa có sách nào. Tạo sách đầu tiên!" />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 16 }}>
          {/* Chapter list */}
          <div>
            <Card style={{ marginBottom: 12 }}>
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{selectedBook.title}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>{totalWords.toLocaleString()} / {selectedBook.target_words.toLocaleString()} từ</div>
                <ProgressBar value={Math.min(progress, 100)} />
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{Math.min(progress, 100)}% hoàn thành</div>
              </div>
            </Card>

            <Card>
              <SectionTitle>Các chương</SectionTitle>
              {chapters.map(ch => (
                <div key={ch.id} onClick={() => selectChapter(ch)}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 8px', borderRadius: 8, cursor: 'pointer', background: selectedChapter?.id === ch.id ? 'var(--accent-light)' : 'transparent', marginBottom: 2 }}>
                  <div style={{ width: 22, height: 22, borderRadius: '50%', background: ch.status === 'done' ? 'var(--accent)' : ch.status === 'writing' ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 600, color: ch.status === 'done' ? 'white' : 'var(--text-muted)', flexShrink: 0 }}>
                    {ch.status === 'done' ? '✓' : ch.chapter_number}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: selectedChapter?.id === ch.id ? 'var(--accent-hover)' : 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ch.title}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>{ch.word_count > 0 ? `${ch.word_count} từ` : STATUS_LABEL[ch.status]}</div>
                  </div>
                </div>
              ))}
            </Card>
          </div>

          {/* Editor */}
          <div>
            {!selectedChapter ? (
              <Card style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
                <Empty icon="✍️" text="Chọn một chương để bắt đầu viết" />
              </Card>
            ) : (
              <Card>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>Chương {selectedChapter.chapter_number}: {selectedChapter.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      {wordCount} từ đang soạn · <Badge label={selectedChapter.status} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button size="sm" onClick={saveChapter} disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu bản thảo'}</Button>
                    <Button size="sm" variant="primary" onClick={markDone}>✓ Hoàn thành</Button>
                  </div>
                </div>

                <TextArea
                  value={body}
                  onChange={setBody}
                  placeholder={`Bắt đầu viết chương ${selectedChapter.chapter_number}...\n\nMẹo: Cứ viết tự nhiên, đừng sửa ngay. Viết xong rồi edit sau.`}
                  rows={20}
                  style={{ fontFamily: 'Georgia, serif', fontSize: 15, lineHeight: 1.8 }}
                />

                <div style={{ marginTop: 12, padding: '10px 12px', background: 'rgba(99,102,241,0.06)', borderRadius: 8, fontSize: 11, color: 'var(--text-muted)' }}>
                  <strong style={{ color: 'var(--text-secondary)' }}>Repurpose:</strong>
                  {' '}Sau khi viết xong chương này, hãy vào Content Factory → tạo script YouTube hoặc TikTok từ nội dung này.
                </div>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
