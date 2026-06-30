import { CSSProperties, ReactNode } from 'react'

// ── Card ──────────────────────────────────────────────────────
export function Card({
  children, className, style,
}: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={{
      background: 'var(--card-bg)',
      border: '1px solid var(--card-border)',
      borderRadius: 12,
      padding: '16px',
      ...style,
    }}>
      {children}
    </div>
  )
}

// ── PageHeader ─────────────────────────────────────────────────
export function PageHeader({
  title, subtitle, action,
}: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '20px 24px 0',
      marginBottom: 20,
    }}>
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{subtitle}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

// ── Button ─────────────────────────────────────────────────────
export function Button({
  children, onClick, variant = 'default', size = 'md', disabled, type = 'button', style,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'default' | 'primary' | 'ghost' | 'danger'
  size?: 'sm' | 'md'
  disabled?: boolean
  type?: 'button' | 'submit'
  style?: CSSProperties
}) {
  const base: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    border: '1px solid',
    borderRadius: 8,
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontWeight: 500,
    opacity: disabled ? 0.5 : 1,
    fontSize: size === 'sm' ? 12 : 13,
    padding: size === 'sm' ? '4px 10px' : '7px 14px',
  }

  const variants: Record<string, CSSProperties> = {
    default: {
      background: 'transparent',
      color: 'var(--text-secondary)',
      borderColor: 'var(--card-border)',
    },
    primary: {
      background: 'var(--accent)',
      color: '#fff',
      borderColor: 'var(--accent)',
    },
    ghost: {
      background: 'transparent',
      color: 'var(--text-secondary)',
      borderColor: 'transparent',
    },
    danger: {
      background: 'rgba(239,68,68,0.1)',
      color: 'var(--danger)',
      borderColor: 'rgba(239,68,68,0.2)',
    },
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant], ...style }}>
      {children}
    </button>
  )
}

// ── Badge ──────────────────────────────────────────────────────
const badgeColors: Record<string, CSSProperties> = {
  book:       { background: 'rgba(99,102,241,0.15)',  color: '#a5b4fc' },
  youtube:    { background: 'rgba(239,68,68,0.15)',   color: '#fca5a5' },
  tiktok:     { background: 'rgba(34,197,94,0.15)',   color: '#86efac' },
  blog:       { background: 'rgba(6,182,212,0.15)',   color: '#67e8f9' },
  affiliate:  { background: 'rgba(34,197,94,0.15)',   color: '#86efac' },
  hr:         { background: 'rgba(245,158,11,0.15)',  color: '#fcd34d' },
  novacenter: { background: 'rgba(6,182,212,0.15)',   color: '#67e8f9' },
  active:     { background: 'rgba(34,197,94,0.15)',   color: '#86efac' },
  done:       { background: 'rgba(99,102,241,0.15)',  color: '#a5b4fc' },
  paused:     { background: 'rgba(245,158,11,0.15)',  color: '#fcd34d' },
  archived:   { background: 'rgba(71,85,105,0.3)',    color: '#64748b' },
  writing:    { background: 'rgba(245,158,11,0.15)',  color: '#fcd34d' },
  todo:       { background: 'rgba(71,85,105,0.2)',    color: '#64748b' },
  high:       { background: 'rgba(239,68,68,0.15)',   color: '#fca5a5' },
  medium:     { background: 'rgba(245,158,11,0.15)',  color: '#fcd34d' },
  low:        { background: 'rgba(71,85,105,0.2)',    color: '#64748b' },
  published:  { background: 'rgba(34,197,94,0.15)',   color: '#86efac' },
  shopee:     { background: 'rgba(239,68,68,0.15)',   color: '#fca5a5' },
  lazada:     { background: 'rgba(99,102,241,0.15)',  color: '#a5b4fc' },
  tiktok_shop:{ background: 'rgba(34,197,94,0.15)',   color: '#86efac' },
  accesstrade:{ background: 'rgba(6,182,212,0.15)',   color: '#67e8f9' },
  scripting:  { background: 'rgba(6,182,212,0.15)',   color: '#67e8f9' },
  research:   { background: 'rgba(245,158,11,0.15)',  color: '#fcd34d' },
  outline:    { background: 'rgba(245,158,11,0.15)',  color: '#fcd34d' },
  review:     { background: 'rgba(6,182,212,0.15)',   color: '#67e8f9' },
  idea:       { background: 'rgba(71,85,105,0.2)',    color: '#64748b' },
  script:     { background: 'rgba(99,102,241,0.15)',  color: '#a5b4fc' },
  other:      { background: 'rgba(71,85,105,0.2)',    color: '#64748b' },
}

export function Badge({ label }: { label: string }) {
  const style = badgeColors[label] || badgeColors.other
  return (
    <span style={{
      ...style,
      fontSize: 10,
      fontWeight: 600,
      padding: '2px 8px',
      borderRadius: 20,
      textTransform: 'uppercase',
      letterSpacing: '0.4px',
    }}>
      {label}
    </span>
  )
}

// ── Input ──────────────────────────────────────────────────────
export function Input({
  value, onChange, placeholder, onKeyDown, type = 'text', style,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  onKeyDown?: (e: React.KeyboardEvent) => void
  type?: string
  style?: CSSProperties
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      onKeyDown={onKeyDown}
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid var(--card-border)',
        borderRadius: 8,
        padding: '7px 12px',
        fontSize: 13,
        color: 'var(--text-primary)',
        outline: 'none',
        width: '100%',
        ...style,
      }}
    />
  )
}

// ── TextArea ───────────────────────────────────────────────────
export function TextArea({
  value, onChange, placeholder, rows = 6, style,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  rows?: number
  style?: CSSProperties
}) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid var(--card-border)',
        borderRadius: 8,
        padding: '10px 12px',
        fontSize: 13,
        color: 'var(--text-primary)',
        outline: 'none',
        width: '100%',
        resize: 'vertical',
        lineHeight: 1.7,
        fontFamily: 'inherit',
        ...style,
      }}
    />
  )
}

// ── Select ─────────────────────────────────────────────────────
export function Select({
  value, onChange, options, style,
}: {
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
  style?: CSSProperties
}) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid var(--card-border)',
        borderRadius: 8,
        padding: '7px 12px',
        fontSize: 13,
        color: 'var(--text-primary)',
        outline: 'none',
        cursor: 'pointer',
        ...style,
      }}
    >
      {options.map(o => <option key={o.value} value={o.value} style={{ background: '#1a1d27' }}>{o.label}</option>)}
    </select>
  )
}

// ── ProgressBar ────────────────────────────────────────────────
export function ProgressBar({ value, color = 'var(--accent)' }: { value: number; color?: string }) {
  return (
    <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${value}%`, background: color, borderRadius: 2 }} />
    </div>
  )
}

// ── Metric Card ────────────────────────────────────────────────
export function MetricCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid var(--card-border)',
      borderRadius: 10,
      padding: '14px 16px',
    }}>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 600, color: color || 'var(--text-primary)', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{sub}</div>}
    </div>
  )
}

// ── Section Title ──────────────────────────────────────────────
export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
      <h2 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {children}
      </h2>
      {action}
    </div>
  )
}

// ── Empty State ────────────────────────────────────────────────
export function Empty({ icon, text, action }: { icon: string; text: string; action?: ReactNode }) {
  return (
    <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)' }}>
      <div style={{ fontSize: 32, marginBottom: 10 }}>{icon}</div>
      <div style={{ fontSize: 13, marginBottom: action ? 12 : 0 }}>{text}</div>
      {action}
    </div>
  )
}
